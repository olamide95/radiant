import GalleryStrip from "@/components/GalleryStrip";
import PublicForm from "@/components/PublicForm";
import { Btn, PageHero, SectionHead } from "@/components/ui";
import { shine } from "@/lib/content";

export const metadata = { title: "SHINE Conference" };

export default function Shine() {
  return (
    <>
      <PageHero eyebrow={shine.strap} title={<><span className="radiant-text">SHINE</span> Conference</>} intro={shine.about}>
        <div className="flex flex-wrap gap-3"><Btn href="#register">Register interest for {shine.next.year}</Btn><Btn href="#programme" variant="light">The programme</Btn></div>
      </PageHero>

      <section className="wrap py-24">
        <div className="grid gap-5 md:grid-cols-4">
          {shine.pillars.map((p, n) => (
            <div key={p.t} className="card p-7" data-anim data-delay={n * 70}>
              <p className="display text-5xl text-flame/30">0{n + 1}</p>
              <p className="display mt-3 text-2xl text-night">{p.t}</p>
              <p className="mt-2 text-sm text-mute">{p.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-blush/50 py-24">
        <div className="wrap">
          <SectionHead eyebrow={`SHINE ${shine.latest.year} · ${shine.latest.month}`} title={<>Theme: <span className="radiant-text">{shine.latest.theme}</span></>} intro={shine.latest.note} />
          <div className="mt-12"><GalleryStrip album="shine" fallback={["shine1", "shine2", "shine3", "shine4", "shine5", "shine6"]} /></div>
        </div>
      </section>

      <section id="programme" className="wrap scroll-mt-24 py-24">
        <SectionHead eyebrow="Programme" title="What a SHINE day looks like" intro="Our usual running order. The full programme, speakers and theme are announced before each edition." />
        <ol className="mt-12 divide-y divide-line border-y border-line">
          {shine.programme.map((p) => (
            <li key={p.t} className="grid gap-1 py-5 md:grid-cols-[7rem_18rem_1fr] md:items-baseline" data-anim>
              <span className="font-mono text-sm text-ember">{p.time}</span>
              <span className="display text-xl text-night">{p.t}</span>
              <span className="text-mute">{p.d}</span>
            </li>
          ))}
        </ol>
      </section>

      <section id="register" className="grain relative scroll-mt-20 overflow-hidden bg-night py-24 text-white">
        <div className="pointer-events-none absolute -left-20 top-10 h-96 w-96 rounded-full bg-flame/25 blur-[120px]" />
        <div className="wrap relative grid gap-12 md:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHead light eyebrow={`SHINE ${shine.next.year}`} title="Be the first to know" intro={shine.next.note + " Schools and churches can register groups."} />
          </div>
          <div className="text-ink">
            <PublicForm collectionName="shineRegistrations" extra={{ edition: shine.next.year }} submitLabel="Register interest" success="You're on the list. We'll contact you as soon as SHINE dates are announced."
              fields={[
                { name: "name", label: "Your name", required: true, half: true },
                { name: "role", label: "I am a…", type: "select", options: ["Teen", "Parent / guardian", "Teacher / school", "Church / youth leader", "Sponsor / partner"], required: true, half: true },
                { name: "email", label: "Email", type: "email", required: true, half: true },
                { name: "phone", label: "Phone / WhatsApp", type: "tel", half: true },
                { name: "organisation", label: "School / church / organisation", half: true },
                { name: "count", label: "How many people?", type: "number", half: true },
                { name: "notes", label: "Anything else?", type: "textarea" },
              ]} />
          </div>
        </div>
      </section>
    </>
  );
}
