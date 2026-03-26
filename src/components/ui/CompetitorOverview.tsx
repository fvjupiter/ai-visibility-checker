import type { AnalysisResult } from "@/lib/schemas";

interface CompetitorOverviewProps {
  results: AnalysisResult[];
}

export default function CompetitorOverview({ results }: CompetitorOverviewProps) {
  // Aggregate competitor mentions across all prompts (case-insensitive)
  const competitorFrequency = new Map<string, { displayName: string; count: number }>();
  for (const result of results) {
    for (const comp of result.result.competitors) {
      const normalized = comp.trim();
      if (!normalized) continue;
      const key = normalized.toLowerCase();
      const existing = competitorFrequency.get(key);
      if (existing) {
        existing.count += 1;
      } else {
        competitorFrequency.set(key, { displayName: normalized, count: 1 });
      }
    }
  }

  if (competitorFrequency.size === 0) return null;

  const sorted = [...competitorFrequency.values()].toSorted((a, b) => b.count - a.count);
  const maxFreq = sorted[0]?.count ?? 1;

  return (
    <div className="rounded-xl border border-card-border bg-card p-5">
      <h3 className="mb-4 text-lg font-semibold text-foreground">🏆 Wettbewerber-Vergleich</h3>
      <p className="mb-4 text-sm text-muted">
        Diese Unternehmen werden statt dir empfohlen:
      </p>
      <div className="space-y-2.5">
        {sorted.map(({ displayName, count }) => (
          <div key={displayName} className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-foreground truncate">{displayName}</span>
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
