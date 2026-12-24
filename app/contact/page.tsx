import { Facebook, Mail, MapPin } from "lucide-react";
import PublicForm from "@/components/PublicForm";
import { PageHero } from "@/components/ui";
import { site } from "@/lib/content";

export const metadata = { title: "Contact" };

export default function Contact() {
  return (
    <>
      <PageHero eyebrow="Contact" title={<>Let&apos;s <span className="radiant-text">talk</span></>} intro="Questions about Discover Me, inviting us to your school, prayer requests, partnerships, or anything else." />
      <section className="wrap grid gap-12 py-24 md:grid-cols-[1fr_1.4fr]">
        <div className="space-y-4" data-anim>
          <a href={`mailto:${site.email}`} className="card flex items-center gap-4 p-6"><Mail className="h-6 w-6 text-flame" /><span><span className="block text-xs text-mute">Email</span>{site.email}</span></a>
          <a href={site.facebook} target="_blank" rel="noreferrer" className="card flex items-center gap-4 p-6"><Facebook className="h-6 w-6 text-flame" /><span><span className="block text-xs text-mute">Facebook</span>Radiant youth international</span></a>
          <div className="card flex items-center gap-4 p-6"><MapPin className="h-6 w-6 text-flame" /><span><span className="block text-xs text-mute">Where we work</span>{site.location}</span></div>
        </div>
        <PublicForm collectionName="enquiries" submitLabel="Send message"
          fields={[
            { name: "name", label: "Name", required: true, half: true },
            { name: "email", label: "Email", type: "email", required: true, half: true },
            { name: "phone", label: "Phone / WhatsApp", type: "tel", half: true },
            { name: "topic", label: "Topic", type: "select", options: ["Discover Me fellowship", "Invite us to a school", "Host a masterclass", "Prayer request", "Partnership", "Giving", "Media", "Other"], required: true, half: true },
            { name: "message", label: "Message", type: "textarea", required: true },
          ]} />
      </section>
    </>
  );
}
