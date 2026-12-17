# SADA / صدى

A fictional three-day music festival in Jeddah, built as a portfolio site for **Amir Studio**.

Live: https://amirstudio7.github.io/sada/

Nothing here is real. The festival, the thirty acts, the site, the ticket prices and the
checkout are invented. The checkout is a demonstration and takes no payment.

## What it is

A static site, no build step, no framework, no network calls at runtime.

- **Arabic-first, bilingual.** Every page carries both languages in the markup; a language
  toggle switches `<html lang>` / `dir` and the CSS shows the matching spans. The choice is
  remembered in `localStorage`. Arabic is the default and the whole layout is built with
  logical properties, so RTL is the base case and LTR is the mirror.
- **Lineup** of 30 invented acts across 3 days and 3 stages, filterable by day and stage,
  with a detail dialog per act and set times that never collide inside a stage.
- **Plan builder.** Add acts from the lineup or the timetable; the plan persists in
  `localStorage`, overlapping sets are flagged, and the plan can be shared as a link
  (`?plan=id,id,id`) or printed (a print stylesheet turns the page into a clean itinerary).
- **Site map** as hand-drawn SVG: three stages, three gates, food yard, water, first aid,
  prayer area, quiet room, lockers. Markers and legend are linked and keyboard reachable.
- **Tickets** in four tiers with a four-step demo checkout that says, at every step, that
  nothing is charged.
- **Practical pages:** getting there, accessibility, what to bring, rules, credits.
- **Countdown** to the gates opening.

## Structure

```
index.html          home: hero, countdown, days, six picks, the site, tickets teaser
lineup.html         all 30 acts, day/stage filters, act dialog
schedule.html       timetable by stage and day, plan builder, share, print
map.html            SVG site map with linked legend
tickets.html        tiers + demo checkout dialog
travel.html         shuttles, parking, taxis, airport
accessibility.html  step-free routes, platforms, quiet room, sign language
bring.html          what to bring, bag policy, water, heat
rules.html          age, re-entry, search, payment, filming
credits.html        photo and font sources (also in CREDITS.md)
404.html            not found
assets/css/         site.css + bundled fonts.css
assets/js/          site.js (language, plan store, dialogs), lineup.js, schedule.js,
                    map.js, tickets.js
assets/img/         19 photographs, bundled (nothing is hotlinked)
assets/fonts/       Rubik + IBM Plex Sans Arabic, woff2, self-hosted
.github/workflows/  GitHub Pages deploy
```

The HTML is generated from `content.py` + `pages_*.py` (a small Python generator kept
outside the repository); the published files are plain static HTML.

## Local preview

```bash
python3 -m http.server 8000
# then open http://localhost:8000/
```

## Credits

Photography from Pexels under the Pexels Licence, fonts under the SIL Open Font License 1.1.
Per-file sources are in [CREDITS.md](CREDITS.md) and on `/credits.html`.
