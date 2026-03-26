---
name: prd-nextjs
description: PRD skill for Next.js projects — adds routes/pages phase and route table format
license: MIT
compatibility: opencode
metadata:
  family: prd
  framework: nextjs
  phase: routes-and-pages
---

# PRD Skill: Next.js Routes & Pages

## When This Skill Is Active

This skill is loaded for Next.js projects. It adds a **Routes & Pages** phase to the PRD conversation.

## Phase: Routes & Pages

**Run after:** Project Understanding (and USP/MVP if loaded)  
**Run before:** Content model (Payload) and Section layout (Tailwind)

Propose a route table based on everything learned so far. For most sites this is 4-8 routes. Present as a markdown table and ask if the user wants to add, remove, or change anything.

Include:
- **Route path** using Next.js conventions (`/blog/[slug]` for dynamic segments)
- **Route type:** static, dynamic, or hybrid
- **Data source:** which collection/API/none provides the data
- **Key sections** that appear on the page (if prd-tailwind is also loaded, these become section specs later)

### Route Table Format

```markdown
## Routes
| Route | Type | Key Sections | Data Source |
|-------|------|-------------|-------------|
| / | hybrid | Hero, Features, CTA | collection:posts |
| /about | static | AboutHero, Team, Values | none |
| /blog | dynamic | BlogHeader, PostGrid | collection:posts |
| /blog/[slug] | dynamic | PostHeader, PostContent | collection:posts |
| /contact | static | ContactForm, Map | none |
```

### Rules

- Route paths use Next.js App Router conventions.
- If Payload CMS is in the stack, use `collection:<slug>` for data sources.
- If Supabase is in the stack, use `table:<name>` for data sources.
- Group similar routes (e.g., `/blog` and `/blog/[slug]`) together.
- Don't over-engineer — most marketing sites need 4-8 routes. SaaS apps may need more.
