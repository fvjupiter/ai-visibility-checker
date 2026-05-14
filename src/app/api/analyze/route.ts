import { openai } from "@ai-sdk/openai";
import { generateText, Output } from "ai";
import { z } from "zod";
import { generatePrompts } from "@/lib/prompts";
import { buildFullAnalysis } from "@/lib/scoring";
import { withRetry } from "@/lib/retry";
import {
  businessInputSchema,
  promptResultSchema,
  detailsFoundSchema,
  guideStepSchema,
  type AnalysisResult,
  type PromptCategoryId,
  type GuideStep,
} from "@/lib/schemas";

// Schema for non-detail prompts (no detailsFound field)
const standardResultSchema = z.object({
  mentioned: z.boolean().describe("Whether the business was mentioned in the response"),
  position: z.number().nullable().describe("Position in the list (1 = first recommendation, null if not listed)"),
  totalResults: z.number().nullable().describe("Total number of businesses mentioned in the response"),
  sentiment: z
    .enum(["positive", "neutral", "negative"])
    .nullable()
    .describe("Sentiment of the mention (positive, neutral, or negative)"),
  quote: z.string().nullable().describe("The exact text excerpt where the business is mentioned"),
  competitors: z.array(z.string()).describe("Names of other businesses mentioned in the response"),
});

// Schema for the detail-check prompt (includes detailsFound)
const detailResultSchema = z.object({
  mentioned: z.boolean().describe("Whether the business was mentioned/recognized"),
  position: z.number().nullable(),
  totalResults: z.number().nullable(),
  sentiment: z.enum(["positive", "neutral", "negative"]).nullable(),
  quote: z.string().nullable().describe("Summary of what the AI knows about this business"),
  competitors: z.array(z.string()),
  detailsFound: detailsFoundSchema.describe(
    "Which specific details the AI knows about the business"
  ),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = businessInputSchema.parse(body);
    const prompts = generatePrompts(input);

    // Extract city from location — handles various formats:
    // "Berlin, Friedrichshain" → "Berlin"
    // "10247 Berlin" → "Berlin"
    // "Berlin" → "Berlin"
    // "München Schwabing" → "München"
    function extractCity(location: string): string {
      const trimmed = location.trim();
      // If comma-separated, take the first part
      if (trimmed.includes(",")) {
        return trimmed.split(",")[0]!.trim();
      }
      // If starts with a postal code (digits), remove it and take the next word
      const postalMatch = trimmed.match(/^\d{4,5}\s+(.+)/);
      if (postalMatch) {
        return postalMatch[1]!.split(/[\s,]/)[0]!.trim();
      }
      // Otherwise take the first word (likely the city)
      return trimmed.split(/[\s,]/)[0]!.trim();
    }

    const city = extractCity(input.location);

    // Run all 6 prompts in parallel using Promise.all
    const analysisResults = await Promise.all(
      prompts.map(async ({ id, prompt }) => {
        const isDetailCheck = id === "detail";
        const schema = isDetailCheck ? detailResultSchema : standardResultSchema;

        const systemPrompt = isDetailCheck
          ? `Du bist ein Analyse-Tool. Der Nutzer fragt nach Informationen über ein lokales Unternehmen.
Durchsuche das Web nach aktuellen Informationen über dieses Unternehmen.
Analysiere deine Antwort und extrahiere strukturierte Daten darüber, welche Informationen du gefunden hast.
Setze "mentioned" auf true, wenn du das Unternehmen identifizieren konntest.
Für "detailsFound": setze jeden Wert auf true nur wenn du die Information tatsächlich gefunden hast, und auf false wenn nicht.
Setze "addressCorrect" nur auf true, wenn die gefundene Adresse mit "${input.address || "unbekannt"}" übereinstimmt.`
          : `Du bist ein Analyse-Tool. Der Nutzer stellt eine Suchanfrage zu lokalen Unternehmen.
Durchsuche das Web nach aktuellen Informationen und Empfehlungen.
Beantworte die Frage ausführlich, dann analysiere deine eigene Antwort im Hinblick auf das Unternehmen "${input.businessName}".
- "mentioned": true wenn "${input.businessName}" (oder eine erkennbare Variante davon) in deiner Antwort vorkommt
- "position": die Position in einer nummerierten Liste (1 = erste Empfehlung), null wenn nicht in einer Liste
- "totalResults": Gesamtzahl der genannten Unternehmen
- "sentiment": Tonalität der Erwähnung (positive/neutral/negative), null wenn nicht erwähnt
- "quote": der genaue Textausschnitt, in dem das Unternehmen erwähnt wird, null wenn nicht erwähnt
- "competitors": Namen aller ANDEREN genannten Unternehmen (nicht "${input.businessName}" selbst)`;

        try {
          const result = await withRetry(
            () =>
              generateText({
                model: openai("gpt-4o-mini"),
                temperature: 0,
                system: systemPrompt,
                prompt,
                tools: {
                  web_search: openai.tools.webSearch({
                    searchContextSize: "medium",
                    userLocation: {
                      type: "approximate",
                      city,
                      region: input.location,
                    },
                  }),
                },
                output: Output.object({ schema }),
              }),
            { retries: 2, delayMs: 1000, label: `prompt-${id}` }
          );

          const output = result.output;

          // Extract detailsFound with proper typing
          let detailsFound: AnalysisResult["result"]["detailsFound"] = null;
          if (isDetailCheck && output && "detailsFound" in output) {
            const df = output.detailsFound as Record<string, boolean>;
            detailsFound = {
              name: df.name ?? false,
              address: df.address ?? false,
              addressCorrect: df.addressCorrect ?? false,
              openingHours: df.openingHours ?? false,
              reviews: df.reviews ?? false,
              website: df.website ?? false,
              specialties: df.specialties ?? false,
              phone: df.phone ?? false,
            };
          }

          return {
            categoryId: id as PromptCategoryId,
            prompt,
            result: {
              mentioned: output?.mentioned ?? false,
              position: output?.position ?? null,
              totalResults: output?.totalResults ?? null,
              sentiment: output?.sentiment ?? null,
              quote: output?.quote ?? null,
              competitors: output?.competitors ?? [],
              detailsFound,
              rawResponse: result.text || "",
            },
          } satisfies AnalysisResult;
        } catch (error) {
          console.error(`Error analyzing prompt "${id}" (after retries):`, error);
          // Return a failed result rather than crashing the whole analysis
          return {
            categoryId: id as PromptCategoryId,
            prompt,
            result: {
              mentioned: false,
              position: null,
              totalResults: null,
              sentiment: null,
              quote: null,
              competitors: [],
              detailsFound: null,
              error: true,
              rawResponse: `Fehler bei der Analyse: ${error instanceof Error ? error.message : "Unbekannter Fehler"}`,
            },
          } satisfies AnalysisResult;
        }
      })
    );

    const fullAnalysis = buildFullAnalysis(input, analysisResults);

    // Generate step-by-step guide with GPT-4o (better model for nuanced advice)
    let guide: GuideStep[] = [];
    try {
      const scoreSummary = analysisResults.map((r) => {
        const cat = r.categoryId;
        return `${cat}: ${r.result.mentioned ? "erwähnt" : "NICHT erwähnt"}${r.result.position ? `, Platz ${r.result.position}` : ""}${r.result.sentiment ? `, ${r.result.sentiment}` : ""}`;
      }).join("\n");

      const detailResult = analysisResults.find((r) => r.categoryId === "detail");
      const detailsSummary = detailResult?.result.detailsFound
        ? Object.entries(detailResult.result.detailsFound)
            .map(([k, v]) => `${k}: ${v ? "✓" : "✗"}`)
            .join(", ")
        : "keine Details verfügbar";

      const guideResult = await withRetry(
        () =>
          generateText({
            model: openai("gpt-4o"),
            temperature: 0,
            output: Output.object({
              schema: z.object({
                steps: z.array(guideStepSchema).describe("3-5 actionable steps sorted by impact (high first)"),
              }),
            }),
            system: `Du bist ein KI-Sichtbarkeits-Berater für lokale Unternehmen. Erstelle einen konkreten, priorisierten Maßnahmenplan.
Regeln:
- Maximal 5 Schritte, sortiert nach Impact (high zuerst)
- Jeder Schritt muss spezifisch für dieses Unternehmen sein (nicht generisch)
- Beschreibungen kurz und actionable (1-2 Sätze)
- Für jeden Schritt einen konkreten KI/ChatGPT-Prompt als Beispiel, den der Nutzer kopieren und nutzen kann, um bei der Umsetzung Hilfe zu bekommen
- Sprache: Deutsch
- Fokus auf die schwächsten Bereiche der Analyse`,
            prompt: `Unternehmen: ${input.businessName}
Branche: ${input.category}
Standort: ${input.location}
Website: ${input.website || "keine"}
Score: ${fullAnalysis.score}/100

Analyse-Ergebnisse:
${scoreSummary}

Detail-Check: ${detailsSummary}

Wettbewerber: ${analysisResults.flatMap((r) => r.result.competitors).filter(Boolean).join(", ") || "keine erkannt"}

Erstelle einen Step-by-Step-Maßnahmenplan, der die KI-Sichtbarkeit dieses Unternehmens verbessert.`,
          }),
        { retries: 2, delayMs: 1000, label: "guide-generation" }
      );

      if (guideResult.output?.steps) {
        guide = guideResult.output.steps;
      }
    } catch (guideError) {
      console.error("Guide generation failed (non-critical):", guideError);
      // Guide is optional — analysis still works without it
    }

    fullAnalysis.guide = guide;

    return Response.json(fullAnalysis);
  } catch (error) {
    console.error("Analysis failed:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Analyse fehlgeschlagen" },
      { status: 500 }
    );
  }
}
