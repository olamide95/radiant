"use client";
import { useGallery } from "@/lib/useGallery";
import { Photo } from "./Photo";

export default function GalleryStrip({ album, fallback }: { album?: string; fallback: string[] }) {
  const items = useGallery(album, 12);
  const list = items.length ? items.map((g) => ({ key: g.id, src: g.url, alt: g.caption })) : fallback.map((slot) => ({ key: slot, slot }));
  return (
    <div className="grid auto-rows-[11rem] grid-cols-2 gap-3 md:auto-rows-[14rem] md:grid-cols-4">
      {list.slice(0, 6).map((p, n) => (
        <div key={p.key} className={`overflow-hidden rounded-2xl ${n === 0 ? "col-span-2 row-span-2" : ""} ${n >= 3 ? "md:col-span-2" : ""}`} data-anim data-delay={n * 60}>
          <Photo {...("slot" in p ? { slot: p.slot } : { src: p.src, alt: p.alt })} seed={n} showCaption className="h-full w-full transition-transform duration-700 hover:scale-[1.03]" />
        </div>
      ))}
    </div>
  );
}
