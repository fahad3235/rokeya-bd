# Rokeya BD — The Pioneer of Women's Education in Bengal

An offline, bilingual (English / বাংলা) web guide to **Begum Rokeya** (9 December 1880 – 9 December 1932) — writer, educator, and organiser, the pioneer of women's education in Bengal and author of *Sultana's Dream*.

## The problem

Rokeya is one of Bengal's most important figures, yet there is no single small, offline place that brings together her life, her works, the utopia she imagined, her ideas, and the places that carry her name. Her birth and death share one date — 9 December — and every year Bangladesh observes it as Rokeya Day. Rokeya BD puts the verified essentials in one page that works with no network at all.

## Features

- **Life timeline** — 12 verified moments: birth in Pairaband (9 Dec 1880), purdah from age five and secret lessons from her brother and sister, marriage at 16 in 1898, *Motichur* (1904), *Sultana's Dream* (1905), the Bhagalpur school (1 Oct 1909, 5 students), the Calcutta school reopened (16 Mar 1911, 8 students, 84 by 1915), the Anjuman (1916), *Padmarag* (1924), the Bengal Women's Education Conference (1926), *Abarodhbashini* (1931), and death on her 52nd birthday (9 Dec 1932). Filterable by era: Childhood / Writing / School / Organising.
- **Works explorer** — 5 works (*Motichur*, *Sultana's Dream*, *Padmarag*, *Abarodhbashini*, *Sultanar Swapna*), each with English/Bangla title, year, kind, and a plain-language summary. Search in English or Bangla, filter by kind, save favourites.
- **Ladyland** — a guided tour of *Sultana's Dream*: 6 ideas from the story (women rule, men in the mardana, solar power, flying cars, water from clouds, no war/crime/poverty), each with a plain-language explanation of what Rokeya was arguing, plus a "why it matters" note — written in 1905, ten years before Gilman's *Herland*.
- **Ideas** — 6 core ideas (education as liberation; equal rational beings; ignorance imposed, not natural; purdah's dangers; education leading to earning; organising women), paraphrased in plain language — no direct quotations, so nothing is misquoted.
- **Legacy** — 9 honours and observances (Rokeya Day, Begum Rokeya Padak, BBC 2004 #6, Rokeya Hall, Begum Rokeya University, Memorial Centre Pairaband, Alokbortika statue, Rokeya Sarani, Rokeya Dibosh since 1986), a live Rokeya Day countdown to the next 9 December (days/hours/min/sec), and a 6-item "observe Rokeya Day" checklist with progress.
- **Visit planner** — 6 places (Memorial Centre Pairaband, Begum Rokeya University Rangpur, Rokeya Hall + statue Dhaka, Rokeya Sarani Dhaka, Sakhawat Memorial Girls' School Kolkata, her resting place Sodepur), with a before-you-go checklist. The app lists **no** opening hours, ticket prices, phone numbers, or timetables — verify locally before travelling.
- **Glossary** — 10 terms explained (purdah, zenana, mardana, Ladyland, Motichur, Anjuman, Padak, Rokeya Day, zamindar, Tarini Bhavan), searchable in English or Bangla.
- **Quiz** — 10 questions drawn from the app's own verified facts, shuffled questions and options, per-answer facts, best score saved.
- **Bilingual UI** — full English / বাংলা toggle, persisted, with Bengali digits in Bangla mode.
- **Your data, yours** — favourites, checklists, and best score live only in localStorage; JSON export, strict import validation, and typed-DELETE erase. Zero network requests.

## Stack

- Plain HTML + CSS + JavaScript — no framework, no build step, no dependencies.
- Data in `js/data.js` + `js/data2.js` (split so each ASCII-escaped push chunk stays under 90 KB), pure logic in `js/logic.js`, UI strings in `js/i18n.js`, rendering in `js/app.js`.
- Tests: Node unit tests (`tests/test.js`) and headless-Chrome smoke tests over raw CDP (`tests/smoke.mjs`, no npm deps).

## Prerequisites

- Any modern browser (for the app itself).
- Node.js 18+ (for the tests; the app needs none).

## Install & run

```bash
# just open it — no server needed
open index.html        # or double-click it
# or serve locally
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Dev commands

```bash
node tests/test.js          # unit tests (76 checks)
node tests/smoke.mjs 1280   # headless-Chrome smoke @ 1280px (78 checks)
node tests/smoke.mjs 390    # headless-Chrome smoke @ 390px mobile (78 checks)
python3 prepare-push.py     # build ASCII-safe push payloads under push-chunks/
```

## Environment

No environment variables, no API keys, no backend. The app makes zero network requests.

## Testing

- **Unit: 76/76 pass** — data integrity (12 timeline events, 5 works, 6 Ladyland ideas, 6 ideas, 9 legacy items, 6 places, 10 glossary terms, 10 quiz questions), logic (era/kind/search filters, Bengali digits, Rokeya Day countdown math incl. the 9 December "today" case, quiz scoring, strict import validation), i18n completeness, and source hygiene (no URLs, no verbatim quotations).
- **Smoke @ 1280px: 78/78 pass** — page load, timeline era filters, works search (EN + BN) and kind filter, favourites + persistence, Ladyland, ideas, legacy countdown (live days/hours/min/sec, value cross-checked against the same math), both checklists with progress, visit places and the no-hours note, glossary search, full 10-question quiz with a 10/10 finish, export/import (bad file rejected, good file restored), reload persistence, EN↔BN toggle with Bengali digits, typed-DELETE erase, no horizontal overflow, 0 console errors, 0 failed requests, 0 network requests.
- **Smoke @ 390px: 78/78 pass** — same suite at mobile width, screenshots verified visually.

See `TEST_RESULTS.md` for the full run record.

## Deployment

Static site — host anywhere (GitHub Pages: enable Pages on `main`, root). No build step.

## Limitations

- No direct quotations from Rokeya's works are included — arguments are paraphrased in plain language, so nothing can be misquoted. Work titles are the only verbatim text.
- Her marriage year is given as 1898 with a note that some sources say 1896.
- No prices, opening hours, phone numbers, or timetables are claimed anywhere — verify travel details locally before you go.

## Sources & honesty

Facts verified 4 Dec 2026 against Wikipedia ("Begum Rokeya"), Daily Star, wikibangla.org, Telegraph India, Banglapedia, and Prothom Alo. *Sultana's Dream* (1905) is in the public domain.

## Status

Complete MVP — built, tested, and verified locally (see TEST_RESULTS.md).
