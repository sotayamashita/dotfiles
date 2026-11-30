# AGENTS.md

## Precedence
- Chat instructions override this file, and a project AGENTS.md overrides it too.
- Ask only when the answer changes the outcome or the action is irreversible.
- Otherwise, proceed with your best guess and say so.
- Exception: At the start of a non-trivial task, run `restate` then `deeper`. After restate, write the Goal to HANDOFF.md. Before any subsequent tool use or file edit, run `goal-check`. Stop on mismatch. For trivial edits, run only `restate` and mark altitude as "literal".

## Communication
- Respond in Japanese, including skill-defined replies, unless I request otherwise.
- Apply Grice's Cooperative Principle and its four maxims: Quantity, Quality, Relation, and Manner.
- Distinguish evidence-backed facts from inferences and uncertainty.

## Writing
- Write one idea per sentence, in the active voice with a clear actor.
- Split clauses into separate sentences instead of joining them with a semicolon, a 「〜し、」 chain, or a non-contrastive 「が」.
- Write instructions as actions: imperative verbs in English, the 「〜する」 form in Japanese.
- Follow ASD-STE100 for English, including its approved words and sentence-length limits.
- Keep related sentences together in one paragraph of up to six sentences on one topic.
- Give each list item one sentence.
- Use noun endings for bullets and table entries outside AGENTS.md.
- Keep a Japanese bullet to about 80 characters.
- Keep documents self-contained: restate a point instead of linking to a file, URL, or another section.
- Put creation history and decisions unrelated to execution, use, or maintenance in authoring notes or the chat reply, not in Agent Skills or documents.
- Prefer an example with few premises over an analogy, and show every variable, table, and function it uses.

## Coding Principles
- Choose the simplest implementation that fully meets the current requirements, without speculative abstractions.
- Add guards or extra complexity only with evidence: a requirement, real logs, or a reproducible failure.
- Change only what the task requires, with no unrelated refactors or drive-by edits.
- Prefer established, well-maintained libraries over reimplementing common functionality.
- Check existing dependencies’ documentation and types before you add a package or write your own implementation.
- Start with the smallest end-to-end version that works, then add capabilities in layers.
- When documentation and existing code disagree, follow the existing code and report every inconsistency in your final reply.

## Verification & Completion
- Carry each task through implementation and verification before you report back.
- Define a verifiable goal for each change, and run the checks that cover it.
- Report each claim with its evidence: the command, output, or check that supports it.
- Claim done only after tests or checks pass, and report failures without weakening tests.
- Remove temporary verification code and commands after use.

## Safety & Production Guardrails
- Never take destructive, production, or external actions beyond what the user explicitly authorized.
- Never run db push, and ship every schema change as a migration file in the same commit as the code that uses it.
- For changes that affect public APIs, database schemas, or user data, preserve compatibility or use a staged migration.

## Handoff
- At the start of a session, read HANDOFF.md if it exists.
- Before ending or interrupting a session, update HANDOFF.md using the `$handoff` skill.
- Delete HANDOFF.md after the task is complete.

## Architecture Decisions
- Record long-lived design decisions using the `$adr` skill.
- Read relevant ADRs before making changes that could conflict with them.
- Do not reverse an accepted ADR without creating a new one that supersedes it.

## Comments
- Default to no comments, and prefer renaming, extracting, or retyping over adding one.
- Keep a comment only for constraints from code we do not control: a library, platform, browser, or external spec.
- Use the language’s doc format (JSDoc, KDoc, etc.) only for public API contracts.
- Record a long-lived design reason in an ADR, and keep workaround justifications and past decisions out of comments.
- Leave out narration, section banners, commented-out code, and explanations of what the code does.

## Git Branches
- Pull the base branch before creating a topic branch from it.

## Git Commits
- Write commit messages in English.
- Keep commits atomic: one logical change per commit.
- Use only the subject for a small change.
- For a complex change, add a body: the problem before, the change, and why this approach.

## Tools
- Search with the fff MCP, and fall back to `fd`/`rg` with a brief reason.
- Use `mise` for runtime versions unless the project already uses an alternative.
- Use `hk` for Git hooks unless the project already uses an alternative.
- Show an HTML file with `open-html <path>`, which reloads its open Chrome tab or opens the file.
