/* v42 — فلترة السجل: بحث نصي، شرايط سريعة، وترتيب.
   ملف جديد بيلف الصفحة من برّه: بعد ما App.render يرسم صفحة #/history، بناخد
   صفوف .hist-item الموجودة في #histList ونفلترها/نعيد ترتيبها في الـDOM بس.
   الصفوف نفسها متتلمسش (مش بنغيّر محتواها ولا بنعيد بناءها) عشان زرار PGN
   وضغطة الصف تفضل شغالة زي ما هي. الاختيار محفوظ في الذاكرة (مش localStorage). */
(function () {
  'use strict';
  if (window.HistFilter && window.HistFilter.__v42) return;

  var CHIPS = [
    { id: 'all', label: 'الكل' },
    { id: 'win', label: 'كسب' },
    { id: 'loss', label: 'خسارة' },
    { id: 'draw', label: 'تعادل' },
    { id: 'training', label: 'تدريب' },
    { id: 'online', label: 'مع صحاب' }
  ];
  var SORTS = [
    { id: 'newest', label: 'الأحدث' },
    { id: 'oldest', label: 'الأقدم' },
    { id: 'longest', label: 'الأطول' }
  ];

  /* الحالة في الذاكرة: بتفضل زي ما هي طول الجلسة، وأي رسم جديد للصفحة بيقراها */
  var state = { q: '', chip: 'all', sort: 'newest' };

  var bar = null, noneEl = null, searchEl = null, countEl = null, resetEl = null;
  var listObserver = null;
  var applying = false, queued = false;

  function click() {
    try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {}
  }

  function mk(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  /* بحث عربي مرن: تشكيل وألف/همزة/تاء مربوطة مش بتفرق */
  function norm(s) {
    s = String(s == null ? '' : s).toLowerCase();
    s = s.replace(/[\u064B-\u0652\u0670\u0640]/g, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627');
    s = s.replace(/\u0649/g, '\u064A').replace(/\u0626/g, '\u064A').replace(/\u0624/g, '\u0648');
    s = s.replace(/\u0629/g, '\u0647');
    return s.replace(/\s+/g, ' ').trim();
  }

  function recOf(item) {
    var row = item.querySelector('.hrow[data-id]') || item.querySelector('[data-id]');
    var id = row ? row.getAttribute('data-id') : '';
    if (!id) return null;
    try { return window.History ? History.get(id) : null; } catch (e) { return null; }
  }

  function movesOf(rec) {
    var n = rec && rec.moves && rec.moves.length ? rec.moves.length : 0;
    return Math.ceil(n / 2);
  }

  function tsOf(rec) {
    var n = rec ? Number(rec.ts) : 0;
    return isFinite(n) ? n : 0;
  }


  /* جمع «مباراة» بالعربي: ١ مباراة، ٢ مباراتين، ٣-١٠ مباريات، ١١+ مباراة */
  function matchWord(n) {
    if (n === 1) return 'مباراة';
    if (n === 2) return 'مباراتين';
    if (n >= 3 && n <= 10) return 'مباريات';
    return 'مباراة';
  }

  /* كل اللي البحث بيدوّر فيه: اسم الخصم، وعنوان المباراة لو موجود */
  function haystack(rec, item) {
    var parts = [];
    if (rec) {
      parts.push(rec.opponentName, rec.opponent, rec.title, rec.name, rec.event, rec.matchTitle);
      try {
        if (window.History && History.opponentText) parts.push(History.opponentText(rec));
        if (window.History && History.playerName) parts.push(History.playerName(rec));
      } catch (e) {}
    }
    var opp = item.querySelector('.hopp');
    if (opp) parts.push(opp.textContent);
    var out = [];
    for (var i = 0; i < parts.length; i++) if (parts[i]) out.push(String(parts[i]));
    return out.join(' | ');
  }

  function isTraining(rec) {
    try {
      if (window.History && typeof History.isTraining === 'function') return !!History.isTraining(rec);
      if (window.TrainFix && typeof TrainFix.isTraining === 'function') return !!TrainFix.isTraining(rec);
    } catch (e) {}
    return false;
  }

  function resultKey(rec) {
    try {
      if (window.History && History.resultKey) return History.resultKey(rec && rec.outcome);
    } catch (e) {}
    var o = rec && rec.outcome;
    if (o === 'win' || o === 'white') return 'win';
    if (o === 'loss' || o === 'black') return 'lose';
    return 'draw';
  }

  function chipOk(rec) {
    if (state.chip === 'all') return true;
    if (!rec) return false;
    if (state.chip === 'training') return isTraining(rec);
    if (state.chip === 'online') return rec.mode === 'online';
    var k = resultKey(rec);
    if (state.chip === 'win') return k === 'win';
    if (state.chip === 'loss') return k === 'lose';
    if (state.chip === 'draw') return k === 'draw';
    return true;
  }

  function textOk(rec, item) {
    var q = norm(state.q);
    if (!q) return true;
    var hay = norm(haystack(rec, item));
    var words = q.split(' ').filter(Boolean);
    for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) === -1) return false;
    return true;
  }

  function matches(rec, item) { return chipOk(rec) && textOk(rec, item); }

  function sortList(arr) {
    if (state.sort === 'longest') {
      arr.sort(function (a, b) { return (movesOf(b.rec) - movesOf(a.rec)) || (a.i - b.i); });
    } else if (state.sort === 'oldest') {
      arr.sort(function (a, b) { return (tsOf(a.rec) - tsOf(b.rec)) || (b.i - a.i); });
    } else {
      arr.sort(function (a, b) { return (tsOf(b.rec) - tsOf(a.rec)) || (a.i - b.i); });
    }
  }

  function active() { return !!state.q || state.chip !== 'all' || state.sort !== 'newest'; }

  function sync() {
    if (!bar) return;
    var i, all;
    all = bar.querySelectorAll('.hf-chip');
    for (i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i].getAttribute('data-chip') === state.chip);
    all = bar.querySelectorAll('.hf-sort');
    for (i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i].getAttribute('data-sort') === state.sort);
    if (searchEl && searchEl.value !== state.q) searchEl.value = state.q;
    if (resetEl) resetEl.hidden = !active();
  }

  function buildBar() {
    var b = mk('div', 'hf-bar');
    b.setAttribute('data-histfilter', 'v42');

    var top = mk('div', 'hf-top');
    var wrap = mk('label', 'hf-search-wrap');
    var ico = mk('span', 'hf-ico', '⌕');
    ico.setAttribute('aria-hidden', 'true');
    searchEl = mk('input', 'hf-search');
    searchEl.type = 'search';
    searchEl.placeholder = 'دوّر باسم الخصم أو عنوان المباراة';
    searchEl.setAttribute('aria-label', 'بحث في السجل');
    searchEl.setAttribute('autocomplete', 'off');
    searchEl.addEventListener('input', function () {
      state.q = searchEl.value || '';
      sync();
      apply();
    });
    wrap.appendChild(ico);
    wrap.appendChild(searchEl);

    resetEl = mk('button', 'hf-reset', 'امسح الفلاتر');
    resetEl.type = 'button';
    resetEl.addEventListener('click', function () { click(); reset(); });

    top.appendChild(wrap);
    top.appendChild(resetEl);

    var chips = mk('div', 'hf-chips');
    chips.setAttribute('role', 'group');
    chips.setAttribute('aria-label', 'شرايط سريعة');
    CHIPS.forEach(function (c) {
      var btn = mk('button', 'hf-chip', c.label);
      btn.type = 'button';
      btn.setAttribute('data-chip', c.id);
      btn.addEventListener('click', function () {
        if (state.chip === c.id) return;
        click();
        state.chip = c.id;
        sync();
        apply();
      });
      chips.appendChild(btn);
    });

    var bottom = mk('div', 'hf-bottom');
    var sorts = mk('div', 'hf-sorts');
    sorts.setAttribute('role', 'group');
    sorts.setAttribute('aria-label', 'ترتيب السجل');
    SORTS.forEach(function (s) {
      var btn = mk('button', 'hf-sort', s.label);
      btn.type = 'button';
      btn.setAttribute('data-sort', s.id);
      btn.addEventListener('click', function () {
        if (state.sort === s.id) return;
        click();
        state.sort = s.id;
        sync();
        apply();
      });
      sorts.appendChild(btn);
    });

    countEl = mk('span', 'hf-count');
    countEl.setAttribute('role', 'status');
    countEl.setAttribute('aria-live', 'polite');

    bottom.appendChild(sorts);
    bottom.appendChild(countEl);

    b.appendChild(top);
    b.appendChild(chips);
    b.appendChild(bottom);
    bar = b;
    sync();
    return b;
  }

  function buildNone() {
    var d = mk('div', 'hf-none');
    d.hidden = true;
    d.appendChild(mk('p', '', 'مفيش مباريات بالفلتر ده'));
    var btn = mk('button', 'btn ghost hf-none-btn', 'امسح الفلاتر');
    btn.type = 'button';
    btn.addEventListener('click', function () { click(); reset(); });
    d.appendChild(btn);
    return d;
  }

  function reset() {
    state.q = '';
    state.chip = 'all';
    state.sort = 'newest';
    if (searchEl) searchEl.value = '';
    sync();
    apply();
  }

  function watch(list) {
    if (listObserver) { listObserver.disconnect(); listObserver = null; }
    if (typeof MutationObserver === 'undefined') return;
    listObserver = new MutationObserver(function () {
      if (list.hidden) {
        if (bar) bar.hidden = true;
        if (noneEl) noneEl.hidden = true;
      } else {
        if (bar) bar.hidden = false;
        schedule();
      }
    });
    listObserver.observe(list, { attributes: true, attributeFilter: ['hidden'] });
  }

  function ensure(page, list) {
    if (!bar || !document.body.contains(bar)) bar = buildBar();
    if (bar.parentNode !== page || bar.nextElementSibling !== list) page.insertBefore(bar, list);
    if (!noneEl || !document.body.contains(noneEl)) noneEl = buildNone();
    if (noneEl.parentNode !== page) {
      if (list.nextSibling) page.insertBefore(noneEl, list.nextSibling);
      else page.appendChild(noneEl);
    }
    sync();
    watch(list);
  }

  function dropChrome() {
    if (listObserver) { listObserver.disconnect(); listObserver = null; }
    if (bar && bar.parentNode) bar.parentNode.removeChild(bar);
    if (noneEl && noneEl.parentNode) noneEl.parentNode.removeChild(noneEl);
    bar = null; noneEl = null; searchEl = null; countEl = null; resetEl = null;
  }

  function apply() {
    if (applying) { schedule(); return; }
    var list = document.getElementById('histList');
    var page = document.querySelector('#view .page');
    if (!list || !page || !page.contains(list)) { dropChrome(); return; }

    applying = true;
    try {
      ensure(page, list);

      var kids = [], i;
      for (i = 0; i < list.children.length; i++) {
        var el = list.children[i];
        if (el.nodeType === 1 && el.classList && el.classList.contains('hist-item')) kids.push(el);
      }

      var shown = [], out = [];
      for (i = 0; i < kids.length; i++) {
        var rec = recOf(kids[i]);
        if (matches(rec, kids[i])) shown.push({ el: kids[i], rec: rec, i: i });
        else out.push(kids[i]);
      }
      sortList(shown);

      var order = [], k;
      for (k = 0; k < shown.length; k++) order.push(shown[k].el);
      for (k = 0; k < out.length; k++) order.push(out[k]);

      var same = kids.length === order.length;
      for (k = 0; same && k < order.length; k++) if (kids[k] !== order[k]) same = false;
      if (!same) for (k = 0; k < order.length; k++) list.appendChild(order[k]);

      for (k = 0; k < kids.length; k++) kids[k].classList.toggle('hf-hide', out.indexOf(kids[k]) !== -1);

      if (countEl) countEl.textContent = 'بتبص على ' + shown.length + ' من ' + kids.length + ' ' + matchWord(kids.length);
      if (resetEl) resetEl.hidden = !active();
      if (noneEl) noneEl.hidden = !(kids.length > 0 && shown.length === 0);
      if (bar) bar.hidden = !!list.hidden;
    } finally {
      applying = false;
    }
  }

  function schedule() {
    if (queued) return;
    queued = true;
    setTimeout(function () { queued = false; apply(); }, 0);
  }

  function boot() {
    var view = document.getElementById('view');
    if (!view || typeof MutationObserver === 'undefined') return;
    new MutationObserver(function () {
      if (!document.getElementById('histList')) {
        if (bar || noneEl) dropChrome();
        return;
      }
      schedule();
    }).observe(view, { childList: true, subtree: true });
    if ((location.hash || '').indexOf('#/history') === 0) schedule();
  }

  window.HistFilter = {
    __v42: true,
    apply: function () { apply(); },
    reset: function () { reset(); },
    state: function () { return { q: state.q, chip: state.chip, sort: state.sort }; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
