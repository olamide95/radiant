"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { doc, getDoc, serverTimestamp, updateDoc } from "firebase/firestore";
import { Award, Download } from "lucide-react";
import { db } from "@/lib/firebase";
import type { Cohort, Fellow, FellowStage, StudentProfile } from "@/lib/types";
import { Drawer, Panel, Row, SmallBtn, downloadCsv } from "./util";

const cycle: Record<string, Fellow["attendance"][string] | undefined> = { undefined: "present", present: "absent", absent: "excused", excused: undefined };
const mark = { present: ["P", "bg-emerald-500 text-white"], absent: ["A", "bg-rose-500 text-white"], excused: ["E", "bg-amber-400 text-night"] } as const;

export default function Fellows({ fellows, cohorts, reload }: { fellows: Fellow[]; cohorts: Cohort[]; reload: () => void }) {
  const [cohortId, setCohortId] = useState(cohorts[0]?.id ?? "all");
  const [local, setLocal] = useState<Record<string, Fellow>>({});
  const [profile, setProfile] = useState<{ f: Fellow; p: StudentProfile | null } | null>(null);
  const list = useMemo(() => fellows.map((f) => local[f.uid] ?? f).filter((f) => cohortId === "all" || f.cohortId === cohortId).sort((a, b) => a.fullName.localeCompare(b.fullName)), [fellows, local, cohortId]);

  async function patch(f: Fellow, data: Partial<Fellow>) {
    const next = { ...f, ...data };
    setLocal((x) => ({ ...x, [f.uid]: next }));
    await updateDoc(doc(db(), "fellows", f.uid), { ...data, updatedAt: serverTimestamp() });
  }
  function toggle(f: Fellow, n: number) {
    const key = `m${n}`;
    const nextVal = cycle[String(f.attendance?.[key])];
    const att = { ...(f.attendance ?? {}) };
    if (nextVal) att[key] = nextVal; else delete att[key];
    patch(f, { attendance: att, stage: f.stage === "onboarding" ? "active" : f.stage });
  }
  async function graduate(f: Fellow) {
    const attended = Object.values(f.attendance ?? {}).filter((v) => v === "present").length;
    if ((attended < 6 || !f.workbookComplete) && !confirm(`${f.fullName} has attended ${attended}/8 and workbook is ${f.workbookComplete ? "complete" : "not complete"}. Graduate anyway?`)) return;
    const year = (f.edition.match(/\d{4}/)?.[0]) ?? new Date().getFullYear();
    const no = `RYI-DM-${year}-${f.uid.slice(0, 6).toUpperCase()}`;
    await patch(f, { stage: "graduated", certificateNo: no, graduatedAt: serverTimestamp() as unknown });
    reload();
  }
  async function openProfile(f: Fellow) {
    const s = await getDoc(doc(db(), "students", f.uid));
    setProfile({ f, p: s.exists() ? (s.data() as StudentProfile) : null });
  }

  return (
    <Panel title="Fellows & attendance" actions={<SmallBtn onClick={() => downloadCsv("fellows", list.map((f) => ({ name: f.fullName, email: f.email, track: f.track, cohort: cohorts.find((c) => c.id === f.cohortId)?.name, stage: f.stage, attended: Object.values(f.attendance ?? {}).filter((v) => v === "present").length, ...f.attendance, workbook: f.workbookComplete, mentor: f.mentorName, certificate: f.certificateNo })))}><Download className="h-3.5 w-3.5" /> Export</SmallBtn>}>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <select value={cohortId} onChange={(e) => setCohortId(e.target.value)} className="field w-72"><option value="all">All cohorts</option>{cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        <p className="text-xs text-mute">Click a module cell to cycle: Present → Absent → Excused → blank.</p>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[64rem] text-sm">
          <thead className="bg-cream text-left text-xs uppercase tracking-wider text-mute">
            <tr><th className="p-3">Fellow</th>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <th key={n} className="p-2 text-center">M{n}</th>)}<th className="p-3">Att.</th><th className="p-3">Workbook</th><th className="p-3">Mentor / group</th><th className="p-3">Stage</th><th className="p-3"></th></tr>
          </thead>
          <tbody>
            {list.map((f) => {
              const att = Object.values(f.attendance ?? {}).filter((v) => v === "present").length;
              return (
                <tr key={f.uid} className="border-t border-line">
                  <td className="p-3"><button onClick={() => openProfile(f)} className="text-left font-semibold text-night hover:text-flame">{f.fullName}</button><p className="text-xs capitalize text-mute">{f.track}</p></td>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
                    const v = f.attendance?.[`m${n}`];
                    return <td key={n} className="p-1.5 text-center"><button onClick={() => toggle(f, n)} className={`h-8 w-8 rounded-lg text-xs font-bold ${v ? mark[v][1] : "border border-dashed border-line text-mute"}`}>{v ? mark[v][0] : "·"}</button></td>;
                  })}
                  <td className={`p-3 font-semibold ${att >= 6 ? "text-emerald-700" : "text-ink"}`}>{att}/8</td>
                  <td className="p-3"><input type="checkbox" checked={f.workbookComplete} onChange={(e) => patch(f, { workbookComplete: e.target.checked })} className="h-4 w-4 accent-[#e5432a]" /></td>
                  <td className="p-3"><input defaultValue={f.mentorName ?? ""} onBlur={(e) => e.target.value !== (f.mentorName ?? "") && patch(f, { mentorName: e.target.value })} placeholder="Mentor" className="field mb-1 py-1.5 text-xs" /><input defaultValue={f.mentorGroup ?? ""} onBlur={(e) => e.target.value !== (f.mentorGroup ?? "") && patch(f, { mentorGroup: e.target.value })} placeholder="Group" className="field py-1.5 text-xs" /></td>
                  <td className="p-3"><select value={f.stage} onChange={(e) => patch(f, { stage: e.target.value as FellowStage })} className="field py-1.5 text-xs">{["onboarding", "active", "graduated", "incomplete", "withdrawn"].map((s) => <option key={s}>{s}</option>)}</select></td>
                  <td className="p-3">{f.stage === "graduated" && f.certificateNo
                    ? <Link href={`/portal/certificate?uid=${f.uid}`} target="_blank" className="inline-flex items-center gap-1 text-xs font-semibold text-flame underline"><Award className="h-3.5 w-3.5" /> Certificate</Link>
                    : <SmallBtn onClick={() => graduate(f)}>Graduate</SmallBtn>}</td>
                </tr>
              );
            })}
            {!list.length && <tr><td colSpan={14} className="p-8 text-center text-mute">No fellows in this cohort yet. Enrol accepted applicants from Applications.</td></tr>}
          </tbody>
        </table>
      </div>
      {profile && (
        <Drawer open onClose={() => setProfile(null)} title={profile.f.fullName}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {profile.p?.photoUrl && <img src={profile.p.photoUrl} alt="" className="mb-5 h-24 w-24 rounded-full object-cover" />}
          <dl className="card px-5">
            <Row k="Email" v={profile.f.email} /><Row k="Preferred name" v={profile.p?.preferredName} /><Row k="Date of birth" v={profile.p?.dob} />
            <Row k="School · class" v={`${profile.p?.school ?? ""} ${profile.p?.classLevel ?? ""}`} /><Row k="Address" v={profile.p?.address} /><Row k="Device" v={profile.p?.deviceAccess} />
            <Row k="Emergency contact" v={`${profile.p?.emergencyName ?? ""} ${profile.p?.emergencyPhone ?? ""}`} /><Row k="Interests" v={profile.p?.interests} /><Row k="Support notes" v={profile.p?.medicalNotes} />
          </dl>
        </Drawer>
      )}
    </Panel>
  );
}
