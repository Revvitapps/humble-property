# Design: direction C, "Front desk"

Canvas: https://claude.ai/artifact/XRLrrFPstnYU8nLqbCP3Xg (three directions, the chosen one reworked, and a motion kit).

## Decision (Matthew, 2026-12-16)

Direction C. The question is the hero. "What do you need?" was replaced because it does not speak to a market where most properties are rented most of the year. The hero now asks "Is your property working as hard as you are?" (softened on 2026-12-16 from "Want your property to earn more while you do less?": Matthew wants the benefit implied, not promised, until April signs off on a claim like that) and has the visitor tick what is missing. Each tick maps to one of the client's six real services, and the consult request arrives with those services already chosen.

## What the research added

- From Gulf Coast Stays and StayOS (Matthew's own rental and its software): the owner in this market is often absent, runs the unit as a business, loses money to gaps in season, and wants one person to send things to. Hence the gap wording and "Send these gaps to April".
- From Florida's 2025 condominium law (HB 913) and the fining statutes: the "What a rental-heavy building is up against now" band (`data/market.ts`). It is Revvit's research, not the client's copy, so it shows a visible TO CONFIRM tag until April has checked every line (`confirmedByClient`).

## Tokens

- Colours, fonts: unchanged, see `app/globals.css` (navy, navy-ink, sage, glow, sage-deep, paper).
- Hero headline: `clamp(33px, 5.4vw, 80px)`, line-height 1, tracking -0.03em. Gap rows: 58 px min height, 16 px radius. Card: 28 px radius, 190 px photo.
- Layout: centred column of 1240 px; hero is question left, card offset right (36 px lower); pressures band full-bleed navy-ink; stats centred.
- Motion: press 120 ms at scale 0.97; standard 240 ms `cubic-bezier(0.2, 0.8, 0.2, 1)`; tick 320 ms; list and dock rise 450 ms; all near-instant under `prefers-reduced-motion`.

## Built differently from the canvas

- The header keeps the site name beside the logo; the canvas shows the tagline there.
- On phones the card sits below the list, and a "N gaps we can close · Send to April" bar sticks above the tab bar once something is ticked.

## Wording to confirm with the client

The headline, the six gap lines (`gap` in `data/services.ts`) and the pressures band are Revvit's. "Earn more" is a promise April has to be willing to stand behind.

## Full screen and scroll reveal (2026-12-16)

Matthew's standing rules: everything stretches the full screen, and sections reveal as you scroll. Content column cap is 1760 px. Sections glide up 56 px over 900 ms with `cubic-bezier(0.2, 0.8, 0.2, 1)`; cards inside stagger 60 ms apart; split blocks slide in 48 px from each side. Nothing animates under `prefers-reduced-motion`.

## Home intro (2026-12-16)

Matthew asked for the questions to become an intro that fills the hero. The first screen is now navy and holds only the headline, a count that climbs to 25 and the questions popping in one on top of another (130 ms apart, pills in navy-ink, sage and paper, the last one in glow). The closing line and the call to action arrive when the pile is complete. The property check sits below and is revealed by scrolling. On phones the pile is a deck, 7 px per card, so the whole intro fits one screen.

Later the same day Matthew asked for the questions to stack more and then clear away to what is underneath. The intro is now a fixed layer over the hero: pills overlap by 9 to 16 px and tilt up to 5 degrees, and on the first scroll each one flies off its own way (800 ms, 12 ms apart) while the layer fades out to the property check. Once per session.

## RevvedUp version (2026-12-28)

The same property check, told as a film of one Gulf-coast property. Eight shots, seven seconds each: the tower at golden hour, the board room (board consulting), an empty terrace at sunset (remote support), the lobby front after dark (interim management), a rental home (business operations), the pool (pool and property), the paper on the board table (technology), then the boardwalk on a clear morning with the result.

- One idea: a well-kept building, and nobody in the picture minding it.
- Look: architectural render. White stucco, timber soffits, clear balustrades, warm rooms. Navy and sage appear only in small things: towels, a cushion, binders.
- Camera: one slow glide per shot that settles before the cut. Shots cross-fade in 900 ms. No zooms, no spins.
- Words sit left on desktop and at the bottom on phones, over a navy-ink shade, never on the bare picture. Words swap in 280 ms.
