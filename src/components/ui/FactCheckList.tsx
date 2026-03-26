import type { DetailsFound } from "@/lib/schemas";

interface FactCheckListProps {
  detailsFound: DetailsFound | null;
  businessName: string;
}

const FACT_ITEMS: { key: keyof DetailsFound; label: string }[] = [
  { key: "name", label: "Name erkannt" },
  { key: "address", label: "Adresse bekannt" },
  { key: "addressCorrect", label: "Adresse korrekt" },
  { key: "openingHours", label: "Öffnungszeiten bekannt" },
  { key: "reviews", label: "Bewertungen erwähnt" },
  { key: "website", label: "Website bekannt" },
  { key: "specialties", label: "Spezialitäten bekannt" },
  { key: "phone", label: "Telefonnummer bekannt" },
];

export default function FactCheckList({ detailsFound, businessName }: FactCheckListProps) {
  if (!detailsFound) return null;

  const knownCount = FACT_ITEMS.filter((item) => detailsFound[item.key]).length;
  const totalCount = FACT_ITEMS.length;

  return (
    <div className="rounded-xl border border-card-border bg-card p-5">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold text-foreground">📋 Detail-Check</h3>
        <span className="text-sm font-medium text-muted">
          {knownCount} von {totalCount} bekannt
        </span>
      </div>
      <p className="mb-4 text-sm text-muted">
        Was weiß die KI über <strong className="text-foreground">{businessName}</strong>?
      </p>
      <div className="grid gap-2 sm:grid-cols-2">
        {FACT_ITEMS.map((item) => (
          <div
            key={item.key}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 transition-colors"
          >
            {detailsFound[item.key] ? (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-score-green/10 text-score-green text-xs">
                ✓
              </span>
            ) : (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-score-red/10 text-score-red text-xs">
                ✗
              </span>
            )}
            <span className={`text-sm ${detailsFound[item.key] ? "text-foreground" : "text-muted"}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
