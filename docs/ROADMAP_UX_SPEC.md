# Roadmap UX Specification — Hybrid Visual Direction

A visual and interaction specification for a future InterviewOS roadmap screen. This is a design add-on only; it does not change the existing frontend.

## Design intent

Combine a premium dark workspace for focused practice with clean, light report surfaces for reading and sharing progress. The experience should feel calm, capable and encouraging—not like a gamified leaderboard.

## Visual system

### Main workspace
- Deep charcoal / near-black page background.
- Slightly lighter elevated panels with subtle borders.
- One restrained accent colour for primary actions and active progress.
- High-contrast text and muted secondary labels.
- Generous spacing, clear hierarchy and restrained shadows.
- Avoid excessive neon, gradients, glowing borders and decorative charts.

### Report surfaces
- White or warm-neutral background.
- Dark readable text, clear section headings and thin dividers.
- Compact charts with direct labels and accessible contrast.
- Print-friendly layout with no dependence on colour alone.

### Typography
- Use a clean sans-serif family.
- Use tabular numerals for scores, dates and progress values.
- Keep body text comfortably readable.
- Use short labels and explain unfamiliar metrics.

## Suggested screen layout

### Header
- “Your interview roadmap”
- Selected role and experience level
- Editable weekly time budget
- Last reviewed date

### Overview row
- Current focus
- Tasks completed this week
- Skills in practice
- Next checkpoint

Avoid presenting a single “readiness score”. It can imply a precision the system cannot support.

### Main content
1. **Next best step:** one actionable task with a reason.
2. **Skill map:** grouped skill domains with learner-controlled status.
3. **Weekly plan:** a small, editable sequence of tasks.
4. **Evidence log:** completed practice and project links.
5. **Reflection:** what improved and what to revisit.

### Detail panel
Each skill detail should show why the skill matters for the selected role, what the learner currently understands, a recommended learning resource type, one practice question, one applied task and completion evidence.

## Interaction principles

- Let the learner edit, reorder, skip and dismiss recommendations.
- Explain why a task was suggested.
- Offer a reset or role switch without losing exported history.
- Support keyboard navigation and visible focus states.
- Use text labels in addition to icons.
- Never use red/green alone to communicate progress.
- Do not make streaks or timers mandatory.

## Empty and error states

- Empty: explain how to create the first roadmap and offer a sample track.
- No feedback yet: show a starter plan; do not invent a skill gap.
- Model unavailable: keep the static roadmap usable and explain the limitation.
- Incomplete data: label unknown values rather than filling them with guesses.

## Responsive behaviour

On narrow screens, stack the overview, next-step card, skill map and weekly plan vertically. Keep primary actions visible without horizontal scrolling.

## Product integrity

This roadmap is a learning planner, not a hiring predictor. Any future recommendation logic must be inspectable, editable and tested. Clearly distinguish learner-entered progress from automated feedback.
