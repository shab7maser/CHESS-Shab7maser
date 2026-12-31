/* «خلفية متحركة هادية» — js/calmbg.js
   خلفية فوق خلفية الثيم: شفق، نجوم، موج، أو ستارة ضوء — كلها CSS بس (مفيش
   canvas ولا لوب جافاسكريبت)، وبتقف لوحدها لو الجهاز طالب تقليل الحركة أو
   التاب مخفي. الاختيار بيتحفظ في Store وبيتحقن في الإعدادات جنب «خلفية الصفحة». */
(function () {
  'use strict';
  if (window.__calmBgLoaded) return;
  window.__calmBgLoaded = true;

  var KEY = 'calmBg';                 /* off | aurora | stars | waves | veil */
  var OPTS = ['off', 'aurora', 'stars', 'waves', 'veil'];
  var WORDS = {
    ar: {
      lab: 'خلفية متحركة هادية',
      hint: 'حركة بطيئة جدًا ورا الموقع كله، ومش بتلمس الرقعة. لو الجهاز طالب «تقليل الحركة» بتفضل ساكنة.',
      off: 'مقفولة', aurora: 'شفق', stars: 'نجوم', waves: 'موج', veil: 'ستارة',
      saved: 'الخلفية اتغيّرت'
    },
    en: {
      lab: 'Calm animated background',
      hint: 'A very slow motion behind the whole site; the board is never touched. It stays still when the device asks for reduced motion.',
      off: 'Off', aurora: 'Aurora', stars: 'Stars', waves: 'Waves', veil: 'Veil',
      saved: 'Background changed'
    }
  };

  /* لغة الواجهة: en-US → en، واللهجات العربية → ar، وأي لغة تانية → en
     (قبل كده كان بيرجع ar لأي لغة مش في الجدول، فالنصوص كانت تفضل عربي في en/ja/... ) */
  var AR_LANGS = { ar: 1, eg: 1, fl: 1, sd: 1, lb: 1, sy: 1, ma: 1, sa: 1, kw: 1, jo: 1 };
  function baseLang() {
    var l = '';
    try { l = (window.I18N && I18N.getLang()) || 'ar'; } catch (e) { l = 'ar'; }
    l = String(l);
    if (AR_LANGS[l]) return 'ar';
    if (l.indexOf('en') === 0) return 'en';
    return 'en';
  }
  function t(k) {
    var l = baseLang();
    var pack = WORDS[l] || WORDS.ar;
    return (pack && pack[k]) || WORDS.ar[k] || '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function click() { if (window.Sound) { try { Sound.click(); } catch (e) {} } }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function get() {
    var v = null;
    try { v = Store.get(KEY); } catch (e) {}
    return OPTS.indexOf(v) > -1 ? v : 'off';
  }
  function set(v) {
    if (OPTS.indexOf(v) < 0) v = 'off';
    try { Store.set(KEY, v); } catch (e) {}
    render();
    paint();
    toast(t('saved'));
  }

  function reduced() {
    try { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); } catch (e) { return false; }
  }

  /* ---------- الطبقة اللي ورا كل حاجة ---------- */
  function layer() {
    var el = document.getElementById('calmBg');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'calmBg';
    el.setAttribute('aria-hidden', 'true');
    document.body.appendChild(el);
    return el;
  }

  function render() {
    var v = get();
    var el = layer();
    el.innerHTML = '';
    if (v === 'off') { el.classList.remove('on'); return; }
    var inner = document.createElement('div');
    inner.className = 'cb-' + v;
    el.appendChild(inner);
    el.classList.add('on');
    document.documentElement.setAttribute('data-calm-still', reduced() ? '1' : '0');
  }

  /* ---------- صف الإعدادات ---------- */
  function rowHtml() {
    var cur = get();
    return '<div class="set-row col cbg-row" id="cbgRow">' +
      '<div class="set-lab">' + esc(t('lab')) + '</div>' +
      '<div class="cbg-grid">' +
      OPTS.map(function (k) {
        return '<button type="button" class="cbg-opt' + (k === cur ? ' on' : '') + '" data-cbg="' + k + '"' +
          ' aria-pressed="' + (k === cur ? 'true' : 'false') + '">' +
          '<span class="cbg-thumb" data-k="' + k + '"><i></i></span>' +
          '<b>' + esc(t(k)) + '</b></button>';
      }).join('') +
      '</div>' +
      '<div class="set-hint">' + esc(t('hint')) + '</div>' +
      '</div>';
  }

  function inject() {
    var v = document.getElementById('view');
    if (!v) return;
    var page = v.querySelector('.page.settings');
    if (!page) return;
    var old = page.querySelector('#cbgRow');
    if (old) old.parentNode.removeChild(old);
    var node = document.createElement('div');
    node.innerHTML = rowHtml().trim();
    var row = node.firstElementChild;
    /* جنب «خلفية الصفحة» اللي في الموقع */
    var bgRow = null;
    page.querySelectorAll('.set-row').forEach(function (r) {
      if (!bgRow && r.querySelector('[data-bg]')) bgRow = r;
    });
    if (bgRow && bgRow.parentNode) bgRow.parentNode.insertBefore(row, bgRow.nextSibling);
    else {
      var site = page.querySelector('.set-row[data-kind="site"]');
      if (site && site.parentNode) site.parentNode.insertBefore(row, site.nextSibling);
      else (page.querySelector('.set-group') || page).appendChild(row);
    }
    row.querySelectorAll('[data-cbg]').forEach(function (b) {
      b.addEventListener('click', function () { click(); set(b.getAttribute('data-cbg')); });
    });
  }

  function paint() {
    var row = document.getElementById('cbgRow');
    if (!row) { inject(); return; }
    var cur = get();
    row.querySelectorAll('[data-cbg]').forEach(function (b) {
      var on = b.getAttribute('data-cbg') === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  function install() {
    if (!window.App || App.__calmBgInstalled) return !!window.App;
    App.__calmBgInstalled = true;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      try { render(); if (routeName() === 'settings') inject(); } catch (e) {}
      return out;
    };
    return true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { install(); render(); });
  else { install(); render(); }
  (function retry(n) {
    if (install()) { render(); return; }
    if (n > 50) return;
    setTimeout(function () { retry(n + 1); }, 200);
  })(0);

  document.addEventListener('visibilitychange', function () {
    document.body.classList.toggle('cb-hidden', document.visibilityState === 'hidden');
  });

  window.CalmBg = { get: get, set: set, options: OPTS, key: KEY, render: render };
})();
