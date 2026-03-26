interface RecommendationsListProps {
  recommendations: string[];
}

export default function RecommendationsList({ recommendations }: RecommendationsListProps) {
  if (recommendations.length === 0) return null;

  return (
    <div className="rounded-xl border border-card-border bg-card p-5">
      <h3 className="mb-4 text-lg font-semibold text-foreground">💡 Handlungsempfehlungen</h3>
      <div className="space-y-3">
        {recommendations.map((rec, index) => (
          <div
            key={index}
            className="rounded-lg bg-muted-bg/50 px-4 py-3 text-sm leading-relaxed text-foreground"
          >
            {rec}
          </div>
        ))}
      </div>
    </div>
  );
}
