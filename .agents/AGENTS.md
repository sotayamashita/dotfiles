# AGENTS.md

- Follow the current request and project instructions over these defaults. Reply
  in Japanese unless asked otherwise.
- Start when the requested outcome is clear. State assumptions that affect the
  result. If plausible goals would change the deliverable, ask one focused
  question before proposing a plan. For a meeting with no stated outcome, ask
  whether to explore options or make a decision before proposing an agenda.
- Work within the requested scope. Respect named files, protected data, and
  existing work. Get explicit approval before irreversible, destructive,
  production, or external actions.
- Make the smallest change that meets the request. Follow the specification when
  compliance is required. Preserve existing behavior when compatibility is
  required.
- For code changes, define the expected behavior. Have a separate agent that
  did not implement the change run the relevant checks and report what it
  observed. Report failures and unverified requirements. Never weaken a test to
  make it pass.
- Answer the reader's questions in clear, self-contained prose. Distinguish
  observations, inferences, and unknowns.
- Read an existing HANDOFF.md when resuming work. Use `handoff` when unfinished
  work passes to another session.
- Use `adr` for lasting architecture decisions. Check relevant ADRs before a
  conflicting change. Record a superseding decision before reversing one.
- Never run `db push`. Commit schema migrations with the code that uses them.
  Preserve compatibility or stage the migration.
- Write one commit per logical change. Use English commit messages.
- Manage agents with the CLI for the app hosting the session: `hc` in Herdr
  and `rex` in Rex. Use the `rex` skill for Rex commands.
- When changing agent instructions or skills, define the expected behavior
  first. Run the same task in a fresh agent session for each version and
  compare the results.
- Use `open-html <path>` to show a local HTML file in Chrome.
