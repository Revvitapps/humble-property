# Humble Property Integrity Group: PWA prototype

A working prototype of the new website for Humble Property Integrity Group, a Northwest Florida HOA, condominium and business operations consultancy founded by LCAM April Knight. It keeps their brand, words, team and photos from the current Wix site and rebuilds them as an installable Next.js PWA whose job is one thing: turn a board member's problem into a free consultation request. Built by Revvit with the `/revvit-pwa` workflow.

**Build tier:** Standard at `/`, plus a RevvUp version at `/revvedup`, one tap apart with the "RevvedUp" switch. RevvUp extras: a rendered film as the hero, and a short cross-fade between pages. See "RevvedUp" below.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000, also reachable from a phone on the same Wi-Fi
npm run build && npm start
```

| Command | What it checks |
| --- | --- |
| `npm run typecheck` | Route types + `tsc --noEmit` |
| `npm run lint` | ESLint (Next core web vitals + TypeScript) |
| `npm run check:routes` | Boots the build, requests every page and linked path, PWA files, Wix redirects, 404, pipeline validation, noindex |
| `npm run check:offline` | Runs `public/sw.js` in a fake service-worker environment |
| `npm run check:a11y` | axe-core on 12 page types + 24 brand colour pairs against WCAG AA |
| `npm run check:seo` | One h1, title, description, canonical, OG image on every sitemap page; JSON-LD on home |
| `npm run check:screens` | Playwright at 390×844 and 1440×900: screenshots to `shots/`, no horizontal overflow, tab bar present, real offline fallback |
| `npm run icons:make` | Rebuilds PWA icons, favicon and OG image from the logo |
| `npm run images:prepare -- <folder>` | Rebuilds `public/photos` from the recovered originals |

## Environment

All optional. The app runs with none set.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin. Default `https://humble-property.revvit.io` |
| `SITE_INDEXING` | `on` opens robots.txt and removes noindex. Leave unset until launch |
| `PIPELINE_WEBHOOK_URL` | Where leads are forwarded as JSON (`{ text, lead }`): Slack incoming webhook, Zapier, CRM |
| `PIPELINE_WEBHOOK_SECRET` | Sent as `X-Pipeline-Secret` with each forwarded lead |
| `CLOUDFLARE_API_TOKEN` | Only for `scripts/cloudflare-dns.mjs`. Never commit it |

## Brand

Recovered from humblepropertyintegritygroup.com on 2026-12-15. Full notes: [docs/recovered/humblepropertyintegritygroup-2026-12-15](docs/recovered/humblepropertyintegritygroup-2026-12-15/README.md).

| Item | Value | Source |
| --- | --- | --- |
| Navy | `#12374B` | Their most-used background colour |
| Sage | `#D0E39A` | Their headline, logo and button colour |
| Glow | `#E9FFAE` | Their button hover |
| Sage deep | `#4F6B1F` | Added: sage-coloured text on light backgrounds (sage itself fails contrast there) |
| Paper | `#F5F7EF` | Added: light section background |
| Display font | Wix Madefor Display | Their uploaded headline font (identified from its name table) |
| Text font | Wix Madefor Text | Their body font |
| Logo | `public/brand/hpig-logo.png` | Their Wix media library, trimmed |
| Photos | `public/photos/` | Their Wix media library: coast and neighbourhood aerials (Adobe Stock, licence to confirm), April and five team headshots |
| Icons / OG | `public/pwa/`, `public/favicon.ico`, `public/icon.svg`, `public/og-share.png` | `npm run icons:make`; favicon is the house mark alone, share image keeps to the centre square |

Revvit volt `#C6F94D` appears only in the footer credit.

## Screens

| Route | What it does |
| --- | --- |
| `/` | The property check: "Is your property working as hard as you are?", six gaps to tick, and a card that names the matching services and sends them to the free consultation. Then a research band on Florida law (marked to confirm), their four stats, the founder and the six services. |
| `/revvedup` | The RevvedUp home: the same property check as a film of a property that plays itself, a shot for each gap, then the same sections as `/` |
| `/consult` | Centre tab. Four steps: who you are, what you need, county and size, contact (the same fields as their Wix form). Saved on the device, sent through the lead pipeline, works offline |
| `/services`, `/services/[slug]` | Six services with their own descriptions, how it starts, who you'd work with |
| `/team` | The six-person team from their hidden `/blank` page, April first |
| `/contact` | Call, email, the contact form |
| `/service-area` | The six counties |
| `/audit` | The client audit (content/AUDIT.md), also in the More sheet |
| `/privacy`, `/accessibility` | Placeholders for their existing policy text |
| Ask (floating) | Scripted helper. Facts from their site; price and own-situation questions go to a call, the consultation or a call-back |

## RevvedUp

- **Tier and why:** motion tier 2, footage made ahead of time. They sell a service, so there is no product to photograph; the property is the subject and each shot is one of their six services, between an overview and the result.
- **Source:** the property is modelled in code and ray-traced in Blender (`render/`, see its README), then saved as eight 7-second clips in `public/signature/`. No photo, scan, stock or real building. It is an illustration awaiting April's approval (audit question 10), and says so on screen.
- **Why not live 3D:** a phone cannot draw light, glass and water at this quality in real time. Played as video it costs the phone no 3D work, and the page no longer ships three.js.
- **Weight on a phone (390x844, 3x):** page 350 KB, against 318 KB for the standard home. No film before the page has loaded; about 1.6 MB in the first few seconds (two clips), then one clip ahead at a time. Watching all eight is 4.6 MB (8.5 MB on desktop), **over the 3 MB phone budget** in the motion skill; most visitors see only the first shots.
- **Fallbacks:** reduced motion, Save-Data or no JavaScript shows the still and all six gaps as a list. If a clip cannot play (iPhone Low Power Mode) or is slow, the stills change in its place, and a shot stays up until the next one has arrived. Offline works once the page has been opened; clips are never kept on the device.
- **Lighthouse mobile, 2026-12-28, same machine:** `/` Performance 93, `/revvedup` 92; Accessibility 100 and layout shift 0 on both; largest paint 0.9 s and 1.8 s. **Not yet tried on a real iPhone.**

## Real vs. stubbed

| Real | Stubbed or placeholder |
| --- | --- |
| All copy, stats, services, team bios, phone, email, counties, logo, photos, colours, fonts | Pricing, what each service includes, hours, response time, address: visible `[PLACEHOLDER]` tags |
| Lead pipeline: validation, device storage, offline retry, webhook forwarding | No webhook configured yet, so leads are accepted but not forwarded |
| PWA: manifest, icons, install prompt, service worker, offline page | Privacy and accessibility text still to carry over from Wix |
| 308 redirects for every old Wix path | Team-to-service pairing is inferred from role titles |

## Verified

2026-12-15, production build, headless Chromium at 390×844 (phone) and 1440×900 (desktop): every check above passes, no horizontal overflow, tab bar on every screen, install prompt wired, offline fallback served with the network cut. Lighthouse mobile: Performance 99–100, Accessibility 100, Best Practices 96. SEO scores 69 only because the prototype is deliberately noindex.

## Launch steps (each needs Matthew's go-ahead)

1. Fill every `[PLACEHOLDER]` from April's answers (content/AUDIT.md, "Decisions we need from you").
2. Set `PIPELINE_WEBHOOK_URL` in Vercel to wherever leads should land.
3. Prototype URL: add `humble-property.revvit.io` to the Vercel project, then `CLOUDFLARE_API_TOKEN=… node scripts/cloudflare-dns.mjs` (dry run) and `--apply` for a `CNAME humble-property → cname.vercel-dns.com`, DNS only.
4. Cutover: add `humblepropertyintegritygroup.com` and `www` in Vercel, point the apex `A 76.76.21.21` and `www CNAME cname.vercel-dns.com` (DNS only) wherever their DNS lives today, set `NEXT_PUBLIC_SITE_URL` and `SITE_INDEXING=on`, redeploy, verify in Search Console and submit `/sitemap.xml`. Old Wix paths already 308 to their new homes.
5. Rollback: restore the previous DNS records.
