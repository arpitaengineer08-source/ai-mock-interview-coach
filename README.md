# AI Mock Interview Coach (InterviewOS)

An AI-powered mock interview coach that asks role-specific questions, evaluates your answers across multiple dimensions, and gives structured, actionable feedback. It runs locally, supports local LLMs through **Ollama**, and keeps working with a deterministic **fallback engine** when no model is available.

> Built as a B.Tech CSE Minor Project at SRM University, Delhi-NCR, Sonepat.

## Features

- **Practice question bank:** role-aware questions across DSA, backend, system design, AI/LLM, frontend, CS fundamentals, behavioural topics and data analytics, with easy, medium and hard levels.
- **Data Analyst interview track:** dedicated SQL/window-function, Python/pandas cleaning, business investigation, Power BI/star-schema/DAX and A/B testing questions, selectable through Data Analyst, Business Analyst or BI Analyst roles.
- **No repeats:** questions rotate, and matching follows your role, focus areas and difficulty.
- **Structured evaluation:** overall, technical, problem-solving and communication scores (0-10), strengths, improvements, missed points, a better-answer outline, a mentor note and a follow-up question.
- **Question-aware scoring (fallback mode):** every question has its own concepts. DSA answers are checked for approach, complexity and edge cases, behavioural answers for STAR structure, design answers for architecture, trade-offs and failure handling. "I don't know" scores 0-1.
- **Local AI with Ollama:** automatic model selection `qwen3:8b` -> `llama3.1:8b` -> `mistral:7b`.
- **Always available:** rules/template fallback engine and a connection-status banner.
- **Project Lab and mentor guidance** for next steps.
- **Privacy-conscious:** answers stay on your machine, nothing is stored.

## Tech stack

React, TypeScript, Vite, Tailwind CSS, Node.js, Express 5, Ollama.

## Prerequisites

- Node.js 18+ and npm
- Optional: [Ollama](https://ollama.com) and a supported model (needs roughly 16 GB RAM for 7-8B models)

## Install and run

```bash
npm install
npm install --prefix client
npm run dev
```

Open http://localhost:5173.

The API listens on `PORT` (default `5000`). On macOS, port 5000 is used by AirPlay Receiver. If the app shows "Unexpected end of JSON input", create a `.env` file with `PORT=5001` and set the proxy target in `client/vite.config.ts` to `http://localhost:5001`.

## Ollama (optional)

```bash
ollama pull qwen3:8b        # or llama3.1:8b / mistral:7b
curl http://localhost:11434/api/tags
```

Without Ollama, the app uses the fallback engine and shows a banner.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Backend health |
| GET | `/api/ollama/status` | Ollama and model availability |
| POST | `/api/interview/question` | Next question (`role`, `experience`, `focus`, `difficulty`, `previousQuestions`) |
| POST | `/api/interview/evaluate` | Evaluate an answer (`role`, `experience`, `focus`, `question`, `answer`) |
| POST | `/api/projects/suggest` | Project suggestions |
| POST | `/api/mentor/suggest` | Mentoring guidance |

## Project structure

```text
server.js                  Express entry point
server/routes/             interview, projects, mentor, ollama routers
server/services/           AI service (Ollama first, fallback second)
server/lib/fallback.js     Rules engine: question selection and scoring
server/lib/questions.js    Question bank with per-question scoring concepts
server/lib/ollama.js       Ollama adapter
client/                    React + TypeScript + Vite front end
```

## Roadmap

- In-browser video and speech practice signals (eye contact, pace, filler words) with no video upload
- Automated unit and API tests
- Support for smaller local models
- Progress dashboard across sessions

## Disclaimer

Scores are practice guidance, not a measure of employability. This is a coaching tool, not a hiring system.

## Team

Arpita Sharma, Aseel Ibrahim, Sariga Nair. Supervisor: Ms. Arul.

## License

MIT. See [LICENSE](LICENSE).


## Voice and camera interview practice

The interview session includes optional browser-native practice controls:

- **Voice answers:** use the browser's speech-recognition interface to dictate an answer into the existing response editor. The transcript can be edited before evaluation.
- **Question playback:** use speech synthesis to hear the current interview question.
- **Camera practice:** enable a live, local camera preview and capture a still frame for personal review.
- **Privacy by design:** camera video and captured frames are not sent to the application API or included in answer evaluation. The camera is requested without an audio track. Microphone speech recognition depends on browser support and its speech-recognition service; review your browser's permissions and privacy settings.
- **Compatibility:** microphone dictation requires a browser that supports the Web Speech recognition API (commonly Chrome/Edge). Camera access requires a supported browser and a secure context such as HTTPS or localhost. Manual text answers remain available when voice features are unsupported or permission is denied.

These controls are optional. They do not claim to score eye contact, facial expressions, body language or vocal confidence.


## Adaptive follow-ups and session timer

- Displays an elapsed session timer while an interview is in progress.
- After an answer is evaluated, the candidate can choose to ask the generated follow-up question.
- Follow-up questions are spoken using browser speech synthesis and can be answered through the same text or voice-dictation workflow.
- Supports up to two follow-up rounds per main question; selecting the next main question resets the follow-up count.
- Follow-ups are optional and are not automatically asked.
