// Rokeya BD — pure logic (no DOM). Node-testable: `node tests/test.js`
// Works in the browser too (attached as window.ROKEYA_LOGIC).
'use strict';
(function (root) {
  var WORK_KINDS = ['essays', 'story', 'novel', 'reports', 'translation'];
  var ERAS = ['childhood', 'writing', 'school', 'organising'];
  var APP = 'rokeya-bd';
  var VERSION = 1;

  function defaultState() {
    return { lang: 'en', favourites: [], checklist: [], quizBest: null };
  }

  // Convert ASCII digits to Bengali digits (for bn UI).
  function bnDigits(input) {
    var map = { '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯' };
    return String(input).replace(/[0-9]/g, function (d) { return map[d]; });
  }

  function fmtNum(n, lang) {
    return lang === 'bn' ? bnDigits(n) : String(n);
  }

  function filterTimeline(events, era) {
    if (!era || era === 'all') return events.slice();
    return events.filter(function (e) { return e.era === era; });
  }

  // Search works by EN title, BN title, transliteration, kind label, or summary.
  function filterWorks(works, query, kind) {
    var q = (query || '').trim().toLowerCase();
    return works.filter(function (w) {
      if (kind && kind !== 'all' && w.kind !== kind) return false;
      if (!q) return true;
      var hay = [w.en.title, w.bn.title, w.tr, w.en.summary, w.bn.summary,
        w.en.kindLabel, w.bn.kindLabel, (w.tags || []).join(' ')].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  function filterGlossary(terms, query) {
    var q = (query || '').trim().toLowerCase();
    if (!q) return terms.slice();
    return terms.filter(function (t) {
      var hay = [t.en.term, t.bn.term, t.en.def, t.bn.def].join(' ').toLowerCase();
      return hay.includes(q);
    });
  }

  // Countdown to the next 9 December (Rokeya Day, observed every year).
  // `now` defaults to the current date/time; accepts a Date for testing.
  // Returns days/hours/mins/secs remaining to midnight at the start of 9 December.
  function nextRokeyaDay(now) {
    var d = now instanceof Date ? now : new Date();
    var y = d.getFullYear();
    var target = new Date(y, 11, 9, 0, 0, 0); // months 0-based: 11 = December
    if (target.getTime() <= d.getTime() && !(d.getMonth() === 11 && d.getDate() === 9 && d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 0)) {
      // Past this year's 9 December (and not exactly at its midnight): roll to next year.
      if (d.getMonth() === 11 && d.getDate() === 9) {
        // It IS 9 December, later in the day: today is Rokeya Day.
        return { month: 11, day: 9, year: y, days: 0, hours: 0, mins: 0, secs: 0, today: true };
      }
      target = new Date(y + 1, 11, 9, 0, 0, 0);
    }
    var diffMs = target.getTime() - d.getTime();
    if (diffMs <= 0) {
      return { month: 11, day: 9, year: target.getFullYear(), days: 0, hours: 0, mins: 0, secs: 0, today: true };
    }
    var totalSecs = Math.floor(diffMs / 1000);
    var days = Math.floor(totalSecs / 86400);
    var hours = Math.floor((totalSecs % 86400) / 3600);
    var mins = Math.floor((totalSecs % 3600) / 60);
    var secs = totalSecs % 60;
    return { month: 11, day: 9, year: target.getFullYear(), days: days, hours: hours, mins: mins, secs: secs, today: false };
  }

  function quizScore(answers, quiz) {
    var score = 0;
    quiz.forEach(function (item, i) { if (answers[i] === item.answer) score++; });
    return score;
  }

  // Strict import validation: only our own exported shape is accepted.
  function validateImport(obj) {
    if (!obj || typeof obj !== 'object') return null;
    if (obj.app !== APP || obj.version !== VERSION) return null;
    var s = obj.state;
    if (!s || typeof s !== 'object') return null;
    if (s.lang !== 'en' && s.lang !== 'bn') return null;
    if (!Array.isArray(s.favourites) || !s.favourites.every(function (x) { return typeof x === 'string'; })) return null;
    if (!Array.isArray(s.checklist) || !s.checklist.every(function (x) { return typeof x === 'string'; })) return null;
    if (s.quizBest !== null && (typeof s.quizBest !== 'number' || s.quizBest < 0 || s.quizBest > 10)) return null;
    return { lang: s.lang, favourites: s.favourites.slice(), checklist: s.checklist.slice(), quizBest: s.quizBest };
  }

  var api = { WORK_KINDS: WORK_KINDS, ERAS: ERAS, APP: APP, VERSION: VERSION, defaultState: defaultState,
    bnDigits: bnDigits, fmtNum: fmtNum, filterTimeline: filterTimeline, filterWorks: filterWorks,
    filterGlossary: filterGlossary, nextRokeyaDay: nextRokeyaDay, quizScore: quizScore, validateImport: validateImport };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ROKEYA_LOGIC = api;
})(typeof window !== 'undefined' ? window : globalThis);
