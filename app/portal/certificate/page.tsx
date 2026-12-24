"use client";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { Loader2, Printer } from "lucide-react";
import AuthForm from "@/components/AuthForm";
import { FlameMark } from "@/components/Logo";
import { db } from "@/lib/firebase";
import { fmtDate, useAuth } from "@/lib/auth";
import { site } from "@/lib/content";
import type { Fellow } from "@/lib/types";

function Certificate() {
  const { user, loading } = useAuth();
  const params = useSearchParams();
  const [f, setF] = useState<Fellow | null | undefined>(undefined);
  useEffect(() => {
    if (!user) return;
    const uid = params.get("uid") || user.uid;
    getDoc(doc(db(), "fellows", uid)).then((s) => setF(s.exists() ? (s.data() as Fellow) : null)).catch(() => setF(null));
  }, [user, params]);

  if (loading) return <div className="grid min-h-screen place-items-center"><Loader2 className="h-8 w-8 animate-spin text-flame" /></div>;
  if (!user) return <AuthForm title="Certificate" sub="Log in to view your certificate." />;
  if (f === undefined) return <div className="grid min-h-screen place-items-center"><Loader2 className="h-8 w-8 animate-spin text-flame" /></div>;
  if (!f || f.stage !== "graduated" || !f.certificateNo) return <div className="grid min-h-screen place-items-center px-6 pt-20 text-center text-mute">No certificate yet. It appears here once you graduate.</div>;

  return (
    <div className="min-h-screen bg-cream px-4 pb-16 pt-28 print:p-0">
      <div className="no-print mx-auto mb-6 flex max-w-4xl justify-end">
        <button onClick={() => window.print()} className="radiant-bg flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold text-white"><Printer className="h-4 w-4" /> Print / save as PDF</button>
      </div>
      <div className="relative mx-auto aspect-[1.414] max-w-4xl overflow-hidden rounded-xl bg-white p-[5%] shadow-2xl print:rounded-none print:shadow-none">
        <div className="radiant-bg absolute inset-x-0 top-0 h-3" />
        <div className="radiant-bg absolute inset-x-0 bottom-0 h-3" />
        <div className="absolute inset-[3%] rounded-lg border-2 border-sun/50" />
        <div className="relative flex h-full flex-col items-center justify-between text-center">
          <div className="flex flex-col items-center">
            <FlameMark className="h-14 w-14" />
            <p className="mt-2 text-xs font-semibold tracking-[.3em] text-mute">{site.name.toUpperCase()}</p>
          </div>
          <div>
            <p className="display text-[clamp(1.6rem,4vw,3rem)] text-night">Certificate of Completion</p>
            <p className="mt-3 text-sm text-mute">This certifies that</p>
            <p className="display radiant-text mt-2 text-[clamp(2rem,5.5vw,4rem)] font-semibold leading-tight">{f.fullName}</p>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink md:text-base">
              has completed the <strong>Discover Me</strong> identity mentorship fellowship ({f.track === "juniors" ? "Juniors" : "Seniors"} track, {f.edition}), discovering their strengths, their values and their next step.
            </p>
          </div>
          <div className="grid w-full grid-cols-3 items-end text-xs text-mute">
            <div><div className="mx-auto mb-1 h-px w-32 bg-ink/40" />{site.founder}<br />Founder</div>
            <div>Certificate no.<br /><span className="font-mono text-ink">{f.certificateNo}</span></div>
            <div><span className="text-ink">{fmtDate(f.graduatedAt)}</span><div className="mx-auto mt-1 h-px w-32 bg-ink/40" />Date</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Page() { return <Suspense><Certificate /></Suspense>; }
