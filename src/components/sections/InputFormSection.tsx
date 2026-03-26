"use client";

import { useState } from "react";
import type { BusinessInput } from "@/lib/schemas";

const SHOWCASE_DATA: BusinessInput = {
  businessName: "Bellissima Ristorante",
  category: "Italienisches Restaurant",
  location: "Berlin, Friedrichshain",
  address: "Oderstraße 8, 10247",
  website: "bellissima-ristorante.de",
  keywords: "Pizza, Pasta, Tiramisu",
};

interface InputFormSectionProps {
  onSubmit: (data: BusinessInput) => void;
  isLoading: boolean;
}

export default function InputFormSection({ onSubmit, isLoading }: InputFormSectionProps) {
  const [form, setForm] = useState<BusinessInput>({
    businessName: "",
    category: "",
    location: "",
    address: null,
    website: null,
    keywords: null,
  });

  const isValid = (form.businessName ?? "").trim() !== "" && (form.category ?? "").trim() !== "" && (form.location ?? "").trim() !== "";

  function handleChange(field: keyof BusinessInput, value: string) {
    setForm((prev) => ({
      ...prev,
      [field]: value || null,
    }));
  }

  function loadShowcase() {
    setForm(SHOWCASE_DATA);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || isLoading) return;
    onSubmit(form);
  }

  const FIELDS = [
    { key: "businessName" as const, label: "Unternehmensname", placeholder: "Bellissima Ristorante", required: true },
    { key: "category" as const, label: "Branche / Kategorie", placeholder: "Italienisches Restaurant", required: true },
    { key: "location" as const, label: "Stadt + Bezirk", placeholder: "Berlin, Friedrichshain", required: true },
    { key: "address" as const, label: "Straße + Hausnummer", placeholder: "Oderstraße 8, 10247", required: false },
    { key: "website" as const, label: "Website", placeholder: "bellissima-ristorante.de", required: false },
    { key: "keywords" as const, label: "Keywords / Spezialitäten", placeholder: "Pizza, Pasta, Tiramisu", required: false },
  ];

  return (
    <section id="check" className="px-6 pb-16">
      <div className="mx-auto max-w-2xl">
        <div className="rounded-2xl border border-card-border bg-card p-6 shadow-sm sm:p-8">
          {/* Showcase button */}
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground">Dein Unternehmen</h2>
            <button
              type="button"
              onClick={loadShowcase}
              disabled={isLoading}
              className="text-sm font-medium text-accent-600 transition-colors hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 rounded-md px-2 py-1 disabled:opacity-50"
            >
              📍 Beispiel laden
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Required fields */}
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.slice(0, 3).map((field) => (
                <FormField
                  key={field.key}
                  label={field.label}
                  placeholder={field.placeholder}
                  required={field.required}
                  value={form[field.key] ?? ""}
                  onChange={(v) => handleChange(field.key, v)}
                  disabled={isLoading}
                  className={field.key === "businessName" ? "sm:col-span-2" : ""}
                />
              ))}
            </div>

            {/* Optional fields */}
            <div className="grid gap-4 sm:grid-cols-2">
              {FIELDS.slice(3).map((field) => (
                <FormField
                  key={field.key}
                  label={field.label}
                  placeholder={field.placeholder}
                  required={field.required}
                  value={form[field.key] ?? ""}
                  onChange={(v) => handleChange(field.key, v)}
                  disabled={isLoading}
                />
              ))}
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={!isValid || isLoading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-accent-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition-all hover:bg-accent-700 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:shadow-sm"
            >
              {isLoading ? (
                <>
                  <LoadingSpinner />
                  Analysiere...
                </>
              ) : (
                <>🔍 KI-Sichtbarkeit prüfen</>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────

function FormField({
  label,
  placeholder,
  required,
  value,
  onChange,
  disabled,
  className = "",
}: {
  label: string;
  placeholder: string;
  required: boolean;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
        {required && <span className="ml-0.5 text-score-red">*</span>}
        {!required && <span className="ml-1 text-xs text-muted">(optional)</span>}
      </label>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        required={required}
        className="w-full rounded-lg border border-card-border bg-background px-3.5 py-2.5 text-sm text-foreground placeholder:text-muted/50 transition-colors focus-visible:border-accent-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/20 disabled:opacity-60"
      />
    </div>
  );
}

function LoadingSpinner() {
  return (
    <svg className="h-5 w-5 animate-spin" viewBox="0 0 24 24" fill="none">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}
