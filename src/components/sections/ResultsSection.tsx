import type { FullAnalysis } from "@/lib/schemas";
import { PROMPT_CATEGORIES } from "@/lib/schemas";
import ScoreRing from "@/components/ui/ScoreRing";
import RadarChart from "@/components/ui/RadarChart";
import PromptResultCards from "@/components/ui/PromptResultCards";
import FactCheckList from "@/components/ui/FactCheckList";
import CompetitorOverview from "@/components/ui/CompetitorOverview";
import RecommendationsList from "@/components/ui/RecommendationsList";
import StepByStepGuide from "@/components/ui/StepByStepGuide";

interface ResultsSectionProps {
  analysis: FullAnalysis;
}

export default function ResultsSection({ analysis }: ResultsSectionProps) {
  const { score, scoreBreakdown, results, recommendations, guide, business } = analysis;
  const detailResult = results.find((r) => r.categoryId === "detail");
  const erroredCount = results.filter((r) => r.result.error).length;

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
              {/* Score breakdown bars */}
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

        {/* Error Warning Banner */}
        {erroredCount > 0 && (
          <div className="animate-fade-in-up rounded-xl border border-amber-500/30 bg-amber-500/5 px-5 py-4">
            <p className="text-sm text-amber-300">
              <span className="font-medium">⚠️ {erroredCount} von {results.length} Abfragen</span>{" "}
              sind trotz Wiederholung fehlgeschlagen und wurden nicht in die Bewertung einbezogen.
              Das Ergebnis basiert auf den {results.length - erroredCount} erfolgreichen Abfragen.
            </p>
          </div>
        )}

        {/* Radar Chart — Sichtbarkeitsprofil */}
        <div className="animate-fade-in-up rounded-2xl border border-card-border bg-card p-6 sm:p-8" style={{ animationDelay: "50ms" }}>
          <h3 className="text-lg font-semibold text-foreground text-center mb-4">
            Sichtbarkeitsprofil
          </h3>
          <RadarChart scores={scoreBreakdown} />
        </div>

        {/* Fact Check */}
        <div className="animate-fade-in-up" style={{ animationDelay: "150ms" }}>
          <FactCheckList
            detailsFound={detailResult?.result.detailsFound ?? null}
            businessName={business.businessName}
          />
        </div>

        {/* Prompt Result Cards */}
        <div className="animate-fade-in-up" style={{ animationDelay: "250ms" }}>
          <PromptResultCards results={results} />
        </div>

        {/* Competitor Overview */}
        <div className="animate-fade-in-up" style={{ animationDelay: "350ms" }}>
          <CompetitorOverview results={results} />
        </div>

        {/* Recommendations */}
        <div className="animate-fade-in-up" style={{ animationDelay: "450ms" }}>
          <RecommendationsList recommendations={recommendations} />
        </div>

        {/* Step-by-Step Guide */}
        {guide && guide.length > 0 && (
          <div className="animate-fade-in-up" style={{ animationDelay: "550ms" }}>
            <StepByStepGuide steps={guide} businessName={business.businessName} />
          </div>
        )}
      </div>
    </section>
  );
}
