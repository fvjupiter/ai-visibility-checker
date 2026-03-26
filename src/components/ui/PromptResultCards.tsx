"use client";

import { useState } from "react";
import { PROMPT_CATEGORIES, type AnalysisResult, type PromptCategoryId } from "@/lib/schemas";

interface PromptResultCardsProps {
  results: AnalysisResult[];
}

export default function PromptResultCards({ results }: PromptResultCardsProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set());

  function toggleExpand(id: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  }

  return (
    <div className="space-y-3">
      <h3 className="text-lg font-semibold text-foreground">Detaillierte Ergebnisse</h3>
      {PROMPT_CATEGORIES.map((category) => {
        const result = results.find((r) => r.categoryId === category.id);
        if (!result) return null;

        const isOpen = expanded.has(category.id);
        const { mentioned, position, sentiment, quote, competitors } = result.result;

        return (
          <div
            key={category.id}
            className="rounded-xl border border-card-border bg-card overflow-hidden transition-shadow hover:shadow-sm"
          >
            {/* Card header - always visible */}
            <button
              type="button"
              onClick={() => toggleExpand(category.id)}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 rounded-xl"
            >
              <span className="text-xl">{category.icon}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-foreground">{category.label}</span>
                  <MentionBadge mentioned={mentioned} />
                  {position && (
                    <span className="rounded-md bg-muted-bg px-2 py-0.5 text-xs font-medium text-muted">
                      Platz {position}{result.result.totalResults ? ` von ${result.result.totalResults}` : ""}
                    </span>
                  )}
                  {sentiment && <SentimentBadge sentiment={sentiment} />}
                </div>
                <p className="text-xs text-muted mt-0.5">{category.description}</p>
              </div>
              <svg
                className={`h-5 w-5 shrink-0 text-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 8.25l-7.5 7.5-7.5-7.5" />
              </svg>
            </button>

            {/* Expanded content */}
            {isOpen && (
              <div className="border-t border-card-border px-4 py-3.5 space-y-3">
                {/* Prompt used */}
                <div>
                  <span className="text-xs font-medium text-muted uppercase tracking-wider">Prompt</span>
                  <p className="mt-1 text-sm text-foreground/80 italic">&ldquo;{result.prompt}&rdquo;</p>
                </div>

                {/* Quote */}
                {quote && (
                  <div>
                    <span className="text-xs font-medium text-muted uppercase tracking-wider">Zitat aus der KI-Antwort</span>
                    <p className="mt-1 rounded-lg bg-accent-50 p-3 text-sm text-foreground border-l-3 border-accent-500">
                      {quote}
                    </p>
                  </div>
                )}

                {/* Competitors */}
                {competitors.length > 0 && (
                  <div>
                    <span className="text-xs font-medium text-muted uppercase tracking-wider">Genannte Wettbewerber</span>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {competitors.map((comp, idx) => (
                        <span
                          key={`${comp}-${idx}`}
                          className="rounded-md bg-muted-bg px-2 py-1 text-xs font-medium text-foreground"
                        >
                          {comp}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Raw response (collapsible) */}
                {result.result.rawResponse && (
                  <details className="group">
                    <summary className="cursor-pointer text-xs font-medium text-muted uppercase tracking-wider hover:text-foreground transition-colors">
                      Vollständige KI-Antwort anzeigen
                    </summary>
                    <pre className="mt-2 max-h-64 overflow-auto rounded-lg bg-muted-bg p-3 text-xs text-foreground/80 whitespace-pre-wrap font-sans">
                      {result.result.rawResponse}
                    </pre>
                  </details>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────

function MentionBadge({ mentioned }: { mentioned: boolean }) {
  return mentioned ? (
    <span className="inline-flex items-center gap-1 rounded-md bg-score-green/10 px-2 py-0.5 text-xs font-semibold text-score-green">
      ✓ Erwähnt
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-md bg-score-red/10 px-2 py-0.5 text-xs font-semibold text-score-red">
      ✗ Nicht erwähnt
    </span>
  );
}

function SentimentBadge({ sentiment }: { sentiment: "positive" | "neutral" | "negative" }) {
  const config = {
    positive: { label: "Positiv", className: "bg-score-green/10 text-score-green" },
    neutral: { label: "Neutral", className: "bg-score-yellow/10 text-score-yellow" },
    negative: { label: "Negativ", className: "bg-score-red/10 text-score-red" },
  };
  const { label, className } = config[sentiment];
  return (
    <span className={`rounded-md px-2 py-0.5 text-xs font-semibold ${className}`}>
      {label}
    </span>
  );
}
