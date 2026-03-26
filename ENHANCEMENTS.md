# Enhancements

## Pitfalls & Fragile Areas

<!-- Severity: 🔴 Will break | 🟡 Could break | 🟢 Worth noting -->

- 🔴 **API response not validated on client** — `src/app/page.tsx:33` — `response.json()` is cast directly to `FullAnalysis` without runtime validation. If the API shape changes or returns unexpected data, the UI will crash silently. Should parse through the Zod schema on the client too.

- 🟡 **Loading section always shows prompt 0** — `src/app/page.tsx:71` — `<LoadingSection currentPrompt={0} />` is hardcoded. The loading UI has a step-by-step progress indicator, but it never actually advances because `currentPrompt` is always 0. This is a cosmetic issue — the progress bar stays at 0% throughout loading.

- 🟡 **Competitor name deduplication is case-sensitive** — `src/components/ui/CompetitorOverview.tsx:14` and `src/lib/scoring.ts:112` — Competitors are aggregated by exact string match. "Ristorante Roma" and "ristorante roma" would count as two entries. Should normalize to lowercase before aggregating.

- 🟡 **No request abort on re-submit** — `src/app/page.tsx:22` — If the user submits a second analysis while the first is still loading, the first fetch is never cancelled. Both responses race, and whichever finishes last wins — potentially showing stale results. Should use `AbortController`.

- 🟡 **Location parsing for web search is fragile** — `src/app/api/analyze/route.ts:79` — `input.location.split(",")[0]?.trim()` assumes the location format is "City, District". If the user enters "10247 Berlin" or just "Berlin", the city extraction may be wrong. Should handle more formats.

- 🟢 **PromptResultCards uses array index as key for competitors** — `src/components/ui/PromptResultCards.tsx:96` — Competitor names are used as React keys (`key={comp}`). If the AI returns duplicate competitor names in one response, this will produce duplicate keys. Low likelihood but worth noting.

- 🟢 **ScoreRing animation CSS variable is unused** — `src/components/ui/ScoreRing.tsx:41-42` — Sets `--tw-animate-from` as an inline style, but the `animate-score-fill` keyframe in `globals.css:99-103` doesn't reference this variable. The animation works because the keyframe hardcodes `stroke-dashoffset: 283`, but the dynamic starting value is never used.

- 🟢 **No `aria-live` region for results** — `src/app/page.tsx:74-78` — When results appear after loading, screen readers aren't notified of the new content. Adding `aria-live="polite"` to the results container would improve accessibility.

## High-Impact Feature Ideas

| Feature                                                  | Why It Matters                                                                                                                                                                         | Effort |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| **Streaming results (show each prompt as it completes)** | Users currently wait 10-15s seeing nothing meaningful. Streaming each result card as it arrives would dramatically improve perceived performance and engagement.                       | Medium |
| **Multi-LLM comparison (Claude, Gemini, Perplexity)**    | The biggest product differentiator — show visibility across all major AI platforms, not just ChatGPT. Business owners would instantly see where they're visible and where they're not. | High   |
| **PDF/image export of results**                          | Business owners want to share results with their marketing team or agency. A one-click PDF with the score, radar chart, and recommendations would add real utility.                    | Low    |
| **"Erneut prüfen" button with diff**                     | Let users re-run the analysis and see what changed. Show green/red deltas on the score and per-category results. Creates a reason to come back.                                        | Low    |
| **Email capture for "KI-Sichtbarkeits-Report"**          | Gate the full PDF report behind an email. Instant lead generation for the tool owner while giving the business owner something tangible to keep.                                       | Low    |
