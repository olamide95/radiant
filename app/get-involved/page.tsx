import { HandHeart, HeartHandshake, School, Sparkles } from "lucide-react";
import PublicForm from "@/components/PublicForm";
import { Btn, PageHero, SectionHead } from "@/components/ui";
import { onboarding, volunteerRoles } from "@/lib/content";

export const metadata = { title: "Get involved" };

export default function GetInvolved() {
  return (
    <>
      <PageHero eyebrow="Get involved" title={<>Lend your light to <span className="radiant-text">a teenager</span></>} intro="Mentor, facilitate, pray, serve at outreaches, partner as a school or organisation, or give. There is a place for you." />
      <section className="wrap grid gap-5 py-24 md:grid-cols-4">
        {[
          { i: Sparkles, t: "Volunteer", d: "Mentor, facilitate breakouts, serve at SHINE or outreaches.", h: "#volunteer" },
          { i: School, t: "Schools", d: "Invite us for an outreach or a Discover Me masterclass.", h: "/contact?topic=school" },
          { i: HeartHandshake, t: "Partner", d: "Churches, companies and NGOs: co-host, sponsor or fund.", h: "#partner" },
          { i: HandHeart, t: "Give", d: "Fund workbooks, outreach food packs and school-fee sponsorships.", h: "/donate" },
        ].map((x, n) => (
          <a key={x.t} href={x.h} className="card group p-7 transition-shadow hover:shadow-xl" data-anim data-delay={n * 70}>
            <x.i className="h-8 w-8 text-flame" />
            <p className="display mt-5 text-2xl text-night">{x.t}</p>
            <p className="mt-2 text-sm text-mute">{x.d}</p>
          </a>
        ))}
      </section>

      <section id="volunteer" className="scroll-mt-24 bg-blush/50 py-24">
        <div className="wrap grid gap-12 md:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHead eyebrow="Volunteer & mentor" title="Join the team" intro="All volunteers who work with teens go through the same onboarding:" />
            <ol className="mt-8 space-y-3">
              {onboarding.map((o, n) => (
                <li key={o.t} className="flex gap-4 rounded-2xl bg-white p-4" data-anim>
                  <span className="radiant-bg grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold text-white">{n + 1}</span>
                  <span><span className="font-semibold text-night">{o.t}</span><span className="block text-sm text-mute">{o.d}</span></span>
                </li>
              ))}
            </ol>
          </div>
          <PublicForm collectionName="volunteers" submitLabel="Submit application" success="Thank you for offering to serve! Our volunteer lead will contact you to arrange a conversation."
            fields={[
              { name: "name", label: "Full name", required: true, half: true },
              { name: "email", label: "Email", type: "email", required: true, half: true },
              { name: "phone", label: "Phone / WhatsApp", type: "tel", required: true, half: true },
              { name: "city", label: "City & country", required: true, half: true },
              { name: "role", label: "Role you're interested in", type: "select", options: volunteerRoles, required: true, half: true },
              { name: "availability", label: "Availability", type: "select", options: ["1–2 hours a week", "2–4 hours a week", "Events only", "Flexible"], required: true, half: true },
              { name: "occupation", label: "Occupation / field of study", half: true },
              { name: "church", label: "Church / community (optional)", half: true },
              { name: "motivation", label: "Why do you want to work with teenagers?", type: "textarea", required: true },
              { name: "experience", label: "Any experience with young people?", type: "textarea" },
              { name: "safeguardingConsent", label: "I understand that volunteers who work with minors go through reference checks and safeguarding training.", type: "checkbox", required: true },
            ]} />
        </div>
      </section>

      <section id="partner" className="wrap scroll-mt-24 grid gap-12 py-24 md:grid-cols-[1fr_1.3fr]">
        <div>
          <SectionHead eyebrow="Partner with us" title="Schools, churches, companies & foundations" intro="Co-host an outreach, sponsor SHINE, fund a Discover Me cohort, offer skills training, or open your venue. Sponsors receive impact reports from our M&E." />
          <div className="mt-8" data-anim><Btn href="/donate" variant="ghost">Ways to give</Btn></div>
        </div>
        <PublicForm collectionName="partners" submitLabel="Start a conversation"
          fields={[
            { name: "organisation", label: "Organisation", required: true, half: true },
            { name: "name", label: "Contact person", required: true, half: true },
            { name: "email", label: "Email", type: "email", required: true, half: true },
            { name: "phone", label: "Phone", type: "tel", half: true },
            { name: "interest", label: "Partnership interest", type: "select", options: ["Sponsor SHINE Conference", "Fund a Discover Me cohort", "School outreach / masterclass", "Skills training", "Sponsorship gateway (school fees)", "Venue / in-kind", "Other"], required: true },
            { name: "message", label: "Tell us more", type: "textarea" },
          ]} />
      </section>
    </>
  );
}
