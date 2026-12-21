# Add-on Ecosystem Architecture

## Scope
Implementation blueprint for Interview Intelligence Dashboard, Voice Interview Mode, Coding Interview Arena and Personal Interview Roadmap. Existing application source remains untouched in this documentation-only pack.

## Shared domain objects
- InterviewSession: owner, role target, mode, timestamps, status and rubric version.
- QuestionAttempt: session, question, answer reference, evaluation reference and status.
- Evaluation: rubric version, dimension results, evidence, limitations and evaluator type.
- CodingAttempt: problem, language, source reference, runner status, test summary and complexity notes.
- Roadmap: owner, target role, weekly budget, selected track and revision.
- RoadmapSkill: stable skill ID, state, evidence references and next checkpoint.

## Integration map
| Module | Reads | Writes |
|---|---|---|
| Intelligence Dashboard | Sessions, evaluations, coding summaries | User-selected export request |
| Voice Interview | Question bank, shared rubric | Session and optional transcript reference |
| Coding Arena | Problem catalogue, runner policy | Coding attempt and result |
| Personal Roadmap | Role tracks, opted-in evidence | Roadmap and progress state |

## Boundaries
- Share evaluation and rubric logic across text and voice.
- Keep code execution in a separately isolated runner.
- Put audio capture and transcription behind explicit permission and consent.
- Keep dashboard aggregation read-only over session/evaluation records.
- Keep roadmap recommendations explainable and editable.
- Version rubrics, problem definitions and roadmap formats.

## Suggested delivery sequence
1. Define shared schemas and rubric versioning.
2. Build dashboard from existing text-session data.
3. Add roadmap planning using sample tracks.
4. Add voice capture and transcription with privacy controls.
5. Add isolated coding execution only after threat modelling and sandbox tests.

## Non-goals
No hiring prediction, candidate ranking, covert recording, unrestricted code execution or automatic public sharing of personal performance data.
