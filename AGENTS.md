# Standing task: the feature iteration loop

The user has explicitly authorized the recurring workflow in `NEW-DIRECTIVE.md`.
It remains active across feedback, long implementations, validation, deployment,
context compaction, and later turns. Shipping a feature completes DEPLOY and
starts ITERATE; it does not complete the standing task.

1. Read `NEW-DIRECTIVE.md` and the current loop checkpoint at the start of work.
2. RESEARCH the current repository and propose three new, visible, interactive,
   humorous features. Explain what visitors do and how each fits the existing UI.
3. Wait for the user's selection before implementing a proposed feature.
4. Implement the selected work, update the business changelog and sentimental
   journal, review and validate the web-only application, commit, push, deploy,
   and verify the public result. Existing authorization covers these steps.
5. After verified deployment, establish the next research deadline exactly
   twelve hours after verification. Preserve an already armed deadline during
   review feedback and follow-up fixes. Do not restart it from the current time.
6. Keep a real continuation active until that deadline: a confirmed scheduled
   task when available, otherwise an active, interruptible wait in this thread.
   A JSON timestamp alone is not a running timer. Never report it as one.
7. At the deadline, research the repository afresh, present the next three
   proposals, and wait for selection. Repeat after the next selected feature.

`tmp/directive-iteration.json` is the canonical local checkpoint. Its
`activeLoop` records the phase, deployed revision, verification time, fixed
research deadline, and actual continuation mechanism. Preserve historical
release evidence and unselected proposals. Legacy monitor files are historical;
do not mistake them for a current scheduled task or active wait.

Before ending any turn, check this standing task. In particular, do not end a
deployment turn with only "deployed" while forgetting ITERATE. An answer to
"are you still monitoring?" must include this instruction loop, not just OS
processes. User interruptions do not cancel or reset it. Respect an explicit
user request to stop or change the workflow.

# Coding preference

Use TypeScript instead of JavaScript whenever TypeScript can reasonably serve
the task, including application code, browser code, scripts, and tests. Compile
TypeScript for runtimes that need JavaScript.

# Browser test process hygiene

Browser testing previously exhausted this computer and caused a restart.
Before, during, and after browser tests, watch for stale Chromium/Playwright
processes and memory pressure. Run browser suites serially, stop after failures,
and clean up test processes and servers you started, including orphaned
descendants. Identify processes by executable, ancestry, start time, and test
profile before terminating them; never broadly kill normal browser sessions.
Prefer the repository's guarded browser-test commands. Do not keep retrying
tests under resource pressure or leave failed browser processes running.
