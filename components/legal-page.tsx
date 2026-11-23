import { getTranslations } from "next-intl/server";
import { legal, t } from "@/lib/content";
import { PageHero } from "./page-hero";

/**
 * Renders one doc from content/legal.json: sticky contents list + ruled sections. Lines starting "- " become lists.
 * H1 comes from messages (Legal.<slug>.h1); the body is content (RO until Payload).
 */
export async function LegalPage({ slug }: { slug: string }) {
  const doc = legal.find((d) => d.slug === slug)!;
  const tl = await getTranslations("Legal");
  return (
    <>
      <PageHero title={tl(`${slug}.h1`)} lede={t(doc.intro) || undefined} />
      <div className="mx-auto grid max-w-7xl gap-12 px-4 pb-20 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8 lg:pb-28">
        <nav aria-label={tl("toc")} className="hidden lg:col-span-4 lg:block">
          <ol className="sticky top-28 space-y-2 border-t border-ink/80 pt-5 text-sm">
            {doc.sections.map((s, i) => (
              <li key={i}>
                <a href={`#s${i}`} className="text-ink-soft hover:text-olive">
                  {t(s.heading)}
                </a>
              </li>
            ))}
          </ol>
        </nav>
        <article className="max-w-[70ch] min-w-0 [overflow-wrap:anywhere] lg:col-span-8">
          {doc.sections.map((s, i) => (
            <section key={i} id={`s${i}`} className="scroll-mt-24 border-t border-ink/15 py-8 first:border-ink/80 first:pt-5">
              <h2 className="text-xl font-semibold tracking-tight">{t(s.heading)}</h2>
              <div className="mt-4 space-y-4 text-base leading-relaxed text-ink-soft">
                {t(s.body)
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
