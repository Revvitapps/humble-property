@AGENTS.md

# Humble Property Integrity Group: PWA prototype

## 0. Status and decisions (living; update this first)

- **2026-12-16** Headline softened (Matthew): no earnings or workload promise in client-facing copy without April's sign-off. Imply the benefit ("Is your property working as hard as you are?"), never state it as a result.
- **2026-12-16** `/software` is a sales funnel page for the property management software shown in the 87-second video on April's Wix home page. Facts in `data/software.ts` are only what that video shows on screen; the wording is Revvit's and tagged TO CONFIRM. The film on the page is our own (`video/software-film/film.html`, rendered by `node scripts/render-film.mjs` to `public/video/`), not their footage. The original video is kept for reference only in Matthew's `~/Humble Property/site-assets/video/` and is not in the repo. Still unknown: the product's name on the new site, April's relationship to it, and the "free with our merchant provider" offer.

- **2026-12-16** Design direction C ("Front desk") chosen by Matthew on the design canvas; see docs/design/DESIGN.md. The home hero is now the property check: "Is your property working as hard as you are?" with six gaps to tick (`gap` in data/services.ts), replacing "What do you need?". Matthew's reason: in this market most properties are rented most of the year, so speak to what owners and boards are missing.
- **2026-12-16** `data/market.ts` (the "up against now" band) is Revvit research on Florida law, not client copy. It shows a TO CONFIRM tag until April checks it (`confirmedByClient`).
- **2026-12-15** First build from humblepropertyintegritygroup.com (Wix). All checks pass: typecheck, lint, build, check:routes, check:offline, check:a11y, check:seo, check:screens. Lighthouse mobile: Performance 99–100, Accessibility 100 (SEO is 69 only because the prototype is noindex).
- **2026-12-15** The centre tab is the free consultation (`/consult`). The business earns from consulting contracts and the free consult is their only conversion today.
- **2026-12-15** Fonts are the client's own: Wix Madefor Display and Wix Madefor Text (Google Fonts). The Wix uploaded headline font was identified from its name table.
- **2026-12-15** `--sage-deep #4F6B1F` was added because sage `#D0E39A` fails contrast on light backgrounds. Exact sage stays for text and fills on navy.
- **2026-12-15** The AI-generated team composite from their contact page is not used (misspelled names). Team headshots are used as-is pending April's decision on real photos.
- **2026-12-15** Team-to-service pairing in data/services.ts is inferred from role titles. Confirm with April.
- **2026-12-15** Assets were saved through a browser session because the cloud sandbox can't reach `static.wixstatic.com`. Originals are in docs/recovered/.

- **2026-12-16** Desktop layout (Matthew): the tab bar spans the full width and is slim (52 px, icon and label in a row); content sits in a centred 1240 px column; page intros are centred and the home CTA band is centred (Matthew, preview comment 2026-12-16). No block is left stranded on one side.

### Open questions for the client
See content/AUDIT.md, "Decisions we need from you": pricing, response time and hours, address, where leads go, photos, what each service includes, letters of recommendation, Adobe Stock licence, Hailey/Halley spelling.

### Not done yet
- Vercel project and `humble-property.revvit.io` (DNS change needs Matthew's go-ahead; `scripts/cloudflare-dns.mjs` is dry-run by default).
- `PIPELINE_WEBHOOK_URL` not set, so leads are accepted and kept on the device but not forwarded.
- Privacy and accessibility text must be carried over from the Wix pages.
- Real build (Matthew, preview comment on the Ask button, 2026-12-16): write FAQs for the Ask helper so questions get an automatic reply through Slack.

## 1. Brief

Prototype of the client's new live site, built with the Revvit `/revvit-pwa` workflow: their brand, tone and real content as an installable Next.js 16 PWA. Shell copied from `Revvitapps/knothis-storefront`.

Rules: never invent copy, prices, reviews, stats or photos (use `PLACEHOLDER(...)` from data/business.ts, which renders a visible yellow tag). Self-host assets. Stay noindex until launch (`SITE_INDEXING=on`). No DNS change, cutover or client message without Matthew's go-ahead. No secrets in git.

## 2. Where things are

- `data/business.ts`, `data/services.ts`, `data/team.ts`: every fact, behind `getServices()` / `getTeamMember()`.
- `lib/pipeline.ts` + `app/api/pipeline/route.ts`: the single lead pipeline (`upsertContact`).
- `components/ask-helper.tsx`: scripted Ask helper; price and own-situation questions route to a person.
- `components/property-check.tsx`: the home hero (tick the gaps, get the matching services, send them to the consult form as `?service=a,b`).
- `data/software.ts` + `app/software/page.tsx`: the software funnel page; `video/software-film/` is the film source.
- `data/market.ts`: research band on the home page, unconfirmed until April checks it.
- `docs/design/DESIGN.md`: chosen design direction, tokens, canvas link.
- `content/AUDIT.md`: client audit, rendered at `/audit` (copy in docs/AUDIT.md; keep both in sync).
- `public/sw.js`: cache prefix `hpig-`, bump `VERSION` when the shell changes.
