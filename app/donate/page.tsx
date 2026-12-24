import PublicForm from "@/components/PublicForm";
import { PageHero, SectionHead } from "@/components/ui";

export const metadata = { title: "Give" };

const tiers = [
  { a: "₦5,000", t: "One digital workbook", d: "Gives a teen their own Discover Me workbook." },
  { a: "₦12,000", t: "One printed workbook", d: "A printed workbook for a teen to keep." },
  { a: "₦25,000", t: "Outreach food packs", d: "Food packs for families at our community outreach." },
  { a: "₦100,000", t: "Sponsor a mentorship circle", d: "Training and materials for one mentor and ten teens." },
  { a: "Custom", t: "School-fee sponsorship", d: "Through the sponsorship gateway, after a teen finishes mentorship." },
  { a: "Custom", t: "SHINE Conference", d: "Venue, meals, transport and materials for teens." },
];

export default function Donate() {
  return (
    <>
      <PageHero eyebrow="Give" title={<>Your gift helps <span className="radiant-text">teenagers grow</span></>} intro="Every naira goes into programmes for teens: workbooks, outreaches, mentorship, SHINE and school-fee sponsorship. Donors receive updates on what their gifts achieved." />
      <section className="wrap py-24">
        <div className="grid gap-4 md:grid-cols-3">
          {tiers.map((t, n) => (
            <div key={t.t} className="card p-7" data-anim data-delay={(n % 3) * 70}>
              <p className="display radiant-text text-4xl font-semibold">{t.a}</p>
              <p className="mt-3 font-semibold text-night">{t.t}</p>
              <p className="mt-1 text-sm text-mute">{t.d}</p>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-blush/50 py-24">
        <div className="wrap grid gap-12 md:grid-cols-[1fr_1.3fr]">
          <div>
            <SectionHead eyebrow="Make a pledge" title="Tell us how you'd like to give" intro="Send your pledge and our finance team will reply with bank transfer details and a receipt. You can give once, monthly, or sponsor a specific programme." />
          </div>
          <PublicForm collectionName="pledges" submitLabel="Send pledge" success="Thank you for your generosity! We'll send you payment details and a receipt by email."
            fields={[
              { name: "name", label: "Full name", required: true, half: true },
              { name: "email", label: "Email", type: "email", required: true, half: true },
              { name: "phone", label: "Phone", type: "tel", half: true },
              { name: "amount", label: "Amount (₦)", type: "number", required: true, half: true },
              { name: "frequency", label: "Frequency", type: "select", options: ["One-time", "Monthly", "Quarterly", "Yearly"], required: true, half: true },
              { name: "designation", label: "Designate to", type: "select", options: ["Where most needed", "Discover Me workbooks", "Mentorship", "SHINE Conference", "Community outreach", "School-fee sponsorship"], required: true, half: true },
              { name: "note", label: "Note (optional)", type: "textarea" },
              { name: "anonymous", label: "Please keep my gift anonymous", type: "checkbox" },
            ]} />
        </div>
      </section>
    </>
  );
}
