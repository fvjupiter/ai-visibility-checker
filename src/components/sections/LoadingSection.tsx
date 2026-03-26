import { PROMPT_CATEGORIES } from "@/lib/schemas";

interface LoadingSectionProps {
  currentPrompt: number;
}

export default function LoadingSection({ currentPrompt }: LoadingSectionProps) {
  return (
    <section className="px-6 pb-16">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-card-border bg-card p-6 sm:p-8">
          <h3 className="mb-6 text-lg font-semibold text-foreground text-center">
            🔍 Analyse läuft...
          </h3>

          <div className="space-y-3">
            {PROMPT_CATEGORIES.map((category, index) => {
              const isActive = index === currentPrompt;
              const isDone = index < currentPrompt;

              return (
                <div
                  key={category.id}
                  className={`flex items-center gap-3 rounded-lg px-4 py-3 transition-all ${
                    isActive
                      ? "bg-accent-50 border border-accent-200"
                      : isDone
                        ? "bg-muted-bg/50"
                        : "opacity-50"
                  }`}
                >
                  <span className="text-lg">{category.icon}</span>
                  <div className="flex-1 min-w-0">
                    <span className="text-sm font-medium text-foreground">{category.label}</span>
                    <p className="text-xs text-muted">{category.description}</p>
                  </div>
                  <div className="shrink-0">
                    {isDone ? (
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-score-green/10 text-score-green text-xs">
                        ✓
                      </span>
                    ) : isActive ? (
                      <div className="h-5 w-5 animate-spin rounded-full border-2 border-accent-200 border-t-accent-600" />
                    ) : (
                      <span className="h-6 w-6 rounded-full border border-card-border block" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Progress bar */}
          <div className="mt-6">
            <div className="flex justify-between text-xs text-muted mb-1.5">
              <span>Fortschritt</span>
              <span>{currentPrompt} von {PROMPT_CATEGORIES.length} Prompts</span>
            </div>
            <div className="h-2 w-full rounded-full bg-muted-bg overflow-hidden">
              <div
                className="h-full rounded-full bg-accent-500 transition-all duration-500"
                style={{ width: `${(currentPrompt / PROMPT_CATEGORIES.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
