/* Top of the home page: three important badges, the rest behind a ⋮ button.
   The badges themselves come from other modules (coach, daily puzzle, new year,
   rating, level, 30-day path, endgame coach). This file only decides what shows
   first and keeps everything else one tap away. It never changes a badge. */
(function () {
  'use strict';

  var KEY = 'shab7maser_topstrips_v1';
  var VISIBLE = 3;

  /* what matters first; anything else keeps its place after these */
  var RANK = ['.cp-card', '.pz-card', '.ny-sec.ny-count', '.st-home', '.xp-home', '.pc-home', '.et-home'];

  var stamp = '';
  var busy = false;
  var gen = 0;

  function t(k, p) {
    try { var v = window.I18N.t(k, p); return v && v !== k ? v : ''; } catch (e) { return ''; }
  }

  function open() {
    try { return !!(JSON.parse(localStorage.getItem(KEY) || '{}').open); } catch (e) { return false; }
  }

  function save(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ open: !!v })); } catch (e) {}
  }

  /* the badges that sit above the first block of real content */
  function collect(page) {
    var out = [];
    for (var i = 0; i < page.children.length; i++) {
      var el = page.children[i];
      if (el.classList.contains('modes')) break;
      if (el.classList.contains('hero')) continue;
      if (el.getAttribute('data-ts-toggle')) continue;
      /* a badge that hid itself is skipped; one we hid is still ours */
      if (!el.classList.contains('ts-hide') && !el.offsetHeight) continue;
      out.push(el);
    }
    return out;
  }

  function rankOf(el) {
    for (var i = 0; i < RANK.length; i++) if (el.matches && el.matches(RANK[i])) return i;
    return RANK.length;
  }

  function apply() {
    if (busy) return;
    var page = document.querySelector('#view .page.home');
    if (!page) return;
    busy = true;
    try {
      var all = collect(page);
      var expanded = open();
      if (!page.getAttribute('data-ts-id')) page.setAttribute('data-ts-id', String(++gen));
      var sig = page.getAttribute('data-ts-id') + '|' + expanded + '|' + all.map(function (e) {
        return e.tagName + ':' + (e.className || '').replace(/\s*ts-hide\s*/g, ' ').trim();
      }).join(',');
      if (sig === stamp) return;
      stamp = sig;

      var order = all.slice().sort(function (a, b) {
        var ra = rankOf(a), rb = rankOf(b);
        if (ra !== rb) return ra - rb;
        return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
      });
      var keep = expanded ? all : order.slice(0, VISIBLE);

      all.forEach(function (el) {
        el.classList.toggle('ts-hide', keep.indexOf(el) < 0);
      });

      var old = page.querySelector('[data-ts-toggle]');
      if (old) old.parentNode.removeChild(old);
      if (all.length <= VISIBLE) return;      /* nothing to hide: no button */
      var rest = all.length - VISIBLE;

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ts-toggle' + (expanded ? ' on' : '');
      btn.setAttribute('data-ts-toggle', '1');
      btn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      btn.innerHTML = '<span class="ts-dots" aria-hidden="true"><i></i><i></i><i></i></span>' +
        '<span>' + (expanded ? (t('ts.less') || PHRASE('أقل')) : (t('ts.more') || PHRASE('باقي العلامات')) + ' (' + rest + ')') + '</span>';

      /* right after the last badge that is showing, in page order */
      var last = null;
      for (var d = 0; d < all.length; d++) if (keep.indexOf(all[d]) >= 0) last = all[d];
      if (last && last.parentNode === page) page.insertBefore(btn, last.nextSibling);
      else page.insertBefore(btn, page.firstChild);

      btn.addEventListener('click', function () {
        save(!open());
        stamp = '';
        apply();
        try { window.Sound.click(); } catch (e) {}
      });
    } finally {
      busy = false;
    }
  }

  var timer = 0;
  function soon() {
    clearTimeout(timer);
    timer = setTimeout(apply, 60);
  }

  function watch() {
    var view = document.getElementById('view');
    if (view && window.MutationObserver) {
      new MutationObserver(soon).observe(view, { childList: true, subtree: true });
    }
    window.addEventListener('hashchange', soon);
    document.addEventListener('DOMContentLoaded', soon);
  }

  watch();
  soon();
})();
