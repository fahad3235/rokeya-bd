// Headless-Chrome smoke test for Rokeya BD.
// Drives the Playwright-cached headless_shell over CDP with Node's built-in
// WebSocket (no npm deps). Run from the project root:
//   node tests/smoke.mjs [1280|390]
// Exits 0 only if all pass.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = path.join(process.env.HOME, '.cache/ms-playwright/chromium_headless_shell-1187/chrome-linux/headless_shell');
const PORT = 9251;
const WIDTH = parseInt(process.argv[2] || '1280', 10);
const HEIGHT = WIDTH <= 480 ? 844 : 800;
const URL = 'file://' + path.join(ROOT, 'index.html');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('  PASS ' + name); }
  else { fail++; console.log('  FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeout = 15000, label = 'condition') {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    try { if (await fn()) return true; } catch { /* retry */ }
    await sleep(150);
  }
  throw new Error('timeout waiting for ' + label);
}

let chrome = null, ws = null;
let promptAnswer = 'DELETE';
try {
  chrome = spawn(CHROME, [
    '--headless=new', '--no-sandbox', '--disable-gpu',
    `--remote-debugging-port=${PORT}`, '--no-first-run', 'about:blank',
  ], { stdio: 'ignore' });
  await sleep(1500);
  let targets = null;
  for (let i = 0; i < 40; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      targets = await res.json();
      if (targets && targets.length) break;
    } catch { /* retry */ }
    await sleep(250);
  }
  if (!targets) throw new Error('DevTools endpoint never came up');

  const pageTarget = targets.find((t) => t.type === 'page');
  ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let id = 0;
  const pending = new Map();
  const consoleErrors = [];
  const failedReqs = [];
  const netReqs = [];
  const send = (method, params = {}) => new Promise((resolve) => {
    const mid = ++id;
    pending.set(mid, resolve);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
    if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text + ' ' + (msg.params.exceptionDetails.exception?.description || ''));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description || '').join(' '));
    }
    if (msg.method === 'Network.loadingFailed') {
      failedReqs.push(msg.params.errorText);
    }
    if (msg.method === 'Network.requestWillBeSent') {
      const u = msg.params.request.url || '';
      if (u.startsWith('http://') || u.startsWith('https://')) netReqs.push(u);
    }
    if (msg.method === 'Page.javascriptDialogOpening') {
      send('Page.handleJavaScriptDialog', { accept: true, promptText: promptAnswer });
    }
  };
  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) throw new Error('page JS error: ' + JSON.stringify(r.result.exceptionDetails));
    return r.result?.result?.value;
  };
  const setVal = async (elId, value) => {
    await evalJs(`document.getElementById("${elId}").value = ${JSON.stringify(value)}`);
    await evalJs(`document.getElementById("${elId}").dispatchEvent(new Event("input", { bubbles: true }))`);
    await sleep(400);
  };
  const setSelect = async (elId, value) => {
    await evalJs(`document.getElementById("${elId}").value = ${JSON.stringify(value)}`);
    await evalJs(`document.getElementById("${elId}").dispatchEvent(new Event("change", { bubbles: true }))`);
    await sleep(300);
  };
  const getState = () => evalJs('JSON.parse(localStorage.getItem("rokeya-bd-state-v1"))');
  const clickTab = async (tab) => {
    await evalJs(`document.querySelector('.tab-btn[data-tab="${tab}"]').click()`);
    await sleep(300);
  };

  await send('Runtime.enable');
  await send('Page.enable');
  await send('Network.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: WIDTH, height: HEIGHT, deviceScaleFactor: 1, mobile: WIDTH <= 480 });
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'page load');
  await sleep(500);
  await evalJs('localStorage.clear()');
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload');
  await sleep(500);

  console.log(`smoke @ ${WIDTH}x${HEIGHT}: ${URL}`);
  check('page title', (await evalJs('document.title')).includes('Rokeya BD'));
  check('h1 Rokeya BD', (await evalJs('document.querySelector("h1").textContent')).includes('Rokeya BD'));
  check('4 fact cards', (await evalJs('document.querySelectorAll(".fact").length')) === 4);
  check('fact strip mentions BBC 2004: #6', (await evalJs('document.querySelector(".facts").textContent')).includes('BBC 2004: #6'));
  check('9 tab buttons', (await evalJs('document.querySelectorAll(".tab-btn").length')) === 9);
  check('12 timeline items', (await evalJs('document.querySelectorAll(".tl-item").length')) === 12);
  check('timeline mentions 9 Dec 1880', (await evalJs('document.getElementById("timeline-list").textContent')).includes('9 December 1880'));
  check('timeline mentions 16 March 1911', (await evalJs('document.getElementById("timeline-list").textContent')).includes('16 March 1911'));
  check('timeline mentions 1931 Abarodhbashini', (await evalJs('document.getElementById("timeline-list").textContent')).includes('Abarodhbashini'));
  check('count line 12 of 12', (await evalJs('document.getElementById("timeline-count").textContent')).includes('12 of 12'));
  await setSelect('tl-era', 'school');
  check('era filter school -> 2', (await evalJs('document.querySelectorAll(".tl-item").length')) === 2);
  await setSelect('tl-era', 'writing');
  check('era filter writing -> 4', (await evalJs('document.querySelectorAll(".tl-item").length')) === 4);
  await setSelect('tl-era', 'all');
  check('era filter all -> 12', (await evalJs('document.querySelectorAll(".tl-item").length')) === 12);
  check('no console errors on load', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests on load', failedReqs.length === 0, failedReqs.join(' | '));

  // ---- Works ----
  await clickTab('works');
  check('5 work cards', (await evalJs('document.querySelectorAll(".work-card").length')) === 5);
  check('count line 5 of 5', (await evalJs('document.getElementById("work-count").textContent')).includes('5 of 5'));
  await setVal('work-search', 'utopia');
  check('search utopia -> 1 card', (await evalJs('document.querySelectorAll(".work-card").length')) === 1);
  await setVal('work-search', 'লেডিল্যান্ড');
  check('BN search লেডিল্যান্ড -> 1 card', (await evalJs('document.querySelectorAll(".work-card").length')) === 1);
  await setVal('work-search', '');
  check('clear search -> 5 cards', (await evalJs('document.querySelectorAll(".work-card").length')) === 5);
  await setSelect('work-kind', 'novel');
  check('filter novel -> 1', (await evalJs('document.querySelectorAll(".work-card").length')) === 1);
  await setSelect('work-kind', 'all');
  check('clear filter -> 5', (await evalJs('document.querySelectorAll(".work-card").length')) === 5);
  await evalJs('document.querySelector(\'[data-fav="w-sultana"]\').click()');
  await sleep(300);
  check('favourite w-sultana persisted', (await getState()).favourites.includes('w-sultana'));
  await evalJs('document.getElementById("fav-only").click()');
  await sleep(300);
  check('fav-only -> 1 card', (await evalJs('document.querySelectorAll(".work-card").length')) === 1);
  await evalJs('document.getElementById("fav-only").click()');
  await sleep(300);
  check('fav-only off -> 5 cards', (await evalJs('document.querySelectorAll(".work-card").length')) === 5);
  check('work card shows summary', (await evalJs('document.getElementById("work-list").textContent')).includes('Ladyland'));

  // ---- Ladyland ----
  await clickTab('ladyland');
  check('6 ladyland cards', (await evalJs('document.querySelectorAll("#ladyland-list .phil-card").length')) === 6);
  check('ladyland mentions flying cars', (await evalJs('document.getElementById("ladyland-list").textContent')).includes('Flying cars'));
  check('why-it-matters mentions Herland 1915', (await evalJs('document.getElementById("tab-ladyland").textContent')).includes('Herland'));

  // ---- Ideas ----
  await clickTab('ideas');
  check('6 idea cards', (await evalJs('document.querySelectorAll("#ideas-list .phil-card").length')) === 6);
  check('ideas mention education as liberation', (await evalJs('document.getElementById("ideas-list").textContent')).includes('Education is liberation'));

  // ---- Legacy ----
  await clickTab('legacy');
  check('9 legacy cards', (await evalJs('document.querySelectorAll(".legacy-card").length')) === 9);
  check('legacy mentions BBC #6', (await evalJs('document.getElementById("legacy-list").textContent')).includes('#6'));
  check('legacy mentions Rokeya Hall', (await evalJs('document.getElementById("legacy-list").textContent')).includes('Rokeya Hall'));
  check('countdown mentions 9 December', (await evalJs('document.getElementById("countdown").textContent')).includes('9 December'));
  // Expected days = floor of real remaining time to midnight on 9 Dec (same math as the app).
  const nowD = new Date();
  let targetD = new Date(nowD.getFullYear(), 11, 9, 0, 0, 0);
  if (targetD <= nowD && !(nowD.getMonth() === 11 && nowD.getDate() === 9)) targetD = new Date(nowD.getFullYear() + 1, 11, 9, 0, 0, 0);
  const expectedDays = Math.floor((targetD - nowD) / 86400000);
  check('countdown days value matches logic', (await evalJs('document.getElementById("countdown").textContent')).includes(expectedDays + ' days'), 'expected ' + expectedDays + ' days');
  check('countdown shows hours/min/sec', /hours, \d+ minutes, \d+ seconds/.test(await evalJs('document.getElementById("countdown").textContent')));
  check('6 Rokeya Day checklist items', (await evalJs('document.querySelectorAll("#day-checklist-box .check-item").length')) === 6);
  check('day progress starts 0 of 6', (await evalJs('document.getElementById("day-progress").textContent')).includes('0 of 6'));
  await evalJs('document.querySelector(\'[data-check="day-read"]\').click()');
  await sleep(300);
  check('day checklist tick persisted', (await getState()).checklist.includes('day-read'));
  check('day progress 1 of 6 after 1 tick', (await evalJs('document.getElementById("day-progress").textContent')).includes('1 of 6'));
  check('day progress bar ~17%', (await evalJs('document.getElementById("day-fill").style.width')) === '17%');

  // ---- Visit ----
  await clickTab('visit');
  check('6 place cards', (await evalJs('document.querySelectorAll(".gather-card").length')) === 6);
  check('places mention Pairaband', (await evalJs('document.getElementById("place-list").textContent')).includes('Pairaband'));
  check('places mention Sodepur', (await evalJs('document.getElementById("place-list").textContent')).includes('Sodepur'));
  check('no-hours note present', (await evalJs('document.getElementById("tab-visit").textContent')).includes('NO opening hours'));
  check('6 visit checklist items', (await evalJs('document.querySelectorAll("#visit-checklist-box .check-item").length')) === 6);
  check('visit progress starts 0 of 6', (await evalJs('document.getElementById("visit-progress").textContent')).includes('0 of 6'));
  await evalJs('document.querySelector(\'[data-check="visit-verify"]\').click()');
  await sleep(300);
  check('visit checklist tick persisted', (await getState()).checklist.includes('visit-verify'));
  check('visit progress 1 of 6', (await evalJs('document.getElementById("visit-progress").textContent')).includes('1 of 6'));
  check('both checklists kept separately (2 items total)', (await getState()).checklist.length === 2);

  // ---- Glossary ----
  await clickTab('glossary');
  check('10 glossary cards', (await evalJs('document.querySelectorAll(".gloss-card").length')) === 10);
  await setVal('gloss-search', 'purdah');
  check('search purdah -> 1 card', (await evalJs('document.querySelectorAll(".gloss-card").length')) === 1);
  await setVal('gloss-search', 'পর্দা');
  check('BN search পর্দা -> 1 card', (await evalJs('document.querySelectorAll(".gloss-card").length')) === 1);
  await setVal('gloss-search', '');
  check('clear search -> 10 cards', (await evalJs('document.querySelectorAll(".gloss-card").length')) === 10);

  // ---- Quiz (answer by matching known correct text) ----
  const ANSWERS = {
    'When was Begum Rokeya born': '9 December 1880',
    'Who taught Rokeya in secret': 'Her elder brother Ibrahim and elder sister Karimunnesa',
    'Sultana': '1905',
    'who lives in seclusion in the mardana': 'Men',
    'How many students': '5',
    'reopen her school in Calcutta': '16 March 1911',
    'found in 1916': 'Anjuman-e-Khawateen-e-Islam',
    'Tarini Bhavan': 'Padmarag',
    'BBC': '#6',
    'Rokeya Day': '9 December, her birth and death day',
  };
  await clickTab('quiz');
  await evalJs('document.getElementById("quiz-start").click()');
  await sleep(400);
  check('quiz Q1 shown', (await evalJs('document.querySelector("#quiz-box .qof").textContent')).includes('Question 1 of 10'));
  check('quiz has 4 options', (await evalJs('document.querySelectorAll("#quiz-box .option").length')) === 4);
  for (let qi = 0; qi < 10; qi++) {
    const qText = await evalJs('document.querySelector("#quiz-box h3").textContent');
    const key = Object.keys(ANSWERS).find((k) => qText.includes(k));
    if (!key) throw new Error('unknown quiz question: ' + qText);
    const want = ANSWERS[key];
    await evalJs(`Array.from(document.querySelectorAll("#quiz-box .option")).find((b) => b.textContent.trim() === ${JSON.stringify(want)}).click()`);
    await sleep(250);
    const fb = await evalJs('document.getElementById("quiz-feedback").textContent');
    if (!fb.includes('Correct!')) throw new Error('expected Correct! got: ' + fb);
    const factShown = await evalJs('!document.getElementById("quiz-fact").hidden && document.getElementById("quiz-fact").textContent.length > 10');
    if (!factShown) throw new Error('per-answer fact not shown for: ' + qText);
    await evalJs('document.getElementById("quiz-next").click()');
    await sleep(250);
  }
  const scoreText = await evalJs('document.querySelector("#quiz-box .score") ? document.querySelector("#quiz-box .score").textContent : ""');
  check('quiz finished, score 10 out of 10', scoreText.includes('10 out of 10'), scoreText);
  check('quiz best 10 persisted', (await getState()).quizBest === 10);
  await evalJs('document.getElementById("quiz-again").click()');
  await sleep(400);
  check('quiz restart shows Q1 again', (await evalJs('document.querySelector("#quiz-box .qof").textContent')).includes('Question 1 of 10'));

  // ---- Export / import ----
  await clickTab('data');
  await evalJs('document.getElementById("export-btn").click()');
  await sleep(300);
  check('export click: no errors', consoleErrors.length === 0, consoleErrors.join(' | '));
  await evalJs(`(() => {
    const f = new File([JSON.stringify({ app: 'wrong' })], 'bad.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('import-file');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('bad import rejected, fav kept', (await getState()).favourites.includes('w-sultana'));
  await evalJs(`(() => {
    const payload = { app: 'rokeya-bd', version: 1, state: { lang: 'en', favourites: ['w-motichur'], checklist: ['day-read', 'visit-verify'], quizBest: 7 } };
    const f = new File([JSON.stringify(payload)], 'good.json', { type: 'application/json' });
    const dt = new DataTransfer(); dt.items.add(f);
    const input = document.getElementById('import-file');
    input.files = dt.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(500);
  check('good import: fav w-motichur', (await getState()).favourites.includes('w-motichur'));
  check('good import: quizBest 7', (await getState()).quizBest === 7);
  check('good import: checklist 2 items', (await getState()).checklist.length === 2);

  // ---- Reload persistence ----
  await send('Page.navigate', { url: URL });
  await waitFor(async () => (await evalJs('document.readyState')) === 'complete', 15000, 'reload 2');
  await sleep(500);
  check('imported fav survives reload', (await getState()).favourites.includes('w-motichur'));
  check('imported checklist survives reload', (await getState()).checklist.includes('day-read'));
  check('imported quizBest survives reload', (await getState()).quizBest === 7);

  // ---- Language toggle ----
  await evalJs('document.getElementById("lang-btn").click()');
  await sleep(400);
  check('BN h1 রোকেয়া বিডি', (await evalJs('document.querySelector("h1").textContent')).includes('রোকেয়া বিডি'));
  await clickTab('works');
  check('BN count uses Bengali digits', (await evalJs('document.getElementById("work-count").textContent')).includes('৫'));
  check('language persisted bn', (await getState()).lang === 'bn');
  await evalJs('document.getElementById("lang-btn").click()');
  await sleep(400);
  check('back to EN title', (await evalJs('document.querySelector("h1").textContent')).includes('Rokeya BD'));

  // ---- Erase (window.prompt handled via CDP dialog handler) ----
  await clickTab('data');
  promptAnswer = 'nope';
  await evalJs('document.getElementById("erase-btn").click()');
  await sleep(600);
  check('wrong erase word keeps data', (await getState()).favourites.includes('w-motichur'));
  promptAnswer = 'DELETE';
  await evalJs('document.getElementById("erase-btn").click()');
  await sleep(600);
  const erased = await evalJs('(() => { const s = JSON.parse(localStorage.getItem("rokeya-bd-state-v1")); return s && s.favourites.length === 0 && s.checklist.length === 0 && s.quizBest === null; })()');
  check('DELETE resets state to defaults', erased === true);

  // ---- Layout / errors ----
  const overflow = await evalJs('document.documentElement.scrollWidth - document.documentElement.clientWidth');
  check('no horizontal overflow', overflow === 0, 'overflow=' + overflow);
  check('no console errors during whole run', consoleErrors.length === 0, consoleErrors.join(' | '));
  check('no failed requests during whole run', failedReqs.length === 0, failedReqs.join(' | '));
  check('zero network requests (offline-first)', netReqs.length === 0, netReqs.join(' | '));

  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(ROOT, 'tests', `smoke-${WIDTH}.png`), Buffer.from(shot.result.data, 'base64'));
  console.log(`screenshot saved: tests/smoke-${WIDTH}.png`);
} catch (e) {
  console.log('  FAIL smoke harness error :: ' + (e && e.message ? e.message : e));
  fail++;
} finally {
  try { if (ws) ws.close(); } catch { /* ignore */ }
  try { if (chrome) chrome.kill(); } catch { /* ignore */ }
}

console.log(`\nsmoke @ ${WIDTH}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
