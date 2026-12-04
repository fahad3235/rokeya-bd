# Rokeya BD — Test Results

Run: 2026-12-04, 18:00 slot (Asia/Dhaka). Machine: factory VM, Node.js, headless_shell-1187.

## Unit tests — 76/76 PASS

Command: `node tests/test.js`

- Data integrity: 12 timeline events (unique ids, EN+BN complete, valid eras 3/4/2/3; birth 9 Dec 1880 Pairaband; death 9 Dec 1932 aged 52; marriage 1898 with 1896 note; Bhagalpur school 5 students 1 Oct 1909; Calcutta school 16 Mar 1911, 8 students, 84 by 1915; Anjuman 1916; conference 1926; no prices/hours/phones claimed); 5 works (unique ids, EN+BN title/summary, one of each kind; Sultana 1905 + book 1908; Motichur vols 1904 + 1922); 6 Ladyland ideas; 6 ideas (no verbatim quotes); 9 legacy items (BBC #6 2004; Rokeya Hall 1938/renamed 1964; BRU 12 Oct 2008; Memorial Centre 1997/2001; Alokbortika 2020; Dibosh since 1986); 6 + 6 checklist items with non-colliding ids; 6 places (no prices/hours/phones); 10 glossary terms; 10 quiz questions (4 options EN+BN, valid answer index, per-answer fact; Sultana 1905 and BBC #6 are answers).
- Logic: Bengali digits (2026 → ২০২৬), filterTimeline (all 12, school 2, writing 4), filterWorks (EN "utopia" → 1, BN "লেডিল্যান্ড" → 1, "Ladyland" → 2, kind+query combined), filterGlossary ("purdah" → 1, BN "পর্দা" → 1), nextRokeyaDay (2026-12-04 00:00 → 2026-12-09, 5 days; 12:30 → 4 days 11h 30m; 9 Dec midday → today; 10 Dec → 2027, 364 days; 2027-01-01 → 342 days; 8 Dec → 1 day), quizScore 10/10 and 0/10, validateImport accepts good payload and rejects wrong app / bad lang / quizBest 11, defaultState shape.
- i18n: EN+BN keys match exactly; BN strings contain Bengali script.
- Source hygiene: index.html references all 5 JS files, 9 tab buttons, all mount points present; no http(s) URLs in app sources (offline-first); no curly double quotes in data sources (no verbatim quotations).

Repairs during testing: 3 test-expectation fixes, all in the tests (the app was correct in every case) — the countdown expectations wrongly assumed the next 9 December after 4 Dec 2026 was in 2027 (it is 5 days away in 2026), and the BBC legacy check looked for "#6" in the text instead of the title. One smoke-expectation fix for the same reason: the smoke test computed calendar-day difference (5 days) while the app counts real remaining time (4 days at 18:00) — the smoke check now uses the same floor-of-remaining-time math.

## Headless-Chrome smoke @ 1280px — 78/78 PASS

Command: `node tests/smoke.mjs 1280`

- Load: title + h1 "Rokeya BD", 4 fact cards, BBC 2004: #6 in fact strip, 9 tabs, 12 timeline items, 9 Dec 1880 / 16 Mar 1911 / Abarodhbashini in timeline, count "12 of 12", era filters school → 2 / writing → 4 / all → 12, 0 console errors, 0 failed requests.
- Works: 5 cards, count "5 of 5", search "utopia" → 1, BN "লেডিল্যান্ড" → 1, clear → 5, kind novel → 1, clear → 5, favourite w-sultana persisted, fav-only → 1 / off → 5, summary visible.
- Ladyland: 6 cards, "Flying cars" present, Herland note present. Ideas: 6 cards, "Education is liberation" present.
- Legacy: 9 cards, BBC #6 + Rokeya Hall present, countdown mentions 9 December with live days/hours/min/sec matching the logic, 6 Rokeya Day checklist items, progress "0 of 6" → "1 of 6", bar 17%.
- Visit: 6 place cards, Pairaband + Sodepur present, "NO opening hours" note present, 6 visit checklist items, progress "0 of 6" → "1 of 6", both checklists kept separately (2 items total).
- Glossary: 10 cards, search "purdah" → 1, BN "পর্দা" → 1, clear → 10.
- Quiz: Q1 shown, 4 options, all 10 questions answered correctly by matching known text with per-answer facts shown, finished "10 out of 10", best 10 persisted, restart shows Q1.
- Data: export click clean, bad import rejected (favourite kept), good import restored (fav w-motichur, quizBest 7, checklist 2), reload persistence confirmed.
- Language: BN h1 "রোকেয়া বিডি", BN count uses Bengali digits (৫), lang persisted bn, back to EN.
- Erase: wrong word keeps data, DELETE resets state to defaults.
- Layout: no horizontal overflow, 0 console errors, 0 failed requests, 0 network requests over the whole run.
- Screenshot `tests/smoke-1280.png` viewed: hero, fact cards, tabs, Data tab render cleanly; Bengali button text intact.

## Headless-Chrome smoke @ 390px — 78/78 PASS

Command: `node tests/smoke.mjs 390`

Same 78-check suite at mobile width — all green, including no horizontal overflow. Screenshot `tests/smoke-390.png` viewed: 2-column fact grid, wrapping tabs, clean layout.

## Summary

- Unit: 76/76. Smoke @1280: 78/78. Smoke @390: 78/78.
- 0 console errors, 0 failed requests, 0 network requests across all runs.
- Hand-verified: countdown to 9 Dec 2026 (4 days remaining at run time, 18:00); quiz plays all 10 with score + best persisted; BN toggle + Bengali digits.
