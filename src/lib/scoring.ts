import type { AnalysisResult, FullAnalysis, BusinessInput, PromptCategoryId, GuideStep } from "./schemas";
import { PROMPT_CATEGORIES } from "./schemas";

/**
 * Calculate the overall visibility score (0-100) from individual prompt results.
 * Uses the weighted formula from the PRD.
 */
export function calculateScore(results: AnalysisResult[]): {
  score: number;
  breakdown: Record<PromptCategoryId, number>;
} {
  const breakdown: Record<string, number> = {};

  for (const category of PROMPT_CATEGORIES) {
    const result = results.find((r) => r.categoryId === category.id);
    if (!result) {
      breakdown[category.id] = 0;
      continue;
    }

    const { mentioned, position, sentiment } = result.result;

    switch (category.id) {
      case "direct":
        // Direct recognition: mentioned = 100, not mentioned = 0
        breakdown[category.id] = mentioned ? 100 : 0;
        break;

      case "category":
      case "bestof":
        // List-based: position matters. 1st=100, 2nd=80, 3rd=60, etc.
        if (!mentioned) {
          breakdown[category.id] = 0;
        } else if (position && position > 0) {
          breakdown[category.id] = Math.max(0, 100 - (position - 1) * 20);
        } else {
          // Mentioned but no clear position
          breakdown[category.id] = 50;
        }
        break;

      case "keyword":
        // Keyword visibility: binary mentioned or not
        breakdown[category.id] = mentioned ? 100 : 0;
        break;

      case "comparison":
        // Comparison: mentioned + sentiment bonus
        if (!mentioned) {
          breakdown[category.id] = 0;
        } else {
          breakdown[category.id] = sentiment === "positive" ? 100 : sentiment === "neutral" ? 70 : 40;
        }
        break;

      case "detail":
        // Detail check doesn't contribute to score (weight=0), but we store it
        breakdown[category.id] = 0;
        break;
    }
  }

  // Weighted total — exclude errored prompts and re-normalize
  let totalScore = 0;
  let totalWeight = 0;
  for (const category of PROMPT_CATEGORIES) {
    const result = results.find((r) => r.categoryId === category.id);
    if (result?.result.error) continue; // Errored prompts don't penalize the score
    totalScore += (breakdown[category.id] ?? 0) * category.weight;
    totalWeight += category.weight;
  }

  // Re-normalize: if some prompts errored, scale up the remaining weight
  const score = totalWeight > 0
    ? Math.round(Math.max(0, Math.min(100, totalScore / totalWeight)))
    : 0;

  return { score, breakdown: breakdown as Record<PromptCategoryId, number> };
}

/**
 * Generate rule-based recommendations based on analysis results.
 */
export function generateRecommendations(results: AnalysisResult[], score: number): string[] {
  const recommendations: string[] = [];

  const directResult = results.find((r) => r.categoryId === "direct");
  const categoryResult = results.find((r) => r.categoryId === "category");
  const detailResult = results.find((r) => r.categoryId === "detail");
  const comparisonResult = results.find((r) => r.categoryId === "comparison");
  const keywordResult = results.find((r) => r.categoryId === "keyword");

  // Not recognized at all
  if (directResult && !directResult.result.mentioned) {
    recommendations.push(
      "🔴 Die KI kennt dein Unternehmen nicht direkt. Stelle sicher, dass dein Unternehmen auf Google Business, Yelp, TripAdvisor und anderen Bewertungsportalen gelistet ist — KI-Modelle trainieren auf diesen Daten."
    );
  }

  // Not in category lists
  if (categoryResult && !categoryResult.result.mentioned) {
    recommendations.push(
      "🔴 Dein Unternehmen taucht nicht in Kategorie-Empfehlungen auf. Erhöhe deine Online-Präsenz durch aktive Bewertungen und regelmäßige Beiträge auf relevanten Plattformen."
    );
  }

  // Low ranking position
  if (categoryResult?.result.mentioned && categoryResult.result.position && categoryResult.result.position > 3) {
    recommendations.push(
      "🟡 Du wirst empfohlen, aber nicht unter den Top 3. Mehr positive Bewertungen und ein vollständiges Online-Profil können dein Ranking verbessern."
    );
  }

  // Competitors dominate (case-insensitive deduplication)
  const allCompetitors = results.flatMap((r) => r.result.competitors);
  const competitorFrequency = new Map<string, { displayName: string; count: number }>();
  for (const comp of allCompetitors) {
    const trimmed = comp.trim();
    if (!trimmed) continue;
    const key = trimmed.toLowerCase();
    const existing = competitorFrequency.get(key);
    if (existing) {
      existing.count += 1;
    } else {
      competitorFrequency.set(key, { displayName: trimmed, count: 1 });
    }
  }
  const topCompetitors = [...competitorFrequency.values()]
    .toSorted((a, b) => b.count - a.count)
    .slice(0, 3)
    .map(({ displayName }) => displayName);

  if (topCompetitors.length > 0) {
    recommendations.push(
      `🟠 Diese Wettbewerber werden häufiger empfohlen: ${topCompetitors.join(", ")}. Stärke deine Online-Präsenz durch mehr Bewertungen und hochwertigen Content.`
    );
  }

  // Detail check issues
  if (detailResult?.result.detailsFound) {
    const details = detailResult.result.detailsFound;
    const missing: string[] = [];
    if (!details.address) missing.push("Adresse");
    if (!details.openingHours) missing.push("Öffnungszeiten");
    if (!details.website) missing.push("Website");
    if (!details.phone) missing.push("Telefonnummer");
    if (!details.specialties) missing.push("Spezialitäten");
    if (!details.reviews) missing.push("Bewertungen");

    if (missing.length > 0) {
      recommendations.push(
        `📋 Der KI fehlen diese Informationen über dich: ${missing.join(", ")}. Ergänze dein Google Business Profil und deine Website mit diesen Details.`
      );
    }

    if (!details.addressCorrect && details.address) {
      recommendations.push(
        "⚠️ Die KI kennt eine Adresse, aber sie ist möglicherweise falsch. Aktualisiere deine Adresse auf allen Plattformen konsistent."
      );
    }
  }

  // Not found in keyword search
  if (keywordResult && !keywordResult.result.mentioned) {
    recommendations.push(
      "🔑 Bei keyword-spezifischen Suchen wirst du nicht gefunden. Erwähne deine Spezialitäten und Keywords prominent auf deiner Website und in Bewertungsportalen."
    );
  }

  // Good visibility
  if (score >= 80) {
    recommendations.push(
      "🟢 Deine KI-Sichtbarkeit ist sehr gut! Halte deine Online-Präsenz aktuell und sammle weiterhin Bewertungen, um deine Position zu behalten."
    );
  } else if (score >= 60) {
    recommendations.push(
      "🟡 Gute Grundlage! Mit gezielten Optimierungen kannst du deine KI-Sichtbarkeit noch deutlich steigern."
    );
  }

  return recommendations;
}

/**
 * Build the full analysis result from individual prompt results.
 */
export function buildFullAnalysis(
  business: BusinessInput,
  results: AnalysisResult[],
  guide: GuideStep[] = []
): FullAnalysis {
  const { score, breakdown } = calculateScore(results);
  const recommendations = generateRecommendations(results, score);

  return {
    business,
    results,
    score,
    scoreBreakdown: breakdown,
    recommendations,
    guide,
    timestamp: new Date().toISOString(),
  };
}
