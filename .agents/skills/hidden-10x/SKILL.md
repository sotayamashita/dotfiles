---
name: hidden-10x
description: Hunt for a rumored 10x improvement in the target you pass, such as runtime speed, build time, or bundle size.
argument-hint: <target, e.g. "test suite time">
disable-model-invocation: true
---

Hey, my really cracked engineering friend had a look at what we're doing here and told me there was like a 10x improvement in <target> and I just can't find it. Can you help?

<target> is the argument passed with this skill; if none was passed, ask for it. Choose a metric for <target> that a command can measure, record the baseline before changing anything, and report the final multiple you reached, even when it falls short of 10x.
