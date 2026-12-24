import { notFound } from "next/navigation";
import { Btn } from "@/components/ui";
import { articles, site } from "@/lib/content";

export function generateStaticParams() { return articles.map((a) => ({ slug: a.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug);
  return { title: a?.title ?? "Article" };
}

export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = articles.find((x) => x.slug === slug);
  if (!a) notFound();
  return (
    <article>
      <header className="grain relative overflow-hidden bg-night pb-16 pt-40 text-white">
        <div className="pointer-events-none absolute -right-20 -top-20 h-96 w-96 rounded-full bg-ember/25 blur-[110px]" />
        <div className="wrap relative max-w-3xl">
          <p className="eyebrow text-sun">Parents&apos; corner · {new Date(a.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
          <h1 className="display mt-4 text-4xl leading-tight md:text-6xl">{a.title}</h1>
          <p className="mt-5 text-white/60">By {site.founder}</p>
        </div>
      </header>
      <div className="wrap max-w-3xl py-16">
        <div className="space-y-6 text-lg leading-[1.8] text-ink/85">{a.body.map((p, i) => <p key={i}>{p}</p>)}</div>
        <p className="mt-10 rounded-2xl bg-blush/60 p-5 text-sm text-mute">Adapted from a post on the Radiant Youth International <a href={site.facebook} target="_blank" rel="noreferrer" className="font-semibold text-flame underline">Facebook page</a>.</p>
        <div className="mt-10 flex flex-wrap gap-3"><Btn href="/parents" variant="ghost">More for parents</Btn><Btn href="/discover-me">Discover Me for your teen</Btn></div>
      </div>
    </article>
  );
}
