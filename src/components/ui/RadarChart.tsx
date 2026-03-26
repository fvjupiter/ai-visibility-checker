import type { PromptCategoryId } from "@/lib/schemas";

interface RadarChartProps {
  scores: Record<PromptCategoryId, number>;
}

// 5 axes: direct, category, bestof, keyword, comparison (skip detail — weight 0)
const AXES = [
  { id: "direct" as const, label: "Direkt" },
  { id: "category" as const, label: "Kategorie" },
  { id: "bestof" as const, label: "Best-of" },
  { id: "keyword" as const, label: "Keyword" },
  { id: "comparison" as const, label: "Vergleich" },
] as const;

const SVG_WIDTH = 340;
const SVG_HEIGHT = 300;
const CENTER_X = SVG_WIDTH / 2;
const CENTER_Y = SVG_HEIGHT / 2;
const RADIUS = 90;
const LEVELS = 4; // Concentric rings at 25%, 50%, 75%, 100%

/** Get (x, y) on the radar for a given axis index and value (0–100). */
function polarToCartesian(axisIndex: number, value: number): [number, number] {
  const angleStep = (2 * Math.PI) / AXES.length;
  // Start from top (-π/2) and go clockwise
  const angle = angleStep * axisIndex - Math.PI / 2;
  const r = (value / 100) * RADIUS;
  return [CENTER_X + r * Math.cos(angle), CENTER_Y + r * Math.sin(angle)];
}

/** Build an SVG polygon points string for a given set of values. */
function polygonPoints(values: number[]): string {
  return values.map((v, i) => polarToCartesian(i, v).join(",")).join(" ");
}

export default function RadarChart({ scores }: RadarChartProps) {
  const values = AXES.map((axis) => scores[axis.id] ?? 0);

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        className="w-full max-w-[340px] h-auto"
        aria-label="Radar-Diagramm der Sichtbarkeitsdimensionen"
      >
        {/* Concentric level rings */}
        {Array.from({ length: LEVELS }, (_, level) => {
          const pct = ((level + 1) / LEVELS) * 100;
          return (
            <polygon
              key={level}
              points={polygonPoints(AXES.map(() => pct))}
              fill="none"
              stroke="var(--card-border)"
              strokeWidth={level === LEVELS - 1 ? 1.2 : 0.6}
              opacity={0.6}
            />
          );
        })}

        {/* Axis lines from center to each vertex */}
        {AXES.map((_, i) => {
          const [x, y] = polarToCartesian(i, 100);
          return (
            <line
              key={i}
              x1={CENTER_X}
              y1={CENTER_Y}
              x2={x}
              y2={y}
              stroke="var(--card-border)"
              strokeWidth={0.6}
              opacity={0.5}
            />
          );
        })}

        {/* Filled data polygon */}
        <polygon
          points={polygonPoints(values)}
          fill="var(--accent-400)"
          fillOpacity={0.2}
          stroke="var(--accent-500)"
          strokeWidth={2}
          strokeLinejoin="round"
          className="transition-all duration-700"
        />

        {/* Data points (dots on each axis) */}
        {values.map((v, i) => {
          const [cx, cy] = polarToCartesian(i, v);
          return (
            <circle
              key={i}
              cx={cx}
              cy={cy}
              r={3.5}
              fill="var(--accent-500)"
              stroke="var(--card)"
              strokeWidth={1.5}
            />
          );
        })}

        {/* Axis labels */}
        {AXES.map((axis, i) => {
          const [x, y] = polarToCartesian(i, 128);
          // Determine text-anchor based on position
          let anchor: "start" | "middle" | "end" = "middle";
          if (x < CENTER_X - 10) anchor = "end";
          else if (x > CENTER_X + 10) anchor = "start";
          return (
            <text
              key={axis.id}
              x={x}
              y={y}
              textAnchor={anchor}
              dominantBaseline="central"
              className="fill-muted text-[10px] font-medium"
            >
              {axis.label}
            </text>
          );
        })}

        {/* Score values next to dots */}
        {values.map((v, i) => {
          const [x, y] = polarToCartesian(i, v > 15 ? v - 12 : v + 14);
          return (
            <text
              key={`val-${i}`}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              className="fill-foreground text-[9px] font-bold"
            >
              {v}
            </text>
          );
        })}
      </svg>
    </div>
  );
}
