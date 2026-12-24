"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Menu, X, Sparkles } from "lucide-react";
import { nav, site } from "@/lib/content";
import { Logo } from "./Logo";

export default function Header() {
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const app = path.startsWith("/portal") || path.startsWith("/admin") || path.startsWith("/apply");

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useEffect(() => { setOpen(false); setMega(false); }, [path]);

  const solid = scrolled || app || open;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {!app && (
        <div className={`hidden bg-night text-white/70 transition-all md:block ${scrolled ? "h-0 overflow-hidden" : "h-9"}`}>
          <div className="wrap flex h-9 items-center justify-between text-xs">
            <span className="flex items-center gap-2"><Sparkles className="h-3.5 w-3.5 text-sun" /> Discover Me fellowship: applications are open for teens aged 12–19</span>
            <span className="flex items-center gap-5">
              <a href={site.facebook} target="_blank" rel="noreferrer" className="hover:text-white">Facebook</a>
              <Link href="/portal" className="hover:text-white">Fellow login</Link>
              <Link href="/donate" className="font-semibold text-sun hover:text-white">Give</Link>
            </span>
          </div>
        </div>
      )}
      <div className={`transition-all duration-300 ${solid ? "bg-cream/90 shadow-[0_1px_0_rgba(0,0,0,.06)] backdrop-blur-xl" : "bg-transparent"}`}>
        <div className="wrap flex h-[4.5rem] items-center justify-between">
          <Link href="/" aria-label="Radiant Youth International home"><Logo light={!solid} /></Link>
          <nav className="hidden items-center gap-1 lg:flex">
            {nav.map((n) =>
              n.children ? (
                <div key={n.href} className="relative" onMouseEnter={() => setMega(true)} onMouseLeave={() => setMega(false)}>
                  <Link href={n.href} className={`flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium ${solid ? "text-ink hover:bg-night/5" : "text-white/85 hover:text-white"}`}>
                    {n.label} <ChevronDown className="h-3.5 w-3.5" />
                  </Link>
                  <AnimatePresence>
                    {mega && (
                      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: .18 }}
                        className="absolute left-1/2 top-full w-[34rem] -translate-x-1/2 pt-3">
                        <div className="card grid grid-cols-2 gap-1 p-3 shadow-2xl">
                          {n.children.map((c) => (
                            <Link key={c.href} href={c.href} className="rounded-xl p-3 hover:bg-blush/60">
                              <span className="block text-sm font-semibold text-night">{c.label}</span>
                              <span className="mt-0.5 block text-xs text-mute">{c.desc}</span>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link key={n.href} href={n.href}
                  className={`relative rounded-full px-3.5 py-2 text-sm font-medium ${solid ? "text-ink hover:bg-night/5" : "text-white/85 hover:text-white"} ${path.startsWith(n.href) ? "after:absolute after:inset-x-4 after:-bottom-0.5 after:h-0.5 after:rounded after:bg-ember" : ""}`}>
                  {n.label}
                  {n.flagship && <span className="ml-1.5 rounded-full bg-sun px-1.5 py-0.5 text-[.6rem] font-bold uppercase text-night">New</span>}
                </Link>
              ),
            )}
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/apply" className="radiant-bg hidden rounded-full px-5 py-2.5 text-sm font-semibold text-white sm:inline-block">Apply now</Link>
            <button onClick={() => setOpen(!open)} className={`rounded-full p-2 lg:hidden ${solid ? "text-night" : "text-white"}`} aria-label="Menu">
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden lg:hidden">
              <div className="wrap flex flex-col gap-1 pb-6">
                {nav.map((n) => (
                  <Link key={n.href} href={n.href} className="rounded-xl px-3 py-3 text-base font-medium text-night hover:bg-night/5">{n.label}</Link>
                ))}
                <Link href="/donate" className="rounded-xl px-3 py-3 text-base font-medium text-night hover:bg-night/5">Give</Link>
                <Link href="/portal" className="rounded-xl px-3 py-3 text-base font-medium text-night hover:bg-night/5">Fellow login</Link>
                <Link href="/apply" className="radiant-bg mt-2 rounded-full px-5 py-3 text-center font-semibold text-white">Apply for Discover Me</Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
