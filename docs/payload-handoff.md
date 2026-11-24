# Payload CMS handoff (2026-11-24)

Content moved from `content/*.json` to Payload (admin `/admin`). RO/EN/HU came from the old site; Claude wrote the gaps (tests, EN legal, EN/HU cookie policy, services/locations/FAQ EN/HU) - the client should review them in the admin.
Known content issues: RO cookie policy names "Agenția pentru Dezvoltare Regională Sud-Muntenia" (copy-paste error); RO terms are a webshop template (needs legal review); one service image shares a media row with a location, so its alt reads "Sala de așteptare…" (fix in admin).
Redirects: old EN/HU 301 targets are in team `oldUrls`. Old sitemaps list EN/HU pages at the host root, so cover both `/x-en.html` and `/en/x-en.html`.
5 old team pages have no entry: Alexandra Nistor, Marton, Nagy, Orban, Hanches.
