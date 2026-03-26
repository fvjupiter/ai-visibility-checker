import type { FullAnalysis } from "@/lib/schemas";
import { PROMPT_CATEGORIES } from "@/lib/schemas";
import ScoreRing from "@/components/ui/ScoreRing";
import PromptResultCards from "@/components/ui/PromptResultCards";
import FactCheckList from "@/components/ui/FactCheckList";
import CompetitorOverview from "@/components/ui/CompetitorOverview";
import RecommendationsList from "@/components/ui/RecommendationsList";

interface ResultsSectionProps {
  analysis: FullAnalysis;
}

export default function ResultsSection({ analysis }: ResultsSectionProps) {
  const { score, scoreBreakdown, results, recommendations, business } = analysis;
  const detailResult = results.find((r) => r.categoryId === "detail");

  return (
    <section className="px-6 pb-20">
      <div className="mx-auto max-w-3xl space-y-8">
        {/* Score Header */}
        <div className="animate-fade-in-up rounded-2xl border border-card-border bg-card p-6 sm:p-8">
          <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-10">
            <ScoreRing score={score} />
            <div className="flex-1 text-center sm:text-left">
              <h2 className="text-2xl font-bold text-foreground">
                Ergebnis für {business.businessName}
              </h2>
              <p className="mt-1 text-sm text-muted">
                {business.category} · {business.location}
              </p>
              {/* Score breakdown */}
              <div className="mt-4 space-y-2">
                {PROMPT_CATEGORIES.filter((c) => c.weight > 0).map((category) => {
                  const catScore = scoreBreakdown[category.id] ?? 0;
                  return (
                    <div key={category.id} className="flex items-center gap-2">
                      <span className="text-sm">{category.icon}</span>
                      <span className="text-xs text-muted w-36 shrink-0">{category.label}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-muted-bg overflow-hidden">
                        <div
                          className="h-full rounded-full bg-accent-500 transition-all"
                          style={{ width: `${catScore}%` }}
                        />
                      </div>
                      <span className="text-xs font-medium text-foreground w-8 text-right">
                        {catScore}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Fact Check */}
        <div className="animate-fade-in-up" style={{ animationDelay: "100ms" }}>
          <FactCheckList
            detailsFound={detailResult?.result.detailsFound ?? null}
            businessName={business.businessName}
          />
        </div>

        {/* Prompt Result Cards */}
        <div className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
          <PromptResultCards results={results} />
        </div>

        {/* Competitor Overview */}
        <div className="animate-fade-in-up" style={{ animationDelay: "300ms" }}>
          <CompetitorOverview results={results} />
        </div>

        {/* Recommendations */}
        <div className="animate-fade-in-up" style={{ animationDelay: "400ms" }}>
          <RecommendationsList recommendations={recommendations} />
        </div>
      </div>
    </section>
  );
}
