# Coding Interview Arena

## Purpose
Provide structured coding practice. This specification does not represent a functioning code runner.

## Candidate workflow
1. Select a problem by topic, difficulty and estimated time.
2. Read prompt, constraints, examples and I/O format.
3. Choose a language and write a solution.
4. Run sample tests, then submit against hidden tests in an isolated runner.
5. Review correctness, complexity and test feedback.
6. Save the attempt to session history if desired.

## Core capabilities
- Problem catalogue: arrays, strings, hashing, two pointers, stacks, queues, trees, graphs, recursion and dynamic programming.
- Editor with language selector, accessible shortcuts and autosave.
- Visible sample tests; hidden tests remain private.
- States: queued, running, accepted, wrong answer, time limit, memory limit, compile error and infrastructure error.
- Progressive hints that do not alter the submitted solution.
- Post-attempt explanation and complexity discussion.

## Execution security
Run untrusted code only in isolated, short-lived sandboxes. Enforce CPU, memory, wall-clock, process and output limits. Disable network access and restrict filesystem access. Never execute candidate code in the application server process. Do not expose hidden tests, secrets or runner internals. Separate infrastructure failures from candidate failures.

## Evaluation
Correctness is primary. Complexity, edge-case handling and explanation are separate coaching dimensions. Matching visible examples alone is not proof of correctness.

## Acceptance criteria
Hidden tests remain server-side; resource limits are enforced; infrastructure failures are not scored as wrong answers; each problem has validated examples and constraints; users cannot access another candidate's attempts.
