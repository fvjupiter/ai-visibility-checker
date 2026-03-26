# Enhancements

## Pitfalls & Fragile Areas

<!-- Severity: 🔴 Will break | 🟡 Could break | 🟢 Worth noting -->
<!-- All pitfalls below have been FIXED ✅ -->

- ~~🔴 **Crash when clearing required fields** — Fixed with `(form.businessName ?? "").trim()` null-safe guard.~~ ✅
- ~~🔴 **API response not validated on client** — Fixed with `fullAnalysisSchema.safeParse()` on client.~~ ✅
- ~~🟡 **Loading section always shows prompt 0** — Fixed with `useEffect` timer advancing `currentPrompt` every 5s.~~ ✅
- ~~🟡 **Competitor name deduplication is case-sensitive** — Fixed with `.toLowerCase()` normalization in both CompetitorOverview and scoring.ts.~~ ✅
- ~~🟡 **No request abort on re-submit** — Fixed with `AbortController` and silent `AbortError` handling.~~ ✅
- ~~🟡 **Location parsing for web search is fragile** — Fixed with `extractCity()` handling "City, District", "12345 City", "City District" formats.~~ ✅
- ~~🟢 **PromptResultCards uses array index as key for competitors** — Fixed with `key={comp}-${idx}` composite key.~~ ✅
- ~~🟢 **ScoreRing animation CSS variable is unused** — Fixed by removing the dead `--tw-animate-from` inline style.~~ ✅
- ~~🟢 **No `aria-live` region for results** — Fixed with `aria-live="polite"` on results container.~~ ✅

## High-Impact Feature Ideas

| Feature                                                  | Why It Matters                                                                                                                                                                         | Effort |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ |
| **Streaming results (show each prompt as it completes)** | Users currently wait 10-15s seeing nothing meaningful. Streaming each result card as it arrives would dramatically improve perceived performance and engagement.                       | Medium |
| **Multi-LLM comparison (Claude, Gemini, Perplexity)**    | The biggest product differentiator — show visibility across all major AI platforms, not just ChatGPT. Business owners would instantly see where they're visible and where they're not. | High   |
| **PDF/image export of results**                          | Business owners want to share results with their marketing team or agency. A one-click PDF with the score, radar chart, and recommendations would add real utility.                    | Low    |
| **"Erneut prüfen" button with diff**                     | Let users re-run the analysis and see what changed. Show green/red deltas on the score and per-category results. Creates a reason to come back.                                        | Low    |
| **Email capture for "KI-Sichtbarkeits-Report"**          | Gate the full PDF report behind an email. Instant lead generation for the tool owner while giving the business owner something tangible to keep.                                       | Low    |
