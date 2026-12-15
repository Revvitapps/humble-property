# Recovered from humblepropertyintegritygroup.com, 2026-12-15

Platform: **Wix** (site name "HPIG 2"). Read in a browser session; assets saved from `static.wixstatic.com`.

## Public paths (all handled in next.config.ts)

| Old path | What it is | New path |
| --- | --- | --- |
| `/` | Home | `/` |
| `/contact` | Contact form | `/contact` |
| `/blank` | "TEAM" page, not linked from the menu | `/team` (308) |
| `/projects` | Wix template placeholder ("This is the space to introduce the Projects section") | `/services` (308) |
| `/portfolio-collections/my-portfolio` and `/…/project-title-3`, `/…/project-title-4`, `/…/industrial-complexes` | Wix template portfolio ("Emerald Harbor Park, April 2035") | `/services` (308) |
| `/privacy-policy` | Privacy policy | `/privacy` (308) |
| `/accessibility-statement` | Accessibility statement | `/accessibility` (308) |

Sitemap: `/sitemap.xml` index of pages, portfolio-projects and portfolio-collections sitemaps. Robots: Wix default, allows all.

## Brand

| Token | Hex | Source |
| --- | --- | --- |
| Navy | `#12374B` | Most-used background (header, sections, footer), computed styles |
| Sage | `#D0E39A` | Most-used text colour: H1, headings, logo, "Contact Us" buttons |
| Glow | `#E9FFAE` | Button hover |

Fonts: H1 uses an uploaded Wix font (`ufonts/090a4c_3b78…`); its name table reads **Wix Madefor Display Regular** (© Wix.com, on Google Fonts under OFL). Body: `madefor-text` (Wix Madefor Text).

Favicon: the default Wix favicon (`pfavico.ico`). No manifest, no service worker, no meta description, canonical present.

## Assets (`assets/`)

| File | Wix media id | Used on | Notes |
| --- | --- | --- | --- |
| hpig-logo.png | 20b23c_177dddb7…~mv2.png | Header | Sage on transparent, 3375 px square |
| hpig-hero-beach.jpg | 20b23c_372d30f7…~mv2.jpeg | Home hero | Adobe Stock 1649857883. Resized to 3000 px here (original 5464 px, 15 MB) |
| hpig-stock-2125170844.jpg | 20b23c_70673908…~mv2.jpeg | Home | Adobe Stock; gated entry "The Oaks", looks AI-generated |
| hpig-stock-622634448.jpg | 20b23c_26a11906…~mv2.jpeg | Home | Adobe Stock aerial. Resized to 3000 px (original 6731 px, 18 MB) |
| hpig-april-knight.jpg | 20b23c_e0605334…~mv2.jpg | Home, Team | April Knight |
| hpig-team-*.jpg | see filenames | Team | Uniform studio style, likely AI-generated or AI-enhanced |
| hpig-contact.jpg | 20b23c_c6e4e6a1…~mv2.jpeg | Contact | AI-generated team composite with misspelled names. **Not used.** |

A video poster frame (20b23c_58cd11cd…f000.jpg) was a blur and is not kept.

## Copy

Home: "Professional Association & Business Operations Consulting" / "Experience You Can Trust. Solutions That Work." / stats 100's properties managed, 75 community associations on contract, 22 letters of recommendation, 19 years of experience / founder paragraph / six services with one-line descriptions (copied verbatim into data/services.ts) / "Request a free consultation to see if we're a good fit!"

Contact: "WORK WITH US · Let us help your association!" Form fields: Organization Name*, Your Name*, Phone*, Email*, Message*. Phone (850)-520-1280, April@HumblePropertyIntegrityGroup.com. Service area: Okaloosa, Walton, Bay, Gulf, Santa Rosa, Escambia counties.

Team (/blank): Cricket Kennedy (Administrative Support), Katrina Schlumpf (Customer Service), April Knight (Founder & Lead Consultant), Tiffany Aral (Maintenance & Operations), Hailey McCullough ("Community Assosciation MNGR"; bio says "Halley"), Phillip Tracy (Operations Strategic Support). Bios copied into data/team.ts with spelling fixed.

Not found anywhere: prices, hours, street address, reviews, social links.
