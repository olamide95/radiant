import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import PublicForm from "@/components/PublicForm";
import { PageHero, SectionHead } from "@/components/ui";
import { articles, site } from "@/lib/content";

export const metadata = { title: "Parents' corner" };

export default function Parents() {
  return (
    <>
      <PageHero eyebrow="Parents' corner" title={<>Raising teenagers <span className="radiant-text">who shine</span></>} intro="Conversations on the teenage brain, identity, confidence, purpose and parenting. Teens grow best when the adults around them understand them." />
      <section className="wrap py-24">
        <div className="grid gap-5 md:grid-cols-2">
          {articles.map((a, n) => (
            <Link key={a.slug} href={`/parents/${a.slug}`} className="card group p-8 transition-shadow hover:shadow-xl" data-anim data-delay={n * 80}>
              <p className="text-xs text-mute">{new Date(a.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
              <h2 className="display mt-3 text-3xl leading-snug text-night">{a.title}</h2>
              <p className="mt-3 text-mute">{a.summary}</p>
              <span className="mt-6 inline-flex items-center gap-1 text-sm font-semibold text-flame">Read <ArrowUpRight className="h-4 w-4" /></span>
            </Link>
          ))}
        </div>
        <p className="mt-8 text-sm text-mute">More conversations on our <a href={site.facebook} className="font-semibold text-flame underline" target="_blank" rel="noreferrer">Facebook page</a>.</p>
      </section>
      <section className="bg-blush/50 py-24">
        <div className="wrap grid gap-12 md:grid-cols-[1fr_1.2fr]">
          <SectionHead eyebrow="Ask us" title="A question about your teenager?" intro="Send it in confidence. Some questions may shape future articles and parent sessions, always without names." />
          <PublicForm collectionName="enquiries" extra={{ topic: "parent-question" }} submitLabel="Send question"
            fields={[
              { name: "name", label: "Your name (optional)", half: true },
              { name: "email", label: "Email", type: "email", required: true, half: true },
              { name: "teenAge", label: "Your teen's age", type: "select", options: ["12–13", "14–15", "16–17", "18–19"], half: true },
              { name: "message", label: "Your question", type: "textarea", required: true },
            ]} />
        </div>
      </section>
    </>
  );
}
