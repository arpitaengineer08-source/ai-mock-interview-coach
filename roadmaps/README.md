# Roadmap Sample Data

This folder contains example roadmap data for future InterviewOS experiences.

## Available tracks

- [Data Analyst — Fresher](data-analyst-fresher.json): a sample six-week entry-level analytics interview practice plan.
- [Data Scientist — Fresher](data-scientist-fresher.json): a sample six-week ML and statistics practice plan.
- [Business Analyst — Fresher](business-analyst-fresher.json): a sample six-week requirements and business analysis plan.
- [Backend Engineer — Fresher](backend-engineer-fresher.json): a sample six-week backend engineering practice plan.

## Data conventions

- schema_version identifies the sample format.
- roadmap_id is a stable, human-readable identifier.
- domains group related skills.
- Each skill has a stable id, suggested week, practical tasks and a checkpoint.
- Priority is a planning hint, not a candidate ranking.
- The weekly duration is a suggested pace and should be editable.

## Status and persistence

The sample intentionally does not include learner progress, personal data, generated scores or answer transcripts. A future implementation should define progress states separately and should not persist sensitive answer content by default.

These JSON files are examples, not an active API contract. Validate and version any schema before wiring it into the application.

## Validation

The static roadmap examples are described by [`schemas/roadmap.schema.json`](../schemas/roadmap.schema.json). Validate sample files against JSON Schema Draft 2020-12 before using them in an implementation. This schema documents the current sample format; it is not a versioned runtime API contract.
