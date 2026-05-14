import { z } from "zod";

// ─── Form Input Schema ───────────────────────────────────────────────
export const businessInputSchema = z.object({
  businessName: z.string().min(1, "Unternehmensname ist erforderlich"),
  category: z.string().min(1, "Branche ist erforderlich"),
  location: z.string().min(1, "Standort ist erforderlich"),
  address: z.string().nullable(),
  website: z.string().nullable(),
  keywords: z.string().nullable(),
});

export type BusinessInput = z.infer<typeof businessInputSchema>;

// ─── Prompt Category ─────────────────────────────────────────────────
export const PROMPT_CATEGORIES = [
  {
    id: "direct" as const,
    label: "Direkte Suche",
    description: "Wird das Unternehmen überhaupt erkannt?",
    icon: "🔍",
    weight: 0.25,
  },
  {
    id: "category" as const,
    label: "Kategorie-Suche",
    description: "Taucht es in Empfehlungslisten auf?",
    icon: "📂",
    weight: 0.25,
  },
  {
    id: "bestof" as const,
    label: "Best-of-Suche",
    description: "Ranking-Position in Top-Listen",
    icon: "🏆",
    weight: 0.2,
  },
  {
    id: "keyword" as const,
    label: "Keyword-Suche",
    description: "Sichtbarkeit bei Keyword-Suchen",
    icon: "🔑",
    weight: 0.15,
  },
  {
    id: "comparison" as const,
    label: "Vergleichs-Suche",
    description: "Wird es im Wettbewerbsvergleich genannt?",
    icon: "⚖️",
    weight: 0.15,
  },
  {
    id: "detail" as const,
    label: "Detail-Check",
    description: "Wie viel weiß die KI über das Unternehmen?",
    icon: "📋",
    weight: 0, // Does not contribute to score
  },
] as const;

export type PromptCategoryId = (typeof PROMPT_CATEGORIES)[number]["id"];

// ─── Per-Prompt AI Response Schema (for structured output) ───────────
// Note: OpenAI structured outputs require .nullable() instead of .optional()
export const detailsFoundSchema = z.object({
  name: z.boolean(),
  address: z.boolean(),
  addressCorrect: z.boolean(),
  openingHours: z.boolean(),
  reviews: z.boolean(),
  website: z.boolean(),
  specialties: z.boolean(),
  phone: z.boolean(),
});

export type DetailsFound = z.infer<typeof detailsFoundSchema>;

export const promptResultSchema = z.object({
  mentioned: z.boolean(),
  position: z.number().nullable(),
  totalResults: z.number().nullable(),
  sentiment: z.enum(["positive", "neutral", "negative"]).nullable(),
  quote: z.string().nullable(),
  competitors: z.array(z.string()),
  detailsFound: detailsFoundSchema.nullable(),
  error: z.boolean().optional(),
  rawResponse: z.string(),
});

export type PromptResult = z.infer<typeof promptResultSchema>;

// ─── Step-by-Step Guide ──────────────────────────────────────────────
export const guideStepSchema = z.object({
  title: z.string().describe("Short action title, e.g. 'Google Business Profil optimieren'"),
  description: z.string().describe("1-2 sentences explaining what to do and why it helps"),
  impact: z.enum(["high", "medium", "low"]).describe("How much this step improves AI visibility"),
  aiPrompt: z.string().nullable().describe("An example ChatGPT/AI prompt the user can copy to get help with this step, null if not applicable"),
});

export type GuideStep = z.infer<typeof guideStepSchema>;

// ─── Full Analysis Result ────────────────────────────────────────────
const promptCategoryIdSchema = z.enum(["direct", "category", "bestof", "keyword", "comparison", "detail"]);

const analysisResultSchema = z.object({
  categoryId: promptCategoryIdSchema,
  prompt: z.string(),
  result: promptResultSchema,
});

export const fullAnalysisSchema = z.object({
  business: businessInputSchema,
  results: z.array(analysisResultSchema),
  score: z.number(),
  scoreBreakdown: z.record(promptCategoryIdSchema, z.number()),
  recommendations: z.array(z.string()),
  guide: z.array(guideStepSchema),
  timestamp: z.string(),
});

export interface AnalysisResult {
  categoryId: PromptCategoryId;
  prompt: string;
  result: PromptResult;
}

export interface FullAnalysis {
  business: BusinessInput;
  results: AnalysisResult[];
  score: number;
  scoreBreakdown: Record<PromptCategoryId, number>;
  recommendations: string[];
  guide: GuideStep[];
  timestamp: string;
}

// ─── Score Labels ────────────────────────────────────────────────────
export function getScoreLabel(score: number): {
  label: string;
  color: string;
  colorClass: string;
} {
  if (score >= 80) return { label: "Sehr sichtbar", color: "var(--score-green)", colorClass: "text-score-green" };
  if (score >= 60) return { label: "Sichtbar", color: "var(--score-yellow)", colorClass: "text-score-yellow" };
  if (score >= 40) return { label: "Teilweise sichtbar", color: "var(--score-orange)", colorClass: "text-score-orange" };
  if (score >= 20) return { label: "Kaum sichtbar", color: "var(--score-red)", colorClass: "text-score-red" };
  return { label: "Unsichtbar", color: "var(--score-darkred)", colorClass: "text-score-darkred" };
}
