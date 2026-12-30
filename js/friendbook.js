/* «دفتر الصحاب» — قائمة سريعة بأصحابك فوق صفحة «العب مع صاحبك».
   كل صاحب لعبت معاه أونلاين بيظهر بسطر: اسمه، عدد مبارياتكم، فوز–تعادل–خسارة،
   آخر نتيجة، وآخر مرة لعبتوا. وزرار واحد «تحداه تاني» بيشغّل نفس دالة الصفحة
   اللي زرار «إنشاء كود» بيشغّلها (Play.startOnline) عشان يعمل كود جديد، وبعدها
   بيوريك الكود واللينك ومعاهم رسالة عربي جاهزة وزرار «انسخ الرسالة».

   الملف مستقل تمامًا: بيقرا المباريات من window.History، وبيشغّل دالة
   window.Play الموجودة، وبيلف App.render وقت التشغيل — من غير ما يلمس
   js/play.js ولا js/history.js ولا أي ملف تاني. */
(function () {
  'use strict';

  var MAX = 8;              // كام صاحب يبان في الدفتر
  var CODE_WAIT = 16000;    // استنى لحد ما الكود يتسجل على سيرفر الاتصال
  var CODE_RE = /^[A-Z0-9]{6}$/;

  /* أسماء البوتات الجاهزة: مش أصحاب، فمش بتدخل الدفتر (نفس قاعدة js/rivals.js) */
  var BOTS = {
    'بيبا': 1, 'سامي': 1, 'نادية': 1, 'فيكتور': 1, 'راشد': 1, 'زارا': 1,
    'pippa': 1, 'sami': 1, 'nadia': 1, 'viktor': 1, 'rashid': 1, 'zara': 1,
    'пиппа': 1, 'сами': 1, 'надия': 1, 'виктор': 1, 'рашид': 1, 'зара': 1
  };

  /* ---------------- أدوات صغيرة ---------------- */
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
  function toast(msg) { if (window.App && App.toast) { try { App.toast(msg); } catch (e) {} } }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dateText(ts) {
    var d = new Date(ts || 0);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1);
  }
  function countText(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return n + ' ' + few;
    return n + ' ' + many;
  }
  function gamesText(n) { return countText(n, 'مباراة واحدة', 'مباراتين', 'مباريات', 'مباراة'); }
  function peopleText(n) { return countText(n, 'صاحب واحد', 'صاحبان', 'أصحاب', 'صاحب'); }
  function agoText(ts) {
    var t0 = +ts || 0;
    if (!t0) return 'من زمان';
    var mins = Math.floor((Date.now() - t0) / 60000);
    if (!isFinite(mins) || mins < 0) mins = 0;
    if (mins < 1) return 'دلوقتي';
    if (mins < 60) return 'من ' + countText(mins, 'دقيقة', 'دقيقتين', 'دقايق', 'دقيقة');
    var hrs = Math.floor(mins / 60);
    if (hrs < 24) return 'من ' + countText(hrs, 'ساعة', 'ساعتين', 'ساعات', 'ساعة');
    var days = Math.floor(hrs / 24);
    if (days < 7) return 'من ' + countText(days, 'يوم', 'يومين', 'أيام', 'يوم');
    return 'من ' + dateText(t0);
  }

  /* ---------------- المباريات: نفس تجميع js/rivals.js ---------------- */
  function keyOf(name) { return String(name || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function resKey(o) {
    if (o === 'win' || o === 'white') return 'win';
    if (o === 'loss' || o === 'black') return 'loss';
    return 'draw';
  }
  function resWord(k) { return k === 'win' ? 'كسبت' : (k === 'loss' ? 'خسرت' : 'تعادل'); }

  /* أصحاب اللعب عن بعد بس: البوتات والمراحل والمباريات المستوردة مش بأسامي أصحاب */
  function groups() {
    var list = [];
    try { list = (window.History && History.all) ? History.all() : []; } catch (e) { list = []; }
    if (!Array.isArray(list)) list = [];

    var map = {}, out = [];
    for (var i = 0; i < list.length; i++) {
      var r = list[i];
      if (!r || typeof r !== 'object' || r.imported) continue;
      if (r.mode !== 'online') continue;
      var name = String(r.opponentName || '').replace(/\s+/g, ' ').trim();
      if (!name) continue;                       // مفيش اسم = مفيش حد تتحداه
      if (BOTS[keyOf(name)]) continue;
      var k = keyOf(name);
      if (!k) continue;
      var g = map[k];
      if (!g) { g = map[k] = { name: name, games: [] }; out.push(g); }
      g.games.push(r);
    }

    for (var j = 0; j < out.length; j++) {
      var grp = out[j];
      grp.games.sort(function (a, b) { return (+b.ts || 0) - (+a.ts || 0); });
      var w = 0, d = 0, l = 0;
      for (var m = 0; m < grp.games.length; m++) {
        var kk = resKey(grp.games[m].outcome);
        if (kk === 'win') w++; else if (kk === 'loss') l++; else d++;
      }
      grp.wins = w; grp.draws = d; grp.losses = l;
      grp.total = grp.games.length;
      grp.last = grp.games[0];
      grp.lastTs = grp.last ? (+grp.last.ts || 0) : 0;
      grp.lastRes = resKey(grp.last ? grp.last.outcome : 'draw');
    }

    /* الأحدث الأول: اللي لعبت معاه قريب تبقى ضغطة واحدة عليه */
    out.sort(function (a, b) {
      if (b.lastTs !== a.lastTs) return b.lastTs - a.lastTs;
      if (b.total !== a.total) return b.total - a.total;
      return String(a.name).localeCompare(String(b.name), 'ar');
    });
    return out;
  }

  /* ---------------- الرسم ---------------- */
  function row(g, panel) {
    var r = el('div', 'fb-row');
    var av = el('span', 'fb-av');
    av.setAttribute('aria-hidden', 'true');
    av.textContent = String(g.name).replace(/\s+/g, '').charAt(0) || PHRASE('؟');

    var mid = el('span', 'fb-mid');
    var nm = el('span', 'fb-name');
    nm.textContent = g.name;
    nm.title = g.name;
    var meta = el('span', 'fb-meta');
    var gtxt = el('span', 'fb-games');
    gtxt.textContent = gamesText(g.total);
    var score = el('span', 'fb-score');
    /* «2–0–1» بالترتيب: الشرطة بين الأرقام بتقلبهم في العربي لو ما اتقفلوش LTR */
    score.setAttribute('dir', 'ltr');
    score.textContent = g.wins + '–' + g.draws + '–' + g.losses;
    meta.appendChild(gtxt);
    meta.appendChild(document.createTextNode(' · '));
    meta.appendChild(score);
    meta.title = 'كسبت ' + g.wins + ' · تعادلت ' + g.draws + ' · خسرت ' + g.losses;
    var last = el('span', 'fb-last ' + g.lastRes);
    last.textContent = 'آخرها: ' + resWord(g.lastRes) + ' · ' + agoText(g.lastTs);
    mid.appendChild(nm);
    mid.appendChild(meta);
    mid.appendChild(last);

    var btn = el('button', 'fb-btn');
    btn.type = 'button';
    btn.textContent = 'تحداه تاني';
    btn.setAttribute('aria-label', 'تحداه تاني — ' + g.name);
    btn.addEventListener('click', function () { click(); challenge(g.name, panel); });

    r.appendChild(av);
    r.appendChild(mid);
    r.appendChild(btn);
    return r;
  }

  function build() {
    var gs = groups().slice(0, MAX);
    var panel = el('section', 'fb-panel');
    panel.id = 'fbPanel';
    panel.setAttribute('aria-label', 'دفتر الصحاب');

    var head = el('div', 'fb-head');
    var title = el('h3', 'fb-title');
    title.textContent = 'دفتر الصحاب';
    head.appendChild(title);
    panel.appendChild(head);

    if (!gs.length) {
      /* مفيش حد اتلعبت معاه لسه: سطر واحد ودود بدل صندوق فاضي */
      var empty = el('p', 'fb-empty');
      empty.textContent = 'العب مع صاحبك مرة وهنا هتلاقيه';
      panel.appendChild(empty);
      return panel;
    }

    var cnt = el('span', 'fb-count');
    cnt.textContent = peopleText(gs.length);
    head.appendChild(cnt);

    var sub = el('p', 'fb-sub');
    sub.textContent = 'دوس «تحداه تاني» ونجهّز لك لينك ورسالة جاهزة. الأرقام جانب الاسم: كسبت، تعادلت، خسرت.';
    panel.appendChild(sub);

    var list = el('div', 'fb-list');
    for (var i = 0; i < gs.length; i++) list.appendChild(row(gs[i], panel));
    panel.appendChild(list);
    return panel;
  }

  /* ---------------- التحدي: نفس دالة الصفحة ---------------- */
  function friendClock() {
    var min = Store.get('friendClock');
    if (min == null) min = 10;
    min = Math.round(+min || 0);
    if (!(min > 0)) return null;                 // وقت مفتوح: الصفحة بتتصرف بنفسها
    var inc = Store.get('friendInc');
    if (inc == null) inc = 0;
    inc = Math.max(0, Math.min(60, Math.round(+inc || 0)));
    return { base: min * 60, inc: inc };
  }

  function playerName() {
    var n = window.Store ? Store.get('playerName') : '';
    n = n ? String(n).trim() : '';
    return n || PHRASE('صاحبك');
  }

  function removeChal(panel) {
    var old = panel && panel.querySelector('#fbChal');
    if (old && old.parentNode) old.parentNode.removeChild(old);
  }

  /* الشكل اللي بيبان لو الطريق مش شغال: بنقول الحقيقة بدل ما نزقّق */
  function honest(note, name) {
    note.className = 'fb-note bad';
    note.textContent = 'مش قادر أجهّز اللينك من هنا. دوس «إنشاء كود» في الكارت اللي فوق وابعت اللينك لـ ' +
      name + ' بنفسك — الرسالة تحت جاهزة برضه.';
  }

  function challenge(name, panel) {
    removeChal(panel);

    var box = el('div', 'fb-chal');
    box.id = 'fbChal';

    var top = el('div', 'fb-chal-head');
    var who = el('span', 'fb-chal-t');
    who.textContent = 'تحدي لـ ' + name;
    var codeEl = el('span', 'fb-code');
    codeEl.setAttribute('dir', 'ltr');
    codeEl.textContent = '····';
    top.appendChild(who);
    top.appendChild(codeEl);
    box.appendChild(top);

    var note = el('p', 'fb-note');
    note.textContent = 'بنجهّز اللينك…';
    box.appendChild(note);

    var msgEl = el('div', 'fb-msg');
    msgEl.hidden = true;
    box.appendChild(msgEl);

    var acts = el('div', 'fb-acts');
    var copyBtn = el('button', 'btn primary');
    copyBtn.type = 'button';
    copyBtn.textContent = 'انسخ الرسالة';
    copyBtn.hidden = true;
    copyBtn.addEventListener('click', function () {
      click();
      copyText(box.getAttribute('data-msg') || '');
    });
    var done = el('button', 'btn ghost');
    done.type = 'button';
    done.textContent = 'تمام';
    done.addEventListener('click', function () { click(); removeChal(panel); });
    acts.appendChild(copyBtn);
    acts.appendChild(done);
    box.appendChild(acts);

    panel.appendChild(box);

    var Play = window.Play;
    if (!Play || typeof Play.startOnline !== 'function') { honest(note, name); return; }
    if (navigator.onLine === false) {
      note.className = 'fb-note bad';
      note.textContent = 'التحدي محتاج نت. وصّل النت وجرب تاني.';
      return;
    }

    /* بنشغّل نفس الدالة اللي زرار «إنشاء كود» بيشغّلها، بنفس الصفحة —
       فالكود بيطلع في نفس الكارت بتاع الموقع زي ما هو */
    var page = panel.parentNode;
    try { Play.startOnline('host', page, null, friendClock()); }
    catch (e) { honest(note, name); return; }

    var started = Date.now();
    var tick = setInterval(function () {
      if (!document.body.contains(panel)) { clearInterval(tick); return; }
      var o = Play.online;
      if (!o || o.role !== 'host') {
        /* حد دوس على زرار الموقع نفسه، أو الاتصال قفل: مش بنكمل بصمت */
        clearInterval(tick);
        honest(note, name);
        return;
      }
      var boxEl = page.querySelector ? page.querySelector('#codeBox') : null;
      var code = boxEl ? String(boxEl.textContent || '').replace(/[^A-Z0-9]/gi, '').toUpperCase() : '';
      if (!CODE_RE.test(code)) {
        if (Date.now() - started > CODE_WAIT) { clearInterval(tick); honest(note, name); }
        return;
      }
      clearInterval(tick);
      ready(box, codeEl, note, msgEl, copyBtn, name, code);
    }, 250);
  }

  function ready(box, codeEl, note, msgEl, copyBtn, name, code) {
    var link = location.origin + location.pathname + '#/friend/' + code;
    var msg = playerName() + ' عايز يلعب معاك شطرنج — افتح اللينك: ' + link;
    box.setAttribute('data-code', code);
    box.setAttribute('data-msg', msg);
    codeEl.textContent = code;
    note.className = 'fb-note ok';
    note.textContent = 'اللينك جاهز. ابعت الرسالة دي لـ ' + name + '.';
    /* الرسالة بتتنسخ سطر واحد، لكن على الشاشة اللينك بياخد سطر لوحده */
    msgEl.textContent = '';
    var line = el('span', 'fb-msg-txt');
    line.textContent = playerName() + ' عايز يلعب معاك شطرنج — افتح اللينك:';
    var url = el('span', 'fb-msg-link');
    url.setAttribute('dir', 'ltr');
    url.textContent = link;
    msgEl.appendChild(line);
    msgEl.appendChild(url);
    msgEl.hidden = false;
    copyBtn.hidden = false;
    try { if (window.Play && Play.fit) Play.fit(); } catch (e) {}
  }

  function copyText(text) {
    if (!text) return;
    var ok = function () { toast('اتنسخت الرسالة — ابعتا لصاحبك'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, function () { legacyCopy(text, ok); });
      return;
    }
    legacyCopy(text, ok);
  }
  function legacyCopy(text, ok) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-1000px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    try { ta.select(); ta.setSelectionRange(0, ta.value.length); } catch (e) {}
    var done = false;
    try { done = document.execCommand('copy'); } catch (e) { done = false; }
    document.body.removeChild(ta);
    if (done) ok();
    else toast('انسخ الرسالة بإيدك من الصندوق');
  }

  /* ---------------- التركيب في الصفحة ---------------- */
  function friendRoute() {
    var h = String(location.hash || '').replace(/\/+$/, '').toLowerCase();
    return h === '#/friend' || h === '#/friend/online' || h === '#/friend/local';
  }

  function mount() {
    if (!friendRoute()) return;
    var page = document.querySelector('#view .page');
    if (!page || page.querySelector('#fbPanel')) return;
    var panel;
    try { panel = build(); } catch (e) {
      if (window.console) console.error('friendbook', e);
      return;
    }
    var head = page.querySelector('.page-head');
    if (head && head.parentNode === page) page.insertBefore(panel, head.nextSibling);
    else page.insertBefore(panel, page.firstChild);

    /* «online» و«local» أسامي صفحة مش أكواد: الصفحة بتحط الاسم في خانة الكود،
       فنشيله عشان محدش يدوس «الانضمام» بكود وهمي */
    var join = page.querySelector('#joinCode');
    if (join && /^(ONLINE|LOCAL)$/i.test(String(join.value || '').trim())) join.value = '';
  }

  /* «online» و«local» في الراوتر أسامي صفحة مش أكواد: صفحة اللعب مع الصاحب
     بتحاول تدخل بكود من الهاش، فالاسم ده مايتحولش لمحاولة اتصال بكود وهمي */
  function hookPlay() {
    if (!window.Play || typeof Play.startOnline !== 'function' || Play.startOnline.__fbWrapped) return;
    var orig = Play.startOnline;
    Play.startOnline = function (role, wrap, code, clock) {
      var c = String(code || '').trim().toUpperCase();
      if (role === 'join' && (c === 'ONLINE' || c === 'LOCAL')) return;
      return orig.apply(Play, arguments);
    };
    Play.startOnline.__fbWrapped = 1;
  }

  function hookRender() {
    if (!window.App || !App.render || App.render.__fbWrapped) return;
    var orig = App.render;
    App.render = function () {
      var out;
      try { out = orig.apply(App, arguments); }
      finally {
        try { mount(); } catch (e) { if (window.console) console.error('friendbook', e); }
      }
      return out;
    };
    App.render.__fbWrapped = 1;
  }

  function boot() {
    hookPlay();
    hookRender();
    try { mount(); } catch (e) {}
  }

  window.FriendBook = { groups: groups, mount: mount };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { hookPlay(); hookRender(); });
  setTimeout(boot, 300);
})();
