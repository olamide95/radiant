"use client";
import { useMemo, useState } from "react";
import { doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { fmtDate } from "@/lib/auth";
import type { Cohort, Submission } from "@/lib/types";
import { Panel, SmallBtn } from "./util";

export default function Submissions({ subs, cohorts, reload }: { subs: Submission[]; cohorts: Cohort[]; reload: () => void }) {
  const [status, setStatus] = useState("submitted");
  const [cohortId, setCohortId] = useState("all");
  const [module, setModule] = useState(0);
  const list = useMemo(() => subs.filter((s) => (status === "all" || s.status === status) && (cohortId === "all" || s.cohortId === cohortId) && (!module || s.module === module)), [subs, status, cohortId, module]);
  return (
    <Panel title="Submissions">
      <div className="mb-4 flex flex-wrap gap-3">
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="field w-48"><option value="submitted">Awaiting review</option><option value="needs_revision">Needs revision</option><option value="reviewed">Reviewed</option><option value="all">All</option></select>
        <select value={cohortId} onChange={(e) => setCohortId(e.target.value)} className="field w-64"><option value="all">All cohorts</option>{cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <select value={module} onChange={(e) => setModule(Number(e.target.value))} className="field w-40"><option value={0}>All modules</option>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>Module {n}</option>)}</select>
      </div>
      <div className="grid gap-4 lg:grid-cols-2">
        {list.map((s) => <Review key={s.id} s={s} reload={reload} />)}
        {!list.length && <p className="card p-6 text-sm text-mute">Nothing here.</p>}
      </div>
    </Panel>
  );
}

function Review({ s, reload }: { s: Submission; reload: () => void }) {
  const [fb, setFb] = useState(s.feedback ?? "");
  const [busy, setBusy] = useState(false);
  async function setStatus(status: Submission["status"]) {
    if (!s.id) return;
    setBusy(true);
    await updateDoc(doc(db(), "submissions", s.id), { status, feedback: fb, reviewedAt: serverTimestamp() });
    setBusy(false); reload();
  }
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div><p className="font-semibold text-night">{s.fullName}</p><p className="text-xs text-mute">{s.assignmentTitle ? <>Assignment: <strong className="text-ink">{s.assignmentTitle}</strong> · </> : null}Module {s.module} · {s.kind} · {fmtDate(s.createdAt)}</p></div>
        <span className="rounded-full bg-cream px-2.5 py-1 text-xs font-semibold text-mute">{s.status}</span>
      </div>
      {s.text && <p className="mt-3 max-h-56 overflow-y-auto whitespace-pre-line rounded-xl bg-cream p-3 text-sm text-ink">{s.text}</p>}
      {s.fileUrl && <a href={s.fileUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-flame underline">{s.fileName ?? "Attachment"}</a>}
      <textarea value={fb} onChange={(e) => setFb(e.target.value)} rows={3} placeholder="Encouraging feedback for the teen…" className="field mt-3" />
      <div className="mt-3 flex gap-2"><SmallBtn tone="primary" disabled={busy} onClick={() => setStatus("reviewed")}>Mark reviewed</SmallBtn><SmallBtn disabled={busy} onClick={() => setStatus("needs_revision")}>Ask for revision</SmallBtn></div>
    </div>
  );
}
