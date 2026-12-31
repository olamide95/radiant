"use client";
import Link from "next/link";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { signOut } from "firebase/auth";
import { addDoc, collection, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { Award, Bell, BookOpen, CalendarDays, Check, CheckCircle2, Circle, ClipboardCheck, FileUp, Loader2, LogOut, PlayCircle, Radio, UserRound, Video } from "lucide-react";
import AuthForm from "@/components/AuthForm";
import { auth, db, storage } from "@/lib/firebase";
import { fmtDate, useAuth } from "@/lib/auth";
import { discoverMe } from "@/lib/content";
import { statusMeta, type Application, type Assignment, type Cohort, type Fellow, type LiveClass, type StudentProfile, type Submission } from "@/lib/types";
import { classWindow, countdown, fmtWhen } from "@/lib/live";

type Tab = "overview" | "classes" | "assignments" | "sessions" | "work" | "details" | "news";

export default function Portal() {
  const { user, isAdmin, loading } = useAuth();
  const [app, setApp] = useState<Application | null>(null);
  const [fellow, setFellow] = useState<Fellow | null>(null);
  const [cohort, setCohort] = useState<Cohort | null>(null);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [news, setNews] = useState<{ id: string; title: string; body: string; createdAt?: unknown }[]>([]);
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [ready, setReady] = useState(false);
  const [tab, setTab] = useState<Tab>("overview");

  const load = useCallback(async () => {
    if (!user) return;
    const d = db();
    const a = await getDoc(doc(d, "applications", user.uid));
    setApp(a.exists() ? (a.data() as Application) : null);
    const fl = await getDoc(doc(d, "fellows", user.uid)).catch(() => null);
    const fv = fl?.exists() ? (fl.data() as Fellow) : null;
    setFellow(fv);
    if (fv?.cohortId) {
      const c = await getDoc(doc(d, "cohorts", fv.cohortId)).catch(() => null);
      setCohort(c?.exists() ? ({ id: c.id, ...c.data() } as Cohort) : null);
    }
    if (fv) {
      const mine = async (name: string) => {
        const snaps = await Promise.all([...new Set([fv.cohortId, "all"].filter(Boolean))].map((c) => getDocs(query(collection(d, name), where("cohortId", "==", c))).catch(() => null)));
        return snaps.flatMap((sn) => (sn ? sn.docs.map((x) => ({ ...x.data(), id: x.id })) : []));
      };
      const [lc, as] = await Promise.all([mine("liveClasses"), mine("assignments")]);
      setClasses((lc as LiveClass[]).sort((a, b) => a.startsAt.localeCompare(b.startsAt)));
      setAssignments(as as Assignment[]);
    }
    const s = await getDocs(query(collection(d, "submissions"), where("uid", "==", user.uid))).catch(() => null);
    setSubs(s ? s.docs.map((x) => ({ id: x.id, ...(x.data() as Submission) })) : []);
    const n = await getDocs(query(collection(d, "announcements"), orderBy("createdAt", "desc"))).catch(() => null);
    setNews(n ? n.docs.map((x) => ({ id: x.id, ...(x.data() as { title: string; body: string; createdAt?: unknown; audience?: string }) }))
      .filter((x) => !("audience" in x) || !x.audience || x.audience === "all" || x.audience === fv?.cohortId) : []);
    setReady(true);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="grid min-h-screen place-items-center"><Loader2 className="h-8 w-8 animate-spin text-flame" /></div>;
  if (!user) return <AuthForm title="Fellow portal" sub="Log in with the email and password you used when you applied." />;

  const first = (app?.fullName ?? user.displayName ?? "there").split(" ")[0];
  const tabs: { id: Tab; label: string; icon: typeof Circle; show: boolean }[] = [
    { id: "overview", label: "Overview", icon: Circle, show: true },
    { id: "classes", label: "Live classes", icon: Video, show: !!fellow },
    { id: "assignments", label: "Assignments", icon: ClipboardCheck, show: !!fellow },
    { id: "sessions", label: "Modules", icon: CalendarDays, show: !!fellow },
    { id: "work", label: "My work", icon: BookOpen, show: !!fellow },
    { id: "details", label: "My details", icon: UserRound, show: !!app },
    { id: "news", label: "Announcements", icon: Bell, show: !!fellow },
  ];

  return (
    <div className="min-h-screen bg-cream pb-24 pt-24">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-4 py-8">
          <div>
            <p className="eyebrow text-flame">Discover Me · fellow portal</p>
            <h1 className="display mt-2 text-4xl text-night md:text-5xl">Hello, {first}</h1>
          </div>
          <div className="flex gap-2">
            {isAdmin && <Link href="/admin" className="rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold">Admin</Link>}
            <button onClick={() => signOut(auth())} className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 text-sm font-semibold"><LogOut className="h-4 w-4" /> Log out</button>
          </div>
        </div>

        {!ready ? <Loader2 className="h-6 w-6 animate-spin text-flame" /> : !app ? (
          <div className="card p-10 text-center">
            <h2 className="display text-3xl text-night">No application yet</h2>
            <p className="mt-2 text-mute">This account hasn&apos;t applied for Discover Me yet.</p>
            <Link href="/apply" className="radiant-bg mt-6 inline-block rounded-full px-6 py-3 font-semibold text-white">Apply now</Link>
          </div>
        ) : (
          <>
            <div className="mb-8 flex gap-1 overflow-x-auto rounded-full border border-line bg-white p-1">
              {tabs.filter((t) => t.show).map((t) => (
                <button key={t.id} onClick={() => setTab(t.id)} className={`flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${tab === t.id ? "bg-night text-white" : "text-mute hover:text-night"}`}>
                  <t.icon className="h-4 w-4" /> {t.label}
                </button>
              ))}
            </div>
            {tab === "overview" && <Overview app={app} fellow={fellow} cohort={cohort} subs={subs} go={setTab} next={classes.find((c) => classWindow(c).state !== "ended")} due={assignments.filter((a) => !subs.some((s) => s.assignmentId === a.id)).length} />}
            {tab === "classes" && fellow && <Classes classes={classes} />}
            {tab === "assignments" && fellow && <Assignments fellow={fellow} items={assignments} subs={subs} reload={load} />}
            {tab === "sessions" && fellow && <Sessions fellow={fellow} cohort={cohort} />}
            {tab === "work" && fellow && <Work fellow={fellow} subs={subs} reload={load} />}
            {tab === "details" && <Details uid={user.uid} />}
            {tab === "news" && <News items={news} />}
          </>
        )}
      </div>
    </div>
  );
}

function Overview({ app, fellow, cohort, subs, go, next, due }: { app: Application; fellow: Fellow | null; cohort: Cohort | null; subs: Submission[]; go: (t: Tab) => void; next?: LiveClass; due: number }) {
  const flow = ["submitted", "under_review", "accepted", "enrolled", "graduated"];
  const current = fellow?.stage === "graduated" ? "graduated" : fellow ? "enrolled" : app.status;
  const idx = Math.max(0, flow.indexOf(current === "interview" ? "under_review" : current));
  const stopped = ["declined", "withdrawn", "waitlisted"].includes(app.status) && !fellow;
  const attended = fellow ? Object.values(fellow.attendance ?? {}).filter((v) => v === "present").length : 0;
  const meta = statusMeta(app.status);

  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="card p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="display text-2xl text-night">Your journey</p>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${fellow?.stage === "graduated" ? "bg-emerald-100 text-emerald-800" : meta.tone}`}>{fellow?.stage === "graduated" ? "Graduated" : meta.label}</span>
        </div>
        {stopped ? (
          <p className="mt-6 rounded-2xl bg-blush/60 p-5 text-ink">
            {app.status === "waitlisted" ? "You're on our waitlist. We'll contact you if a place opens or when the next cohort starts." : app.status === "withdrawn" ? "This application was withdrawn." : "Thank you for applying. We couldn't offer you a place in this cohort, but you're welcome at SHINE and our other programmes, and to apply again next intake."}
          </p>
        ) : (
          <ol className="mt-8 grid grid-cols-5 gap-2">
            {["Applied", "In review", "Accepted", "Fellow", "Graduate"].map((s, n) => (
              <li key={s} className="text-center">
                <span className={`mx-auto grid h-10 w-10 place-items-center rounded-full ${n <= idx ? "radiant-bg text-white" : "border-2 border-line text-mute"}`}>{n < idx ? <Check className="h-5 w-5" /> : n + 1}</span>
                <span className={`mt-2 block text-xs font-semibold ${n <= idx ? "text-night" : "text-mute"}`}>{s}</span>
              </li>
            ))}
          </ol>
        )}
        {app.reviewNote && <div className="mt-6 rounded-2xl border border-line p-5"><p className="text-xs font-semibold uppercase tracking-wider text-mute">Message from the team</p><p className="mt-2 text-ink">{app.reviewNote}</p></div>}
        <dl className="mt-6 grid grid-cols-2 gap-y-2 text-sm text-mute md:grid-cols-4">
          <dt>Edition</dt><dd className="text-ink md:col-span-3">{app.edition}</dd>
          <dt>Track</dt><dd className="capitalize text-ink md:col-span-3">{app.track}</dd>
          {cohort && <><dt>Cohort</dt><dd className="text-ink md:col-span-3">{cohort.name}</dd></>}
          {fellow?.mentorName && <><dt>Mentor / group</dt><dd className="text-ink md:col-span-3">{fellow.mentorName}{fellow.mentorGroup ? ` · ${fellow.mentorGroup}` : ""}</dd></>}
        </dl>
      </div>

      {fellow ? (
        <div className="space-y-5">
          {next && <NextClass c={next} />}
          {due > 0 && (
            <button onClick={() => go("assignments")} className="card flex w-full items-center gap-4 p-5 text-left hover:shadow-lg">
              <span className="radiant-bg grid h-11 w-11 shrink-0 place-items-center rounded-full text-white"><ClipboardCheck className="h-5 w-5" /></span>
              <span><span className="block font-semibold text-night">{due} assignment{due > 1 ? "s" : ""} to do</span><span className="text-sm text-mute">Open your assignments</span></span>
            </button>
          )}
          <div className="grain relative overflow-hidden rounded-[1.25rem] bg-night p-7 text-white">
            <p className="text-sm text-white/60">Modules attended</p>
            <p className="display mt-1 text-6xl">{attended}<span className="text-2xl text-white/40"> / 8</span></p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="radiant-bg h-full" style={{ width: `${(attended / 8) * 100}%` }} /></div>
            <p className="mt-3 text-sm text-white/60">{attended >= 6 ? "You've met the attendance requirement 🎉" : `${6 - attended} more to reach the 6 needed to graduate.`}</p>
          </div>
          <div className="card p-6">
            <p className="font-semibold text-night">Graduation checklist</p>
            <ul className="mt-3 space-y-2 text-sm">
              <Li ok={attended >= 6}>Attend at least 6 of 8 modules</Li>
              <Li ok={fellow.workbookComplete}>Complete the workbook</Li>
              <Li ok={subs.some((s) => s.kind === "showcase")}>Submit your showcase piece</Li>
              <Li ok={fellow.stage === "graduated"}>Graduate & receive certificate</Li>
            </ul>
            {fellow.stage === "graduated" && fellow.certificateNo ? (
              <Link href="/portal/certificate" className="radiant-bg mt-5 flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold text-white"><Award className="h-4 w-4" /> View my certificate</Link>
            ) : (
              <button onClick={() => go("work")} className="mt-5 w-full rounded-full border border-line py-3 text-sm font-semibold">Submit work</button>
            )}
          </div>
        </div>
      ) : (
        <div className="card p-6">
          <p className="font-semibold text-night">What happens next?</p>
          <p className="mt-2 text-sm text-mute">Our team reviews every application and may call you{app.age < 18 ? " and your parent/guardian" : ""}. If you&apos;re accepted, you&apos;ll be placed in a cohort, and this portal will show your session dates, attendance and assignments.</p>
          <p className="mt-4 text-sm text-mute">Meanwhile, keep your details up to date in <button onClick={() => go("details")} className="font-semibold text-flame underline">My details</button>.</p>
        </div>
      )}
    </div>
  );
}

function NextClass({ c }: { c: LiveClass }) {
  const w = classWindow(c);
  return (
    <div className="radiant-bg relative overflow-hidden rounded-[1.25rem] p-6 text-white">
      <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white/80">{w.state === "live" ? <><Radio className="h-3.5 w-3.5" /> Live now</> : "Next live class"}</p>
      <p className="display mt-2 text-2xl">{c.title}</p>
      <p className="mt-1 text-sm text-white/85">{fmtWhen(c.startsAt)}{w.canJoin ? "" : ` · ${countdown(w.start - Date.now())}`}</p>
      <Link href={`/live/${c.id}`} className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-night"><Video className="h-4 w-4" /> {w.canJoin ? "Join class" : "Open class page"}</Link>
    </div>
  );
}

function Classes({ classes }: { classes: LiveClass[] }) {
  const now = Date.now();
  const upcoming = classes.filter((c) => classWindow(c, now).state !== "ended");
  const past = classes.filter((c) => classWindow(c, now).state === "ended").reverse();
  if (!classes.length) return <p className="card p-6 text-sm text-mute">No live classes scheduled yet. When your facilitators schedule one, it appears here with a Join button.</p>;
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <p className="display text-2xl text-night">Upcoming</p>
        {!upcoming.length && <p className="card p-6 text-sm text-mute">Nothing coming up right now.</p>}
        {upcoming.map((c) => {
          const w = classWindow(c, now);
          return (
            <div key={c.id} className="card grid gap-4 p-5 md:grid-cols-[1fr_auto] md:items-center">
              <div>
                <div className="flex flex-wrap gap-2">
                  {w.state === "live" && <span className="flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-semibold text-rose-700"><Radio className="h-3 w-3" /> Live now</span>}
                  {c.module ? <span className="rounded-full bg-blush px-2.5 py-0.5 text-xs font-semibold text-flame">Module {c.module}</span> : null}
                </div>
                <p className="display mt-2 text-xl text-night">{c.title}</p>
                <p className="text-sm text-mute">{fmtWhen(c.startsAt)} · {c.durationMin} min{c.facilitator ? ` · ${c.facilitator}` : ""}</p>
                {c.description && <p className="mt-2 line-clamp-2 text-sm text-ink">{c.description}</p>}
              </div>
              <Link href={`/live/${c.id}`} className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold ${w.canJoin ? "radiant-bg text-white" : "border border-line bg-white text-ink"}`}><Video className="h-4 w-4" /> {w.canJoin ? "Join class" : countdown(w.start - now)}</Link>
            </div>
          );
        })}
      </div>
      {!!past.length && (
        <div className="space-y-3">
          <p className="display text-2xl text-night">Past classes</p>
          {past.map((c) => (
            <div key={c.id} className="card flex flex-wrap items-center justify-between gap-3 p-5">
              <div><p className="font-semibold text-night">{c.title}</p><p className="text-sm text-mute">{fmtWhen(c.startsAt)}</p></div>
              <div className="flex flex-wrap gap-2">
                {c.materials?.map((m) => <a key={m.url} href={m.url} target="_blank" rel="noreferrer" className="rounded-full border border-line px-4 py-2 text-xs font-semibold">{m.name}</a>)}
                {c.recordingUrl ? <a href={c.recordingUrl} target="_blank" rel="noreferrer" className="radiant-bg inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white"><PlayCircle className="h-3.5 w-3.5" /> Recording</a> : <span className="text-xs text-mute">No recording</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Assignments({ fellow, items, subs, reload }: { fellow: Fellow; items: Assignment[]; subs: Submission[]; reload: () => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const today = new Date().toISOString().slice(0, 10);
  const latest = (a: Assignment) => subs.filter((s) => s.assignmentId === a.id).sort((x, y) => (((y.createdAt as { seconds?: number })?.seconds ?? 0) - ((x.createdAt as { seconds?: number })?.seconds ?? 0)))[0];
  const sorted = [...items].sort((a, b) => {
    const da = latest(a) ? 1 : 0, dbb = latest(b) ? 1 : 0;
    return da - dbb || (a.dueDate ?? "9").localeCompare(b.dueDate ?? "9");
  });
  if (!items.length) return <p className="card p-6 text-sm text-mute">No assignments yet. Work your facilitators set will appear here.</p>;
  return (
    <div className="space-y-3">
      {sorted.map((a) => {
        const s = latest(a);
        const overdue = !s && a.dueDate && a.dueDate < today;
        const badge = s ? (s.status === "reviewed" ? ["Reviewed", "bg-emerald-100 text-emerald-800"] : s.status === "needs_revision" ? ["Needs revision", "bg-amber-100 text-amber-800"] : ["Submitted", "bg-slate-100 text-slate-700"]) : overdue ? ["Overdue", "bg-rose-100 text-rose-700"] : ["To do", "bg-blush text-flame"];
        const isOpen = open === a.id;
        return (
          <div key={a.id} className="card overflow-hidden">
            <button onClick={() => setOpen(isOpen ? null : a.id)} className="flex w-full flex-wrap items-center justify-between gap-3 p-5 text-left">
              <div>
                <p className="font-semibold text-night">{a.title}</p>
                <p className="text-sm text-mute">{a.module ? `Module ${a.module} · ` : ""}{a.dueDate ? `Due ${fmtDate(a.dueDate)}` : "No due date"}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${badge[1]}`}>{badge[0]}</span>
            </button>
            {isOpen && (
              <div className="border-t border-line p-5">
                <p className="whitespace-pre-line text-sm text-ink">{a.instructions}</p>
                {a.attachmentUrl && <a href={a.attachmentUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-flame underline"><FileUp className="h-4 w-4" /> {a.attachmentName ?? "Worksheet"}</a>}
                {s ? <div className="mt-5"><SubCard s={s} onResubmit={async (x, t) => { if (!x.id) return; await updateDoc(doc(db(), "submissions", x.id), { text: t, status: "submitted", updatedAt: serverTimestamp() }); reload(); }} /></div>
                  : <AnswerForm fellow={fellow} a={a} done={() => { setOpen(null); reload(); }} />}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function AnswerForm({ fellow, a, done }: { fellow: Fellow; a: Assignment; done: () => void }) {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() && !file) return setMsg("Write your answer or attach a file.");
    if (file && file.size > 10 * 1024 * 1024) return setMsg("Files must be under 10 MB.");
    setBusy(true); setMsg("");
    try {
      let fileUrl: string | null = null;
      if (file) {
        const r = ref(storage(), `submissions/${fellow.uid}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`);
        await uploadBytes(r, file);
        fileUrl = await getDownloadURL(r);
      }
      const s: Submission = { uid: fellow.uid, fullName: fellow.fullName, cohortId: fellow.cohortId, module: a.module ?? 0, kind: "assignment", assignmentId: a.id, assignmentTitle: a.title, text: text.trim(), fileUrl, fileName: file?.name ?? null, status: "submitted", createdAt: serverTimestamp() };
      await addDoc(collection(db(), "submissions"), s);
      done();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Couldn't submit."); setBusy(false); }
  }
  return (
    <form onSubmit={submit} className="mt-5 space-y-3">
      <textarea rows={6} value={text} onChange={(e) => setText(e.target.value)} className="field" placeholder="Write your answer here…" />
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line p-4 text-sm text-mute hover:border-ember">
        <FileUp className="h-5 w-5 text-ember" /> {file ? file.name : "Attach a photo of your work, PDF or document (optional, max 10 MB)"}
        <input type="file" accept="image/*,.pdf,.doc,.docx,.ppt,.pptx" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
      </label>
      {msg && <p className="text-sm text-flame">{msg}</p>}
      <button disabled={busy} className="radiant-bg flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Hand in</button>
    </form>
  );
}

function Li({ ok, children }: { ok: boolean; children: React.ReactNode }) {
  return <li className="flex items-center gap-2.5">{ok ? <CheckCircle2 className="h-5 w-5 text-emerald-600" /> : <Circle className="h-5 w-5 text-line" />}<span className={ok ? "text-ink" : "text-mute"}>{children}</span></li>;
}

function Sessions({ fellow, cohort }: { fellow: Fellow; cohort: Cohort | null }) {
  return (
    <div className="card overflow-hidden">
      {cohort?.meetingLink && (
        <a href={cohort.meetingLink} target="_blank" rel="noreferrer" className="flex items-center justify-between bg-night px-6 py-4 text-white">
          <span className="flex items-center gap-3"><Video className="h-5 w-5 text-sun" /> Join the live session</span><span className="text-sm text-white/60">Opens your meeting link</span>
        </a>
      )}
      {discoverMe.modules.map((m) => {
        const s = cohort?.sessions?.find((x) => x.n === m.n);
        const a = fellow.attendance?.[`m${m.n}`];
        return (
          <div key={m.n} className="grid gap-2 border-b border-line p-5 last:border-0 md:grid-cols-[4rem_1fr_12rem_8rem] md:items-center">
            <span className="display text-2xl text-flame">{m.n}</span>
            <div><p className="font-semibold text-night">{m.t}</p><p className="text-sm text-mute">{m.d}</p></div>
            <span className="text-sm text-mute">{s ? `${fmtDate(s.date)} · ${s.time}` : "Date to be announced"}</span>
            <span className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${a === "present" ? "bg-emerald-100 text-emerald-800" : a === "absent" ? "bg-rose-100 text-rose-700" : a === "excused" ? "bg-amber-100 text-amber-800" : "bg-cream text-mute"}`}>{a ? a[0].toUpperCase() + a.slice(1) : "Upcoming"}</span>
          </div>
        );
      })}
    </div>
  );
}

const kinds: { id: Submission["kind"]; label: string }[] = [
  { id: "reflection", label: "Module reflection" }, { id: "workbook", label: "Workbook page / activity" },
  { id: "i-am", label: "My “I am” statement" }, { id: "commitment", label: "My commitment" }, { id: "showcase", label: "Graduation showcase" },
];

function Work({ fellow, subs, reload }: { fellow: Fellow; subs: Submission[]; reload: () => void }) {
  const [module, setModule] = useState(1);
  const [kind, setKind] = useState<Submission["kind"]>("reflection");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!text.trim() && !file) return setMsg("Write something or attach a file.");
    if (file && file.size > 10 * 1024 * 1024) return setMsg("Files must be under 10 MB.");
    setBusy(true); setMsg("");
    try {
      let fileUrl: string | null = null;
      if (file) {
        const r = ref(storage(), `submissions/${fellow.uid}/${Date.now()}-${file.name.replace(/[^\w.\-]/g, "_")}`);
        await uploadBytes(r, file);
        fileUrl = await getDownloadURL(r);
      }
      const s: Submission = { uid: fellow.uid, fullName: fellow.fullName, cohortId: fellow.cohortId, module, kind, text: text.trim(), fileUrl, fileName: file?.name ?? null, status: "submitted", createdAt: serverTimestamp() };
      await addDoc(collection(db(), "submissions"), s);
      setText(""); setFile(null); setMsg("Submitted! Your facilitator will review it.");
      reload();
    } catch (e) { setMsg(e instanceof Error ? e.message : "Upload failed."); }
    setBusy(false);
  }

  async function resubmit(s: Submission, newText: string) {
    if (!s.id) return;
    await updateDoc(doc(db(), "submissions", s.id), { text: newText, status: "submitted", updatedAt: serverTimestamp() });
    reload();
  }

  const sorted = [...subs].sort((a, b) => a.module - b.module);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
      <form onSubmit={submit} className="card h-fit space-y-4 p-6 md:p-8">
        <p className="display text-2xl text-night">Submit work</p>
        <div className="grid grid-cols-2 gap-3">
          <label><span className="label">Module</span><select value={module} onChange={(e) => setModule(Number(e.target.value))} className="field">{discoverMe.modules.map((m) => <option key={m.n} value={m.n}>{m.n}. {m.t}</option>)}</select></label>
          <label><span className="label">Type</span><select value={kind} onChange={(e) => setKind(e.target.value as Submission["kind"])} className="field">{kinds.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</select></label>
        </div>
        <label className="block"><span className="label">Your response</span><textarea rows={7} value={text} onChange={(e) => setText(e.target.value)} className="field" placeholder="Write your reflection, statement or answers here…" /></label>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-line p-4 text-sm text-mute hover:border-ember">
          <FileUp className="h-5 w-5 text-ember" /> {file ? file.name : "Attach a photo of your workbook page, PDF or document (optional, max 10 MB)"}
          <input type="file" accept="image/*,.pdf,.doc,.docx" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
        {msg && <p className="text-sm text-flame">{msg}</p>}
        <button disabled={busy} className="radiant-bg flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Submit</button>
      </form>

      <div className="space-y-3">
        <p className="display text-2xl text-night">My submissions</p>
        {!sorted.length && <p className="card p-6 text-sm text-mute">Nothing yet. Your submissions and feedback will appear here.</p>}
        {sorted.map((s) => <SubCard key={s.id} s={s} onResubmit={resubmit} />)}
      </div>
    </div>
  );
}

function SubCard({ s, onResubmit }: { s: Submission; onResubmit: (s: Submission, t: string) => void }) {
  const [edit, setEdit] = useState(false);
  const [t, setT] = useState(s.text);
  const tone = s.status === "reviewed" ? "bg-emerald-100 text-emerald-800" : s.status === "needs_revision" ? "bg-amber-100 text-amber-800" : "bg-slate-100 text-slate-700";
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-semibold text-night">{s.assignmentTitle ? s.assignmentTitle : <>Module {s.module} · {kinds.find((k) => k.id === s.kind)?.label}</>}</p>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${tone}`}>{s.status === "needs_revision" ? "Needs revision" : s.status[0].toUpperCase() + s.status.slice(1)}</span>
      </div>
      <p className="mt-1 text-xs text-mute">{fmtDate(s.createdAt)}</p>
      {edit ? <textarea value={t} onChange={(e) => setT(e.target.value)} rows={5} className="field mt-3" /> : s.text && <p className="mt-3 whitespace-pre-line text-sm text-ink">{s.text}</p>}
      {s.fileUrl && <a href={s.fileUrl} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm font-semibold text-flame underline">{s.fileName ?? "Attachment"}</a>}
      {s.feedback && <div className="mt-4 rounded-xl bg-blush/60 p-4 text-sm"><p className="text-xs font-semibold uppercase tracking-wider text-mute">Feedback</p><p className="mt-1 text-ink">{s.feedback}</p></div>}
      {s.status === "needs_revision" && (edit
        ? <button onClick={() => { onResubmit(s, t); setEdit(false); }} className="radiant-bg mt-3 rounded-full px-5 py-2 text-sm font-semibold text-white">Resubmit</button>
        : <button onClick={() => setEdit(true)} className="mt-3 rounded-full border border-line px-5 py-2 text-sm font-semibold">Revise</button>)}
    </div>
  );
}

function Details({ uid }: { uid: string }) {
  const [p, setP] = useState<StudentProfile>({ uid });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  useEffect(() => { getDoc(doc(db(), "students", uid)).then((s) => s.exists() && setP(s.data() as StudentProfile)); }, [uid]);
  const set = (k: keyof StudentProfile, v: string) => setP((x) => ({ ...x, [k]: v }));

  async function save(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    try {
      let photoUrl = p.photoUrl ?? null;
      if (photo) {
        if (photo.size > 5 * 1024 * 1024) throw new Error("Photo must be under 5 MB.");
        const r = ref(storage(), `profiles/${uid}/photo-${Date.now()}`);
        await uploadBytes(r, photo); photoUrl = await getDownloadURL(r);
      }
      await setDoc(doc(db(), "students", uid), { ...p, uid, photoUrl, updatedAt: serverTimestamp() }, { merge: true });
      setP((x) => ({ ...x, photoUrl })); setPhoto(null); setMsg("Saved.");
    } catch (e) { setMsg(e instanceof Error ? e.message : "Couldn't save."); }
    setBusy(false);
  }

  const F = ({ k, label, type = "text" }: { k: keyof StudentProfile; label: string; type?: string }) => (
    <label><span className="label">{label}</span><input type={type} value={(p[k] as string) ?? ""} onChange={(e) => set(k, e.target.value)} className="field" /></label>
  );

  return (
    <form onSubmit={save} className="card p-6 md:p-8">
      <div className="flex flex-wrap items-center gap-5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {p.photoUrl ? <img src={p.photoUrl} alt="" className="h-20 w-20 rounded-full object-cover" /> : <span className="radiant-bg grid h-20 w-20 place-items-center rounded-full text-2xl font-bold text-white"><UserRound /></span>}
        <label className="cursor-pointer rounded-full border border-line px-4 py-2 text-sm font-semibold">{photo ? photo.name : "Upload profile photo"}<input type="file" accept="image/*" className="hidden" onChange={(e) => setPhoto(e.target.files?.[0] ?? null)} /></label>
      </div>
      <p className="mt-6 text-sm text-mute">These details help us look after you during the fellowship. Only the Radiant Youth team can see them.</p>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {F({ k: "preferredName", label: "Preferred name" })}
        {F({ k: "dob", label: "Date of birth", type: "date" })}
        {F({ k: "school", label: "School" })}
        {F({ k: "classLevel", label: "Class" })}
        {F({ k: "address", label: "Home address (for certificates / workbooks)" })}
        {F({ k: "deviceAccess", label: "Device you'll join with (phone, laptop…)" })}
        {F({ k: "emergencyName", label: "Emergency contact name" })}
        {F({ k: "emergencyPhone", label: "Emergency contact phone", type: "tel" })}
        <label className="md:col-span-2"><span className="label">Interests, talents & hobbies</span><textarea rows={3} value={p.interests ?? ""} onChange={(e) => set("interests", e.target.value)} className="field" /></label>
        <label className="md:col-span-2"><span className="label">Anything we should know to support you? (optional)</span><textarea rows={3} value={p.medicalNotes ?? ""} onChange={(e) => set("medicalNotes", e.target.value)} className="field" placeholder="e.g. learning needs, accessibility, best times to reach you" /></label>
      </div>
      {msg && <p className="mt-4 text-sm text-flame">{msg}</p>}
      <button disabled={busy} className="radiant-bg mt-6 flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Save details</button>
    </form>
  );
}

function News({ items }: { items: { id: string; title: string; body: string; createdAt?: unknown }[] }) {
  if (!items.length) return <p className="card p-6 text-sm text-mute">No announcements yet.</p>;
  return (
    <div className="space-y-3">
      {items.map((n) => (
        <div key={n.id} className="card p-6">
          <p className="text-xs text-mute">{fmtDate(n.createdAt)}</p>
          <p className="display mt-1 text-xl text-night">{n.title}</p>
          <p className="mt-2 whitespace-pre-line text-sm text-ink">{n.body}</p>
        </div>
      ))}
    </div>
  );
}
