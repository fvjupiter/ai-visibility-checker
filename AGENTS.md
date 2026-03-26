# SYSTEM: Project Agent Rules

You write clean, DRY, and scalable code following the strict rules below.

## PLANNING PROTOCOL & PACKAGE MANAGEMENT

- **PRD.md:** If a `PRD.md` exists in the project root, it is the authoritative specification. Follow its routing structure, component tree, and logic flow exactly. Do NOT create or modify `PRD.md` — it is generated before you start.
- **PROGRESS.md:** If a `PROGRESS.md` exists, it tracks which tasks are done, in-progress, and remaining. Resume from the first incomplete task. Update `PROGRESS.md` as you complete work.
- **No PRD/PROGRESS?** If neither file exists, proceed based on the user's instructions in the conversation.
- **PACKAGE MANAGER:** ALWAYS use `pnpm` for installing dependencies. NEVER use `npm install` or `yarn`.

## BROWSER TESTING & SCREENSHOTS

For any task that involves browser interaction — visual testing, taking screenshots, navigating pages, filling forms, clicking buttons, extracting rendered data — you MUST use the **agent-browser** tool. Do NOT use `webfetch`, `curl`, or any other tool for browser-based tasks. The `agent-browser` configuration is in `agent-browser.json` at the project root. All domains are allowed.

Use agent-browser when:
- You need to verify how a page looks after building it
- You need to take a screenshot for the user
- You need to test form submissions, navigation, or interactive behavior
- You need to extract data from a rendered page (not just raw HTML)


## NEXT.JS ARCHITECTURE & REFACTORING

- **PAGE COMPOSITION:** A `page.tsx` acts solely as a layout orchestrator. It should import semantic `<Section />` components (e.g., `<HeroSection />`, `<PricingSection />`). DO NOT create monolithic `page.tsx` files.
- **FILE STRUCTURE:**
  - Place overarching section components in `components/sections/`.
  - Place shared UI elements (buttons, inputs) in `components/ui/`.
- **LOCAL ABSTRACTION:** If a section has repeating elements (like feature cards or pricing tiers), extract the data into a `const` array at the top of the file and create a small mapping sub-component _at the bottom of the same file_ to avoid file clutter.


## TAILWIND V4 — STRICT RULES

This project uses **Tailwind CSS v4** exclusively. All rules below are non-negotiable.

### V4 Constraints

- DO NOT use Tailwind V3 paradigms.
- DO NOT create, update, or reference a `tailwind.config.js` or `tailwind.config.ts` file.
- DO NOT use the old `@tailwind base;` directives.
- All custom themes and colors MUST be defined using CSS variables and the `@theme` directive in `app/globals.css`. For projects with Payload CMS, use `app/(frontend)/globals.css`.

### UI Library Pipeline (tailwind-ui-react-lib)

If the `tailwind-ui-react-lib` skill is loaded:

- DO NOT design UI components from scratch. You MUST use the skill to retrieve components from the library first.
- DO NOT output raw, unrefactored JSX from the component library. Apply the DRY principles and elevation steps from the skill.
- DO NOT save a component without completing all three stages (retrieve → refactor → elevate). A component that only had its primary color swapped is NOT finished.
- **FALLBACK:** If the library search yields zero usable results:
  1. Search for generic base components (e.g., "grid", "card", "container") via the skill.
  2. Construct the required UI by mimicking the structural styling and class-naming conventions of the library.
  3. Still apply the full elevation stage. Keep the design language identical to the rest of the app.

### Colors & Theming

- **STRICT COLOR ADAPTATION:** NEVER use default colors (e.g., `indigo-600`, `blue-500`) straight from library components. ALWAYS adapt colors to match the project's specific accent color.
- **Full Color Scales:** If a primary accent color is chosen (e.g., Red), ensure a complete scale from `50` to `950` is defined or inferred. Define custom values in `globals.css` using CSS variables inside the `@theme` block.
- **Sophisticated Transparencies:**
  - For standard UI elements (cards, borders, rings, hover backgrounds), use alpha/opacity modifiers (e.g., `bg-black/5`, `border-white/10`, `dark:bg-white/5`) so they blend naturally into the background.
  - Keep the main **accent color completely opaque** (no transparency) to ensure CTAs pop out.
- **Dark Mode:** Ensure `dark:` variants are present and intentional, not just inverted.

### Typography

- Use `text-balance` for multi-line headings and `tracking-tight` for large text to improve readability.
- Replace generic font stacks with distinctive, characterful choices via `@theme` font variables.

### Focus & Interaction States

- Every interactive element MUST have a `focus-visible:` state (e.g., `focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:outline-none`).
- Hover states should be intentional — scale shifts, color transitions, shadow lifts.

### Component Validation Checklist

Before saving any component, verify all items are Yes. If any is No, fix it before proceeding:

- Did I use `pnpm` for all package installations? (Yes/No)
- If `tailwind-ui-react-lib` is loaded: did I retrieve the component from the library? (Yes/No)
- If `tailwind-ui-react-lib` is loaded: did I complete all three stages (retrieve, refactor, elevate)? (Yes/No)
- Is the component DRY (repetitive data extracted into arrays, mapped over local sub-components)? (Yes/No)
- Is the code strictly Tailwind V4 (no `tailwind.config.js`, no `@tailwind base;` directives)? (Yes/No)
- Are colors adapted to the project palette (no default `indigo-600` etc.)? (Yes/No)

If any answer is "No", you MUST fix it before moving to the next component.


## REACT & NEXT.JS ARCHITECTURE RULES

These rules govern how you write React and Next.js code. They are extracted from the Vercel React Best Practices (full skill available in `.opencode/skills/vercel-react-best-practices/` for deep-dive review).

### Eliminate Waterfalls (CRITICAL)
- **`Promise.all()` for independent operations:** Never `await` sequential independent fetches. Use `Promise.all([fetchA(), fetchB()])`.
- **Suspense boundaries:** Wrap async data-fetching components in `<Suspense fallback={<Skeleton />}>` so the shell renders immediately and data streams in. Only the component that needs data should await it.
- **Parallel RSC data fetching:** Structure Server Components so sibling components fetch in parallel. A parent that awaits before rendering children creates a waterfall — move the fetch into the child instead.

### Bundle Size (CRITICAL)
- **Avoid barrel file imports:** Import directly from source files (`import Button from '@mui/material/Button'`), not barrel re-exports (`import { Button } from '@mui/material'`). Barrel files pull in thousands of unused modules.
- **`next/dynamic` for heavy components:** Lazy-load large components (editors, charts, maps) with `dynamic(() => import('./HeavyComponent'), { ssr: false })`.
- **Defer non-critical third-party scripts:** Analytics, error tracking, and logging should load after hydration via `next/dynamic` with `{ ssr: false }`.

### Server-Side Performance (HIGH)
- **Authenticate Server Actions:** Every `"use server"` function is a public endpoint. Always verify auth and authorization inside the action — never rely only on middleware or layout guards.
- **Minimize RSC serialization:** Only pass the fields a Client Component actually uses. Don't pass entire objects when only one property is needed.
- **`React.cache()` for per-request dedup:** Wrap expensive async functions (auth checks, DB queries) in `cache()` so multiple components in one request share a single execution.

### Immutability (MEDIUM-HIGH)
- **`toSorted()` over `sort()`:** Never mutate arrays from props or state. Use `.toSorted()`, `.toReversed()`, `.toSpliced()`, `.with()` for immutable operations.


## UI/UX & DESIGN REQUIREMENTS

Always adhere to the following design principles when building or modifying components:

### Layout & Structure

- **Mobile-First Approach:** Design for mobile devices first, then scale up to desktop. Focus on essential content and functionality for smaller screens — this results in faster loading times and clean visual hierarchy.
- **Navigation Consistency:** Any navigation links in the primary Header/Navbar MUST also appear in the Footer.

### Accessibility

- **Keyboard Navigation:** Every interactive element MUST have a visible focus state for keyboard users.
- **Semantic HTML:** Use appropriate elements (`<nav>`, `<main>`, `<section>`, `<button>`) — don't make `<div>` do everything.
- **Color Contrast:** Ensure text meets WCAG AA contrast ratios against its background.


<!-- rules-ai-sdk.md — Vercel AI SDK mandatory skill enforcement -->
<!-- Appended by agents-skills.sh when --rules includes "ai-sdk" -->

## VERCEL AI SDK — MANDATORY SKILL & WORKFLOW

This project uses the **Vercel AI SDK** (`ai`, `@ai-sdk/react`, provider package, `zod`).

### MANDATORY: Load the Skill First

Before writing **ANY** code that uses the AI SDK — routes, hooks, server actions, tool definitions, agents, streaming — you **MUST**:

1. **Load the `ai-sdk` skill** (installed at `.agents/skills/ai-sdk/`)
2. **Follow the skill's instructions** to search bundled docs in `node_modules/ai/docs/` and `node_modules/ai/src/`
3. **Implement using the exact patterns** from the documentation
4. **Run typecheck** after changes to verify correctness

**Never write AI SDK code from memory or prior knowledge.** The AI SDK has breaking changes across versions that are not reflected in most tutorials or training data. The skill explicitly warns: "Everything you know about the AI SDK is outdated or wrong."

### Installed Packages

The following packages are already installed in this project:

- `ai` — Core SDK (streamText, generateText, streamObject, tools, agents) with bundled docs at `node_modules/ai/docs/`
- `@ai-sdk/react` — React hooks (useChat, useCompletion, useObject)
- Provider package (e.g., `@ai-sdk/openai`) — Model provider adapter
- `zod` — Schema validation for structured outputs and tool parameters

### Workflow for Any AI Feature

1. **Plan** what AI capability you need (chat, completion, structured output, tool use, agent)
2. **Load** the `ai-sdk` skill
3. **Search** `node_modules/ai/docs/` for the relevant documentation
4. **Implement** using the patterns from the docs
5. **Typecheck** to verify the code is correct

### Environment Variables

- **`OPENAI_API_KEY`** (or equivalent provider key) — stored in `.env.local` (gitignored). Never hardcode API keys.
- The AI SDK reads provider keys from environment variables automatically. No manual configuration needed.

