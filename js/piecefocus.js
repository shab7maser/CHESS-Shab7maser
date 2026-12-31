/* «عدة الرقعة» — تلات إضافات على موقع الشطرنج (Shab7maser):
   ١) إحصاءات لكل قطعة: أنهي قطعة بتخسرها أكتر، وأنهي قطعة بتاخد بيها قطع أكتر،
      ومتوسط عمر كل قطعة — كل ده بيتحسب من المباريات المحفوظة في سجل اللاعب.
   ٢) وضع التركيز: شاشة فيها الرقعة والساعة بس، من غير شريط ولا كروت،
      والخروج بزرار أو بـ Esc.
   ٣) بطاقة لاعب: كارت بيتعمل على canvas بجودة عالية (اسم، لقب، نقاط، أوسمة،
      أفضل إنجاز) وينزل PNG.

   الملف مستقل: بيقرا Store / History / Points / Badges / ProfileSuite اللي في
   الموقع، وبيلف App.render و Play.renderGame و App.renderHome وقت التشغيل عشان
   يركّب صفحاته وأزراره. مفيش أي ملف قديم بيتعدل. */
(function () {
  'use strict';

  var ROUTE_STATS = 'piece-stats';
  var ROUTE_CARD = 'player-card';

  /* ترتيب القطع من الأقوى للأضعف، والاسم المصري لكل واحدة */
  var PIECES = {
    q: { ar: 'وزير', glyph: '♛' },
    r: { ar: 'رخ', glyph: '♜' },
    b: { ar: 'فيل', glyph: '♝' },
    n: { ar: 'حصان', glyph: '♞' },
    p: { ar: 'بيدق', glyph: '♟' },
    k: { ar: 'شاه', glyph: '♚' }
  };
  var ORDER = ['q', 'r', 'b', 'n', 'p', 'k'];

  /* ---------------- أدوات صغيرة ---------------- */
  function esc(v) {
    if (window.App && App.esc) { try { return App.esc(String(v == null ? '' : v)); } catch (e) {} }
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = String(html).trim();
    return d.firstElementChild;
  }
  function toast(m) { if (window.App && App.toast) { try { App.toast(m); } catch (e) {} } }
  function click() { if (window.Sound) { try { Sound.click(); } catch (e) {} } }
  function num(n) { var v = Number(n); return isFinite(v) ? String(Math.round(v)) : '0'; }
  function one(n) { var v = Number(n); if (!isFinite(v)) v = 0; return (Math.round(v * 10) / 10).toFixed(1); }
  function routeName() { return (location.hash || '').replace(/^#\/?/, '').split('/')[0]; }
  function view() { return document.getElementById('view'); }
  function go(hash) {
    click();
    if (location.hash === hash) { if (window.App) App.render(); }
    else location.hash = hash;
  }

  /* ================================================================
     ١) إحصاءات لكل قطعة
     ================================================================ */

  function histList() {
    try { return (window.History && History.all) ? History.all() : []; } catch (e) { return []; }
  }

  /* مباراة المستورد من غير ما يكون اسم اللاعب على أحد الطرفين مش مباراة له */
  function mine(rec) {
    if (!rec || typeof rec !== 'object') return false;
    if (rec.mode === 'imported' && !rec.me) return false;
    return true;
  }

  /* إعادة لعب مباراة واحدة وتتبّع كل قطعة بمعرّف ثابت:
     - اللي بيتاخد: نوعه وقت ما اتاخد + اللمّة اللي اتاخد فيها
     - اللي بياخد: نوع القطعة اللي عملت الأكل
     - العمر: عدد اللمّات من أول المباراة لحد ما القطعة تخرج من الرقعة،
       واللي فضلت لآخر المباراة عمرها = طول المباراة */
  function replay(rec) {
    if (!window.Chess) return null;
    var moves = (rec && rec.moves) || [];
    if (!moves.length) return null;
    var me = rec.playerColor === 'b' ? 'b' : 'w';

    var c = new Chess();
    if (rec.startFen) {
      try { c.load(rec.startFen); } catch (e) { return null; }
    }

    var board = c.board();
    var at = {};      // مربع -> { id, type, color, born }
    var seq = 0;
    for (var r = 0; r < 8; r++) {
      for (var f = 0; f < 8; f++) {
        var sq = board[r][f];
        if (sq) at[sq.square] = { id: ++seq, type: sq.type, color: sq.color, born: sq.type };
      }
    }

    var lost = {}, taken = {}, lifeSum = {}, lifeN = {}, plies = 0;

    for (var i = 0; i < moves.length; i++) {
      var mv = moves[i];
      if (!mv || !mv[0] || !mv[1]) break;
      var m = null;
      try { m = c.move({ from: mv[0], to: mv[1], promotion: mv[2] || 'q' }); } catch (e) { m = null; }
      if (!m) break;                       // نقلة مش قانونية: نوقف عند آخر وضع سليم
      plies = i + 1;

      var mover = at[m.from];
      if (!mover) break;                   // الرقعة الداخلية اختلفت: منكملش

      /* التبييت: الرخ بيتحرك مع الشاه */
      var flags = m.flags || '';
      if (m.piece === 'k' && (flags.indexOf('k') > -1 || flags.indexOf('q') > -1)) {
        var rank = m.from.charAt(1);
        var kSide = flags.indexOf('k') > -1;
        var rf = (kSide ? 'h' : 'a') + rank;
        var rt = (kSide ? 'f' : 'd') + rank;
        if (at[rf]) { at[rt] = at[rf]; delete at[rf]; }
      }

      /* مربع القطعة المأخوذة — الأكل في المرور بيبقى جنب المربع اللي وصلت له */
      var capSq = null;
      if (m.captured) {
        capSq = (flags.indexOf('e') > -1) ? (m.to.charAt(0) + m.from.charAt(1)) : m.to;
      }
      if (capSq && at[capSq]) {
        var victim = at[capSq];
        if (victim.color === me) {
          lost[victim.type] = (lost[victim.type] || 0) + 1;
          var born = victim.born || victim.type;
          lifeSum[born] = (lifeSum[born] || 0) + plies;
          lifeN[born] = (lifeN[born] || 0) + 1;
        }
        if (mover.color === me) {
          taken[mover.type] = (taken[mover.type] || 0) + 1;
        }
        delete at[capSq];
      }

      at[m.to] = mover;
      delete at[m.from];
      if (m.promotion) mover.type = m.promotion;
    }

    if (!plies) return null;

    for (var key in at) {
      if (!Object.prototype.hasOwnProperty.call(at, key)) continue;
      var p = at[key];
      if (p.color !== me) continue;
      var b = p.born || p.type;
      lifeSum[b] = (lifeSum[b] || 0) + plies;
      lifeN[b] = (lifeN[b] || 0) + 1;
    }

    return { lost: lost, taken: taken, lifeSum: lifeSum, lifeN: lifeN, plies: plies };
  }

  function pieceStats() {
    var list = histList();
    var lost = {}, taken = {}, lifeSum = {}, lifeN = {};
    var games = 0, plies = 0, skipped = 0;

    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      if (!mine(rec)) continue;
      var r = replay(rec);
      if (!r) { skipped++; continue; }
      games++;
      plies += r.plies;
      addAll(lost, r.lost);
      addAll(taken, r.taken);
      addAll(lifeSum, r.lifeSum);
      addAll(lifeN, r.lifeN);
    }

    function addAll(into, from) {
      for (var k in from) if (Object.prototype.hasOwnProperty.call(from, k)) into[k] = (into[k] || 0) + from[k];
    }

    function countRows(obj) {
      var out = [];
      for (var j = 0; j < ORDER.length; j++) {
        var t = ORDER[j];
        if (obj[t]) out.push({ t: t, v: obj[t] });
      }
      out.sort(function (a, b) { return b.v - a.v; });
      return out;
    }

    var life = [];
    for (var j = 0; j < ORDER.length; j++) {
      var t2 = ORDER[j];
      if (lifeN[t2]) life.push({ t: t2, v: lifeSum[t2] / lifeN[t2], n: lifeN[t2] });
    }
    life.sort(function (a, b) { return b.v - a.v; });

    return {
      games: games, plies: plies, skipped: skipped,
      lost: countRows(lost), taken: countRows(taken), life: life
    };
  }

  function barRows(items, fmt, unit) {
    if (!items.length) return '<p class="pf-none">مفيش بيانات كفاية لسه.</p>';
    var max = 1;
    items.forEach(function (it) { if (it.v > max) max = it.v; });
    return items.map(function (it) {
      var pct = Math.max(6, Math.round(it.v * 100 / max));
      var p = PIECES[it.t] || { ar: it.t, glyph: '?' };
      return '<div class="pf-row">' +
        '<span class="pf-glyph" aria-hidden="true">' + p.glyph + '</span>' +
        '<span class="pf-name">' + esc(p.ar) + '</span>' +
        '<span class="pf-val">' + esc(fmt(it)) + (unit ? '<small>' + esc(unit) + '</small>' : '') + '</span>' +
        '<span class="pf-bar"><i style="width:' + pct + '%"></i></span>' +
        '</div>';
    }).join('');
  }

  function statsPage() {
    var st = pieceStats();
    var head = '<div class="page-head">' +
      '<h2 class="page-title">إحصاءات لكل قطعة</h2>' +
      '<p class="page-sub">محسوبة من مبارياتك المحفوظة على الجهاز، قطعة قطعة.</p>' +
      '</div>';

    if (!st.games) {
      var empty = '<div class="pf-empty">' +
        '<span>لسه مفيش مباراة محفوظة أقدر أحسب منها. العب مباراة أو اتنين وارجع هنا.</span>' +
        '<button class="btn primary" id="pfGoPlay" type="button">العب مباراة</button>' +
        '</div>';
      var w0 = h('<div class="page pf-page" dir="rtl">' + head + empty + '</div>');
      w0.querySelector('#pfGoPlay').addEventListener('click', function () { go('#/play'); });
      return w0;
    }

    var chips = '<div class="pf-chips">' +
      '<span class="pf-chip">مباريات محسوبة <b>' + num(st.games) + '</b></span>' +
      '<span class="pf-chip">لمّات <b>' + num(st.plies) + '</b></span>' +
      (st.skipped ? '<span class="pf-chip">مباريات مش مقروءة <b>' + num(st.skipped) + '</b></span>' : '') +
      '</div>';

    var secLost = '<section class="pf-sec">' +
      '<h3 class="pf-sec-t">القطع اللي بتخسرها أكتر</h3>' +
      '<p class="pf-sec-s">كل مرة الخصم ياخد قطعة من قطعك، بتتسجل على نوعها.</p>' +
      '<div class="pf-rows">' + barRows(st.lost, function (it) { return num(it.v); }, 'مرة') + '</div>' +
      '</section>';

    var secTaken = '<section class="pf-sec">' +
      '<h3 class="pf-sec-t">القطع اللي بتاخد بيها قطع أكتر</h3>' +
      '<p class="pf-sec-s">كل قطعة من قطعك بتاخد كام قطعة من الخصم في المتوسط.</p>' +
      '<div class="pf-rows">' + barRows(st.taken, function (it) { return num(it.v); }, 'قطعة') + '</div>' +
      '</section>';

    var secLife = '<section class="pf-sec">' +
      '<h3 class="pf-sec-t">متوسط عمر كل قطعة</h3>' +
      '<p class="pf-sec-s">عدد اللمّات اللي بتعيشها القطعة في المتوسط قبل ما تخرج من الرقعة. اللي فضلت لآخر المباراة عمرها طول المباراة.</p>' +
      '<div class="pf-rows">' + barRows(st.life, function (it) { return one(it.v); }, 'لمّة') + '</div>' +
      '</section>';

    return h('<div class="page pf-page" dir="rtl">' + head + chips + secLost + secTaken + secLife + '</div>');
  }

  /* ================================================================
     ٢) وضع التركيز
     ================================================================ */

  var F = { on: false, btn: null, fsMine: false };

  function gamePage() { return document.querySelector('.page.game-page'); }

  function enterFocus() {
    if (F.on || !gamePage()) return;
    F.on = true;
    document.body.classList.add('pf-focus');
    if (!F.btn) {
      F.btn = h('<button class="pf-exit" id="pfExit" type="button" aria-label="خروج من وضع التركيز" title="خروج من وضع التركيز (Esc)">' +
        '<span class="pf-exit-x" aria-hidden="true">✕</span>' +
        '<span class="pf-exit-t">خروج من وضع التركيز</span>' +
        '<span class="pf-exit-k">Esc</span></button>');
      F.btn.addEventListener('click', function () { click(); exitFocus(); });
    }
    document.body.appendChild(F.btn);
    /* على الموبايل الزرار بيبقى تحت الرقعة، فالصفحة بتكون متزحلقة:
       نرجّع لأول الصفحة عشان شريط الساعة اللي فوق يبان */
    try { window.scrollTo(0, 0); } catch (e) {}
    var el = document.documentElement;
    if (el && el.requestFullscreen) {
      try {
        var p = el.requestFullscreen();
        if (p && p.then) { p.then(function () { F.fsMine = true; }, function () { F.fsMine = false; }); }
        else { F.fsMine = true; }
      } catch (e) { F.fsMine = false; }
    }
  }

  function exitFocus(quiet) {
    if (!F.on) return;
    F.on = false;
    document.body.classList.remove('pf-focus');
    if (F.btn && F.btn.parentNode) F.btn.parentNode.removeChild(F.btn);
    if (F.fsMine && document.fullscreenElement && document.exitFullscreen) {
      try {
        var p = document.exitFullscreen();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
    F.fsMine = false;
    if (!quiet) toast('رجعت للشاشة العادية');
  }

  function toggleFocus() {
    if (F.on) exitFocus();
    else enterFocus();
  }

  function injectFocusBtn() {
    var acts = document.querySelector('.page.game-page .side-actions');
    if (!acts || acts.querySelector('#pfFocusBtn')) return;
    var b = h('<button class="btn" id="pfFocusBtn" type="button">⛶ وضع التركيز</button>');
    b.addEventListener('click', function () { click(); enterFocus(); });
    acts.appendChild(b);
  }

  /* ================================================================
     ٣) بطاقة لاعب
     ================================================================ */

  var CW = 1080;          // مقاس البطاقة المنطقي
  var CH = 1350;
  var SCALE = 2;          // ضعف المقاس: الصورة تطلع 2160×2700 نضيفة على أي شاشة
  var FONT = '"Noto Sans Arabic","Noto Kufi Arabic","Segoe UI",Tahoma,system-ui,-apple-system,Arial,sans-serif';

  var CARD = {
    bg1: '#0d141c', bg2: '#070b10',
    panel: '#141d28', line: 'rgba(255,255,255,.11)',
    text: '#e8eef5', muted: '#93a3b3',
    accent: '#34d399', accent2: '#38bdf8', gold: '#fbbf24'
  };

  function font(px, weight) { return (weight || 400) + ' ' + px + 'px ' + FONT; }

  function roundRect(ctx, x, y, w, hh, r) {
    var rr = Math.min(r, w / 2, hh / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + hh - rr);
    ctx.quadraticCurveTo(x + w, y + hh, x + w - rr, y + hh);
    ctx.lineTo(x + rr, y + hh);
    ctx.quadraticCurveTo(x, y + hh, x, y + hh - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
  }

  function wrapLines(ctx, text, maxW) {
    var words = String(text || '').split(/\s+/).filter(Boolean);
    var lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var tryIt = cur ? (cur + ' ' + words[i]) : words[i];
      if (ctx.measureText(tryIt).width <= maxW || !cur) cur = tryIt;
      else { lines.push(cur); cur = words[i]; }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function cardData() {
    var name = '';
    try { name = String(Store.get('playerName') || '').trim(); } catch (e) {}
    if (!name) name = 'لاعب من غير اسم';

    var title = { ar: 'لاعب', color: '#38bdf8', glyph: '♞' };
    try {
      if (window.ProfileSuite && ProfileSuite.title) {
        var t = ProfileSuite.title();
        if (t) title = t;
      }
    } catch (e) {}

    var points = 0;
    try { if (window.Points) points = Points.get(); } catch (e) {}

    var badges = { rows: [], open: 0, total: 0 };
    try { if (window.Badges && Badges.state) badges = Badges.state() || badges; } catch (e) {}

    var openRows = [];
    var rows = badges.rows || [];
    for (var i = 0; i < rows.length; i++) if (rows[i] && rows[i].open) openRows.push(rows[i]);

    /* أفضل إنجاز: أصعب وسم مفتوح (أكبر هدف)، ولو اتساوى اللي اتفتح بعده */
    var best = null;
    for (var j = 0; j < openRows.length; j++) {
      var r = openRows[j];
      if (!best) { best = r; continue; }
      var g1 = (r.b && r.b.goal) || 1;
      var g2 = (best.b && best.b.goal) || 1;
      if (g1 > g2 || (g1 === g2 && (r.when || 0) > (best.when || 0))) best = r;
    }

    return { name: name, title: title, points: points, badges: badges, openRows: openRows, best: best };
  }

  function drawCard(cv) {
    if (!cv || !cv.getContext) return false;
    var ctx = cv.getContext('2d');
    var d = cardData();

    cv.width = Math.round(CW * SCALE);
    cv.height = Math.round(CH * SCALE);
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    ctx.clearRect(0, 0, CW, CH);
    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';

    /* الخلفية */
    var g = ctx.createLinearGradient(0, 0, CW, CH);
    g.addColorStop(0, CARD.bg1);
    g.addColorStop(1, CARD.bg2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CW, CH);

    var glow = ctx.createRadialGradient(540, 210, 20, 540, 210, 460);
    glow.addColorStop(0, 'rgba(52,211,153,.20)');
    glow.addColorStop(1, 'rgba(52,211,153,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, CW, 700);

    var glow2 = ctx.createRadialGradient(900, 1180, 20, 900, 1180, 420);
    glow2.addColorStop(0, 'rgba(56,189,248,.14)');
    glow2.addColorStop(1, 'rgba(56,189,248,0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 700, CW, 650);

    /* الهيدر */
    ctx.fillStyle = CARD.text;
    ctx.font = font(38, 800);
    ctx.fillText('شطرنج', 540, 92);
    ctx.fillStyle = CARD.muted;
    ctx.font = font(20, 600);
    ctx.fillText('Shab7maser', 540, 126);

    /* دايرة اللقب */
    var tc = (d.title && d.title.color) || CARD.accent2;
    ctx.beginPath();
    ctx.arc(540, 236, 62, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,.05)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = tc;
    ctx.stroke();
    ctx.fillStyle = tc;
    ctx.font = font(62, 700);
    ctx.fillText((d.title && d.title.glyph) || '♞', 540, 258);

    /* الاسم */
    ctx.fillStyle = CARD.text;
    ctx.font = font(58, 800);
    var nm = d.name.length > 22 ? d.name.slice(0, 22) + '…' : d.name;
    ctx.fillText(nm, 540, 372);

    /* شيب اللقب */
    var titleText = (d.title && d.title.ar) || PHRASE('لاعب');
    ctx.font = font(28, 700);
    var tw = ctx.measureText(titleText).width;
    var chipW = Math.min(CW - 120, tw + 64);
    roundRect(ctx, 540 - chipW / 2, 402, chipW, 58, 29);
    ctx.fillStyle = 'rgba(255,255,255,.06)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = tc;
    ctx.stroke();
    ctx.fillStyle = tc;
    ctx.fillText(titleText, 540, 442);

    /* النقاط */
    ctx.fillStyle = CARD.muted;
    ctx.font = font(22, 600);
    ctx.fillText('النقاط', 540, 528);
    ctx.fillStyle = CARD.accent;
    ctx.font = font(88, 800);
    ctx.fillText(num(d.points), 540, 618);

    /* خط فاصل */
    ctx.beginPath();
    ctx.moveTo(120, 664);
    ctx.lineTo(960, 664);
    ctx.lineWidth = 2;
    ctx.strokeStyle = CARD.line;
    ctx.stroke();

    /* الأوسمة */
    ctx.fillStyle = CARD.text;
    ctx.font = font(26, 700);
    ctx.fillText('الأوسمة', 540, 716);

    var open = d.openRows.slice(0, 8);
    var n = open.length;
    if (n) {
      var gap = 68;
      var startX = 540 + ((n - 1) * gap) / 2;
      for (var i = 0; i < n; i++) {
        var bx = startX - i * gap;
        var col = (open[i].b && open[i].b.color) || CARD.accent;
        ctx.beginPath();
        ctx.arc(bx, 776, 24, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,.06)';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = col;
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.font = font(26, 700);
        ctx.fillText('★', bx, 786);
      }
    } else {
      ctx.fillStyle = CARD.muted;
      ctx.font = font(22, 500);
      ctx.fillText('لسه مفيش أوسمة', 540, 782);
    }
    ctx.fillStyle = CARD.muted;
    ctx.font = font(22, 600);
    ctx.fillText('مفتوح ' + num(d.badges.open || 0) + ' من ' + num(d.badges.total || 0), 540, 846);

    /* أفضل إنجاز */
    roundRect(ctx, 90, 886, 900, 250, 28);
    ctx.fillStyle = 'rgba(255,255,255,.045)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = CARD.line;
    ctx.stroke();

    ctx.fillStyle = CARD.gold;
    ctx.font = font(22, 700);
    ctx.fillText('أفضل إنجاز', 540, 936);

    if (d.best) {
      ctx.fillStyle = CARD.text;
      ctx.font = font(40, 800);
      var bt = String((d.best.b && d.best.b.title) || '');
      ctx.fillText(bt.length > 26 ? bt.slice(0, 26) + '…' : bt, 540, 998);

      ctx.fillStyle = CARD.muted;
      ctx.font = font(24, 500);
      var lines = wrapLines(ctx, (d.best.b && d.best.b.desc) || '', 760).slice(0, 2);
      for (var k = 0; k < lines.length; k++) ctx.fillText(lines[k], 540, 1044 + k * 34);
    } else {
      ctx.fillStyle = CARD.muted;
      ctx.font = font(26, 500);
      ctx.fillText('لسه مفتوحش وسم. العب وكمّل وهتلاقي هنا أول إنجاز.', 540, 1000);
    }

    /* الفوتر */
    ctx.fillStyle = CARD.muted;
    ctx.font = font(22, 600);
    var dt = new Date();
    ctx.fillText('اتعملت على شطرنج · ' + dt.getDate() + '/' + (dt.getMonth() + 1) + '/' + dt.getFullYear(), 540, 1236);

    ctx.beginPath();
    ctx.moveTo(360, 1272);
    ctx.lineTo(720, 1272);
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(52,211,153,.5)';
    ctx.stroke();

    return true;
  }

  function downloadCard(cv) {
    if (!cv) return;
    try {
      cv.toBlob(function (blob) {
        if (!blob) { toast('الصورة مش راضية تتعمل، جرّب تاني'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        /* اسم إنجليزي: أسماء الملفات العربية بتتوه في التنزيل على بعض الأجهزة (بتتحول لـ"download") */
        a.download = 'shab7maser-player-card.png';
        document.body.appendChild(a);
        a.click();
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        toast('البطاقة نزلت');
      }, 'image/png');
    } catch (e) {
      toast('الصورة مش راضية تتعمل، جرّب تاني');
    }
  }

  function cardPage() {
    var wrap = h('<div class="page pf-page pf-card-page" dir="rtl">' +
      '<div class="page-head">' +
      '<h2 class="page-title">بطاقة لاعب</h2>' +
      '<p class="page-sub">كارت بيتعمل على جهازك، بينزل صورة PNG جاهزة للمشاركة.</p>' +
      '</div>' +
      '<div class="pf-card-wrap"><canvas id="pfCard" aria-label="بطاقة اللاعب"></canvas></div>' +
      '<div class="pf-card-actions">' +
      '<button class="btn primary" id="pfCardDl" type="button">⬇ نزّل الصورة</button>' +
      '<button class="btn ghost" id="pfCardRe" type="button">↻ ارسمها تاني</button>' +
      '</div>' +
      '<p class="pf-hint">البطاقة بتاخد الاسم واللقب والنقاط والأوسمة من اللي عندك على الموقع، فلو غيّرت حاجة ارسمها تاني.</p>' +
      '</div>');

    var cv = wrap.querySelector('#pfCard');
    var dl = wrap.querySelector('#pfCardDl');
    var re = wrap.querySelector('#pfCardRe');

    dl.addEventListener('click', function () { click(); downloadCard(cv); });
    re.addEventListener('click', function () {
      click();
      try { drawCard(cv); toast('البطاقة اتحدثت'); } catch (e) { toast('مش عارف أرسم البطاقة دلوقتي'); }
    });

    setTimeout(function () {
      try { drawCard(cv); } catch (e) { if (window.console) console.error('piecefocus card', e); }
    }, 0);

    return wrap;
  }

  /* ================================================================
     التوصيل بالموقع
     ================================================================ */

  function mountStats() {
    var v = view();
    if (!v || v.querySelector('.pf-page')) return;
    v.innerHTML = '';
    v.appendChild(statsPage());
  }

  function mountCard() {
    var v = view();
    if (!v || v.querySelector('.pf-page')) return;
    v.innerHTML = '';
    v.appendChild(cardPage());
  }

  /* كروت على الصفحة الرئيسية */
  function injectHome() {
    var page = document.querySelector('#view > .page.home');
    if (!page || page.querySelector('#pfHomeCards')) return;
    var sec = h('<section class="modes" id="pfHomeCards">' +
      '<button class="mode-card" type="button" data-pf="' + ROUTE_STATS + '">' +
      '<span class="mode-glyph">♟</span>' +
      '<span class="mode-title">إحصاءات لكل قطعة</span>' +
      '<span class="mode-desc">بتخسر أنهي قطعة أكتر، وبتاخد بيها إيه، وعمر كل قطعة.</span>' +
      '</button>' +
      '<button class="mode-card" type="button" data-pf="' + ROUTE_CARD + '">' +
      '<span class="mode-glyph">🪪</span>' +
      '<span class="mode-title">بطاقة لاعب</span>' +
      '<span class="mode-desc">كارت بالاسم واللقب والنقاط والأوسمة، ينزل صورة.</span>' +
      '</button>' +
      '</section>');
    var strip = page.querySelector('.stat-strip');
    if (strip && strip.parentNode === page) page.insertBefore(sec, strip);
    else page.appendChild(sec);
    sec.querySelectorAll('[data-pf]').forEach(function (b) {
      b.addEventListener('click', function () { go('#/' + b.getAttribute('data-pf')); });
    });
  }

  /* لينكات صغيرة في صفحة الإحصاءات القديمة */
  function injectStatsLinks() {
    if (routeName() !== 'stats') return;
    var page = view() && view().querySelector('.page');
    if (!page || page.querySelector('.pf-links')) return;
    var box = h('<section class="pf-links">' +
      '<button class="btn" type="button" data-pf="' + ROUTE_STATS + '">♟ إحصاءات لكل قطعة</button>' +
      '<button class="btn" type="button" data-pf="' + ROUTE_CARD + '">🪪 بطاقة لاعب</button>' +
      '</section>');
    page.appendChild(box);
    box.querySelectorAll('[data-pf]').forEach(function (b) {
      b.addEventListener('click', function () { go('#/' + b.getAttribute('data-pf')); });
    });
  }

  function afterRender() {
    var name = routeName();
    if (name === ROUTE_STATS) mountStats();
    else if (name === ROUTE_CARD) mountCard();
    if (F.on && name !== 'game') exitFocus(true);
    try { injectFocusBtn(); } catch (e) {}
    try { injectHome(); } catch (e) {}
    try { injectStatsLinks(); } catch (e) {}
  }

  function hookRender() {
    if (!window.App || typeof App.render !== 'function' || App.render.__pfWrapped) return false;
    var orig = App.render;
    App.render = function () {
      var out = orig.apply(App, arguments);
      try { afterRender(); } catch (e) { if (window.console) console.error('piecefocus', e); }
      return out;
    };
    App.render.__pfWrapped = 1;
    return true;
  }

  function hookHome() {
    if (!window.App || typeof App.renderHome !== 'function' || App.renderHome.__pfWrapped) return false;
    var orig = App.renderHome;
    App.renderHome = function () {
      var out = orig.apply(App, arguments);
      try { injectHome(); } catch (e) {}
      return out;
    };
    App.renderHome.__pfWrapped = 1;
    return true;
  }

  function hookPlay() {
    if (!window.Play || typeof Play.renderGame !== 'function' || Play.renderGame.__pfWrapped) return false;
    var orig = Play.renderGame;
    Play.renderGame = function () {
      var out = orig.apply(Play, arguments);
      try { injectFocusBtn(); } catch (e) {}
      return out;
    };
    Play.renderGame.__pfWrapped = 1;
    return true;
  }

  function boot() {
    var ok = true;
    ok = hookRender() && ok;
    hookHome();
    hookPlay();
    try { injectFocusBtn(); } catch (e) {}
    try { injectHome(); } catch (e) {}
    try { injectStatsLinks(); } catch (e) {}
    var name = routeName();
    if (name === ROUTE_STATS) { try { mountStats(); } catch (e) {} }
    else if (name === ROUTE_CARD) { try { mountCard(); } catch (e) {} }
    return ok;
  }

  /* لو App أو Play لسه مش موجودين: نستنى ونحاول تاني */
  var tries = 0;
  function ready() {
    var ok = boot();
    if (!ok && tries < 40) {
      tries++;
      setTimeout(ready, 120);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready);
  else ready();
  window.addEventListener('hashchange', function () { setTimeout(ready, 0); });

  /* لوحة المفاتيح: F يدخل ويخرج، Esc يخرج */
  document.addEventListener('keydown', function (e) {
    var t = e.target;
    var tag = t && t.tagName ? String(t.tagName).toUpperCase() : '';
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (t && t.isContentEditable)) return;

    if (e.key === 'Escape') {
      if (F.on) { e.preventDefault(); exitFocus(); }
      return;
    }
    if (e.key === 'f' || e.key === 'F') {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!F.on && !gamePage()) return;
      e.preventDefault();
      toggleFocus();
    }
  }, true);

  /* الخروج من الفول سكرين (Esc بتاع المتصفح) بيقفل وضع التركيز كمان */
  document.addEventListener('fullscreenchange', function () {
    if (F.on && !document.fullscreenElement && F.fsMine) exitFocus(true);
  });

  window.PieceFocus = {
    stats: pieceStats,
    drawCard: drawCard,
    focus: { on: function () { return F.on; }, enter: enterFocus, exit: exitFocus }
  };
})();
