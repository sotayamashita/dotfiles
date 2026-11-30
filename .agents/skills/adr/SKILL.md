---
name: adr
description: Create and maintain Architecture Decision Records. Use when making or changing a long-lived design decision, or before changing code that an existing ADR covers.
---

When recording a long-lived design decision:

- Create one ADR per decision.
- Keep it under two pages.
- Write it at decision time, not after implementation.
- Make the decision specific enough that an agent can follow it without further clarification.
- Use this structure:

  ---
  type: ADR
  id: "NNNN"
  title: "Short decision title"
  status: proposed
  date: "YYYY-MM-DD"
  superseded_by: null
  ---

  # ADR-NNNN: Short Decision Title

  ## Context
  State the problem and the forces that require a decision. Include relevant constraints and related ADRs.

  ## Decision
  State the choice in active voice: "We will ..."

  ## Alternatives
  List the options that were considered and rejected, with a brief reason for each.

  ## Consequences
  - Positive: what becomes easier.
  - Negative: what becomes harder or riskier.
  - Revisit when: the condition that would call this decision into question.

- Place ADRs under `docs/adr/` unless the project already has a different convention.
- When superseding an ADR, set `superseded_by` on the old one and link to the new ADR.
- Do not use an ADR for temporary or implementation-level choices. Use HANDOFF.md for those.
