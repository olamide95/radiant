"use client";
import { useState } from "react";
import { imagery } from "@/lib/imagery";
import { FlameMark } from "./Logo";

const palettes = [
  "from-flame via-ember to-sun",
  "from-plum via-night-2 to-flame",
  "from-night via-plum to-ember",
  "from-ember via-sun to-blush",
];

export function ArtPanel({ label, seed = 0, className = "" }: { label?: string; seed?: number; className?: string }) {
  const p = palettes[Math.abs(seed) % palettes.length];
  return (
    <div className={`grain relative h-full w-full overflow-hidden bg-gradient-to-br ${p} ${className}`}>
      <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/20 blur-2xl" />
      <div className="absolute bottom-[-30%] left-[-10%] h-72 w-72 rounded-full bg-night/25 blur-3xl" />
      <FlameMark className="absolute right-5 top-5 h-10 w-10 opacity-80 animate-floaty" />
      {label && <span className="absolute bottom-4 left-5 text-xs font-semibold uppercase tracking-[.2em] text-white/90">{label}</span>}
    </div>
  );
}

export function Photo({ slot, src, alt, className = "", seed = 0, showCaption = false }: { slot?: string; src?: string; alt?: string; className?: string; seed?: number; showCaption?: boolean }) {
  const entry = slot ? imagery[slot] : undefined;
  const url = src ?? entry?.src;
  const caption = alt ?? entry?.caption ?? "";
  const [failed, setFailed] = useState(!url);
  return (
    <div className={`relative overflow-hidden ${className}`}>
      {failed ? (
        <ArtPanel label={caption} seed={seed} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt={caption} onError={() => setFailed(true)} className="absolute inset-0 h-full w-full object-cover object-[center_30%]" loading="lazy" />
      )}
      {showCaption && !failed && caption && (
        <span className="absolute bottom-3 left-3 rounded-full bg-night/70 px-3 py-1 text-xs text-white backdrop-blur">{caption}</span>
      )}
    </div>
  );
}
