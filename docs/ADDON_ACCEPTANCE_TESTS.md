# Add-on Ecosystem Acceptance Tests

Use this checklist before describing any add-on as implemented.

## Interview Intelligence Dashboard
- [ ] Session totals reconcile with source records.
- [ ] Scores expose rubric version and evidence.
- [ ] Insufficient data produces an empty state, not a fabricated trend.
- [ ] Export contains only user-selected fields.
- [ ] Deletion follows the documented retention policy.

## Voice Interview Mode
- [ ] Microphone permission is requested only after user action.
- [ ] Recording indicator remains visible throughout capture.
- [ ] Pause, resume, stop and discard work reliably.
- [ ] Permission denial and interruption are recoverable.
- [ ] Raw audio is not retained without explicit opt-in.
- [ ] Text-only alternative is accessible.

## Coding Interview Arena
- [ ] Candidate code runs in an isolated sandbox.
- [ ] Network, filesystem, CPU, memory and time limits are enforced.
- [ ] Hidden tests are not returned to the client.
- [ ] Infrastructure failures are distinct from solution failures.
- [ ] Output and process limits prevent resource exhaustion.

## Personal Interview Roadmap
- [ ] Recommendations explain their reasons.
- [ ] Weekly workload respects the user's time budget.
- [ ] Learners can edit, defer, pause and reset.
- [ ] Completion requires checkpoint evidence or confirmation.
- [ ] Progress is private by default.

## Cross-module
- [ ] Rubric and schema versions are recorded.
- [ ] Loading, empty, error and partial-data states are covered.
- [ ] Keyboard and screen-reader workflows are tested.
- [ ] Data deletion and export are tested end-to-end.
- [ ] Product copy distinguishes implemented features from roadmap concepts.
