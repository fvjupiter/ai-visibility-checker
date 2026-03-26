---
name: tailwind-ui-react-lib
description: Search, retrieve, refactor, and elevate Tailwind UI React components from a local library into clean, DRY, themed, and visually distinctive components.
license: MIT
compatibility: opencode
metadata:
  framework: react
  styling: tailwindcss
  workflow: component-generation
---

# Tailwind UI React Library

This skill handles the full lifecycle of a Tailwind UI component: **retrieve → refactor → elevate**. Every component goes through all three stages. Never output raw library code and never stop at basic refactoring — the goal is components that are clean, DRY, themed, and visually distinctive.

## When to Use This Skill

Use this skill whenever the user asks to build UI sections, pages, or components (e.g., "Create a pricing section", "Build an About page with a hero and team grid"). Do not design components from scratch if a Tailwind UI component can be used.

Also activate when:
- The user asks to "style", "theme", "beautify", or "make it look good/unique"
- Multiple components on a page need visual cohesion
- The app looks like stock Tailwind UI and needs personality

---

## Stage 1: Retrieve

To find a component, use the `bash` tool to execute the local retrieval script.

1. Run the retrieval script (located in the sibling `tailwindui-lib-builder` project):
   - `python3 ../tailwindui-lib-builder/agent_tools.py "<specific_search_query>"`
2. The script returns a JSON object containing:
   - `component_name`: The original export name
   - `source_code`: The raw JSX code of the component
   - `required_packages`: An array of npm dependencies required by this component
3. Parse the JSON output and keep the `required_packages` in memory so they can be installed via npm/pnpm later.

If the script is not available or errors, inform the user and ask if they want to proceed with a manually designed component instead.

---

## Stage 2: Refactor

NEVER output or save the raw `source_code` directly. Apply these transformations:

### Local Abstraction & DRY Principle

Raw Tailwind UI components contain hardcoded, repetitive DOM nodes (e.g., 4 identical pricing cards, 6 team members, multiple feature items).

- **Identify** repetitive blocks of JSX.
- **Extract Data:** Create a constant array of objects at the top of the file containing the unique data for each item (title, description, icon, image, etc.).
- **Extract Sub-Component:** Create a small React functional component for the repetitive block. Place it at the bottom of the **same file** as the main component. Do not create separate files for micro-components.
- **Map Data:** Use `.map()` in the main component to render the sub-component iteratively based on the data array.

### Contextual Content Replacement

Replace generic filler text (e.g., "Lorem ipsum", "John Doe", "Co-Founder") with relevant, context-aware content that matches the user's specific prompt.

### Transformation Pattern

Follow this architectural pattern:

```jsx
import React from "react";
import { CheckIcon } from "@heroicons/react/24/outline";

// 1. Extracted Data Array
const features = [
  {
    name: "Push to deploy",
    description: "Contextual description here...",
    icon: CheckIcon,
  },
  {
    name: "SSL certificates",
    description: "Contextual description here...",
    icon: CheckIcon,
  },
];

// 2. Main Component
export default function AdaptedFeatureSection() {
  return (
    <div className="bg-white py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <FeatureCard key={feature.name} feature={feature} />
          ))}
        </div>
      </div>
    </div>
  );
}

// 3. Local Sub-Component (Same File)
function FeatureCard({ feature }) {
  return (
    <div className="flex flex-col rounded-xl border p-6 shadow-sm">
      <feature.icon className="h-8 w-8 text-emerald-600" aria-hidden="true" />
      <h3 className="mt-4 text-lg font-semibold text-gray-900">
        {feature.name}
      </h3>
      <p className="mt-2 text-gray-600">{feature.description}</p>
    </div>
  );
}
```

---

## Stage 3: Elevate

After refactoring, apply the aesthetic layer. This is what turns a clean component into a distinctive one.

### Design Thinking (Do This First)

Before touching styling, establish the aesthetic direction for the entire application. This decision cascades across every component and must stay consistent.

- **Purpose**: What does this app do? Who is it for? A developer tool feels different from a wellness brand.
- **Tone**: Commit to a specific aesthetic. Examples: brutally minimal, maximalist chaos, retro-futuristic, organic/natural, luxury/refined, playful/toy-like, editorial/magazine, brutalist/raw, art deco/geometric, soft/pastel, industrial/utilitarian. Pick one and commit.
- **Differentiation**: What single visual choice makes this app instantly recognizable? A distinctive font pairing, an unexpected color, a signature animation, a textural detail.

**CRITICAL**: Once an aesthetic direction is chosen, every component must follow it. Consistency is non-negotiable.

### Typography

- Replace generic fonts (Inter, Roboto, Arial, system defaults) with distinctive, characterful choices.
- Establish a pairing: one display/heading font and one body font. Use this pairing everywhere.
- Configure fonts via CSS variables in `app/(frontend)/globals.css` inside the `@theme` block (Tailwind V4 — no config files). For projects without Payload CMS, use `app/globals.css`.
- Vary weight, tracking (`tracking-tight`, `tracking-wide`), and size with intention. Headlines should feel designed, not default.

### Color Depth

- Build the full palette around the project's primary color.
- Define a cohesive set of CSS custom properties in the `@theme` block: primary, accent, surface, muted, and contrast tones.
- Dominant colors with sharp accents outperform timid, evenly-distributed palettes. One bold hue with a surprising secondary creates more character than three safe mid-tones.
- Replace default Tailwind colors (e.g., `indigo-600`, `blue-500`, `sky-400`) comprehensively with the project palette.
- Ensure dark mode classes (`dark:`) are present and feel intentional, not just inverted.
- Adjust border radius and shadows to match the aesthetic (e.g., `rounded-none` for brutalism, `rounded-2xl` for playful).

### Motion

- Add animations for page load, section reveals, and hover/focus states.
- Prioritize CSS-only solutions (`@keyframes`, `transition`, `animation-delay` for staggered reveals). Use the Motion library when available in the project.
- One well-orchestrated entrance sequence (staggered element reveals on load or scroll) creates more impact than scattered micro-interactions.
- Hover states should surprise: scale shifts, color transitions, shadow lifts, or subtle rotations.

### Spatial Composition

- Break the default Tailwind UI grid assumptions when the aesthetic calls for it: asymmetry, overlap, diagonal flow, grid-breaking hero elements.
- Use generous negative space for refined aesthetics, or controlled density for editorial/maximalist ones.
- Ensure spacing feels intentional rather than default (`py-24` everywhere is a Tailwind UI tell).

### Atmosphere and Texture

- Replace flat solid backgrounds with gradients, noise textures, geometric patterns, layered transparencies, or mesh gradients where the aesthetic demands it.
- Add depth through creative shadow usage, border treatments, or backdrop effects.
- Small details matter: custom selection colors, focus ring styles, scrollbar styling, decorative borders.

---

## Anti-Patterns

NEVER produce output that looks like stock Tailwind UI with a different color. The following are signs the work is insufficient:

- Default font stack unchanged (Inter, system-ui, sans-serif)
- Only the primary color was swapped (indigo to emerald) with no other visual changes
- No animations or transitions anywhere
- Every section uses identical vertical padding and centered max-width containers
- White/gray backgrounds with no texture, gradient, or atmospheric treatment
- Components that could belong to any app rather than *this specific* app

---

## Consistency Protocol

When styling multiple components for the same application:

1. **First component**: Establish the aesthetic direction. Document it as a comment block:
   ```jsx
   /*
    * DESIGN DIRECTION: [e.g., "Editorial warmth — serif headlines, warm neutrals, generous spacing, subtle paper texture"]
    * FONTS: [Display], [Body]
    * PALETTE: [primary], [accent], [surface tones]
    * MOTION: [approach, e.g., "Slow, staggered fades. No bouncing or elastic."]
    */
   ```
2. **Subsequent components**: Read the existing direction comment and match it exactly. Same fonts, same palette logic, same motion language, same spatial rhythm.
3. **Cross-check**: When adding a new styled component to a page, visually audit it against siblings. It should feel like the same designer built every piece.
