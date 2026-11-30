---
name: goal-check
description: Compare the next action against the current Goal in HANDOFF.md. Use before tool use or file edits on non-trivial tasks.
---

Read the Goal from HANDOFF.md (under ## Goal).

If HANDOFF.md or the Goal section is missing, output:
Goal check: missing → run restate first

Otherwise output exactly one line:
Goal check: <goal from HANDOFF> → <next action> → match/mismatch

Stop only on mismatch.
