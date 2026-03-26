"use client";

import { useState } from "react";
import type { GuideStep } from "@/lib/schemas";

interface StepByStepGuideProps {
  steps: GuideStep[];
  businessName: string;
}

const IMPACT_CONFIG = {
  high: { label: "Hoher Impact", className: "bg-score-green/10 text-score-green border-score-green/20" },
  medium: { label: "Mittlerer Impact", className: "bg-score-yellow/10 text-score-yellow border-score-yellow/20" },
  low: { label: "Niedriger Impact", className: "bg-muted-bg text-muted border-card-border" },
} as const;

export default function StepByStepGuide({ steps, businessName }: StepByStepGuideProps) {
  if (steps.length === 0) return null;

  return (
    <div className="rounded-xl border border-card-border bg-card p-5">
      <h3 className="mb-1 text-lg font-semibold text-foreground">
        🚀 Dein Maßnahmenplan
      </h3>
      <p className="mb-5 text-sm text-muted">
        Konkrete Schritte zur Verbesserung der KI-Sichtbarkeit von {businessName}
      </p>

      <div className="space-y-4">
        {steps.map((step, index) => (
          <StepCard key={index} step={step} index={index} />
        ))}
      </div>
    </div>
  );
}

function StepCard({ step, index }: { step: GuideStep; index: number }) {
  const [copied, setCopied] = useState(false);
  const impact = IMPACT_CONFIG[step.impact];

  function copyPrompt() {
    if (!step.aiPrompt) return;
    navigator.clipboard.writeText(step.aiPrompt).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="rounded-lg border border-card-border bg-background p-4">
      {/* Header with step number, title, and impact badge */}
      <div className="flex items-start gap-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-500 text-xs font-bold text-white">
          {index + 1}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h4 className="text-sm font-semibold text-foreground">{step.title}</h4>
            <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-medium ${impact.className}`}>
              {impact.label}
            </span>
          </div>
          <p className="mt-1 text-sm leading-relaxed text-muted">{step.description}</p>
        </div>
      </div>

      {/* AI Prompt — copyable */}
      {step.aiPrompt && (
        <div className="mt-3 ml-10">
          <div className="group relative rounded-lg border border-accent-200/50 bg-accent-50/50 p-3">
            <div className="flex items-start gap-2">
              <span className="shrink-0 text-xs font-medium text-accent-600">💬 Prompt:</span>
              <p className="text-xs leading-relaxed text-foreground">{step.aiPrompt}</p>
            </div>
            <button
              type="button"
              onClick={copyPrompt}
              className="mt-2 inline-flex items-center gap-1 rounded-md bg-accent-500 px-2.5 py-1 text-[11px] font-medium text-white transition-all hover:bg-accent-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2"
            >
              {copied ? (
                <>✓ Kopiert</>
              ) : (
                <>📋 Prompt kopieren</>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
