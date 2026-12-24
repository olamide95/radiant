import Link from "next/link";
import { site, mission } from "@/lib/content";
import { Logo } from "./Logo";

const cols = [
  { h: "Programmes", l: [["Discover Me fellowship", "/discover-me"], ["SHINE Conference", "/shine"], ["Mentorship", "/programmes#mentorship"], ["School outreach", "/programmes#outreach"], ["Skills empowerment", "/programmes#skills"]] },
  { h: "Get involved", l: [["Volunteer", "/get-involved#volunteer"], ["Become a mentor", "/get-involved#volunteer"], ["Partner with us", "/get-involved#partner"], ["Give", "/donate"], ["Prayer requests", "/contact?topic=prayer"]] },
  { h: "Organisation", l: [["About us", "/about"], ["Parents' corner", "/parents"], ["Contact", "/contact"], ["Fellow portal", "/portal"], ["Staff login", "/admin"]] },
];

export default function Footer() {
  return (
    <footer className="grain relative overflow-hidden bg-night text-white/70">
      <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-flame/20 blur-[120px]" />
      <div className="wrap relative grid gap-12 py-16 md:grid-cols-[1.3fr_repeat(3,1fr)]">
        <div>
          <Logo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed">{mission}</p>
          <div className="mt-6 flex gap-3 text-sm">
            <a href={site.facebook} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-4 py-2 hover:border-sun hover:text-white">Facebook</a>
            {site.instagram && <a href={site.instagram} target="_blank" rel="noreferrer" className="rounded-full border border-white/15 px-4 py-2 hover:border-sun hover:text-white">Instagram</a>}
          </div>
        </div>
        {cols.map((c) => (
          <div key={c.h}>
            <p className="eyebrow text-sun">{c.h}</p>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c.l.map(([t, h]) => <li key={t}><Link href={h} className="hover:text-white">{t}</Link></li>)}
            </ul>
          </div>
        ))}
      </div>
      <div className="wrap relative flex flex-col gap-2 border-t border-white/10 py-6 text-xs md:flex-row md:justify-between">
        <span>© {new Date().getFullYear()} {site.name}. A non-profit organisation.</span>
        <span>Personal data is handled in line with the Nigeria Data Protection Act 2023 · <Link href="/privacy" className="underline hover:text-white">Privacy & safeguarding</Link></span>
      </div>
    </footer>
  );
}
