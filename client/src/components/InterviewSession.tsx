import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, Camera, CameraOff, Clock3, Loader2, Mic, MicOff,
  Send, Sparkles, Volume2, Video, VideoOff
} from "lucide-react";
import type { Evaluation, Question, Setup } from "../types";
import { api } from "../lib/api";
import { ScoreCard } from "./ScoreCard";

type Props = { setup: Setup; onExit: () => void };
type SpeechResult = { transcript: string };
type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((event: { resultIndex: number; results: ArrayLike<ArrayLike<SpeechResult>> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechWindow = Window & {
  SpeechRecognition?: new () => SpeechRecognitionLike;
  webkitSpeechRecognition?: new () => SpeechRecognitionLike;
};

export function InterviewSession({ setup, onExit }: Props) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [previousQuestions, setPreviousQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"text" | "voice">("text");
  const [listening, setListening] = useState(false);
  const [cameraOn, setCameraOn] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setElapsed((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => () => {
    recognitionRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    window.speechSynthesis?.cancel();
  }, []);

  useEffect(() => {
    if (videoRef.current && streamRef.current) videoRef.current.srcObject = streamRef.current;
  }, [cameraOn]);

  async function loadQuestion() {
    setLoading(true);
    setEvaluation(null);
    setAnswer("");
    setError("");
    try {
      const q = await api.nextQuestion(setup, previousQuestions);
      setQuestion(q);
      setPreviousQuestions((prev) => [...prev, q.question]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not load question");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadQuestion();
    // Load once when this interview session mounts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit() {
    if (!question || !answer.trim()) return;
    stopListening();
    setSubmitting(true);
    setError("");
    try {
      setEvaluation(await api.evaluate(setup, question.question, answer));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not evaluate answer");
    } finally {
      setSubmitting(false);
    }
  }

  function startListening() {
    const speechWindow = window as SpeechWindow;
    const SpeechRecognition = speechWindow.SpeechRecognition || speechWindow.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setError("Speech recognition is not supported in this browser. Try the latest Chrome or use text mode.");
      return;
    }
    setError("");
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = "en-IN";
    recognition.onresult = (event) => {
      let spoken = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        spoken += event.results[i][0]?.transcript ?? "";
      }
      if (spoken.trim()) setAnswer((current) => current ? current + " " + spoken.trim() : spoken.trim());
    };
    recognition.onerror = (event) => {
      setListening(false);
      setError(event.error === "not-allowed"
        ? "Microphone permission was blocked. Allow microphone access in your browser's site settings."
        : `Microphone recognition error: ${event.error}`);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    try {
      recognition.start();
      setListening(true);
    } catch {
      setError("Could not start the microphone. Please try again.");
      setListening(false);
    }
  }

  function stopListening() {
    recognitionRef.current?.stop();
    setListening(false);
  }

  async function toggleCamera() {
    if (cameraOn) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setCameraOn(false);
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("Camera access is unavailable. Open this app over HTTPS in a supported browser.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      setCameraOn(true);
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setError("Camera permission was denied or no camera is available. Check browser site settings.");
    }
  }

  function readQuestion() {
    if (!question || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(question.question);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }

  const time = `${String(Math.floor(elapsed / 60)).padStart(2, "0")}:${String(elapsed % 60).padStart(2, "0")}`;

  return (
    <div>
      <button className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white" onClick={onExit}>
        <ArrowLeft className="h-4 w-4" /> Back to dashboard
      </button>

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-400">{setup.role} · {setup.experience}</p>
          <h1 className="mt-1 text-2xl font-bold text-white">Mock interview session</h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-300">
            <Clock3 className="h-4 w-4 text-indigo-400" /> {time}
          </span>
          {question?.mode && (
            <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-slate-400">
              {question.mode === "ollama" ? `Local AI · ${question.model}` : "Fallback engine"}
            </span>
          )}
        </div>
      </div>

      {error && <div role="alert" className="mb-5 rounded-xl border border-red-900/60 bg-red-950/30 p-4 text-sm text-red-200">{error}</div>}

      {loading ? (
        <div className="card flex min-h-64 items-center justify-center">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-400" />
            <p className="mt-3 text-sm text-slate-400">Preparing your question...</p>
          </div>
        </div>
      ) : question ? (
        <>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border border-slate-800 bg-slate-900 p-1">
              <button onClick={() => { stopListening(); setMode("text"); }} className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === "text" ? "bg-indigo-500 text-white" : "text-slate-400 hover:text-white"}`}>Text mode</button>
              <button onClick={() => setMode("voice")} className={`rounded-lg px-4 py-2 text-sm font-semibold ${mode === "voice" ? "bg-indigo-500 text-white" : "text-slate-400 hover:text-white"}`}>Voice mode</button>
            </div>
            <button className="btn-secondary py-2 text-sm" onClick={readQuestion}><Volume2 className="mr-2 h-4 w-4" /> Read question aloud</button>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
            <div className="card p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">{question.category}</span>
                <span className="text-xs text-slate-500">{question.difficulty}</span>
              </div>
              <h2 className="mt-6 text-2xl font-bold leading-9 text-white">{question.question}</h2>
              <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Why this matters</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{question.whyItMatters}</p>
              </div>
              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">What a strong answer covers</p>
                <ul className="mt-2 space-y-2 text-sm text-slate-300">
                  {question.whatGoodLooksLike.map((x, i) => <li key={i}>• {x}</li>)}
                </ul>
              </div>
            </div>

            <div className="card p-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-indigo-400" />
                <h3 className="font-semibold text-white">Your answer</h3>
              </div>

              {mode === "voice" && (
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                      <span className="inline-flex items-center gap-2"><Video className="h-4 w-4" /> Camera preview</span>
                      <span className={`text-xs ${cameraOn ? "text-emerald-400" : "text-slate-500"}`}>{cameraOn ? "On" : "Off"}</span>
                    </div>
                    <div className="flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-slate-900">
                      {cameraOn ? <video ref={videoRef} autoPlay muted playsInline className="h-full w-full object-cover" /> : <CameraOff className="h-8 w-8 text-slate-600" />}
                    </div>
                    <button className="btn-secondary mt-3 w-full py-2 text-xs" onClick={toggleCamera}>
                      {cameraOn ? <><VideoOff className="mr-2 h-4 w-4" /> Turn camera off</> : <><Camera className="mr-2 h-4 w-4" /> Turn camera on</>}
                    </button>
                  </div>
                  <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-3">
                    <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                      <span className="inline-flex items-center gap-2"><Mic className="h-4 w-4" /> Microphone</span>
                      <span className={`text-xs ${listening ? "text-emerald-400" : "text-slate-500"}`}>{listening ? "Listening" : "Idle"}</span>
                    </div>
                    <div className="flex aspect-video items-center justify-center rounded-lg bg-slate-900">
                      {listening ? <span className="flex items-center gap-1" aria-label="Microphone listening"><i className="h-8 w-1 animate-pulse rounded bg-indigo-400" /><i className="h-12 w-1 animate-pulse rounded bg-indigo-300" /><i className="h-6 w-1 animate-pulse rounded bg-indigo-500" /><i className="h-10 w-1 animate-pulse rounded bg-indigo-300" /></span> : <MicOff className="h-8 w-8 text-slate-600" />}
                    </div>
                    <button className={`${listening ? "btn-secondary" : "btn-primary"} mt-3 w-full py-2 text-xs`} onClick={listening ? stopListening : startListening}>
                      {listening ? <><MicOff className="mr-2 h-4 w-4" /> Stop recording</> : <><Mic className="mr-2 h-4 w-4" /> Start speaking</>}
                    </button>
                  </div>
                </div>
              )}

              <label className="mt-4 block text-xs font-semibold uppercase tracking-wider text-slate-500">Live transcript / answer</label>
              <textarea
                className="mt-2 min-h-56 w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm leading-6 text-slate-200 outline-none placeholder:text-slate-600 focus:border-indigo-500"
                placeholder={mode === "voice" ? "Your spoken answer will appear here. You can also type or edit it..." : "Think aloud. State assumptions, architecture, trade-offs, edge cases and testing..."}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
              <p className="mt-2 text-xs text-slate-500">Speech recognition runs in your browser where supported. Review the transcript before submitting.</p>
              <button className="btn-primary mt-4 w-full" onClick={submit} disabled={submitting || !answer.trim()}>
                {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Evaluating...</> : <><Send className="mr-2 h-4 w-4" /> Get structured feedback</>}
              </button>
              {evaluation && <button className="btn-secondary mt-3 w-full" onClick={loadQuestion}>Next question</button>}
            </div>
          </div>
        </>
      ) : null}

      {evaluation && <div className="mt-6"><ScoreCard evaluation={evaluation} /></div>}
    </div>
  );
}
