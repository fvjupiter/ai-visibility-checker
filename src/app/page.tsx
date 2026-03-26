"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import HeroSection from "@/components/sections/HeroSection";
import InputFormSection from "@/components/sections/InputFormSection";
import LoadingSection from "@/components/sections/LoadingSection";
import ResultsSection from "@/components/sections/ResultsSection";
import DarkModeToggle from "@/components/ui/DarkModeToggle";
import { fullAnalysisSchema, PROMPT_CATEGORIES } from "@/lib/schemas";
import type { BusinessInput, FullAnalysis } from "@/lib/schemas";

export default function Home() {
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<FullAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentPrompt, setCurrentPrompt] = useState(0);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Simulate loading progress — advance prompt step every ~5s
  // (6 prompts run in parallel, but progress animates sequentially for UX)
  useEffect(() => {
    if (!isLoading) {
      setCurrentPrompt(0);
      return;
    }

    const totalSteps = PROMPT_CATEGORIES.length;
    const stepInterval = 5000; // ms between steps

    const timer = setInterval(() => {
      setCurrentPrompt((prev) => {
        if (prev >= totalSteps - 1) {
          clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, stepInterval);

    return () => clearInterval(timer);
  }, [isLoading]);

  const handleSubmit = useCallback(async (data: BusinessInput) => {
    // Abort any in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setAnalysis(null);
    setError(null);
    setCurrentPrompt(0);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(errorData?.error || `Fehler: ${response.status}`);
      }

      const json = await response.json();

      // Validate response with Zod schema
      const parseResult = fullAnalysisSchema.safeParse(json);
      if (!parseResult.success) {
        console.error("API response validation failed:", parseResult.error.flatten());
        throw new Error("Die API-Antwort hat ein unerwartetes Format. Bitte versuche es erneut.");
      }

      const result = parseResult.data as FullAnalysis;
      setAnalysis(result);

      // Scroll to results
      setTimeout(() => {
        document.getElementById("results")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } catch (err) {
      // Don't show error for intentional aborts
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError(err instanceof Error ? err.message : "Ein unerwarteter Fehler ist aufgetreten");
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Dark mode toggle — fixed top right */}
      <div className="fixed top-4 right-4 z-50">
        <DarkModeToggle />
      </div>

      <main className="flex-1">
        <HeroSection />
        <InputFormSection onSubmit={handleSubmit} isLoading={isLoading} />

        {/* Error state */}
        {error && (
          <section className="px-6 pb-8">
            <div className="mx-auto max-w-2xl rounded-xl border border-score-red/20 bg-score-red/5 p-4">
              <p className="text-sm text-score-red font-medium">⚠️ {error}</p>
              <p className="mt-1 text-xs text-muted">
                Bitte versuche es erneut oder prüfe deine Eingaben.
              </p>
            </div>
          </section>
        )}

        {/* Loading state */}
        {isLoading && <LoadingSection currentPrompt={currentPrompt} />}

        {/* Results */}
        {analysis && (
          <div id="results" aria-live="polite">
            <ResultsSection analysis={analysis} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-card-border py-6 text-center text-sm text-muted">
        <div className="mx-auto max-w-3xl px-6">
          <p>
            KI-Sichtbarkeits-Check · Powered by OpenAI · {new Date().getFullYear()}
          </p>
          <p className="mt-1 text-xs">
            Die Ergebnisse basieren auf KI-generierten Antworten und können variieren.
          </p>
        </div>
      </footer>
    </div>
  );
}
