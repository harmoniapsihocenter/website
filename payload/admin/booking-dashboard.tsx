import type { Payload } from "payload";
import type { BookingRequest, Location, Team } from "../../payload-types.ts";
import { StatusButtons } from "./status-buttons.tsx";

const COLLECTION = "booking-requests";
const DAY = 86_400_000;
const LANG: Record<BookingRequest["language"], string> = { ro: "Română", en: "Engleză", hu: "Maghiară" };
const STATUS: Record<BookingRequest["status"], string> = { new: "Nou", contacted: "Contactat", scheduled: "Programat", closed: "Închis" };

const rtf = new Intl.RelativeTimeFormat("ro", { numeric: "auto" });
function age(iso: string, now: number) {
  const min = Math.round((new Date(iso).getTime() - now) / 60_000);
  if (min > -60) return rtf.format(min, "minute");
  if (min > -60 * 24) return rtf.format(Math.round(min / 60), "hour");
  return rtf.format(Math.round(min / 1440), "day");
}
// Request time. This is an async Server Component rendered per request, so reading the clock is fine.
const requestTime = () => Date.now();
const nameOf = (rel: number | Team | Location | null | undefined) => (rel && typeof rel === "object" ? rel.name : null);

/** Reception view on the admin home: what is new, what is urgent, and one-click status changes. */
export async function BookingDashboard({ payload }: { payload: Payload }) {
  const now = requestTime();
  const since = (d: Date) => ({ createdAt: { greater_than_equal: d.toISOString() } });
  const monthStart = new Date(new Date(now).getFullYear(), new Date(now).getMonth(), 1);

  const [fresh, urgent, week, month, last30, open] = await Promise.all([
    payload.count({ collection: COLLECTION, where: { status: { equals: "new" } } }),
    payload.count({ collection: COLLECTION, where: { status: { equals: "new" }, urgency: { equals: "urgent" } } }),
    payload.count({ collection: COLLECTION, where: since(new Date(now - 7 * DAY)) }),
    payload.count({ collection: COLLECTION, where: since(monthStart) }),
    payload.find({ collection: COLLECTION, where: since(new Date(now - 30 * DAY)), pagination: false, depth: 0, select: { serviceLabel: true } }),
    payload.find({ collection: COLLECTION, where: { status: { in: ["new", "contacted"] } }, sort: "createdAt", limit: 50, depth: 1 }),
  ]);

  const perService = Object.entries(
    last30.docs.reduce<Record<string, number>>((acc, d) => ({ ...acc, [d.serviceLabel]: (acc[d.serviceLabel] ?? 0) + 1 }), {}),
  ).sort((a, b) => b[1] - a[1]);
  const max = perService[0]?.[1] ?? 1;
  // Urgent first, then oldest first (stable sort keeps createdAt order).
  const rows = [...open.docs].sort((a, b) => Number(b.urgency === "urgent") - Number(a.urgency === "urgent"));

  const tiles = [
    { label: "Noi", value: fresh.totalDocs },
    { label: "Urgente noi", value: urgent.totalDocs, hot: urgent.totalDocs > 0 },
    { label: "Ultimele 7 zile", value: week.totalDocs },
    { label: "Luna aceasta", value: month.totalDocs },
  ];

  return (
    <section className="hb" aria-labelledby="hb-title">
      <style>{CSS}</style>
      <div className="hb-head">
        <h2 id="hb-title">Cereri de programare</h2>
        <a href={`/admin/collections/${COLLECTION}`}>Toate cererile →</a>
      </div>

      <ul className="hb-tiles">
        {tiles.map((t) => (
          <li key={t.label} className={t.hot ? "hb-tile hb-hot" : "hb-tile"}>
            <span className="hb-num">{t.value}</span>
            <span className="hb-label">{t.label}</span>
          </li>
        ))}
      </ul>

      <div className="hb-grid">
        <div className="hb-card">
          <h3>De sunat ({rows.length})</h3>
          {rows.length === 0 ? (
            <p className="hb-empty">Nicio cerere deschisă.</p>
          ) : (
            <ul className="hb-list">
              {rows.map((r) => (
                <li key={r.id} className="hb-row">
                  <div className="hb-main">
                    <div className="hb-line">
                      {r.urgency === "urgent" && <span className="hb-badge hb-badge-hot">Urgent</span>}
                      <span className="hb-badge">{STATUS[r.status]}</span>
                      <a href={`/admin/collections/${COLLECTION}/${r.id}`} className="hb-name">
                        {r.name}
                      </a>
                      <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`} className="hb-tel">
                        {r.phone}
                      </a>
                    </div>
                    <p className="hb-meta">
                      {r.serviceLabel}{r.cas ? " (CAS)" : ""} · {nameOf(r.specialist) ?? "Oricare specialist"} · {r.online ? "Online" : (nameOf(r.location) ?? "—")} ·{" "}
                      {LANG[r.language]} · <time dateTime={r.createdAt}>{age(r.createdAt, now)}</time>
                    </p>
                  </div>
                  <StatusButtons id={r.id} status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="hb-card">
          <h3>Pe servicii, ultimele 30 de zile</h3>
          {perService.length === 0 ? (
            <p className="hb-empty">Nicio cerere.</p>
          ) : (
            <ul className="hb-bars">
              {perService.map(([label, n]) => (
                <li key={label}>
                  <span className="hb-bar-label">
                    {label} <b>{n}</b>
                  </span>
                  <span className="hb-bar" style={{ width: `${(n / max) * 100}%` }} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}

// Plain CSS on the admin theme's variables (no Tailwind in the admin).
const CSS = `
.hb{margin-bottom:calc(var(--base)*2)}
.hb-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:.5rem 1rem;margin-bottom:1rem}
.hb-head h2{margin:0}
.hb-head a{font-weight:600;color:var(--prisma-accent)}
.hb :where(ul){list-style:none;margin:0;padding:0}
.hb-tiles{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.75rem;margin-bottom:1rem}
@media (min-width:900px){.hb-tiles{grid-template-columns:repeat(4,minmax(0,1fr))}}
.hb-tile{display:flex;flex-direction:column;gap:.25rem;padding:1rem 1.25rem;border-radius:16px;background:var(--theme-elevation-0);box-shadow:0 1px 2px rgb(0 0 0/.04),0 8px 24px -12px rgb(0 0 0/.12)}
.hb-hot{background:color-mix(in srgb,var(--prisma-accent) 12%,var(--theme-elevation-0))}
.hb-num{font-size:2rem;font-weight:700;line-height:1;font-variant-numeric:tabular-nums}
.hb-label{font-size:.8125rem;color:var(--theme-elevation-600)}
.hb-grid{display:grid;gap:1rem}
@media (min-width:1100px){.hb-grid{grid-template-columns:minmax(0,2fr) minmax(0,1fr)}}
.hb-card{padding:1.25rem;border-radius:16px;background:var(--theme-elevation-0);box-shadow:0 1px 2px rgb(0 0 0/.04),0 8px 24px -12px rgb(0 0 0/.12);min-width:0}
.hb-card h3{margin:0 0 .75rem;font-size:1rem}
.hb-empty{margin:0;color:var(--theme-elevation-600)}
.hb-row{display:flex;flex-direction:column;gap:.75rem;padding:.875rem 0;border-top:1px solid var(--theme-elevation-100)}
.hb-row:first-child{border-top:0;padding-top:0}
@media (min-width:768px){.hb-row{flex-direction:row;align-items:center;justify-content:space-between}}
.hb-main{min-width:0}
.hb-line{display:flex;flex-wrap:wrap;align-items:center;gap:.375rem .625rem}
.hb-name{font-weight:700;color:inherit}
.hb-tel{font-weight:600;color:var(--prisma-accent);white-space:nowrap}
.hb-meta{margin:.25rem 0 0;font-size:.8125rem;color:var(--theme-elevation-600)}
.hb-badge{display:inline-block;padding:.125rem .5rem;border-radius:999px;font-size:.6875rem;font-weight:700;text-transform:uppercase;letter-spacing:.04em;background:var(--theme-elevation-100)}
.hb-badge-hot{background:#9b2c1f;color:#fff}
.hb-actions{display:flex;flex-wrap:wrap;align-items:center;gap:.375rem;flex-shrink:0}
.hb-btn{min-height:44px;padding:0 .875rem;border-radius:999px;border:1px solid var(--theme-elevation-200);background:var(--theme-elevation-0);font:inherit;font-size:.8125rem;font-weight:600;cursor:pointer}
.hb-btn:hover{border-color:var(--prisma-accent)}
.hb-btn[aria-pressed=true]{background:var(--prisma-accent);border-color:var(--prisma-accent);color:#fff}
.hb-btn:disabled{opacity:.5;cursor:wait}
.hb-error{font-size:.8125rem;color:#9b2c1f}
.hb-bars{display:flex;flex-direction:column;gap:.75rem}
.hb-bar-label{display:flex;justify-content:space-between;gap:1rem;font-size:.8125rem}
.hb-bar{display:block;height:8px;margin-top:.25rem;border-radius:999px;background:var(--prisma-accent);min-width:8px}
`;
