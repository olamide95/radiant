export type AppStatus =
  | "submitted" | "under_review" | "interview" | "accepted"
  | "waitlisted" | "declined" | "enrolled" | "withdrawn";

export const APP_STATUSES: { id: AppStatus; label: string; tone: string }[] = [
  { id: "submitted", label: "Submitted", tone: "bg-slate-100 text-slate-700" },
  { id: "under_review", label: "Under review", tone: "bg-amber-100 text-amber-800" },
  { id: "interview", label: "Interview / call", tone: "bg-sky-100 text-sky-800" },
  { id: "accepted", label: "Accepted", tone: "bg-emerald-100 text-emerald-800" },
  { id: "waitlisted", label: "Waitlisted", tone: "bg-violet-100 text-violet-800" },
  { id: "declined", label: "Not selected", tone: "bg-rose-100 text-rose-700" },
  { id: "enrolled", label: "Enrolled fellow", tone: "bg-orange-100 text-orange-800" },
  { id: "withdrawn", label: "Withdrawn", tone: "bg-zinc-200 text-zinc-700" },
];
export const statusMeta = (s: string) => APP_STATUSES.find((x) => x.id === s) ?? APP_STATUSES[0];

export type Track = "juniors" | "seniors";

export interface Application {
  uid: string;
  status: AppStatus;
  edition: string;
  track: Track;
  cohortId?: string | null;
  // About you
  fullName: string; email: string; whatsapp: string; age: number; gender: string;
  school: string; classLevel: string; city: string; country: string;
  // Statement of purpose
  whyJoin: string; describeSelf: string; hardRightNow: string; hopes: string[];
  // Parent / guardian
  parentName: string; parentPhone: string; parentEmail: string; parentRelationship: string; parentConsent: boolean;
  // Final
  heardFrom: string; recordingConsent: boolean; conductAgreement: boolean; privacyAcknowledged: boolean;
  reviewNote?: string; // visible to the applicant
  createdAt?: unknown; updatedAt?: unknown;
}

export type FellowStage = "onboarding" | "active" | "graduated" | "incomplete" | "withdrawn";
export interface Fellow {
  uid: string; fullName: string; email: string; track: Track; cohortId: string; edition: string;
  stage: FellowStage;
  attendance: Record<string, "present" | "absent" | "excused">; // key: m1..m8
  workbookComplete: boolean;
  mentorName?: string; mentorGroup?: string;
  certificateNo?: string | null; graduatedAt?: unknown;
  showcaseTitle?: string;
}

export interface Cohort {
  id: string; name: string; edition: string; track: Track | "mixed";
  status: "planning" | "open" | "running" | "completed";
  startDate?: string; endDate?: string; meetingLink?: string;
  sessions: { n: number; date: string; time: string }[];
}

export interface Submission {
  id?: string; uid: string; fullName: string; cohortId: string; module: number;
  kind: "reflection" | "workbook" | "i-am" | "commitment" | "showcase";
  text: string; fileUrl?: string | null; fileName?: string | null;
  status: "submitted" | "reviewed" | "needs_revision"; feedback?: string;
  createdAt?: unknown;
}

export interface StudentProfile {
  uid: string; preferredName?: string; photoUrl?: string | null; dob?: string; address?: string;
  emergencyName?: string; emergencyPhone?: string; medicalNotes?: string;
  school?: string; classLevel?: string; interests?: string; deviceAccess?: string; updatedAt?: unknown;
}
