---
name: independent-verify
description: Verify code changes against the original request with an independent agent.
disable-model-invocation: true
---

Before implementation, use the original request to identify the starting
conditions, the action a user or caller takes, and the result they should
observe. Include any behavior the request requires the change to preserve.

After implementation, give the request, expected behavior, and changed version
to an agent who did not implement the change. Have that agent choose and run
checks that can distinguish the expected behavior from a plausible failure.
Use relevant project tests. Where they leave an outcome unobserved, exercise
the normal entry point and inspect the resulting output or state. For a
compatibility requirement, comparing old and new behavior on the same input
can supply that evidence.

If a check fails, have the verifier send the implementer the reproduction
steps, expected result, and actual observation. After the fix, have the
verifier repeat the check from the same starting conditions. Never weaken a
test to make it pass.

Report which requirements the observations confirm, which checks still fail,
and what remains unverified and why.
