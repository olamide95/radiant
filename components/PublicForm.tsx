"use client";
import { useState, type FormEvent } from "react";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { CheckCircle2, Loader2 } from "lucide-react";
import { db, firebaseReady } from "@/lib/firebase";

export type Field =
  | { name: string; label: string; type?: "text" | "email" | "tel" | "number" | "date"; required?: boolean; half?: boolean; placeholder?: string }
  | { name: string; label: string; type: "textarea"; required?: boolean; placeholder?: string }
  | { name: string; label: string; type: "select"; options: string[]; required?: boolean; half?: boolean }
  | { name: string; label: string; type: "checkbox"; required?: boolean };

export default function PublicForm({ collectionName, fields, submitLabel = "Send", success = "Thank you, we've received it and will be in touch.", extra = {} }: { collectionName: string; fields: Field[]; submitLabel?: string; success?: string; extra?: Record<string, unknown> }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [err, setErr] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const data: Record<string, unknown> = { ...extra };
    fields.forEach((f) => {
      if (f.type === "checkbox") data[f.name] = fd.get(f.name) === "on";
      else if (f.type === "number") data[f.name] = Number(fd.get(f.name) || 0);
      else data[f.name] = String(fd.get(f.name) ?? "").trim();
    });
    if (fd.get("company")) return; // honeypot
    setState("busy");
    try {
      if (!firebaseReady) throw new Error("The form isn't connected yet. Please email us instead.");
      await addDoc(collection(db(), collectionName), { ...data, status: "new", createdAt: serverTimestamp() });
      setState("done");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Something went wrong.");
      setState("error");
    }
  }

  if (state === "done")
    return (
      <div className="card flex items-start gap-4 p-8">
        <CheckCircle2 className="h-7 w-7 shrink-0 text-emerald-600" />
        <p className="text-night">{success}</p>
      </div>
    );

  return (
    <form onSubmit={onSubmit} className="card grid gap-4 p-6 md:grid-cols-2 md:p-8">
      <input name="company" className="hidden" tabIndex={-1} autoComplete="off" />
      {fields.map((f) => {
        if (f.type === "checkbox")
          return (
            <label key={f.name} className="flex items-start gap-3 text-sm text-mute md:col-span-2">
              <input type="checkbox" name={f.name} required={f.required} className="mt-1 h-4 w-4 accent-[#e5432a]" /> {f.label}
            </label>
          );
        const span = "half" in f && f.half ? "" : "md:col-span-2";
        return (
          <label key={f.name} className={span}>
            <span className="label">{f.label}{f.required && <span className="text-flame"> *</span>}</span>
            {f.type === "textarea" ? (
              <textarea name={f.name} required={f.required} rows={5} placeholder={f.placeholder} className="field" />
            ) : f.type === "select" ? (
              <select name={f.name} required={f.required} className="field" defaultValue="">
                <option value="" disabled>Choose…</option>
                {f.options.map((o) => <option key={o}>{o}</option>)}
              </select>
            ) : (
              <input name={f.name} type={f.type ?? "text"} required={f.required} placeholder={"placeholder" in f ? f.placeholder : undefined} className="field" />
            )}
          </label>
        );
      })}
      {state === "error" && <p className="text-sm text-rose-600 md:col-span-2">{err}</p>}
      <div className="md:col-span-2">
        <button disabled={state === "busy"} className="radiant-bg inline-flex items-center gap-2 rounded-full px-7 py-3 text-sm font-semibold text-white disabled:opacity-60">
          {state === "busy" && <Loader2 className="h-4 w-4 animate-spin" />} {submitLabel}
        </button>
      </div>
    </form>
  );
}
