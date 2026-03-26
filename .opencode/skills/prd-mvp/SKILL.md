---
name: prd-mvp
description: PRD skill for MVP scoping — forces scope reduction, defines core features, and sets validation criteria
license: MIT
compatibility: opencode
metadata:
  family: prd
  concern: scope-reduction
  phase: mvp-scope
---

# PRD Skill: MVP Scope

## When This Skill Is Active

This skill is loaded when the project is an MVP or early-stage product. It adds a **Scope Reduction** phase to the PRD conversation.

## Phase: MVP Scope

**Run after:** Project Understanding and USP (if loaded)  
**Run before:** Design, Routes, and all tech-specific phases

This phase forces hard decisions about what's in v1 and what's not. The goal is to ship the smallest possible version that validates the core idea.

### What to Capture

1. **Core features (3-5 max):** The absolute minimum to deliver the value proposition. If you can't explain why a feature is essential in one sentence, it's not core.

2. **Explicitly out of scope for v1:** Name specific features users might expect but that won't be built yet. This prevents scope creep during development.

3. **Success criteria:** How will you know the MVP worked? Must be measurable:
   - "10 users complete signup in the first week"
   - "3 paying customers within 30 days"
   - "Average session duration > 2 minutes"

4. **Timeline constraint** (optional): If there's a deadline, state it. This helps the builder agent prioritize.

### How to Run This Phase

Be aggressive about cutting scope. When the user lists features, challenge them:
- "Is this essential for validating the core idea, or is it a nice-to-have for v2?"
- "What's the simplest version of this feature that still delivers value?"
- "If you had to ship in one week, which 3 features would you keep?"

Propose a cut-down feature set and ask the user to confirm. It's easier to add back than to remove later.

### MVP Scope Format

```markdown
## MVP Scope

### Core Features (v1)
1. **[Feature name]** — [one-sentence description of what it does and why it's essential]
2. **[Feature name]** — [...]
3. **[Feature name]** — [...]

### Out of Scope (v2+)
- [Feature] — [brief reason why it's deferred]
- [Feature] — [...]

### Success Criteria
- [ ] [Measurable outcome with specific numbers]
- [ ] [...]
- [ ] [...]

### Timeline
[Target date or "no hard deadline"]
```

### Rules

- Maximum 5 core features. If the user insists on more, push back.
- Every core feature must directly support the value proposition from Phase 1.
- Out-of-scope items must be explicitly listed — vague "we'll do more later" is not enough.
- At least 2 success criteria, each with a measurable number.
