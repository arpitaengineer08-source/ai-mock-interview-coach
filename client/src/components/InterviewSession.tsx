import { useEffect, useRef, useState } from "react";
import {
  Aperture, ArrowLeft, Camera, CameraOff, Loader2, Mic, MicOff,
  Clock3, MessageCircleQuestion, Send, Sparkles, Volume2, VolumeX, X
} from "lucide-react";
import type { Evaluation, Question, Setup } from "../types";
import { api } from "../lib/api";
import { ScoreCard } from "./ScoreCard";

type Props = {
  setup: Setup;
  onExit: () => void;
  onEvaluation: (record: Omit<import("../types").PerformanceRecord, "id" | "createdAt">) => void;
};

type SpeechAlternativeLike = { transcript: string };
type SpeechResultLike = ArrayLike<SpeechAlternativeLike>;
type SpeechEventLike = Event & {
  resultIndex: number;
  results: ArrayLike<SpeechResultLike>;
};
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechEventLike) => void) | null;
  onerror: ((event: Event & { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type SpeechWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

export function InterviewSession({ setup, onExit, onEvaluation }: Props) {
  const [question, setQuestion] = useState<Question | null>(null);
  const [answer, setAnswer] = useState("");
  const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
  const [previousQuestions, setPreviousQuestions] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [voiceError, setVoiceError] = useState("");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState("");
  const [snapshot, setSnapshot] = useState("");
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [followUpCount, setFollowUpCount] = useState(0);
  const [isFollowUp, setIsFollowUp] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setElapsedSeconds((seconds) => seconds + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (videoRef.current && cameraStream) {
      videoRef.current.srcObject = cameraStream;
      void videoRef.current.play().catch(() => undefined);
    }
  }, [cameraStream]);

  useEffect(() => {
    return () => {
      cameraStream?.getTracks().forEach((track) => track.stop());
      recognitionRef.current?.stop();
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, [cameraStream]);

  async function loadQuestion() {
    setLoading(true);
    setEvaluation(null);
    setAnswer("");
    setSnapshot("");
    setFollowUpCount(0);
    setIsFollowUp(false);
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
    // Intentionally start once for this session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function toggleVoiceInput() {
    setVoiceError("");
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const speechWindow = window as SpeechWindow;
    const Recognition = speechWindow.SpeechRecognition ?? speechWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setVoiceError("Voice typing is not supported in this browser. Try the latest Chrome or Edge, or type your answer.");
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = Array.from(
        { length: event.results.length - event.resultIndex },
        (_, index) => event.results[event.resultIndex + index][0]?.transcript ?? ""
      ).join(" ").trim();
      if (transcript) setAnswer((previous) => previous ? `${previous.trimEnd()} ${transcript}` : transcript);
    };
    recognition.onerror = (event) => {
      setListening(false);
      setVoiceError(event.error === "not-allowed"
        ? "Microphone permission was blocked. Allow microphone access in your browser settings."
        : `Voice input stopped: ${event.error || "speech recognition error"}.`);
    };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;

    try {
      recognition.start();
      setListening(true);
    } catch {
      setListening(false);
      setVoiceError("Could not start the microphone. Check that another voice session is not already running.");
    }
  }

  function readQuestionAloud() {
    if (!question || !("speechSynthesis" in window)) {
      setVoiceError("Question playback is not supported in this browser.");
      return;
    }
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(question.question);
    utterance.lang = "en-IN";
    utterance.rate = 0.95;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  async function startCamera() {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera access needs a supported browser and a secure context (HTTPS or localhost).");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user" },
        audio: false
      });
      setCameraStream(stream);
    } catch (e) {
      const name = e instanceof DOMException ? e.name : "";
      setCameraError(name === "NotAllowedError"
        ? "Camera permission was blocked. Allow camera access in your browser settings."
        : name === "NotFoundError"
          ? "No camera was found on this device."
          : "Could not start the camera. Check permissions and try again.");
    }
  }

  function stopCamera() {
    cameraStream?.getTracks().forEach((track) => track.stop());
    setCameraStream(null);
  }

  function captureSnapshot() {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setCameraError("Wait for the camera preview to load, then try capturing again.");
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("Could not capture a camera frame on this device.");
      return;
    }
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    setSnapshot(canvas.toDataURL("image/jpeg", 0.86));
    setCameraError("");
  }

  function askFollowUp() {
    if (!evaluation?.followUpQuestion?.trim() || !question || followUpCount >= 2) return;
    const nextQuestion = evaluation.followUpQuestion.trim();
    const followUpTurn: Question = {
      ...question,
      question: nextQuestion,
      category: `Follow-up · ${question.category}`,
      whyItMatters: "The interviewer is probing the reasoning behind your previous answer.",
      whatGoodLooksLike: [],
      followUp: ""
    };
    setQuestion(followUpTurn);
    setPreviousQuestions((previous) => [...previous, nextQuestion]);
    setFollowUpCount((count) => count + 1);
    setIsFollowUp(true);
    setEvaluation(null);
    setAnswer("");
    setVoiceError("");
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(nextQuestion);
      utterance.lang = "en-IN";
      utterance.rate = 0.95;
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utterance);
    }
  }

  async function submit() {
    if (!question || !answer.trim()) return;
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
    }
    setSubmitting(true);
    setError("");
    try {
      const result = await api.evaluate(setup, question.question, answer);
      setEvaluation(result);
      onEvaluation({
        role: setup.role,
        category: question.category,
        question: question.question,
        overallScore: result.overallScore,
        technicalScore: result.technicalScore,
        problemSolvingScore: result.problemSolvingScore,
        communicationScore: result.communicationScore
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not evaluate answer");
    } finally {
      setSubmitting(false);
    }
  }

  const timerLabel = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, "0")}:${String(elapsedSeconds % 60).padStart(2, "0")}`;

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
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs tabular-nums text-slate-300">
            <Clock3 className="h-3.5 w-3.5" /> {timerLabel}
          </span>
          {question?.mode && (
            <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs text-slate-400">
              {question.mode === "ollama" ? `Local AI · ${question.model}` : "Fallback engine"}
            </span>
          )}
        </div>
      </div>

      {error && <div className="mb-5 rounded-xl border border-red-900/60 bg-red-950/30 p-4 text-sm text-red-200">{error}</div>}

      {loading ? (
        <div className="card flex min-h-64 items-center justify-center">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-indigo-400" />
            <p className="mt-3 text-sm text-slate-400">Preparing your question...</p>
          </div>
        </div>
      ) : question ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_1fr]">
          <div className="space-y-6">
            <section className="card p-6">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-300">{question.category}</span>
                <span className="text-xs text-slate-500">{question.difficulty}</span>
              </div>
              {isFollowUp && <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-amber-300">Interviewer follow-up {followUpCount}/2</p>}
              <h2 className="mt-2 text-2xl font-bold leading-9 text-white">{question.question}</h2>
              <div className="mt-5 flex flex-wrap gap-2">
                <button className="btn-secondary" type="button" onClick={readQuestionAloud}>
                  {speaking ? <><VolumeX className="mr-2 h-4 w-4" /> Stop reading</> : <><Volume2 className="mr-2 h-4 w-4" /> Read question aloud</>}
                </button>
              </div>
              {!isFollowUp && <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/60 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Why this matters</p>
                <p className="mt-2 text-sm leading-6 text-slate-300">{question.whyItMatters}</p>
              </div>}
              {!isFollowUp && <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">What a strong answer covers</p>
                <ul className="mt-2 space-y-2 text-sm text-slate-300">
                  {question.whatGoodLooksLike.map((x, i) => <li key={i}>• {x}</li>)}
                </ul>
              </div>}
            </section>

            <section className="card p-5">
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Camera className="h-4 w-4 text-indigo-400" />
                  <h3 className="font-semibold text-white">Camera practice</h3>
                </div>
                {cameraStream && <span className="text-xs text-emerald-300">Camera on</span>}
              </div>
              {cameraStream ? (
                <div className="relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                  <video ref={videoRef} autoPlay muted playsInline className="aspect-video w-full object-cover" />
                  <span className="absolute left-3 top-3 rounded-full bg-red-500/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">Live preview</span>
                </div>
              ) : (
                <div className="flex aspect-video items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/70 text-center">
                  <div><CameraOff className="mx-auto h-7 w-7 text-slate-500" /><p className="mt-2 text-sm text-slate-400">Camera is off</p></div>
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {cameraStream ? (
                  <>
                    <button className="btn-secondary" type="button" onClick={captureSnapshot}><Aperture className="mr-2 h-4 w-4" /> Capture frame</button>
                    <button className="btn-secondary" type="button" onClick={stopCamera}><CameraOff className="mr-2 h-4 w-4" /> Turn off</button>
                  </>
                ) : (
                  <button className="btn-secondary" type="button" onClick={startCamera}><Camera className="mr-2 h-4 w-4" /> Turn on camera</button>
                )}
              </div>
              {cameraError && <p className="mt-2 text-xs text-amber-300">{cameraError}</p>}
              {snapshot && (
                <div className="mt-3">
                  <div className="mb-2 flex items-center justify-between text-xs text-slate-400">
                    <span>Captured frame · kept in this browser session</span>
                    <button type="button" onClick={() => setSnapshot("")} aria-label="Remove captured frame"><X className="h-4 w-4" /></button>
                  </div>
                  <img src={snapshot} alt="Captured camera frame for personal review" className="max-h-48 rounded-lg border border-slate-800 object-contain" />
                </div>
              )}
              <p className="mt-3 text-xs leading-5 text-slate-500">Camera preview and captured frames stay in your browser. They are not uploaded or used for AI scoring.</p>
            </section>
          </div>

          <div className="card p-6">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <h3 className="font-semibold text-white">Your answer</h3>
            </div>

            <textarea
              className="mt-4 min-h-72 w-full resize-y rounded-xl border border-slate-700 bg-slate-950 p-4 text-sm leading-6 text-slate-200 outline-none placeholder:text-slate-600 focus:border-indigo-500"
              placeholder="Type your answer or use the microphone to dictate. Think aloud and explain your reasoning..."
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />

            <div className="mt-3 flex flex-wrap gap-2">
              <button className={listening ? "btn-primary" : "btn-secondary"} type="button" onClick={toggleVoiceInput}>
                {listening ? <><MicOff className="mr-2 h-4 w-4" /> Stop dictation</> : <><Mic className="mr-2 h-4 w-4" /> Answer with voice</>}
              </button>
              {listening && <span className="self-center text-xs text-emerald-300">Listening… speak your answer</span>}
            </div>
            {voiceError && <p className="mt-2 text-xs text-amber-300">{voiceError}</p>}

            <button className="btn-primary mt-4 w-full" onClick={submit} disabled={submitting || !answer.trim()}>
              {submitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Evaluating...</> : <><Send className="mr-2 h-4 w-4" /> Get structured feedback</>}
            </button>

            {evaluation && (
              <div className="mt-3 grid gap-2">
                {followUpCount < 2 && evaluation.followUpQuestion?.trim() && (
                  <button className="btn-secondary w-full" onClick={askFollowUp}>
                    <MessageCircleQuestion className="mr-2 inline h-4 w-4" /> Ask follow-up aloud
                  </button>
                )}
                <button className="btn-secondary w-full" onClick={loadQuestion}>Next question</button>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {evaluation && <div className="mt-6"><ScoreCard evaluation={evaluation} /></div>}
    </div>
  );
}
