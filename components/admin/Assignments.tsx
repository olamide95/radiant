"use client";
import { useMemo, useState } from "react";
import { addDoc, collection, deleteDoc, doc, serverTimestamp, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { FileUp, Plus, Trash2 } from "lucide-react";
import { db, storage } from "@/lib/firebase";
import { discoverMe } from "@/lib/content";
import { fmtDate } from "@/lib/auth";
import { fmtWhen } from "@/lib/live";
import type { Assignment, Cohort, Fellow, LiveClass, Submission } from "@/lib/types";
import { Drawer, Panel, SmallBtn } from "./util";

const blank = (): Assignment => ({ id: "", title: "", instructions: "", cohortId: "all", module: null, classId: null, dueDate: "", attachmentUrl: null, attachmentName: null });

export default function Assignments({ items, cohorts, classes, fellows, subs, reload, openSubs }: { items: Assignment[]; cohorts: Cohort[]; classes: LiveClass[]; fellows: Fellow[]; subs: Submission[]; reload: () => void; openSubs: () => void }) {
  const [edit, setEdit] = useState<Assignment | null>(null);
  const cname = (id: string) => (id === "all" ? "All fellows" : cohorts.find((c) => c.id === id)?.name ?? "Cohort");
  const sorted = useMemo(() => [...items].sort((a, b) => (b.dueDate ?? "").localeCompare(a.dueDate ?? "")), [items]);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <Panel title="Assignments" actions={<SmallBtn tone="primary" onClick={() => setEdit(blank())}><Plus className="h-3.5 w-3.5" /> New assignment</SmallBtn>}>
      <p className="-mt-2 mb-5 max-w-3xl text-sm text-mute">Set work for a cohort, or for everyone. Fellows see it in their portal with the due date, answer in writing or upload a file, and you review it under Submissions.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        {sorted.map((a) => {
          const expected = fellows.filter((f) => (a.cohortId === "all" || f.cohortId === a.cohortId) && f.stage !== "withdrawn").length;
          const got = subs.filter((s) => s.assignmentId === a.id);
          const pending = got.filter((s) => s.status === "submitted").length;
          const overdue = a.dueDate && a.dueDate < today;
          return (
            <div key={a.id} className="card p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-semibold text-mute">{cname(a.cohortId)}</span>
                {a.module ? <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-semibold text-flame">Module {a.module}</span> : null}
                {a.dueDate && <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${overdue ? "bg-zinc-100 text-zinc-600" : "bg-amber-100 text-amber-800"}`}>Due {fmtDate(a.dueDate)}</span>}
              </div>
              <p className="display mt-3 text-xl text-night">{a.title}</p>
              <p className="mt-1 line-clamp-2 text-sm text-mute">{a.instructions}</p>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-cream"><div className="radiant-bg h-full" style={{ width: `${expected ? Math.min(100, (new Set(got.map((s) => s.uid)).size / expected) * 100) : 0}%` }} /></div>
              <p className="mt-2 text-xs text-mute">{new Set(got.map((s) => s.uid)).size} of {expected} fellows submitted{pending ? ` · ${pending} to review` : ""}</p>
              <div className="mt-4 flex gap-2">
                <SmallBtn onClick={() => setEdit({ ...blank(), ...a })}>Edit</SmallBtn>
                {pending > 0 && <SmallBtn tone="primary" onClick={openSubs}>Review {pending}</SmallBtn>}
              </div>
            </div>
          );
        })}
        {!sorted.length && <p className="card p-6 text-sm text-mute">No assignments yet.</p>}
      </div>
      {edit && <Editor a={edit} cohorts={cohorts} classes={classes} onClose={() => setEdit(null)} reload={reload} />}
    </Panel>
  );
}

function Editor({ a: init, cohorts, classes, onClose, reload }: { a: Assignment; cohorts: Cohort[]; classes: LiveClass[]; onClose: () => void; reload: () => void }) {
  const [a, setA] = useState<Assignment>(init);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const set = <K extends keyof Assignment>(k: K, v: Assignment[K]) => setA((x) => ({ ...x, [k]: v }));
  const classOptions = classes.filter((c) => a.cohortId === "all" || c.cohortId === a.cohortId || c.cohortId === "all");

  async function save() {
    if (!a.title.trim() || !a.instructions.trim()) return setMsg("Add a title and instructions.");
    if (file && file.size > 20 * 1024 * 1024) return setMsg("Attachments must be under 20 MB.");
    setBusy(true); setMsg("");
    try {
      let attachmentUrl = a.attachmentUrl ?? null, attachmentName = a.attachmentName ?? null;
      if (file) {
        const r = ref(storage(), `assignments/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`);
        await uploadBytes(r, file);
        attachmentUrl = await getDownloadURL(r); attachmentName = file.name;
      }
      const { id, ...rest } = a;
      const data = { ...rest, title: a.title.trim(), instructions: a.instructions.trim(), attachmentUrl, attachmentName, updatedAt: serverTimestamp() };
      if (id) await updateDoc(doc(db(), "assignments", id), data);
      else await addDoc(collection(db(), "assignments"), { ...data, createdAt: serverTimestamp() });
      reload(); onClose();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Couldn't save."); setBusy(false); }
  }
  async function remove() {
    if (!a.id || !window.confirm("Delete this assignment? Fellows' submissions stay under Submissions.")) return;
    await deleteDoc(doc(db(), "assignments", a.id)); reload(); onClose();
  }

  return (
    <Drawer open onClose={onClose} title={a.id ? "Edit assignment" : "New assignment"}>
      <div className="card space-y-4 p-5">
        <label className="block"><span className="label">Title</span><input value={a.title} onChange={(e) => set("title", e.target.value)} className="field" placeholder="e.g. Map your identity iceberg" /></label>
        <label className="block"><span className="label">Instructions</span><textarea rows={6} value={a.instructions} onChange={(e) => set("instructions", e.target.value)} className="field" placeholder="What should fellows do, and what should they hand in?" /></label>
        <div className="grid gap-3 md:grid-cols-2">
          <label><span className="label">For</span><select value={a.cohortId} onChange={(e) => set("cohortId", e.target.value)} className="field"><option value="all">All enrolled fellows</option>{cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
          <label><span className="label">Due date</span><input type="date" value={a.dueDate ?? ""} onChange={(e) => set("dueDate", e.target.value)} className="field" /></label>
          <label><span className="label">Module</span><select value={a.module ?? 0} onChange={(e) => set("module", Number(e.target.value) || null)} className="field"><option value={0}>None</option>{discoverMe.modules.map((m) => <option key={m.n} value={m.n}>{m.n}. {m.t}</option>)}</select></label>
          <label><span className="label">Set in class (optional)</span><select value={a.classId ?? ""} onChange={(e) => set("classId", e.target.value || null)} className="field"><option value="">None</option>{classOptions.map((c) => <option key={c.id} value={c.id}>{c.title} · {fmtWhen(c.startsAt)}</option>)}</select></label>
        </div>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line p-4 text-sm text-mute hover:border-ember">
          <FileUp className="h-5 w-5 text-ember" /> {file ? file.name : a.attachmentName ? `Attached: ${a.attachmentName} (choose to replace)` : "Attach a worksheet or guide (optional, max 20 MB)"}
          <input type="file" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        {msg && <p className="text-sm text-flame">{msg}</p>}
        <div className="flex justify-between gap-2">
          <SmallBtn tone="primary" onClick={save} disabled={busy}>{a.id ? "Save changes" : "Set assignment"}</SmallBtn>
          {a.id && <SmallBtn tone="danger" onClick={remove}><Trash2 className="h-3.5 w-3.5" /> Delete</SmallBtn>}
        </div>
      </div>
    </Drawer>
  );
}
