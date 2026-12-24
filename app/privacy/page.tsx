import { PageHero } from "@/components/ui";
import { discoverMe } from "@/lib/content";

export const metadata = { title: "Privacy & safeguarding" };

export default function Privacy() {
  return (
    <>
      <PageHero eyebrow="Policies" title="Privacy & safeguarding" intro="How we protect teenagers and their personal data." />
      <section className="wrap max-w-3xl space-y-8 py-20 text-lg leading-relaxed text-ink/85">
        <div><h2 className="display text-3xl text-night">Safeguarding</h2><ul className="mt-4 list-disc space-y-2 pl-6">{discoverMe.safeguarding.map((s) => <li key={s}>{s}</li>)}</ul></div>
        <div><h2 className="display text-3xl text-night">What we collect</h2><p className="mt-3">For fellowship applicants: name, contact details, age, school and class, location, answers to the statement of purpose, and parent or guardian contact and consent. For fellows: attendance, workbook submissions and the profile details they choose to give us.</p></div>
        <div><h2 className="display text-3xl text-night">How we use it</h2><p className="mt-3">Only to run our programmes: reviewing applications, contacting families, organising sessions, tracking progress and issuing certificates. We never sell personal data. Access is limited to authorised staff.</p></div>
        <div><h2 className="display text-3xl text-night">Retention & your rights</h2><p className="mt-3">Fellowship data is deleted 12 months after the programme ends, unless a family asks us to keep it for alumni programmes. Under the Nigeria Data Protection Act 2023, you can ask to see, correct or delete your data at any time by contacting us.</p></div>
      </section>
    </>
  );
}
