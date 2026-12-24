import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";

export function Btn({ href, children, variant = "primary", className = "" }: { href: string; children: ReactNode; variant?: "primary" | "ghost" | "light" | "dark"; className?: string }) {
  const styles = {
    primary: "radiant-bg text-white shadow-[0_10px_30px_-10px_rgba(229,67,42,.7)] hover:shadow-[0_14px_36px_-10px_rgba(229,67,42,.85)]",
    ghost: "border border-night/15 text-night hover:border-night/40 bg-white/60",
    light: "bg-white text-night hover:bg-cream",
    dark: "bg-night text-white hover:bg-night-2",
  }[variant];
  return (
    <Link href={href} className={`group inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all ${styles} ${className}`}>
      {children}
      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
    </Link>
  );
}

export function SectionHead({ eyebrow, title, intro, light = false, center = false }: { eyebrow: string; title: ReactNode; intro?: ReactNode; light?: boolean; center?: boolean }) {
  return (
    <div className={`max-w-3xl ${center ? "mx-auto text-center" : ""}`} data-anim>
      <p className={`eyebrow ${light ? "text-sun" : "text-flame"}`}>{eyebrow}</p>
      <h2 className={`display mt-3 text-3xl font-medium leading-[1.08] md:text-5xl ${light ? "text-white" : "text-night"}`}>{title}</h2>
      {intro && <p className={`mt-5 text-base leading-relaxed md:text-lg ${light ? "text-white/70" : "text-mute"}`}>{intro}</p>}
    </div>
  );
}

export function PageHero({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: ReactNode; children?: ReactNode }) {
  return (
    <section className="grain relative overflow-hidden bg-night pb-20 pt-36 text-white md:pb-28 md:pt-44">
      <div className="pointer-events-none absolute -right-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-ember/30 blur-[120px] animate-glow" />
      <div className="pointer-events-none absolute -bottom-52 -left-32 h-[28rem] w-[28rem] rounded-full bg-plum/70 blur-[110px]" />
      <div className="wrap relative">
        <p className="eyebrow text-sun" data-anim>{eyebrow}</p>
        <h1 className="display mt-4 max-w-4xl text-4xl font-medium leading-[1.04] md:text-7xl" data-anim data-delay="80">{title}</h1>
        {intro && <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70" data-anim data-delay="160">{intro}</p>}
        {children && <div className="mt-9" data-anim data-delay="240">{children}</div>}
      </div>
    </section>
  );
}

export function CtaBand({ title, body, href, cta, secondary }: { title: ReactNode; body: string; href: string; cta: string; secondary?: { href: string; label: string } }) {
  return (
    <section className="wrap py-20">
      <div className="radiant-bg grain relative overflow-hidden rounded-[2rem] px-8 py-14 text-white md:px-16 md:py-20" data-anim>
        <div className="pointer-events-none absolute -right-16 -top-24 h-80 w-80 rounded-full bg-white/15 blur-3xl" />
        <div className="relative grid items-end gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <h2 className="display text-3xl font-medium leading-tight md:text-5xl">{title}</h2>
            <p className="mt-4 max-w-xl text-white/85">{body}</p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <Btn href={href} variant="dark">{cta}</Btn>
            {secondary && <Btn href={secondary.href} variant="light">{secondary.label}</Btn>}
          </div>
        </div>
      </div>
    </section>
  );
}
