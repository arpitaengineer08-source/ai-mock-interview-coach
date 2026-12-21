# Adaptive Interview Roadmap

A documentation and sample-data specification for a future InterviewOS roadmap experience. This add-on does not implement or change application behaviour.

## Product goal

Turn practice feedback into a clear next step. A learner should be able to see their target role, required skills, existing evidence, gaps worth addressing, a realistic sequence of tasks and completion criteria. The roadmap should coach, not rank candidates or predict hiring outcomes.

## Core roadmap model

| Field | Purpose |
|---|---|
| Role target | The learner's selected target role |
| Starting level | Fresher, intern or experienced |
| Time budget | Available practice time per week |
| Skill domains | Skills grouped into meaningful domains |
| Skill status | Not started, learning, practising or confident |
| Evidence | Links or notes showing what the learner completed |
| Tasks | Small, verifiable actions |
| Checkpoints | A short exercise that tests transfer of learning |
| Review date | When to revisit progress |

### Skill status definitions

- **Not started:** no deliberate practice recorded.
- **Learning:** studying concepts and examples.
- **Practising:** attempting questions or building something independently.
- **Confident:** can explain and apply the skill in a fresh scenario.

“Confident” is a learner reflection, not an objectively certified level.

## Prioritization approach

Use a transparent priority score rather than opaque AI judgement: role relevance, repeated observed gaps, prerequisite value, learner preference and time cost. A recommended next task should include a short explanation, for example: “Practise SQL window functions because they are relevant to analytics interviews and appeared as a recurring gap in your recent SQL attempts.”

Do not infer a skill gap from one ambiguous answer. Prefer repeated evidence or let the learner correct the roadmap.

## Suggested weekly structure

A lightweight default for a learner with limited time: two focused skill-learning blocks, two interview question practice blocks, one applied mini-task or project explanation, and one review/reflection block. The learner should be able to reduce or rearrange the plan. Avoid guilt-based streaks or punitive progress indicators.

## Completion evidence

A task should be marked complete only when the learner records an observable outcome, such as explaining a concept without notes, solving a fresh problem and explaining complexity, writing and interpreting a SQL query, presenting a project decision and its trade-offs, or completing a mock question and reviewing feedback. Do not equate task completion with interview readiness.

## Privacy and data minimization

- Keep roadmap data local by default where possible.
- Do not store raw interview answers when a short learner-approved summary is sufficient.
- Never include API keys, personal identifiers or confidential employer information in roadmap exports.
- Make export and deletion behaviour explicit before implementing persistence.
- Treat model-generated recommendations as suggestions the learner can edit or reject.

## Future implementation boundaries

This spec is implementation-neutral. Before connecting it to the app, inspect the current client/server architecture and agree on data contracts. Do not claim persistence, analytics, automatic personalization or progress tracking until those capabilities are actually implemented and tested.
