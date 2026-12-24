"use client";
import { useEffect, useState } from "react";
import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, orderBy, query, serverTimestamp, setDoc } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { Trash2, Upload } from "lucide-react";
import { db, storage } from "@/lib/firebase";
import { fmtDate } from "@/lib/auth";
import type { Cohort } from "@/lib/types";
import { Panel, SmallBtn } from "./util";

export function Announcements({ cohorts }: { cohorts: Cohort[] }) {
  const [items, setItems] = useState<{ id: string; title: string; body: string; audience: string; createdAt?: unknown }[]>([]);
  const [title, setTitle] = useState(""); const [body, setBody] = useState(""); const [audience, setAudience] = useState("all");
  const load = () => getDocs(query(collection(db(), "announcements"), orderBy("createdAt", "desc"))).then((s) => setItems(s.docs.map((d) => ({ id: d.id, ...(d.data() as { title: string; body: string; audience: string }) }))));
  useEffect(() => { load(); }, []);
  async function post() {
    if (!title || !body) return;
    await addDoc(collection(db(), "announcements"), { title, body, audience, createdAt: serverTimestamp() });
    setTitle(""); setBody(""); load();
  }
  return (
    <Panel title="Announcements">
      <div className="grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="card h-fit space-y-3 p-5">
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="field" />
          <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={5} placeholder="Message to fellows" className="field" />
          <select value={audience} onChange={(e) => setAudience(e.target.value)} className="field"><option value="all">All fellows</option>{cohorts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          <SmallBtn tone="primary" onClick={post}>Post announcement</SmallBtn>
        </div>
        <div className="space-y-3">
          {items.map((n) => (
            <div key={n.id} className="card p-5">
              <div className="flex justify-between gap-3"><p className="font-semibold text-night">{n.title}</p><SmallBtn tone="danger" onClick={async () => { await deleteDoc(doc(db(), "announcements", n.id)); load(); }}><Trash2 className="h-3.5 w-3.5" /></SmallBtn></div>
              <p className="text-xs text-mute">{fmtDate(n.createdAt)} · {n.audience === "all" ? "All fellows" : cohorts.find((c) => c.id === n.audience)?.name}</p>
              <p className="mt-2 whitespace-pre-line text-sm">{n.body}</p>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}

const albums = [["shine", "SHINE Conference"], ["outreach", "Outreach"], ["discover-me", "Discover Me"], ["general", "General"]];

export function Gallery() {
  const [items, setItems] = useState<{ id: string; url: string; path: string; caption: string; album: string }[]>([]);
  const [files, setFiles] = useState<FileList | null>(null);
  const [album, setAlbum] = useState("shine"); const [caption, setCaption] = useState(""); const [busy, setBusy] = useState(false);
  const load = () => getDocs(query(collection(db(), "gallery"), orderBy("createdAt", "desc"))).then((s) => setItems(s.docs.map((d) => ({ id: d.id, ...(d.data() as { url: string; path: string; caption: string; album: string }) }))));
  useEffect(() => { load(); }, []);
  async function upload() {
    if (!files?.length) return;
    setBusy(true);
    for (const f of Array.from(files)) {
      if (f.size > 8 * 1024 * 1024) continue;
      const path = `gallery/${album}/${Date.now()}-${f.name.replace(/[^\w.\-]/g, "_")}`;
      const r = ref(storage(), path);
      await uploadBytes(r, f);
      await addDoc(collection(db(), "gallery"), { url: await getDownloadURL(r), path, album, caption, createdAt: serverTimestamp() });
    }
    setFiles(null); setCaption(""); setBusy(false); load();
  }
  return (
    <Panel title="Photo gallery">
      <p className="mb-4 text-sm text-mute">Photos uploaded here appear on the home page and SHINE page (album &ldquo;SHINE Conference&rdquo;). Images up to 8 MB.</p>
      <div className="card mb-6 flex flex-wrap items-end gap-3 p-5">
        <label className="flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-line px-4 py-2.5 text-sm"><Upload className="h-4 w-4 text-ember" />{files?.length ? `${files.length} selected` : "Choose photos"}<input type="file" multiple accept="image/*" className="hidden" onChange={(e) => setFiles(e.target.files)} /></label>
        <select value={album} onChange={(e) => setAlbum(e.target.value)} className="field w-48">{albums.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Caption (e.g. SHINE 2026)" className="field w-64" />
        <SmallBtn tone="primary" onClick={upload} disabled={busy}>{busy ? "Uploading…" : "Upload"}</SmallBtn>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-6">
        {items.map((g) => (
          <div key={g.id} className="group relative aspect-square overflow-hidden rounded-xl bg-line">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={g.url} alt={g.caption} className="h-full w-full object-cover" />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-night/70 p-2 text-xs text-white"><span className="truncate">{g.album} · {g.caption}</span>
              <button onClick={async () => { if (!confirm("Delete photo?")) return; await deleteDoc(doc(db(), "gallery", g.id)); if (g.path) await deleteObject(ref(storage(), g.path)).catch(() => {}); load(); }}><Trash2 className="h-3.5 w-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

export function Settings() {
  const [s, setS] = useState({ applicationsOpen: true, currentEdition: "Discover Me 2027" });
  const [uid, setUid] = useState(""); const [msg, setMsg] = useState("");
  useEffect(() => { getDoc(doc(db(), "settings", "site")).then((d) => d.exists() && setS((x) => ({ ...x, ...d.data() }))); }, []);
  return (
    <Panel title="Settings">
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="card space-y-4 p-6">
          <p className="font-semibold text-night">Applications</p>
          <label className="flex items-center gap-3 text-sm"><input type="checkbox" checked={s.applicationsOpen} onChange={(e) => setS({ ...s, applicationsOpen: e.target.checked })} className="h-4 w-4 accent-[#e5432a]" /> Applications are open</label>
          <label className="block"><span className="label">Current edition label</span><input value={s.currentEdition} onChange={(e) => setS({ ...s, currentEdition: e.target.value })} className="field" /></label>
          <SmallBtn tone="primary" onClick={async () => { await setDoc(doc(db(), "settings", "site"), s, { merge: true }); setMsg("Saved."); }}>Save</SmallBtn>
          {msg && <p className="text-sm text-emerald-700">{msg}</p>}
        </div>
        <div className="card space-y-4 p-6">
          <p className="font-semibold text-night">Add an admin</p>
          <p className="text-sm text-mute">The person first creates an account (e.g. via the Fellow portal or Firebase Console → Authentication). Paste their User UID here.</p>
          <input value={uid} onChange={(e) => setUid(e.target.value)} placeholder="Firebase Auth UID" className="field" />
          <SmallBtn onClick={async () => { if (!uid.trim()) return; await setDoc(doc(db(), "admins", uid.trim()), { addedAt: serverTimestamp() }); setUid(""); setMsg("Admin added."); }}>Grant admin access</SmallBtn>
        </div>
      </div>
    </Panel>
  );
}
