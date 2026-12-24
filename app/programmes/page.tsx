import { Check } from "lucide-react";
import { Photo } from "@/components/Photo";
import { Btn, CtaBand, PageHero } from "@/components/ui";
import { programmes } from "@/lib/content";

export const metadata = { title: "What we do" };

export default function Programmes() {
  return (
    <>
      <PageHero eyebrow="What we do" title={<>Our programmes, <span className="radiant-text">all year round</span></>} intro="Each programme does one job: it helps teens discover who they are and grow into it. They also lead into each other, so a teen met at a school outreach can join a mentorship circle, the Discover Me fellowship and SHINE.">
        <div className="flex flex-wrap gap-2">
          {programmes.map((p) => <a key={p.id} href={`#${p.id}`} className="rounded-full border border-white/20 px-4 py-2 text-sm text-white/80 hover:border-sun hover:text-white">{p.title}</a>)}
        </div>
      </PageHero>

      <div className="wrap py-12">
        {programmes.map((p, n) => (
          <section key={p.id} id={p.id} className="grid scroll-mt-28 items-center gap-10 border-b border-line py-16 last:border-0 md:grid-cols-2 md:gap-16">
            <div className={n % 2 ? "md:order-2" : ""} data-anim>
              <Photo slot={p.photo} seed={n} className="aspect-[5/4] rounded-[2rem]" />
            </div>
            <div data-anim data-delay="100">
              <p className="eyebrow text-ember">{p.kicker}</p>
              <h2 className="display mt-3 text-4xl font-medium text-night md:text-5xl">{p.title}</h2>
              <p className="mt-5 text-lg leading-relaxed text-mute">{p.body}</p>
              <ul className="mt-6 space-y-2.5">
                {p.points.map((x) => <li key={x} className="flex items-start gap-3 text-night"><Check className="mt-0.5 h-5 w-5 shrink-0 text-flame" />{x}</li>)}
              </ul>
              {p.id === "mentorship" && <div className="mt-8"><Btn href="/get-involved#volunteer" variant="ghost">Become a mentor</Btn></div>}
              {p.id === "sponsorship" && <div className="mt-8"><Btn href="/donate" variant="ghost">Sponsor a teen</Btn></div>}
              {p.id === "prayer" && <div className="mt-8"><Btn href="/contact?topic=prayer" variant="ghost">Send a prayer request</Btn></div>}
              {p.id === "outreach" && <div className="mt-8"><Btn href="/contact?topic=school" variant="ghost">Invite us to your school</Btn></div>}
            </div>
          </section>
        ))}
      </div>

      <CtaBand title="The best place to start: Discover Me" body="Our flagship identity fellowship for teens aged 12–19: eight live modules, a workbook and a graduation showcase." href="/discover-me" cta="Explore the fellowship" secondary={{ href: "/apply", label: "Apply" }} />
    </>
  );
}
