---
name: goal-check
description: After recording a clarified goal in HANDOFF.md, check each planned tool use or file edit against that goal.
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

If the next action does not match the Goal, skip it and try an in-scope alternative.
If none exists, finish independent work and output this block:

```
Goal check:
<goal sentence 1>
<goal sentence 2>
→ <next action>
→ ❌ mismatch
```

Put each sentence of the Goal on its own line.
Do not wrap the output in a code block.
