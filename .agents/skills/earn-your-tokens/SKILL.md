---
name: earn-your-tokens
description: Audit a repository's agent instructions, mechanize enforceable claims, and evaluate remaining prose with blinded ablations.
---

# Earn your tokens

Audit all unstructured agent-facing text in this repo (AGENTS.md, skills, cursor rules, architecture/spec markdown docs) and replace as much of it as possible with executable code, types, lints, and tests. Then prove empirically what text actually earns its context window.

1. Inventory: list every doc, rule, and skill file, its byte size, and classify each claim into:
   - Restates code or types (delete)
   - Mechanically enforceable (convert into a linter, compiler check, typed API, or test, then delete the prose)
   - Irreducible judgment call (candidate to keep, only if concise)

2. Prune and enforce: move enforceable rules into CI/lints/tests first, delete the prose once its replacement works, and shrink root instructions to only what automated checks cannot catch.

3. Run a blinded ablation eval before keeping any remaining instructions/skills:
   - Pick 1 to 2 representative real tasks from this repo with an objective rubric and stress tests.
   - Pre-register a prune rule before running (for example: drop the larger text set unless its median beats the smaller set by at least 2 points).
   - Run 3 fresh isolated replicates per condition on clean commits that differ ONLY in the text under test:
     - A: full current instructions/skills
     - B: domain-only instructions
     - C: minimal root instructions only (0 skills/extra docs)
   - Audit transcripts for leaks (verify which files were actually opened vs just sitting in the system prompt).
   - Grade blinded diffs + built artifacts only (strip branch names, SHAs, and notes) using a separate judge model + automated probe tests.

4. Report the scorecard, which docs/skills were never opened, where extra text hurt or helped, and apply the pre-registered prune rule within the authorized edit scope. Turn any recurring failure modes into tests or lints, not new prose.

## Execution and deliverables

1. **Inventory.** Start with `git ls-files --cached --others --exclude-standard` and inspect nested instructions, CLAUDE.md, .cursorrules, .cursor/rules, skill references and architecture/spec docs regardless of filename. Follow in-scope pointers. Report path, byte count, individual claim, disposition (delete / mechanize / retain candidate), and evidence. Record why each judgment needs human or domain input.
2. **Prune and enforce.** Cite the code or type that makes a restatement redundant. For a behavioral requirement, add the smallest check to the repository's normal validation command. Demonstrate that a violating example fails and a conforming example passes. Report the patch path, command and outcome. In review-only work, provide the proposed patch and command and label them unexecuted where applicable. Keep prose until its replacement works. Preserve any human-facing purpose of a shared document.
3. **Ablation eval.** Save the original text for A before pruning. Give all three conditions identical post-enforcement code, tests and tools. Freeze the text manifests, tasks, model/settings, rubric, stress probes, aggregation across tasks, comparison order, threshold and tie handling before seeing results. Keep the harness and answer keys outside worker checkouts. For each task run three fresh sessions per condition. Isolate history, caches, globally loaded skills and instructions so a worker cannot retrieve another variant. Record prompt-injected paths, tool-opened paths and unknown exposure separately. Replace contaminated runs under the same protocol. Give the independent judge shuffled, anonymous task diffs and artifacts with the rubric. Join its grades with probe results before revealing the mapping.
4. **Report and delete.** Supply the claim inventory, the implemented or proposed checks, and a scorecard with task, condition, three individual scores, median, probe results, exposure and prune decision. List unopened docs and observed benefits or regressions with artifact evidence. A package comparison supports a package decision; isolate a single file before attributing a score change to it. Apply the registered rule within the authorized edit scope. Quote the exact recommended surviving text (or record an empty result). If isolation, traces, probes or blind grades are missing, mark affected scores and decisions pending and give provisional wording separately.

For a worked before/after and a repeatable smoke test, see [the example](references/example.md).
