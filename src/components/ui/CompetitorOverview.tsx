import type { AnalysisResult } from "@/lib/schemas";

interface CompetitorOverviewProps {
  results: AnalysisResult[];
}

export default function CompetitorOverview({ results }: CompetitorOverviewProps) {
  // Aggregate competitor mentions across all prompts
  const competitorFrequency = new Map<string, number>();
  for (const result of results) {
    for (const comp of result.result.competitors) {
      const normalized = comp.trim();
      if (normalized) {
        competitorFrequency.set(normalized, (competitorFrequency.get(normalized) || 0) + 1);
      }
    }
  }

  if (competitorFrequency.size === 0) return null;

  const sorted = [...competitorFrequency.entries()].toSorted(([, a], [, b]) => b - a);
  const maxFreq = sorted[0]?.[1] ?? 1;

  return (
    <div className="rounded-xl border border-card-border bg-card p-5">
      <h3 className="mb-4 text-lg font-semibold text-foreground">🏆 Wettbewerber-Vergleich</h3>
      <p className="mb-4 text-sm text-muted">
        Diese Unternehmen werden statt dir empfohlen:
      </p>
      <div className="space-y-2.5">
        {sorted.map(([name, count]) => (
          <div key={name} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-foreground truncate">{name}</span>
                <span className="text-xs text-muted shrink-0 ml-2">
                  in {count} von {results.length} Antworten
                </span>
              </div>
              <div className="h-1.5 w-full rounded-full bg-muted-bg overflow-hidden">
                <div
                  className="h-full rounded-full bg-score-orange transition-all"
                  style={{ width: `${(count / maxFreq) * 100}%` }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
