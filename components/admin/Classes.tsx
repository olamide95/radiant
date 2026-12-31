"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDocs, serverTimestamp, updateDoc, writeBatch } from "firebase/firestore";
import { CalendarPlus, Copy, Download, ExternalLink, Plus, Radio, Trash2, Users, Video, Wand2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { discoverMe } from "@/lib/content";
import { classWindow, fmtWhen, materialsText, newRoom, parseMaterials } from "@/lib/live";
import type { ClassAttendance, Cohort, Fellow, LiveClass } from "@/lib/types";
import { Drawer, Panel, SmallBtn, downloadCsv } from "./util";

const toLocalInput = (iso: string) => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};

const blank = (): LiveClass => {
  const d = new Date(Date.now() + 24 * 3600_000); d.setMinutes(0, 0, 0); d.setHours(16);
  return { id: "", title: "", description: "", cohortId: "all", module: null, startsAt: d.toISOString(), durationMin: 90, facilitator: "", room: "", status: "scheduled", materials: [], recordingUrl: "" };
};

export default function Classes({ classes, cohorts, fellows, reload }: { classes: LiveClass[]; cohorts: Cohort[]; fellows: Fellow[]; reload: () => void }) {
  const [edit, setEdit] = useState<LiveClass | null>(null);
  const [att, setAtt] = useState<LiveClass | null>(null);
  const [gen, setGen] = useState(false);
  const [view, setView] = useState<"upcoming" | "past">("upcoming");
  const now = Date.now();
  const cname = (id: string) => (id === "all" ? "All fellows" : cohorts.find((c) => c.id === id)?.name ?? "Cohort");

  const list = useMemo(() => {
    const up = classes.filter((c) => classWindow(c, now).state !== "ended").sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    const past = classes.filter((c) => classWindow(c, now).state === "ended").sort((a, b) => b.startsAt.localeCompare(a.startsAt));
    return view === "upcoming" ? up : past;
  }, [classes, view, now]);

  return (
    <Panel title="Live classes" actions={<>
      <SmallBtn onClick={() => setGen(true)}><Wand2 className="h-3.5 w-3.5" /> From a cohort schedule</SmallBtn>
      <SmallBtn tone="primary" onClick={() => setEdit(blank())}><Plus className="h-3.5 w-3.5" /> Schedule a class</SmallBtn>
    </>}>
      <p className="-mt-2 mb-5 max-w-3xl text-sm text-mute">Classes run in the video room built into the site. Fellows join from their portal; the room opens 15 minutes before the start (or as soon as you press Start). Their time in the room is recorded so you can mark module attendance in one click.</p>
      <div className="mb-5 flex gap-1 rounded-full border border-line bg-white p-1 text-sm font-semibold w-fit">
        {(["upcoming", "past"] as const).map((v) => <button key={v} onClick={() => setView(v)} className={`rounded-full px-4 py-1.5 capitalize ${view === v ? "bg-night text-white" : "text-mute"}`}>{v}</button>)}
      </div>
      <div className="space-y-3">
        {list.map((c) => {
          const w = classWindow(c, now);
          return (
            <div key={c.id} className="card grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {w.state === "live" && <span className="flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700"><Radio className="h-3 w-3" /> Live</span>}
                  {w.state === "open" && <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">Room open</span>}
                  {w.state === "ended" && <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-semibold text-mute">Ended</span>}
                  <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs font-semibold text-mute">{cname(c.cohortId)}</span>
                  {c.module ? <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-semibold text-flame">Module {c.module}</span> : null}
                </div>
                <p className="display mt-2 text-xl text-night">{c.title}</p>
                <p className="text-sm text-mute">{fmtWhen(c.startsAt)} · {c.durationMin} min{c.facilitator ? ` · ${c.facilitator}` : ""}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {w.state !== "ended" ? (
                  <Link href={`/live/${c.id}`} className="radiant-bg inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"><Video className="h-3.5 w-3.5" /> {w.state === "live" ? "Join as host" : "Start class"}</Link>
                ) : (
                  <SmallBtn onClick={() => setAtt(c)}><Users className="h-3.5 w-3.5" /> Attendance</SmallBtn>
                )}
                {w.state !== "ended" && <SmallBtn onClick={() => setAtt(c)}><Users className="h-3.5 w-3.5" /> Who&apos;s joined</SmallBtn>}
                <SmallBtn onClick={() => navigator.clipboard?.writeText(`${location.origin}/live/${c.id}`)}><Copy className="h-3.5 w-3.5" /> Copy link</SmallBtn>
                <SmallBtn onClick={() => setEdit({ ...blank(), ...c })}>Edit</SmallBtn>
              </div>
            </div>
          );
        })}
        {!list.length && <p className="card p-6 text-sm text-mute">{view === "upcoming" ? "No classes scheduled. Schedule one, or create all eight from a cohort's session dates." : "No past classes yet."}</p>}
      </div>
      {edit && <Editor c={edit} cohorts={cohorts} onClose={() => setEdit(null)} reload={reload} />}
      {att && <Attendance c={att} fellows={fellows} cname={cname(att.cohortId)} onClose={() => setAtt(null)} reload={reload} />}
      {gen && <FromCohort cohorts={cohorts} classes={classes} onClose={() => setGen(false)} reload={reload} />}
    </Panel>
  );
}

function Editor({ c: init, cohorts, onClose, reload }: { c: LiveClass; cohorts: Cohort[]; onClose: () => void; reload: () => void }) {
  const [c, setC] = useState<LiveClass>(init);
  const [mats, setMats] = useState(materialsText(init.materials));
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const set = <K extends keyof LiveClass>(k: K, v: LiveClass[K]) => setC((x) => ({ ...x, [k]: v }));

  async function save() {
    if (!c.title.trim()) return setMsg("Give the class a title.");
    if (isNaN(new Date(c.startsAt).getTime())) return setMsg("Choose a date and time.");
    setBusy(true);
    const { id, ...rest } = c;
    const data = { ...rest, title: c.title.trim(), durationMin: Math.max(15, Number(c.durationMin) || 60), materials: parseMaterials(mats), room: c.room || newRoom(c.title), updatedAt: serverTimestamp() };
    try {
      if (id) await updateDoc(doc(db(), "liveClasses", id), data);
      else await addDoc(collection(db(), "liveClasses"), { ...data, createdAt: serverTimestamp() });
      reload(); onClose();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Couldn't save."); setBusy(false); }
  }
  async function remove() {
    if (!c.id || !window.confirm("Delete this class? Its attendance list will be lost.")) return;
    await deleteDoc(doc(db(), "liveClasses", c.id)); reload(); onClose();
  }

  return (
    <Drawer open onClose={onClose} title={c.id ? "Edit class" : "Schedule a class"}>
      <div className="card space-y-4 p-5">
        <label className="block"><span className="label">Title</span><input value={c.title} onChange={(e) => set("title", e.target.value)} className="field" placeholder="e.g. Module 1 · Who am I?" /></label>
        <div className="grid gap-3 md:grid-cols-2">
          <label><span className="label">Who can join</span><select value={c.cohortId} onChange={(e) => set("cohortId", e.target.value)} className="field"><option value="all">All enrolled fellows</option>{cohorts.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
          <label><span className="label">Module (for attendance)</span><select value={c.module ?? 0} onChange={(e) => set("module", Number(e.target.value) || null)} className="field"><option value={0}>Not a module session</option>{discoverMe.modules.map((m) => <option key={m.n} value={m.n}>{m.n}. {m.t}</option>)}</select></label>
          <label><span className="label">Date & time (your local time)</span><input type="datetime-local" value={toLocalInput(c.startsAt)} onChange={(e) => set("startsAt", new Date(e.target.value).toISOString())} className="field" /></label>
          <label><span className="label">Length (minutes)</span><input type="number" min={15} step={5} value={c.durationMin} onChange={(e) => set("durationMin", Number(e.target.value))} className="field" /></label>
          <label className="md:col-span-2"><span className="label">Facilitator</span><input value={c.facilitator ?? ""} onChange={(e) => set("facilitator", e.target.value)} className="field" placeholder="e.g. Opeyemi Grace Adeoye" /></label>
        </div>
        <label className="block"><span className="label">What we&apos;ll cover (shown to fellows)</span><textarea rows={4} value={c.description ?? ""} onChange={(e) => set("description", e.target.value)} className="field" /></label>
        <label className="block"><span className="label">Materials: one per line, as Name | link</span><textarea rows={3} value={mats} onChange={(e) => setMats(e.target.value)} className="field font-mono text-xs" placeholder={"Workbook page 4 | https://…\nSlides | https://…"} /></label>
        {c.id && <>
          <label className="block"><span className="label">Recording link (after the class)</span><input value={c.recordingUrl ?? ""} onChange={(e) => set("recordingUrl", e.target.value)} className="field" placeholder="YouTube (unlisted), Google Drive…" /></label>
          <label className="block"><span className="label">Status</span><select value={c.status} onChange={(e) => set("status", e.target.value as LiveClass["status"])} className="field"><option value="scheduled">Scheduled</option><option value="live">Live now</option><option value="ended">Ended</option></select></label>
        </>}
        {msg && <p className="text-sm text-flame">{msg}</p>}
        <div className="flex flex-wrap justify-between gap-2">
          <SmallBtn tone="primary" onClick={save} disabled={busy}><CalendarPlus className="h-3.5 w-3.5" /> {c.id ? "Save changes" : "Schedule class"}</SmallBtn>
          {c.id && <SmallBtn tone="danger" onClick={remove}><Trash2 className="h-3.5 w-3.5" /> Delete</SmallBtn>}
        </div>
      </div>
    </Drawer>
  );
}

function Attendance({ c, fellows, cname, onClose, reload }: { c: LiveClass; fellows: Fellow[]; cname: string; onClose: () => void; reload: () => void }) {
  const [rows, setRows] = useState<ClassAttendance[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [minMin, setMinMin] = useState(Math.min(45, Math.round(c.durationMin / 2)));
  useEffect(() => {
    getDocs(collection(db(), "liveClasses", c.id, "attendance")).then((s) => setRows(s.docs.map((d) => d.data() as ClassAttendance).sort((a, b) => a.fullName.localeCompare(b.fullName))));
  }, [c.id]);
  const expected = fellows.filter((f) => (c.cohortId === "all" || f.cohortId === c.cohortId) && (f.stage === "active" || f.stage === "onboarding"));
  const joined = new Set((rows ?? []).map((r) => r.uid));
  const absent = expected.filter((f) => !joined.has(f.uid));

  async function sync() {
    if (!c.module || !rows) return;
    setBusy(true); setMsg("");
    const b = writeBatch(db());
    let p = 0, a = 0;
    for (const f of expected) {
      const r = rows.find((x) => x.uid === f.uid);
      const present = !!r && r.minutes >= minMin;
      if (f.attendance?.[`m${c.module}`] === "excused" && !present) continue;
      b.update(doc(db(), "fellows", f.uid), { [`attendance.m${c.module}`]: present ? "present" : "absent" });
      present ? p++ : a++;
    }
    b.update(doc(db(), "liveClasses", c.id), { attendanceSynced: true });
    await b.commit();
    setMsg(`Module ${c.module} attendance saved: ${p} present, ${a} absent. Excused fellows were left as excused.`);
    setBusy(false); reload();
  }

  return (
    <Drawer open onClose={onClose} title={`Attendance · ${c.title}`}>
      <p className="-mt-3 mb-5 text-sm text-mute">{cname} · {fmtWhen(c.startsAt)}</p>
      {!rows ? <p className="text-sm text-mute">Loading…</p> : (
        <div className="space-y-5">
          <div className="grid grid-cols-3 gap-3">
            {[["Joined", rows.length], ["Expected", expected.length], ["Didn't join", absent.length]].map(([l, n]) => <div key={l as string} className="card p-4"><p className="display text-3xl text-night">{n}</p><p className="text-xs text-mute">{l}</p></div>)}
          </div>
          <div className="card overflow-hidden">
            <div className="grid grid-cols-[1fr_5rem_4rem] gap-2 border-b border-line bg-cream px-4 py-2 text-xs font-semibold uppercase tracking-wider text-mute"><span>Fellow</span><span>Minutes</span><span>Joins</span></div>
            {rows.map((r) => <div key={r.uid} className="grid grid-cols-[1fr_5rem_4rem] gap-2 border-b border-line px-4 py-2.5 text-sm last:border-0"><span>{r.fullName}</span><span className={r.minutes >= minMin ? "font-semibold text-emerald-700" : "text-mute"}>{Math.round(r.minutes)}</span><span>{r.joins}</span></div>)}
            {!rows.length && <p className="p-4 text-sm text-mute">Nobody has joined yet.</p>}
          </div>
          {!!absent.length && <div><p className="label">Didn&apos;t join</p><p className="text-sm text-ink">{absent.map((f) => f.fullName).join(", ")}</p></div>}
          <div className="card space-y-3 p-5">
            {c.module ? <>
              <p className="font-semibold text-night">Mark Module {c.module} attendance</p>
              <label className="flex items-center gap-2 text-sm">Present if in the room for at least <input type="number" min={1} value={minMin} onChange={(e) => setMinMin(Number(e.target.value))} className="field w-20 py-1.5" /> minutes</label>
              <SmallBtn tone="primary" onClick={sync} disabled={busy || !expected.length}>{c.attendanceSynced ? "Update fellows' attendance" : "Save to fellows' attendance"}</SmallBtn>
            </> : <p className="text-sm text-mute">Set a module on this class to copy its attendance onto fellows&apos; records.</p>}
            <SmallBtn onClick={() => downloadCsv(`attendance-${c.room}`, (rows ?? []).map((r) => ({ name: r.fullName, minutes: Math.round(r.minutes), joins: r.joins, firstJoined: new Date(r.firstJoinedAt).toISOString() })))}><Download className="h-3.5 w-3.5" /> Download CSV</SmallBtn>
            {msg && <p className="text-sm text-emerald-700">{msg}</p>}
          </div>
          <Link href={`/live/${c.id}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-flame underline"><ExternalLink className="h-3.5 w-3.5" /> Open the room</Link>
        </div>
      )}
    </Drawer>
  );
}

function FromCohort({ cohorts, classes, onClose, reload }: { cohorts: Cohort[]; classes: LiveClass[]; onClose: () => void; reload: () => void }) {
  const [cid, setCid] = useState(cohorts[0]?.id ?? "");
  const [duration, setDuration] = useState(90);
  const [facilitator, setFacilitator] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const cohort = cohorts.find((c) => c.id === cid);
  const dated = (cohort?.sessions ?? []).filter((s) => s.date);
  const existing = new Set(classes.filter((c) => c.cohortId === cid && c.module).map((c) => c.module));

  async function create() {
    if (!cohort) return;
    setBusy(true);
    let n = 0;
    for (const s of dated) {
      if (existing.has(s.n)) continue;
      const m = discoverMe.modules.find((x) => x.n === s.n);
      const title = `Module ${s.n} · ${m?.t ?? "Session"}`;
      await addDoc(collection(db(), "liveClasses"), {
        title, description: m?.d ?? "", cohortId: cohort.id, module: s.n, startsAt: new Date(`${s.date}T${s.time || "16:00"}`).toISOString(),
        durationMin: duration, facilitator, room: newRoom(title), status: "scheduled", materials: [], recordingUrl: "", createdAt: serverTimestamp(),
      });
      n++;
    }
    setMsg(n ? `${n} classes scheduled.` : "Every dated session already has a class.");
    setBusy(false); reload();
  }

  return (
    <Drawer open onClose={onClose} title="Classes from a cohort schedule">
      <div className="card space-y-4 p-5">
        <p className="text-sm text-mute">Creates one live class for each module date set on the cohort (Admin → Cohorts). Modules that already have a class are skipped.</p>
        <label className="block"><span className="label">Cohort</span><select value={cid} onChange={(e) => setCid(e.target.value)} className="field">{cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <div className="grid gap-3 md:grid-cols-2">
          <label><span className="label">Length (minutes)</span><input type="number" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="field" /></label>
          <label><span className="label">Facilitator</span><input value={facilitator} onChange={(e) => setFacilitator(e.target.value)} className="field" /></label>
        </div>
        <p className="text-sm text-ink">{dated.length} of 8 sessions have dates · {dated.filter((s) => !existing.has(s.n)).length} will be created.</p>
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
        <SmallBtn tone="primary" onClick={create} disabled={busy || !cohort || !dated.length}><Wand2 className="h-3.5 w-3.5" /> Create classes</SmallBtn>
      </div>
    </Drawer>
  );
}
