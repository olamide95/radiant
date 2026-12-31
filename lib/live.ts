"use client";
import type { LiveClass } from "./types";

/**
 * Video rooms run on Jitsi Meet, embedded inside the site.
 *  - Testing: meet.jit.si (the default). Public embeds there end after 5 minutes.
 *  - Production: your own Jitsi server (free, unlimited) or 8x8 JaaS.
 * See README → "Live classes".
 */
export const JAAS_APP_ID = process.env.NEXT_PUBLIC_JAAS_APP_ID || "";
export const JITSI_DOMAIN = process.env.NEXT_PUBLIC_JITSI_DOMAIN || (JAAS_APP_ID ? "8x8.vc" : "meet.jit.si");
export const roomName = (c: Pick<LiveClass, "room">) => (JAAS_APP_ID ? `${JAAS_APP_ID}/${c.room}` : c.room);

/** Fellows can enter 15 minutes before the start until 30 minutes after the planned end. */
export const OPEN_BEFORE_MIN = 15;
export const STAY_AFTER_MIN = 30;

export function classWindow(c: LiveClass, now = Date.now()) {
  const start = new Date(c.startsAt).getTime();
  const end = start + (c.durationMin || 60) * 60_000;
  const opens = start - OPEN_BEFORE_MIN * 60_000;
  const closes = end + STAY_AFTER_MIN * 60_000;
  const state: "ended" | "live" | "open" | "soon" | "later" =
    c.status === "ended" ? "ended"
      : c.status === "live" ? "live"
      : now > closes ? "ended"
      : now >= opens ? "open"
      : start - now < 24 * 3600_000 ? "soon" : "later";
  return { start, end, opens, closes, state, canJoin: state === "live" || state === "open" };
}

export function newRoom(title: string) {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 24) || "class";
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(8)), (b) => b.toString(36).padStart(2, "0")).join("").slice(0, 12);
  return `ryi-${slug}-${rand}`;
}

export function fmtWhen(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function countdown(ms: number) {
  if (ms <= 0) return "now";
  const m = Math.round(ms / 60_000);
  if (m < 60) return `in ${m} min`;
  const h = Math.floor(m / 60);
  if (h < 48) return `in ${h} h ${m % 60} min`;
  return `in ${Math.round(h / 24)} days`;
}

/** "Name | https://…" one per line → materials list, and back. */
export const parseMaterials = (t: string) =>
  t.split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const [a, b] = l.split("|").map((x) => x.trim());
    return b ? { name: a, url: b } : { name: a.replace(/^https?:\/\//, ""), url: a };
  }).filter((m) => /^https?:\/\//.test(m.url));
export const materialsText = (m?: { name: string; url: string }[]) => (m ?? []).map((x) => `${x.name} | ${x.url}`).join("\n");

type JitsiApi = {
  addListener: (e: string, f: (...a: unknown[]) => void) => void;
  executeCommand: (c: string, ...a: unknown[]) => void;
  dispose: () => void;
  getNumberOfParticipants: () => number;
};
declare global { interface Window { JitsiMeetExternalAPI?: new (domain: string, opts: Record<string, unknown>) => JitsiApi } }
export type { JitsiApi };

let loading: Promise<void> | null = null;
export function loadJitsi(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("browser only"));
  if (window.JitsiMeetExternalAPI) return Promise.resolve();
  if (!loading) {
    loading = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = JAAS_APP_ID ? `https://8x8.vc/${JAAS_APP_ID}/external_api.js` : `https://${JITSI_DOMAIN}/external_api.js`;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => { loading = null; reject(new Error("Couldn't load the video service. Check your connection and try again.")); };
      document.head.appendChild(s);
    });
  }
  return loading;
}
