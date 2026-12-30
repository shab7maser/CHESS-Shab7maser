/* «أصحابي وإحصائياتي» — حزمة الأصحاب لموقع شطرنج Shab7maser.
   بطولة بين الأصحاب بكود وشجرة مباريات، ليدربورد محلي، تحدي بلينك مباشر،
   هوت سيت على نفس الجهاز، إحصائياتي، تقرير أسبوعي/شهري، ومقارنة بصاحب.

   ملف مستقل: بيقرا المباريات من window.History وبيستخدم Store و Play
   الموجودين، وبيلف App.render و Play.refresh و Play.showResult و
   Play.renderFriend و App.renderStats وقت التشغيل — من غير ما يلمس أي
   ملف أصلي. كل حاجة شغالة أوفلاين؛ الأونلاين بس بيمشي على نفس آلية الكود
   اللي في js/play.js. */
(function () {
  'use strict';
  if (window.FriendSuite) return;

  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var DAY = 86400000;

  /* ---------------- أدوات صغيرة ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function el(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function view() { return document.getElementById('view'); }
  function go(hash) { if (window.App && App.go) App.go(hash); }
  function toast(m) { try { if (window.App && App.toast) App.toast(m); } catch (e) {} }
  function click() { try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {} }
  function S(k, d) {
    try { var v = window.Store ? Store.get(k) : null; return v == null ? d : v; } catch (e) { return d; }
  }
  function Sset(k, v) { try { if (window.Store) Store.set(k, v); } catch (e) {} }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function dayText(ts) {
    var d = new Date(ts || 0);
    if (isNaN(d.getTime())) return '';
    return pad2(d.getDate()) + '/' + pad2(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function keyOf(s) {
    return String(s == null ? '' : s).replace(/\s+/g, ' ').trim().toLowerCase();
  }
  function meName() {
    var n = String(S('playerName', '') || '').trim();
    return n || PHRASE('أنا');
  }
  function pct(n, d) { return d ? Math.round(n * 100 / d) : 0; }
  /* فوز-تعادل-خسارة: معزولين LTR عشان الأرقام ما تتقلبش في صفحة RTL */
  function score(w, d, l) { return '\u2066' + w + '-' + d + '-' + l + '\u2069'; }
  function copyText(text, okMsg) {
    text = String(text || '');
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(okMsg || PHRASE('اتنسخ')); },
        function () { toast(text); });
    } else toast(text);
  }
  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/');
  }

  /* ---------------- قراءة المباريات ---------------- */
  function hist() {
    var out = [];
    try { out = window.History ? History.all() : []; } catch (e) { out = []; }
    if (!Array.isArray(out)) return [];
    return out.filter(function (r) { return r && typeof r === 'object'; });
  }

  /* مبارياتي أنا: أي وضع فيه لاعب واحد بيلعب (البوت، المراحل، صاحب أونلاين).
     مباريات نفس الجهاز مش داخلة لأن مفيش «أنا» فيها. */
  function mine() {
    return hist().filter(function (r) {
      if (r.mode === 'local') return false;
      if (r.imported && !r.me) return false;
      return true;
    });
  }
  /* نتيجتي: w فوز، l خسارة، d تعادل */
  function resOf(r) {
    var o = r && r.outcome;
    if (o === 'win') return 'w';
    if (o === 'loss') return 'l';
    if (o === 'draw') return 'd';
    if (o === 'white' || o === 'black') return 'l';
    return 'd';
  }
  function accOf(r) {
    var a = r && r.analysis;
    if (!a || !a.acc) return null;
    var me = (a.sum && a.sum.me) || (r.playerColor === 'b' ? 'b' : 'w');
    var m = a.acc[me], o = a.acc[me === 'w' ? 'b' : 'w'];
    return {
      me: (m == null ? null : Math.round(m)),
      opp: (o == null ? null : Math.round(o))
    };
  }

  /* ---------------- الأصحاب والترتيب ---------------- */
  function extras() {
    var list = S('fsExtra', []);
    return Array.isArray(list) ? list.filter(function (x) { return x && x.a && x.b; }) : [];
  }
  function pushExtra(rec) {
    var list = extras().slice();
    list.unshift(rec);
    if (list.length > 200) list.length = 200;
    Sset('fsExtra', list);
  }

  /* كل صاحب: مبارياته معايا من السجل + نتايج البطولات اللي سجلتها بإيدي */
  function friendTable() {
    var map = {}, order = [];
    function slot(name) {
      var k = keyOf(name);
      if (!map[k]) { map[k] = { key: k, name: name, games: 0, w: 0, l: 0, d: 0, last: 0, accSum: 0, accN: 0, oppAccSum: 0, oppAccN: 0 }; order.push(k); }
      if (name && name.length > map[k].name.length) map[k].name = name;
      return map[k];
    }
    hist().forEach(function (r) {
      if (r.mode !== 'online') return;
      var name = String(r.opponentName || '').replace(/\s+/g, ' ').trim();
      if (!name) name = 'صاحب من غير اسم';
      if (keyOf(name) === keyOf(meName())) return;
      var e = slot(name);
      var res = resOf(r);
      e.games++;
      if (res === 'w') e.w++; else if (res === 'l') e.l++; else e.d++;
      if ((r.ts || 0) > e.last) e.last = r.ts || 0;
      var a = accOf(r);
      if (a && a.me != null) { e.accSum += a.me; e.accN++; }
      if (a && a.opp != null) { e.oppAccSum += a.opp; e.oppAccN++; }
    });
    /* نتايج البطولات المسجلة بإيدي: واحد منهم أنا والتاني الصاحب */
    var me = keyOf(meName());
    extras().forEach(function (x) {
      var a = keyOf(x.a), b = keyOf(x.b), w = keyOf(x.winner);
      var other = null, res = null;
      if (a === me && b !== me) { other = x.b; res = (w === a) ? 'w' : 'l'; }
      else if (b === me && a !== me) { other = x.a; res = (w === b) ? 'w' : 'l'; }
      if (!other) return;
      var e = slot(other);
      e.games++;
      if (res === 'w') e.w++; else e.l++;
      if ((x.ts || 0) > e.last) e.last = x.ts || 0;
    });
    var list = order.map(function (k) {
      var e = map[k];
      e.rate = pct(e.w, e.games);
      e.acc = e.accN ? Math.round(e.accSum / e.accN) : null;
      e.oppAcc = e.oppAccN ? Math.round(e.oppAccSum / e.oppAccN) : null;
      return e;
    });
    list.sort(function (a, b) {
      if (b.w !== a.w) return b.w - a.w;
      if (b.rate !== a.rate) return b.rate - a.rate;
      return b.games - a.games;
    });
    return list;
  }
  function friendByName(name) {
    var k = keyOf(name), list = friendTable();
    for (var i = 0; i < list.length; i++) if (list[i].key === k) return list[i];
    return null;
  }

  /* ---------------- الإحصائيات ---------------- */
  function personal() {
    return mine().filter(function (r) { return resOf(r); });
  }

  /* نسبة الفوز بالأبيض وبالأسود + عدد المباريات والنتايج */
  function myStats() {
    var s = { games: 0, w: 0, l: 0, d: 0, rate: 0, white: { g: 0, w: 0 }, black: { g: 0, w: 0 }, acc: null, accN: 0 };
    var accSum = 0;
    personal().forEach(function (r) {
      var res = resOf(r);
      s.games++;
      if (res === 'w') s.w++; else if (res === 'l') s.l++; else s.d++;
      var side = (r.playerColor === 'b') ? 'black' : 'white';
      s[side].g++;
      if (res === 'w') s[side].w++;
      var a = accOf(r);
      if (a && a.me != null) { accSum += a.me; s.accN++; }
    });
    s.rate = pct(s.w, s.games);
    s.white.rate = pct(s.white.w, s.white.g);
    s.black.rate = pct(s.black.w, s.black.g);
    s.acc = s.accN ? Math.round(accSum / s.accN) : null;
    return s;
  }

  /* الافتتاحيات: من أول ٤ نقلات في السجل (History.openingOf) */
  function openingTable() {
    var map = {}, order = [];
    personal().forEach(function (r) {
      var op = '';
      try { op = window.History && History.openingOf ? History.openingOf(r) : ''; } catch (e) { op = ''; }
      if (!op) return;
      if (!map[op]) { map[op] = { op: op, g: 0, w: 0, l: 0, d: 0 }; order.push(op); }
      var e = map[op];
      e.g++;
      var res = resOf(r);
      if (res === 'w') e.w++; else if (res === 'l') e.l++; else e.d++;
    });
    return order.map(function (k) {
      var e = map[k];
      e.lossRate = Math.round((e.l + e.d * 0.5) * 100 / e.g);
      return e;
    });
  }
  function weakestOpenings(n) {
    var list = openingTable().filter(function (e) { return e.g >= 1; });
    list.sort(function (a, b) {
      if (b.lossRate !== a.lossRate) return b.lossRate - a.lossRate;
      if (b.g !== a.g) return b.g - a.g;
      return b.l - a.l;
    });
    return list.slice(0, n || 3);
  }

  /* منحنى الدقة: آخر المباريات اللي اتحللت، الأقدم الأول */
  function accSeries(limit) {
    var list = personal().filter(function (r) { var a = accOf(r); return a && a.me != null; });
    list.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    var out = list.map(function (r) { return { ts: r.ts || 0, acc: accOf(r).me }; });
    return out.slice(Math.max(0, out.length - (limit || 12)));
  }

  /* ---------------- من بيانات التحليل ---------------- */
  function unpackEv(v) {
    if (v == null) return null;
    if (Math.abs(v) >= 8000) return { mate: (v > 0 ? 1 : -1) * (9000 - Math.abs(v)) };
    return { cp: v };
  }
  function winPct(e) {
    if (!e) return 50;
    if (e.mate != null) return e.mate > 0 ? 100 : 0;
    var cp = Math.max(-2000, Math.min(2000, e.cp || 0));
    return 100 / (1 + Math.exp(-0.00368208 * cp));
  }
  function whiteWin(ev, q) {
    if (!ev || q < 0 || q >= ev.length) return null;
    var e = unpackEv(ev[q]);
    return e ? winPct(e) : null;
  }

  /* نقلاتي في مباراة محللة: رقم النقلة، الـSAN، وكسبي في نسبة الفوز */
  function myPlies(rec) {
    var a = rec && rec.analysis;
    if (!a || !a.m || !a.ev) return [];
    var me = (a.sum && a.sum.me) || (rec.playerColor === 'b' ? 'b' : 'w');
    var c = new Chess(), ok = true;
    try { c.load(rec.startFen || START); } catch (e) { try { c.load(START); } catch (e2) { ok = false; } }
    if (!ok) return [];
    var sans = [];
    (rec.moves || []).forEach(function (m) {
      var mv = null;
      try { mv = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) { mv = null; }
      sans.push(mv ? { san: mv.san, color: mv.color } : null);
    });
    var out = [];
    for (var i = 0; i < a.m.length && i < sans.length; i++) {
      var p = sans[i];
      if (!p || p.color !== me) continue;
      var wb = whiteWin(a.ev, i), wa = whiteWin(a.ev, i + 1);
      if (wb == null || wa == null) continue;
      var before = (me === 'w') ? wb : 100 - wb;
      var after = (me === 'w') ? wa : 100 - wa;
      out.push({
        i: i, san: p.san, gain: after - before,
        kind: a.m[i].k || '', fault: a.m[i].f || ''
      });
    }
    return out;
  }

  var FAULT_LABEL = {
    hang: 'قطعة سبتها من غير حماية',
    lose: 'تبادل خسران',
    misscapture: 'فرصة أكل ضايعة'
  };
  var KIND_LABEL = { b: 'غلطة فادحة (??)', m: 'غلطة (?)', i: 'نقلة مستعجلة (?!)', g: 'نقلة عادية', e: 'أحسن نقلة' };

  /* ملخص آخر n يوم */
  function report(days) {
    var from = Date.now() - (days || 7) * DAY;
    var list = personal().filter(function (r) { return (r.ts || 0) >= from; });
    var out = {
      days: days, games: list.length, w: 0, l: 0, d: 0,
      best: null, fault: null, faultN: 0, kind: null, kindN: 0, analyzed: 0, wins: []
    };
    var faults = {}, kinds = {}, best = null;
    list.forEach(function (r) {
      var res = resOf(r);
      if (res === 'w') out.w++; else if (res === 'l') out.l++; else out.d++;
      if (!r.analysis || !r.analysis.m) return;
      out.analyzed++;
      var plies = myPlies(r);
      plies.forEach(function (p) {
        if (p.fault) faults[p.fault] = (faults[p.fault] || 0) + 1;
        if (p.kind === 'b' || p.kind === 'm') kinds[p.kind] = (kinds[p.kind] || 0) + 1;
        if (p.gain > 0.4 && (!best || p.gain > best.gain)) {
          best = { gain: p.gain, san: p.san, opp: String(r.opponentName || '').trim(), ts: r.ts || 0, id: r.id };
        }
      });
    });
    out.best = best;
    var fk = null, fn = 0;
    for (var k in faults) if (faults[k] > fn) { fk = k; fn = faults[k]; }
    if (fk) { out.fault = fk; out.faultN = fn; }
    var kk = null, kn = 0;
    for (var k2 in kinds) if (kinds[k2] > kn) { kk = k2; kn = kinds[k2]; }
    if (kk) { out.kind = kk; out.kindN = kn; }
    out.rate = pct(out.w, out.games);
    return out;
  }

  /* ---------------- البطولة ---------------- */
  function randCode(n) {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < (n || 4); i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }
  function loadTour() {
    var t = S('fsTour', null);
    if (!t || !t.rounds || !t.players || !t.size) return null;
    return t;
  }
  function saveTour(t) { Sset('fsTour', t); }

  function newTour(size, names) {
    var players = [], i;
    for (i = 0; i < size; i++) {
      var nm = String((names && names[i]) || '').replace(/\s+/g, ' ').trim();
      players.push({ name: nm || (i === 0 ? meName() : 'لاعب ' + (i + 1)) });
    }
    var rounds = [], m0 = [];
    for (i = 0; i < size / 2; i++) m0.push({ a: i * 2, b: i * 2 + 1, code: '', link: '', winner: null, auto: false });
    rounds.push(m0);
    var r = 1;
    while (Math.pow(2, r) < size) {
      var arr = [], n = size / Math.pow(2, r + 1);
      for (i = 0; i < n; i++) arr.push({ a: null, b: null, code: '', link: '', winner: null, auto: false });
      rounds.push(arr);
      r++;
    }
    return {
      id: 'T' + Date.now().toString(36), code: randCode(4), size: size,
      created: Date.now(), players: players, rounds: rounds, champion: null
    };
  }

  /* الشجرة بتتحدّث لوحدها: كل كاسب بيطلع للماتش اللي بعده */
  function recompute(t) {
    var r, j, old = [];
    for (r = 1; r < t.rounds.length; r++) {
      for (j = 0; j < t.rounds[r].length; j++) {
        var m = t.rounds[r][j];
        old.push({ m: m, a: m.a, b: m.b });
        m.a = null; m.b = null;
      }
    }
    for (r = 0; r < t.rounds.length - 1; r++) {
      var cur = t.rounds[r], nxt = t.rounds[r + 1];
      for (j = 0; j < cur.length; j++) {
        var w = cur[j].winner;
        if (w == null) continue;
        var slot = Math.floor(j / 2), side = (j % 2 === 0) ? 'a' : 'b';
        if (nxt[slot]) nxt[slot][side] = w;
      }
    }
    for (j = 0; j < old.length; j++) {
      var o = old[j], mm = o.m;
      if (o.a !== mm.a || o.b !== mm.b) { mm.code = ''; mm.link = ''; mm.winner = null; mm.auto = false; }
      if (mm.winner != null && mm.winner !== mm.a && mm.winner !== mm.b) mm.winner = null;
    }
    var last = t.rounds[t.rounds.length - 1][0];
    t.champion = (last && last.winner != null) ? last.winner : null;
    return t;
  }

  function roundTitle(t, r) {
    var left = t.rounds.length - r;
    if (left === 1) return 'النهائي';
    if (left === 2) return 'نص النهائي';
    if (left === 3) return 'ربع النهائي';
    return 'دور ' + (r + 1);
  }

  function setWinner(t, r, j, idx, auto) {
    var m = t.rounds[r][j];
    if (!m) return false;
    if (idx !== m.a && idx !== m.b) return false;
    m.winner = idx;
    m.auto = !!auto;
    recompute(t);
    saveTour(t);
    return true;
  }

  /* مين أنا جوه البطولة */
  function myIdx(t) {
    var me = keyOf(meName());
    for (var i = 0; i < t.players.length; i++) if (keyOf(t.players[i].name) === me) return i;
    return -1;
  }
  function findMatchByCode(t, code) {
    if (!t || !code) return null;
    for (var r = 0; r < t.rounds.length; r++) {
      for (var j = 0; j < t.rounds[r].length; j++) {
        var m = t.rounds[r][j];
        if (m.code && m.code === code && m.winner == null) return { r: r, j: j, m: m };
      }
    }
    return null;
  }
  function linkFor(code) {
    return location.origin + location.pathname + '#/friend/' + code;
  }

  /* ---------------- الشل: التابات ---------------- */
  var TABS = [
    { id: 'tour', label: 'بطولة' },
    { id: 'board', label: 'الترتيب' },
    { id: 'chal', label: 'تحدي بلينك' },
    { id: 'hot', label: 'نفس الجهاز' },
    { id: 'me', label: 'إحصائياتي' },
    { id: 'report', label: 'التقرير' },
    { id: 'cmp', label: 'مقارنة' }
  ];
  var TITLES = {
    tour: ['بطولة الأصحاب', 'شجرة مباريات بكود واحد — كل ماتش بكوده ولينكه، والشجرة بتتقدّم لوحدها لما النتيجة تتسجل.'],
    board: ['ترتيب الأصحاب', 'كل صاحب لعبت معاه، ونتايجكم مع بعض. بيتحدّث لوحده من مبارياتك المحفوظة.'],
    chal: ['تحدي بلينك', 'كود ولينك جاهزين — صاحبك يدوس اللينك ويلعب على طول من غير ما يكتب حاجة.'],
    hot: ['نفس الجهاز', 'اللوحة تتدوّر بعد كل نقلة والأسماء فوق — لعب واحد قصاد واحد على جهاز واحد.'],
    me: ['إحصائياتي', 'نسبة فوزك بالأبيض وبالأسود، أضعف افتتاحياتك، ودقتك مع الوقت.'],
    report: ['التقرير', 'ملخص آخر ٧ و٣٠ يوم: عدد المباريات، النتايج، أحسن نقلة، وأكبر غلطة متكررة.'],
    cmp: ['مقارنة بصاحب', 'اختار صاحب من الترتيب وشوف مبارياتكم المشتركة ونسب الفوز بينكم.']
  };

  function shell(cur) {
    var v = view();
    if (!v) return null;
    var t = TITLES[cur] || TITLES.tour;
    var wrap = el('<div class="page fs-page" dir="rtl">' +
      '<div class="page-head"><h2 class="page-title">' + esc(t[0]) + '</h2>' +
      '<p class="page-sub">' + esc(t[1]) + '</p></div>' +
      '<div class="fs-tabs" role="tablist">' + TABS.map(function (x) {
        return '<button type="button" class="fs-tab' + (x.id === cur ? ' on' : '') + '" data-tab="' + x.id + '">' + esc(x.label) + '</button>';
      }).join('') + '</div>' +
      '<div class="fs-body" id="fsBody"></div>' +
      '</div>');
    v.innerHTML = '';
    v.appendChild(wrap);
    wrap.querySelectorAll('.fs-tab').forEach(function (b) {
      b.addEventListener('click', function () { click(); go('#/friendsuite/' + b.dataset.tab); });
    });
    return wrap;
  }
  function body() { return document.getElementById('fsBody'); }

  function render(tab) {
    var parts = routeName();
    var cur = tab || parts[1] || 'tour';
    var known = false;
    for (var i = 0; i < TABS.length; i++) if (TABS[i].id === cur) known = true;
    if (!known) cur = 'tour';
    var wrap = shell(cur);
    if (!wrap) return;
    var host = body();
    if (cur === 'tour') viewTour(host);
    else if (cur === 'board') viewBoard(host);
    else if (cur === 'chal') viewChal(host);
    else if (cur === 'hot') viewHot(host);
    else if (cur === 'me') viewMe(host);
    else if (cur === 'report') viewReport(host);
    else if (cur === 'cmp') viewCmp(host, parts[2] || '');
  }

  /* ---------------- ١) البطولة ---------------- */
  function setupCard() {
    var size = +(S('fsSize', 4)) || 4;
    var saved = S('fsNames', []);
    if (!Array.isArray(saved)) saved = [];
    var names = [];
    for (var i = 0; i < 8; i++) names.push(String(saved[i] || (i === 0 ? meName() : (i < size ? 'لاعب ' + (i + 1) : ''))));
    var box = el('<div class="fs-card">' +
      '<h3>بطولة جديدة</h3>' +
      '<p class="fs-note">اختار عدد اللاعبين، اكتب الأسماء، وهنعمل الشجرة وكود البطولة.</p>' +
      '<div class="fs-chips" id="fsSize">' + [2, 4, 8].map(function (n) {
        return '<button type="button" class="chip' + (n === size ? ' on' : '') + '" data-n="' + n + '">' + n + ' لاعبين</button>';
      }).join('') + '</div>' +
      '<div class="fs-names" id="fsNames"></div>' +
      '<button class="btn primary" id="fsCreate">اعمل البطولة</button>' +
      '</div>');
    function paintNames() {
      var holder = box.querySelector('#fsNames');
      holder.innerHTML = '';
      for (var k = 0; k < size; k++) {
        var row = el('<label class="fs-namerow"><span>اللاعب ' + (k + 1) + '</span>' +
          '<input type="text" maxlength="18" value="' + esc(names[k] || '') + '" placeholder="اسم اللاعب" data-k="' + k + '"></label>');
        holder.appendChild(row);
      }
      holder.querySelectorAll('input').forEach(function (inp) {
        inp.addEventListener('input', function () { names[+inp.dataset.k] = inp.value; });
      });
    }
    paintNames();
    box.querySelectorAll('#fsSize .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        size = +b.dataset.n;
        Sset('fsSize', size);
        box.querySelectorAll('#fsSize .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        paintNames();
      });
    });
    box.querySelector('#fsCreate').addEventListener('click', function () {
      click();
      var clean = [];
      for (var k = 0; k < size; k++) {
        var nm = String(names[k] || '').replace(/\s+/g, ' ').trim();
        clean.push(nm || (k === 0 ? meName() : 'لاعب ' + (k + 1)));
      }
      var t = newTour(size, clean);
      Sset('fsNames', names);
      recompute(t);
      saveTour(t);
      toast('البطولة اتولدت — ' + size + ' لاعبين');
      App.render();
    });
    return box;
  }

  function matchCard(t, r, j) {
    var m = t.rounds[r][j];
    var pA = (m.a != null) ? t.players[m.a] : null;
    var pB = (m.b != null) ? t.players[m.b] : null;
    var done = m.winner != null;
    function side(p, idx) {
      var win = done && m.winner === idx;
      var cls = 'fs-side' + (win ? ' win' : (done ? ' out' : ''));
      var nm = p ? esc(p.name) : '<span class="fs-wait">مستني</span>';
      var mark = win ? '<span class="fs-tick">✓</span>' : '';
      var pick = '';
      if (!done && p && pA && pB) {
        pick = '<button type="button" class="fs-pick" data-win="' + idx + '" title="سجّل إنه كسب">كسب</button>';
      }
      return '<div class="' + cls + '"><span class="fs-name">' + nm + '</span>' + mark + pick + '</div>';
    }
    var foot = '';
    if (done) {
      foot = '<div class="fs-foot"><span class="fs-mini">' + (m.auto ? 'اتسجلت من الماتش' : 'اتسجلت بإيدك') + '</span>' +
        '<button type="button" class="fs-mini-btn" data-clear="1">غيّر</button></div>';
    } else if (pA && pB) {
      foot = '<div class="fs-foot">' +
        '<button type="button" class="fs-mini-btn primary" data-host="1">' + (m.code ? 'كود تاني' : 'اعمل كود') + '</button>' +
        (m.code ? '<span class="fs-code">' + esc(m.code) + '</span>' +
          '<button type="button" class="fs-mini-btn" data-copy="1">انسخ اللينك</button>' : '') +
        '</div>';
    } else {
      foot = '<div class="fs-foot"><span class="fs-mini">مستني نتيجة الدور اللي قبله</span></div>';
    }
    var card = el('<div class="fs-match' + (done ? ' done' : '') + '" data-r="' + r + '" data-j="' + j + '">' +
      side(pA, m.a) + side(pB, m.b) + foot + '</div>');

    card.querySelectorAll('[data-win]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var idx = +b.dataset.win;
        setWinner(t, r, j, idx, false);
        addManualToBoard(t, m, idx, r, j);
        App.render();
      });
    });
    var clr = card.querySelector('[data-clear]');
    if (clr) clr.addEventListener('click', function () {
      click();
      m.winner = null; m.auto = false;
      dropExtra(t, r, j);
      recompute(t); saveTour(t); App.render();
    });
    var hb = card.querySelector('[data-host]');
    if (hb) hb.addEventListener('click', function () { click(); hostMatch(t, r, j, card); });
    var cb = card.querySelector('[data-copy]');
    if (cb) cb.addEventListener('click', function () {
      click();
      var link = m.link || linkFor(m.code);
      copyText(inviteText(link), 'رسالة اللينك اتنسخت');
    });
    return card;
  }

  /* نتيجة مسجلة بإيدي بتدخل الترتيب لو الماتش مالعبهوش من هنا.
     سطر واحد لكل ماتش: لو غيّرت الكاسب بيتستبدل مش بيتكرر. */
  function matchExtraId(t, r, j) { return 'm' + (t.id || 'x') + '-' + r + '-' + j; }
  function dropExtra(t, r, j) {
    var id = matchExtraId(t, r, j);
    var list = extras().filter(function (x) { return x.id !== id; });
    Sset('fsExtra', list);
  }
  function addManualToBoard(t, m, idx, r, j) {
    if (m.code) { dropExtra(t, r, j); return; }
    var a = t.players[m.a], b = t.players[m.b], w = t.players[idx];
    if (!a || !b || !w) return;
    var id = matchExtraId(t, r, j);
    var list = extras().filter(function (x) { return x.id !== id; });
    list.unshift({ id: id, a: a.name, b: b.name, winner: w.name, ts: Date.now(), tour: t.code });
    Sset('fsExtra', list);
  }

  function hostMatch(t, r, j, card) {
    if (!window.Play || !Play.startOnline) { toast('الأونلاين مش متاح دلوقتي'); return; }
    var old = card.querySelector('.fs-hostbox');
    if (old) old.parentNode.removeChild(old);
    var box = el('<div class="fs-hostbox">' +
      '<div class="code-box" id="codeBox">····</div>' +
      '<div class="fwait" id="waitBox">بيجهّز الكود…</div>' +
      '<button class="btn ghost" id="btnCopy" hidden>انسخ اللينك</button></div>');
    card.appendChild(box);
    var min = +S('friendClock', 10), inc = +S('friendInc', 0);
    var clock = min ? { base: min * 60, inc: inc || 0 } : null;
    try { Play.startOnline('host', box, null, clock); } catch (e) { toast('مش قادر أفتح ماتش أونلاين'); return; }
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      var o = window.Play && Play.online;
      var code = o && o.code ? String(o.code) : '';
      if (code.length === 6) {
        clearInterval(timer);
        var m = t.rounds[r][j];
        m.code = code;
        m.link = linkFor(code);
        saveTour(t);
        var wait = box.querySelector('#waitBox');
        if (wait) wait.textContent = 'ابعت اللينك لصاحبك — أول ما يدخل الماتش يبدأ.';
        var cp = box.querySelector('#btnCopy');
        if (cp) {
          cp.hidden = false;
          cp.onclick = function () { copyText(inviteText(m.link), 'الرسالة اتنسخت'); };
        }
        App.render();
      } else if (tries > 30) {
        clearInterval(timer);
        var w2 = box.querySelector('#waitBox');
        if (w2) w2.textContent = 'مفيش كود — اتأكد من الاتصال وجرب تاني.';
      }
    }, 400);
  }

  function inviteText(link) {
    return 'تعالى نلعب شطرنج ♞\nدوس اللينك وهتدخل الماتش على طول:\n' + link;
  }

  function viewTour(host) {
    var t = loadTour();
    if (!t) { host.appendChild(setupCard()); return; }
    recompute(t); saveTour(t);
    var head = el('<div class="fs-card fs-tourhead">' +
      '<div class="fs-tourcode"><span class="fs-lbl">كود البطولة</span><b>' + esc(t.code) + '</b></div>' +
      '<div class="fs-tourmeta"><span>' + t.size + ' لاعبين</span><span>·</span><span>' + dayText(t.created) + '</span></div>' +
      '<div class="fs-row">' +
      '<button class="btn primary" id="fsInvite">انسخ كود البطولة</button>' +
      '<button class="btn ghost" id="fsNewTour">بطولة جديدة</button>' +
      '</div>' +
      '<p class="fs-note">البطولة محفوظة على جهازك. ابعت لكل صاحب لينك ماتشه، ولما الماتش يخلص من هنا النتيجة بتتسجل لوحدها — أو سجّلها بإيدك.</p>' +
      '</div>');
    host.appendChild(head);
    head.querySelector('#fsInvite').addEventListener('click', function () {
      click();
      copyText('بطولة أصحابي — كود ' + t.code + ' (' + t.size + ' لاعبين). هبعتلك لينك ماتشك.', 'كود البطولة اتنسخ');
    });
    head.querySelector('#fsNewTour').addEventListener('click', function () {
      click();
      App.modal({
        title: 'بطولة جديدة',
        html: '<p>تبدأ بطولة جديدة؟ الشجرة الحالية هتتمسح.</p>',
        actions: [
          { label: 'لا', kind: 'ghost' },
          { label: 'ابدأ', kind: 'danger', onClick: function () { Sset('fsTour', null); App.render(); } }
        ]
      });
    });

    var bracket = el('<div class="fs-bracket"></div>');
    t.rounds.forEach(function (round, r) {
      var sec = el('<section class="fs-round">' +
        '<div class="fs-round-head"><span>' + esc(roundTitle(t, r)) + '</span>' +
        '<span class="fs-round-n">' + round.length + ' ماتش</span></div>' +
        '<div class="fs-matches"></div></section>');
      var box = sec.querySelector('.fs-matches');
      round.forEach(function (m, j) { box.appendChild(matchCard(t, r, j)); });
      bracket.appendChild(sec);
    });
    if (t.champion != null) {
      bracket.appendChild(el('<div class="fs-champ"><span class="fs-cup">🏆</span>' +
        '<span class="fs-champ-name">' + esc(t.players[t.champion].name) + '</span>' +
        '<span class="fs-champ-sub">بطل البطولة</span></div>'));
    }
    host.appendChild(bracket);
  }

  /* ---------------- ٢) ليدربورد الأصحاب ---------------- */
  function boardText(list) {
    var lines = ['ترتيب أصحابي في شطرنج — ' + dayText(Date.now())];
    if (!list.length) lines.push('لسه مفيش مباريات مع أصحاب.');
    list.forEach(function (e, i) {
      lines.push((i + 1) + ') ' + e.name + ' — ' + e.games + ' ماتش · ' +
        e.w + '-' + e.d + '-' + e.l + ' · ' + e.rate + '%');
    });
    return lines.join('\n');
  }

  function boardCard(list) {
    var W = 1080, H = 240 + Math.max(1, Math.min(list.length, 8)) * 118 + 150;
    var cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    if (!ctx) return '';
    var cs = getComputedStyle(document.documentElement);
    function v(n, f) { var x = (cs.getPropertyValue(n) || '').trim(); return x || f; }
    var bg = v('--bg', '#0b0f14'), panel = v('--panel-2', '#18222e'), text = v('--text', '#e8eef5');
    var muted = v('--muted', '#90a0b0'), accent = v('--accent', '#34d399'), line = v('--line-2', 'rgba(255,255,255,.14)');
    var font = 'system-ui, -apple-system, "Segoe UI", Tahoma, "Noto Sans Arabic", Arial, sans-serif';
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, panel); g.addColorStop(1, bg);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.direction = 'rtl';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillStyle = accent;
    ctx.font = '800 60px ' + font;
    ctx.fillText('ترتيب أصحابي', W - 64, 96);
    ctx.fillStyle = muted;
    ctx.font = '500 30px ' + font;
    ctx.fillText('شطرنج · ' + dayText(Date.now()), W - 64, 156);
    ctx.strokeStyle = line; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(64, 200); ctx.lineTo(W - 64, 200); ctx.stroke();
    var rows = list.slice(0, 8);
    if (!rows.length) {
      ctx.fillStyle = muted; ctx.font = '500 34px ' + font;
      ctx.fillText('لسه مفيش مباريات مع أصحاب', W - 64, 280);
    }
    rows.forEach(function (e, i) {
      var y = 252 + i * 118;
      ctx.textAlign = 'right';
      ctx.fillStyle = i === 0 ? accent : text;
      ctx.font = '700 40px ' + font;
      ctx.fillText((i + 1) + '. ' + e.name.slice(0, 22), W - 64, y + 26);
      ctx.fillStyle = muted;
      ctx.font = '500 28px ' + font;
      ctx.fillText(e.games + ' ماتش · ' + e.w + '-' + e.d + '-' + e.l, W - 64, y + 72);
      ctx.textAlign = 'left';
      ctx.fillStyle = i === 0 ? accent : text;
      ctx.font = '800 40px ' + font;
      ctx.fillText(e.rate + '%', 64, y + 40);
      ctx.strokeStyle = line;
      ctx.beginPath(); ctx.moveTo(64, y + 100); ctx.lineTo(W - 64, y + 100); ctx.stroke();
    });
    ctx.textAlign = 'center';
    ctx.fillStyle = muted;
    ctx.font = '500 26px ' + font;
    ctx.fillText('shab7maser-chess', W / 2, H - 56);
    try { return cv.toDataURL('image/png'); } catch (e) { return ''; }
  }

  function viewBoard(host) {
    var list = friendTable();
    var card = el('<div class="fs-card">' +
      '<div class="fs-cardhead"><h3>الترتيب</h3>' +
      '<span class="fs-pill">' + list.length + ' صاحب</span></div>' +
      (list.length
        ? '<div class="fs-lb">' + list.map(function (e, i) {
          return '<button type="button" class="fs-lbrow" data-name="' + esc(e.name) + '">' +
            '<span class="fs-rank' + (i === 0 ? ' top' : '') + '">' + (i + 1) + '</span>' +
            '<span class="fs-lbmid"><span class="fs-lbname">' + esc(e.name) + '</span>' +
            '<span class="fs-lbsub">' + e.games + ' ماتش · ' + score(e.w, e.d, e.l) +
            (e.last ? ' · آخر ماتش ' + dayText(e.last) : '') + '</span></span>' +
            '<span class="fs-lbrate">' + e.rate + '%</span>' +
            '</button>';
        }).join('') + '</div>'
        : '<div class="fs-empty">لسه مفيش مباريات مع أصحاب.<br><small>أي ماتش أونلاين بتلعبه بيتحسب هنا لوحده، وكذلك نتايج البطولات اللي بتسجلها.</small></div>') +
      (list.length ? '<div class="fs-row"><button class="btn" id="fsCopyBoard">انسخ الترتيب نص</button>' +
        '<button class="btn" id="fsImgBoard">صورة الترتيب</button></div>' : '') +
      '<p class="fs-note">الترتيب من مبارياتك المحفوظة على الجهاز — بيتحدّث لوحده بعد كل ماتش. ' +
      'الأرقام بالترتيب: فوز-تعادل-خسارة.</p>' +
      '</div>');
    host.appendChild(card);
    card.querySelectorAll('.fs-lbrow').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        go('#/friendsuite/cmp/' + encodeURIComponent(b.dataset.name));
      });
    });
    var cp = card.querySelector('#fsCopyBoard');
    if (cp) cp.addEventListener('click', function () { click(); copyText(boardText(list), 'الترتيب اتنسخ'); });
    var im = card.querySelector('#fsImgBoard');
    if (im) im.addEventListener('click', function () {
      click();
      var url = boardCard(list);
      if (!url) { toast('مش قادر أعمل الصورة'); return; }
      App.modal({
        title: 'صورة الترتيب',
        html: '<div class="fs-imgwrap"><img alt="" src="' + url + '"></div>' +
          '<div class="fs-row"><a class="btn primary" download="shab7maser-friends.png" href="' + url + '">نزّل الصورة</a></div>',
        actions: [{ label: 'قفل', kind: 'ghost' }]
      });
    });
  }

  /* ---------------- ٣) تحدي بلينك ---------------- */
  function viewChal(host) {
    var card = el('<div class="fs-card">' +
      '<h3>اعمل لينك جاهز</h3>' +
      '<p class="fs-note">الكود جوّه اللينك نفسه — صاحبك يدوس عليه ويلعب على طول، مفيش كتابة كود.</p>' +
      '<div class="fs-row"><button class="btn primary" id="fsMakeLink">اعمل كود ولينك</button></div>' +
      '<div id="fsChalOut"></div>' +
      '<div class="fs-hint">الكود بيفتح على نفس سيرفر الاتصال اللي بيستخدمه «العب مع صاحبك» — لازم نت عند الطرفين.</div>' +
      '</div>');
    host.appendChild(card);
    card.querySelector('#fsMakeLink').addEventListener('click', function () {
      click();
      var out = card.querySelector('#fsChalOut');
      out.innerHTML = '';
      var box = el('<div class="fs-hostbox">' +
        '<div class="code-box" id="codeBox">····</div>' +
        '<div class="fwait" id="waitBox">بيجهّز الكود…</div>' +
        '<button class="btn ghost" id="btnCopy" hidden>انسخ اللينك</button>' +
        '<div class="fs-linkbox" id="fsLinkBox" hidden></div></div>');
      out.appendChild(box);
      if (!window.Play || !Play.startOnline) { toast('الأونلاين مش متاح'); return; }
      var min = +S('friendClock', 10), inc = +S('friendInc', 0);
      try { Play.startOnline('host', box, null, min ? { base: min * 60, inc: inc || 0 } : null); }
      catch (e) { toast('مش قادر أفتح ماتش'); return; }
      var tries = 0;
      var timer = setInterval(function () {
        tries++;
        var o = window.Play && Play.online;
        var code = o && o.code ? String(o.code) : '';
        if (code.length === 6) {
          clearInterval(timer);
          var link = linkFor(code);
          var lb = box.querySelector('#fsLinkBox');
          if (lb) { lb.hidden = false; lb.textContent = link; }
          var wait = box.querySelector('#waitBox');
          if (wait) wait.textContent = 'مستني صاحبك يدخل…';
          var cp = box.querySelector('#btnCopy');
          if (cp) { cp.hidden = false; cp.onclick = function () { copyText(inviteText(link), 'الرسالة اتنسخت'); }; }
          var extra = el('<div class="fs-row"><button class="btn" id="fsCopyLink">انسخ اللينك</button>' +
            '<button class="btn ghost" id="fsCopyMsg">انسخ الرسالة</button></div>');
          box.appendChild(extra);
          extra.querySelector('#fsCopyLink').addEventListener('click', function () { click(); copyText(link, 'اللينك اتنسخ'); });
          extra.querySelector('#fsCopyMsg').addEventListener('click', function () { click(); copyText(inviteText(link), 'الرسالة اتنسخت'); });
        } else if (tries > 30) {
          clearInterval(timer);
          var w2 = box.querySelector('#waitBox');
          if (w2) w2.textContent = 'مفيش كود — اتأكد من الاتصال وجرب تاني.';
        }
      }, 400);
    });

    var join = el('<div class="fs-card">' +
      '<h3>عندك لينك أو كود؟</h3>' +
      '<p class="fs-note">الصق اللينك (أو الكود) وهنفتح الماتش على طول.</p>' +
      '<input class="code-input fs-joininput" id="fsJoinIn" maxlength="90" placeholder="الصق اللينك هنا" autocomplete="off" spellcheck="false">' +
      '<div class="fs-row"><button class="btn primary" id="fsJoinGo">افتح الماتش</button></div>' +
      '</div>');
    host.appendChild(join);
    join.querySelector('#fsJoinGo').addEventListener('click', function () {
      click();
      var raw = String(join.querySelector('#fsJoinIn').value || '').trim().toUpperCase();
      var m = raw.match(/FRIEND\/([A-Z0-9]{6})/) ||
        raw.match(/\b([A-Z0-9]{6})\b/);
      if (!m && /^[A-Z0-9]{6}$/.test(raw)) m = [raw, raw];
      if (!m) { toast('مفيش كود ٦ حروف في اللينك'); return; }
      go('#/friend/' + m[1]);
    });
  }

  /* ---------------- ٤) هوت سيت على نفس الجهاز ---------------- */
  function hsNames() {
    return {
      w: String(S('hsWhite', '') || '').trim() || meName(),
      b: String(S('hsBlack', '') || '').trim() || PHRASE('صاحبك')
    };
  }
  function viewHot(host) {
    var names = hsNames();
    var rot = S('hsRotate', true) !== false;
    var min = +S('hsMin', 10);
    var card = el('<div class="fs-card">' +
      '<h3>هوت سيت</h3>' +
      '<p class="fs-note">الاثنين على نفس الجهاز. لو التدوير شغال، اللوحة بتلف ١٨٠ درجة بعد كل نقلة عشان اللي عليه الدور يلعب من تحت.</p>' +
      '<label class="fs-switch"><input type="checkbox" id="fsRot"' + (rot ? ' checked' : '') + '>' +
      '<span>اللوحة تتدوّر ١٨٠ بعد كل نقلة</span></label>' +
      '<div class="fs-names">' +
      '<label class="fs-namerow"><span>الأبيض</span><input type="text" id="fsWhite" maxlength="18" value="' + esc(names.w) + '"></label>' +
      '<label class="fs-namerow"><span>الأسود</span><input type="text" id="fsBlack" maxlength="18" value="' + esc(names.b) + '"></label>' +
      '</div>' +
      '<div class="fs-chips" id="fsHotTime">' + [0, 5, 10, 15].map(function (n) {
        return '<button type="button" class="chip' + (n === min ? ' on' : '') + '" data-min="' + n + '">' +
          (n ? n + ' دقيقة' : 'من غير وقت') + '</button>';
      }).join('') + '</div>' +
      '<button class="btn primary" id="fsStartHot">ابدأ الماتش</button>' +
      '<p class="fs-note">الماتش بيتحفظ في السجل كـ«نفس الجهاز» — مش بيدخل في إحصائياتك الشخصية لأن مفيش لاعب واحد.</p>' +
      '</div>');
    host.appendChild(card);
    var rotIn = card.querySelector('#fsRot');
    rotIn.addEventListener('change', function () { Sset('hsRotate', rotIn.checked); });
    card.querySelector('#fsWhite').addEventListener('input', function () { Sset('hsWhite', this.value); });
    card.querySelector('#fsBlack').addEventListener('input', function () { Sset('hsBlack', this.value); });
    card.querySelectorAll('#fsHotTime .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        min = +b.dataset.min;
        Sset('hsMin', min);
        card.querySelectorAll('#fsHotTime .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
    card.querySelector('#fsStartHot').addEventListener('click', function () {
      click();
      if (!window.Play) { toast('اللعب مش متاح'); return; }
      Sset('hsWhite', String(card.querySelector('#fsWhite').value || '').trim());
      Sset('hsBlack', String(card.querySelector('#fsBlack').value || '').trim());
      Play.pending = {
        mode: 'local', level: 3, playerColor: 'w',
        clock: min ? { base: min * 60, inc: 0 } : null,
        takebacks: 99, hotseat: true
      };
      go('#/game/local');
    });
  }

  /* ---------------- ٥) إحصائياتي ---------------- */
  function spark(series, w, h) {
    if (!series.length) return '';
    var vals = series.map(function (p) { return p.acc; });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var flat = (hi === lo);
    if (flat) { hi = lo + 1; }
    var pad = 6;
    var pts = series.map(function (p, i) {
      var x = series.length === 1 ? (w / 2) : pad + i * (w - pad * 2) / (series.length - 1);
      var y = flat ? (h / 2) : h - pad - ((p.acc - lo) / (hi - lo)) * (h - pad * 2);
      return (Math.round(x * 10) / 10) + ',' + (Math.round(y * 10) / 10);
    }).join(' ');
    var last = series[series.length - 1].acc;
    return '<svg class="fs-spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" role="img" ' +
      'aria-label="تطور الدقة آخر ' + series.length + ' مباريات، آخر قيمة ' + last + '">' +
      '<polyline points="' + pts + '" fill="none" stroke="currentColor" stroke-width="2.4" ' +
      'stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function bar(label, got, total, rate) {
    return '<div class="fs-barrow"><span class="fs-barlab">' + esc(label) + '</span>' +
      '<span class="fs-bar"><i style="width:' + Math.max(0, Math.min(100, rate)) + '%"></i></span>' +
      '<span class="fs-barval">' + got + '/' + total + ' · ' + rate + '%</span></div>';
  }

  function viewMe(host) {
    var s = myStats();
    var weak = weakestOpenings(3);
    var series = accSeries(12);
    var card = el('<div class="fs-card">' +
      '<div class="fs-cardhead"><h3>نسبة الفوز</h3><span class="fs-pill">' + s.games + ' ماتش</span></div>' +
      (s.games ? '' : '<div class="fs-empty">لسه مفيش مباريات محفوظة.</div>') +
      '<div class="fs-tiles t3">' +
      '<div class="fs-tile"><b>' + s.rate + '%</b><span>فوز</span></div>' +
      '<div class="fs-tile"><b>' + s.w + '-' + s.d + '-' + s.l + '</b><span>فوز-تعادل-خسارة</span></div>' +
      '<div class="fs-tile"><b>' + (s.acc == null ? '—' : s.acc + '%') + '</b><span>متوسط الدقة</span></div>' +
      '</div>' +
      bar('بالأبيض', s.white.w, s.white.g, s.white.rate) +
      bar('بالأسود', s.black.w, s.black.g, s.black.rate) +
      '<p class="fs-note">الماتشات اللي على نفس الجهاز مش داخلة هنا — مفيش لاعب واحد تنسب له النتيجة.</p>' +
      '</div>');
    host.appendChild(card);

    var acc = el('<div class="fs-card">' +
      '<div class="fs-cardhead"><h3>الدقة مع الوقت</h3>' +
      '<span class="fs-pill">' + (s.accN ? s.accN + ' مباراة محللة' : 'لسه') + '</span></div>' +
      (series.length
        ? '<div class="fs-sparkwrap">' + spark(series, 320, 90) + '</div>' +
          '<div class="fs-sparkmeta"><span>' + dayText(series[0].ts) + '</span>' +
          '<span>' + dayText(series[series.length - 1].ts) + '</span></div>' +
          '<p class="fs-note">كل نقطة = مباراة اتحللت. افتح أي مباراة من السجل واعمل «تحليل» عشان تظهر هنا.</p>'
        : '<div class="fs-empty">لسه مفيش مباريات محللة.<br><small>افتح مباراة من السجل → تحليل، والدقة بتتحفظ معاها.</small></div>') +
      '</div>');
    host.appendChild(acc);

    var ops = el('<div class="fs-card">' +
      '<div class="fs-cardhead"><h3>أضعف افتتاحياتك</h3><span class="fs-pill">أول ٤ نقلات</span></div>' +
      (weak.length
        ? '<div class="fs-oplist">' + weak.map(function (e, i) {
          return '<div class="fs-oprow"><span class="fs-rank">' + (i + 1) + '</span>' +
            '<span class="fs-opmid"><span class="fs-opname" dir="ltr">' + esc(e.op) + '</span>' +
            '<span class="fs-lbsub">' + e.g + ' ماتش · ' + e.w + '-' + e.d + '-' + e.l + '</span></span>' +
            '<span class="fs-oprate">' + e.lossRate + '%<small>مش فايز</small></span></div>';
        }).join('') + '</div>' +
          '<p class="fs-note">النسبة = (خسارة + نص تعادل) ÷ عدد المباريات. الافتتاحية اللي بترتّبها الأول هي الأضعف.</p>'
        : '<div class="fs-empty">لسه مفيش افتتاحيات مسجلة.</div>') +
      '</div>');
    host.appendChild(ops);
  }

  /* ---------------- ٦) التقرير الأسبوعي/الشهري ---------------- */
  function reportBlock(r, title) {
    var best = r.best;
    var fault = r.fault ? (FAULT_LABEL[r.fault] || r.fault) : '';
    return '<div class="fs-rep">' +
      '<div class="fs-cardhead"><h3>' + esc(title) + '</h3>' +
      '<span class="fs-pill">' + r.games + ' ماتش</span></div>' +
      '<div class="fs-tiles t4">' +
      '<div class="fs-tile"><b>' + r.w + '</b><span>فوز</span></div>' +
      '<div class="fs-tile"><b>' + r.d + '</b><span>تعادل</span></div>' +
      '<div class="fs-tile"><b>' + r.l + '</b><span>خسارة</span></div>' +
      '<div class="fs-tile"><b>' + r.rate + '%</b><span>نسبة الفوز</span></div>' +
      '</div>' +
      '<div class="fs-repline"><span class="fs-lbl">أحسن نقلة</span>' +
      (best
        ? '<b dir="ltr">' + esc(best.san) + '</b><small>' + (best.opp ? 'ضد ' + esc(best.opp) + ' · ' : '') + dayText(best.ts) + '</small>'
        : '<span class="fs-dim">محتاج مباراة محللة في الفترة دي</span>') +
      '</div>' +
      '<div class="fs-repline"><span class="fs-lbl">أكبر غلطة متكررة</span>' +
      (fault
        ? '<b>' + esc(fault) + '</b><small>×' + r.faultN + ' في ' + r.analyzed + ' مباراة محللة</small>'
        : (r.kind
          ? '<b>' + esc(KIND_LABEL[r.kind] || r.kind) + '</b><small>×' + r.kindN + '</small>'
          : '<span class="fs-dim">محتاج مباراة محللة في الفترة دي</span>')) +
      '</div>' +
      (r.games && !r.analyzed
        ? '<p class="fs-note">في مباريات في الفترة دي لسه ما اتحللتش — حلّلها و«أحسن نقلة» و«الغلطة المتكررة» هيظهروا.</p>'
        : '') +
      '</div>';
  }

  function viewReport(host) {
    host.appendChild(el(reportBlock(report(7), 'آخر ٧ أيام')));
    host.appendChild(el(reportBlock(report(30), 'آخر ٣٠ يوم')));
    var tip = el('<div class="fs-card fs-tipcard">' +
      '<h3>التقرير بيقرا منين؟</h3>' +
      '<p class="fs-note">عدد المباريات والنتايج من سجلك. «أحسن نقلة» و«أكبر غلطة متكررة» من تحليل المباريات ' +
      '(تقييم كل نقلة محفوظ مع المباراة). الماتشات اللي على نفس الجهاز مش داخلة.</p>' +
      '<div class="fs-row"><button class="btn ghost" id="fsGoStats">صفحة الإحصائيات</button></div>' +
      '</div>');
    host.appendChild(tip);
    tip.querySelector('#fsGoStats').addEventListener('click', function () { click(); go('#/stats'); });
  }

  /* ---------------- ٧) مقارنة بصاحب ---------------- */
  function sharedWith(name) {
    var k = keyOf(name), me = keyOf(meName());
    var out = [];
    hist().forEach(function (r) {
      if (r.mode !== 'online') return;
      if (keyOf(String(r.opponentName || '').replace(/\s+/g, ' ').trim()) !== k) return;
      if (me === k) return;
      out.push(r);
    });
    return out;
  }

  function viewCmp(host, want) {
    var list = friendTable();
    if (!list.length) {
      host.appendChild(el('<div class="fs-card"><div class="fs-empty">لسه مفيش أصحاب في الترتيب.<br>' +
        '<small>العب ماتش أونلاين مع صاحبك الأول، وبعدها هنا هتقدر تقارن.</small></div></div>'));
      return;
    }
    var cur = want || list[0].name;
    var found = false;
    for (var i = 0; i < list.length; i++) if (keyOf(list[i].name) === keyOf(cur)) { cur = list[i].name; found = true; }
    if (!found) cur = list[0].name;

    var pick = el('<div class="fs-card"><div class="fs-cardhead"><h3>اختار صاحب</h3></div>' +
      '<div class="fs-chips fs-chips-wrap">' + list.slice(0, 12).map(function (e) {
        return '<button type="button" class="chip' + (keyOf(e.name) === keyOf(cur) ? ' on' : '') + '" data-name="' + esc(e.name) + '">' +
          esc(e.name) + '</button>';
      }).join('') + '</div></div>');
    host.appendChild(pick);
    pick.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () { click(); go('#/friendsuite/cmp/' + encodeURIComponent(b.dataset.name)); });
    });

    var e = friendByName(cur) || { name: cur, games: 0, w: 0, l: 0, d: 0, rate: 0, acc: null, oppAcc: null };
    var shared = sharedWith(cur);
    var s = myStats();
    var box = el('<div class="fs-card">' +
      '<div class="fs-cardhead"><h3>' + esc(meName()) + ' × ' + esc(e.name) + '</h3>' +
      '<span class="fs-pill">' + e.games + ' ماتش</span></div>' +
      '<div class="fs-vs">' +
      '<div class="fs-vsside"><b>' + esc(meName()) + '</b><span>' + e.w + ' فوز</span></div>' +
      '<div class="fs-vsmid"><b>' + score(e.w, e.d, e.l) + '</b><span>فوز-تعادل-خسارة</span></div>' +
      '<div class="fs-vsside"><b>' + esc(e.name) + '</b><span>' + e.l + ' فوز</span></div>' +
      '</div>' +
      '<div class="fs-compare">' +
      '<div class="fs-cmprow"><span>نسبة فوزك ضده</span><b>' + e.rate + '%</b></div>' +
      '<div class="fs-cmprow"><span>نسبة فوزك بشكل عام</span><b>' + s.rate + '%</b></div>' +
      '<div class="fs-cmprow"><span>متوسط دقتك في ماتشاتكم</span><b>' + (e.acc == null ? '—' : e.acc + '%') + '</b></div>' +
      '<div class="fs-cmprow"><span>متوسط دقته في ماتشاتكم</span><b>' + (e.oppAcc == null ? '—' : e.oppAcc + '%') + '</b></div>' +
      '<div class="fs-cmprow"><span>مباريات مشتركة محللة</span><b>' + (e.accN || 0) + '</b></div>' +
      '</div>' +
      (shared.length
        ? '<div class="fs-lastrow">' + shared.slice(0, 8).map(function (r) {
          var res = resOf(r);
          return '<span class="fs-dot ' + res + '" title="' + (res === 'w' ? 'فوز' : res === 'l' ? 'خسارة' : 'تعادل') + '"></span>';
        }).join('') + '<small>آخر ' + Math.min(8, shared.length) + ' نتيجة</small></div>'
        : '') +
      '<p class="fs-note">الدقة بتظهر لما مباراة من ماتشاتكم تكون متحللة. النتايج من السجل على الجهاز.</p>' +
      '<div class="fs-row"><button class="btn primary" id="fsCmpChal">تحداه بلينك</button>' +
      '<button class="btn ghost" id="fsCmpBoard">كل الترتيب</button></div>' +
      '</div>');
    host.appendChild(box);
    box.querySelector('#fsCmpChal').addEventListener('click', function () { click(); go('#/friendsuite/chal'); });
    box.querySelector('#fsCmpBoard').addEventListener('click', function () { click(); go('#/friendsuite/board'); });
  }

  /* كارت التقرير اللي بيتحط في صفحة الإحصائيات */
  function statsCard() {
    var r = report(7);
    var box = el('<div class="set-group fs-statscard">' +
      '<div class="set-row col">' +
      '<div class="fs-cardhead"><h3 class="set-lab">آخر ٧ أيام</h3>' +
      '<span class="fs-pill">' + r.games + ' ماتش</span></div>' +
      '<div class="fs-tiles t4">' +
      '<div class="fs-tile"><b>' + r.w + '</b><span>فوز</span></div>' +
      '<div class="fs-tile"><b>' + r.d + '</b><span>تعادل</span></div>' +
      '<div class="fs-tile"><b>' + r.l + '</b><span>خسارة</span></div>' +
      '<div class="fs-tile"><b>' + r.rate + '%</b><span>نسبة الفوز</span></div>' +
      '</div>' +
      '<div class="fs-repline"><span class="fs-lbl">أحسن نقلة</span>' +
      (r.best ? '<b dir="ltr">' + esc(r.best.san) + '</b>' : '<span class="fs-dim">محتاج تحليل</span>') + '</div>' +
      '<div class="fs-repline"><span class="fs-lbl">أكبر غلطة متكررة</span>' +
      (r.fault ? '<b>' + esc(FAULT_LABEL[r.fault] || r.fault) + '</b><small>×' + r.faultN + '</small>'
        : '<span class="fs-dim">محتاج تحليل</span>') + '</div>' +
      '<div class="fs-row"><button class="btn" id="fsOpenSuite">أصحابي وإحصائياتي</button>' +
      '<button class="btn ghost" id="fsOpenRep">التقرير الكامل</button></div>' +
      '</div></div>');
    return box;
  }

  /* ---------------- الهوت سيت: تدوير اللوحة والأسماء ---------------- */
  function paintBar(bar, name, color) {
    if (!bar) return;
    var pn = bar.querySelector('.pname');
    if (pn) pn.textContent = name;
    var dot = bar.querySelector('.pdot');
    if (dot) { dot.classList.remove('w', 'b'); dot.classList.add(color === 'b' ? 'b' : 'w'); }
    var badge = bar.querySelector('.pbadge');
    if (badge) { badge.textContent = ''; badge.style.display = 'none'; }
  }
  function hotseatAfter(g, wrap, cfg) {
    if (!cfg || cfg.mode !== 'local' || !cfg.hotseat || !g || !g.chess) return;
    var names = hsNames();
    var turn = g.chess.turn();
    if (!g.over && g.board && S('hsRotate', true) !== false && g.board.orientation !== turn) {
      g.board.setOrientation(turn);
    }
    var other = turn === 'w' ? 'b' : 'w';
    var bottomSide = (g.board && g.board.orientation) ? g.board.orientation : turn;
    var topSide = bottomSide === 'w' ? 'b' : 'w';
    var bot = wrap.querySelector('#barBottom .pbar');
    var top = wrap.querySelector('#barTop .pbar');
    paintBar(bot, names[bottomSide], bottomSide);
    paintBar(top, names[topSide], topSide);
    if (bot) bot.classList.toggle('active', !g.over);
    if (top) top.classList.remove('active');
    var status = wrap.querySelector('#sideStatus');
    if (status && !g.over) {
      status.textContent = 'دور ' + names[turn] + (g.chess.inCheck() ? ' · كش' : '');
    }
  }

  /* ---------------- النتيجة: البطولة بتتقدّم لوحدها ---------------- */
  function afterResult(res, code) {
    var t = loadTour();
    if (!t || !code) return;
    var hit = findMatchByCode(t, code);
    if (!hit) return;
    var me = myIdx(t);
    var m = hit.m;
    if (me !== m.a && me !== m.b) {
      toast('الماتش ده في البطولة — سجّل مين كسب من صفحة البطولة');
      return;
    }
    var other = (me === m.a) ? m.b : m.a;
    var out = res && res.outcome;
    if (out === 'win') {
      setWinner(t, hit.r, hit.j, me, true);
      toast('البطولة اتقدّمت — ' + t.players[me].name + ' كسب');
    } else if (out === 'loss') {
      setWinner(t, hit.r, hit.j, other, true);
      toast('البطولة اتقدّمت — ' + t.players[other].name + ' كسب');
    } else {
      toast('تعادل — البطولة محتاجة نتيجة حاسمة، سجّلها من صفحة البطولة');
    }
  }

  /* ---------------- كارت الدخول في صفحة «العب مع صاحبك» ---------------- */
  function injectEntry() {
    var grid = document.querySelector('#view .friend-grid');
    if (!grid || grid.querySelector('.fs-entry')) return;
    var card = el('<div class="fcard fs-entry">' +
      '<h3>أصحابي وإحصائياتي</h3>' +
      '<p>بطولة بكود، ترتيب الأصحاب، تحدي بلينك، هوت سيت، وتقرير أسبوعي.</p>' +
      '<button class="btn primary" id="fsOpen" type="button">افتح الحزمة</button></div>');
    grid.insertBefore(card, grid.firstChild);
    card.querySelector('#fsOpen').addEventListener('click', function () { click(); go('#/friendsuite'); });
  }

  /* ---------------- التوصيل ---------------- */
  function patchRender() {
    if (!window.App || !App.render || App._fsPatched) return;
    App._fsPatched = true;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      var parts = routeName();
      if (parts[0] === 'friendsuite') {
        try { render(parts[1]); } catch (e) { if (window.console) console.error('friendsuite', e); }
      }
      return out;
    };
  }

  function patchStats() {
    if (!window.App || !App.renderStats || App._fsStatsPatched) return;
    App._fsStatsPatched = true;
    var orig = App.renderStats;
    App.renderStats = function () {
      var out = orig.apply(App, arguments);
      try {
        var page = document.querySelector('#view .page');
        if (page && !page.querySelector('.fs-statscard')) {
          var card = statsCard();
          var strip = page.querySelector('.stat-strip');
          if (strip && strip.parentNode === page) page.insertBefore(card, strip.nextSibling);
          else page.appendChild(card);
          card.querySelector('#fsOpenSuite').addEventListener('click', function () { click(); go('#/friendsuite/report'); });
          card.querySelector('#fsOpenRep').addEventListener('click', function () { click(); go('#/friendsuite/report'); });
        }
      } catch (e) { if (window.console) console.error('friendsuite stats', e); }
      return out;
    };
  }

  function patchPlay() {
    if (!window.Play) return;
    if (Play.refresh && !Play._fsRefresh) {
      Play._fsRefresh = true;
      var origRefresh = Play.refresh;
      Play.refresh = function (g, wrap, oppName, cfg) {
        var out = origRefresh.apply(Play, arguments);
        try { hotseatAfter(g, wrap, cfg); } catch (e) { if (window.console) console.error('friendsuite hot', e); }
        return out;
      };
    }
    if (Play.showResult && !Play._fsResult) {
      Play._fsResult = true;
      var origShow = Play.showResult;
      Play.showResult = function (res, cfg) {
        var code = '';
        try { code = (window.Play && Play.online && Play.online.code) || ''; } catch (e) { code = ''; }
        var out = origShow.apply(Play, arguments);
        try { afterResult(res, code); } catch (e) { if (window.console) console.error('friendsuite result', e); }
        return out;
      };
    }
    if (Play.renderFriend && !Play._fsFriend) {
      Play._fsFriend = true;
      var origFriend = Play.renderFriend;
      Play.renderFriend = function () {
        var out = origFriend.apply(Play, arguments);
        try { injectEntry(); } catch (e) { if (window.console) console.error('friendsuite friend', e); }
        return out;
      };
    }
  }

  function boot() {
    patchRender();
    patchStats();
    patchPlay();
    var parts = routeName();
    if (parts[0] === 'friendsuite') {
      try { render(parts[1]); } catch (e) { if (window.console) console.error('friendsuite', e); }
    }
  }

  window.FriendSuite = {
    owns: function (name) { return name === 'friendsuite'; },
    render: render,
    boot: boot,
    tour: loadTour,
    createTour: function (size, names) { var t = newTour(size, names); recompute(t); saveTour(t); return t; },
    setWinner: function (r, j, idx) { var t = loadTour(); if (!t) return null; setWinner(t, r, j, idx, false); return t; },
    recompute: recompute,
    friends: friendTable,
    stats: myStats,
    report: report,
    weakest: weakestOpenings,
    accSeries: accSeries,
    hotseatAfter: hotseatAfter,
    linkFor: linkFor
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', function () { patchPlay(); });
  setTimeout(boot, 400);
})();
