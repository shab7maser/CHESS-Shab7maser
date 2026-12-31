/* «لون الموقع الرئيسي» — js/accent.js
   اللاعب يختار لون واحد للموقع كله (أزرار، روابط، أشرطة، تمييز) بدل اللون
   الافتراضي بتاع الثيم. الاختيار بيتحفظ في Store، وبيتطبّق كـ CSS variables
   على <html> فوق أي ثيم، وبيتطبّق تاني كل مرة الثيم يتغيّر.
   الملف مستقل: بيلف App.render ويحقن صفّه في الإعدادات، ومش بيعدّل أي ملف قديم. */
(function () {
  'use strict';
  if (window.__accentLoaded) return;
  window.__accentLoaded = true;

  var KEY = 'accentColor';          /* '#rrggbb' أو '' = لون الثيم */
  var WORDS = {
    ar: {
      lab: 'لون الموقع الرئيسي',
      hint: 'اللون اللي بيظهر في الأزرار والروابط والشريط. بيتغيّر على طول، و«افتراضي» بيرجّع لون الثيم.',
      custom: 'لون من عندك',
      reset: 'افتراضي',
      now: 'اللون الحالي',
      saved: 'اللون اتغيّر',
      green: 'أخضر', blue: 'أزرق', sky: 'سماوي', violet: 'بنفسجي', pink: 'وردي',
      red: 'أحمر', orange: 'برتقالي', gold: 'ذهبي', teal: 'تركواز', indigo: 'نيلي',
      olive: 'زيتي', slate: 'رمادي'
    },
    en: {
      lab: 'Site accent colour',
      hint: 'The colour of buttons, links and the top bar. It changes at once; “Default” goes back to the theme colour.',
      custom: 'Pick your own',
      reset: 'Default',
      now: 'Current colour',
      saved: 'Colour changed',
      green: 'Green', blue: 'Blue', sky: 'Sky', violet: 'Violet', pink: 'Pink',
      red: 'Red', orange: 'Orange', gold: 'Gold', teal: 'Teal', indigo: 'Indigo',
      olive: 'Olive', slate: 'Slate'
    }
  };
  var PALETTE = [
    ['#34d399', 'green'], ['#38bdf8', 'sky'], ['#60a5fa', 'blue'],
    ['#a78bfa', 'violet'], ['#f472b6', 'pink'], ['#f87171', 'red'],
    ['#fb923c', 'orange'], ['#fbbf24', 'gold'], ['#2dd4bf', 'teal'],
    ['#818cf8', 'indigo'], ['#a3b18a', 'olive'], ['#94a3b8', 'slate']
  ];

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
    var pack = WORDS[l] || WORDS[l === 'eg' ? 'ar' : 'ar'] || WORDS.ar;
    return (pack && pack[k]) || WORDS.ar[k] || '';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function click() { if (window.Sound) { try { Sound.click(); } catch (e) {} } }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function store(k, v) {
    try { return v === undefined ? Store.get(k) : Store.set(k, v); } catch (e) { return v; }
  }

  /* ---------- لون: قراءة، تفتيح، عكس ---------- */
  function hexOk(v) { return typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v); }
  function rgbOf(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  }
  function hexOf(r, g, b) {
    function p(n) { n = Math.max(0, Math.min(255, Math.round(n))); return (n < 16 ? '0' : '') + n.toString(16); }
    return '#' + p(r) + p(g) + p(b);
  }
  /* نسبة إضاءة بسيطة: منها بنعرف نصّ أبيض ولا غامق فوق اللون */
  function lum(hex) {
    var c = rgbOf(hex).map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  /* اللون التاني: نفس اللون مفتوح شوية ومزحزح في الدرجة، عشان التدرّجات */
  function second(hex) {
    var c = rgbOf(hex);
    var r = c[0] + (255 - c[0]) * 0.28;
    var g = c[1] + (255 - c[1]) * 0.18;
    var b = c[2] + (255 - c[2]) * 0.06;
    return hexOf(r * 0.92, g, Math.min(255, b * 1.12));
  }
  function ink(hex) { return lum(hex) > 0.5 ? '#08211a' : '#ffffff'; }

  function current() {
    var v = store(KEY);
    return hexOk(v) ? v : '';
  }

  /* ---------- التطبيق ---------- */
  function apply() {
    var root = document.documentElement;
    var v = current();
    if (!v) {
      root.style.removeProperty('--accent');
      root.style.removeProperty('--accent-2');
      root.style.removeProperty('--accent-ink');
      root.style.removeProperty('--glow');
      return;
    }
    root.style.setProperty('--accent', v);
    root.style.setProperty('--accent-2', second(v));
    root.style.setProperty('--accent-ink', ink(v));
    root.style.setProperty('--glow', '0 0 0 1px ' + rgba(v, .2) + ', 0 10px 30px ' + rgba(v, .1));
  }
  function rgba(hex, a) {
    var c = rgbOf(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }

  function setColor(hex) {
    store(KEY, hexOk(hex) ? hex.toLowerCase() : '');
    apply();
    paintRow();
    toast(t('saved'));
  }

  /* ---------- صف الإعدادات ---------- */
  function rowHtml() {
    var cur = current();
    return '<div class="set-row col acc-row" id="accRow">' +
      '<div class="set-lab">' + esc(t('lab')) + '</div>' +
      '<div class="acc-grid">' +
      PALETTE.map(function (p) {
        var on = cur === p[0];
        return '<button type="button" class="acc-dot' + (on ? ' on' : '') + '" data-acc="' + p[0] + '"' +
          ' aria-pressed="' + (on ? 'true' : 'false') + '" title="' + esc(t(p[1])) + '">' +
          '<i style="background:' + p[0] + '"></i><span>' + esc(t(p[1])) + '</span></button>';
      }).join('') +
      '</div>' +
      '<div class="acc-custom">' +
      '<input type="color" id="accPick" value="' + (cur || '#34d399') + '" aria-label="' + esc(t('custom')) + '">' +
      '<span class="acc-now"><i style="background:' + (cur || 'var(--accent)') + '"></i>' + esc(t('now')) + '</span>' +
      '<button type="button" class="btn ghost" id="accReset">' + esc(t('reset')) + '</button>' +
      '</div>' +
      '<div class="set-hint">' + esc(t('hint')) + '</div>' +
      '</div>';
  }

  function settingsPage() {
    var v = document.getElementById('view');
    if (!v) return null;
    return v.querySelector('.page.settings');
  }

  function inject() {
    var page = settingsPage();
    if (!page) return;
    var old = page.querySelector('#accRow');
    if (old) old.parentNode.removeChild(old);
    var host = page.querySelector('.set-row[data-kind="site"]');
    var node = document.createElement('div');
    node.innerHTML = rowHtml().trim();
    var row = node.firstElementChild;
    if (host && host.parentNode) host.parentNode.insertBefore(row, host.nextSibling);
    else {
      var group = page.querySelector('.set-group') || page;
      group.insertBefore(row, group.firstChild);
    }
    wire(row);
  }

  function paintRow() {
    var row = document.getElementById('accRow');
    if (!row) { inject(); return; }
    var cur = current();
    row.querySelectorAll('[data-acc]').forEach(function (b) {
      var on = b.getAttribute('data-acc') === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var pick = row.querySelector('#accPick');
    if (pick && cur) pick.value = cur;
    var now = row.querySelector('.acc-now i');
    if (now) now.style.background = cur || 'var(--accent)';
  }

  function wire(row) {
    row.querySelectorAll('[data-acc]').forEach(function (b) {
      b.addEventListener('click', function () { click(); setColor(b.getAttribute('data-acc')); });
    });
    var pick = row.querySelector('#accPick');
    if (pick) pick.addEventListener('input', function () { setColor(pick.value); });
    var reset = row.querySelector('#accReset');
    if (reset) reset.addEventListener('click', function () { click(); setColor(''); });
  }

  /* ---------- التوصيل ---------- */
  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  function install() {
    if (!window.App || App.__accentInstalled) return !!window.App;
    App.__accentInstalled = true;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      try { apply(); if (routeName() === 'settings') inject(); } catch (e) {}
      return out;
    };
    return true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
  (function retry(n) {
    if (install()) return;
    if (n > 50) return;
    setTimeout(function () { retry(n + 1); }, 200);
  })(0);

  /* الثيم بيتغيّر من الإعدادات أو بالزرار فوق: نرجّع لون اللاعب فوق اللون الجديد */
  try {
    new MutationObserver(function () { apply(); }).observe(document.documentElement, {
      attributes: true, attributeFilter: ['data-theme']
    });
  } catch (e) {}
  window.addEventListener('hashchange', function () { apply(); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') apply();
  });

  /* أول ما الصفحة تفتح: اللون قبل أول رسم */
  if (window.Store) apply();

  window.Accent = {
    get: current,
    set: setColor,
    apply: apply,
    key: KEY,
    palette: PALETTE
  };
})();
