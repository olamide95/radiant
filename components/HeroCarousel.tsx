"use client";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Photo } from "./Photo";
import { Btn } from "./ui";

const slides = [
  { tab: "Discover Me", eyebrow: "Flagship fellowship · ages 12–19", title: <>Who am I, <em className="radiant-text not-italic">really?</em></>, body: "An eight-module online identity fellowship that helps teenagers find their strengths, their values and their next step.", cta: ["Apply for Discover Me", "/apply"], more: ["Explore the fellowship", "/discover-me"], slot: "heroDiscover", seed: 1 },
  { tab: "SHINE Conference", eyebrow: "Our yearly conference for teens", title: <>A day for teens to <em className="radiant-text not-italic">shine.</em></>, body: "Worship, keynotes, talks by teens, workshops and friendships. SHINE is where the year's programmes come together.", cta: ["Register interest for 2027", "/shine#register"], more: ["About SHINE", "/shine"], slot: "hero", seed: 0 },
  { tab: "Mentorship", eyebrow: "One mentor · ten mentees", title: <>No teenager should grow up <em className="radiant-text not-italic">alone.</em></>, body: "Trained mentors walk with small groups of teens through personal growth, employability, leadership and service.", cta: ["Become a mentor", "/get-involved#volunteer"], more: ["Our programmes", "/programmes"], slot: "heroMentor", seed: 2 },
];

const DURATION = 7000;

export default function HeroCarousel() {
  const [i, setI] = useState(0);
  const [key, setKey] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => { setI((x) => (x + 1) % slides.length); setKey((k) => k + 1); }, DURATION);
    return () => clearTimeout(t);
  }, [i, key]);
  const s = slides[i];

  return (
    <section className="grain relative min-h-[100svh] overflow-hidden bg-night text-white">
      <AnimatePresence mode="sync">
        <motion.div key={i} initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: [0.2, 0.7, 0.2, 1] }} className="absolute inset-0">
          <Photo slot={s.slot} seed={s.seed} className="h-full w-full" alt=" " />
        </motion.div>
      </AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-r from-night via-night/80 to-night/20" />
      <div className="absolute inset-0 bg-gradient-to-t from-night via-transparent to-night/40" />

      <div className="wrap relative flex min-h-[100svh] flex-col justify-end pb-10 pt-40">
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: .6 }} className="max-w-3xl">
            <p className="eyebrow text-sun">{s.eyebrow}</p>
            <h1 className="display mt-4 text-5xl font-medium leading-[1.02] md:text-[5.5rem]">{s.title}</h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">{s.body}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Btn href={s.cta[1]}>{s.cta[0]}</Btn>
              <Btn href={s.more[1]} variant="light">{s.more[0]}</Btn>
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="mt-16 grid grid-cols-3 gap-4 border-t border-white/15 pt-5">
          {slides.map((x, n) => (
            <button key={x.tab} onClick={() => { setI(n); setKey((k) => k + 1); }} className="text-left">
              <span className="relative block h-0.5 w-full overflow-hidden bg-white/15">
                {n === i && <motion.span key={key} className="radiant-bg absolute inset-y-0 left-0" initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: DURATION / 1000, ease: "linear" }} />}
                {n < i && <span className="absolute inset-0 bg-white/50" />}
              </span>
              <span className={`mt-3 block text-xs font-semibold uppercase tracking-[.18em] md:text-sm ${n === i ? "text-white" : "text-white/45"}`}>0{n + 1} · {x.tab}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
