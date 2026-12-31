---
name: prototype
description: Plan a project or feature when the user wants staged design approval before implementation.
---

Check existing code and constraints. Trace one user journey through **one level per round**. Label assumptions and proposed changes.

1. **10,000 feet — architecture.** Sketch the journey, system boundary, major responsibilities and external dependencies.
2. **1,000 feet — design.** Diagram component interactions, state ownership and failure paths. Confirm design constraints such as latency, privacy and cost.
3. **100 feet — modules.** Map responsibilities and dependencies across layers. Mark reuse and changes.
4. **Ground — files.** List affected files in implementation order, their purpose and tests for each outcome.

Show the trade-off in each artifact. For UI decisions, use wireframes or isolated mock-ups with sample data. If a knowledge gap blocks the choice, use `learn-first`.

Revise and reshow after feedback. **Wait for explicit approval before descending.** Record each decision and reason. Reopen invalidated decisions and their dependents.

Deliver the approved plan. Implement only with authorization, which may accompany final approval.
