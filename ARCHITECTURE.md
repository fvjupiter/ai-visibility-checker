# Architecture

## System Overview

Single-page Next.js 16 app with one API route. The client manages form → loading → results state transitions. The API route generates 6 prompts from user input, fires them in parallel against OpenAI (with web search), parses structured JSON responses via Zod, calculates a weighted score, and returns the full analysis. No database, no auth, no sessions — stateless by design for MVP.

## Data Flow

```
User fills form
     │
     ▼
page.tsx (client) ──POST──▶ /api/analyze (server)
                                │
                                ├─ Validate input (Zod)
                                ├─ Generate 6 prompts (lib/prompts.ts)
                                ├─ Fire all 6 via Promise.all
                                │    ├─ Prompt 1 → OpenAI gpt-4o-mini + web search → structured JSON
                                │    ├─ Prompt 2 → ...
                                │    ├─ ...
                                │    └─ Prompt 6 → ...
                                ├─ Calculate weighted score (lib/scoring.ts)
                                ├─ Generate recommendations (lib/scoring.ts)
                                └─ Return FullAnalysis JSON
                                │
     ◀──────────────────────────┘
     │
page.tsx renders ResultsSection
     ├─ ScoreRing (animated 0-100)
     ├─ RadarChart (5-axis SVG)
     ├─ FactCheckList (8 items from detail-check prompt)
     ├─ PromptResultCards (6 expandable cards)
     ├─ CompetitorOverview (aggregated frequency bars)
     └─ RecommendationsList (rule-based tips)
```

## Folder Structure

```
src/
├── app/
│   ├── api/analyze/route.ts    # The only API endpoint — orchestrates all AI calls
│   ├── globals.css             # Design tokens, dark mode vars, Tailwind v4 @theme
│   ├── layout.tsx              # Root layout — font loading, metadata, dark mode script
│   └── page.tsx                # Client component — owns all app state (form data, loading, results, error)
├── components/
│   ├── sections/               # Page-level layout blocks (Hero, Form, Loading, Results)
│   └── ui/                     # Reusable display components (ScoreRing, RadarChart, etc.)
└── lib/
    ├── schemas.ts              # Single source of truth for all types and Zod schemas
    ├── prompts.ts              # Prompt template engine — generates 6 prompts from BusinessInput
    └── scoring.ts              # Score calculation (weighted formula) + recommendation rules
```

## Key Decisions & Trade-offs

| Decision | Why | Trade-off |
|----------|-----|-----------|
| **All 6 prompts in parallel** | Reduces total latency from ~60s (sequential) to ~10-15s (parallel). Critical for the "30 seconds" UX promise. | All-or-nothing — if one fails, the others still succeed (graceful per-prompt error handling). |
| **`generateText` + `Output.object` instead of `generateObject`** | The web search tool requires `generateText` — `generateObject` doesn't support tool use. Structured output is still enforced via `Output.object({ schema })`. | Slightly more complex API than a plain `generateObject` call. |
| **Zod for both input validation and AI output** | One schema language for everything. Input validation catches bad form data server-side. Output schemas force the AI to return parseable JSON. | AI sometimes returns partial data — handled with `?? false` / `?? null` fallbacks throughout. |
| **Client-side `page.tsx` as state orchestrator** | Simple mental model — one component owns `isLoading`, `analysis`, `error`. No complex state management library needed. | Entire page is a client component — no benefit from RSC for the main page. Acceptable for a single-page tool. |
| **Rule-based recommendations (not AI-generated)** | Deterministic, instant, no extra API cost. Tips are directly tied to what the analysis found. | Less nuanced than a second AI call would be. Good enough for MVP, easy to extend. |
| **No streaming / progressive loading** | All 6 prompts return together. The loading section shows a static progress indicator. | User sees nothing until all 6 complete (~10-15s). Streaming would improve perceived performance but adds significant complexity. |
| **Dark mode with inline `<script>`** | Prevents flash of wrong theme on page load. `localStorage` is read before first paint. | Small inline script in `<head>` — worth it for the UX improvement. |
| **No database / no auth** | MVP is a stateless tool. Results are ephemeral — run the check, see results, done. | No history, no saved results, no user accounts. Intentional for v1 scope. |

## AI Integration Details

**Model:** `gpt-4o-mini` — fast, cheap, good enough for local business knowledge.

**Web search:** Enabled via OpenAI's Responses API (`openai.tools.webSearch`). This is critical — without web search, the AI relies only on training data which is stale for local businesses. With web search, it pulls current Google Business / Yelp / TripAdvisor data.

**Structured output:** Each prompt uses a Zod schema via `Output.object({ schema })`. Two schema variants exist:
- `standardResultSchema` — for prompts 1-5 (mentioned, position, sentiment, quote, competitors)
- `detailResultSchema` — for prompt 6 (adds `detailsFound` with 8 boolean fields)

**Error handling:** Each prompt has its own try/catch. If one prompt fails (rate limit, timeout, parse error), it returns a graceful fallback result (`mentioned: false`, error message in `rawResponse`). The other 5 prompts still succeed.
