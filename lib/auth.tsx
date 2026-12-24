"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db, firebaseReady } from "./firebase";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!firebaseReady) { setLoading(false); return; }
    return onAuthStateChanged(auth(), async (u) => {
      setUser(u);
      if (u) {
        try { setIsAdmin((await getDoc(doc(db(), "admins", u.uid))).exists()); } catch { setIsAdmin(false); }
      } else setIsAdmin(false);
      setLoading(false);
    });
  }, []);
  return { user, isAdmin, loading };
}

export function wordCount(s: string) { return s.trim().split(/\s+/).filter(Boolean).length; }
export function fmtDate(v: unknown) {
  const d = v && typeof v === "object" && "toDate" in (v as object) ? (v as { toDate: () => Date }).toDate() : typeof v === "string" ? new Date(v) : null;
  return d && !isNaN(d.getTime()) ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";
}
