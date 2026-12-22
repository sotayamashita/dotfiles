---
name: state-machine-audit
description: Inventory explicit and implicit state machines in a codebase, model the riskiest in TLA+, and report unspecified states and transitions.
disable-model-invocation: true
---

# State machine audit

Find transitions that can leave the system in a wrong or undecided state. Give the reader a path through the code for each finding and distinguish what the model checked, what the code permits and what a test reproduced.

Audit the path in the arguments, defaulting to the current repository. Save `report.md` and all supporting files under `<repo root>/.state-machine-audit/<target>-<YYYYMMDD>/`. Use the repo-relative path with `/` replaced by `-`, or `root` for the whole repo. Add `.state-machine-audit/` once to the file named by `git rev-parse --git-path info/exclude`. Leave the rest of the checkout unchanged. Run TLC from the output directory, giving each run its own fresh `-metadir` under `${TMPDIR:-/tmp}` so concurrent runs do not collide and state files stay out of the checkout. Run reproduction tests in a temporary clone.

## Inventory and selection

Search the whole target for both kinds of **state carrier**, the data that holds a machine's state.

- **Explicit** carriers include status enums and columns, state-machine libraries, workflows and step definitions.
- **Implicit** carriers include combinations of flags (`isPaid` and `isShipped`), nullable timestamps or foreign keys, retry counters, locks, leases, in-memory flags, multiple UI state hooks and stored progress for resumable jobs.

For each machine, record its name, carrier (`file:line`), states, events and all write sites (`file:line`). For implicit states, list the combinations the code actually produces. Search the **whole repository** for assignments, updates and inserts of each field. Include environment writers outside the target and cite their guards and event sources. Trace indirect effects through queues and other tables, especially sweeps, reapers, retries and dead-letter handlers. For external services, cite the integration point and identify any behaviour you have to assume.

Select the machines the user names, otherwise the top three by risk. Consider money or data loss, concurrent requests or processes, write-site count and unchecked states. Give one line per selection explaining what a model checker can expose. If one test suffices, write and run that test instead of a spec. Name a better-suited checker when applicable.

## Transition tables

Before modelling each selection, write `<Machine>.table.md` with one row per state and one column per event. Give distinct paths for the same event their own columns. Include concurrent writes to the same record. Classify every cell and cite the deciding code or the path that leaves the outcome open.

- **Handled** — the code defines the next state.
- **Rejected** — the code explicitly refuses the event.
- **Unspecified** — the event is silently ignored, overwrites state or depends on call order without a defined rule.

Investigate every unspecified cell and every difference between paths for the same event, including machines checked by a test alone.

## TLA+ model

Derive `<Machine>.tla` and `<Machine>.cfg` from each table selected for TLA+. Model handled transitions as actions and explicit rejections as guards. Preserve what unspecified paths actually do and turn their possible harms into candidate properties.

One action represents one atomic step. Split at awaits, callbacks and transaction boundaries where other writers can intervene. Keep each guard at the point the code checks it. For example, if a handler checks for cancellation before an await and writes unconditionally afterwards, a cancellation can race with the write. Moving the check to the write would model a fix.

Include concurrent and environment writers. For volatile state, model a crash that drops it and the actual recovery path, if any (`file:line`). Record assumptions about atomicity, clocks, delivery and crashes. Explain how the bounds on writers, IDs and retries allow the relevant interleavings and what they exclude.

Describe each property and the harm from violating it in one plain sentence.

- **Safety** covers types, impossible combinations, terminal-state stability and rules claimed by the code or docs. Prefer outcomes across steps. Mark properties that merely restate one action (`Inc never adds 2`) as **weak**.
- **Liveness** asks whether each non-terminal state eventually ends. For each fairness assumption (`WF_vars(Action)`), cite the mechanism that justifies it, such as a retry, timeout or sweep (`file:line`). Omit fairness without such a mechanism.

## Check the model against the code

Build a correspondence table in both directions. Map each write site to its action or explain the abstraction. For each action cite the code step, entry checks, re-reads, guards at the write and atomicity. Identify environment assumptions for steps without a code site. Replay one existing test per model as an action sequence and compare the final state with its assertion. Record any missing test or mismatch.

Run `tlc` with deadlock checking on. Save the commands, output, states explored and length of each counterexample. Report a pass only for properties checked to completion within the stated bounds. If a run stops early, check the remaining properties separately where possible.

1. Check action coverage with `-coverage 1`. For each state, separately check an invariant denying its reachability. A violation supplies a witness. Keep these probes separate from product findings.
2. Investigate each unfired action, unreached state and failed replay against the code. Correct missing transitions, inaccurate guards or inadequate bounds and rerun. Document genuinely unreachable cases with evidence. Leave conclusions that rely on unresolved mismatches **unchecked**.
3. For every guard in the correspondence table, remove just that guard from the baseline model, rerun TLC and record which properties newly fail. If none fail, check whether the model admits inputs the guard would reject and whether a property covers the harm. Add missing properties and rerun. Call a guard **redundant** only when you can identify another check that prevents the same outcome on every relevant path. Record inconclusive mutations and why.

If TLC is unavailable, keep the specs, complete the correspondence and replay by hand, and continue with code tracing, tests and the report. Mark dependent results, mutations and fix checks **unchecked** and give the recovery command (`mise install` for the configured tools). Apply the same principle to other blocked checks. Record the blocker and finish independent work.

## Confirm findings

Trace each counterexample step and suspect table cell to `file:line`. Check tests and docs for the exact behaviour. Before reporting a liveness violation, revisit every job that could end the state directly or indirectly, add missing actions and rerun.

- **Bug** — a reachable path violates a rule.
- **Spec gap** — the path is reachable and the expected behaviour is undecided.
- **Missing test** — the behaviour is correct but uncovered.
- **Redundant guard** — another check independently enforces the rule.
- **Intended** — a test or doc pins this behaviour. Cite it and exclude it from triage.
- **Model artifact** — the code cannot take the model's path. Correct the model and rerun.

Reproduce each bug and spec gap with a test driving the implementation through the trace. Follow the repo's testing rules, integration setup and documented local services. If that setup needs a download or install, ask the user before continuing. Use a fresh `git clone` of the repo root under `${TMPDIR:-/tmp}` outside the repository so workspace globs cannot pick it up. Verify the clone matches the audited code. Copy the test and output to the audit directory, then remove only the clone you created. If cleanup is refused, give the exact cleanup command. Mark a feasible path without a successful reproduction **traced, not reproduced** and explain why.

For each modelled bug or spec gap, put the smallest proposed fix behind its own constant. Run TLC with each fix alone and with all fixes enabled. Report whether the violated property holds and whether any other property regresses. Identify policy choices a spec gap still needs.

## Report

Write `report.md` in the following order.

### Recommended actions

Open with the highest-priority action, who should take it and why it comes first. Describe the trigger and strength of the evidence in plain language. Distinguish observed harm from possible consequences. Flag any unknown that could change the recommendation and how to resolve it. If there are no actionable findings, say so and state the limits of that conclusion.

Follow with a triage table linking each action to its finding. Include the responsible role, concrete next action, class, S, O, D, evidence (reproduced or traced) and prior (a nearby commit fixing the same class, or none). Sort by descending S, then O, then presence of a prior, then D. Keep the scores separate. Label D=5 **silent**. O and D are estimates from reading the code.

### Findings in triage order

For each finding, give the class, `file:line` path, supporting evidence, smallest proposed change and applicable fix results. For bugs and spec gaps, include the reproducing test or **traced, not reproduced** label. State what observable result would close each finding and what could change the decision.

- **Bug** — Give the starting state, steps to reproduce, actual and expected outcomes, where to fix it and how to verify the fix.
- **Spec gap** — Pose the question the responsible role must decide. Compare feasible options and their consequences. Recommend one with reasons, flag any assumption it depends on and describe how to test the chosen rule.
- **Missing test** — Specify the test's initial state, event sequence and assertions.
- **Redundant guard** — Identify the check that still protects every path, the evidence for safe removal and the properties and tests to rerun afterwards.

### Supporting evidence

Identify the target, commit SHA and relevant uncommitted differences. Tabulate each machine, explicit or implicit, carrier `file:line`, state and write-site counts, selection rationale and verification method.

Include or link the transition and correspondence tables, abstractions, assumptions, bounds, test replays, action coverage, reachability and mutation results. Give each property in plain language with its result, states explored and any violation trace or reason it remains **unchecked**.

List coverage limits, including unmodelled machines, suspected carriers, accepted mismatches and separately modelled machines that share carriers or events. Give commands to rerun TLC and each reproducing test, with expected outcomes.

## Completion check

Read the report on its own. Can the recipient tell what to do first and why, who should change what or decide which question, and how to confirm success? Fill any gaps from the audit evidence. Where evidence runs out, give the specific check needed to proceed.

## Triage scores

| Score | S — harm under the conditions scored in O | O — least likely condition on the path | D — quietest path to harm |
| --- | --- | --- | --- |
| 5 | Money lost or wrongly charged, data lost, security bypassed or unapproved work done | One user, ordinary use | No signal or corrective job |
| 4 | Manual data repair required or paid resources keep running | Ordinary concurrent use within seconds | Log only, no alert |
| 3 | Wrong user-visible result that recovers on retry | One await window or optional configuration | UI looks odd without showing the error |
| 2 | Internal disagreement with the source of truth or wasted work | Crash, deploy or outage at a specific moment | Error reaches user or error tracking |
| 1 | Cosmetic or corrected before anyone reads it | No current caller produces it | Job corrects or reports it |

Justify each score from the trace. For S=5, identify the actual loss, security boundary crossed or work performed without approval. A wrong status alone establishes a state discrepancy. Note worse outcomes separately if they require additional conditions.

If evidence is missing, mark the affected score or prior **unknown** and say what would settle it. For example, a snippet without logging cannot establish D=5 on its own.
