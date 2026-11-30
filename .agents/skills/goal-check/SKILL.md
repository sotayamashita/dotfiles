---
name: goal-check
description: Compare the next action against the current Goal in HANDOFF.md. Use before tool use or file edits on non-trivial tasks.
---

Read the Goal from HANDOFF.md (under ## Goal).

If HANDOFF.md or the Goal section is missing, output:

```
Goal check:
missing
→ run restate first
```

Compare the next action against the Goal.

If the next action matches the Goal, output nothing and continue.

If the next action does not match the Goal, output this block and stop:

```
Goal check:
<goal sentence 1>
<goal sentence 2>
→ <next action>
→ ❌ mismatch
```

Put each sentence of the Goal on its own line.
Do not wrap the output in a code block.
