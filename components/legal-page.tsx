import { getTranslations } from "next-intl/server";
import { currentLocale, getLegal } from "@/lib/content";
import { notFound } from "next/navigation";
import { PageHero } from "./page-hero";

/**
 * Renders one doc from the Payload `legal` collection: sticky contents list + ruled sections. Lines starting "- " become lists.
 * H1 comes from messages (Legal.<slug>.h1); the body is content.
 */
export async function LegalPage({ slug }: { slug: string }) {
  const [doc, tl] = await Promise.all([currentLocale().then((l) => getLegal(slug, l)), getTranslations("Legal")]);
  if (!doc) notFound();
  const sections = doc.sections ?? [];
  return (
    <>
      <PageHero title={tl(`${slug}.h1`)} lede={doc.intro || undefined} />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pb-28">
        <nav aria-label={tl("toc")} className="hidden lg:col-span-4 lg:block">
          <ol className="sticky top-28 space-y-2 border-t border-ink/80 pt-5 text-sm">
            {sections.map((s, i) => (
              <li key={i}>
                <a href={`#s${i}`} className="text-ink-soft hover:text-olive">
                  {s.heading}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="max-w-[70ch] min-w-0 [overflow-wrap:anywhere] lg:col-span-8">
          {sections.map((s, i) => (
            <section key={i} id={`s${i}`} className="scroll-mt-24 border-t border-ink/15 py-8 first:border-ink/80 first:pt-5">
              <h2 className="text-xl font-semibold tracking-tight">{s.heading}</h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-ink-soft">
                {(s.body ?? "")
                  .split("\n\n")
                  .map((block, j) => {
                    const lines = block.split("\n");
                    return lines.every((l) => l.startsWith("- ")) ? (
                      <ul key={j} className="space-y-2 border-l border-lime pl-5">
                        {lines.map((l, k) => (
                          <li key={k}>{l.slice(2)}</li>
                        ))}
                      </ul>
                    ) : (
                      <p key={j} className="whitespace-pre-line">
                        {block}
                      </p>
                    );
                  })}
              </div>
            </section>
          ))}
        </article>
      </div>
    </>
  );
}
