"use client";
import { useEffect, useState } from "react";
import { collection, deleteDoc, doc, getDocs, orderBy, query, updateDoc } from "firebase/firestore";
import { Download, Trash2 } from "lucide-react";
import { db } from "@/lib/firebase";
import { fmtDate } from "@/lib/auth";
import { Panel, SmallBtn, downloadCsv } from "./util";

const boxes = [
  { id: "enquiries", label: "Messages" }, { id: "volunteers", label: "Volunteers" }, { id: "partners", label: "Partners" },
  { id: "pledges", label: "Pledges" }, { id: "shineRegistrations", label: "SHINE interest" },
];
type Item = Record<string, unknown> & { id: string; status?: string; createdAt?: unknown };
const hidden = new Set(["id", "status", "createdAt"]);

export default function Inbox() {
  const [box, setBox] = useState("enquiries");
  const [items, setItems] = useState<Item[]>([]);
  const load = () => getDocs(query(collection(db(), box), orderBy("createdAt", "desc"))).then((s) => setItems(s.docs.map((d) => ({ id: d.id, ...d.data() })))).catch(() => setItems([]));
  useEffect(() => { load(); }, [box]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Panel title="Inbox" actions={<SmallBtn onClick={() => downloadCsv(box, items)}><Download className="h-3.5 w-3.5" /> Export</SmallBtn>}>
      <div className="mb-4 flex flex-wrap gap-2">
        {boxes.map((b) => <button key={b.id} onClick={() => setBox(b.id)} className={`rounded-full px-4 py-2 text-xs font-semibold ${box === b.id ? "bg-night text-white" : "bg-white text-mute"}`}>{b.label}</button>)}
      </div>
      <div className="space-y-3">
        {items.map((it) => (
          <div key={it.id} className={`card p-5 ${it.status === "new" ? "border-l-4 border-l-ember" : ""}`}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-semibold text-night">{String(it.name ?? it.organisation ?? "—")} <span className="ml-2 text-xs font-normal text-mute">{fmtDate(it.createdAt)}</span></p>
              <div className="flex gap-2">
                <SmallBtn onClick={async () => { await updateDoc(doc(db(), box, it.id), { status: it.status === "handled" ? "new" : "handled" }); load(); }}>{it.status === "handled" ? "Mark new" : "Mark handled"}</SmallBtn>
                <SmallBtn tone="danger" onClick={async () => { if (confirm("Delete this entry?")) { await deleteDoc(doc(db(), box, it.id)); load(); } }}><Trash2 className="h-3.5 w-3.5" /></SmallBtn>
              </div>
            </div>
            <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm md:grid-cols-2">
              {Object.entries(it).filter(([k]) => !hidden.has(k) && k !== "name").map(([k, v]) => (
                <div key={k} className={String(v).length > 60 ? "md:col-span-2" : ""}><dt className="inline text-mute">{k}: </dt><dd className="inline whitespace-pre-line text-ink">{typeof v === "boolean" ? (v ? "Yes" : "No") : String(v ?? "")}</dd></div>
              ))}
            </dl>
          </div>
        ))}
        {!items.length && <p className="card p-6 text-sm text-mute">Empty.</p>}
      </div>
    </Panel>
  );
}
