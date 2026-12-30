/* ============================================================================
   rivalpacks — «أسلوب خصومك» و«إحصائيات الافتتاحيات»
   حزمة مستقلة: بتضيف كرتين لصفحة الإحصائيات (#/stats) من برّه، من غير ما
   تلمس أي ملف من ملفات الموقع. كل رقم هنا بيتحسب من المباريات المحفوظة على
   الجهاز (window.Store 'history') — مفيش تخمين ومفيش محرك زيادة:

   ١) أسلوب الخصم: بنعيد تشغيل نقلات كل مباراة على الرقعة وبنقيس
      نسبة النقلات الهجومية (كش / أكل / تقدّم في نص الخصم)، التضحيات
      (قطعة ٣+ بتتساب مكشوفة من غير حماية)، طول المباراة، الأكلات،
      والدقة (من تحليل المباراة لو متسجل معاها).
   ٢) إحصائيات كل افتتاح: مباريات / فوز / تعادل / خسارة / نسبة الفوز،
      مفصولة بالأبيض والأسود، مع فرز، وزرار «جرّب» بيفتح لوحة الافتتاح
      على وضع اللعب (تبويب «تدرّب» في صفحة الفتحة).

   مفيش أي طلب شبكة ولا مكتبة خارجية. الملف بيشتغل بعد js/anplus.js
   (بياخد منه أسماء الافتتاحيات) وبعد js/opstats.js (نفس قواعد التصنيف).
   ========================================================================== */
(function () {
  'use strict';

  var STD_HEAD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w';
  var MIN_GAMES = 3;       /* أقل عدد مباريات عشان التصنيف يبقى معتبر */
  var MIN_GROUP = 3;       /* أقل عدد مباريات لخصم واحد عشان يظهر لوحده */
  var MAX_PLIES = 12;      /* اسم الافتتاح من أول ١٢ نقلة (نفس anplus) */
  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  /* ---------- أدوات صغيرة ---------- */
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
  function go(hash) {
    if (window.App && App.go) App.go(hash);
    else location.hash = hash;
  }
  function click() { if (window.Sound) { try { Sound.click(); } catch (e) {} } }
  function num(n) { return String(Math.round(n || 0)); }
  function pct(v) { return num(v) + '%'; }
  function gameWord(n) {
    n = Math.round(n || 0);
    if (n === 1) return 'مباراة واحدة';
    if (n === 2) return 'مباراتين';
    if (n >= 3 && n <= 10) return num(n) + ' مباريات';
    return num(n) + ' مباراة';
  }

  /* ---------- قراءة السجل ---------- */
  function all() {
    try { return (window.History && History.all) ? History.all() : []; }
    catch (e) { return []; }
  }
  function sideOf(rec) { return (rec && rec.playerColor === 'b') ? 'b' : 'w'; }
  function oppOf(rec) { return sideOf(rec) === 'w' ? 'b' : 'w'; }
  function resOf(rec) {
    var k = (window.History && History.resultKey) ? History.resultKey(rec && rec.outcome) : 'draw';
    return k === 'win' ? 'win' : (k === 'lose' ? 'loss' : 'draw');
  }
  function startsStandard(rec) {
    var f = rec && rec.startFen;
    if (!f) return true;
    var head = String(f).trim().split(/\s+/).slice(0, 2).join(' ');
    return head === STD_HEAD;
  }
  /* مباراة ليه هو: ليها نقلات، ومش ملف مستورد هو مش طرف فيه */
  function hisGame(rec) {
    if (!rec || typeof rec !== 'object') return false;
    if (!Array.isArray(rec.moves) || rec.moves.length < 2) return false;
    if (rec.imported && !rec.me) return false;
    return true;
  }
  /* مباراة ضد خصم حقيقي (بوت / صاحبك / أونلاين) */
  function vsOpponent(rec) {
    if (!hisGame(rec)) return false;
    return rec.mode === 'open' || rec.mode === 'online' || rec.mode === 'local';
  }
  function oppName(rec) {
    try {
      if (window.History && History.opponentText) return String(History.opponentText(rec) || '').trim();
    } catch (e) {}
    return (rec && rec.opponentName) ? String(rec.opponentName).trim() : 'خصم';
  }

  /* ---------- الرقعة: قراءة النقلات ---------- */
  function inFront(color, sq) {
    var r = String(sq || '').charAt(1);
    if (color === 'w') return r === '5' || r === '6' || r === '7' || r === '8';
    return r === '1' || r === '2' || r === '3' || r === '4';
  }
  /* القطعة اللي وقفت على مربع: مكشوفة ومفيش حاجة بتحميها؟
     دي التضحية/القطعة السايبة اللي بتتساب للخصم ببلاش. */
  function looseAt(c, sq, color) {
    var pc = null;
    try { pc = c.get(sq); } catch (e) { return false; }
    if (!pc) return false;
    if ((VAL[pc.type] || 0) < 3) return false;
    var other = color === 'w' ? 'b' : 'w';
    var atk = [], def = [];
    try { atk = c.attackers(sq, other) || []; } catch (e) { atk = []; }
    if (!atk.length) return false;
    try { def = c.attackers(sq, color) || []; } catch (e) { def = []; }
    return def.length === 0;
  }

  /* نقلات مباراة واحدة على الرقعة، وكل حاجة بتخص الخصم */
  function replay(rec) {
    if (!window.Chess) return null;
    var c;
    try { c = new Chess(); } catch (e) { return null; }
    if (rec.startFen) { try { c.load(rec.startFen); } catch (e) { return null; } }
    var opp = oppOf(rec);
    var out = {
      plies: [], oppMoves: 0, oppActive: 0, oppCaps: 0, oppChecks: 0, oppAdv: 0,
      oppLoose: 0
    };
    var mv = rec.moves || [];
    for (var i = 0; i < mv.length; i++) {
      var m = mv[i];
      if (!m || !m[0] || !m[1]) break;
      var turn = c.turn();
      var res = null;
      try { res = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) { res = null; }
      if (!res) break;
      out.plies.push({ san: res.san, color: turn });
      if (turn !== opp) continue;
      out.oppMoves++;
      var active = false;
      if (res.captured) { out.oppCaps++; active = true; }
      var chk = false;
      try { chk = c.isCheck(); } catch (e) { chk = false; }
      if (chk) { out.oppChecks++; active = true; }
      if (inFront(opp, res.to)) { out.oppAdv++; active = true; }
      if (active) out.oppActive++;
      if (looseAt(c, res.to, opp)) out.oppLoose++;
    }
    return out;
  }

  /* الدقة والأخطاء: بس لو التحليل متسجل مع المباراة */
  function accOf(rec) {
    var a = rec && rec.analysis;
    if (!a || !a.acc) return null;
    var v = a.acc[oppOf(rec)];
    return (typeof v === 'number' && v > 0) ? v : null;
  }
  function errOf(rec) {
    var a = rec && rec.analysis;
    if (!a || !a.cnt) return null;
    var b = a.cnt[oppOf(rec)];
    if (!b) return null;
    var bad = (b.mistake || 0) + (b.blunder || 0);
    var tot = (b.excellent || 0) + (b.good || 0) + (b.inaccuracy || 0) + (b.mistake || 0) + (b.blunder || 0);
    return tot ? { bad: bad, tot: tot } : null;
  }

  /* ---------- الأنماط ---------- */
  var STYLES = {
    aggr: {
      key: 'aggr', label: 'هجومي',
      tip: 'خصمك بيهجم بدري: كاستل قبل ما تفتح الوسط، وغطّي المربعات اللي بيهاجم منها، وردّ الضغط بتبادل قطعة أو اتنين.',
      when: 'نقلاته الهجومية كتير والتضحيات عالية.'
    },
    def: {
      key: 'def', label: 'دفاعي',
      tip: 'بيلعب قافل ومستني غلطتك: حسّن قطعك بهدوء، وافتح خط تاني بدل ما تدخل على قطعه، وماتستعجلش على كسر الحماية.',
      when: 'نقلاته الهجومية قليلة والمباريات بتطول والأكل قليل.'
    },
    pos: {
      key: 'pos', label: 'موضعي',
      tip: 'دقيق وبيحسّن قطعه: امنع أفياله النشطة، واضغط على أضعف بيدق عنده، وماتدخلش في تبادلات سريعة من غير سبب.',
      when: 'دقته عالية، تضحيات قليلة، ومبارياته طويلة.'
    },
    rnd: {
      key: 'rnd', label: 'عشوائي',
      tip: 'نقلاته مش مترابطة وسايب قطع كتير: خد وقتك، خلّي كل قطعة محمية، واقبض على أي قطعة سايبة قبل أي هجوم.',
      when: 'دقته واطية وبيسيّب قطع مكشوفة كتير.'
    }
  };
  var STYLE_ORDER = ['aggr', 'def', 'pos', 'rnd'];

  /* ---------- تجميع الأرقام ---------- */
  function aggregate(list) {
    var d = {
      games: list.length, counted: 0, oppMoves: 0, active: 0, caps: 0, checks: 0, adv: 0,
      loose: 0, plies: 0, accSum: 0, accN: 0, errBad: 0, errTot: 0, list: list
    };
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      var r = replay(rec);
      if (!r || !r.oppMoves) continue;
      d.counted++;
      d.oppMoves += r.oppMoves;
      d.active += r.oppActive;
      d.caps += r.oppCaps;
      d.checks += r.oppChecks;
      d.adv += r.oppAdv;
      d.loose += r.oppLoose;
      d.plies += r.plies.length;
      var a = accOf(rec);
      if (a != null) { d.accSum += a; d.accN++; }
      var e = errOf(rec);
      if (e) { d.errBad += e.bad; d.errTot += e.tot; }
    }
    var n = d.counted || 1;
    d.aggrRate = d.oppMoves ? d.active / d.oppMoves : 0;
    d.capPerGame = d.caps / n;
    d.checkPerGame = d.checks / n;
    d.sacPerGame = d.loose / n;
    d.avgMoves = d.plies / n / 2;
    d.acc = d.accN ? Math.round(d.accSum / d.accN) : null;
    d.errRate = d.errTot ? d.errBad / d.errTot : null;
    d.style = classify(d);
    return d;
  }

  /* ---------- التصنيف ----------
     كل مؤشر بيتحوّل لرقم من ٠ لـ ١ (على مدى معروف)، وبعدها كل نمط بياخد
     درجة من المؤشرات اللي بتوصفه. الأعلى درجة هو الأسلوب. مفيش محرك،
     مفيش تخمين: كل المدى مكتوب هنا، والأرقام الخام ظاهرة في الكارت. */
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  function classify(d) {
    var acc = d.acc;
    var nAggr = clamp01((d.aggrRate - 0.40) / 0.25);          /* 40% ← 0، 65% ← 1 */
    var nCaps = clamp01((d.capPerGame - 6) / 10);              /* 6 ← 0، 16 ← 1 */
    var nShort = clamp01((45 - d.avgMoves) / 20);              /* 25 نقلة ← 1 */
    var nLong = clamp01((d.avgMoves - 30) / 25);               /* 55 نقلة ← 1 */
    var nLoose = clamp01(d.sacPerGame / 3);                    /* ٣ قطع سايبة/مباراة ← 1 */
    var nAcc = acc == null ? 0.5 : clamp01((acc - 55) / 25);   /* 55% ← 0، 80% ← 1 */
    var nLowCaps = clamp01((12 - d.capPerGame) / 8);           /* 4 أكلات ← 1 */
    var nErr = d.errRate == null ? 0.5 : clamp01((d.errRate - 0.06) / 0.20); /* 6% ← 0، 26% ← 1 */
    var nTight = 1 - nLoose;

    var P = {
      aggr: 0.45 * nAggr + 0.25 * nCaps + 0.15 * nShort + 0.15 * nTight,
      def: 0.40 * (1 - nAggr) + 0.30 * nLong + 0.30 * nLowCaps,
      pos: 0.45 * nAcc + 0.25 * nLong + 0.15 * (1 - nCaps) + 0.15 * nTight,
      rnd: 0.55 * (1 - nAcc) + 0.30 * nLoose + 0.15 * nErr
    };
    var best = STYLE_ORDER[0], second = null;
    for (var i = 1; i < STYLE_ORDER.length; i++) {
      if (P[STYLE_ORDER[i]] > P[best]) best = STYLE_ORDER[i];
    }
    for (var j = 0; j < STYLE_ORDER.length; j++) {
      var k = STYLE_ORDER[j];
      if (k === best) continue;
      if (!second || P[k] > P[second]) second = k;
    }
    var gap = second ? (P[best] - P[second]) : 1;
    return {
      key: best, label: STYLES[best].label, scores: P, second: second,
      secondLabel: second ? STYLES[second].label : '', gap: gap,
      sure: gap >= 0.12
    };
  }

  function styleData() {
    var list = [];
    var g = all();
    for (var i = 0; i < g.length; i++) if (vsOpponent(g[i])) list.push(g[i]);
    var d = aggregate(list);
    /* لكل خصم على حدة: بس اللي ليه MIN_GROUP مباريات */
    var byName = {}, order = [];
    for (var j = 0; j < list.length; j++) {
      var nm = oppName(list[j]) || PHRASE('خصم');
      if (!byName[nm]) { byName[nm] = []; order.push(nm); }
      byName[nm].push(list[j]);
    }
    d.groups = [];
    for (var k = 0; k < order.length; k++) {
      var arr = byName[order[k]];
      if (arr.length < MIN_GROUP) continue;
      var sub = aggregate(arr);
      sub.name = order[k];
      d.groups.push(sub);
    }
    d.groups.sort(function (a, b) { return b.counted - a.counted; });
    d.groups = d.groups.slice(0, 4);
    return d;
  }

  /* ---------- الافتتاحيات ---------- */
  /* نفس قواعد js/opstats.js عشان الصفحتين ميتناقضوش */
  var OPEN_IDS = [
    { id: 'spanish', pre: ['e4', 'e5', 'Nf3', 'Nc6', 'Bb5'] },
    { id: 'italian', pre: ['e4', 'e5', 'Nf3', 'Nc6', 'Bc4'] },
    { id: 'sicilian', pre: ['e4', 'c5'] },
    { id: 'french', pre: ['e4', 'e6'] },
    { id: 'caro-kann', pre: ['e4', 'c6'] },
    { id: 'queens-gambit', pre: ['d4', 'd5', 'c4'] },
    { id: 'london', london: true },
    { id: 'kings-indian', pre: ['d4', 'Nf6', 'c4', 'g6'], noD5: true }
  ];

  function openIdFor(sans) {
    if (!sans || !sans.length) return '';
    for (var i = 0; i < OPEN_IDS.length; i++) {
      var rule = OPEN_IDS[i];
      if (rule.london) {
        if (sans[0] !== 'd4') continue;
        var head = sans.slice(0, 7);
        if (head.indexOf('c4') !== -1) continue;
        if (head.indexOf('Bf4') !== -1) return 'london';
        continue;
      }
      if (rule.noD5 && sans.slice(0, 6).indexOf('d5') !== -1) continue;
      var pre = rule.pre || [], ok = true;
      for (var k = 0; k < pre.length; k++) if (sans[k] !== pre[k]) { ok = false; break; }
      if (ok) return rule.id;
    }
    return '';
  }

  /* اسم الافتتاح: من جدول anplus لو موجود، وإلا تسمية بسيطة من أول نقلة */
  function openingName(sans) {
    if (window.AnPlus && AnPlus.openingOf) {
      var plies = [];
      for (var i = 0; i < Math.min(MAX_PLIES, sans.length); i++) plies.push({ san: sans[i] });
      var hit = null;
      try { hit = AnPlus.openingOf(plies); } catch (e) { hit = null; }
      if (hit && hit.ar) return hit.ar;
    }
    var first = sans[0] || '';
    if (first === 'e4') return 'بدايات e4';
    if (first === 'd4') return 'بدايات d4';
    if (first === 'c4') return 'البداية الإنجليزية';
    if (first === 'Nf3') return 'بداية ريتي';
    return 'بدايات تانية';
  }

  /* كل مباراة: الاسم + الجانب اللي لعبه */
  function openingData() {
    var g = all();
    var map = {}, order = [], total = 0;
    for (var i = 0; i < g.length; i++) {
      var rec = g[i];
      if (!hisGame(rec)) continue;
      if (!startsStandard(rec)) continue;
      var r = replay(rec);
      if (!r || r.plies.length < 2) continue;
      var sans = [];
      for (var k = 0; k < r.plies.length; k++) sans.push(r.plies[k].san);
      var name = openingName(sans);
      var oid = openIdFor(sans);
      var side = sideOf(rec);
      var res = resOf(rec);
      var b = map[name];
      if (!b) {
        b = map[name] = {
          name: name, id: oid,
          w: { games: 0, wins: 0, draws: 0, losses: 0, rate: 0 },
          b: { games: 0, wins: 0, draws: 0, losses: 0, rate: 0 },
          games: 0
        };
        order.push(b);
      }
      if (!b.id && oid) b.id = oid;
      var cell = b[side];
      cell.games++;
      b.games++;
      total++;
      if (res === 'win') cell.wins++;
      else if (res === 'loss') cell.losses++;
      else cell.draws++;
    }
    for (var j = 0; j < order.length; j++) {
      var row = order[j];
      ['w', 'b'].forEach(function (s) {
        var c = row[s];
        c.rate = c.games ? Math.round(c.wins * 100 / c.games) : 0;
      });
    }
    return { rows: order, total: total };
  }

  /* ---------- الرسم: كارت أسلوب الخصم ---------- */
  function badge(key, text) {
    return '<span class="rpk-badge rpk-b-' + esc(key) + '">' + esc(text || STYLES[key].label) + '</span>';
  }
  function metric(lab, val, note) {
    return '<div class="rpk-metric">' +
      '<span class="rpk-m-lab">' + esc(lab) + '</span>' +
      '<span class="rpk-m-val">' + esc(val) + '</span>' +
      (note ? '<span class="rpk-m-note">' + esc(note) + '</span>' : '') +
      '</div>';
  }

  function styleCard(d) {
    var thin = d.counted < MIN_GAMES;
    var st = STYLES[d.style.key];
    var head = '<div class="rpk-head">' +
      '<div class="rpk-head-txt">' +
      '<b>أسلوب خصومك</b>' +
      '<span class="rpk-sub">من ' + esc(gameWord(d.counted)) + ' ضد البوت / صاحبك / أونلاين — أرقام من سجلك، مفيش تخمين</span>' +
      '</div>' +
      (thin ? '<span class="rpk-badge rpk-b-thin">محتاج مباريات أكتر</span>' : badge(st.key)) +
      '</div>';

    if (!d.counted) {
      return el('<section class="rpk-card rpk-style" data-rpk="1">' + head +
        '<p class="rpk-empty">محتاج مباريات أكتر. العب ٣ مباريات على الأقل (ضد البوت أو مع صاحبك) وأنا أحلل أسلوب خصمك من نقلاتك.</p>' +
        '</section>');
    }

    var lead = thin
      ? 'الأرقام دي من ' + gameWord(d.counted) + ' بس، فالتصنيف لسه مبدئي. محتاج مباريات أكتر عشان يبقى معتبر.'
      : 'خصمك بيلعب ' + st.label + ': ' + st.when +
        (d.style.second && !d.style.sure
          ? ' (وقريب منه ' + d.style.secondLabel + '، فالفرق مش كبير.)'
          : '');

    var metrics = '<div class="rpk-metrics">' +
      metric('مباريات محسوبة', num(d.counted), 'من ' + num(d.games) + ' في السجل') +
      metric('نقلات هجومية', pct(d.aggrRate * 100), 'كش / أكل / تقدّم في نصه') +
      metric('تضحيات', d.sacPerGame.toFixed(1), 'قطعة ٣+ سايبة بلا حماية / مباراة') +
      metric('طول المباراة', num(d.avgMoves) + ' نقلة', 'المتوسط') +
      metric('الأكلات', d.capPerGame.toFixed(1), 'لكل مباراة') +
      metric('دقة نقلاته', d.acc != null ? pct(d.acc) : 'مش محسوبة',
        d.acc != null ? 'من تحليل ' + gameWord(d.accN) : 'افتح تحليل مباراة تتسجل') +
      '</div>';

    /* أسلوبه الحالي الأول (ونصيحته معاه)، وبعده التلاتة التانيين للمرجع */
    var order = [st.key];
    for (var pi = 0; pi < STYLE_ORDER.length; pi++) if (STYLE_ORDER[pi] !== st.key) order.push(STYLE_ORDER[pi]);
    var pats = '<div class="rpk-pats"><b class="rpk-pats-h">الأنماط الأربعة ونصيحة كل واحد</b>' +
      order.map(function (k) {
        var s = STYLES[k], on = k === st.key;
        return '<div class="rpk-pat' + (on ? ' on' : '') + '">' +
          '<span class="rpk-pat-name">' + esc(s.label) + (on ? ' ✓ أسلوبه' : '') + '</span>' +
          '<span class="rpk-pat-tip">' + esc(s.tip) + '</span>' +
          '</div>';
      }).join('') + '</div>';

    var groups = '';
    if (d.groups.length) {
      groups = '<div class="rpk-groups"><b class="rpk-groups-h">لكل خصم</b>' +
        d.groups.map(function (g) {
          var gs = STYLES[g.style.key];
          return '<div class="rpk-group">' +
            '<span class="rpk-g-name">' + esc(g.name) + '</span>' +
            badge(gs.key) +
            '<span class="rpk-g-meta">' + esc(gameWord(g.counted) + ' · هجومية ' + pct(g.aggrRate * 100) +
              (g.acc != null ? ' · دقة ' + pct(g.acc) : '')) + '</span>' +
            '</div>';
        }).join('') + '</div>';
    }

    var note = '<p class="rpk-note">التصنيف من الأرقام اللي فوق بقواعد ثابتة (نسبة النقلات الهجومية، التضحيات، طول المباراة، الأكلات، الدقة) — ' +
      'مفيش محرك شغال ولا تخمين. التضحية هنا = نقلته بتسيب قطعة (٣ نقاط أو أكتر) من غير حماية. ' +
      'الدقة بتتحسب بس لما تكون فتحت تحليل المباراة، وبتتحسب من نقلات الخصم.</p>';

    return el('<section class="rpk-card rpk-style" data-rpk="1">' + head +
      '<p class="rpk-lead">' + esc(lead) + '</p>' + metrics + pats + groups + note + '</section>');
  }

  /* ---------- الرسم: جدول الافتتاحيات ---------- */
  var state = { sort: 'games', side: 'all' };

  function rateClass(v) { return v >= 60 ? 'ok' : (v <= 40 ? 'bad' : ''); }

  function sortRows(rows, sort, key) {
    var out = rows.slice();
    var k = key === 'b' ? 'b' : 'w';
    out.sort(function (a, b) {
      if (sort === 'name') return a.name.localeCompare(b.name, 'ar');
      var av, bv;
      if (sort === 'win') { av = a[k].rate; bv = b[k].rate; }
      else if (sort === 'loss') { av = a[k].losses; bv = b[k].losses; }
      else { av = a[k].games; bv = b[k].games; }
      if (bv !== av) return bv - av;
      if (b[k].games !== a[k].games) return b[k].games - a[k].games;
      return a.name.localeCompare(b.name, 'ar');
    });
    return out;
  }

  function sideTable(rows, side, sort) {
    var key = side === 'b' ? 'b' : 'w';
    var label = key === 'b' ? 'لما تلعب أسود' : 'لما تلعب أبيض';
    var list = rows.filter(function (r) { return r[key].games > 0; });
    if (!list.length) {
      return '<div class="rpk-side"><h4 class="rpk-side-h">' + esc(label) + '<span class="rpk-side-n">مفيش مباريات</span></h4></div>';
    }
    var sorted = sortRows(list, sort, key);
    var games = 0, wins = 0;
    list.forEach(function (r) { games += r[key].games; wins += r[key].wins; });
    var total = games ? Math.round(wins * 100 / games) : 0;
    var body = sorted.map(function (r) {
      var c = r[key];
      return '<tr>' +
        '<th scope="row"><span class="rpk-name">' + esc(r.name) + '</span></th>' +
        '<td class="rpk-n">' + num(c.games) + '</td>' +
        '<td class="rpk-n ok">' + num(c.wins) + '</td>' +
        '<td class="rpk-n">' + num(c.draws) + '</td>' +
        '<td class="rpk-n bad">' + num(c.losses) + '</td>' +
        '<td class="rpk-n rpk-rate ' + rateClass(c.rate) + '">' + esc(pct(c.rate)) + '</td>' +
        '<td class="rpk-a">' + (r.id
          ? '<button class="rpk-try" data-rpk-open="' + esc(r.id) + '" data-rpk-name="' + esc(r.name) + '" ' +
            'aria-label="' + esc('جرّب الافتتاح: ' + r.name) + '" title="' + esc('جرّب الافتتاح: ' + r.name) + '">جرّب</button>'
          : '<span class="rpk-na" aria-hidden="true">—</span>') + '</td>' +
        '</tr>';
    }).join('');
    return '<div class="rpk-side">' +
      '<h4 class="rpk-side-h">' + esc(label) +
      '<span class="rpk-side-n">' + esc(gameWord(games) + ' · نسبة فوز ' + pct(total)) + '</span></h4>' +
      '<table class="rpk-tbl">' +
      '<colgroup><col class="rpk-c-name"><col class="rpk-c-n"><col class="rpk-c-r"><col class="rpk-c-r"><col class="rpk-c-r"><col class="rpk-c-p"><col class="rpk-c-a"></colgroup>' +
      '<thead><tr>' +
      '<th scope="col">الافتتاح</th>' +
      '<th scope="col">مباريات</th>' +
      '<th scope="col" class="ok">ف</th>' +
      '<th scope="col">ت</th>' +
      '<th scope="col" class="bad">خ</th>' +
      '<th scope="col">نسبة الفوز</th>' +
      '<th scope="col"><span class="rpk-sr">تجربة</span></th>' +
      '</tr></thead><tbody>' + body + '</tbody></table></div>';
  }

  function tablesHtml(data) {
    if (!data.total) {
      return '<p class="rpk-empty">محتاج مباريات أكتر. لسه مفيش مباراة محفوظة بتبدأ من الوضع الابتدائي، فمفيش افتتاحيات أعدها.</p>';
    }
    var rows = data.rows;
    var html = '';
    if (state.side === 'all' || state.side === 'w') html += sideTable(rows, 'w', state.sort);
    if (state.side === 'all' || state.side === 'b') html += sideTable(rows, 'b', state.sort);
    if (!html) html = '<p class="rpk-empty">مفيش مباريات على الجانب ده.</p>';
    return html;
  }

  function openingCard(data) {
    var thin = data.total < MIN_GAMES;
    var card = el('<section class="rpk-card rpk-openings" data-rpk="1">' +
      '<div class="rpk-head">' +
      '<div class="rpk-head-txt">' +
      '<b>إحصائيات الافتتاحيات</b>' +
      '<span class="rpk-sub">كل افتتاح لعبته: مباريات، فوز / تعادل / خسارة، ونسبة الفوز — مفصول بالأبيض والأسود</span>' +
      '</div>' +
      (thin ? '<span class="rpk-badge rpk-b-thin">محتاج مباريات أكتر</span>' : '<span class="rpk-badge rpk-b-n">' + esc(gameWord(data.total)) + '</span>') +
      '</div>' +
      '<div class="rpk-tools">' +
      '<label class="rpk-sort"><span>رتّب بـ</span>' +
      '<select id="rvSort" aria-label="ترتيب جدول الافتتاحيات">' +
      '<option value="games">الأكتر لعبًا</option>' +
      '<option value="win">أعلى نسبة فوز</option>' +
      '<option value="loss">أكتر خسارة</option>' +
      '<option value="name">الاسم (أ–ي)</option>' +
      '</select></label>' +
      '<div class="rpk-chips" role="group" aria-label="الجانب">' +
      '<button type="button" class="rpk-chip on" data-rpk-side="all">الاتنين</button>' +
      '<button type="button" class="rpk-chip" data-rpk-side="w">أبيض</button>' +
      '<button type="button" class="rpk-chip" data-rpk-side="b">أسود</button>' +
      '</div>' +
      '</div>' +
      '<div class="rpk-tables" id="rvTables">' + tablesHtml(data) + '</div>' +
      '<p class="rpk-note">الافتتاح بيتحدد من أول نقلات المباراة (أول ١٢ نقلة)، فالتصنيف تقريبي وممكن افتتاح قريب يتحسب مع التاني. ' +
      'المباريات اللي بتبدأ من وضع مش ابتدائي (زي المراحل) مش داخلة في الجدول. ' +
      '«جرّب» بيفتح لوحة الافتتاح على وضع اللعب (انت اللي بتلعب النقلات). ' +
      'الافتتاحات اللي مش في قسم «الفتحات» مالهاش زرار تجربة.</p>' +
      '</section>');

    var box = card.querySelector('#rvTables');
    var sel = card.querySelector('#rvSort');
    sel.value = state.sort;
    sel.addEventListener('change', function () {
      state.sort = sel.value;
      click();
      box.innerHTML = tablesHtml(data);
    });
    card.querySelectorAll('[data-rpk-side]').forEach(function (b) {
      b.addEventListener('click', function () {
        state.side = b.getAttribute('data-rpk-side');
        click();
        card.querySelectorAll('[data-rpk-side]').forEach(function (x) {
          x.classList.toggle('on', x === b);
        });
        box.innerHTML = tablesHtml(data);
      });
    });
    card.addEventListener('click', function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest('[data-rpk-open]') : null;
      if (!btn) return;
      tryOpening(btn.getAttribute('data-rpk-open'));
    });
    return card;
  }

  /* ---------- «جرّب الافتتاح»: لوحة الافتتاح على وضع اللعب ---------- */
  function tryOpening(id) {
    if (!id) return;
    click();
    var hash = '#/openings/' + id;
    if (location.hash === hash) {
      if (window.Openings && Openings.render) { try { Openings.render(id); } catch (e) {} }
    } else {
      go(hash);
    }
    /* تبويب «تدرّب» = وضع اللعب: انت اللي بتلعب نقلات الافتتاح */
    var n = 0;
    (function poke() {
      var tab = document.querySelector('.op-tab[data-mode="drill"]');
      if (tab) { try { tab.click(); } catch (e) {} return; }
      if (++n > 16) return;
      setTimeout(poke, 70);
    })();
  }

  /* ---------- التوصيل بالصفحة ---------- */
  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0];
  }

  function mount() {
    var v = view();
    if (!v) return;
    if (v.querySelector('[data-rpk="1"]')) return;   /* اتركها زي ما هي لو مرسومة */
    var page = v.querySelector('.page') || v;
    if (!page) return;
    var style, opens;
    try { style = styleCard(styleData()); } catch (e) { style = null; if (window.console) console.error('rivalpacks/style', e); }
    try { opens = openingCard(openingData()); } catch (e) { opens = null; if (window.console) console.error('rivalpacks/openings', e); }
    if (style) page.appendChild(style);
    if (opens) page.appendChild(opens);
  }

  function boot() {
    if (window.App && App.render && !App._rvPatched) {
      App._rvPatched = true;
      var orig = App.render;
      App.render = function () {
        var r = orig.apply(App, arguments);
        if (routeName() === 'stats') {
          try { mount(); } catch (e) { if (window.console) console.error('rivalpacks', e); }
        }
        return r;
      };
    }
    /* أول تحميل على #/stats: App.render اتنفذ قبل التوصيل */
    if (routeName() === 'stats') {
      try { mount(); } catch (e) { if (window.console) console.error('rivalpacks', e); }
    }
  }

  window.RivalPacks = {
    style: styleData,
    openings: openingData,
    classify: classify,
    styles: STYLES,
    mount: mount
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
