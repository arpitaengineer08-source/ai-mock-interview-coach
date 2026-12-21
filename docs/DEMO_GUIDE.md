# Product Demo Guide

A short, repeatable walkthrough for presenting InterviewOS to a reviewer, mentor or recruiter.

## Demo objective

Show the complete coaching loop: configure a practice session, answer a role-relevant question, review structured feedback and identify a next step.

## Suggested 3-minute walkthrough

### 1. Introduce the problem — 20 seconds

“Interview preparation is often fragmented: learners find questions in one place, practise answers elsewhere and struggle to turn feedback into a next step. InterviewOS brings question practice and structured feedback into one local-first workflow.”

### 2. Configure a session — 30 seconds

- Select a target role.
- Choose an experience level and focus area.
- Set a difficulty.
- Generate a question and explain why the selected settings are relevant.

### 3. Answer and evaluate — 60 seconds

Use a prepared answer or answer live. Show the feedback dimensions: overall, technical, problem-solving and communication. Then point out strengths, improvements, missed points, a better-answer outline and the suggested follow-up where available.

### 4. Explain resilience and privacy — 40 seconds

Explain that the app can use a locally running Ollama model and has a deterministic fallback when a model is unavailable. The README describes the app as local-first and says answers are not stored. Avoid promising privacy properties beyond what the current implementation and deployment actually support.

### 5. Close with the learning loop — 30 seconds

Show how the learner can use one improvement to guide the next question. Emphasize that the scores are practice guidance, not hiring predictions.

## Demo checklist

- [ ] Install dependencies and start the app using the README instructions.
- [ ] Confirm the backend health endpoint responds.
- [ ] Check the Ollama status banner; know whether the demo will use Ollama or fallback mode.
- [ ] Prepare one short technical answer and one behavioural answer.
- [ ] Use a question relevant to the role being demonstrated.
- [ ] Avoid personal, confidential or employer-sensitive information.
- [ ] Keep a fallback plan in case the local model is unavailable.
- [ ] Do not claim features that are only on the roadmap.

## Suggested demo questions

- **Data / analytics:** “How would you investigate a sudden drop in weekly active users?”
- **Backend:** “How would you make an API endpoint resilient to transient failures?”
- **DSA:** “How would you detect duplicates in a list, and what are the time and space costs?”
- **Behavioural:** “Tell me about a time you had to resolve a disagreement in a team.”

These are demo prompts, not a claim that every prompt is already part of the built-in question bank.

## Honest product positioning

Highlight the local-first workflow, role-aware practice, structured feedback and fallback availability. Be transparent that automated feedback is approximate and that video/speech signals, automated tests and a progress dashboard are listed as roadmap items in the README.
