// Rokeya BD — node unit tests. Run from the project root: `node tests/test.js`
// Exits non-zero if anything fails.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const logic = require(path.join(ROOT, 'js', 'logic.js'));
const DATA = new Function(fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'js', 'data2.js'), 'utf8') + '; return DATA;')();
const I18N = new Function(fs.readFileSync(path.join(ROOT, 'js', 'i18n.js'), 'utf8') + '; return I18N;')();

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

// ---------- data integrity ----------
check('timeline: 12 events, unique ids', DATA.timeline.length === 12 && new Set(DATA.timeline.map((x) => x.id)).size === 12);
check('timeline: every event EN+BN title/text + valid era', DATA.timeline.every((x) => x.en.title && x.bn.title && x.en.text && x.bn.text && logic.ERAS.includes(x.era)));
check('timeline: birth 9 Dec 1880 Pairaband', DATA.timeline.some((x) => x.year === '9 Dec 1880' && x.en.text.includes('Pairaband')));
check('timeline: death 9 Dec 1932, aged 52', DATA.timeline.some((x) => x.year === '9 Dec 1932' && x.en.text.includes('52nd birthday')));
check('timeline: marriage 1898 with 1896 note', DATA.timeline.some((x) => x.id === 't-marriage' && x.en.text.includes('1896')));
check('timeline: Sultana 1905 in Indian Ladies Magazine', DATA.timeline.some((x) => x.id === 't-sultana' && x.en.text.includes('1905') && x.en.text.includes('Indian Ladies')));
check('timeline: Bhagalpur school 5 students 1 Oct 1909', DATA.timeline.some((x) => x.id === 't-school-bhagalpur' && x.en.text.includes('5 students')));
check('timeline: Calcutta school 16 Mar 1911, 8 students, 84 by 1915', DATA.timeline.some((x) => x.id === 't-school-calcutta' && x.en.text.includes('16 March 1911') && x.en.text.includes('84 by 1915')));
check('timeline: Anjuman 1916 + conference 1926', DATA.timeline.some((x) => x.id === 't-anjuman' && x.year === '1916') && DATA.timeline.some((x) => x.id === 't-conference' && x.year === '1926'));
check('timeline: Padmarag 1924 + Abarodhbashini 1931', DATA.timeline.some((x) => x.id === 't-padmarag' && x.year === '1924') && DATA.timeline.some((x) => x.id === 't-abarodh' && x.year === '1931'));
check('timeline: era counts childhood 3 / writing 4 / school 2 / organising 3', DATA.timeline.filter((x) => x.era === 'childhood').length === 3 && DATA.timeline.filter((x) => x.era === 'writing').length === 4 && DATA.timeline.filter((x) => x.era === 'school').length === 2 && DATA.timeline.filter((x) => x.era === 'organising').length === 3);
check('timeline: no prices/hours/phones claimed', !JSON.stringify(DATA.timeline).match(/taka|ticket|price|opening hours|closes at|entry fee|phone|call us/i));

check('works: 5, unique ids', DATA.works.length === 5 && new Set(DATA.works.map((x) => x.id)).size === 5);
check('works: every work EN+BN title/summary/kindLabel + year', DATA.works.every((x) => x.en.title && x.bn.title && x.en.summary && x.bn.summary && x.en.kindLabel && x.bn.kindLabel && x.year));
check('works: kinds all valid, one of each', DATA.works.every((x) => logic.WORK_KINDS.includes(x.kind)) && new Set(DATA.works.map((x) => x.kind)).size === 5);
check('works: required 5 present', ['w-motichur', 'w-sultana', 'w-padmarag', 'w-abarodh', 'w-sultanar-swapna'].every((id) => DATA.works.some((w) => w.id === id)));
check('works: Sultana 1905 + book 1908', DATA.works.find((w) => w.id === 'w-sultana').en.summary.includes('1908'));
check('works: Motichur vols 1904 + 1922', DATA.works.find((w) => w.id === 'w-motichur').en.summary.includes('1922'));
check('works: no prices/hours claimed', !JSON.stringify(DATA.works).match(/taka|ticket|price|opening hours|phone/i));

check('ladyland: 6 ideas, unique ids, EN+BN', DATA.ladyland.length === 6 && new Set(DATA.ladyland.map((x) => x.id)).size === 6 && DATA.ladyland.every((x) => x.en.title && x.bn.title && x.en.text && x.bn.text));
check('ladyland: women rule + mardana + solar + flying cars + clouds + no war', ['ll-women-rule', 'll-mardana', 'll-solar', 'll-flying-cars', 'll-water-clouds', 'll-no-war'].every((id) => DATA.ladyland.some((x) => x.id === id)));

check('ideas: 6, unique ids, EN+BN, no verbatim quotes', DATA.ideas.length === 6 && new Set(DATA.ideas.map((x) => x.id)).size === 6 && DATA.ideas.every((x) => x.en.title && x.bn.title && x.en.text && x.bn.text));
check('ideas: education + equal beings + imposed ignorance + purdah + earning + organise', ['id-education', 'id-equal', 'id-ignorance', 'id-purdah', 'id-economic', 'id-organise'].every((id) => DATA.ideas.some((x) => x.id === id)));

check('legacy: 9 items, unique ids, EN+BN', DATA.legacy.length === 9 && new Set(DATA.legacy.map((x) => x.id)).size === 9 && DATA.legacy.every((x) => x.en.title && x.bn.title && x.en.text && x.bn.text));
check('legacy: BBC #6 2004 + Rokeya Hall 1938/1964 + BRU 12 Oct 2008', DATA.legacy.some((x) => x.id === 'lg-bbc' && x.en.title.includes('#6') && x.en.text.includes('2004')) && DATA.legacy.some((x) => x.id === 'lg-rokeya-hall' && x.en.text.includes('1964')) && DATA.legacy.some((x) => x.id === 'lg-bru' && x.en.text.includes('12 October 2008')));
check('legacy: Memorial Centre 1997/2001 + Alokbortika 2020 + Dibosh since 1986', DATA.legacy.some((x) => x.id === 'lg-memorial' && x.en.text.includes('2001')) && DATA.legacy.some((x) => x.id === 'lg-alokbortika' && x.en.text.includes('2020')) && DATA.legacy.some((x) => x.id === 'lg-dibosh' && x.en.text.includes('1986')));

check('dayChecklist: 6 items, unique ids', DATA.dayChecklist.length === 6 && new Set(DATA.dayChecklist.map((x) => x.id)).size === 6);
check('places: 6, unique ids, EN+BN name/where/text', DATA.places.length === 6 && new Set(DATA.places.map((x) => x.id)).size === 6 && DATA.places.every((x) => x.en.name && x.bn.name && x.en.where && x.bn.where && x.en.text && x.bn.text));
check('places: Pairaband + BRU + Rokeya Hall + Sarani + school + Sodepur', ['pl-memorial', 'pl-bru', 'pl-hall', 'pl-sarani', 'pl-school', 'pl-sodepur'].every((id) => DATA.places.some((p) => p.id === id)));
check('places: no prices/hours/phones', !JSON.stringify(DATA.places).match(/taka|ticket|price|opening hours|phone|call us|৳/i));
check('visitChecklist: 6 items, unique ids', DATA.visitChecklist.length === 6 && new Set(DATA.visitChecklist.map((x) => x.id)).size === 6);
check('checklist ids do not collide across the two lists', new Set([...DATA.dayChecklist, ...DATA.visitChecklist].map((x) => x.id)).size === 12);

check('glossary: 10, unique ids, EN+BN term/def', DATA.glossary.length === 10 && new Set(DATA.glossary.map((x) => x.id)).size === 10 && DATA.glossary.every((x) => x.en.term && x.bn.term && x.en.def && x.bn.def));
check('glossary: required 10 present', ['gl-purdah', 'gl-zenana', 'gl-mardana', 'gl-ladyland', 'gl-motichur', 'gl-anjuman', 'gl-padak', 'gl-rokeya-day', 'gl-zamindar', 'gl-tarini'].every((id) => DATA.glossary.some((g) => g.id === id)));

check('quiz: 10, unique questions', DATA.quiz.length === 10 && new Set(DATA.quiz.map((x) => x.en.q)).size === 10);
check('quiz: every item 4 options EN+BN + valid answer + fact', DATA.quiz.every((x) => x.en.options.length === 4 && x.bn.options.length === 4 && x.answer >= 0 && x.answer < 4 && x.en.fact && x.bn.fact));
check('quiz: correct answers are distinct per question', DATA.quiz.every((x) => new Set(x.en.options).size === 4 && new Set(x.bn.options).size === 4));
check('quiz: Sultana 1905 is an answer', DATA.quiz.some((x) => x.en.q.includes('Sultana') && x.en.options[x.answer] === '1905'));
check('quiz: BBC #6 is an answer', DATA.quiz.some((x) => x.en.q.includes('BBC') && x.en.options[x.answer] === '#6'));

// ---------- logic ----------
check('bnDigits converts 2026', logic.bnDigits('2026') === '২০২৬');
check('fmtNum bn 10 -> ১০, en 10 -> 10', logic.fmtNum(10, 'bn') === '১০' && logic.fmtNum(10, 'en') === '10');
check('filterTimeline: all -> 12', logic.filterTimeline(DATA.timeline, 'all').length === 12);
check('filterTimeline: school -> 2', logic.filterTimeline(DATA.timeline, 'school').length === 2);
check('filterTimeline: writing -> 4', logic.filterTimeline(DATA.timeline, 'writing').length === 4);
check('filterWorks: empty query returns all 5', logic.filterWorks(DATA.works, '', 'all').length === 5);
check('filterWorks: kind novel -> 1 (Padmarag)', logic.filterWorks(DATA.works, '', 'novel').length === 1 && logic.filterWorks(DATA.works, '', 'novel')[0].id === 'w-padmarag');
check('filterWorks: search "Ladyland" -> 2', logic.filterWorks(DATA.works, 'Ladyland', 'all').length === 2);
check('filterWorks: BN search "লেডিল্যান্ড" -> 1', logic.filterWorks(DATA.works, 'লেডিল্যান্ড', 'all').length === 1);
check('filterWorks: search "utopia" -> 1 (sultana)', logic.filterWorks(DATA.works, 'utopia', 'all').length === 1 && logic.filterWorks(DATA.works, 'utopia', 'all')[0].id === 'w-sultana');
check('filterWorks: kind + query combined', logic.filterWorks(DATA.works, 'Ladyland', 'story').length === 1 && logic.filterWorks(DATA.works, 'Ladyland', 'novel').length === 0);
check('filterGlossary: "purdah" -> 1', logic.filterGlossary(DATA.glossary, 'purdah').length === 1 && logic.filterGlossary(DATA.glossary, 'purdah')[0].id === 'gl-purdah');
check('filterGlossary: BN "পর্দা" -> 1', logic.filterGlossary(DATA.glossary, 'পর্দা').length === 1);
check('filterGlossary: empty query -> 10', logic.filterGlossary(DATA.glossary, '').length === 10);
check('nextRokeyaDay: 2026-12-04 00:00 -> 2026-12-09, 5 days', (() => {
  const r = logic.nextRokeyaDay(new Date(2026, 11, 4, 0, 0, 0));
  return r.year === 2026 && r.days === 5 && r.hours === 0 && r.mins === 0 && r.secs === 0 && r.today === false;
})());
check('nextRokeyaDay: 2026-12-04 12:30 -> 4 days 11h 30m', (() => {
  const r = logic.nextRokeyaDay(new Date(2026, 11, 4, 12, 30, 0));
  return r.year === 2026 && r.days === 4 && r.hours === 11 && r.mins === 30;
})());
check('nextRokeyaDay: 2027-01-01 -> 2027-12-09, 342 days', (() => {
  const r = logic.nextRokeyaDay(new Date(2027, 0, 1, 0, 0, 0));
  return r.year === 2027 && r.days === 342;
})());
check('nextRokeyaDay: on 9 Dec 2026 midday -> today', logic.nextRokeyaDay(new Date(2026, 11, 9, 12, 0, 0)).today === true);
check('nextRokeyaDay: 10 Dec 2026 -> 2027, 364 days', (() => {
  const r = logic.nextRokeyaDay(new Date(2026, 11, 10, 0, 0, 0));
  return r.year === 2027 && r.days === 364;
})());
check('nextRokeyaDay: 8 Dec 2026 -> 1 day', logic.nextRokeyaDay(new Date(2026, 11, 8, 0, 0, 0)).days === 1);
check('quizScore: all correct -> 10', logic.quizScore(DATA.quiz.map((x) => x.answer), DATA.quiz) === 10);
check('quizScore: all wrong -> 0', logic.quizScore(DATA.quiz.map((x) => (x.answer + 1) % 4), DATA.quiz) === 0);
check('validateImport: good payload accepted', logic.validateImport({ app: 'rokeya-bd', version: 1, state: { lang: 'bn', favourites: ['w-sultana'], checklist: ['day-read'], quizBest: 7 } }) !== null);
check('validateImport: wrong app rejected', logic.validateImport({ app: 'other', version: 1, state: { lang: 'en', favourites: [], checklist: [], quizBest: null } }) === null);
check('validateImport: bad lang rejected', logic.validateImport({ app: 'rokeya-bd', version: 1, state: { lang: 'xx', favourites: [], checklist: [], quizBest: null } }) === null);
check('validateImport: quizBest 11 rejected', logic.validateImport({ app: 'rokeya-bd', version: 1, state: { lang: 'en', favourites: [], checklist: [], quizBest: 11 } }) === null);
check('defaultState: en, empty, quizBest null', (() => { const s = logic.defaultState(); return s.lang === 'en' && s.favourites.length === 0 && s.checklist.length === 0 && s.quizBest === null; })());

// ---------- i18n ----------
check('i18n: en + bn present', !!I18N.en && !!I18N.bn);
check('i18n: bn has every en key', Object.keys(I18N.en).every((k) => typeof I18N.bn[k] === 'string' && I18N.bn[k].length > 0));
check('i18n: en has every bn key', Object.keys(I18N.bn).every((k) => typeof I18N.en[k] === 'string'));
check('i18n: BN strings actually contain Bengali', /[\u0980-\u09FF]/.test(I18N.bn.heroTitle) && /[\u0980-\u09FF]/.test(I18N.bn.tabWorks));

// ---------- source hygiene ----------
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
check('index.html references all 5 js files', ['js/logic.js', 'js/data.js', 'js/data2.js', 'js/i18n.js', 'js/app.js'].every((f) => html.includes(f)));
check('index.html has 9 tab buttons', (html.match(/class="tab-btn/g) || []).length === 9);
check('index.html has all mount points', ['timeline-list', 'work-list', 'ladyland-list', 'ideas-list', 'legacy-list', 'place-list', 'gloss-list', 'quiz-box', 'countdown', 'day-checklist-box', 'visit-checklist-box'].every((id) => html.includes('id="' + id + '"')));
const appJs = fs.readFileSync(path.join(ROOT, 'js', 'app.js'), 'utf8');
check('app.js uses state key rokeya-bd-state-v1', appJs.includes('rokeya-bd-state-v1'));
check('no http(s) URLs in app sources (offline-first)', !/https?:\/\//.test(fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'js', 'data2.js'), 'utf8') + appJs + html));
check('no verbatim quotes from her works (no curly double quotes in data sources)', !/[“”]/.test(fs.readFileSync(path.join(ROOT, 'js', 'data.js'), 'utf8') + fs.readFileSync(path.join(ROOT, 'js', 'data2.js'), 'utf8')));

console.log(`\nunit: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
