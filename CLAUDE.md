@AGENTS.md

# Humble Property Integrity Group: PWA prototype

## 0. Status and decisions (living; update this first)

- **2026-12-29** RevvedUp extras (Matthew: "Yes start on those", to a film scene per service page and a personalized property report, as reasons to charge more). `/revvedup/services/[slug]` is the standard service page over its own scene; `RevvLink` in `components/revv-switch.tsx` sends links there while the switch is on, so use it for any new link to a service page. The RevvedUp property check ends at `/revvedup/report` instead of going straight to `/consult`. The standard site has neither.
- **2026-12-29** The report adds no new claims: questions come from `data/intro.ts`, rules from `data/market.ts` (still TO CONFIRM), services and people from the site data. Report emails stay a preview until the three settings in `.env.example` are set; do not set them, or send April a test, without Matthew's go-ahead.
- **2026-12-28** RevvedUp version (Matthew: "a switched option they can toggle to see the RevvedUp version"; "we dont want it slow"). A "RevvedUp" switch sits level with Ask (`components/revv-switch.tsx`), remembers the choice on the device, and flips between `/` (unchanged) and `/revvedup`. Separate routes, so the standard site downloads none of the film. The switch disappears when `SITE_INDEXING=on`; `/revvedup` is always noindex. To launch RevvedUp for real, move its hero into `app/page.tsx` and delete the switch.
- **2026-12-28** RevvedUp is the standard home, unchanged in content, over one continuous film (Matthew, on the live three.js walk: "I would want it to look more clean and clear realistic"; on the eight-slide film that followed: "that video should be seamless and moving", "it should look like a real site and or have just made a better motion and 3d animation of what was already there"). So: the same 25-question opening, headline, six gaps and card as `/`, reusing the same components, with the film behind. Do not turn it back into slides.
- **2026-12-28** Film rules: one file per screen shape, six scenes over one day, the camera always moving at a steady speed, each scene melting into the next and the last into the first. It never rests, whatever the mouse does; it stops only off screen, on the pause button, or under reduced motion or Save-Data, where the still stands in. It plays on load, which wins over "nothing moves until the visitor moves" for this hero only; the sections below still wait.
- **2026-12-28** The property in the film is invented and modelled in code: no photo, scan or real building. Never present it as a client property. The on-screen "Illustration" label was removed on 2026-12-29 (Matthew: "we can tell it's not real"); do not add it back.
- **2026-12-28** Fixed: the intro's scroll lock applied to every page of a fresh session, so someone landing first on `/team` or another inner page could not scroll. It now applies only while the intro layer exists.
- **2026-12-16** StayOS is now **Revv Stay** (renamed 2026-12-16; repo still Revvitapps/stayos). `/software` uses Revv Stay's own launch media from that repo (`marketing/revv-stay-launch`, branch `media/revv-stay-launch` at first): the 26 s silent desktop demo as `public/video/revv-stay-demo.mp4` (16:10) with a poster cut from it, and its desktop and mobile screenshots as `public/software/revv-stay-*.jpg` (Matthew: "make a new pull of that software video"). Our own rendered film and `scripts/render-film.mjs` were removed; they are in git history. To refresh, pull again from that folder; never re-shoot here. A 22 s phone demo is also in that folder, unused so far.
- **2026-12-16** Favicon and share image (Matthew: "favicon didnt save to well"). The favicon is the house mark alone, redrawn as vector with heavier strokes (`public/icon.svg`, `public/favicon.ico` at 16/32/48, apple-touch), because the full logo is mud at 16 px. The share image is `public/og-share.png` (renamed so chat apps drop their cached copy) with everything inside the centre 630 px square, since Slack and others crop to a square. All from `scripts/make-icons.mjs`. The mark is our trace of April's logo; home-screen icons still use her full logo.
- **2026-12-16** Live at `humble-property.revvit.io` (Matthew: "go for it"). Cloudflare zone revvit.io has a CNAME `humble-property` to `cname.vercel-dns.com` (DNS only) and a `_vercel` TXT for verification; the domain is verified on the Vercel project and serves production from `main`. Still noindex.
- **2026-12-16** Questionnaire taps move the form forward (Matthew: "questionnaire clicks should always move the progress forward"). In `components/consult-form.tsx` a tap on a single-choice answer (who you are; how soon, once a service is picked) goes to the next step after 240 ms. Multi-select steps keep Continue, and keyboard selection never jumps ahead.
- **2026-12-16** The intro is a layer over the hero (Matthew: "they should stack a little more and then all clear away to what is currently underneath it"). The questions overlap into a heap, hold, and on the first wheel, swipe, key or the "Scroll to continue" button they fly off and the layer fades to the property check, which is the hero again with the h1. It plays once per session (`sessionStorage` key `hpig-intro`, read by the inline script in `app/layout.tsx`), locks page scroll only while it is up, and does not exist without JavaScript or under reduced motion. This supersedes the in-flow intro described in the next entry but one.
- **2026-12-16** Intro clearing (Matthew): a click anywhere on the layer clears it too, and the page stays locked for 0.7 s after the layer has gone so the scroll that cleared it does not carry past the hero.
- **2026-12-16** `components/reveal.tsx` ignores movement while the intro layer is up or clearing; otherwise the scroll that clears it reveals the "up against now" section unseen (Matthew: "we lost the motion").
- **2026-12-16** Reveal feel (Matthew: "really slick like its weightless give a bit of a scroll before coming in and then just slowly"): a section starts once it is about a quarter of the way up the screen, then floats 72 px into place over 1.9 s on an ease-out curve, cards following 120 ms apart.
- **2026-12-16** Home intro (Matthew, preview comment: turn the questions into an intro "popping up on top of each other like a growing list maybe even like 25 total", shown alone "until a mouse scroll reveal of the next part of the page"). `components/home-intro.tsx` fills the first screen: 25 questions from `data/intro.ts` pile up while the count climbs, then the closing line and CTA arrive. It is CSS only. On phones the pile is a deck so all 25 fit. The property check (six tickable gaps and the card) is now the second section, revealed on scroll, with an h2 "Which of these is yours?". The 25 questions and the closing line are Revvit wording for April to approve; they stay questions, with no numbers and no promise of earnings or less work.
- **2026-12-16** Never put a `maxWidth` on a `.wrap` section: its side padding is computed from the full width, so the content collapses on wide screens (this broke the `/consult` form at 2560 px). Cap an inner block instead.

- **2026-12-16** The reveal waits for the visitor's first movement (Matthew, preview comment on the home "up against now" section: "reveal from the bottom only after the mouse moves so upon coming in it does not move at all"). `components/reveal.tsx` starts observing on the first pointer, wheel, touch or key event, so nothing animates on page load. That section carries `rv-hold`, which hides it from first paint (via `html[data-js]`, set by an inline script in `app/layout.tsx`) even when it is in view on a tall screen, then lifts it from the bottom on the first movement.

- **2026-12-16** Full screen and scroll reveal (Matthew: "we always stretch full screen everything", "gliding or slide action as we scroll"). `--maxw` is 1760 px so content fills the screen and only ultra-wide monitors are capped; the film and the map run edge to edge. `components/reveal.tsx` glides each section below the fold up into place, staggers its cards and slides the two halves of split blocks in from each side; off under reduced motion and without JavaScript. This replaces the 1240 px column noted below.

- **2026-12-16** `/service-area` is a real map (Matthew: "a really cool looking map like we did for Gateway processing prototype"): `components/service-map.tsx` draws the six counties from Census outlines in `data/service-map.ts` (generated by `scripts/make-service-map.cjs`), traces them in on scroll and lights one up on hover, tap or focus. Footer county names link to it.

- **2026-12-16** Headline softened (Matthew): no earnings or workload promise in client-facing copy without April's sign-off. Imply the benefit ("Is your property working as hard as you are?"), never state it as a result.
- **2026-12-16** `/software` is a sales funnel page for StayOS (now Revv Stay, see above), Revvit's own property software (Matthew: drop the third-party product from April's Wix video, "fill the crm stuff with Stay os stuff like demo video and images"; keep technical claims only if her current site lists them). `data/software.ts` holds the copy; screens in `public/software/` are real StayOS screens captured from a local run with its seeded demo business, never client data. The film (`video/software-film/film.html`, rendered by `node scripts/render-film.mjs` to `public/video/`) is ours. The whole page carries a TO CONFIRM tag until April approves it. Her original 87-second video is kept for reference only in Matthew's `~/Humble Property/site-assets/video/`.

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
- `components/home-intro.tsx` + `data/intro.ts`: the home intro layer (25 questions heaping up, then clearing away).
- `components/property-check.tsx`: the home hero under it (tick the gaps, get the matching services, send them to the consult form as `?service=a,b`).
- `app/revvedup/page.tsx` + `components/signature/`: the RevvedUp home: `HomeIntro` and `PropertyCheck` from the standard home over `film.tsx` (playback) and `poster.tsx` (the still); styles under `.film-hero` in `app/globals.css`. Film and stills are in `public/signature/`, made by `render/` (see its README); never edit them by hand.
- `components/service-parts.tsx`: the words and lower half of a service page, shared by both versions.
- `data/report.ts`, `components/property-report.tsx`, `lib/report-email.ts`, `app/api/report/route.ts`: the property report, its two emails and the sending route.
- `components/home-sections.tsx`: everything below the hero, shared by both homes.
- `data/software.ts` + `app/software/page.tsx`: the software funnel page; its video and screens come from the Revv Stay repo (see section 0).
- `data/market.ts`: research band on the home page, unconfirmed until April checks it.
- `docs/design/DESIGN.md`: chosen design direction, tokens, canvas link.
- `content/AUDIT.md`: client audit, rendered at `/audit` (copy in docs/AUDIT.md; keep both in sync).
- `public/sw.js`: cache prefix `hpig-`, bump `VERSION` when the shell changes.
