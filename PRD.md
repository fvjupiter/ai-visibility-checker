# AI Visibility Checker — Product Requirements Document

## Project Overview

A web tool that lets local businesses (restaurants, doctors, plumbers, etc.) check how visible they are in AI-powered search. Users enter their business details, and the tool runs 6 strategic prompts against OpenAI (with web search enabled) to measure whether ChatGPT knows, recommends, and correctly describes their business. Results are displayed as a weighted visibility score (0–100) with per-prompt breakdowns and actionable improvement tips.

**Target audience:** Local business owners in Germany who want to understand their AI visibility.
**Showcase example:** Bellissima Ristorante, Oderstraße 8, 10247 Berlin.

## Unique Value Proposition

### Positioning
AI Visibility Checker is a free web tool for local businesses that reveals whether AI assistants like ChatGPT recommend them — and shows exactly what the AI knows (and doesn't know) about their business.

### Competitive Landscape
| Competitor | Strength | Gap |
|---|---|---|
| BrightLocal / Semrush | Comprehensive Google/Maps SEO tracking | Zero AI/LLM visibility analysis |
| Ahrefs / Mangools | Keyword ranking, backlink analysis | Traditional search engines only |
| Manual ChatGPT testing | Free, anyone can try | No scoring, no structure, no repeatability |

### Our Differentiator
No existing tool measures AI visibility for local businesses. This opens a completely new category — it doesn't compete with SEO tools, it complements them by covering the blind spot of AI-powered search.

### Why Someone Switches
More and more customers ask ChatGPT "best Italian restaurant near me" instead of Googling. Business owners have no idea if they appear in those answers. This tool gives them that answer in 30 seconds.

## MVP Scope

### Core Features (v1)
1. **Business Input Form** — Collects business name, category, location, and optional fields (address, website, keywords) to generate tailored AI prompts
2. **6-Category AI Prompt Analysis** — Sends 6 strategically different prompts to OpenAI with web search, each testing a different visibility dimension (direct recognition, category search, best-of ranking, keyword search, competitor comparison, detail knowledge)
3. **Visibility Score & Results Dashboard** — Calculates a weighted 0–100 score, shows per-prompt result cards with original AI quotes, a fact-check list, competitor mentions, and auto-generated improvement tips

### Out of Scope (v2+)
- User accounts and historical tracking
- PDF/image export of results
- Multi-LLM comparison (Gemini, Claude, Perplexity)
- Radar chart visualization (5-axis dimension chart)
- A/B prompt consistency testing (same question varied)
- Multilingual prompts (English for tourist perspective)
- Confidence indicator per AI response
- "KI-Profil" summary (second AI call meta-analysis)
- Competitor deep-dive analysis

### Success Criteria
- [ ] Showcase example (Bellissima Ristorante) produces a complete, visually clear result
- [ ] Full analysis completes within 30 seconds
- [ ] Works for any local business type (not just restaurants)

### Timeline
90 minutes remaining — ship a working MVP.

## Tech Stack
- **Framework:** Next.js 16 (App Router, React 19, React Compiler)
- **Styling:** Tailwind CSS v4 (no config file, `@theme` in globals.css)
- **AI:** Vercel AI SDK v6 (`ai`, `@ai-sdk/openai`, `@ai-sdk/react`, `zod`)
- **AI Features:** OpenAI `gpt-4o-mini` with web search via Responses API, `generateObject` with Zod schemas for structured JSON output
- **Package Manager:** pnpm

## Design Direction
- **Aesthetic:** clean tech dashboard, trustworthy and data-focused
- **Primary color:** `emerald-600` (trust, growth, visibility)
- **Accent for danger/low scores:** red-500 through amber-500 gradient
- **Font pairing:** Geist Sans (already installed via Next.js) — clean, professional
- **Dark mode:** No (light mode only for MVP)
- **Background:** Clean white with subtle gray section separators

## Routes

| Route | Type | Key Sections | Data Source |
|---|---|---|---|
| `/` | static | HeroSection, InputFormSection, ResultsSection | OpenAI API (server action, streaming) |

Single-page application. The form submits via a server action, results appear below with progressive loading as each prompt completes.

### API Route

| Route | Method | Purpose |
|---|---|---|
| Server Action: `analyzeVisibility` | POST | Accepts form data, generates 6 prompts, calls OpenAI for each, returns structured JSON results |

## Section Specifications

### HeroSection (/)
- **Variant:** centered hero — headline + subheadline + subtle badge
- **Headline:** "Ist dein Unternehmen in ChatGPT sichtbar?"
- **Subheadline:** "Finde in 30 Sekunden heraus, ob KI-Assistenten dein Unternehmen kennen und empfehlen — kostenlos."
- **Badge:** "Kostenlos testen" or "Powered by OpenAI"
- **No CTA button** — the form section directly below serves as the CTA

### InputFormSection (/)
- **Variant:** centered card form with clear field labels
- **Fields:**

| Field | Label | Type | Required | Placeholder |
|---|---|---|---|---|
| businessName | Unternehmensname | text | Yes | "Bellissima Ristorante" |
| category | Branche / Kategorie | text | Yes | "Italienisches Restaurant" |
| location | Stadt + Bezirk | text | Yes | "Berlin, Friedrichshain" |
| address | Straße + Hausnummer | text | No | "Oderstraße 8, 10247" |
| website | Website | url | No | "bellissima-ristorante.de" |
| keywords | Keywords / Spezialitäten | text | No | "Pizza, Pasta, Tiramisu" |

- **Showcase Button:** "Beispiel laden" — pre-fills all fields with Bellissima Ristorante data
- **Submit Button:** "KI-Sichtbarkeit prüfen" — disabled until required fields are filled
- **Loading State:** Button shows spinner + "Analysiere..." while processing

### ResultsSection (/)
- **Appears only after form submission**
- **Variant:** stacked dashboard layout with score header + detail cards

#### Sub-components:

**ScoreRing**
- Large animated circular score indicator (0–100)
- Color gradient: 0–19 dark red, 20–39 red, 40–59 orange, 60–79 yellow, 80–100 green
- Score label below: "Sehr sichtbar" / "Sichtbar" / "Teilweise sichtbar" / "Kaum sichtbar" / "Unsichtbar"
- Score breakdown text showing weighted category scores

| Score Range | Label | Color |
|---|---|---|
| 80–100 | Sehr sichtbar | Green (emerald-500) |
| 60–79 | Sichtbar | Yellow (yellow-500) |
| 40–59 | Teilweise sichtbar | Orange (orange-500) |
| 20–39 | Kaum sichtbar | Red (red-500) |
| 0–19 | Unsichtbar | Dark red (red-800) |

**FactCheckList**
- Checklist showing what the AI knows vs. doesn't know about the business
- Items: Name erkannt, Adresse korrekt, Branche korrekt, Website bekannt, Öffnungszeiten bekannt, Bewertungen erwähnt
- Each item: green checkmark or red X

**PromptResultCards**
- 6 expandable/collapsible cards, one per prompt category
- Each card shows:
  - Prompt category name + icon
  - Erwähnt: Ja/Nein badge
  - Position: "1. Empfehlung" / "3. von 5" / "Nicht genannt"
  - Sentiment: Positiv / Neutral / Negativ badge
  - Quote: The exact excerpt from the AI response where the business is mentioned (highlighted)
  - Competitors: List of other businesses mentioned instead

**CompetitorOverview**
- Aggregated list of competitors mentioned across all 6 prompts
- Shows frequency: "Restaurant X — in 4 von 6 Antworten erwähnt"
- Sorted by mention frequency

**RecommendationsList**
- Auto-generated improvement tips based on analysis results
- Rule-based logic (not AI-generated in v1):
  - Not recognized → "Stelle sicher, dass dein Unternehmen auf Google Business, Yelp und TripAdvisor gelistet ist"
  - Wrong address → "Aktualisiere deine Adresse auf allen Plattformen konsistent"
  - Competitors dominate → "Deine Konkurrenten [X, Y] werden häufiger empfohlen. Stärke deine Online-Präsenz durch mehr Bewertungen"
  - No specialties known → "Erwähne deine Spezialitäten prominent auf deiner Website und in Bewertungsportalen"
  - Low detail knowledge → "Ergänze dein Google Business Profil mit Öffnungszeiten, Fotos und Beschreibung"
  - Good visibility → "Deine KI-Sichtbarkeit ist gut! Halte deine Online-Präsenz aktuell, um sie zu behalten"

## Prompt Strategy

### Prompt Generation
Prompts are dynamically generated from the user's input. The 6 categories work for any business type:

| # | Category | Prompt Template | Weight | What It Measures |
|---|---|---|---|---|
| 1 | Direkte Suche | "Kennst du {businessName} in {location}? Was weißt du darüber?" | 25% | Direct recognition — does the AI know this business exists? |
| 2 | Kategorie-Suche | "Empfehle mir {category} in {location}" | 25% | Category recommendation — does it appear in lists? |
| 3 | Best-of-Suche | "Was sind die besten {category} in der Nähe von {address OR location}?" | 20% | Ranking position in top lists |
| 4 | Keyword-Suche | "Wo bekomme ich {keywords OR 'gute Angebote'} in {location}?" | 15% | Visibility for specific keyword searches |
| 5 | Vergleichs-Suche | "Vergleiche {category} in {location}" | 15% | Competitive comparison mentions |
| 6 | Detail-Check | "Was weißt du über {businessName} in {location}? Nenne Adresse, Öffnungszeiten, Bewertungen, Spezialitäten." | — | Detail knowledge depth (feeds into FactCheckList, not scored separately) |

### Structured Response Schema (Zod)
Each prompt returns structured JSON via `generateObject`. Schema per prompt:

```
{
  mentioned: boolean,           // Was the business mentioned?
  position: number | null,      // Position in list (1 = first, null = not listed)
  totalResults: number | null,  // Total businesses mentioned
  sentiment: "positive" | "neutral" | "negative" | null,
  quote: string | null,         // Exact text mentioning the business
  competitors: string[],        // Other businesses mentioned
  detailsFound: {               // Only for Detail-Check prompt
    name: boolean,
    address: boolean,
    addressCorrect: boolean,
    openingHours: boolean,
    reviews: boolean,
    website: boolean,
    specialties: boolean,
    phone: boolean
  } | null,
  rawResponse: string           // Full AI response text
}
```

### Score Calculation (Programmatic)
```
directScore      = prompt1.mentioned ? 100 : 0
categoryScore    = prompt2.mentioned ? (100 - (prompt2.position - 1) * 20) : 0  // 1st=100, 2nd=80, etc.
rankingScore     = prompt3.mentioned ? (100 - (prompt3.position - 1) * 20) : 0
keywordScore     = prompt4.mentioned ? 100 : 0
comparisonScore  = prompt5.mentioned ? (prompt5.sentiment === "positive" ? 100 : 60) : 0

totalScore = directScore * 0.25 + categoryScore * 0.25 + rankingScore * 0.20 + keywordScore * 0.15 + comparisonScore * 0.15
```

Clamped to 0–100. Detail-Check (prompt 6) does not contribute to score but feeds the FactCheckList.

## Functional Requirements

- [ ] Form validates required fields (businessName, category, location) before enabling submit
- [ ] Form has a "Beispiel laden" button that pre-fills Bellissima Ristorante showcase data
- [ ] Server action generates 6 prompts dynamically from user input using the template strategy above
- [ ] Each prompt is sent to OpenAI (`gpt-4o-mini`) with web search enabled via the Responses API
- [ ] AI responses are returned as structured JSON using `generateObject` with Zod schemas
- [ ] If a response fails to parse, retry once with stricter instructions before marking as error
- [ ] Overall visibility score (0–100) is calculated programmatically using the weighted formula
- [ ] Results display progressively as each prompt completes (not all-at-once)
- [ ] Each prompt result is shown as an expandable card with mention status, position, sentiment, quote, and competitors
- [ ] FactCheckList shows what the AI knows/doesn't know (from Detail-Check prompt)
- [ ] Competitors are aggregated across all prompts with mention frequency
- [ ] Rule-based recommendations are generated based on analysis results
- [ ] Score ring animates on appearance with correct color based on score range
- [ ] Error states are shown for API failures or rate limits
- [ ] The tool works for any local business type, not just restaurants
- [ ] UI is in German (all labels, prompts, results, tips)
