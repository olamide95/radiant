"use client";
import { useState } from "react";
import { addDoc, collection, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { Plus } from "lucide-react";
import { db } from "@/lib/firebase";
import { discoverMe } from "@/lib/content";
import type { Cohort, Fellow } from "@/lib/types";
import { Drawer, Panel, SmallBtn } from "./util";

const blank = (): Cohort => ({ id: "", name: "", edition: "Discover Me 2027", track: "juniors", status: "planning", startDate: "", endDate: "", meetingLink: "", sessions: discoverMe.modules.map((m) => ({ n: m.n, date: "", time: "16:00" })) });

export default function Cohorts({ cohorts, fellows, reload }: { cohorts: Cohort[]; fellows: Fellow[]; reload: () => void }) {
  const [edit, setEdit] = useState<Cohort | null>(null);
  return (
    <Panel title="Cohorts" actions={<SmallBtn tone="primary" onClick={() => setEdit(blank())}><Plus className="h-3.5 w-3.5" /> New cohort</SmallBtn>}>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {cohorts.map((c) => {
          const n = fellows.filter((f) => f.cohortId === c.id).length;
          const g = fellows.filter((f) => f.cohortId === c.id && f.stage === "graduated").length;
          return (
            <button key={c.id} onClick={() => setEdit({ ...blank(), ...c, sessions: c.sessions?.length ? c.sessions : blank().sessions })} className="card p-6 text-left hover:shadow-lg">
              <div className="flex items-center justify-between"><span className="eyebrow text-ember">{c.track}</span><span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold capitalize text-mute">{c.status}</span></div>
              <p className="display mt-3 text-2xl text-night">{c.name}</p>
              <p className="text-sm text-mute">{c.edition}</p>
              <p className="mt-4 text-sm text-ink">{n} fellows · {g} graduated</p>
              <p className="text-xs text-mute">{c.startDate || "Start TBA"} → {c.endDate || "End TBA"}</p>
            </button>
          );
        })}
        {!cohorts.length && <p className="card p-6 text-sm text-mute">No cohorts yet. Create one, then enrol accepted applicants into it.</p>}
      </div>
      {edit && <Editor c={edit} onClose={() => setEdit(null)} reload={reload} />}
    </Panel>
  );
}

function Editor({ c: init, onClose, reload }: { c: Cohort; onClose: () => void; reload: () => void }) {
  const [c, setC] = useState<Cohort>(init);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Cohort>(k: K, v: Cohort[K]) => setC((x) => ({ ...x, [k]: v }));
  async function save() {
    if (!c.name) return;
    setBusy(true);
    const { id, ...data } = c;
    if (id) await updateDoc(doc(db(), "cohorts", id), { ...data, updatedAt: serverTimestamp() });
    else await addDoc(collection(db(), "cohorts"), { ...data, createdAt: serverTimestamp() });
    setBusy(false); reload(); onClose();
  }
  return (
    <Drawer open onClose={onClose} title={c.id ? `Edit ${c.name}` : "New cohort"}>
      <div className="card space-y-4 p-5">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="md:col-span-2"><span className="label">Name</span><input value={c.name} onChange={(e) => set("name", e.target.value)} className="field" placeholder="e.g. Cohort 1 · Juniors · Jan 2027" /></label>
          <label><span className="label">Edition</span><input value={c.edition} onChange={(e) => set("edition", e.target.value)} className="field" /></label>
          <label><span className="label">Track</span><select value={c.track} onChange={(e) => set("track", e.target.value as Cohort["track"])} className="field"><option value="juniors">Juniors</option><option value="seniors">Seniors</option><option value="mixed">Mixed</option></select></label>
          <label><span className="label">Status</span><select value={c.status} onChange={(e) => set("status", e.target.value as Cohort["status"])} className="field"><option value="planning">Planning</option><option value="open">Open</option><option value="running">Running</option><option value="completed">Completed</option></select></label>
          <label><span className="label">Meeting link</span><input value={c.meetingLink} onChange={(e) => set("meetingLink", e.target.value)} className="field" placeholder="Zoom / Google Meet URL" /></label>
          <label><span className="label">Start date</span><input type="date" value={c.startDate} onChange={(e) => set("startDate", e.target.value)} className="field" /></label>
          <label><span className="label">End date</span><input type="date" value={c.endDate} onChange={(e) => set("endDate", e.target.value)} className="field" /></label>
        </div>
        <div>
          <p className="label">Session schedule</p>
          <div className="space-y-2">
            {c.sessions.map((s, i) => (
              <div key={s.n} className="grid grid-cols-[1fr_9rem_6rem] items-center gap-2 text-sm">
                <span>{s.n}. {discoverMe.modules[s.n - 1]?.t}</span>
                <input type="date" value={s.date} onChange={(e) => set("sessions", c.sessions.map((x, j) => j === i ? { ...x, date: e.target.value } : x))} className="field py-2" />
                <input type="time" value={s.time} onChange={(e) => set("sessions", c.sessions.map((x, j) => j === i ? { ...x, time: e.target.value } : x))} className="field py-2" />
              </div>
            ))}
          </div>
        </div>
        <SmallBtn tone="primary" onClick={save} disabled={busy}>Save cohort</SmallBtn>
      </div>
    </Drawer>
  );
}
