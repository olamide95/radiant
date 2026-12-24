"use client";
import type { ReactNode } from "react";

export function downloadCsv(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) return;
  const cols = Array.from(rows.reduce((s, r) => { Object.keys(r).forEach((k) => s.add(k)); return s; }, new Set<string>()));
  const cell = (v: unknown) => {
    const x = v && typeof v === "object" && "toDate" in (v as object) ? (v as { toDate: () => Date }).toDate().toISOString() : Array.isArray(v) ? v.join("; ") : typeof v === "object" && v ? JSON.stringify(v) : String(v ?? "");
    return `"${x.replace(/"/g, '""')}"`;
  };
  const csv = [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

export function Panel({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <h2 className="display text-3xl text-night">{title}</h2>
        <div className="flex flex-wrap gap-2">{actions}</div>
      </div>
      {children}
    </section>
  );
}

export function SmallBtn({ onClick, children, tone = "ghost", disabled }: { onClick?: () => void; children: ReactNode; tone?: "ghost" | "primary" | "danger"; disabled?: boolean }) {
  const c = tone === "primary" ? "radiant-bg text-white" : tone === "danger" ? "border border-rose-200 text-rose-700 hover:bg-rose-50" : "border border-line bg-white text-ink hover:border-night/30";
  return <button type="button" disabled={disabled} onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold disabled:opacity-50 ${c}`}>{children}</button>;
}

export function Drawer({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-night/40 backdrop-blur-sm" onClick={onClose}>
      <div className="h-full w-full max-w-2xl overflow-y-auto bg-cream p-6 md:p-8" onClick={(e) => e.stopPropagation()}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <h3 className="display text-2xl text-night">{title}</h3>
          <button onClick={onClose} className="rounded-full border border-line bg-white px-3 py-1 text-sm">Close</button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Row({ k, v }: { k: string; v: ReactNode }) {
  return <div className="grid grid-cols-[10rem_1fr] gap-3 border-b border-line py-2.5 text-sm last:border-0"><dt className="text-mute">{k}</dt><dd className="whitespace-pre-line text-ink">{v || "—"}</dd></div>;
}
