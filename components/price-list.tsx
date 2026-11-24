import { getTranslations } from "next-intl/server";
import { t, type Localized } from "@/lib/content";

/** Ruled price rows. `cas` marks items the CNAS can cover. */
export async function PriceList({ items, showCas = false }: { items: { id?: string | number; key?: string; name: string | Localized; price: number; cas?: boolean | null }[]; showCas?: boolean }) {
  const tr = await getTranslations("Common");
  return (
    <ul className="border-t border-ink/15">
      {items.map((p) => (
        <li key={p.key ?? p.id} data-reveal className="flex items-baseline justify-between gap-4 border-b border-ink/15 py-4">
          <span className="text-base font-medium">
            {typeof p.name === "string" ? p.name : t(p.name)}
            {showCas && p.cas && (
              <span className="ml-3 inline-block rounded-full bg-lime px-2.5 py-0.5 align-middle text-[0.6875rem] font-semibold tracking-wide text-olive-900 uppercase">
                CAS
              </span>
            )}
          </span>
          <span className="shrink-0 text-lg font-semibold text-olive tabular-nums">
            {p.price} <span className="text-xs font-medium">{tr("currency")}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
