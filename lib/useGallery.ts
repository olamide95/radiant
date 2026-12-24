"use client";
import { useEffect, useState } from "react";
import { collection, getDocs, orderBy, query, where, limit } from "firebase/firestore";
import { db, firebaseReady } from "./firebase";

export interface GalleryItem { id: string; url: string; caption: string; album: string; }

export function useGallery(album?: string, max = 24) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  useEffect(() => {
    if (!firebaseReady) return;
    const base = collection(db(), "gallery");
    const q = album
      ? query(base, where("album", "==", album), orderBy("createdAt", "desc"), limit(max))
      : query(base, orderBy("createdAt", "desc"), limit(max));
    getDocs(q)
      .then((s) => setItems(s.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, "id">) }))))
      .catch(() => setItems([]));
  }, [album, max]);
  return items;
}
