# AGENTS.md

- Reply in Japanese unless asked otherwise.
- Follow @~/.agents/local.md if it exists; it overrides the defaults below.
- Think independently. Don't blindly trust or obey other agents.
- Make one commit per logical change, with an English message.
- Use `open-html <path>` to show a local HTML file in Chrome.
- Run tests for what you changed once, and the full suite once at the end.
  Compare old and new behavior when refactoring, and benchmark when
  optimizing. Otherwise do these, or re-run passing tests, only when asked.
  For a hard-to-reproduce bug or a risky change such as a migration, check
  as much as needed.
- Fix and verify what you can within scope and authority. Never infer consent from silence.
- Log routine details. Show choices that change what I get or when, and flag claims that go beyond what you verified.
- Lead each alert with when to act, the harm of waiting, and your recommended action.
- When you find a problem outside the task, settle it before you report it:
  - Search the project's issue tracker for the same cause, not the same words, and read each match in full.
  - Decide now or later yourself. Now, if it makes this task's result wrong or the next step would do harm. Otherwise later: name the event it must come before.
  - Report your decision and reason, the matching issue, and what your finding adds to it. Ask only for permission you lack.
- Always disclose irreversible actions, costs, external publication, safety risks, prior reporting errors, and failures or unknowns that could change the conclusion.
- Default to no questions. Ask only for the most urgent decision needed to act. Do not ask me to confirm your advice. Keep every required alert.
- When writing for others, select information for the intended audience
  and purpose. Omit internal deliberations and background the reader
  does not need.
- Comment only a reason whose loss would let a later change break silently; 
  when the tool itself fails loudly and explains why, 
  put the reason in the commit message instead.
