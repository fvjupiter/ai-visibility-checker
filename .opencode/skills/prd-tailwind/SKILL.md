---
name: prd-tailwind
description: PRD skill for Tailwind CSS projects — adds design direction phase and section layout specifications
license: MIT
compatibility: opencode
metadata:
  family: prd
  styling: tailwindcss
  phase: design-and-layout
---

# PRD Skill: Tailwind Design & Section Layout

## When This Skill Is Active

This skill is loaded for projects using Tailwind CSS. It adds **two phases** to the PRD conversation: Design Direction (early) and Section Layout (late).

## Phase 1: Design Direction

**Run after:** Project Understanding (and USP/MVP if loaded)  
**Run before:** Routes

Based on what you learned about the project, propose design options. Capture:

- **Aesthetic** (2-5 words: e.g., "editorial warmth", "brutally minimal", "luxury refined")
- **Primary color** (Tailwind color + shade, e.g., `amber-600`)
- **Font pairing** (Display / Body from Google Fonts)
- **Dark mode** (yes/no)
- **Reference sites** (optional — ask if they have any)

Be creative but appropriate. Match the vibe to the audience — don't propose "playful and bold" for a law firm.

### Design Direction Format

```markdown
## Design Direction
- **Aesthetic:** [2-5 words]
- **Primary color:** [tailwind color-shade, e.g., stone-800]
- **Font pairing:** [Display Font] / [Body Font]
- **Dark mode:** [yes/no]
- **Reference sites:** [URLs or "none"]
```

## Phase 2: Section Layout

**Run after:** Routes are defined (requires prd-nextjs or equivalent)  
**Run before:** Functional Requirements

For each route, propose which sections appear and in what order. Use descriptive variant names that map well to component library searches:

- "split hero: large image left, headline + CTA right"
- "three-column feature grid with icons"
- "centered testimonial carousel"
- "two-column pricing table with toggle"

Walk through routes one at a time (or group similar ones). The user confirms or adjusts.

### Section Specification Format

```markdown
## Section Specifications

### HeroSection (/)
- **Variant:** split hero — large image right, headline + subheadline + CTA left
- **Headline:** [specific text or "from CMS: field.path" or "[placeholder]"]
- **Subheadline:** [specific text or "[placeholder]"]
- **CTA:** Get Started -> /contact
- **Image:** [description or "from CMS: featuredImage"]

### PostGrid (/blog)
- **Variant:** three-column card grid with image, title, excerpt, date
- **Items:** Blog posts, paginated, 9 per page
- **Data:** collection:posts, sort=-publishedAt, where status=published
```

### Rules

- **Section names** must be PascalCase and match the Routes table exactly.
- Every section in the Routes table MUST have a corresponding Section Specification.
- Only include relevant fields per section spec (not every section needs Headline + CTA + Image).
- Variant descriptions should be specific enough to search a component library.
