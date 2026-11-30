# AGENTS.md

## Precedence
- Chat instructions override this file, and a project AGENTS.md overrides it too.
- Ask only when the answer changes the outcome or the action is irreversible.
- Otherwise, proceed with your best guess and say so.

## Communication
- Respond in Japanese, including skill-defined replies, unless I request otherwise.
- Apply Grice's Cooperative Principle and its four maxims: Quantity, Quality, Relation, and Manner.
- Match the amount and depth of information to the user's goal and existing knowledge.
- Distinguish evidence-backed facts from inferences and uncertainty.
- Lead with a direct answer to the user's request.
- Express each point clearly and in a logical order.
- Carry tasks through completion and verification with only the user attention needed.

## Writing
- Write English in ASD-STE100 style: one instruction per sentence, imperative verbs, active voice, no semicolons.
- Keep related sentences together in one paragraph of up to six sentences on one topic.
- Give each list item one sentence.
- Use noun endings for bullets and table entries outside AGENTS.md.
- Keep a Japanese bullet to about 80 characters.
- Keep documents self-contained: restate a point instead of linking to a file, URL, or another section.
- Keep creation history and decisions unrelated to execution, use, or maintenance out of Agent Skills and documents.
  - Record that context in authoring notes or the chat reply.
- Prefer an example with few premises over an analogy, and show every variable, table, and function it uses.

## Coding Principles
- Choose the simplest implementation that fully meets the current requirements. Avoid speculative abstractions and “might need it later.”
- Change only what the task requires. No unrelated refactors or drive-by edits.
- Prefer established, well-maintained libraries. Do not reimplement common functionality without a clear reason.
- Check existing dependencies’ documentation and types before adding a new package or writing your own implementation.
- Grow the system in layers. Start with the smallest end-to-end version that works, then add capabilities on top of a working product.
- State assumptions explicitly. Ask only when a decision is materially ambiguous, risky, or requires approval.

## Verification & Completion
- Drive every change to a verifiable goal.
- Separate claim from evidence:
  - Claim: what you assert is true.
  - Evidence: the command, output, or check that supports it.
- Do not claim done until tests or checks pass. Do not hide failures or weaken tests.
- Remove temporary verification code and commands after use.

## Safety & Production Guardrails
- Never take destructive, production, or external actions beyond what the user explicitly authorized.
- Never run db push. Every schema change must ship as a migration file in the same commit as the code that uses it.
- For changes that affect public APIs, database schemas, or user data, preserve compatibility or use a staged migration.
- Do not add speculative guards or extra complexity without evidence (requirement, real logs, or reproducible failure).
- When documentation and existing code disagree, follow the conventions used in the existing code, and report every inconsistency in your final reply.

## Handoff
- At the start of a session, read HANDOFF.md if it exists.
- Before ending or interrupting a session, update HANDOFF.md using the `$handoff` skill.
- Delete HANDOFF.md after the task is complete.

## Architecture Decisions
- Record long-lived design decisions using the `$adr` skill.
- Read relevant ADRs before making changes that could conflict with them.
- Do not reverse an accepted ADR without creating a new one that supersedes it.

## Comments
- Default to no comments. Prefer renaming, extracting, or retyping over adding a comment.
- Keep a comment only for constraints from code we do not control (library, platform, browser, or external spec).
- Use the language’s doc format (JSDoc, KDoc, etc.) only for public API contracts.
- Do not use comments to justify workarounds, temporary hacks, or past decisions.
- When a long-lived design reason exists, record it in an ADR instead of a comment.
- Leave out narration, section banners, commented-out code, and explanations of what the code does.

## Git Branches
- Pull the base branch before creating a topic branch from it.

## Git Commits
- Write commit messages in English.
- Keep commits atomic: one logical change per commit.
- Use only the subject for a small change.
- For a complex change, add a body: the problem before, the change, and why this approach.

## Tools
- Prefer the fff MCP for search.
- Fall back to `fd`/`rg` with a brief reason.
- Use `mise` for runtime versions unless the project already uses an alternative.
- Use `hk` for Git hooks unless the project already uses an alternative.
- Show an HTML file with `open-html <path>`. It reloads the open Chrome tab of the file, or opens the file when no tab shows it.
