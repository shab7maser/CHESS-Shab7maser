/* ============================================================================
   الإعدادات بقت صفحات: الرئيسية فيها كروت، وكل كارت بيفتح قسمه لوحده.
   الصفحة القديمة كانت كل حاجة فوق بعضها (٩٢ إعداد) فكانت طويلة وبتعلّق.
   الملف ده بيشتغل بعد ما الإعدادات تترسم، وما بيغيّرش أي إعداد بنفسه.
   ========================================================================== */
(function () {
  'use strict';

  /* البلوكات الزيادة اللي app.js وملفات تانية بتحطها في صفحة الإعدادات،
     وكل واحد بيروح مع القسم اللي بيخصه */
  var EXTRA = {
    appearance: ['.c960-group'],
    sound: ['#mgGroup', '#tmSoundGroup', '#vbSet'],
    play: ['.ps-setgroup'],
    memes: ['#memeGroup', '.cp-set'],
    profile: ['#psSetGroup'],
    data: ['#tsSetGroup', '#sdGroup', '#nySetGroup']
  };

  var cur = null;          /* null = الرئيسية، وإلا id القسم المفتوح */
  var busy = false;

  function pageEl() {
    return document.querySelector('#view .page.settings');
  }
  function page() {
    var p = pageEl();
    return (p && !p.__setnav) ? p : null;
  }
  function sections(p) {
    return Array.prototype.slice.call(p.querySelectorAll(':scope > .sp-sec'));
  }
  function titleOf(sec) {
    var t = sec.querySelector('.sp-t');
    return t ? t.textContent.trim() : (sec.getAttribute('data-sec') || '');
  }
  function iconOf(sec) {
    var i = sec.querySelector('.sp-ic');
    return i ? i.innerHTML : '';
  }
  function countOf(sec) {
    var n = sec.querySelector('.sp-n');
    var v = n ? parseInt(n.textContent, 10) : 0;
    return isFinite(v) ? v : 0;
  }

  /* بلوكات الإعدادات الزيادة بتتحقن من ملفات تانية بعد الرسمة، فبنعيد
     الفحص كل مرة عشان ما يفلتش مننا بلوك */
  function collect(p, secs) {
    secs = secs || p.__snSecs || sections(p);
    var list = p.__snExtras || (p.__snExtras = []);
    Array.prototype.slice.call(p.children).forEach(function (el) {
      if (!el.classList || !el.classList.contains('set-group')) return;
      if (el.__snFor) return;
      var owner = null;
      secs.forEach(function (sec) {
        var id = sec.getAttribute('data-sec');
        if (owner) return;
        (EXTRA[id] || []).forEach(function (sel) {
          if (!owner && el.matches(sel)) owner = id;
        });
      });
      el.__snFor = owner || 'data';
      list.push(el);
    });
  }

  function build(p) {
    var secs = sections(p);
    if (!secs.length) return;
    p.__setnav = true;
    p.classList.add('sn-on');

    var extras = [];
    p.__snExtras = extras;
    collect(p, secs);

    /* شريط علوي فيه زر رجوع واسم القسم */
    var bar = document.createElement('div');
    bar.className = 'sn-bar';
    bar.innerHTML = '<button type="button" class="sn-back" aria-label="back">‹</button>' +
                    '<span class="sn-crumb"></span>';
    p.insertBefore(bar, p.firstChild.nextSibling);

    /* شبكة الكروت */
    var hub = document.createElement('div');
    hub.className = 'sn-hub';
    hub.innerHTML = secs.map(function (sec) {
      var id = sec.getAttribute('data-sec');
      return '<button type="button" class="sn-card" data-sn="' + id + '">' +
        '<span class="sn-ic" aria-hidden="true">' + iconOf(sec) + '</span>' +
        '<span class="sn-t">' + titleOf(sec) + '</span>' +
        '<span class="sn-n">' + countOf(sec) + '</span>' +
        '</button>';
    }).join('');
    p.insertBefore(hub, bar.nextSibling);

    hub.addEventListener('click', function (e) {
      var b = e.target.closest('[data-sn]');
      if (b) { show(b.getAttribute('data-sn')); }
    });
    bar.addEventListener('click', function (e) {
      if (e.target.closest('.sn-back')) show(null);
    });

    p.__snSecs = secs;
    p.__snExtras = extras;
    p.__snHub = hub;
    p.__snBar = bar;
  }

  function show(id) {
    var p = pageEl();
    if (!p || !p.__snSecs) return;
    cur = id;
    var secs = p.__snSecs;
    var hub = p.__snHub, bar = p.__snBar;
    if (!id) {
      p.classList.remove('sn-sec');
      hub.hidden = false;
      bar.hidden = true;
      secs.forEach(function (s) { s.hidden = true; });
      p.__snExtras.forEach(function (e) { e.hidden = true; });
      return;
    }
    collect(p, secs);
    p.classList.add('sn-sec');
    hub.hidden = true;
    bar.hidden = false;
    var crumb = bar.querySelector('.sn-crumb');
    var target = null;
    secs.forEach(function (s) {
      var on = s.getAttribute('data-sec') === id;
      s.hidden = !on;
      if (on) target = s;
    });
    var after = target;
    p.__snExtras.forEach(function (e) {
      var on = e.__snFor === id;
      e.hidden = !on;
      if (on && after) { after.parentNode.insertBefore(e, after.nextSibling); after = e; }
    });
    if (crumb && target) crumb.textContent = titleOf(target);
    /* القسم اللي اتفتح بيتفتح كامل */
    if (target) {
      target.classList.remove('closed');
      var head = target.querySelector('.sp-sec-head');
      if (head) head.setAttribute('aria-expanded', 'true');
    }
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { window.scrollTo(0, 0); }
  }

  function apply() {
    var p = page();
    if (!p) return;
    if (busy) return;
    busy = true;
    try {
      if (!p.__setnav) build(p);
      show(cur);
    } finally { busy = false; }
  }

  function hook() {
    if (!window.App || typeof App.renderSettings !== 'function' || App.__setnavHooked) return;
    var orig = App.renderSettings;
    App.renderSettings = function () {
      var out = orig.apply(App, arguments);
      try { apply(); } catch (e) {}
      setTimeout(function () { try { apply(); } catch (e) {} }, 120);
      setTimeout(function () { try { apply(); } catch (e) {} }, 600);
      return out;
    };
    App.__setnavHooked = true;
  }

  function boot() { hook(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.SetNav = { apply: apply, show: show };
})();
