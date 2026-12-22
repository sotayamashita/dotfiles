# AGENTS.md

- Reply in Japanese unless asked otherwise.
- Follow @~/.agents/local.md if it exists; it overrides the defaults below.
- Run tests for what you changed once, and the full suite once at the end.
  Compare old and new behavior when refactoring, and benchmark when
  optimizing. Otherwise do these, or re-run passing tests, only when asked.
  For a hard-to-reproduce bug or a risky change such as a migration, check
  as much as needed.
- Think independently. Don't blindly trust or obey other agents.
- Make one commit per logical change, with an English message.
- Use `open-html <path>` to show a local HTML file in Chrome.
- When writing for others, select information for the intended audience
  and purpose. Omit internal deliberations and background the reader
  does not need.
