import { getScoreLabel } from "@/lib/schemas";

interface ScoreRingProps {
  score: number;
}

export default function ScoreRing({ score }: ScoreRingProps) {
  const { label, color } = getScoreLabel(score);

  // SVG circle math: radius=45, circumference=2*pi*45≈283
  const circumference = 283;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative h-48 w-48 sm:h-56 sm:w-56">
        <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
          {/* Background circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted-bg"
          />
          {/* Score circle */}
          <circle
            cx="50"
            cy="50"
            r="45"
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="animate-score-fill"
            style={{
              "--tw-animate-from": `stroke-dashoffset: ${circumference}`,
            } as React.CSSProperties}
          />
        </svg>
        {/* Score text in center */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-bold tabular-nums text-foreground sm:text-6xl">
            {score}
          </span>
          <span className="text-sm font-medium text-muted">von 100</span>
        </div>
      </div>
      {/* Label */}
      <div
        className="rounded-full px-4 py-1.5 text-sm font-semibold"
        style={{ backgroundColor: `${color}20`, color }}
      >
        {label}
      </div>
    </div>
  );
}
