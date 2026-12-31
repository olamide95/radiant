"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { signOut } from "firebase/auth";
import { collection, getDocs } from "firebase/firestore";
import { BookOpen, CalendarRange, ClipboardCheck, ClipboardList, Video, Image as ImageIcon, Inbox as InboxIcon, LayoutDashboard, LogOut, Megaphone, Settings as Cog, Users } from "lucide-react";
import AuthForm from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import Applications from "@/components/admin/Applications";
import Cohorts from "@/components/admin/Cohorts";
import Fellows from "@/components/admin/Fellows";
import Submissions from "@/components/admin/Submissions";
import Classes from "@/components/admin/Classes";
import Assignments from "@/components/admin/Assignments";
import Inbox from "@/components/admin/Inbox";
import { Announcements, Gallery, Settings } from "@/components/admin/Content";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth";
import { APP_STATUSES, type Application, type Assignment, type Cohort, type Fellow, type LiveClass, type Submission } from "@/lib/types";

const tabs = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "applications", label: "Applications", icon: ClipboardList },
  { id: "cohorts", label: "Cohorts", icon: CalendarRange },
  { id: "fellows", label: "Fellows & attendance", icon: Users },
  { id: "classes", label: "Live classes", icon: Video },
  { id: "assignments", label: "Assignments", icon: ClipboardCheck },
  { id: "submissions", label: "Submissions", icon: BookOpen },
  { id: "announcements", label: "Announcements", icon: Megaphone },
  { id: "inbox", label: "Inbox", icon: InboxIcon },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "settings", label: "Settings", icon: Cog },
] as const;
type Tab = (typeof tabs)[number]["id"];

export default function Admin() {
  const { user, isAdmin, loading } = useAuth();
  const [tab, setTab] = useState<Tab>("overview");
  const [apps, setApps] = useState<Application[]>([]);
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [fellows, setFellows] = useState<Fellow[]>([]);
  const [subs, setSubs] = useState<Submission[]>([]);
  const [classes, setClasses] = useState<LiveClass[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    const d = db();
    const [a, c, f, s, lc, as] = await Promise.all(["applications", "cohorts", "fellows", "submissions", "liveClasses", "assignments"].map((n) => getDocs(collection(d, n))));
    setClasses(lc.docs.map((x) => ({ ...x.data(), id: x.id }) as LiveClass));
    setAssignments(as.docs.map((x) => ({ ...x.data(), id: x.id }) as Assignment));
    setApps(a.docs.map((x) => x.data() as Application).sort((x, y) => String(y.createdAt && (y.createdAt as { seconds: number }).seconds).localeCompare(String(x.createdAt && (x.createdAt as { seconds: number }).seconds))));
    setCohorts(c.docs.map((x) => ({ id: x.id, ...x.data() }) as Cohort));
    setFellows(f.docs.map((x) => x.data() as Fellow));
    setSubs(s.docs.map((x) => ({ id: x.id, ...x.data() }) as Submission).sort((x, y) => (((y.createdAt as { seconds?: number })?.seconds ?? 0) - ((x.createdAt as { seconds?: number })?.seconds ?? 0))));
  }, [isAdmin]);
  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="min-h-screen" />;
  if (!user) return <AuthForm title="Staff login" sub="Radiant Youth International admin." />;
  if (!isAdmin) return (
    <div className="grid min-h-screen place-items-center px-6 pt-20 text-center">
      <div><p className="display text-3xl text-night">No admin access</p><p className="mt-2 text-mute">This account ({user.email}) isn&apos;t an admin. Ask an existing admin to add your UID:</p><code className="mt-3 inline-block rounded bg-white px-3 py-1 text-sm">{user.uid}</code>
        <div className="mt-6 flex justify-center gap-3"><Link href="/portal" className="rounded-full border border-line px-5 py-2 text-sm font-semibold">Fellow portal</Link><button onClick={() => signOut(auth())} className="rounded-full border border-line px-5 py-2 text-sm font-semibold">Log out</button></div></div>
    </div>
  );

  const pending = subs.filter((s) => s.status === "submitted").length;
  return (
    <div className="fixed inset-0 z-[55] flex bg-cream">
      <aside className="hidden w-64 shrink-0 flex-col bg-night p-5 text-white lg:flex">
        <Link href="/"><Logo light /></Link>
        <nav className="mt-10 flex-1 space-y-1">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${tab === t.id ? "bg-white/10 text-white" : "text-white/60 hover:text-white"}`}>
              <t.icon className="h-4 w-4" /> {t.label}
              {t.id === "submissions" && pending > 0 && <span className="ml-auto rounded-full bg-ember px-2 text-xs">{pending}</span>}
              {t.id === "applications" && apps.filter((a) => a.status === "submitted").length > 0 && <span className="ml-auto rounded-full bg-ember px-2 text-xs">{apps.filter((a) => a.status === "submitted").length}</span>}
            </button>
          ))}
        </nav>
        <button onClick={() => signOut(auth())} className="flex items-center gap-2 text-sm text-white/60 hover:text-white"><LogOut className="h-4 w-4" /> Log out</button>
      </aside>
      <div className="flex-1 overflow-y-auto">
        <div className="sticky top-0 z-10 flex gap-1 overflow-x-auto border-b border-line bg-cream/95 p-2 backdrop-blur lg:hidden">
          {tabs.map((t) => <button key={t.id} onClick={() => setTab(t.id)} className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold ${tab === t.id ? "bg-night text-white" : "text-mute"}`}>{t.label}</button>)}
        </div>
        <div className="p-5 md:p-10">
          {tab === "overview" && <Overview apps={apps} fellows={fellows} subs={subs} cohorts={cohorts} go={setTab} />}
          {tab === "applications" && <Applications apps={apps} cohorts={cohorts} reload={load} />}
          {tab === "cohorts" && <Cohorts cohorts={cohorts} fellows={fellows} reload={load} />}
          {tab === "fellows" && <Fellows fellows={fellows} cohorts={cohorts} reload={load} />}
          {tab === "classes" && <Classes classes={classes} cohorts={cohorts} fellows={fellows} reload={load} />}
          {tab === "assignments" && <Assignments items={assignments} cohorts={cohorts} classes={classes} fellows={fellows} subs={subs} reload={load} openSubs={() => setTab("submissions")} />}
          {tab === "submissions" && <Submissions subs={subs} cohorts={cohorts} reload={load} />}
          {tab === "announcements" && <Announcements cohorts={cohorts} />}
          {tab === "inbox" && <Inbox />}
          {tab === "gallery" && <Gallery />}
          {tab === "settings" && <Settings />}
        </div>
      </div>
    </div>
  );
}

function Overview({ apps, fellows, subs, cohorts, go }: { apps: Application[]; fellows: Fellow[]; subs: Submission[]; cohorts: Cohort[]; go: (t: Tab) => void }) {
  const stat = [
    { l: "Applications", n: apps.length, t: "applications" as Tab },
    { l: "Awaiting review", n: apps.filter((a) => a.status === "submitted" || a.status === "under_review").length, t: "applications" as Tab },
    { l: "Active fellows", n: fellows.filter((f) => f.stage === "active" || f.stage === "onboarding").length, t: "fellows" as Tab },
    { l: "Graduates", n: fellows.filter((f) => f.stage === "graduated").length, t: "fellows" as Tab },
    { l: "Work to review", n: subs.filter((s) => s.status === "submitted").length, t: "submissions" as Tab },
    { l: "Cohorts", n: cohorts.length, t: "cohorts" as Tab },
  ];
  const max = Math.max(1, ...APP_STATUSES.map((s) => apps.filter((a) => a.status === s.id).length));
  return (
    <div>
      <h1 className="display text-4xl text-night">Dashboard</h1>
      <p className="mt-1 text-mute">Discover Me fellowship, from application to graduation.</p>
      <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {stat.map((s) => (
          <button key={s.l} onClick={() => go(s.t)} className="card p-5 text-left hover:shadow-lg">
            <p className="display text-4xl text-night">{s.n}</p><p className="mt-1 text-xs text-mute">{s.l}</p>
          </button>
        ))}
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <div className="card p-6">
          <p className="font-semibold text-night">Application pipeline</p>
          <div className="mt-5 space-y-3">
            {APP_STATUSES.map((s) => {
              const n = apps.filter((a) => a.status === s.id).length;
              return (
                <div key={s.id} className="grid grid-cols-[9rem_1fr_2rem] items-center gap-3 text-sm">
                  <span className="text-mute">{s.label}</span>
                  <span className="h-2.5 overflow-hidden rounded-full bg-cream"><span className="radiant-bg block h-full rounded-full" style={{ width: `${(n / max) * 100}%` }} /></span>
                  <span className="text-right font-semibold">{n}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="card p-6">
          <p className="font-semibold text-night">Tracks & ages</p>
          <div className="mt-5 grid grid-cols-2 gap-4">
            {(["juniors", "seniors"] as const).map((t) => (
              <div key={t} className="rounded-2xl bg-cream p-5"><p className="display text-4xl">{apps.filter((a) => a.track === t).length}</p><p className="text-sm capitalize text-mute">{t} applicants</p></div>
            ))}
          </div>
          <p className="mt-5 text-sm text-mute">Under-18s missing parent consent: <strong className="text-flame">{apps.filter((a) => a.age < 18 && !a.parentConsent).length}</strong></p>
        </div>
      </div>
    </div>
  );
}
