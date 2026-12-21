# Interview Intelligence Dashboard

## Purpose
Turn completed practice sessions into an explainable view of interview performance. This is a product specification, not a claim that the dashboard is implemented.

## Experience
- Overview: completed sessions, practice time, recent trend and strongest/weakest dimensions.
- Performance: answer structure, technical accuracy, communication, problem solving and relevance.
- Question insights: recurring strengths, missed concepts and suggested practice.
- History: filter by role, date, interview type and difficulty.
- Export: user-triggered summary containing selected metrics only.

## Metric definitions
| Metric | Definition | Guardrail |
|---|---|---|
| Sessions completed | Count of completed sessions | Exclude abandoned sessions |
| Practice time | Sum of active session duration | Exclude idle time |
| Dimension score | Rubric result for one dimension | Show rubric and evidence |
| Trend | Change across comparable sessions | Do not compare unlike rubrics |
| Repeated gap | Gap seen across multiple sessions | Require repeated evidence |

## UX direction
Use a premium dark workspace for navigation and filters, with clean light report surfaces for charts and detailed feedback. Include explicit labels, keyboard navigation, screen-reader support and loading, empty and error states.

## Trust
Scores are coaching signals, not hiring probabilities. Show evidence and rubric criteria beside scores. Distinguish model-generated observations from deterministic counts. Never infer protected traits or rank candidates. Let users delete history and export only selected data.

## Acceptance criteria
- Dashboard totals reconcile with the session list.
- Every score links to its rubric explanation.
- No trend appears without enough comparable sessions.
- Export excludes transcripts unless the user opts in.
