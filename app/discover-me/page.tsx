import { Award, BookOpen, CalendarCheck, Check, ShieldCheck, Users } from "lucide-react";
import { Btn, CtaBand, PageHero, SectionHead } from "@/components/ui";
import { discoverMe as d } from "@/lib/content";

export const metadata = { title: "Discover Me fellowship", description: "An identity mentorship fellowship for teenagers aged 12–19." };

export default function DiscoverMe() {
  const total = d.masterclass.segments.reduce((a, s) => a + s.m, 0);
  return (
    <>
      <PageHero eyebrow="Flagship fellowship · ages 12–19" title={<>Discover Me: <span className="radiant-text">who am I, really?</span></>} intro={`${d.strap}. A guided journey through eight live online modules that helps teens answer three questions: who am I, what do I value, and where am I going?`}>
        <div className="flex flex-wrap items-center gap-3">
          <Btn href="/apply">Apply for the fellowship</Btn>
          <Btn href="#journey" variant="light">See the 8 modules</Btn>
        </div>
        <div className="mt-12 grid max-w-3xl grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 md:grid-cols-4">
          {[["8", "live modules"], ["90", "minutes each"], ["6 of 8", "to graduate"], ["2", "age tracks"]].map(([n, l]) => (
            <div key={l} className="bg-night/60 p-5 backdrop-blur"><p className="display text-3xl text-white">{n}</p><p className="text-xs text-white/55">{l}</p></div>
          ))}
        </div>
      </PageHero>

      {/* Tracks */}
      <section className="wrap py-24">
        <SectionHead eyebrow="Who it's for" title="Two tracks, built for their stage of life" intro={`Promise to every teen: "${d.promise}"`} />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          {d.tracks.map((t, n) => (
            <div key={t.id} className={`relative overflow-hidden rounded-[2rem] p-10 ${n ? "bg-night text-white" : "radiant-bg text-white"}`} data-anim data-delay={n * 100}>
              <p className="eyebrow text-white/70">Track {n + 1}</p>
              <p className="display mt-3 text-5xl">{t.name}</p>
              <p className="mt-1 text-lg text-white/80">Ages {t.ages}</p>
              <p className="mt-6 max-w-md text-white/80">{t.d}</p>
              <Users className="absolute -bottom-6 -right-6 h-40 w-40 text-white/10" />
            </div>
          ))}
        </div>
      </section>

      {/* Masterclass */}
      <section className="bg-blush/50 py-24">
        <div className="wrap grid gap-12 md:grid-cols-[1fr_1.4fr]">
          <div>
            <SectionHead eyebrow="Edition 1 · the opening masterclass" title={d.masterclass.title} intro={`${d.masterclass.length}. Every fellowship begins with this masterclass, which is also open as a stand-alone taster for schools and churches.`} />
            <div className="mt-8" data-anim><Btn href="/contact?topic=masterclass" variant="ghost">Host a masterclass</Btn></div>
          </div>
          <div className="card overflow-hidden" data-anim>
            {d.masterclass.segments.map((s, n) => (
              <div key={s.t} className="grid grid-cols-[3.5rem_1fr_auto] items-start gap-4 border-b border-line p-5 last:border-0">
                <span className="display text-2xl text-flame">{String(n + 1).padStart(2, "0")}</span>
                <div><p className="font-semibold text-night">{s.t}</p><p className="mt-0.5 text-sm text-mute">{s.d}</p></div>
                <span className="rounded-full bg-cream px-3 py-1 text-xs font-semibold text-mute">{s.m} min</span>
              </div>
            ))}
            <div className="flex justify-between bg-night px-5 py-4 text-sm text-white"><span>Total</span><span>{total} minutes</span></div>
          </div>
        </div>
      </section>

      {/* Journey */}
      <section id="journey" className="wrap scroll-mt-24 py-24">
        <SectionHead eyebrow="The 2027 journey" title="Eight modules, one confident teen" intro="One module at a time. Each builds on the one before, and each ends with a commitment teens carry into their week." />
        <div className="relative mt-14">
          <div className="absolute bottom-0 left-[1.15rem] top-0 w-px bg-gradient-to-b from-flame via-ember to-sun md:left-1/2" />
          {d.modules.map((m, n) => (
            <div key={m.n} className={`relative mb-8 grid gap-4 pl-14 md:grid-cols-2 md:pl-0 ${n % 2 ? "" : ""}`} data-anim>
              <span className="radiant-bg absolute left-0 top-1 grid h-9 w-9 place-items-center rounded-full text-sm font-bold text-white md:left-1/2 md:-translate-x-1/2">{m.n}</span>
              <div className={`card p-6 ${n % 2 ? "md:col-start-2 md:ml-12" : "md:mr-12 md:text-right"}`}>
                <p className="eyebrow text-ember">Module {m.n}</p>
                <p className="display mt-2 text-2xl text-night">{m.t}</p>
                <p className="mt-2 text-mute">{m.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rhythm */}
      <section className="grain relative overflow-hidden bg-night py-24 text-white">
        <div className="wrap relative">
          <SectionHead light eyebrow="Every session" title="The Discover Me rhythm" intro="Every 90-minute module follows the same pattern, so teens know what to expect and can settle in." />
          <div className="mt-12 grid grid-cols-2 gap-3 md:grid-cols-6">
            {d.rhythm.map((r, n) => (
              <div key={r.t} className="rounded-2xl border border-white/10 bg-white/[.04] p-5" data-anim data-delay={n * 60}>
                <p className="text-xs text-sun">{n + 1}</p>
                <p className="display mt-2 text-2xl">{r.t}</p>
                <p className="mt-2 text-sm text-white/60">{r.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Graduation, workbook, safeguarding */}
      <section className="wrap grid gap-5 py-24 md:grid-cols-3">
        <div className="card p-8" data-anim>
          <Award className="h-8 w-8 text-flame" />
          <p className="display mt-5 text-2xl text-night">Graduation</p>
          <ul className="mt-4 space-y-2.5 text-sm">{d.graduation.map((g) => <li key={g} className="flex gap-2.5"><Check className="h-4 w-4 shrink-0 text-flame" />{g}</li>)}</ul>
        </div>
        <div className="card p-8" data-anim data-delay="80">
          <BookOpen className="h-8 w-8 text-flame" />
          <p className="display mt-5 text-2xl text-night">The workbook</p>
          <p className="mt-3 text-sm text-mute">Every teen works through a Discover Me workbook: icebergs, strength maps, values sorts, their story, and their &ldquo;I am&rdquo; statement.</p>
          <div className="mt-5 space-y-2">{d.workbook.map((w) => <div key={w.t} className="flex justify-between rounded-xl bg-cream px-4 py-3 text-sm"><span>{w.t}</span><span className="font-semibold">{w.p}</span></div>)}</div>
          <p className="mt-3 text-xs text-mute">Workbook scholarships are available for families who need one.</p>
        </div>
        <div className="card p-8" data-anim data-delay="160">
          <ShieldCheck className="h-8 w-8 text-flame" />
          <p className="display mt-5 text-2xl text-night">Safeguarding</p>
          <ul className="mt-4 space-y-2.5 text-sm">{d.safeguarding.map((g) => <li key={g} className="flex gap-2.5"><Check className="h-4 w-4 shrink-0 text-flame" />{g}</li>)}</ul>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-blush/50 py-24">
        <div className="wrap">
          <SectionHead center eyebrow="From application to graduation" title="How the fellowship works" />
          <div className="mt-12 grid gap-4 md:grid-cols-5">
            {[
              ["Apply", "Teen applies online. A parent or guardian gives consent."],
              ["Review", "Our team reviews each application, and sometimes calls the family."],
              ["Enrol", "Accepted teens join a cohort and track and get their portal login."],
              ["Journey", "8 live modules, attendance tracked, workbook tasks submitted in the portal."],
              ["Graduate", "Showcase, certificate, and next steps into mentorship and service."],
            ].map(([t, x], n) => (
              <div key={t} className="rounded-2xl bg-white p-6" data-anim data-delay={n * 70}>
                <CalendarCheck className="h-6 w-6 text-ember" />
                <p className="mt-4 font-semibold text-night">{n + 1}. {t}</p>
                <p className="mt-1.5 text-sm text-mute">{x}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="wrap py-24">
        <SectionHead eyebrow="Questions" title="Parents & teens often ask" />
        <div className="mt-10 divide-y divide-line border-y border-line">
          {d.faqs.map((f) => (
            <details key={f.q} className="group py-6" data-anim>
              <summary className="flex cursor-pointer list-none items-center justify-between text-lg font-semibold text-night">{f.q}<span className="text-2xl text-flame transition-transform group-open:rotate-45">+</span></summary>
              <p className="mt-3 max-w-3xl text-mute">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <CtaBand title={<>Ready to discover <em>you</em>?</>} body="It takes about 15 minutes. Have a parent or guardian nearby for the consent step." href="/apply" cta="Start my application" secondary={{ href: "/portal", label: "I already applied" }} />
    </>
  );
}
