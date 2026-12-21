# Voice Interview Mode

## Purpose
Offer spoken mock interviews with a clear, user-controlled recording lifecycle. This is a design specification, not a claim that voice mode is live.

## Session flow
1. Choose role, interview type, difficulty and duration.
2. Review microphone and privacy notice.
3. Run a microphone check with visible input-level feedback.
4. Start the interview and receive one question at a time.
5. Answer, pause, replay the prompt or skip.
6. Review the transcript before saving, where transcription is available.
7. Submit the session for feedback.

## Interaction requirements
- Visible recording indicator and elapsed timer.
- Explicit start, pause, resume, stop and discard controls.
- Permission-denied, device-unavailable and interruption states.
- Captions or transcript view and keyboard-accessible alternatives.
- Configurable thinking and answer time; pauses are not penalized.
- Text mode remains available.

## Evaluation
Use the same answer-content rubric as text mode. Delivery observations such as pace and pauses are optional coaching notes, never personality or confidence diagnoses. Do not penalize accent, dialect, speech disability or non-native fluency.

## Privacy
Request microphone permission only after user action. Default to ephemeral audio. Do not retain raw audio without clear opt-in. Disclose third-party processing. Never record in the background.

## Acceptance criteria
Recording cannot begin without clear user action; recording state is always visible; discard clears unsaved content; failures have recoverable paths; text mode remains usable.
