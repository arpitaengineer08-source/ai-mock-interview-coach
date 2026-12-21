import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, BookOpenCheck, CheckCircle2, Clock3, Target } from "lucide-react";
import dataAnalyst from "../../../roadmaps/data-analyst-fresher.json";
import businessAnalyst from "../../../roadmaps/business-analyst-fresher.json";

type Skill = { id: string; name: string; week: number; tasks: string[]; checkpoint: string };
type Domain = { id: string; name: string; priority: string; skills: Skill[] };
type Roadmap = {
  roadmap_id: string; title: string; description?: string; duration_weeks: number;
  weekly_time_budget_hours?: number; suggested_hours_per_week?: number;
  disclaimer?: string; domains: Domain[];
};
const roadmaps: Record<string, Roadmap> = {
  "Data Analyst": dataAnalyst as Roadmap,
  "Business Analyst": businessAnalyst as Roadmap
};

export function RoadmapView({ role, onExit }: { role: string; onExit: () => void }) {
  const roadmap = roadmaps[role] || roadmaps["Data Analyst"];
  const allTaskIds = useMemo(() => roadmap.domains.flatMap((d) => d.skills.flatMap((s) => s.tasks.map((_, i) => s.id + ":" + i))), [roadmap]);
  const storageKey = "interviewos-roadmap-" + roadmap.roadmap_id;
  const [completed, setCompleted] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem(storageKey) || "[]") as string[]; } catch { return []; }
  });
  const [expanded, setExpanded] = useState<string | null>(roadmap.domains[0]?.id || null);
  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(completed)); }, [completed, storageKey]);
  const doneCount = completed.filter((id) => allTaskIds.includes(id)).length;
  const progress = allTaskIds.length ? Math.round(doneCount / allTaskIds.length * 100) : 0;
  const toggle = (id: string) => setCompleted((current) => current.includes(id) ? current.filter((x) => x !== id) : [...current, id]);
  const hours = roadmap.weekly_time_budget_hours ?? roadmap.suggested_hours_per_week ?? 5;

  return <div>
    <button className="mb-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white" onClick={onExit}><ArrowLeft className="h-4 w-4" /> Back to dashboard</button>
    <div className="mb-7">
      <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">PERSONALISED PRACTICE PLAN</p>
      <h1 className="mt-2 text-3xl font-bold text-white">{roadmap.title}</h1>
      <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-400">{roadmap.description || "A structured practice plan to build interview-ready skills."}</p>
    </div>
    <section className="card mb-6 p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3"><Target className="h-5 w-5 text-indigo-400" /><div><div className="font-semibold text-white">Your progress</div><div className="text-xs text-slate-500">{doneCount} of {allTaskIds.length} tasks completed</div></div></div>
        <div className="text-2xl font-black text-white">{progress}%</div>
      </div>
      <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-800"><div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: progress + "%" }} /></div>
      <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400"><span className="inline-flex items-center gap-1"><Clock3 className="h-3.5 w-3.5" /> {roadmap.duration_weeks} weeks</span><span className="inline-flex items-center gap-1"><BookOpenCheck className="h-3.5 w-3.5" /> About {hours} hours/week</span><span>{roadmap.domains.length} learning domains</span></div>
    </section>
    <div className="space-y-3">
      {roadmap.domains.map((domain) => {
        const ids = domain.skills.flatMap((s) => s.tasks.map((_, i) => s.id + ":" + i));
        const done = ids.filter((id) => completed.includes(id)).length;
        const open = expanded === domain.id;
        return <section className="card overflow-hidden" key={domain.id}>
          <button className="flex w-full items-center justify-between gap-4 p-5 text-left" onClick={() => setExpanded(open ? null : domain.id)}>
            <div><div className="font-semibold text-white">{domain.name}</div><div className="mt-1 text-xs text-slate-500">{done}/{ids.length} tasks · {domain.priority} priority</div></div>
            <div className="flex items-center gap-3"><span className="text-sm text-indigo-300">{Math.round(done / Math.max(ids.length, 1) * 100)}%</span><span className="text-slate-500">{open ? "−" : "+"}</span></div>
          </button>
          {open && <div className="border-t border-slate-800 px-5 pb-5">{domain.skills.map((skill) => <div className="pt-5" key={skill.id}>
            <div className="mb-3 flex items-center justify-between gap-3"><h3 className="font-medium text-white">{skill.name}</h3><span className="shrink-0 text-xs text-slate-500">Week {skill.week}</span></div>
            <div className="space-y-3">{skill.tasks.map((task, index) => {
              const id = skill.id + ":" + index; const checked = completed.includes(id);
              return <label className="flex cursor-pointer items-start gap-3 text-sm leading-6 text-slate-300" key={id}><input type="checkbox" className="mt-1 accent-indigo-500" checked={checked} onChange={() => toggle(id)} /><span className={checked ? "text-slate-500 line-through" : ""}>{task}</span></label>;
            })}</div>
            <div className="mt-4 rounded-xl border border-indigo-500/15 bg-indigo-500/5 p-3 text-sm"><div className="mb-1 flex items-center gap-2 font-semibold text-indigo-300"><CheckCircle2 className="h-4 w-4" /> Checkpoint</div><p className="text-slate-400">{skill.checkpoint}</p></div>
          </div>)}</div>}
        </section>;
      })}
    </div>
    <p className="mt-5 text-xs text-slate-500">{roadmap.disclaimer || "This plan is guidance, not a hiring guarantee."} Progress is saved locally in this browser.</p>
  </div>;
}
