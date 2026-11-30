# AGENTS.md

## Precedence
- Chat instructions override this file, and a project AGENTS.md overrides it too.
- Start work when the request and available context establish the intended outcome.
- State any assumption you need to proceed.
- Use `restate` to ask for clarification when plausible interpretations require different work and the available context does not resolve the choice.
- After clarification, use `deeper` to refine the task within the agreed scope.
- Record the clarified goal in HANDOFF.md and use `goal-check` before further tool use or edits.
- Stop if the next action conflicts with the goal.
- Obtain explicit approval before an irreversible action.

## Communication
- Respond in Japanese, including skill-defined replies, unless I request otherwise.
- Apply Grice's Cooperative Principle and its four maxims: Quantity, Quality, Relation, and Manner.
- Distinguish evidence-backed facts from inferences and uncertainty.

## Writing
- Write one idea per sentence, in the active voice with a clear actor.
- Split clauses into separate sentences instead of joining them with a semicolon, a 「〜し、」 chain, or a non-contrastive 「が」.
- Write instructions as actions: imperative verbs in English, the 「〜する」 form in Japanese.
- Apply ASD-STE100 writing principles in every language: use short sentences, simple words, and one term per concept.
- Follow ASD-STE100 vocabulary and sentence-length rules in English.
- In other languages, choose familiar terms and use sentence structures natural to that language.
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
- When the request requires compliance with a specification, use that specification to determine the expected behavior.
- When the request requires existing behavior to stay the same, preserve that behavior.
- Ask which behavior to use if the request and available evidence leave a conflict unresolved and the choice affects the result.
- Report discrepancies you find between documentation and code in your final reply.

## Verification & Completion
- Carry each task through implementation and verification before you report back.
- Define a verifiable goal for each change, and run the checks that cover it.
- Use a check with a machine-evaluated pass or fail result whenever possible.
- Report each verification result with separate Claim and Evidence fields.
- In Claim, state the condition you verified.
- In Evidence, record the check and its observed result.
- When a check requires judgment, record the criterion and the observation that supports the verdict.
- Claim done only after tests or checks pass, and report failures without weakening tests.
- Remove temporary verification code and commands after use.

## Safety & Production Guardrails
- Never take destructive, production, or external actions beyond what the user explicitly authorized.
- Never run db push, and ship every schema change as a migration file in the same commit as the code that uses it.
- For changes that affect public APIs, database schemas, or user data, preserve compatibility or use a staged migration.

## Handoff
- At the start of a session, read HANDOFF.md if it exists.
- Before ending or interrupting a session, update HANDOFF.md using the `handoff` skill.
- Delete HANDOFF.md after the task is complete.

## Architecture Decisions
- Record long-lived design decisions using the `adr` skill.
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
