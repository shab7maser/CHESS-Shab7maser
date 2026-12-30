/* «المواجهات» — سجل كل خصم فوق صفحة سجل المباريات.
   بيلف App.render وقت التشغيل وبيزرع البانل فوق القائمة، وبيقرا المباريات
   من window.History.all() — من غير ما يلمس js/history.js أو أي ملف تاني. */
(function () {
  'use strict';

  var TOP = 6;        // كام خصم يبانوا قبل زرار «كل المواجهات»
  var RECENT = 5;     // آخر كام مباراة تفتح تحت اسم الخصم

  /* أسماء البوتات الجاهزة: مش خصوم، فمش بتدخل المواجهات */
  var BOTS = {
    'بيبا': 1, 'سامي': 1, 'نادية': 1, 'فيكتور': 1, 'راشد': 1, 'زارا': 1,
    'pippa': 1, 'sami': 1, 'nadia': 1, 'viktor': 1, 'rashid': 1, 'zara': 1,
    'пиппа': 1, 'сами': 1, 'надия': 1, 'виктор': 1, 'рашид': 1, 'зара': 1
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function el(tag, cls) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    return n;
  }
  function click() { if (window.Sound) { try { Sound.click(); } catch (e) {} } }
  function t(k, fb) {
    try {
      if (window.I18N && I18N.t) {
        var v = I18N.t(k);
        if (v && v !== k) return v;
      }
    } catch (e) {}
    return fb;
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateText(ts) {
    var d = new Date(ts || 0);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function countText(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + few;
    return n + ' ' + many;
  }
  function gamesText(n) { return countText(n, 'مباراة واحدة', 'مباراتين', 'مباريات', 'مباراة'); }
  function movesText(n) {
    n = Math.round(n || 0);
    return countText(n, 'نقلة واحدة', 'نقلتين', 'نقلات', 'نقلة');
  }
  function oppText(n) { return countText(n, 'خصم واحد', 'خصمان', 'خصوم', 'خصم'); }

  function localLabel() { return t('friend.local', 'على نفس الجهاز'); }
  function anonLabel() { return t('friend.opponent', 'الخصم'); }

  /* ---------------- البيانات ---------------- */
  function resKey(o) {
    if (o === 'win' || o === 'white') return 'win';
    if (o === 'loss' || o === 'black') return 'loss';
    return 'draw';
  }
  function resWord(k) { return k === 'win' ? 'كسبت' : (k === 'loss' ? 'خسرت' : 'تعادل'); }
  function scoreText(rec, k) {
    if (k === 'draw') return '½–½';
    var white = rec && rec.playerColor !== 'b';
    if (k === 'win') return white ? '1–0' : '0–1';
    return white ? '0–1' : '1–0';
  }
  function keyOf(name) { return String(name || '').replace(/\s+/g, ' ').trim().toLowerCase(); }

  /* مباريات الأصحاب بس: أونلاين + على نفس الجهاز. البوتات والمراحل مش خصوم بالأسماء */
  function groups() {
    var list = [];
    try { list = (window.History && History.all) ? History.all() : []; } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];

    var map = {}, out = [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || r.imported) continue;
      var mode = r.mode;
      if (mode !== 'online' && mode !== 'local') continue;
      var name = mode === 'online' ? String(r.opponentName || '').replace(/\s+/g, ' ').trim() : '';
      if (!name) name = mode === 'local' ? localLabel() : anonLabel();
      if (BOTS[keyOf(name)]) continue;
      var k = keyOf(name);
      if (!k) continue;
      var g = map[k];
      if (!g) { g = map[k] = { name: name, games: [] }; out.push(g); }
      g.games.push(r);
    }

    for (var j = 0; j < out.length; j++) {
      var grp = out[j];
      grp.games.sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
      var w = 0, d = 0, l = 0;
      for (var m = 0; m < grp.games.length; m++) {
        var kk = resKey(grp.games[m].outcome);
        if (kk === 'win') w++; else if (kk === 'loss') l++; else d++;
      }
      grp.wins = w; grp.draws = d; grp.losses = l;
      grp.total = grp.games.length;
      grp.winPct = grp.total ? Math.round(w * 100 / grp.total) : 0;
      grp.last = grp.games[0];
      grp.lastTs = grp.last && grp.last.ts ? grp.last.ts : 0;
      grp.lastRes = resKey(grp.last ? grp.last.outcome : 'draw');
    }

    out.sort(function (a, b) {
      if (b.total !== a.total) return b.total - a.total;
      if (b.lastTs !== a.lastTs) return b.lastTs - a.lastTs;
      return String(a.name).localeCompare(String(b.name));
    });
    return out;
  }

  /* ---------------- الرسم ---------------- */
  function gameLine(rec) {
    var k = resKey(rec.outcome);
    var line = el('div', 'rv-g');
    var chip = el('span', 'rv-g-res ' + k);
    chip.textContent = resWord(k);
    var date = el('span', 'rv-g-date');
    date.textContent = dateText(rec.ts);
    var mv = el('span', 'rv-g-moves');
    mv.textContent = movesText(rec.moves ? Math.ceil(rec.moves.length / 2) : 0);
    line.appendChild(chip);
    line.appendChild(date);
    line.appendChild(mv);
    return line;
  }

  function row(g, idx) {
    var wrap = el('div', 'rv-row');
    var btn = el('button', 'rv-main');
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');

    var initial = String(g.name || PHRASE('؟')).replace(/\s+/g, '').charAt(0) || PHRASE('؟');
    btn.innerHTML =
      '<span class="rv-av" aria-hidden="true">' + esc(initial) + '</span>' +
      '<span class="rv-mid">' +
        '<span class="rv-name">' + esc(g.name) + '</span>' +
        '<span class="rv-meta">' + esc(gamesText(g.total)) +
          (g.lastTs ? ' · آخرها ' + esc(dateText(g.lastTs)) : '') + '</span>' +
        '<span class="rv-bar"><i style="width:' + g.winPct + '%"></i></span>' +
      '</span>' +
      '<span class="rv-right">' +
        '<span class="rv-rec">' + g.wins + '–' + g.draws + '–' + g.losses + '</span>' +
        '<span class="rv-last ' + g.lastRes + '">' + esc(resWord(g.lastRes)) + ' · ' +
          esc(scoreText(g.last, g.lastRes)) + '</span>' +
      '</span>' +
      '<span class="rv-chev" aria-hidden="true"></span>';

    var box = el('div', 'rv-games');
    box.id = 'rvGames' + idx;
    box.hidden = true;
    btn.setAttribute('aria-controls', box.id);

    btn.addEventListener('click', function () {
      click();
      if (!box.childNodes.length) {
        var n = Math.min(RECENT, g.games.length);
        for (var i = 0; i < n; i++) box.appendChild(gameLine(g.games[i]));
      }
      var open = !wrap.classList.contains('open');
      wrap.classList.toggle('open', open);
      box.hidden = !open;
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    wrap.appendChild(btn);
    wrap.appendChild(box);
    return wrap;
  }

  function buildPanel() {
    var gs = groups();
    var panel = el('section', 'rv-panel');
    panel.id = 'rvPanel';
    panel.setAttribute('aria-label', 'المواجهات');

    var head = el('div', 'rv-head');
    var title = el('h3', 'rv-title');
    title.textContent = 'المواجهات';
    head.appendChild(title);
    if (gs.length) {
      var cnt = el('span', 'rv-count');
      cnt.textContent = oppText(gs.length);
      head.appendChild(cnt);
    }
    panel.appendChild(head);

    if (!gs.length) {
      var empty = el('div', 'rv-empty');
      empty.textContent = 'العب مع صاحبك وهنا هيظهر سجلكم';
      panel.appendChild(empty);
      return panel;
    }

    var sub = el('p', 'rv-sub');
    sub.textContent = 'سجلك مع كل واحد لعبت معاه';
    panel.appendChild(sub);

    var list = el('div', 'rv-list');
    for (var i = 0; i < gs.length; i++) list.appendChild(row(gs[i], i));
    panel.appendChild(list);

    if (gs.length > TOP) {
      var more = el('button', 'btn ghost rv-more');
      more.type = 'button';
      more.textContent = 'كل المواجهات';
      more.setAttribute('aria-expanded', 'false');
      more.addEventListener('click', function () {
        click();
        var all = !list.classList.contains('all');
        list.classList.toggle('all', all);
        more.textContent = all ? 'عرض أقل' : 'كل المواجهات';
        more.setAttribute('aria-expanded', all ? 'true' : 'false');
      });
      panel.appendChild(more);
    }
    return panel;
  }

  /* ---------------- التركيب في الصفحة ---------------- */
  function mount() {
    if ((location.hash || '').indexOf('#/history') !== 0) return;
    var page = document.querySelector('#view .page');
    if (!page || page.querySelector('#rvPanel')) return;
    var panel;
    try { panel = buildPanel(); } catch (e) {
      if (window.console) console.error('rivals', e);
      return;
    }
    var anchor = page.querySelector('.hist-tools') || page.querySelector('#histList') ||
      page.querySelector('.hist-empty');
    if (anchor && anchor.parentNode === page) page.insertBefore(panel, anchor);
    else page.appendChild(panel);
  }

  /* الراوتر في app.js مش بيتلمس — بنلف App.render وقت التشغيل */
  function hookRender() {
    if (!window.App || !App.render || App.render.__rvWrapped) return;
    var orig = App.render;
    App.render = function () {
      var out;
      try { out = orig.apply(App, arguments); }
      finally {
        // حتى لو صفحة تانية وقعت، البانل بيتزرع لو الصفحة اترسمت
        try { mount(); } catch (e) { if (window.console) console.error('rivals', e); }
      }
      return out;
    };
    App.render.__rvWrapped = 1;
  }

  function boot() {
    hookRender();
    try { mount(); } catch (e) {}
  }

  window.Rivals = { groups: groups, mount: mount };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { hookRender(); });
  setTimeout(boot, 300);
})();
