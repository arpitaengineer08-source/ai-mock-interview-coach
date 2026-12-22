import { Activity, BrainCircuit, FolderKanban, Sparkles, Trophy, Trash2 } from "lucide-react";
import type { PerformanceRecord, Setup } from "../types";
import { SetupCard } from "./SetupCard";

type Props = {
  setup: Setup;
  setSetup: (next: Setup) => void;
  onStart: () => void;
  onProjects: () => void;
  history: PerformanceRecord[];
  onClearHistory: () => void;
};

export function Dashboard({ setup, setSetup, onStart, onProjects, history, onClearHistory }: Props) {
  return (
    <div>
      <div className="mb-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-300">
          <Sparkles className="h-3.5 w-3.5" /> LOCAL-FIRST AI COACH
        </div>
        <h1 className="mt-4 max-w-3xl text-4xl font-black tracking-tight text-white md:text-5xl">
          Practice like you're already in the interview.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
          Get realistic engineering questions, structured feedback and practical mentor guidance.
          Ollama handles local inference when available; fallback mode keeps every session usable.
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        {[
          [BrainCircuit, "Adaptive questions", "Role + focus aware"],
          [Trophy, "Structured feedback", "Scores + next steps"],
          [FolderKanban, "Project ideas", "Resume-worthy builds"]
        ].map(([Icon, title, text]) => {
          const C = Icon as typeof BrainCircuit;
          return (
            <div className="card p-5" key={title as string}>
              <C className="h-5 w-5 text-indigo-400" />
              <div className="mt-3 font-semibold text-white">{title as string}</div>
              <div className="mt-1 text-sm text-slate-500">{text as string}</div>
            </div>
          );
        })}
      </div>


      <section className="card mt-7 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-indigo-300"><Activity className="h-4 w-4" /><span className="text-xs font-semibold uppercase tracking-wider">Performance intelligence</span></div>
            <h2 className="mt-2 text-2xl font-bold text-white">Your interview progress</h2>
            <p className="mt-1 text-sm text-slate-400">Scores are saved locally in this browser after each evaluated answer.</p>
          </div>
          {history.length > 0 && <button className="btn-secondary py-2 text-xs" onClick={onClearHistory}><Trash2 className="mr-1 inline h-3.5 w-3.5" /> Clear history</button>}
        </div>
        {history.length === 0 ? (
          <div className="mt-5 rounded-xl border border-dashed border-slate-700 p-6 text-center">
            <Activity className="mx-auto h-7 w-7 text-slate-500" />
            <p className="mt-2 font-medium text-slate-300">No performance data yet</p>
            <p className="mt-1 text-sm text-slate-500">Complete and evaluate an interview answer to start building your history.</p>
          </div>
        ) : (() => {
          const average = (key: "overallScore" | "technicalScore" | "problemSolvingScore" | "communicationScore") => history.reduce((sum, item) => sum + item[key], 0) / history.length;
          const metrics = [{ label: "Overall", key: "overallScore" as const }, { label: "Technical", key: "technicalScore" as const }, { label: "Problem solving", key: "problemSolvingScore" as const }, { label: "Communication", key: "communicationScore" as const }];
          const topics = Array.from(history.reduce((map, item) => { const current = map.get(item.category) ?? { total: 0, count: 0 }; map.set(item.category, { total: current.total + item.overallScore, count: current.count + 1 }); return map; }, new Map<string, { total: number; count: number }>()).entries()).map(([category, value]) => ({ category, average: value.total / value.count, count: value.count })).sort((a, b) => a.average - b.average);
          return <div className="mt-6">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {metrics.map((metric) => <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4" key={metric.key}><p className="text-xs text-slate-500">{metric.label} average</p><p className="mt-1 text-2xl font-bold text-white">{average(metric.key).toFixed(1)}<span className="text-sm text-slate-500">/10</span></p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-indigo-400" style={{ width: `${Math.max(0, Math.min(100, average(metric.key) * 10))}%` }} /></div></div>)}
            </div>
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div>
                <h3 className="font-semibold text-white">Topics to prioritise</h3>
                <p className="mt-1 text-xs text-slate-500">Lowest average scores first; based on your recorded answers.</p>
                <div className="mt-3 space-y-3">{topics.slice(0, 5).map((topic) => <div key={topic.category}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="text-slate-300">{topic.category}</span><span className="tabular-nums text-slate-400">{topic.average.toFixed(1)}/10 · {topic.count} answer(s)</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-amber-400" style={{ width: `${Math.max(0, Math.min(100, topic.average * 10))}%` }} /></div></div>)}</div>
              </div>
              <div>
                <h3 className="font-semibold text-white">Recent evaluated answers</h3>
                <div className="mt-3 space-y-2">{history.slice(0, 5).map((item) => <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-950/60 p-3"><div className="flex items-center justify-between gap-3"><span className="text-xs text-indigo-300">{item.role} · {item.category}</span><span className="font-bold tabular-nums text-white">{item.overallScore}/10</span></div><p className="mt-2 line-clamp-2 text-sm text-slate-300">{item.question}</p><p className="mt-1 text-[11px] text-slate-500">{new Date(item.createdAt).toLocaleString()}</p></div>)}</div>
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-500">Based on {history.length} evaluated answer(s), not necessarily complete interviews. History stays on this browser and can be cleared at any time.</p>
          </div>;
        })()}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
        <SetupCard setup={setup} setSetup={setSetup} onStart={onStart} />

        <div className="card flex flex-col justify-between p-6">
          <div>
            <p className="text-sm font-semibold text-cyan-400">BUILD SOMETHING REAL</p>
            <h2 className="mt-2 text-2xl font-bold text-white">Turn preparation into a portfolio signal.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-400">
              Generate ideas around AI agents, RAG, automation, developer tools and SaaS.
              Each idea is framed around a real problem, architecture and measurable engineering impact.
            </p>
          </div>
          <button className="btn-secondary mt-6 w-full" onClick={onProjects}>
            Generate project ideas
          </button>
        </div>
      </div>
    </div>
  );
}
