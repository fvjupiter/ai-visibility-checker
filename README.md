# KI-Sichtbarkeits-Check

A web tool that lets local businesses check how visible they are in AI-powered search (ChatGPT). The user enters business details, the tool runs 6 strategically different prompts against OpenAI (with web search enabled), and returns a weighted visibility score (0–100) with per-prompt breakdowns, a fact-check, competitor analysis, and actionable improvement tips.

**Live showcase:** Bellissima Ristorante, Oderstraße 8, 10247 Berlin — click "Beispiel laden" to see a full analysis.

---

## Quick Start

```bash
pnpm install

# Create .env.local with your OpenAI API key
echo "OPENAI_API_KEY=sk-proj-..." > .env.local

pnpm dev
```

Open [http://localhost:3000](http://localhost:3000). Click "Beispiel laden" → "KI-Sichtbarkeit prüfen" to run the showcase.

## Approach & Prioritization

Given the 120-minute constraint, the time was split roughly:

| Phase | Time | Focus |
|-------|------|-------|
| **Concept & PRD** | ~15 min | Defined the 6-prompt strategy, scoring formula, and component tree before writing code |
| **Core engine** | ~30 min | Zod schemas, prompt generation, scoring algorithm, API route with parallel OpenAI calls |
| **UI components** | ~45 min | Form, results dashboard, score ring, radar chart, fact-check list, competitor bars, recommendations |
| **Polish & dark mode** | ~20 min | Dark mode toggle, radar chart visualization, animation tuning, error states |

**Key decision:** Invest in the prompt strategy and scoring methodology first — a creative measurement approach matters more than pixel-perfect UI in this context.

## How "AI Visibility" Is Measured

The tool doesn't just ask "do you know this business?" — it simulates 6 real-world search patterns that users actually use with ChatGPT:

| # | Category | What It Tests | Weight |
|---|----------|---------------|--------|
| 1 | **Direkte Suche** | Does the AI recognize the business by name? | 25% |
| 2 | **Kategorie-Suche** | Does it appear in "recommend me X in Y" lists? | 25% |
| 3 | **Best-of-Suche** | Ranking position in "best X near Y" queries | 20% |
| 4 | **Keyword-Suche** | Found when searching for specialties/keywords? | 15% |
| 5 | **Vergleichs-Suche** | Mentioned in competitive comparisons? | 15% |
| 6 | **Detail-Check** | How much does the AI know? (feeds fact-check, not scored) | — |

**Score formula:** Each category gets 0–100 based on mention, position, and sentiment. The weighted total produces a final 0–100 score classified as Unsichtbar → Sehr sichtbar.

All prompts use OpenAI's **web search** capability (Responses API) so results reflect current, real-world data — not just training data.

## Features

- **6-category AI analysis** with parallel OpenAI calls (all 6 run simultaneously)
- **Weighted visibility score** (0–100) with animated SVG score ring
- **Radar chart** showing the 5-axis visibility profile at a glance
- **Fact-check list** — what the AI knows vs. doesn't know (8 data points)
- **Competitor overview** — who gets recommended instead, with frequency bars
- **Rule-based recommendations** — actionable tips based on actual results
- **Expandable result cards** — see the original prompt, AI quote, and raw response per category
- **Showcase mode** — pre-fills Bellissima Ristorante data with one click
- **Dark mode** — toggle with system preference detection, no FOUC (inline script)
- **German UI** — all labels, prompts, and results in German
- **Works for any business type** — restaurants, doctors, plumbers, etc.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router, React 19, React Compiler) |
| Styling | Tailwind CSS v4 (`@theme` in globals.css, no config file) |
| AI | Vercel AI SDK v6 + `@ai-sdk/openai` with web search |
| Validation | Zod v4 (form input + structured AI output schemas) |
| Package manager | pnpm |

## Project Structure

```
src/
├── app/
│   ├── api/analyze/route.ts    # POST endpoint — 6 parallel OpenAI calls, structured JSON output
│   ├── globals.css             # Tailwind v4 theme tokens, dark mode, animations
│   ├── layout.tsx              # Root layout (Geist font, German lang, SEO meta)
│   └── page.tsx                # Client component — state orchestrator for form → loading → results
├── components/
│   ├── sections/
│   │   ├── HeroSection.tsx     # Headline + badge
│   │   ├── InputFormSection.tsx # 6-field form with validation + showcase button
│   │   ├── LoadingSection.tsx   # Step-by-step progress indicator
│   │   └── ResultsSection.tsx   # Dashboard orchestrator (composes all UI components)
│   └── ui/
│       ├── ScoreRing.tsx        # Animated SVG circular score (0–100)
│       ├── RadarChart.tsx       # 5-axis radar/spider chart (SVG)
│       ├── PromptResultCards.tsx # 6 expandable cards with mention/position/sentiment/quote
│       ├── FactCheckList.tsx    # 8-item checklist (what AI knows vs. doesn't)
│       ├── CompetitorOverview.tsx # Aggregated competitor mentions with frequency bars
│       ├── RecommendationsList.tsx # Rule-based improvement tips
│       └── DarkModeToggle.tsx   # Light/dark toggle with system preference detection
└── lib/
    ├── schemas.ts              # Zod schemas, TypeScript types, score labels
    ├── prompts.ts              # Dynamic prompt generation from user input
    └── scoring.ts              # Weighted score calculation + recommendation engine
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | OpenAI API key (needs access to `gpt-4o-mini` and web search) | Yes |

## Design Decisions

| Decision | Why |
|----------|-----|
| **6 distinct prompt categories** | Simulates how real users search — a single prompt can't capture all visibility dimensions |
| **Web search enabled** | AI answers based on current web data, not stale training knowledge — more accurate for local businesses |
| **Parallel API calls** | All 6 prompts fire simultaneously via `Promise.all` — total latency ≈ single slowest call (~8-15s) |
| **Structured output via Zod** | Forces the AI to return parseable JSON — no regex/string parsing of freeform text |
| **Rule-based recommendations** | Deterministic tips based on actual results — no second AI call needed, instant and predictable |
| **Client-side page.tsx** | Single-page app feel — form, loading, results all manage state in one component for simpler UX flow |
| **Sky blue accent (not emerald)** | Pivoted during build from the PRD's emerald to sky blue for better contrast and a more distinctive look |

## What I'd Build Next

1. **Multi-LLM comparison** — Run the same 6 prompts against Claude, Gemini, and Perplexity to show visibility across AI platforms
2. **Historical tracking** — Save results per business and show visibility trends over time ("your score improved from 45 to 72 this month")
3. **PDF export** — One-click download of the full analysis as a branded report — useful for business owners sharing with marketing teams
