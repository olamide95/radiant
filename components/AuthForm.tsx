"use client";
import { useState, type FormEvent } from "react";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { Loader2 } from "lucide-react";
import { auth, firebaseReady } from "@/lib/firebase";
import { FlameMark } from "./Logo";

export default function AuthForm({ title, sub }: { title: string; sub: string }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function login(e: FormEvent) {
    e.preventDefault(); setBusy(true); setMsg("");
    try { await signInWithEmailAndPassword(auth(), email.trim(), pw); }
    catch { setMsg("That email and password don't match. Try again or reset your password."); }
    setBusy(false);
  }
  async function reset() {
    if (!email) return setMsg("Enter your email first, then tap reset.");
    try { await sendPasswordResetEmail(auth(), email.trim()); setMsg("Check your email for a reset link."); }
    catch { setMsg("We couldn't send a reset link to that email."); }
  }

  return (
    <div className="grid min-h-[100svh] place-items-center bg-night px-5 pt-20">
      <form onSubmit={login} className="w-full max-w-md rounded-[2rem] bg-cream p-8 md:p-10">
        <FlameMark className="h-11 w-11" />
        <h1 className="display mt-5 text-3xl text-night">{title}</h1>
        <p className="mt-1 text-sm text-mute">{sub}</p>
        {!firebaseReady && <p className="mt-4 rounded-xl bg-amber-100 p-3 text-sm text-amber-900">Firebase isn&apos;t configured yet. Add the keys in .env.local.</p>}
        <label className="mt-6 block"><span className="label">Email</span><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="field" /></label>
        <label className="mt-4 block"><span className="label">Password</span><input type="password" required value={pw} onChange={(e) => setPw(e.target.value)} className="field" /></label>
        {msg && <p className="mt-4 text-sm text-flame">{msg}</p>}
        <button disabled={busy || !firebaseReady} className="radiant-bg mt-6 flex w-full items-center justify-center gap-2 rounded-full py-3 font-semibold text-white disabled:opacity-60">{busy && <Loader2 className="h-4 w-4 animate-spin" />} Log in</button>
        <button type="button" onClick={reset} className="mt-4 w-full text-center text-sm text-mute underline">Forgot password?</button>
      </form>
    </div>
  );
}
