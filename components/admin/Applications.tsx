"use client";
import { useMemo, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from "firebase/firestore";
import { Download, Search } from "lucide-react";
import { db } from "@/lib/firebase";
import { fmtDate } from "@/lib/auth";
import { APP_STATUSES, statusMeta, type Application, type AppStatus, type Cohort } from "@/lib/types";
import { Drawer, Panel, Row, SmallBtn, downloadCsv } from "./util";

export default function Applications({ apps, cohorts, reload }: { apps: Application[]; cohorts: Cohort[]; reload: () => void }) {
  const [status, setStatus] = useState<string>("all");
  const [track, setTrack] = useState<string>("all");
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<Application | null>(null);

  const list = useMemo(() => apps.filter((a) =>
    (status === "all" || a.status === status) && (track === "all" || a.track === track) &&
    (!q || `${a.fullName} ${a.email} ${a.school} ${a.city}`.toLowerCase().includes(q.toLowerCase())),
  ), [apps, status, track, q]);

  return (
    <Panel title="Applications" actions={<SmallBtn onClick={() => downloadCsv("applications", list as unknown as Record<string, unknown>[])}><Download className="h-3.5 w-3.5" /> Export CSV</SmallBtn>}>
      <div className="mb-4 flex flex-wrap gap-2">
        <button onClick={() => setStatus("all")} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${status === "all" ? "bg-night text-white" : "bg-white text-mute"}`}>All ({apps.length})</button>
        {APP_STATUSES.map((s) => {
          const n = apps.filter((a) => a.status === s.id).length;
          return <button key={s.id} onClick={() => setStatus(s.id)} className={`rounded-full px-3 py-1.5 text-xs font-semibold ${status === s.id ? "bg-night text-white" : "bg-white text-mute"}`}>{s.label} ({n})</button>;
        })}
      </div>
      <div className="mb-4 flex flex-wrap gap-3">
        <label className="relative flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-mute" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, email, school, city" className="field pl-9" /></label>
        <select value={track} onChange={(e) => setTrack(e.target.value)} className="field w-44"><option value="all">All tracks</option><option value="juniors">Juniors (12–15)</option><option value="seniors">Seniors (16–19)</option></select>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[46rem] text-sm">
          <thead className="bg-cream text-left text-xs uppercase tracking-wider text-mute"><tr><th className="p-3">Applicant</th><th className="p-3">Age</th><th className="p-3">Track</th><th className="p-3">School</th><th className="p-3">Applied</th><th className="p-3">Status</th></tr></thead>
          <tbody>
            {list.map((a) => (
              <tr key={a.uid} onClick={() => setOpen(a)} className="cursor-pointer border-t border-line hover:bg-blush/30">
                <td className="p-3"><p className="font-semibold text-night">{a.fullName}</p><p className="text-xs text-mute">{a.email}</p></td>
                <td className="p-3">{a.age}</td>
                <td className="p-3 capitalize">{a.track}</td>
                <td className="p-3">{a.school}<span className="block text-xs text-mute">{a.classLevel} · {a.city}</span></td>
                <td className="p-3">{fmtDate(a.createdAt)}</td>
                <td className="p-3"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusMeta(a.status).tone}`}>{statusMeta(a.status).label}</span></td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={6} className="p-8 text-center text-mute">No applications match.</td></tr>}
          </tbody>
        </table>
      </div>
      {open && <Detail a={open} cohorts={cohorts} onClose={() => setOpen(null)} reload={reload} />}
    </Panel>
  );
}

function Detail({ a, cohorts, onClose, reload }: { a: Application; cohorts: Cohort[]; onClose: () => void; reload: () => void }) {
  const [status, setStatus] = useState<AppStatus>(a.status);
  const [note, setNote] = useState(a.reviewNote ?? "");
  const [cohortId, setCohortId] = useState(a.cohortId ?? "");
  const [track, setTrack] = useState(a.track);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save() {
    setBusy(true);
    await updateDoc(doc(db(), "applications", a.uid), { status, reviewNote: note, cohortId: cohortId || null, track, updatedAt: serverTimestamp() });
    setBusy(false); setMsg("Saved."); reload();
  }

  async function enrol() {
    if (!cohortId) return setMsg("Choose a cohort first.");
    setBusy(true);
    const c = cohorts.find((x) => x.id === cohortId);
    const ref = doc(db(), "fellows", a.uid);
    const exists = (await getDoc(ref)).exists();
    if (!exists) {
      await setDoc(ref, { uid: a.uid, fullName: a.fullName, email: a.email, track, cohortId, edition: c?.edition ?? a.edition, stage: "onboarding", attendance: {}, workbookComplete: false, certificateNo: null, createdAt: serverTimestamp() });
    } else {
      await updateDoc(ref, { cohortId, track, edition: c?.edition ?? a.edition });
    }
    await updateDoc(doc(db(), "applications", a.uid), { status: "enrolled", cohortId, track, reviewNote: note || `Welcome to ${c?.name ?? "Discover Me"}! Check the Sessions tab for your dates.`, updatedAt: serverTimestamp() });
    setStatus("enrolled"); setBusy(false); setMsg("Enrolled. The teen now sees sessions and assignments in their portal."); reload();
  }

  const minor = a.age < 18;
  return (
    <Drawer open onClose={onClose} title={a.fullName}>
      <div className="card mb-5 space-y-4 p-5">
        <div className="grid gap-3 md:grid-cols-3">
          <label><span className="label">Status</span><select value={status} onChange={(e) => setStatus(e.target.value as AppStatus)} className="field">{APP_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</select></label>
          <label><span className="label">Track</span><select value={track} onChange={(e) => setTrack(e.target.value as Application["track"])} className="field"><option value="juniors">Juniors</option><option value="seniors">Seniors</option></select></label>
          <label><span className="label">Cohort</span><select value={cohortId} onChange={(e) => setCohortId(e.target.value)} className="field"><option value="">—</option>{cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        </div>
        <label className="block"><span className="label">Message to applicant (shown in their portal)</span><textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} className="field" /></label>
        <div className="flex flex-wrap gap-2">
          <SmallBtn tone="primary" onClick={save} disabled={busy}>Save changes</SmallBtn>
          <SmallBtn onClick={enrol} disabled={busy}>Enrol as fellow →</SmallBtn>
          <a href={`mailto:${a.email}${a.parentEmail ? `,${a.parentEmail}` : ""}`} className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold">Email teen{a.parentEmail ? " & parent" : ""}</a>
          <a href={`https://wa.me/${a.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" className="rounded-full border border-line bg-white px-4 py-2 text-xs font-semibold">WhatsApp</a>
        </div>
        {msg && <p className="text-sm text-emerald-700">{msg}</p>}
      </div>

      {minor && !a.parentConsent && <p className="mb-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-700">⚠ Under 18 without parent consent on file. Don&apos;t enrol until consent is confirmed.</p>}

      <h4 className="eyebrow mb-2 text-flame">About</h4>
      <dl className="card mb-5 px-5">
        <Row k="Email" v={a.email} /><Row k="WhatsApp" v={a.whatsapp} /><Row k="Age · gender" v={`${a.age} · ${a.gender}`} />
        <Row k="School · class" v={`${a.school} · ${a.classLevel}`} /><Row k="Location" v={`${a.city}, ${a.country}`} /><Row k="Edition" v={a.edition} /><Row k="Applied" v={fmtDate(a.createdAt)} />
      </dl>
      <h4 className="eyebrow mb-2 text-flame">Statement of purpose</h4>
      <dl className="card mb-5 px-5">
        <Row k="Why join" v={a.whyJoin} /><Row k="Describes self as" v={a.describeSelf} /><Row k="What's hard" v={a.hardRightNow} /><Row k="Hopes" v={a.hopes?.join(", ")} />
      </dl>
      <h4 className="eyebrow mb-2 text-flame">Parent / guardian</h4>
      <dl className="card mb-5 px-5">
        <Row k="Name" v={`${a.parentName} ${a.parentRelationship ? `(${a.parentRelationship})` : ""}`} /><Row k="Phone" v={a.parentPhone} /><Row k="Email" v={a.parentEmail} />
        <Row k="Consent" v={a.parentConsent ? "✓ Given" : minor ? "✗ Missing" : "Not required (18+)"} />
      </dl>
      <h4 className="eyebrow mb-2 text-flame">Final</h4>
      <dl className="card px-5">
        <Row k="Heard from" v={a.heardFrom} /><Row k="Recording consent" v={a.recordingConsent ? "Yes" : "No"} /><Row k="Code of conduct" v={a.conductAgreement ? "Agreed" : "No"} /><Row k="Privacy" v={a.privacyAcknowledged ? "Acknowledged" : "No"} />
      </dl>
    </Drawer>
  );
}
