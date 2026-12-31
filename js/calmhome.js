/* «رئيسية أهدى» — js/calmhome.js
   الرئيسية بقت ٢٤ قسم ورا بعض، فأول ما تفتح بتلاقي كل حاجة مكبوسة. الملف ده
   بيسيب المهم فوق (الترحيب + كارت المدرب + أوضاع اللعب الأساسية + الإحصاءات
   + أهداف الأسبوع) وبيلمّ الباقي كله في «باقي الموقع» — قسم مقفول بيتفتح
   بزرار واحد، ومفيش أي حاجة بتتشال من الموقع.
   الشغل كله بعد الرسم (مفيش لمس لأي ملف قديم)، وبيتابع الأقسام اللي بتتحقن
   بعد كده من باقي الملفات. */
(function () {
  'use strict';
  if (window.__calmHomeLoaded) return;
  window.__calmHomeLoaded = true;

  var KEY = 'homeCalm';                 /* true = هادية (الافتراضي)، false = كل حاجة مفتوحة */
  var KEEP_MODES = 2;                   /* أول كام شبكة أوضاع تفضل ظاهرة */
  var WORDS = {
    ar: { more: 'باقي الموقع', fewer: 'اقفل الزيادة', hint: 'كل الأقسام موجودة — الزرار بيفتح الباقي.' },
    en: { more: 'The rest of the site', fewer: 'Hide the rest', hint: 'Everything is still here — the button opens the rest.' }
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
  function t(k) { var l = baseLang(); var p = WORDS[l] || WORDS.ar; return p[k] || WORDS.ar[k] || ''; }
  function click() { if (window.Sound) { try { Sound.click(); } catch (e) {} } }

  var expanded = false;
  function on() {
    try { var v = Store.get(KEY); return v === false ? false : true; } catch (e) { return true; }
  }
  function setOn(v) { try { Store.set(KEY, !!v); } catch (e) {} }

  var observer = null;
  var busy = false;

  function coreNodes(page) {
    var keep = [];
    var modes = 0;
    Array.prototype.forEach.call(page.children, function (el) {
      var cls = el.className || '';
      if (el.classList.contains('ch-more') || el.classList.contains('ch-toggle')) return;
      if (cls.indexOf('hero') > -1 || cls.indexOf('cp-card') > -1 || cls.indexOf('stat-strip') > -1 ||
          cls.indexOf('wg-card') > -1) { keep.push(el); return; }
      if (cls.indexOf('modes') > -1) {
        modes++;
        if (modes <= KEEP_MODES) keep.push(el);
      }
    });
    return keep;
  }

  function apply() {
    var v = document.getElementById('view');
    if (!v) return;
    var page = v.querySelector('.page.home');
    if (!page) { stopObserving(); return; }
    if (!on()) {
      /* الوضع القديم: كل حاجة زي ما هي */
      var more = page.querySelector('.ch-more');
      if (more) {
        Array.prototype.slice.call(more.children).forEach(function (el) { page.insertBefore(el, more); });
        more.parentNode.removeChild(more);
      }
      var tg = page.querySelector('.ch-toggle');
      if (tg) tg.parentNode.removeChild(tg);
      page.classList.remove('ch-calm');
      return;
    }
    page.classList.add('ch-calm');
    var box = page.querySelector('.ch-more');
    if (!box) {
      box = document.createElement('div');
      box.className = 'ch-more';
      page.appendChild(box);
    }
    var keep = coreNodes(page);
    var moved = 0;
    /* نسخة ثابتة من الأبناء: النقل بيغيّر القايمة الحيّة وبيخلّي الأقسام تتخطّى */
    Array.prototype.slice.call(page.children).forEach(function (el) {
      if (el === box || el.classList.contains('ch-toggle')) return;
      if (keep.indexOf(el) > -1) return;
      box.appendChild(el);
      moved++;
    });
    box.classList.toggle('open', expanded);

    var toggle = page.querySelector('.ch-toggle');
    if (!toggle) {
      toggle = document.createElement('button');
      toggle.type = 'button';
      toggle.className = 'ch-toggle';
      toggle.addEventListener('click', function () {
        click();
        expanded = !expanded;
        box.classList.toggle('open', expanded);
        paint(toggle, box);
      });
      page.insertBefore(toggle, box);
    }
    paint(toggle, box);
    observe(page);
  }

  function paint(toggle, box) {
    var n = box.children.length;
    toggle.classList.toggle('open', expanded);
    toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    toggle.innerHTML = '<span class="ch-arw" aria-hidden="true">⌄</span>' +
      '<span>' + (expanded ? t('fewer') : t('more')) + '</span>' +
      (n ? '<span class="ch-n">' + n + '</span>' : '');
    if (!n) toggle.style.display = 'none'; else toggle.style.display = '';
  }

  function observe(page) {
    if (observer || !window.MutationObserver) return;
    observer = new MutationObserver(function () {
      if (busy) return;
      busy = true;
      setTimeout(function () {
        busy = false;
        try { apply(); } catch (e) {}
      }, 120);
    });
    observer.observe(page, { childList: true });
  }
  function stopObserving() {
    if (observer) { try { observer.disconnect(); } catch (e) {} observer = null; }
  }

  function install() {
    if (!window.App || App.__calmHomeInstalled) return !!window.App;
    App.__calmHomeInstalled = true;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      try {
        var name = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
        if (name === 'home') setTimeout(function () { try { apply(); } catch (e) {} }, 40);
        else stopObserving();
      } catch (e) {}
      return out;
    };
    return true;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
  (function retry(n) {
    if (install()) {
      try {
        var name = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
        if (name === 'home') setTimeout(function () { try { apply(); } catch (e) {} }, 280);
      } catch (e) {}
      return;
    }
    if (n > 50) return;
    setTimeout(function () { retry(n + 1); }, 200);
  })(0);

  window.CalmHome = {
    on: on,
    set: function (v) { setOn(v); expanded = false; apply(); },
    apply: apply,
    key: KEY
  };
})();
