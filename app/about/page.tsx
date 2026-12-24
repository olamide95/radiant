import { Photo } from "@/components/Photo";
import { Btn, CtaBand, PageHero, SectionHead } from "@/components/ui";
import { leadershipRoles, mission, site, values, vision } from "@/lib/content";

export const metadata = { title: "About us" };

export default function About() {
  return (
    <>
      <PageHero eyebrow="About Radiant Youth International" title={<>We believe every teenager carries a <span className="radiant-text">light.</span></>} intro="Radiant Youth International is a non-profit organisation that works with teenagers through schools, communities, mentorship, conferences and media, so that they grow into confident, purposeful young people." />

      <section className="wrap grid items-center gap-14 py-24 md:grid-cols-2">
        <Photo slot="about" seed={2} className="aspect-[4/5] rounded-[2rem]" />
        <div data-anim>
          <p className="eyebrow text-flame">Our story</p>
          <h2 className="display mt-3 text-4xl font-medium leading-tight text-night md:text-5xl">Started by a love for teenagers and the people raising them</h2>
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-mute">
            <p>Many teenagers today grow up surrounded by noise: comparison online, pressure from friends, uncertainty about the future, and too few adults who really listen. We started Radiant Youth to be some of those adults.</p>
            <p>What began as conversations with teens and parents has grown into school outreaches, mentorship circles, a yearly SHINE Conference, skills workshops, a prayer team, and now our flagship Discover Me fellowship.</p>
            <p>Our work is about identity, confidence and purpose. We want teens to know who they are, what they value and where they are going.</p>
          </div>
        </div>
      </section>

      <section className="bg-night py-24 text-white">
        <div className="wrap grid gap-6 md:grid-cols-2">
          <div className="rounded-3xl border border-white/10 p-10" data-anim>
            <p className="eyebrow text-sun">Mission</p>
            <p className="display mt-4 text-3xl leading-snug">{mission}</p>
          </div>
          <div className="rounded-3xl border border-white/10 p-10" data-anim data-delay="100">
            <p className="eyebrow text-sun">Vision</p>
            <p className="display mt-4 text-3xl leading-snug">{vision}</p>
          </div>
        </div>
      </section>

      <section className="wrap py-24">
        <SectionHead eyebrow="Our values" title="What guides us" />
        <ol className="mt-12 divide-y divide-line border-y border-line">
          {values.map((v, n) => (
            <li key={v.t} className="grid gap-2 py-7 md:grid-cols-[6rem_16rem_1fr] md:items-baseline" data-anim>
              <span className="display text-3xl text-flame">0{n + 1}</span>
              <span className="display text-2xl text-night">{v.t}</span>
              <span className="text-mute">{v.d}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-blush/50 py-24">
        <div className="wrap grid gap-14 md:grid-cols-[1fr_1.3fr]">
          <div data-anim>
            <Photo slot="founder" seed={0} className="aspect-square rounded-[2rem]" />
            <p className="display mt-5 text-2xl text-night">{site.founder}</p>
            <p className="text-sm text-mute">Founder · author of the Discover Me blueprint</p>
          </div>
          <div>
            <SectionHead eyebrow="Leadership & structure" title="A team built for safe, steady growth" intro="Radiant Youth is overseen by a Board of Trustees and run by a small leadership team with screened volunteers. Every mentor and facilitator is interviewed, serves a one-month trial and completes safeguarding training." />
            <div className="mt-10 grid grid-cols-2 gap-3">
              {leadershipRoles.map((r) => (
                <div key={r} className="rounded-2xl bg-white p-4 text-sm font-medium text-night" data-anim>{r}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <CtaBand title="Walk with us" body="Volunteer as a mentor, partner as a school or organisation, or give so more teens can take part." href="/get-involved" cta="Get involved" secondary={{ href: "/donate", label: "Give" }} />
    </>
  );
}
