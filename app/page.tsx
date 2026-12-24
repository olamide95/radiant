import Link from "next/link";
import { ArrowUpRight, Compass, Gem, HeartHandshake, Mic2, ShieldCheck } from "lucide-react";
import HeroCarousel from "@/components/HeroCarousel";
import GalleryStrip from "@/components/GalleryStrip";
import { Photo } from "@/components/Photo";
import { Btn, CtaBand, SectionHead } from "@/components/ui";
import { articles, discoverMe, impactFacts, mission, programmes, shine, vision } from "@/lib/content";

export default function Home() {
  return (
    <>
      <HeroCarousel />

      {/* Mission */}
      <section className="wrap grid gap-12 py-24 md:grid-cols-[1fr_1.1fr] md:py-32">
        <div data-anim>
          <p className="eyebrow text-flame">Who we are</p>
          <h2 className="display mt-3 text-4xl font-medium leading-[1.06] text-night md:text-6xl">
            We help teenagers find their light <span className="radiant-text">and let it shine.</span>
          </h2>
        </div>
        <div className="space-y-6 text-lg leading-relaxed text-mute" data-anim data-delay="120">
          <p>{mission}</p>
          <p>{vision}</p>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line pt-0 md:grid-cols-4">
            {impactFacts.map((f) => (
              <div key={f.l} className="bg-cream p-5">
                <p className="display text-3xl font-semibold text-night">{f.n}</p>
                <p className="mt-1 text-xs leading-snug text-mute">{f.l}</p>
              </div>
            ))}
          </div>
          <Btn href="/about" variant="ghost">Our story</Btn>
        </div>
      </section>

      {/* Flagship */}
      <section className="grain relative overflow-hidden bg-night py-24 text-white md:py-32">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[30rem] w-[60rem] -translate-x-1/2 rounded-full bg-ember/25 blur-[140px]" />
        <div className="wrap relative">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead light eyebrow="Flagship · new for 2027" title={<>Discover Me: <span className="radiant-text">the identity fellowship</span> for teens</>} intro={discoverMe.strap + ". Eight live online modules, small breakout groups with trained facilitators, a workbook, and a graduation showcase."} />
            <div className="flex gap-3" data-anim><Btn href="/apply">Apply now</Btn><Btn href="/discover-me" variant="light">See the journey</Btn></div>
          </div>

          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {discoverMe.questions.map((q, n) => (
              <div key={q} className="rounded-3xl border border-white/10 bg-white/[.04] p-8 backdrop-blur" data-anim data-delay={n * 90}>
                <span className="display text-6xl font-semibold text-white/15">0{n + 1}</span>
                <p className="display mt-4 text-3xl">{q}</p>
              </div>
            ))}
          </div>

          <div className="mt-14 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 md:grid-cols-4">
            {discoverMe.modules.map((m) => (
              <div key={m.n} className="bg-night p-6 transition-colors hover:bg-night-2" data-anim data-delay={m.n * 40}>
                <p className="text-xs font-semibold text-sun">Module {m.n}</p>
                <p className="mt-2 font-semibold">{m.t}</p>
                <p className="mt-1.5 text-sm text-white/55">{m.d}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-white/60" data-anim>&ldquo;{discoverMe.promise}&rdquo;</p>
        </div>
      </section>

      {/* Programmes */}
      <section className="wrap py-24 md:py-32">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead eyebrow="What we do" title="Our work with teens, all year" intro="Schools, communities, mentorship circles, skills workshops, prayer and media, all with the same aim: young people who know who they are and live it out." />
          <div data-anim><Btn href="/programmes" variant="ghost">All programmes</Btn></div>
        </div>
        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {programmes.slice(0, 6).map((p, n) => (
            <Link key={p.id} href={`/programmes#${p.id}`} className="card group overflow-hidden transition-shadow hover:shadow-xl" data-anim data-delay={(n % 3) * 80}>
              <Photo slot={p.photo} seed={n} className="aspect-[4/3]" />
              <div className="p-6">
                <p className="eyebrow text-ember">{p.kicker}</p>
                <div className="mt-2 flex items-start justify-between gap-3">
                  <h3 className="display text-2xl text-night">{p.title}</h3>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-mute transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-flame" />
                </div>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-mute">{p.body}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SHINE */}
      <section className="bg-blush/50 py-24 md:py-32">
        <div className="wrap">
          <div className="grid items-end gap-8 md:grid-cols-2">
            <SectionHead eyebrow={`SHINE Conference ${shine.latest.year} · ${shine.latest.theme}`} title={<>A day for teens to learn, speak and <span className="radiant-text">shine.</span></>} intro={shine.about} />
            <div className="grid grid-cols-2 gap-3" data-anim>
              {shine.pillars.map((p) => (
                <div key={p.t} className="rounded-2xl bg-white p-5">
                  <p className="font-semibold text-night">{p.t}</p>
                  <p className="mt-1 text-sm text-mute">{p.d}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-12"><GalleryStrip album="shine" fallback={["shine1", "shine2", "shine3", "shine4", "shine5", "shine6"]} /></div>
          <div className="mt-10 flex flex-wrap gap-3" data-anim>
            <Btn href="/shine">The SHINE programme</Btn>
            <Btn href="/shine#register" variant="ghost">Register interest for {shine.next.year}</Btn>
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="wrap py-24 md:py-32">
        <SectionHead center eyebrow="Our approach" title="How we work with teens" />
        <div className="mt-14 grid gap-5 md:grid-cols-5">
          {[
            { i: Compass, t: "Identity first", d: "We start with who a teen is, not only what they do." },
            { i: Gem, t: "Strengths-based", d: "We look for strengths and build on them." },
            { i: HeartHandshake, t: "Parents as partners", d: "Families are informed, involved and invited." },
            { i: Mic2, t: "Teen voice", d: "Teens speak, lead, serve and teach each other." },
            { i: ShieldCheck, t: "Safe by design", d: "Two adults in every room, consent and data care." },
          ].map((x, n) => (
            <div key={x.t} className="rounded-3xl border border-line p-6" data-anim data-delay={n * 60}>
              <x.i className="h-7 w-7 text-flame" />
              <p className="mt-5 font-semibold text-night">{x.t}</p>
              <p className="mt-1.5 text-sm text-mute">{x.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Parents */}
      <section className="wrap pb-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHead eyebrow="Parents' corner" title="Conversations about raising teenagers" />
          <div data-anim><Btn href="/parents" variant="ghost">All articles</Btn></div>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {articles.map((a, n) => (
            <Link key={a.slug} href={`/parents/${a.slug}`} className="group rounded-3xl bg-night p-8 text-white transition-transform hover:-translate-y-1" data-anim data-delay={n * 80}>
              <p className="text-xs text-white/50">{new Date(a.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
              <h3 className="display mt-3 text-2xl leading-snug md:text-3xl">{a.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/65">{a.summary}</p>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-sun">Read <ArrowUpRight className="h-4 w-4" /></span>
            </Link>
          ))}
        </div>
      </section>

      <CtaBand title="Know a teenager who needs this?" body="Applications for the Discover Me fellowship are open to teens aged 12–19. A parent or guardian must give consent for every teen under 18." href="/apply" cta="Start an application" secondary={{ href: "/get-involved", label: "Volunteer or give" }} />
    </>
  );
}
