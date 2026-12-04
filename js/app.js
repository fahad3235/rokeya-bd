// Rokeya BD — UI. Depends on js/data.js + js/data2.js (DATA), js/i18n.js (I18N), js/logic.js (ROKEYA_LOGIC).
'use strict';
(function () {
  var L = window.ROKEYA_LOGIC;
  var KEY = 'rokeya-bd-state-v1';
  var state = load();

  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return L.defaultState();
      var parsed = JSON.parse(raw);
      if (parsed.lang !== 'en' && parsed.lang !== 'bn') return L.defaultState();
      return {
        lang: parsed.lang,
        favourites: Array.isArray(parsed.favourites) ? parsed.favourites : [],
        checklist: Array.isArray(parsed.checklist) ? parsed.checklist : [],
        quizBest: typeof parsed.quizBest === 'number' ? parsed.quizBest : null
      };
    } catch (e) { return L.defaultState(); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); }
  function t(key) { return (I18N[state.lang] && I18N[state.lang][key]) || I18N.en[key] || key; }
  function fill(str, vars) {
    return String(str).replace(/\{(\w+)\}/g, function (_, k) { return vars[k] !== undefined ? vars[k] : '{' + k + '}'; });
  }
  function num(n) { return L.fmtNum(n, state.lang); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // ---------- language ----------
  function applyLang() {
    document.documentElement.lang = state.lang === 'bn' ? 'bn' : 'en';
    document.querySelectorAll('[data-i18n]').forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-ph]').forEach(function (el) { el.placeholder = t(el.dataset.i18nPh); });
    document.getElementById('lang-btn').textContent = state.lang === 'en' ? 'বাংলা' : 'English';
    renderAll();
  }

  // ---------- tabs ----------
  function switchTab(name) {
    document.querySelectorAll('.tab-btn').forEach(function (b) { b.classList.toggle('active', b.dataset.tab === name); });
    document.querySelectorAll('.tab-panel').forEach(function (p) { p.classList.toggle('active', p.id === 'tab-' + name); });
  }

  // ---------- life ----------
  var tlEra = 'all';
  function renderTimeline() {
    var list = L.filterTimeline(DATA.timeline, tlEra);
    document.getElementById('timeline-count').textContent = fill(t('countEvents'), { n: num(list.length), total: num(DATA.timeline.length) });
    var box = document.getElementById('timeline-list');
    if (!list.length) { box.innerHTML = '<p class="empty">' + esc(t('emptyEvents')) + '</p>'; return; }
    box.innerHTML = list.map(function (ev) {
      var d = ev[state.lang];
      return '<li class="tl-item"><span class="tl-year">' + esc(ev.year) + '</span>' +
        '<h3>' + esc(d.title) + '</h3><p>' + esc(d.text) + '</p></li>';
    }).join('');
  }

  // ---------- works ----------
  var workQuery = '', workKind = 'all', favOnly = false;
  function renderWorks() {
    var list = L.filterWorks(DATA.works, workQuery, workKind);
    if (favOnly) list = list.filter(function (w) { return state.favourites.includes(w.id); });
    document.getElementById('work-count').textContent = fill(t('countWorks'), { n: num(list.length), total: num(DATA.works.length) });
    var box = document.getElementById('work-list');
    if (!list.length) { box.innerHTML = '<p class="empty">' + esc(t('emptyWorks')) + '</p>'; return; }
    box.innerHTML = list.map(function (w) {
      var d = w[state.lang];
      var fav = state.favourites.includes(w.id);
      return '<article class="work-card" data-id="' + w.id + '">' +
        '<div class="work-head"><h3>' + esc(d.title) + '</h3>' +
        '<button class="btn small fav-btn" data-fav="' + w.id + '">' + (fav ? esc(t('favRemove')) : esc(t('favAdd'))) + '</button></div>' +
        '<p class="tr">' + esc(w.tr) + ' · ' + esc(w.year) + '</p>' +
        '<p class="theme-tag">' + esc(d.kindLabel) + '</p>' +
        '<p><strong>' + esc(t('summaryLabel')) + ':</strong> ' + esc(d.summary) + '</p></article>';
    }).join('');
    box.querySelectorAll('.fav-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.dataset.fav;
        var i = state.favourites.indexOf(id);
        if (i >= 0) state.favourites.splice(i, 1); else state.favourites.push(id);
        save(); renderWorks();
      });
    });
  }

  // ---------- ladyland ----------
  function renderLadyland() {
    document.getElementById('ladyland-list').innerHTML = DATA.ladyland.map(function (item) {
      var d = item[state.lang];
      return '<article class="phil-card"><h3>' + esc(d.title) + '</h3><p>' + esc(d.text) + '</p></article>';
    }).join('');
  }

  // ---------- ideas ----------
  function renderIdeas() {
    document.getElementById('ideas-list').innerHTML = DATA.ideas.map(function (p) {
      var d = p[state.lang];
      return '<article class="phil-card"><h3>' + esc(d.title) + '</h3><p>' + esc(d.text) + '</p></article>';
    }).join('');
  }

  // ---------- legacy ----------
  var countdownTimer = null;
  function renderCountdown() {
    var next = L.nextRokeyaDay(new Date());
    var cd = document.getElementById('countdown');
    if (!cd) return;
    if (next.today) {
      cd.textContent = t('rokeyaDayToday') + ' — 9 December ' + num(next.year);
      return;
    }
    cd.textContent = fill(t('countdownDays'), { d: num(next.days), h: num(next.hours), m: num(next.mins), s: num(next.secs) }) + ' — 9 December ' + num(next.year);
  }
  function renderLegacy() {
    document.getElementById('legacy-list').innerHTML = DATA.legacy.map(function (g) {
      var d = g[state.lang];
      return '<article class="legacy-card"><h3>' + esc(d.title) + '</h3><p class="when">' + esc(g.year) + '</p><p>' + esc(d.text) + '</p></article>';
    }).join('');
    renderChecklist('day', DATA.dayChecklist);
    renderCountdown();
    if (countdownTimer) clearInterval(countdownTimer);
    countdownTimer = setInterval(renderCountdown, 1000);
  }

  // ---------- shared checklist renderer (day + visit) ----------
  function renderChecklist(prefix, items) {
    var done = items.filter(function (c) { return state.checklist.includes(c.id); }).length;
    document.getElementById(prefix + '-progress').textContent = fill(t('checklistProgress'), { done: num(done), total: num(items.length) });
    document.getElementById(prefix + '-fill').style.width = Math.round(done / items.length * 100) + '%';
    document.getElementById(prefix + '-checklist-box').innerHTML = items.map(function (c) {
      var checked = state.checklist.includes(c.id);
      return '<label class="check-item"><input type="checkbox" data-check="' + c.id + '"' + (checked ? ' checked' : '') + '> <span>' + esc(c[state.lang]) + '</span></label>';
    }).join('');
    document.querySelectorAll('#' + prefix + '-checklist-box input').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var id = cb.dataset.check;
        var i = state.checklist.indexOf(id);
        if (cb.checked && i < 0) state.checklist.push(id);
        if (!cb.checked && i >= 0) state.checklist.splice(i, 1);
        save(); renderChecklist(prefix, items);
      });
    });
  }

  // ---------- visit ----------
  function renderVisit() {
    document.getElementById('place-list').innerHTML = DATA.places.map(function (p) {
      var d = p[state.lang];
      return '<article class="gather-card"><h3>' + esc(d.name) + '</h3><p class="when">' + esc(d.where) + '</p><p>' + esc(d.text) + '</p></article>';
    }).join('');
    renderChecklist('visit', DATA.visitChecklist);
  }

  // ---------- glossary ----------
  var glossQuery = '';
  function renderGlossary() {
    var list = L.filterGlossary(DATA.glossary, glossQuery);
    document.getElementById('gloss-count').textContent = fill(t('countTerms'), { n: num(list.length), total: num(DATA.glossary.length) });
    var box = document.getElementById('gloss-list');
    if (!list.length) { box.innerHTML = '<p class="empty">' + esc(t('emptyGloss')) + '</p>'; return; }
    box.innerHTML = list.map(function (g) {
      var d = g[state.lang];
      return '<article class="gloss-card"><h3>' + esc(d.term) + ' <span class="gloss-bn">' + esc(g.bn.term) + '</span></h3><p>' + esc(d.def) + '</p></article>';
    }).join('');
  }

  // ---------- quiz ----------
  var quizRun = null; // {items:[{q, options:[{text,correct}], fact}], idx, score}
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = a[i]; a[i] = a[j]; a[j] = tmp; }
    return a;
  }
  function startQuiz() {
    var items = shuffle(DATA.quiz).map(function (item) {
      var d = item[state.lang];
      var opts = d.options.map(function (text, i) { return { text: text, correct: i === item.answer }; });
      return { q: d.q, options: shuffle(opts), fact: d.fact };
    });
    quizRun = { items: items, idx: 0, score: 0 };
    renderQuizQ();
  }
  function renderQuizQ() {
    var box = document.getElementById('quiz-box');
    var item = quizRun.items[quizRun.idx];
    box.innerHTML = '<p class="qof">' + fill(t('quizQof'), { i: num(quizRun.idx + 1), total: num(quizRun.items.length) }) + '</p>' +
      '<h3>' + esc(item.q) + '</h3>' +
      item.options.map(function (o, i) { return '<button class="btn option" data-opt="' + i + '">' + esc(o.text) + '</button>'; }).join('') +
      '<p id="quiz-feedback" class="feedback" aria-live="polite"></p>' +
      '<p id="quiz-fact" class="fact-note" hidden></p>' +
      '<button class="btn" id="quiz-next" hidden>' + (quizRun.idx === quizRun.items.length - 1 ? esc(t('quizFinish')) : esc(t('quizNext'))) + '</button>';
    box.querySelectorAll('.option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var chosen = quizRun.items[quizRun.idx].options[Number(btn.dataset.opt)];
        box.querySelectorAll('.option').forEach(function (b) { b.disabled = true; });
        if (chosen.correct) {
          btn.classList.add('right');
          quizRun.score++;
          document.getElementById('quiz-feedback').textContent = t('quizCorrect');
        } else {
          btn.classList.add('wrong');
          var right = quizRun.items[quizRun.idx].options.find(function (o) { return o.correct; });
          document.getElementById('quiz-feedback').textContent = fill(t('quizWrong'), { a: right.text });
          box.querySelectorAll('.option').forEach(function (b) {
            if (quizRun.items[quizRun.idx].options[Number(b.dataset.opt)].correct) b.classList.add('right');
          });
        }
        var fact = document.getElementById('quiz-fact');
        fact.textContent = quizRun.items[quizRun.idx].fact;
        fact.hidden = false;
        document.getElementById('quiz-next').hidden = false;
      });
    });
    document.getElementById('quiz-next').addEventListener('click', function () {
      quizRun.idx++;
      if (quizRun.idx >= quizRun.items.length) finishQuiz(); else renderQuizQ();
    });
  }
  function finishQuiz() {
    var box = document.getElementById('quiz-box');
    if (state.quizBest === null || quizRun.score > state.quizBest) { state.quizBest = quizRun.score; save(); }
    box.innerHTML = '<p class="score">' + fill(t('quizScore'), { n: num(quizRun.score) }) + '</p>' +
      '<p>' + fill(t('quizBest'), { n: num(state.quizBest) }) + '</p>' +
      '<button class="btn" id="quiz-again">' + esc(t('quizAgain')) + '</button>';
    document.getElementById('quiz-again').addEventListener('click', startQuiz);
    renderQuizIntro();
  }
  function renderQuizIntro() {
    var best = document.getElementById('quiz-best');
    best.textContent = state.quizBest === null ? '' : fill(t('quizBest'), { n: num(state.quizBest) });
  }

  // ---------- data tab ----------
  function bindDataTab() {
    document.getElementById('export-btn').addEventListener('click', function () {
      var payload = { app: 'rokeya-bd', version: 1, state: state };
      var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'rokeya-bd-backup.json';
      a.click();
      URL.revokeObjectURL(a.href);
      document.getElementById('data-msg').textContent = t('dataExported');
    });
    document.getElementById('import-file').addEventListener('change', function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var next = L.validateImport(JSON.parse(reader.result));
          if (!next) { document.getElementById('data-msg').textContent = t('dataImportBad'); return; }
          state = next; save(); applyLang();
          document.getElementById('data-msg').textContent = t('dataImported');
        } catch (e) { document.getElementById('data-msg').textContent = t('dataImportBad'); }
      };
      reader.readAsText(file);
      ev.target.value = '';
    });
    document.getElementById('erase-btn').addEventListener('click', function () {
      var answer = window.prompt(t('dataErasePrompt'));
      if (answer !== 'DELETE') return;
      state = L.defaultState(); save(); applyLang();
      document.getElementById('data-msg').textContent = t('dataErased');
    });
  }

  function renderAll() {
    renderTimeline(); renderWorks(); renderLadyland(); renderIdeas(); renderLegacy(); renderVisit(); renderGlossary(); renderQuizIntro();
    if (quizRun) { /* keep current quiz screen; language switch restarts it */ quizRun = null; document.getElementById('quiz-box').innerHTML = '<button class="btn" id="quiz-start">' + esc(t('quizStart')) + '</button>'; bindQuizStart(); }
  }

  function bindQuizStart() {
    var btn = document.getElementById('quiz-start');
    if (btn) btn.addEventListener('click', startQuiz);
  }

  // ---------- init ----------
  document.querySelectorAll('.tab-btn').forEach(function (b) {
    b.addEventListener('click', function () { switchTab(b.dataset.tab); });
  });
  document.getElementById('lang-btn').addEventListener('click', function () {
    state.lang = state.lang === 'en' ? 'bn' : 'en';
    save(); applyLang();
  });
  document.getElementById('tl-era').addEventListener('change', function (e) { tlEra = e.target.value; renderTimeline(); });
  document.getElementById('work-search').addEventListener('input', function (e) { workQuery = e.target.value; renderWorks(); });
  document.getElementById('work-kind').addEventListener('change', function (e) { workKind = e.target.value; renderWorks(); });
  document.getElementById('fav-only').addEventListener('click', function (e) { favOnly = e.target.checked; renderWorks(); });
  document.getElementById('gloss-search').addEventListener('input', function (e) { glossQuery = e.target.value; renderGlossary(); });
  bindQuizStart();
  bindDataTab();
  applyLang();
})();
