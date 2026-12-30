/* «مراجعة مواقفي» — v40.
   Spaced repetition over the positions saved in «مواقفي» (#/spots).

   New file: it never edits an existing file. It reads and writes the same
   localStorage key spots.js owns (shab7maser_spots_v1) and only ADDS two
   fields to a record — reps (how many reviews) and dueAt (when it comes back).
   Every field that is already there is kept exactly as it is.

   The rest is outside work, the same way spots.js and replay.js do it:
   App.render is wrapped for the #/spots page (a "due today" strip on top and
   a state chip on every card) and for the home page (one small card), and
   History.add is wrapped so a finished game that started from a saved
   position is counted as a review of it. */
(function () {
  'use strict';

  var SPOTS_KEY = 'shab7maser_spots_v1';
  var STEPS = [1, 3, 7, 21, 60];     // أيام الفاصل بين المراجعات: ١ → ٣ → ٧ → ٢١ → ٦٠
  var DEFAULT_LEVEL = 3;
  var HOME_ID = 'sprHome';
  var DUE_ID = 'sprDue';

  /* ---------- the words ---------- */
  var STR = {
    ar: {
      dueTitle: 'مستحق للمراجعة النهاردة',
      dueSubMany: '{n} مواقف تنتظر مراجعة قصيرة، وكل واحد منها يفتح لك مباراة من نفس الوضع.',
      dueSubOne: 'موقف واحد ينتظر مراجعة قصيرة، يُفتح لك كمباراة من نفس الوضع.',
      dueSubNone: 'لا مواقف مستحقة اليوم — أقرب موعد {d}.',
      dueSubNoneAll: 'لا مواقف مستحقة اليوم.',
      reviewAll: 'راجعهم كلهم',
      stateDue: 'مستحق',
      stateNext: 'لما يجي {d}',
      stateNew: 'لسه ما اتجربش',
      homeOne: 'عندك موقف مستحق للمراجعة',
      homeTwo: 'عندك موقفين مستحقين للمراجعة',
      homeMany: 'عندك {n} مواقف مستحقة للمراجعة',
      homeLot: 'عندك {n} موقفًا مستحقًا للمراجعة',
      homeSub: 'مراجعة قصيرة من الوضع نفسه الذي حفظته — دقيقة واحدة تكفي.',
      homeGo: 'راجع',
      started: 'المباراة بدأت من الموقف ده — دورك الآن.',
      playBad: 'الموقف ده مش صالح للعب: المباراة انتهت فيه.',
      playFail: 'تعذّر بدء المباراة من هذا الموقف.',
      reviewed: 'سجّلنا المراجعة — يعود الموقف بعد {d}.',
      reviewedMore: ' و{n} في الانتظار.',
      dayOne: 'يوم',
      dayTwo: 'يومين',
      dayMany: '{n} أيام',
      dayLot: '{n} يومًا'
    },
    eg: {
      dueTitle: 'مستحق للمراجعة النهاردة',
      dueSubMany: '{n} مواقف مستنية، كل واحدة بتفتحلك ماتش من نفس الوضع.',
      dueSubOne: 'موقف واحد مستني، وبيفتحلك ماتش من نفس الوضع.',
      dueSubNone: 'مفيش حاجة مستحقة النهاردة — أقرب موعد {d}.',
      dueSubNoneAll: 'مفيش حاجة مستحقة النهاردة.',
      reviewAll: 'راجعهم كلهم',
      stateDue: 'مستحق',
      stateNext: 'لما يجي {d}',
      stateNew: 'لسه ما اتجربش',
      homeOne: 'عندك موقف مستحق للمراجعة',
      homeTwo: 'عندك موقفين مستحقين للمراجعة',
      homeMany: 'عندك {n} مواقف مستحقة للمراجعة',
      homeLot: 'عندك {n} موقف مستحق للمراجعة',
      homeSub: 'مراجعة صغيرة من نفس الوضع اللي حفظته — دقيقة وخلاص.',
      homeGo: 'راجع',
      started: 'يلا دورك، الماتش بدأ من الموقف ده.',
      playBad: 'الموقف ده مش صالح للعب، الماتش خلص فيه.',
      playFail: 'مش عارف أبدأ من الموقف ده.',
      reviewed: 'الموقف اتراجع ✓ — الجاي بعد {d}.',
      reviewedMore: ' وفاضل {n} كمان.',
      dayOne: 'يوم',
      dayTwo: 'يومين',
      dayMany: '{n} أيام',
      dayLot: '{n} يوم'
    },
    en: {
      dueTitle: 'Due for review today',
      dueSubMany: '{n} positions are waiting for a short review — each one opens a game from that position.',
      dueSubOne: 'One position is waiting for a short review — it opens as a game from that position.',
      dueSubNone: 'Nothing is due today — next up {d}.',
      dueSubNoneAll: 'Nothing is due today.',
      reviewAll: 'Review them all',
      stateDue: 'Due',
      stateNext: 'Back on {d}',
      stateNew: 'Not tried yet',
      homeOne: 'You have one position due for review',
      homeTwo: 'You have two positions due for review',
      homeMany: 'You have {n} positions due for review',
      homeLot: 'You have {n} positions due for review',
      homeSub: 'A short review from the position you saved — a minute is enough.',
      homeGo: 'Review',
      started: 'Game started from this position — your turn.',
      playBad: 'This position cannot be played: the game is already over.',
      playFail: 'Could not start a game from this position.',
      reviewed: 'Review recorded ✓ — next one in {d}.',
      reviewedMore: ' {n} still due.',
      dayOne: 'a day',
      dayTwo: 'two days',
      dayMany: '{n} days',
      dayLot: '{n} days'
    }
  };

  var MONTHS = {
    ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    eg: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'],
    en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  };

  function langKey() {
    var l = (window.I18N && I18N.getLang && I18N.getLang()) || 'ar';
    if (l === 'eg') return 'eg';
    if (String(l).indexOf('en') === 0) return 'en';
    return 'ar';
  }

  function s(key, params) {
    var table = STR[langKey()] || STR.ar;
    var out = table[key] != null ? table[key] : (STR.ar[key] != null ? STR.ar[key] : key);
    if (params) {
      out = out.replace(/\{(\w+)\}/g, function (m, k) {
        return params[k] != null ? params[k] : m;
      });
    }
    return out;
  }

  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }

  function click() {
    if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} }
  }

  /* ---------- dates ---------- */
  function dayStart(ts) {
    var d = new Date(ts == null ? Date.now() : ts);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  /* n days after today, at the first minute of that day (so it is due the
     whole day, not from the hour of the last review) */
  function afterDays(n) {
    var d = new Date(dayStart());
    d.setDate(d.getDate() + n);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }

  function dateText(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    var lk = langKey();
    var months = MONTHS[lk] || MONTHS.ar;
    var year = d.getFullYear() === new Date().getFullYear() ? '' : ' ' + d.getFullYear();
    return d.getDate() + ' ' + months[d.getMonth()] + year;
  }

  function daysText(n) {
    if (n === 1) return s('dayOne');
    if (n === 2) return s('dayTwo');
    if (n >= 3 && n <= 10) return s('dayMany', { n: n });
    return s('dayLot', { n: n });
  }

  /* ---------- the saved positions (the same key spots.js owns) ---------- */
  function readSpots() {
    if (window.Spots && typeof Spots.read === 'function') {
      try { return Spots.read(); } catch (e) {}
    }
    var out = [];
    try {
      var raw = localStorage.getItem(SPOTS_KEY);
      if (!raw) return out;
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return out;
      for (var i = 0; i < parsed.length; i++) {
        var r = parsed[i];
        if (!r || typeof r !== 'object' || !r.fen) continue;
        out.push(r);
      }
    } catch (e) { return []; }
    return out;
  }

  function writeSpots(list) {
    if (window.Spots && typeof Spots.write === 'function') {
      try { return Spots.write(list); } catch (e) {}
    }
    try { localStorage.setItem(SPOTS_KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }

  /* ---------- the review fields ---------- */
  function repsOf(sp) {
    var n = Math.round(+sp.reps);
    return isFinite(n) && n > 0 ? n : 0;
  }

  function dueAtOf(sp) {
    var t = +sp.dueAt;
    return isFinite(t) && t > 0 ? t : 0;
  }

  /* a spot is due when it was never reviewed, or when its day has come */
  function isDue(sp) {
    if (!repsOf(sp)) return true;
    var at = dueAtOf(sp);
    if (!at) return true;
    return at <= Date.now();
  }

  /* the gap that follows review number n (1 → a day, 2 → three days, ...) */
  function stepFor(reps) {
    var i = Math.min(Math.max(1, reps), STEPS.length) - 1;
    return STEPS[i];
  }

  /* a spot saved before v40 has no review fields yet: it starts as new, and
     is due at once. Only the two fields are added — nothing is dropped. */
  function normalize(list) {
    var changed = false;
    for (var i = 0; i < list.length; i++) {
      var sp = list[i];
      if (!sp || typeof sp !== 'object') continue;
      if (!isFinite(+sp.reps)) { sp.reps = 0; changed = true; }
      if (!isFinite(+sp.dueAt) || +sp.dueAt <= 0) { sp.dueAt = dayStart(); changed = true; }
    }
    if (changed) writeSpots(list);
    return list;
  }

  function allSpots() {
    return normalize(readSpots());
  }

  /* saving the same position again from the analysis page rebuilds its record
     (spots.js keeps one entry per FEN): the review history of that position
     is carried over to the fresh record, so a renamed position keeps its day */
  function carryReview(prevRaw) {
    if (!prevRaw) return;
    var prev;
    try { prev = JSON.parse(prevRaw); } catch (e) { return; }
    if (!Array.isArray(prev)) return;
    var list = readSpots();
    var changed = false;
    for (var i = 0; i < list.length; i++) {
      var sp = list[i];
      if (!sp || typeof sp !== 'object') continue;
      if (isFinite(+sp.reps) && isFinite(+sp.dueAt) && +sp.dueAt > 0) continue;
      for (var j = 0; j < prev.length; j++) {
        var old = prev[j];
        if (!old || old.fen !== sp.fen) continue;
        if (!isFinite(+old.reps) || !isFinite(+old.dueAt)) continue;
        if (!isFinite(+sp.reps)) sp.reps = +old.reps;
        if (!isFinite(+sp.dueAt) || +sp.dueAt <= 0) sp.dueAt = +old.dueAt;
        changed = true;
        break;
      }
    }
    if (changed) writeSpots(list);
  }

  /* spots.js writes the key from its own code, so the two fields are added
     right after any write of that key (a new save, a delete, a restore).
     Only the missing fields are filled in; the write itself is passed on. */
  function watchKey() {
    try {
      var store = window.localStorage;
      if (!store || store.setItem._sprWrapped) return;
      var origSet = store.setItem;
      var patched = function (key) {
        var prev = null;
        if (key === SPOTS_KEY) { try { prev = store.getItem(key); } catch (e) {} }
        var res = origSet.apply(this, arguments);
        if (key === SPOTS_KEY) {
          try { carryReview(prev); } catch (e) {}
          try { allSpots(); } catch (e) {}
        }
        return res;
      };
      patched._sprWrapped = true;
      store.setItem = patched;
    } catch (e) { /* private mode: the fields are still filled in on the pages */ }
  }

  function dueList(list) {
    var out = [];
    for (var i = 0; i < list.length; i++) if (isDue(list[i])) out.push(list[i]);
    /* the oldest saved first, then whatever comes back first */
    out.sort(function (a, b) {
      var da = dueAtOf(a), db = dueAtOf(b);
      if (da !== db) return da - db;
      return (+a.ts || 0) - (+b.ts || 0);
    });
    return out;
  }

  /* ---------- counting words ---------- */
  function countText(n) {
    if (langKey() === 'en') return n === 1 ? 'one' : String(n);
    if (n === 1) return 'موقف واحد';
    if (n === 2) return 'موقفين';
    if (n >= 3 && n <= 10) return n + ' مواقف';
    return n + ' موقف';
  }

  function homeTitle(n) {
    if (n === 1) return s('homeOne');
    if (n === 2) return s('homeTwo');
    if (n >= 3 && n <= 10) return s('homeMany', { n: n });
    return s('homeLot', { n: n });
  }

  /* ---------- starting a game from a position (same path spots.js uses) ---------- */
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  function playable(fen) {
    if (!window.Chess) return true;
    var c = new Chess();
    try { c.load(fen); } catch (e) { return false; }
    if (!c.fen()) return false;
    try {
      if (c.isCheckmate() || c.isStalemate() || c.isInsufficientMaterial()) return false;
      if (c.isThreefoldRepetition && c.isThreefoldRepetition()) return false;
      if (c.isDrawByFiftyMoves && c.isDrawByFiftyMoves()) return false;
      if (c.isGameOver && c.isGameOver()) return false;
      if (!c.moves().length) return false;
    } catch (e) { return false; }
    return true;
  }

  function launch(sp) {
    if (!sp || !sp.fen || !window.Play || !window.App) { App.toast(s('playFail')); return; }
    if (!playable(sp.fen)) { App.toast(s('playBad')); return; }
    var level = Math.round(+sp.level);
    if (!isFinite(level) || level < 1 || level > 6) level = DEFAULT_LEVEL;
    var cfg = {
      mode: 'open',                                  // an open bot game: saved and listed in the history
      level: level,
      playerColor: sp.side === 'b' ? 'b' : 'w',      // the side to move plays it
      startFen: sp.fen,
      clock: null,
      takebacks: (window.Engine && Engine.takebacksFor) ? Engine.takebacksFor(level) : 3,
      trainFrom: { id: sp.gameId || '', ply: sp.ply || 0, fen: sp.fen }
    };
    click();
    Play.pending = cfg;
    App.go('#/game/open');
    App.toast(s('started'), 2600);
  }

  /* ---------- a finished game counts as a review ---------- */
  function noteReview(rec) {
    if (!rec || !rec.startFen) return null;
    if (rec.imported) return null;                   // an imported file is not a review
    var list = readSpots();
    var hit = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].fen === rec.startFen) { hit = i; break; }
    }
    if (hit < 0) return null;

    var sp = list[hit];
    var reps = repsOf(sp) + 1;
    var days = stepFor(reps);
    sp.reps = reps;
    sp.dueAt = afterDays(days);
    sp.lastAt = Date.now();
    sp.lastOutcome = rec.outcome || '';
    if (!writeSpots(list)) return null;

    var left = dueList(list).length;
    var msg = s('reviewed', { d: daysText(days) });
    if (left > 0) msg += s('reviewedMore', { n: left });
    if (window.App && App.toast) App.toast(msg, 3200);
    return { reps: reps, dueAt: sp.dueAt, days: days, left: left };
  }

  /* ---------- the strip on top of #/spots ---------- */
  function spotsPage() {
    var view = document.getElementById('view');
    if (!view) return null;
    return view.querySelector('.spots-page');
  }

  function paintDue() {
    var page = spotsPage();
    if (!page) return;
    var old = page.querySelector('#' + DUE_ID);
    var list = allSpots();
    if (!list.length) {
      if (old && old.parentNode) old.parentNode.removeChild(old);
      return;
    }
    var due = dueList(list);
    var next = '';
    if (!due.length) {
      for (var i = 0; i < list.length; i++) {
        var at = dueAtOf(list[i]);
        if (at && (!next || at < next)) next = at;
      }
    }
    var sub = due.length
      ? (due.length === 1 ? s('dueSubOne') : s('dueSubMany', { n: due.length }))
      : (next ? s('dueSubNone', { d: dateText(next) }) : s('dueSubNoneAll'));

    var el = h('<section class="spr-due" id="' + DUE_ID + '" data-due="' + due.length + '">' +
      '<div class="spr-due-body">' +
      '  <h3 class="spr-due-title">' + esc(s('dueTitle')) +
      '<span class="spr-due-n">(' + due.length + ')</span></h3>' +
      '  <p class="spr-due-sub">' + esc(sub) + '</p>' +
      '</div>' +
      (due.length ? '<button type="button" class="spr-due-go" id="sprDueGo">' +
        esc(s('reviewAll')) + '<span class="spr-arw" aria-hidden="true">←</span></button>' : '') +
      '</section>');

    if (old && old.parentNode) old.parentNode.replaceChild(el, old);
    else {
      var tools = page.querySelector('.spots-tools');
      if (tools && tools.parentNode === page) page.insertBefore(el, tools);
      else page.appendChild(el);
    }

    var go = el.querySelector('#sprDueGo');
    if (go) go.addEventListener('click', function (e) {
      e.preventDefault();
      var now = dueList(allSpots());
      if (!now.length) { paintDue(); return; }
      launch(now[0]);
    });
  }

  /* ---------- the state chip on every card ---------- */
  function chipHtml(sp) {
    var out = '';
    if (isDue(sp)) out += '<span class="spr-pill spr-pill-due">' + esc(s('stateDue')) + '</span>';
    else out += '<span class="spr-pill spr-pill-next">' + esc(s('stateNext', { d: dateText(dueAtOf(sp)) })) + '</span>';
    if (!repsOf(sp)) out += '<span class="spr-pill spr-pill-new">' + esc(s('stateNew')) + '</span>';
    return out;
  }

  /* idempotent: a second run over the same card changes nothing, so the
     observer below settles after one pass */
  function decorate() {
    var host = document.querySelector('#view .spots-list');
    if (!host) return;
    var list = allSpots();
    var byId = {};
    for (var i = 0; i < list.length; i++) if (list[i] && list[i].id) byId[list[i].id] = list[i];

    var cards = host.querySelectorAll('.spot-card');
    for (var c = 0; c < cards.length; c++) {
      var card = cards[c];
      var sp = byId[card.getAttribute('data-id')];
      var meta = card.querySelector('.spot-meta');
      if (!sp || !meta) continue;
      var want = chipHtml(sp);
      var have = card.querySelector('.spr-chips');
      if (have && have.innerHTML === want) continue;
      var box = h('<span class="spr-chips">' + want + '</span>');
      if (have && have.parentNode) have.parentNode.replaceChild(box, have);
      else meta.insertBefore(box, meta.firstChild);
    }
  }

  var observer = null;

  function watch() {
    if (observer) { observer.disconnect(); observer = null; }
    var host = document.querySelector('#view .spots-list');
    if (!host || !window.MutationObserver) return;
    observer = new MutationObserver(function () {
      try { decorate(); } catch (e) {}
      try { paintDue(); } catch (e) {}
    });
    observer.observe(host, { childList: true, subtree: true });
  }

  /* ---------- the small card on the home page ---------- */
  function paintHome() {
    var view = document.getElementById('view');
    if (!view) return;
    var page = view.querySelector('.page.home');
    if (!page) return;
    var old = page.querySelector('#' + HOME_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var due = dueList(allSpots());
    if (!due.length) return;                       // no saved positions, or nothing due: no card

    var card = h('<article class="spr-home" id="' + HOME_ID + '" data-due="' + due.length + '">' +
      '<div class="spr-home-body">' +
      '  <h3 class="spr-home-title">' +
      '    <span class="spr-home-ic" aria-hidden="true">♟</span>' + esc(homeTitle(due.length)) + '</h3>' +
      '  <p class="spr-home-sub">' + esc(s('homeSub')) + '</p>' +
      '</div>' +
      '<button type="button" class="spr-home-go" id="sprHomeGo">' + esc(s('homeGo')) +
      '<span class="spr-arw" aria-hidden="true">←</span></button>' +
      '</article>');

    /* right under the week-plan card, or where that card would sit */
    var anchor = page.querySelector('#hpCard') || page.querySelector('.hero');
    if (anchor && anchor.parentNode === page) page.insertBefore(card, anchor.nextSibling);
    else page.insertBefore(card, page.firstChild);

    card.querySelector('#sprHomeGo').addEventListener('click', function (e) {
      e.preventDefault();
      click();
      App.go('#/spots');
    });
  }

  /* ---------- the hooks ---------- */
  function routeName() {
    return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  function patchHistory() {
    var H = window.History;
    if (!H || H._spotsReviewPatched) return;
    H._spotsReviewPatched = true;
    var origAdd = H.add;
    H.add = function (rec) {
      var out = origAdd.apply(H, arguments);
      try { noteReview(rec); } catch (e) {}
      return out;
    };
  }

  function install() {
    if (!window.App || !App.render) return false;
    if (App._spotsReviewHooked) return true;
    App._spotsReviewHooked = true;
    watchKey();
    patchHistory();
    try { allSpots(); } catch (e) {}      // positions saved before v40 get their two fields
    var origRender = App.render;
    App.render = function () {
      var out = origRender.apply(App, arguments);
      try {
        if (routeName() === 'spots') {
          paintDue();
          decorate();
          watch();
        } else {
          if (observer) { observer.disconnect(); observer = null; }
          paintHome();
        }
      } catch (e) { /* الصفحة مايقعش لو حصلت مشكلة */ }
      return out;
    };
    return true;
  }

  if (install()) {
    try {
      if (routeName() === 'spots') { paintDue(); decorate(); watch(); }
      else paintHome();
    } catch (e) {}
  } else {
    document.addEventListener('DOMContentLoaded', function () {
      if (install()) {
        try {
          if (routeName() === 'spots') { paintDue(); decorate(); watch(); }
          else paintHome();
        } catch (e) {}
      }
    });
  }

  window.SpotsReview = {
    key: SPOTS_KEY,
    steps: STEPS,
    due: function () { return dueList(allSpots()); },
    isDue: isDue,
    noteReview: noteReview,
    paintDue: paintDue,
    paintHome: paintHome
  };
})();
