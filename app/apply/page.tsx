"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import { auth, db, firebaseReady } from "@/lib/firebase";
import { useAuth, wordCount } from "@/lib/auth";
import { discoverMe } from "@/lib/content";
import type { Application } from "@/lib/types";

const steps = ["About you", "Statement of purpose", "Parent / guardian", "Final steps", "Your login"];

type Form = Omit<Application, "uid" | "status" | "edition" | "track" | "age"> & { age: string; password: string; password2: string };

const empty: Form = {
  fullName: "", email: "", whatsapp: "", age: "", gender: "", school: "", classLevel: "", city: "", country: "Nigeria",
  whyJoin: "", describeSelf: "", hardRightNow: "", hopes: [],
  parentName: "", parentPhone: "", parentEmail: "", parentRelationship: "", parentConsent: false,
  heardFrom: "", recordingConsent: false, conductAgreement: false, privacyAcknowledged: false,
  password: "", password2: "",
};

export default function Apply() {
  const { user, loading } = useAuth();
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(empty);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [existing, setExisting] = useState(false);
  const [settings, setSettings] = useState<{ applicationsOpen?: boolean; currentEdition?: string }>({});

  useEffect(() => {
    if (!firebaseReady) return;
    getDoc(doc(db(), "settings", "site")).then((s) => s.exists() && setSettings(s.data())).catch(() => {});
  }, []);
  useEffect(() => {
    if (!user) return;
    setF((x) => ({ ...x, email: x.email || user.email || "", fullName: x.fullName || user.displayName || "" }));
    getDoc(doc(db(), "applications", user.uid)).then((s) => setExisting(s.exists())).catch(() => {});
  }, [user]);

  const age = Number(f.age);
  const minor = age > 0 && age < 18;
  const track = age >= 16 ? "seniors" : "juniors";
  const words = wordCount(f.whyJoin);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));

  const validate = useMemo(() => (s: number): string => {
    if (s === 0) {
      if (!f.fullName || !f.email || !f.whatsapp || !f.age || !f.gender || !f.school || !f.classLevel || !f.city) return "Please fill in every field marked *.";
      if (!/^\S+@\S+\.\S+$/.test(f.email)) return "Please enter a valid email address.";
      if (age < 12 || age > 19) return "Discover Me is for teenagers aged 12 to 19.";
    }
    if (s === 1) {
      if (words < 50 || words > 150) return `Tell us why you want to join in 50–150 words (you have ${words}).`;
      if (!f.describeSelf || !f.hardRightNow) return "Please answer every question.";
      if (!f.hopes.length) return "Choose at least one thing you hope to gain.";
    }
    if (s === 2) {
      if (minor && (!f.parentName || !f.parentPhone || !f.parentRelationship)) return "A parent or guardian's name, phone and relationship are needed for teens under 18.";
      if (minor && !f.parentConsent) return "A parent or guardian must give consent for teens under 18.";
    }
    if (s === 3) {
      if (!f.heardFrom) return "Tell us how you heard about Discover Me.";
      if (!f.conductAgreement || !f.privacyAcknowledged) return "Please agree to the code of conduct and privacy note.";
    }
    if (s === 4 && !user) {
      if (f.password.length < 8) return "Choose a password of at least 8 characters.";
      if (f.password !== f.password2) return "The passwords don't match.";
    }
    return "";
  }, [f, age, minor, words, user]);

  function next() {
    const e = validate(step);
    setErr(e);
    if (!e) { setStep((s) => Math.min(s + 1, steps.length - 1)); window.scrollTo({ top: 0, behavior: "smooth" }); }
  }

  async function submit() {
    for (let s = 0; s < steps.length; s++) { const e = validate(s); if (e) { setStep(s); setErr(e); return; } }
    setBusy(true); setErr("");
    try {
      if (!firebaseReady) throw new Error("Applications aren't connected yet. Please contact us.");
      let u = user;
      if (!u) {
        const cred = await createUserWithEmailAndPassword(auth(), f.email.trim(), f.password);
        await updateProfile(cred.user, { displayName: f.fullName.trim() });
        u = cred.user;
      }
      const { password: _p, password2: _p2, age: _a, ...rest } = f;
      void _p; void _p2; void _a;
      const app: Application = {
        ...rest, uid: u.uid, email: f.email.trim(), fullName: f.fullName.trim(), age, track,
        status: "submitted", edition: settings.currentEdition ?? "Discover Me 2027", cohortId: null,
        createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
      };
      await setDoc(doc(db(), "applications", u.uid), app);
      await setDoc(doc(db(), "students", u.uid), { uid: u.uid, school: f.school, classLevel: f.classLevel, updatedAt: serverTimestamp() }, { merge: true });
      setDone(true);
    } catch (e) {
      const m = e instanceof Error ? e.message : String(e);
      setErr(m.includes("email-already-in-use") ? "An account with this email already exists. Log in at the Fellow portal to continue." : m);
    }
    setBusy(false);
  }

  const shell = (children: React.ReactNode) => (
    <div className="min-h-screen bg-cream pb-24 pt-28">
      <div className="wrap max-w-3xl">{children}</div>
    </div>
  );

  if (loading) return shell(<Loader2 className="mx-auto h-8 w-8 animate-spin text-flame" />);
  if (settings.applicationsOpen === false) return shell(
    <div className="card p-10 text-center"><h1 className="display text-3xl text-night">Applications are closed for now</h1><p className="mt-3 text-mute">The next intake will open soon. Register your interest and we&apos;ll let you know.</p><Link href="/contact?topic=discover-me" className="radiant-bg mt-6 inline-block rounded-full px-6 py-3 font-semibold text-white">Register interest</Link></div>,
  );
  if (existing && !done) return shell(
    <div className="card p-10 text-center"><h1 className="display text-3xl text-night">You&apos;ve already applied</h1><p className="mt-3 text-mute">You can follow your application in your portal.</p><Link href="/portal" className="radiant-bg mt-6 inline-block rounded-full px-6 py-3 font-semibold text-white">Go to my portal</Link></div>,
  );
  if (done) return shell(
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card p-10 text-center">
      <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
      <h1 className="display mt-5 text-4xl text-night">Application received!</h1>
      <p className="mx-auto mt-3 max-w-md text-mute">Thank you, {f.fullName.split(" ")[0]}. Our team will review your application and contact you{minor ? " and your parent/guardian" : ""}. You can follow your status in your portal.</p>
      <Link href="/portal" className="radiant-bg mt-8 inline-block rounded-full px-7 py-3 font-semibold text-white">Open my portal</Link>
    </motion.div>,
  );

  return shell(
    <>
      <p className="eyebrow text-flame">Discover Me fellowship · {settings.currentEdition ?? "2027 intake"}</p>
      <h1 className="display mt-3 text-4xl text-night md:text-5xl">Apply for the fellowship</h1>
      <p className="mt-3 text-mute">About 15 minutes. {user ? "You're logged in, so your application will be linked to your account." : "At the end you'll create a login to follow your application."}</p>

      <ol className="mt-10 grid grid-cols-5 gap-2">
        {steps.map((s, n) => (
          <li key={s}>
            <span className={`block h-1.5 rounded-full ${n <= step ? "radiant-bg" : "bg-line"}`} />
            <span className={`mt-2 hidden text-xs font-semibold md:block ${n === step ? "text-night" : "text-mute"}`}>{n + 1}. {s}</span>
          </li>
        ))}
      </ol>

      <div className="card mt-8 p-6 md:p-10">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: .25 }}>
            <h2 className="display mb-6 text-2xl text-night">{steps[step]}</h2>

            {step === 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                <In label="Full name *" v={f.fullName} on={(v) => set("fullName", v)} full />
                <In label="Email *" type="email" v={f.email} on={(v) => set("email", v)} />
                <In label="WhatsApp number *" type="tel" v={f.whatsapp} on={(v) => set("whatsapp", v)} />
                <In label="Age *" type="number" v={f.age} on={(v) => set("age", v)} hint={age ? `Track: ${track === "juniors" ? "Juniors (12–15)" : "Seniors (16–19)"}` : "12–19"} />
                <Sel label="Gender *" v={f.gender} on={(v) => set("gender", v)} options={["Female", "Male", "Prefer not to say"]} />
                <In label="School *" v={f.school} on={(v) => set("school", v)} />
                <Sel label="Class *" v={f.classLevel} on={(v) => set("classLevel", v)} options={["JSS1", "JSS2", "JSS3", "SS1", "SS2", "SS3", "Finished secondary school", "University / college", "Other"]} />
                <In label="City *" v={f.city} on={(v) => set("city", v)} />
                <In label="Country *" v={f.country} on={(v) => set("country", v)} />
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <label className="block">
                  <span className="label">Why do you want to join Discover Me? *</span>
                  <textarea rows={6} value={f.whyJoin} onChange={(e) => set("whyJoin", e.target.value)} className="field" placeholder="Write in your own words. There are no wrong answers." />
                  <span className={`mt-1 block text-xs ${words >= 50 && words <= 150 ? "text-emerald-700" : "text-mute"}`}>{words} / 50–150 words</span>
                </label>
                <label className="block"><span className="label">Right now, I would describe myself as… *</span><textarea rows={3} value={f.describeSelf} onChange={(e) => set("describeSelf", e.target.value)} className="field" /></label>
                <label className="block"><span className="label">What feels hard for you at the moment? *</span><textarea rows={3} value={f.hardRightNow} onChange={(e) => set("hardRightNow", e.target.value)} className="field" placeholder="Only share what you're comfortable sharing." /></label>
                <div>
                  <span className="label">What do you hope to gain? *</span>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {discoverMe.hopes.map((h) => {
                      const on = f.hopes.includes(h);
                      return <button type="button" key={h} onClick={() => set("hopes", on ? f.hopes.filter((x) => x !== h) : [...f.hopes, h])} className={`rounded-full border px-4 py-2 text-sm transition ${on ? "border-ember bg-ember text-white" : "border-line bg-white text-ink hover:border-ember"}`}>{h}</button>;
                    })}
                  </div>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div className="flex gap-3 rounded-2xl bg-blush/60 p-4 text-sm text-ink">
                  <ShieldCheck className="h-5 w-5 shrink-0 text-flame" />
                  <p>{minor ? "Because you're under 18, a parent or guardian must fill in this section and give consent." : "You're 18 or over, so consent isn't required. We'd still like an emergency contact."}</p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <In label={`Parent / guardian name${minor ? " *" : ""}`} v={f.parentName} on={(v) => set("parentName", v)} />
                  <Sel label={`Relationship${minor ? " *" : ""}`} v={f.parentRelationship} on={(v) => set("parentRelationship", v)} options={["Mother", "Father", "Guardian", "Other relative"]} />
                  <In label={`Phone / WhatsApp${minor ? " *" : ""}`} type="tel" v={f.parentPhone} on={(v) => set("parentPhone", v)} />
                  <In label="Email" type="email" v={f.parentEmail} on={(v) => set("parentEmail", v)} />
                </div>
                {minor && (
                  <Check v={f.parentConsent} on={(v) => set("parentConsent", v)}>
                    I am the parent or legal guardian of this teen. I give consent for them to take part in the Discover Me online fellowship, including small-group breakout rooms supervised by at least two vetted adults, and for Radiant Youth International to process their data as described in the privacy note.
                  </Check>
                )}
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <Sel label="How did you hear about Discover Me? *" v={f.heardFrom} on={(v) => set("heardFrom", v)} options={["School outreach", "SHINE Conference", "Church", "Facebook", "Instagram", "WhatsApp", "A friend", "A parent", "Other"]} />
                <Check v={f.recordingConsent} on={(v) => set("recordingConsent", v)}>I&apos;m happy for sessions I attend to be recorded for internal training and for teens who miss a session. (Optional)</Check>
                <Check v={f.conductAgreement} on={(v) => set("conductAgreement", v)}>I agree to the Discover Me code of conduct: be kind, respect others&apos; stories, keep what is shared in breakouts private, join on time, and never record or screenshot other participants. *</Check>
                <Check v={f.privacyAcknowledged} on={(v) => set("privacyAcknowledged", v)}>I understand my data will be used only to run the programme, handled under the Nigeria Data Protection Act 2023, and deleted 12 months after the programme ends. <Link href="/privacy" target="_blank" className="underline">Privacy note</Link> *</Check>
              </div>
            )}

            {step === 4 && (
              <div className="space-y-5">
                {user ? (
                  <p className="rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-900">You&apos;re logged in as {user.email}. Your application will be linked to this account.</p>
                ) : (
                  <>
                    <p className="text-sm text-mute">Create a password. You&apos;ll log in with <strong>{f.email || "your email"}</strong> to follow your application and, once enrolled, to see sessions, attendance and submit your work.</p>
                    <div className="grid gap-4 md:grid-cols-2">
                      <In label="Password *" type="password" v={f.password} on={(v) => set("password", v)} hint="At least 8 characters" />
                      <In label="Confirm password *" type="password" v={f.password2} on={(v) => set("password2", v)} />
                    </div>
                  </>
                )}
                <div className="rounded-2xl border border-line p-5 text-sm">
                  <p className="font-semibold text-night">Summary</p>
                  <dl className="mt-3 grid grid-cols-2 gap-y-1.5 text-mute">
                    <dt>Name</dt><dd className="text-ink">{f.fullName}</dd>
                    <dt>Age · track</dt><dd className="text-ink">{f.age} · {track === "juniors" ? "Juniors" : "Seniors"}</dd>
                    <dt>School</dt><dd className="text-ink">{f.school} ({f.classLevel})</dd>
                    <dt>Parent / guardian</dt><dd className="text-ink">{f.parentName || "—"}</dd>
                  </dl>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {err && <p className="mt-6 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">{err}</p>}

        <div className="mt-8 flex items-center justify-between">
          <button onClick={() => { setErr(""); setStep((s) => Math.max(0, s - 1)); }} disabled={step === 0} className="flex items-center gap-2 text-sm font-semibold text-mute disabled:opacity-30"><ArrowLeft className="h-4 w-4" /> Back</button>
          {step < steps.length - 1 ? (
            <button onClick={next} className="radiant-bg flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white">Continue <ArrowRight className="h-4 w-4" /></button>
          ) : (
            <button onClick={submit} disabled={busy} className="radiant-bg flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Submit application</button>
          )}
        </div>
      </div>
      <p className="mt-6 text-center text-sm text-mute">Already applied? <Link href="/portal" className="font-semibold text-flame underline">Log in to your portal</Link></p>
    </>,
  );
}

function In({ label, v, on, type = "text", hint, full }: { label: string; v: string; on: (v: string) => void; type?: string; hint?: string; full?: boolean }) {
  return (
    <label className={full ? "md:col-span-2" : ""}>
      <span className="label">{label}</span>
      <input type={type} value={v} onChange={(e) => on(e.target.value)} className="field" />
      {hint && <span className="mt-1 block text-xs text-mute">{hint}</span>}
    </label>
  );
}
function Sel({ label, v, on, options }: { label: string; v: string; on: (v: string) => void; options: string[] }) {
  return (
    <label>
      <span className="label">{label}</span>
      <select value={v} onChange={(e) => on(e.target.value)} className="field"><option value="">Choose…</option>{options.map((o) => <option key={o}>{o}</option>)}</select>
    </label>
  );
}
function Check({ v, on, children }: { v: boolean; on: (v: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-line p-4 text-sm leading-relaxed text-ink hover:border-ember">
      <input type="checkbox" checked={v} onChange={(e) => on(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#e5432a]" />
      <span>{children}</span>
    </label>
  );
}
