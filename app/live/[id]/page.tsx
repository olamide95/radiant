"use client";
import Link from "next/link";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { ArrowLeft, CalendarClock, Camera, CheckCircle2, Headphones, Loader2, LogOut, Mic, PhoneOff, PlayCircle, Radio, ShieldCheck, Users, Video, Wifi } from "lucide-react";
import AuthForm from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { auth, db } from "@/lib/firebase";
import { useAuth } from "@/lib/auth";
import { classWindow, countdown, fmtWhen, JITSI_DOMAIN, loadJitsi, roomName, type JitsiApi } from "@/lib/live";
import type { ClassAttendance, Fellow, LiveClass } from "@/lib/types";

type Phase = "lobby" | "connecting" | "in" | "left";

const STUDENT_TOOLBAR = ["microphone", "camera", "chat", "raisehand", "reactions", "tileview", "participants-pane", "select-background", "toggle-camera", "fullscreen", "settings", "hangup"];

export default function LiveRoom({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { user, isAdmin, loading } = useAuth();
  const [cls, setCls] = useState<LiveClass | null>(null);
  const [fellow, setFellow] = useState<Fellow | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "denied" | "missing">("loading");
  const [phase, setPhase] = useState<Phase>("lobby");
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [people, setPeople] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const api = useRef<JitsiApi | null>(null);
  const beat = useRef<ReturnType<typeof setInterval> | null>(null);
  const lastMark = useRef(0);

  const load = useCallback(async () => {
    if (!user) return;
    try {
      const s = await getDoc(doc(db(), "liveClasses", id));
      if (!s.exists()) return setState("missing");
      setCls({ ...(s.data() as LiveClass), id: s.id });
      const f = await getDoc(doc(db(), "fellows", user.uid)).catch(() => null);
      setFellow(f?.exists() ? (f.data() as Fellow) : null);
      setState("ok");
    } catch {
      setState("denied");
    }
  }, [id, user]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 20_000); return () => clearInterval(t); }, []);

  // ---- attendance (fellows only) ----
  const attRef = () => doc(db(), "liveClasses", id, "attendance", user!.uid);
  const flushMinutes = useCallback(async (leaving: boolean) => {
    if (!user || isAdmin || !lastMark.current) return;
    const t = Date.now();
    const add = Math.max(0, (t - lastMark.current) / 60_000);
    lastMark.current = leaving ? 0 : t;
    try {
      const s = await getDoc(attRef());
      const prev = s.exists() ? (s.data() as ClassAttendance) : null;
      await setDoc(attRef(), {
        uid: user.uid, fullName: fellow?.fullName ?? user.displayName ?? user.email ?? "Fellow",
        firstJoinedAt: prev?.firstJoinedAt ?? t, lastJoinAt: t, leftAt: leaving ? t : null,
        minutes: Math.round(((prev?.minutes ?? 0) + add) * 10) / 10, joins: prev?.joins ?? 1,
      });
    } catch { /* attendance is best-effort */ }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAdmin, fellow, id]);

  const markJoined = useCallback(async () => {
    if (!user || isAdmin) return;
    const t = Date.now();
    lastMark.current = t;
    try {
      const s = await getDoc(attRef());
      const prev = s.exists() ? (s.data() as ClassAttendance) : null;
      await setDoc(attRef(), {
        uid: user.uid, fullName: fellow?.fullName ?? user.displayName ?? user.email ?? "Fellow",
        firstJoinedAt: prev?.firstJoinedAt ?? t, lastJoinAt: t, leftAt: null,
        minutes: prev?.minutes ?? 0, joins: (prev?.joins ?? 0) + 1,
      });
    } catch { /* ignore */ }
    beat.current = setInterval(() => flushMinutes(false), 120_000);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, isAdmin, fellow, id, flushMinutes]);

  const teardown = useCallback(async (to: Phase) => {
    if (beat.current) clearInterval(beat.current);
    beat.current = null;
    await flushMinutes(true);
    api.current?.dispose();
    api.current = null;
    setPhase(to);
  }, [flushMinutes]);

  useEffect(() => {
    const onUnload = () => { if (lastMark.current) flushMinutes(true); };
    window.addEventListener("pagehide", onUnload);
    return () => { window.removeEventListener("pagehide", onUnload); api.current?.dispose(); if (beat.current) clearInterval(beat.current); };
  }, [flushMinutes]);

  async function join(start = false) {
    if (!cls || !user) return;
    setError(""); setPhase("connecting");
    try {
      if (start && isAdmin && cls.status !== "live") {
        await updateDoc(doc(db(), "liveClasses", cls.id), { status: "live", startedAt: serverTimestamp() });
        setCls({ ...cls, status: "live" });
      }
      const name = (fellow?.fullName || user.displayName || user.email || "Participant").trim();
      const idToken = await auth().currentUser?.getIdToken();
      const tr = await fetch("/api/live/token", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` }, body: JSON.stringify({ classId: cls.id, displayName: name }) }).catch(() => null);
      const tj = tr ? ((await tr.json().catch(() => ({}))) as { jwt?: string | null; error?: string }) : {};
      if (tr && !tr.ok) throw new Error(tj.error || "Couldn't get you into the class.");
      await loadJitsi();
      if (!box.current || !window.JitsiMeetExternalAPI) throw new Error("The video room couldn't start.");
      setPhase("in");
      const host = isAdmin;
      const j = new window.JitsiMeetExternalAPI(JITSI_DOMAIN, {
        roomName: roomName(cls),
        parentNode: box.current,
        width: "100%",
        height: "100%",
        jwt: tj.jwt || undefined,
        lang: "en",
        userInfo: { displayName: host ? `${name} (Facilitator)` : name, email: user.email ?? undefined },
        configOverwrite: {
          subject: cls.title,
          prejoinConfig: { enabled: false },
          prejoinPageEnabled: false,
          disableDeepLinking: true,
          enableWelcomePage: false,
          enableClosePage: false,
          disableInviteFunctions: true,
          startWithAudioMuted: !host,
          startWithVideoMuted: false,
          readOnlyName: !host,
          requireDisplayName: true,
          defaultLanguage: "en",
          disableThirdPartyRequests: true,
          ...(host ? {} : { toolbarButtons: STUDENT_TOOLBAR, remoteVideoMenu: { disableKick: true, disableGrantModerator: true }, disableRemoteMute: true }),
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: false,
          SHOW_WATERMARK_FOR_GUESTS: false,
          SHOW_BRAND_WATERMARK: false,
          MOBILE_APP_PROMO: false,
          SHOW_CHROME_EXTENSION_BANNER: false,
          DEFAULT_REMOTE_DISPLAY_NAME: "Fellow",
        },
      });
      api.current = j;
      j.addListener("videoConferenceJoined", () => { markJoined(); setPeople(j.getNumberOfParticipants()); });
      j.addListener("participantJoined", () => setPeople(j.getNumberOfParticipants()));
      j.addListener("participantLeft", () => setPeople(j.getNumberOfParticipants()));
      j.addListener("readyToClose", () => teardown("left"));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setPhase("lobby");
    }
  }

  async function endForAll() {
    if (!cls || !confirmEnd()) return;
    try { api.current?.executeCommand("endConference"); } catch { /* not moderator on this server */ }
    await updateDoc(doc(db(), "liveClasses", cls.id), { status: "ended", endedAt: serverTimestamp() });
    setCls({ ...cls, status: "ended" });
    await teardown("left");
  }

  // ---------- screens ----------
  if (loading) return <Screen><Loader2 className="h-8 w-8 animate-spin text-flame" /></Screen>;
  if (!user) return <AuthForm title="Live class" sub="Log in to join your Discover Me class." />;
  if (state === "loading") return <Screen><Loader2 className="h-8 w-8 animate-spin text-flame" /></Screen>;
  if (state !== "ok" || !cls) return (
    <Screen>
      <div className="max-w-md text-center">
        <p className="display text-3xl text-white">{state === "missing" ? "Class not found" : "This class isn't open to you"}</p>
        <p className="mt-3 text-white/60">{state === "missing" ? "The link may be old, or the class was removed." : "Live classes are for enrolled fellows in this cohort. If you think this is a mistake, contact the Radiant Youth team."}</p>
        <Link href="/portal" className="radiant-bg mt-6 inline-block rounded-full px-6 py-3 text-sm font-semibold text-white">Back to my portal</Link>
      </div>
    </Screen>
  );

  const w = classWindow(cls, now);
  const back = isAdmin ? "/admin" : "/portal";

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-night text-white">
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-white/10 px-4">
        <Link href={back} aria-label="Back"><Logo light /></Link>
        <div className="ml-2 hidden min-w-0 flex-1 md:block">
          <p className="truncate text-sm font-semibold">{cls.title}</p>
          <p className="truncate text-xs text-white/50">{fmtWhen(cls.startsAt)} · {cls.durationMin} min{cls.facilitator ? ` · ${cls.facilitator}` : ""}</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {phase === "in" && <span className="hidden items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs sm:flex"><Users className="h-3.5 w-3.5" /> {people}</span>}
          {(cls.status === "live" || phase === "in") && <span className="flex items-center gap-1.5 rounded-full bg-rose-500/20 px-3 py-1 text-xs font-semibold text-rose-200"><Radio className="h-3.5 w-3.5" /> Live</span>}
          {phase === "in" && isAdmin && <button onClick={endForAll} className="flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-semibold hover:bg-rose-500"><PhoneOff className="h-3.5 w-3.5" /> End class for all</button>}
          {phase === "in" && <button onClick={() => teardown("left")} className="flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/10"><LogOut className="h-3.5 w-3.5" /> Leave</button>}
        </div>
      </header>

      <div className="relative flex-1 overflow-hidden">
        <div ref={box} className={`absolute inset-0 ${phase === "in" ? "" : "invisible"}`} />

        {phase === "connecting" && <div className="absolute inset-0 grid place-items-center"><div className="text-center"><Loader2 className="mx-auto h-8 w-8 animate-spin text-sun" /><p className="mt-3 text-sm text-white/60">Connecting you to the class…</p></div></div>}

        {phase === "left" && (
          <div className="absolute inset-0 overflow-y-auto">
            <div className="mx-auto grid min-h-full max-w-xl place-items-center px-6 py-12 text-center">
              <div>
                <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                <p className="display mt-4 text-4xl">{cls.status === "ended" ? "Class ended" : "You've left the class"}</p>
                <p className="mt-3 text-white/60">{isAdmin ? "Attendance from the room is saved under Admin → Live classes." : "Thank you for showing up. Check your portal for this module's assignment."}</p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  {cls.status !== "ended" && <button onClick={() => join()} className="rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold hover:bg-white/10">Rejoin</button>}
                  <Link href={isAdmin ? "/admin" : "/portal"} className="radiant-bg rounded-full px-6 py-2.5 text-sm font-semibold">{isAdmin ? "Back to admin" : "Go to my assignments"}</Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {phase === "lobby" && (
          <div className="absolute inset-0 overflow-y-auto">
            <div className="mx-auto grid max-w-5xl gap-8 px-5 py-10 md:grid-cols-[1.3fr_1fr] md:py-16">
              <div>
                <Link href={back} className="inline-flex items-center gap-1.5 text-sm text-white/60 hover:text-white"><ArrowLeft className="h-4 w-4" /> {isAdmin ? "Admin" : "My portal"}</Link>
                <p className="eyebrow mt-8 text-sun">{cls.module ? `Module ${cls.module} · ` : ""}Live class</p>
                <h1 className="display mt-3 text-4xl leading-tight md:text-5xl">{cls.title}</h1>
                <p className="mt-4 flex items-center gap-2 text-white/70"><CalendarClock className="h-4 w-4 text-sun" /> {fmtWhen(cls.startsAt)} · {cls.durationMin} minutes</p>
                {cls.facilitator && <p className="mt-1 text-sm text-white/50">With {cls.facilitator}</p>}
                {cls.description && <p className="mt-6 whitespace-pre-line text-white/75">{cls.description}</p>}

                <div className="mt-8 rounded-2xl bg-white/5 p-6 ring-1 ring-white/10">
                  {w.state === "ended" ? (
                    <>
                      <p className="font-semibold">This class has finished.</p>
                      {cls.recordingUrl ? <a href={cls.recordingUrl} target="_blank" rel="noreferrer" className="radiant-bg mt-4 inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold"><PlayCircle className="h-4 w-4" /> Watch the recording</a> : <p className="mt-1 text-sm text-white/60">If it was recorded, the link will appear here.</p>}
                      {isAdmin && <button onClick={() => join(true)} className="mt-4 block text-sm font-semibold text-sun underline">Reopen the room</button>}
                    </>
                  ) : isAdmin ? (
                    <>
                      <p className="font-semibold">{cls.status === "live" ? "The class is live." : "You're the host."}</p>
                      <p className="mt-1 text-sm text-white/60">Starting the class lets fellows in straight away, even before the planned time. You&apos;ll join as moderator and can mute, remove, open breakout rooms and end the class.</p>
                      <button onClick={() => join(true)} className="radiant-bg mt-5 inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold"><Video className="h-5 w-5" /> {cls.status === "live" ? "Join as host" : "Start class & join"}</button>
                    </>
                  ) : w.canJoin ? (
                    <>
                      <p className="font-semibold">{w.state === "live" ? "Your class is live." : "The room is open."}</p>
                      <p className="mt-1 text-sm text-white/60">You&apos;ll join with your microphone off. Turn it on when you want to speak.</p>
                      <button onClick={() => join()} className="radiant-bg mt-5 inline-flex items-center gap-2 rounded-full px-7 py-3.5 font-semibold"><Video className="h-5 w-5" /> Join class</button>
                    </>
                  ) : (
                    <>
                      <p className="font-semibold">Starts {countdown(w.start - now)}</p>
                      <p className="mt-1 text-sm text-white/60">The room opens 15 minutes before the start. Keep this page open; the button will appear.</p>
                      <button disabled className="mt-5 inline-flex cursor-not-allowed items-center gap-2 rounded-full bg-white/10 px-7 py-3.5 font-semibold text-white/50"><Video className="h-5 w-5" /> Join class</button>
                    </>
                  )}
                  {error && <p className="mt-4 rounded-xl bg-rose-500/15 p-3 text-sm text-rose-200">{error}</p>}
                </div>

                {!!cls.materials?.length && (
                  <div className="mt-6">
                    <p className="text-xs font-semibold uppercase tracking-wider text-white/50">Class materials</p>
                    <ul className="mt-2 space-y-1.5">{cls.materials.map((m) => <li key={m.url}><a href={m.url} target="_blank" rel="noreferrer" className="text-sm font-semibold text-sun underline">{m.name}</a></li>)}</ul>
                  </div>
                )}
              </div>

              <aside className="h-fit space-y-3 rounded-[1.5rem] bg-white p-6 text-ink">
                <p className="display text-xl text-night">Before you join</p>
                {[
                  [Wifi, "Use good Wi-Fi or data, and close other apps."],
                  [Headphones, "Earphones help everyone hear clearly."],
                  [Camera, "Find a quiet, well-lit spot. Camera on helps your group."],
                  [Mic, "Raise your hand to speak, and use the chat for questions."],
                  [ShieldCheck, "Be kind. No screenshots or recordings of other fellows."],
                ].map(([I, t], n) => {
                  const Icon = I as typeof Wifi;
                  return <p key={n} className="flex gap-3 text-sm"><Icon className="mt-0.5 h-4 w-4 shrink-0 text-flame" /> {t as string}</p>;
                })}
                <p className="border-t border-line pt-3 text-xs text-mute">When you join, your browser will ask to use your camera and microphone. Choose Allow.</p>
              </aside>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function confirmEnd() {
  return typeof window !== "undefined" && window.confirm("End the class for everyone? Fellows will be removed from the room.");
}

function Screen({ children }: { children: React.ReactNode }) {
  return <div className="fixed inset-0 z-[60] grid place-items-center bg-night px-6">{children}</div>;
}
