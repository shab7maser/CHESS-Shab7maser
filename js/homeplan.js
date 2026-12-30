/* «خطة الأسبوع» — كارت في الصفحة الرئيسية (#/home).
   بيقرا الخطة اللي بيبنيها js/plan.js (window.Plan: read / build / write)
   وبيعرض أهم مهمة منها، أو رسالة بسيطة لو السجل لسه صغير أو اللعب متوازن.
   الملف مستقل: مابيلمسش أي ملف تاني غير سطر الـlink وسطر الـscript في
   index.html، وسطرين في PRECACHE جوه sw.js. */
(function () {
  'use strict';

  var MIN_GAMES = 3;       // أقل من كده: «العب ٣ مباريات»
  var MAX_GAMES = 10;      // نفس آخر ١٠ مباريات اللي بيحللها js/plan.js
  var CARD_ID = 'hpCard';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }

  /* جمع عربي بسيط: 1 / 2 / 3-10 / 11+ */
  function games(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'مباراة واحدة';
    if (n === 2) return 'مباراتين';
    if (n >= 3 && n <= 10) return n + ' مباريات';
    return n + ' مباراة';
  }

  function routeName() {
    return (location.hash || '').replace(/^#\/?/, '').split('/')[0] || 'home';
  }

  /* نفس فلتر js/plan.js: مباريات ليها نقلات، والمستورد من غير اسم لاعب بيتخطى */
  function recent() {
    var all = (window.History && History.all) ? History.all() : [];
    var out = [];
    for (var i = 0; i < all.length && out.length < MAX_GAMES; i++) {
      var r = all[i];
      if (!r || !r.moves || !r.moves.length) continue;
      if (r.imported && !r.me) continue;
      out.push(r);
    }
    return out;
  }

  /* بصمة المباريات: لو اتغيرت يبقى الخطة المحفوظة قديمة */
  function sigOf(list) {
    var s = [];
    for (var i = 0; i < list.length; i++) s.push(list[i].id || ('t' + (list[i].ts || 0)));
    return s.join('|');
  }

  /* آخر مباراة في السجل ممكن تتعرض في صفحة التحليل */
  function lastGameId() {
    var all = (window.History && History.all) ? History.all() : [];
    for (var i = 0; i < all.length; i++) {
      var r = all[i];
      if (r && r.id && r.moves && r.moves.length) return r.id;
    }
    return '';
  }

  /* ---------- أشكال الكارت ---------- */
  function head(ico) {
    return '<header class="hp-head">' +
      '<h2 class="hp-kicker" id="hpKicker">' +
      '<span class="hp-glyph" aria-hidden="true">' + esc(ico || '♟') + '</span>' +
      'خطة الأسبوع</h2>' +
      '</header>';
  }

  function taskCard(plan) {
    var t = plan.tasks[0];
    var more = plan.tasks.length > 1
      ? '<span class="hp-more">أهم مهمة من ' + plan.tasks.length + '</span>'
      : '';
    return '<article class="hp-card hp-task-' + esc(t.id) + '" id="' + CARD_ID + '"' +
      ' data-state="task" aria-labelledby="hpKicker">' +
      head(t.ico) +
      '<div class="hp-body">' +
      '  <h3 class="hp-title">' + esc(t.title) + '</h3>' +
      '  <p class="hp-sub">' + esc(t.sub) + '</p>' +
      '  <p class="hp-evi"><span class="hp-pill">' + esc(t.evi) + '</span>' + more + '</p>' +
      '</div>' +
      '<div class="hp-foot">' +
      '  <button type="button" class="hp-go" data-hp="go" data-route="' + esc(t.route) + '"' +
      '    aria-label="' + esc('ابدأ — ' + t.routeName) + '">ابدأ' +
      '    <span class="hp-arw" aria-hidden="true">←</span></button>' +
      '  <button type="button" class="hp-all" data-hp="all">كل الخطة' +
      '    <span class="hp-arw" aria-hidden="true">←</span></button>' +
      '</div>' +
      '</article>';
  }

  function fewCard(n) {
    return '<article class="hp-card hp-card-few" id="' + CARD_ID + '"' +
      ' data-state="few" aria-labelledby="hpKicker">' +
      head('♟') +
      '<div class="hp-body">' +
      '  <h3 class="hp-title">العب ٣ مباريات وأنا أعملك خطة على مقاسك</h3>' +
      '  <p class="hp-sub">عندك ' + esc(games(n)) + ' في السجل — الخطة بتتحسب من ٣ مباريات وأكتر.</p>' +
      '</div>' +
      '<div class="hp-foot">' +
      '  <button type="button" class="hp-go" data-hp="play">العب' +
      '    <span class="hp-arw" aria-hidden="true">←</span></button>' +
      '</div>' +
      '</article>';
  }

  function evenCard(plan) {
    var n = plan.n || 0;
    return '<article class="hp-card hp-card-even" id="' + CARD_ID + '"' +
      ' data-state="even" aria-labelledby="hpKicker">' +
      head('♞') +
      '<div class="hp-body">' +
      '  <h3 class="hp-title">لعبك متوازن — كمّل كده</h3>' +
      '  <p class="hp-sub">مفيش نمط واحد متكرر في آخر ' + esc(games(n)) +
      '، فمفيش مهمة محددة الأسبوع ده.</p>' +
      '</div>' +
      '<div class="hp-foot">' +
      '  <button type="button" class="hp-go hp-go-quiet" data-hp="refresh">تحديث</button>' +
      '</div>' +
      '</article>';
  }

  function skeleton() {
    return '<article class="hp-card hp-card-wait" id="' + CARD_ID + '"' +
      ' data-state="wait" aria-busy="true" aria-labelledby="hpKicker">' +
      head('♞') +
      '<div class="hp-body">' +
      '  <h3 class="hp-title">بنجهّز خطتك من آخر مبارياتك…</h3>' +
      '  <span class="hp-wait" aria-hidden="true"><i></i><i></i><i></i></span>' +
      '</div>' +
      '</article>';
  }

  function cardHtml(plan) {
    if (!plan || plan.msg === 'even' || !plan.tasks || !plan.tasks.length) return evenCard(plan || {});
    return taskCard(plan);
  }

  /* ---------- التركيب ---------- */
  /* الحساب ثقيل شوية (بينقل المباريات بـchess.js)، فبيتأجل لبعد ما
     الرئيسية ترسم — الصفحة ماتتعلّقش */
  function defer(fn) {
    if (window.requestIdleCallback) {
      try { requestIdleCallback(function () { fn(); }, { timeout: 400 }); return; }
      catch (e) {}
    }
    setTimeout(fn, 50);
  }

  function insert(page, card) {
    var anchor = page.querySelector('.hero') || page.querySelector('.modes');
    if (anchor && anchor.parentNode === page) page.insertBefore(card, anchor.nextSibling);
    else page.insertBefore(card, page.firstChild);
  }

  function paint(plan, old) {
    var fresh = h(cardHtml(plan));
    old.parentNode.replaceChild(fresh, old);
    bind(fresh, plan);
    return fresh;
  }

  function rebuild(card) {
    if (!card || !card.isConnected || routeName() !== 'home') return;
    var plan = null;
    try { plan = window.Plan.write(window.Plan.build(window.Plan.read())); } catch (e) { plan = null; }
    if (!plan) {
      /* الحساب وقع: شيل السكلتون بدل ما يفضل معلّق */
      if (card.getAttribute('aria-busy') === 'true' && card.parentNode) card.parentNode.removeChild(card);
      return;
    }
    paint(plan, card);
  }

  function refresh(card) {
    if (card.getAttribute('data-busy') === '1') return;
    card.setAttribute('data-busy', '1');
    var btn = card.querySelector('[data-hp="refresh"]');
    if (btn) { btn.disabled = true; btn.textContent = 'بنجهّز…'; }
    defer(function () {
      if (!card.isConnected) return;
      var plan = null;
      try { plan = window.Plan.write(window.Plan.build(window.Plan.read())); } catch (e) { plan = null; }
      if (!plan) {
        card.removeAttribute('data-busy');
        if (btn) { btn.disabled = false; btn.textContent = 'تحديث'; }
        return;
      }
      paint(plan, card);
      if (window.App && App.toast) App.toast('الخطة اتحدّثت');
    });
  }

  /* نفس مسار plan.js: #/vision و#/rush محتاجين data/puzzles.js الأول */
  function goRoute(route) {
    if (!window.App || !App.go) { location.hash = route; return; }
    var needsPuzzles = (route === '#/vision' || route === '#/rush');
    if (needsPuzzles && window.Training && Training.loaded && !Training.loaded()) {
      Training.load().then(function () { App.go(route); })
        .catch(function () { App.go(route); });
      return;
    }
    App.go(route);
  }

  function bind(card, plan) {
    card.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button[data-hp]') : null;
      if (!b) return;
      if (window.Sound) { try { Sound.click(); } catch (err) {} }
      var act = b.getAttribute('data-hp');
      if (act === 'go') goRoute(b.getAttribute('data-route') || '#/train');
      else if (act === 'all') {
        var id = lastGameId();
        if (window.App && App.go) App.go(id ? '#/analysis/' + id : '#/history');
        else location.hash = id ? '#/analysis/' + id : '#/history';
      } else if (act === 'play') {
        if (window.App && App.go) App.go('#/play');
        else location.hash = '#/play';
      } else if (act === 'refresh') refresh(card);
    });
  }

  function mount() {
    if (routeName() !== 'home') return;
    var view = document.getElementById('view');
    if (!view) return;
    var page = view.querySelector('.page.home') || view.querySelector('.page');
    if (!page) return;
    var old = page.querySelector('#' + CARD_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var list = recent();
    if (!list.length) return;        // أول زيارة: الرئيسية تفضل نضيفة

    if (list.length < MIN_GAMES) {
      var few = h(fewCard(list.length));
      insert(page, few);
      bind(few, null);
      return;
    }

    var saved = window.Plan ? window.Plan.read() : null;
    if (saved && saved.msg !== 'few' && saved.tasks && saved.tasks.length) {
      var card = h(cardHtml(saved));
      insert(page, card);
      bind(card, saved);
      /* فيه مباريات جديدة بعد الخطة: بنعيد الحساب في الخلفية ونحدّث الكارت */
      if (saved.sig !== sigOf(list)) defer(function () { rebuild(card); });
      return;
    }

    var wait = h(skeleton());
    insert(page, wait);
    defer(function () { rebuild(wait); });
  }

  function install() {
    if (!window.App || window.App.__homePlanInstalled) return;
    window.App.__homePlanInstalled = true;
    var orig = window.App.render;
    window.App.render = function () {
      var out = orig.apply(window.App, arguments);
      try { mount(); } catch (e) { /* الكارت مايوقعش الرئيسية لو حصلت مشكلة */ }
      return out;
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      install();
      if (routeName() === 'home') { try { mount(); } catch (e) {} }
    });
  } else {
    install();
    if (routeName() === 'home') { try { mount(); } catch (e) {} }
  }

  window.HomePlan = { mount: mount, cardId: CARD_ID };
})();
