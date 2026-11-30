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

Otherwise output this block:

```
Goal check:
<goal sentence 1>
<goal sentence 2>
→ <next action>
→ ✅ match
```

Put each sentence of the Goal on its own line.
On the last line, write `→ ✅ match` or `→ ❌ mismatch`, not both.
Do not wrap the output in a code block.

Stop only on mismatch.
