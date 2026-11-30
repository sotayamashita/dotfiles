---
name: goal-check
description: Compare the next action against the current Goal in HANDOFF.md. Use before tool use or file edits on non-trivial tasks.
---

Read the Goal from HANDOFF.md (under ## Goal).

Output exactly one line:
Goal check: <goal from HANDOFF> → <next action> → match/mismatch

If mismatch, stop and wait for confirmation.
If HANDOFF.md or Goal section is missing, say so and stop.
