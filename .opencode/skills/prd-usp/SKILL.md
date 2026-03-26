---
name: prd-usp
description: PRD skill for competitive positioning — forces differentiation analysis and unique value articulation
license: MIT
compatibility: opencode
metadata:
  family: prd
  concern: competitive-positioning
  phase: differentiation
---

# PRD Skill: Unique Selling Proposition

## When This Skill Is Active

This skill is loaded when the project needs clear market positioning. It adds a **Differentiation & Positioning** phase to the PRD conversation.

## Phase: Differentiation & Positioning

**Run after:** Project Understanding  
**Run before:** MVP Scope (if loaded) and all other phases

This phase ensures the product has a clear reason to exist. Without differentiation, even a well-built product gets ignored.

### What to Capture

1. **Competitive landscape (2-4 competitors):** What already exists? What do they do well? What do they do poorly? The user doesn't need to know every competitor — propose likely ones based on the project description and ask the user to confirm or correct.

2. **Unique angle:** What does this product do differently? This should be one clear sentence:
   - "The only portfolio builder designed specifically for architects"
   - "Meal planning with AI that learns your family's dietary restrictions"
   - "Invoice management that integrates directly with German tax software"

3. **The "so what" test:** Why would someone switch from a competitor or start using this? What pain point is severe enough to drive action?

4. **Positioning statement** (for the PRD): One sentence that captures audience + category + differentiator. Format: "[Product] is a [category] for [audience] that [unique differentiator]."

### How to Run This Phase

Start by asking: "Are there existing products that do something similar?" If the user says "no," gently challenge — there's almost always something. Propose 2-3 likely competitors based on the project description.

Then ask: "What would make someone choose your product over those?" Listen for the unique angle. If it's weak or generic ("better design", "easier to use"), push deeper:
- "Better in what specific way?"
- "Easier for whom, doing what?"
- "What's the one thing they can't get anywhere else?"

### USP Format

```markdown
## Unique Value Proposition

### Positioning
[Product] is a [category] for [audience] that [unique differentiator].

### Competitive Landscape
| Competitor | What they do well | Gap / weakness |
|-----------|-------------------|----------------|
| [Name] | [Strength] | [What they miss] |
| [Name] | [Strength] | [What they miss] |

### Our Differentiator
[1-2 sentences: what makes this product uniquely valuable]

### Why Someone Switches
[1-2 sentences: the pain point or trigger that drives adoption]
```

### Rules

- Minimum 2 competitors analyzed. "No competition" is almost never true — dig deeper.
- The positioning statement must be one sentence. If it takes a paragraph, it's not clear enough.
- The differentiator must be specific, not generic. "Better UX" is not a differentiator. "One-click German tax export" is.
- This phase should take 1-2 exchanges max. Don't overdo the analysis — this is a PRD, not a business plan.
