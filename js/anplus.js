/* ============================================================================
   anplus — طبقة تحليل إضافية لصفحة تحليل المباراة (js/analysis.js) من برّه.
   الملف ده بيقرأ اللي التحليل بيحفظه مع المباراة (rec.analysis) واللي المحرك
   بيبعته وهو شغال (Analysis.job)، ومابيلمسش أي ملف من ملفات الموقع: كل حاجة
   بتتضاف جوه الصفحة بعد ما التحليل يرسمها.
   فيه: رسم بياني للأفضلية، اسم الافتتاح، تصنيف «نقلة رائعة» (!!)، ملخص
   الكوتش، علامات ملوّنة في قائمة النقلات، وزرار ينسخ ملخص عربي.
   مفيش أي طلب شبكة ولا مكتبة خارجية: الرسم SVG مكتوب بإيدنا.
   ========================================================================== */
(function () {
  'use strict';

  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var MATE_BASE = 9000;

  /* ---------- الكلام ---------- */
  var T = {
    ar: {
      opening: 'الافتتاح',
      openingNone: 'مفيش مطابقة لاسم افتتاح معروف',
      graphTitle: 'الأفضلية على مدار الماتش',
      graphSub: 'منحنى تقييم المحرك — دوس على أي نقطة تنقلك للنقلة',
      whiteUp: 'الأعلى = الأبيض أحسن',
      coachTitle: 'ملخص الكوتش',
      coachWait: 'بيحلل الماتش… الملخص بيظهر أول ما التحليل يخلص.',
      worst: 'أكبر غلطة',
      pattern: 'نمط متكرر',
      best: 'أحسن حاجة عملتها',
      noWorst: 'مفيش غلطة كبيرة في الماتش — لعب نضيف.',
      noPattern: 'مفيش نوع غلط بيتكرر عندك.',
      noBest: 'لسه مفيش نقلة مميزة تتسجل.',
      moveWord: 'النقلة',
      betterWas: 'والأحسن كان',
      dropWord: 'فارق {n}%',
      brilliant: 'نقلة رائعة',
      brilliantCount: 'نقلات رائعة',
      copy: 'انسخ ملخص التحليل',
      copied: 'الملخص اتنسخ',
      copyFail: 'مش قادر أنسخ — حدد النص وانسخه بإيدك',
      copyNeed: 'الملخص بيجهز أول ما التحليل يخلص',
      sumTitle: 'ملخص التحليل',
      sumResult: 'النتيجة',
      sumAcc: 'الدقة',
      sumErr: 'الأخطاء',
      sumWorst: 'أكبر غلطة',
      sumOpening: 'الافتتاح',
      sumBril: 'نقلات رائعة',
      you: 'أنت',
      opp: 'الخصم',
      blunders: 'فادحة',
      mistakes: 'غلطات',
      inacc: 'عادية',
      against: 'ضد',
      k_e: 'ممتازة', k_g: 'جيدة', k_i: 'عادية', k_m: 'غلطة', k_b: 'غلطة فادحة', k_br: 'رائعة',
      f_hang: 'سيبت قطع من غير حماية',
      f_misscapture: 'فاتك أكل مجاني',
      f_lose: 'خسرت قطع في مقايضة غلط',
      times: '{n} مرات',
      evalWord: 'التقييم',
      ariaGraph: 'رسم بياني لتقييم المحرك على مدار المباراة'
    },
    en: {
      opening: 'Opening',
      openingNone: 'No known opening matched',
      graphTitle: 'Advantage over the game',
      graphSub: 'Engine evaluation curve — tap a point to jump to that move',
      whiteUp: 'Higher = better for White',
      coachTitle: 'Coach summary',
      coachWait: 'Analysing... the summary appears when the review finishes.',
      worst: 'Biggest mistake',
      pattern: 'Repeated pattern',
      best: 'Your best moment',
      noWorst: 'No big mistake in this game - clean play.',
      noPattern: 'No mistake type repeats.',
      noBest: 'No standout move yet.',
      moveWord: 'Move',
      betterWas: 'best was',
      dropWord: '{n}% swing',
      brilliant: 'Brilliant move',
      brilliantCount: 'Brilliant moves',
      copy: 'Copy the review summary',
      copied: 'Summary copied',
      copyFail: 'Could not copy - select the text and copy it',
      copyNeed: 'The summary is ready when the review is',
      sumTitle: 'Game review summary',
      sumResult: 'Result',
      sumAcc: 'Accuracy',
      sumErr: 'Mistakes',
      sumWorst: 'Biggest mistake',
      sumOpening: 'Opening',
      sumBril: 'Brilliant moves',
      you: 'you',
      opp: 'opponent',
      blunders: 'blunders',
      mistakes: 'mistakes',
      inacc: 'inaccuracies',
      against: 'against',
      k_e: 'Excellent', k_g: 'Good', k_i: 'Inaccuracy', k_m: 'Mistake', k_b: 'Blunder', k_br: 'Brilliant',
      f_hang: 'left pieces undefended',
      f_misscapture: 'missed a free capture',
      f_lose: 'lost material in a bad trade',
      times: '{n} times',
      evalWord: 'Eval',
      ariaGraph: 'Engine evaluation graph for the game'
    }
  };

  function lang() {
    try { return (window.I18N && I18N.getLang && I18N.getLang()) || 'ar'; } catch (e) { return 'ar'; }
  }
  function L(k, p) {
    var code = lang();
    var row = T[code] || T.ar;
    var s = row[k] != null ? row[k] : (T.ar[k] != null ? T.ar[k] : k);
    if (p) s = s.replace(/\{(\w+)\}/g, function (m, key) { return p[key] != null ? p[key] : m; });
    return s;
  }
  function esc(s) { return window.App && App.esc ? App.esc(s) : String(s == null ? '' : s); }
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }

  /* ---------- المباراة كمواضع (نفس طريقة analysis.js) ---------- */
  function rebuild(rec) {
    var c = new Chess();
    try { c.load((rec && rec.startFen) || START); } catch (e) { try { c.load(START); } catch (e2) {} }
    var out = [];
    (rec && rec.moves ? rec.moves : []).forEach(function (m) {
      var before = c.fen();
      var mv = null;
      try { mv = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) {}
      if (!mv) return;
      out.push({
        san: mv.san, from: mv.from, to: mv.to, color: mv.color,
        fenBefore: before, fenAfter: c.fen()
      });
    });
    return out;
  }

  var MAT = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  function material(fen, color) {
    var c = new Chess(), sum = 0;
    try { c.load(fen); } catch (e) { return 0; }
    var rows = c.board();
    for (var r = 0; r < 8; r++) {
      for (var k = 0; k < 8; k++) {
        var cell = rows[r][k];
        if (cell && cell.color === color) sum += MAT[cell.type] || 0;
      }
    }
    return sum;
  }

  /* ---------- التقييمات: نفس تعبئة analysis.js ---------- */
  function evPack(e, whiteToMove) {
    if (!e) return null;
    if (e.mate != null && e.mate !== 0) {
      var m = whiteToMove ? e.mate : -e.mate;
      return (m > 0 ? 1 : -1) * (MATE_BASE - Math.min(Math.abs(m), 800));
    }
    var cp = e.cp == null ? 0 : e.cp;
    var v = whiteToMove ? cp : -cp;
    return Math.max(-4000, Math.min(4000, Math.round(v)));
  }
  function isMateFor(v, color) {
    if (v == null || Math.abs(v) < 8000) return false;
    return (v > 0) === (color === 'w');
  }
  function evText(v) {
    if (v == null) return '';
    if (Math.abs(v) >= 8000) {
      var m = MATE_BASE - Math.abs(v);
      return (v > 0 ? '+' : '−') + 'M' + m;
    }
    var x = v / 100;
    return (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(2);
  }
  /* نسبة فوز الأبيض 0..100 من التقييم المخزّن */
  function whiteShare(v) {
    if (v == null) return 50;
    if (Math.abs(v) >= 8000) return v > 0 ? 100 : 0;
    return 100 / (1 + Math.exp(-0.00368208 * Math.max(-2000, Math.min(2000, v))));
  }
  function sideOf(fen) { return (String(fen).split(' ')[1] === 'b') ? 'b' : 'w'; }
  /* جدول أسماء الافتتاحيات: أطول مطابقة لبادئة نقلات المباراة (SAN)، لحد 12 نقلة.
     [النقلات، الاسم بالعربي، الاسم بالإنجليزي] — مفيش أي طلب شبكة، كله مدمج هنا. */
  var OPENS = [
    ['e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O', 'الفتحة الإسبانية: فرع مورفي', 'Ruy Lopez: Morphy Defence'],
    ['e4 e5 Nf3 Nc6 Bb5 a6', 'الفتحة الإسبانية: الدفاع المورفي', 'Ruy Lopez: Morphy Defence'],
    ['e4 e5 Nf3 Nc6 Bb5 Nf6', 'الفتحة الإسبانية: دفاع برلين', 'Ruy Lopez: Berlin Defence'],
    ['e4 e5 Nf3 Nc6 Bb5', 'الفتحة الإسبانية', 'Ruy Lopez'],
    ['e4 e5 Nf3 Nc6 Bc4 Bc5 b4', 'جامبت إيفانز', 'Evans Gambit'],
    ['e4 e5 Nf3 Nc6 Bc4 Bc5 c3', 'الإيطالية: الهادئة الصغيرة', 'Giuoco Pianissimo'],
    ['e4 e5 Nf3 Nc6 Bc4 Bc5', 'الفتحة الإيطالية: الهادئة', 'Giuoco Piano'],
    ['e4 e5 Nf3 Nc6 Bc4 Nf6', 'الإيطالية: دفاع الحصانين', 'Two Knights Defence'],
    ['e4 e5 Nf3 Nc6 Bc4', 'الفتحة الإيطالية', 'Italian Game'],
    ['e4 e5 Nf3 Nc6 d4', 'الفتحة الاسكتلندية', 'Scotch Game'],
    ['e4 e5 Nf3 Nc6 Nc3', 'الافتتاح الرباعي', 'Four Knights Game'],
    ['e4 e5 Nf3 Nc6', 'الافتتاح المفتوح', 'Open Game'],
    ['e4 e5 Nf3 Nf6', 'الفتحة الروسية', 'Petrov Defence'],
    ['e4 e5 Nf3 d6', 'الدفاع الفيلدوري', 'Philidor Defence'],
    ['e4 e5 Nf3', 'الافتتاح المفتوح: تطوير الحصان', 'King\'s Knight Opening'],
    ['e4 e5 Nc3', 'افتتاح فيينا', 'Vienna Game'],
    ['e4 e5 f4', 'جامبت الملك', 'King\'s Gambit'],
    ['e4 e5 Bc4', 'افتتاح الفيل', 'Bishop\'s Opening'],
    ['e4 e5 Qh5', 'هجوم الوزير المبكر', 'Wayward Queen Attack'],
    ['e4 e5', 'الافتتاح المفتوح', 'Open Game'],
    ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6', 'الصقلية: فرع الناجدورف', 'Sicilian: Najdorf'],
    ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6', 'الصقلية: التنين', 'Sicilian: Dragon'],
    ['e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6', 'الصقلية: التنين السريع', 'Sicilian: Accelerated Dragon'],
    ['e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6', 'الصقلية: الفرع المفتوح', 'Sicilian: Open Variation'],
    ['e4 c5 Nf3 Nc6 d4', 'الصقلية: الفرع المفتوح', 'Sicilian: Open'],
    ['e4 c5 Nf3 d6', 'الصقلية: فرع d6', 'Sicilian: d6 Variation'],
    ['e4 c5 Nf3 e6', 'الصقلية: فرع e6', 'Sicilian: e6 Variation'],
    ['e4 c5 Nf3 Nc6', 'الصقلية: القديمة', 'Sicilian: Old Sicilian'],
    ['e4 c5 Nc3', 'الصقلية المغلقة', 'Sicilian: Closed'],
    ['e4 c5 c3', 'الصقلية: ألابين', 'Sicilian: Alapin'],
    ['e4 c5 d4', 'الصقلية: جامبت سميث-مورا', 'Sicilian: Smith-Morra Gambit'],
    ['e4 c5', 'الدفاع الصقلي', 'Sicilian Defence'],
    ['e4 e6 d4 d5', 'الدفاع الفرنسي', 'French Defence'],
    ['e4 e6', 'الدفاع الفرنسي', 'French Defence'],
    ['e4 c6 d4 d5', 'الدفاع الكارو-كان', 'Caro-Kann Defence'],
    ['e4 c6', 'الدفاع الكارو-كان', 'Caro-Kann Defence'],
    ['e4 d5', 'الدفاع الاسكندنافي', 'Scandinavian Defence'],
    ['e4 Nf6', 'دفاع أليخين', 'Alekhine Defence'],
    ['e4 d6', 'الدفاع البيركي', 'Pirc Defence'],
    ['e4 g6', 'الدفاع الحديث', 'Modern Defence'],
    ['e4', 'افتتاح بيدق الملك', 'King\'s Pawn Opening'],
    ['d4 d5 c4 e6', 'جامبت الوزير المرفوض', 'Queen\'s Gambit Declined'],
    ['d4 d5 c4 c6', 'الدفاع السلافي', 'Slav Defence'],
    ['d4 d5 c4 dxc4', 'جامبت الوزير المقبول', 'Queen\'s Gambit Accepted'],
    ['d4 d5 c4', 'جامبت الوزير', 'Queen\'s Gambit'],
    ['d4 d5 Bf4', 'نظام لندن', 'London System'],
    ['d4 d5 Nf3 Nf6 Bf4', 'نظام لندن', 'London System'],
    ['d4 d5', 'الافتتاح المغلق', 'Closed Game'],
    ['d4 Nf6 c4 g6 Nc3 Bg7', 'الدفاع الهندي الملكي', 'King\'s Indian Defence'],
    ['d4 Nf6 c4 e6 Nc3 Bb4', 'الدفاع النيمزوي الهندي', 'Nimzo-Indian Defence'],
    ['d4 Nf6 c4 e6 Nf3 b6', 'الدفاع الهندي الوزيري', 'Queen\'s Indian Defence'],
    ['d4 Nf6 c4 c5 d5', 'الدفاع البنوني', 'Benoni Defence'],
    ['d4 Nf6 c4 e6', 'الدفاعات الهندية', 'Indian Defence'],
    ['d4 Nf6 Bf4', 'نظام لندن', 'London System'],
    ['d4 Nf6', 'الدفاع الهندي', 'Indian Defence'],
    ['d4 f5', 'الدفاع الهولندي', 'Dutch Defence'],
    ['d4', 'افتتاح بيدق الوزير', 'Queen\'s Pawn Opening'],
    ['c4 e5', 'الإنجليزية: الصقلية المعكوسة', 'English: Reversed Sicilian'],
    ['c4', 'الافتتاح الإنجليزي', 'English Opening'],
    ['Nf3 d5 g3', 'هجوم الهندي الملكي', 'King\'s Indian Attack'],
    ['Nf3 d5', 'افتتاح ريتي', 'Réti Opening'],
    ['b3', 'افتتاح نيمزوفيتش-لارسن', 'Nimzo-Larsen Attack'],
    ['f4', 'افتتاح بيرد', 'Bird\'s Opening'],
    ['b4', 'الافتتاح البولندي', 'Polish Opening'],
    ['g3', 'افتتاح بينكو', 'Benko Opening'],
    ['Nc3', 'افتتاح دنست', 'Dunst Opening']
  ];

  /* ---------- اسم الافتتاح: أطول بادئة من أول 12 نقلة ---------- */
  function openingOf(plies) {
    var sans = [];
    for (var i = 0; i < Math.min(12, plies.length); i++) sans.push(plies[i].san);
    if (!sans.length) return null;
    var best = null, bestLen = 0;
    for (var j = 0; j < OPENS.length; j++) {
      var line = OPENS[j][0].split(' ');
      if (line.length > sans.length || line.length <= bestLen) continue;
      var ok = true;
      for (var k = 0; k < line.length; k++) {
        if (line[k] !== sans[k]) { ok = false; break; }
      }
      if (ok) { best = OPENS[j]; bestLen = line.length; }
    }
    if (!best) return null;
    return { ar: best[1], en: best[2], plies: bestLen };
  }

  /* ---------- «نقلة رائعة» (!!) ----------
     النقلة لازم تكون أحسن نقلة عند المحرك (فارق 0) وواحدة من التلاتة:
     (١) تضحية: القطعة اللي اتحركت وقفت في مربع ممكن يتاكل بقطعة أرخص، ومفيش
         حماية أرخص من اللي بيهددها، أو (٢) اللاعب خسر مادة فعلًا بعد رد
         الخصم اللي جه في المباراة، أو (٣) النقلة دي وصلت لطريق مات محسوب.
     كل ده من بيانات التحليل المحفوظة والرقعة — مفيش تخمين ولا محرك تاني. */
  var PVAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  function offersPiece(ply) {
    var c = new Chess();
    try { c.load(ply.fenAfter); } catch (e) { return false; }
    var pc = c.get(ply.to);
    if (!pc) return false;
    var mine = PVAL[pc.type] || 0;
    if (mine < 3) return false;
    var other = ply.color === 'w' ? 'b' : 'w';
    var atk = [], def = [];
    try { atk = c.attackers(ply.to, other) || []; } catch (e) {}
    if (!atk.length) return false;
    var cheapest = 99, cheapestDef = 99;
    atk.forEach(function (s) {
      var a = c.get(s);
      if (!a || a.type === 'k') return;   /* الملك مش «أرخص قطعة» بتاكل */
      cheapest = Math.min(cheapest, PVAL[a.type] || 0);
    });
    if (cheapest >= mine) return false;
    try { def = c.attackers(ply.to, ply.color) || []; } catch (e) {}
    def.forEach(function (s) {
      if (s === ply.to) return;
      var d = c.get(s);
      if (d) cheapestDef = Math.min(cheapestDef, PVAL[d.type] || 0);
    });
    if (def.length && cheapestDef <= cheapest) return false;
    return true;
  }

  /* مادة فعلية اتضاعت بعد رد الخصم اللي اتلعب في المباراة، والقطعة اللي
     اتحركت هي نفسها اللي اتاكلت (يعني التضحية اتنفذت فعلًا) */
  function gaveMaterial(plies, i, color) {
    var next = plies[i + 1];
    if (!next) return false;
    var c = new Chess();
    try { c.load(next.fenAfter); } catch (e) { return false; }
    var pc = c.get(plies[i].to);
    if (pc && pc.color === color) return false;
    return (material(plies[i].fenBefore, color) - material(next.fenAfter, color)) >= 1.5;
  }

  function brilliantSet(rows, plies, evs) {
    var set = {};
    for (var i = 0; i < plies.length; i++) {
      var r = rows[i];
      if (!r || !r.k || r.k !== 'e' || (r.d || 0) !== 0) continue;
      var p = plies[i];
      var keep = r.wa == null ? 50 : r.wa;
      var sac = offersPiece(p) || gaveMaterial(plies, i, p.color);
      var mate = isMateFor(evs[i + 1], p.color) && !isMateFor(evs[i], p.color);
      if (sac && keep >= 45) set[i] = 'sac';
      else if (mate) set[i] = 'mate';
    }
    return set;
  }

  /* ---------- ملخص الكوتش: ٣ نقاط من بيانات التحليل ---------- */
  function moveLabel(i) {
    return (Math.floor(i / 2) + 1) + (i % 2 ? '…' : '.');
  }
  function kindLabel(k) { return L('k_' + k); }
  function bestSanOf(row, ply) {
    if (!row || !row.bu || row.bu.length < 4) return '';
    var c = new Chess(), mv = null;
    try { c.load(ply.fenBefore); } catch (e) { return ''; }
    try { mv = c.move({ from: row.bu.slice(0, 2), to: row.bu.slice(2, 4), promotion: row.bu.slice(4, 5) || 'q' }); } catch (e) { return ''; }
    return mv ? mv.san : '';
  }

  function coachModel(rec, plies, rows, evs, bril) {
    var me = rec && rec.playerColor === 'b' ? 'b' : 'w';
    var out = { me: me, worst: null, pattern: null, best: null, brils: [] };

    for (var i = 0; i < plies.length; i++) {
      var r = rows[i];
      if (!r || !r.k || plies[i].color !== me) continue;
      if (bril[i]) out.brils.push(i);
      var d = r.d || 0;
      if (d >= 5 && (!out.worst || d > out.worst.d)) {
        out.worst = { i: i, d: d, san: plies[i].san, kind: r.k, best: bestSanOf(r, plies[i]) };
      }
      if (d <= 2 && r.k === 'e') {
        var a = r.a == null ? 100 : r.a;
        /* النقلة الرائعة تسبق أي نقلة تانية، وبعد كده الأعلى دقة، وبعد كده الأحدث */
        var score = (bril[i] ? 1000 : 0) + a + i / 1000;
        if (!out.best || score > out.best.score) {
          out.best = { i: i, san: plies[i].san, a: a, bril: !!bril[i], kind: r.k, score: score };
        }
      }
    }
    if (!out.best && out.brils.length) {
      var bi = out.brils[0];
      out.best = { i: bi, san: plies[bi].san, a: 100, bril: true, kind: 'e' };
    }

    /* النمط المتكرر: نفس نوع الخطأ اللي بيتكرر في نقلات اللاعب */
    var counts = {}, top = null;
    for (var j = 0; j < plies.length; j++) {
      var rr = rows[j];
      if (!rr || !rr.k || plies[j].color !== me) continue;
      if (!rr.f) continue;
      counts[rr.f] = (counts[rr.f] || 0) + 1;
    }
    for (var key in counts) {
      if (counts[key] >= 2 && (!top || counts[key] > top.n)) top = { f: key, n: counts[key] };
    }
    if (top) out.pattern = { f: top.f, n: top.n };
    return out;
  }

  /* ---------- نص الملخص اللي بيتنسخ ---------- */
  function summaryText(rec, data, plies, rows, coach, open, bril) {
    var me = coach.me, other = me === 'w' ? 'b' : 'w';
    var acc = (data && data.acc) || {};
    var cnt = (data && data.cnt && data.cnt[me]) || {};
    var res = window.History ? History.resultKey(rec.outcome) : 'draw';
    var resTxt = res === 'win' ? 'فوز' : res === 'lose' ? 'خسارة' : 'تعادل';
    var opp = window.History ? History.opponentText(rec) : '';
    var lines = [];
    lines.push('ملخص التحليل — ' + resTxt + ' ' + L('against') + ' ' + opp + '.');
    var accLine = L('sumAcc') + ': ' + L('you') + ' ' + (acc[me] != null ? Math.round(acc[me]) + '%' : '—') +
      ' — ' + L('opp') + ' ' + (acc[other] != null ? Math.round(acc[other]) + '%' : '—') + '.';
    lines.push(accLine);
    lines.push(L('sumErr') + ': ' + (cnt.blunder || 0) + ' ' + L('blunders') + '، ' +
      (cnt.mistake || 0) + ' ' + L('mistakes') + '، ' + (cnt.inaccuracy || 0) + ' ' + L('inacc') + '.');
    if (coach.worst) {
      var w = coach.worst;
      lines.push(L('sumWorst') + ': ' + L('moveWord') + ' ' + moveLabel(w.i) + ' ' + w.san +
        (w.best ? ' (' + L('betterWas') + ' ' + w.best + ')' : '') + '.');
    }
    var nb = 0;
    for (var b in bril) if (bril[b] && plies[+b] && plies[+b].color === me) nb++;
    if (nb) lines.push(L('sumBril') + ': ' + nb + '.');
    lines.push(L('sumOpening') + ': ' + (open ? open.ar + ' (' + open.en + ')' : L('openingNone')) + '.');
    return lines.join('\n');
  }

  /* ---------- الرسم البياني ---------- */
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }

  function drawGraph(st) {
    var box = st.graphBody;
    if (!box) return;
    var n = st.plies.length;
    var W = Math.max(240, Math.round(box.clientWidth || 340));
    var H = W < 460 ? 94 : 122;
    var padL = 7, padR = 7, padT = 9, padB = 17;
    var iw = W - padL - padR, ih = H - padT - padB;
    var base = padT + ih;
    var x = function (i) { return padL + (n ? iw * i / n : 0); };
    var y = function (v) { return padT + ih * (1 - whiteShare(v) / 100); };

    var svg = svgEl('svg', {
      viewBox: '0 0 ' + W + ' ' + H, width: '100%', height: H,
      class: 'anp-svg', role: 'img', 'aria-label': L('ariaGraph')
    });

    svg.appendChild(svgEl('rect', { x: 0, y: 0, width: W, height: H, class: 'anp-bg', rx: 8 }));
    [25, 50, 75].forEach(function (p) {
      var yy = padT + ih * (1 - p / 100);
      svg.appendChild(svgEl('line', { x1: padL, y1: yy, x2: W - padR, y2: yy, class: 'anp-grid' + (p === 50 ? ' mid' : '') }));
    });

    /* خط التقييم + المساحة تحته، مقسومين لقطع متصلة (التحليل ممكن يكون لسه شغال) */
    var segs = [], cur = null;
    for (var i = 0; i <= n; i++) {
      var v = st.evs[i];
      if (v == null) { cur = null; continue; }
      if (!cur) { cur = []; segs.push(cur); }
      cur.push([x(i), y(v)]);
    }
    segs.forEach(function (seg) {
      if (!seg.length) return;
      var d = 'M' + seg[0][0].toFixed(1) + ' ' + seg[0][1].toFixed(1);
      for (var j = 1; j < seg.length; j++) d += ' L' + seg[j][0].toFixed(1) + ' ' + seg[j][1].toFixed(1);
      var area = d + ' L' + seg[seg.length - 1][0].toFixed(1) + ' ' + base + ' L' + seg[0][0].toFixed(1) + ' ' + base + ' Z';
      svg.appendChild(svgEl('path', { d: area, class: 'anp-area' }));
      svg.appendChild(svgEl('path', { d: d, class: 'anp-line' }));
    });

    /* نقط النقلات: ألوان التصنيف */
    for (var k = 0; k < n; k++) {
      var row = st.rows[k], vv = st.evs[k + 1];
      if (vv == null) continue;
      if (st.bril[k]) {
        var bc = svgEl('circle', { cx: x(k + 1), cy: y(vv), r: 3.4, class: 'anp-pt k-bril' });
        svg.appendChild(bc);
      } else if (row && row.k && (row.k === 'b' || row.k === 'm' || row.k === 'i')) {
        var cls = row.k === 'b' ? 'k-b' : row.k === 'm' ? 'k-m' : 'k-i';
        svg.appendChild(svgEl('circle', { cx: x(k + 1), cy: y(vv), r: 2.2, class: 'anp-pt ' + cls }));
      }
    }

    /* النقلة الحالية */
    var px = x(st.pos);
    st.curLine = svgEl('line', { x1: px, y1: padT - 4, x2: px, y2: base, class: 'anp-cur-line' });
    st.curDot = svgEl('circle', { cx: px, cy: y(st.evs[st.pos]), r: 4, class: 'anp-cur-dot' });
    svg.appendChild(st.curLine);
    svg.appendChild(st.curDot);

    /* أرقام النقلات على المحور: أرقام النقلات الكاملة بس (2، 4، 6…) */
    var moves = Math.ceil(n / 2);
    var stride = Math.max(1, Math.ceil(moves / Math.max(2, Math.floor(iw / 46))));
    for (var mv = stride; mv <= moves; mv += stride) {
      var tx = x(Math.min(n, mv * 2));
      var lbl = svgEl('text', { x: tx, y: H - 4, class: 'anp-lab', 'text-anchor': 'middle' });
      lbl.textContent = String(mv);
      svg.appendChild(lbl);
    }

    /* مساحات الضغط: كل نقطة بتوديك للنقلة بتاعتها */
    var cw = n ? iw / n : iw;
    for (var h = 0; h <= n; h++) {
      var rect = svgEl('rect', {
        x: Math.max(0, x(h) - cw / 2), y: 0, width: Math.max(6, cw), height: H,
        class: 'anp-hit', 'data-at': h
      });
      var tip = svgEl('title');
      var ply = h > 0 ? st.plies[h - 1] : null;
      tip.textContent = ply
        ? L('moveWord') + ' ' + moveLabel(h - 1) + ' ' + ply.san +
          (st.evs[h] != null ? ' — ' + L('evalWord') + ' ' + evText(st.evs[h]) : '')
        : L('moveWord') + ' 0';
      rect.appendChild(tip);
      rect.addEventListener('click', function () {
        var at = +this.getAttribute('data-at');
        jump(st, at);
      });
      svg.appendChild(rect);
    }

    box.innerHTML = '';
    box.appendChild(svg);
  }

  function jump(st, at) {
    var wrap = st.wrap;
    if (!wrap) return;
    if (at <= 0) {
      var first = wrap.querySelector('#anFirst');
      if (first) first.click();
      return;
    }
    var row = wrap.querySelector('.arow[data-i="' + (at - 1) + '"]');
    if (row) row.click();
  }

  function paintCursor(st) {
    if (!st.curLine || !st.curDot) return;
    var on = st.wrap.querySelector('.arow.on');
    var pos = on ? (+on.dataset.i + 1) : 0;
    st.pos = Math.max(0, Math.min(st.plies.length, pos));
    var n = st.plies.length;
    var W = Math.max(240, Math.round(st.graphBody.clientWidth || 340));
    var H = W < 460 ? 94 : 122;
    var padL = 7, padR = 7, padT = 9, padB = 17;
    var iw = W - padL - padR, ih = H - padT - padB;
    var px = padL + (n ? iw * st.pos / n : 0);
    var v = st.evs[st.pos];
    var yy = padT + ih * (1 - whiteShare(v) / 100);
    st.curLine.setAttribute('x1', px);
    st.curLine.setAttribute('x2', px);
    st.curDot.setAttribute('cx', px);
    st.curDot.setAttribute('cy', yy);
  }

  /* ---------- بناء الحتت الجديدة جوه صفحة التحليل ---------- */
  function makeOpening(st, host) {
    var box = el('div', 'anp-open');
    box.innerHTML = '<span class="anp-open-lab">' + esc(L('opening')) + '</span>' +
      '<b class="anp-open-ar">' + esc(st.open ? st.open.ar : L('openingNone')) + '</b>' +
      (st.open ? '<span class="anp-open-en">' + esc(st.open.en) + '</span>' : '');
    host.appendChild(box);
    st.openBox = box;
  }

  function makeCoach(st, host) {
    var sec = el('section', 'anp-coach');
    sec.innerHTML = '<div class="anp-coach-head">' +
      '<span class="anp-coach-title">' + esc(L('coachTitle')) + '</span>' +
      '<button type="button" class="anp-copy" disabled>' + esc(L('copy')) + '</button>' +
      '</div>' +
      '<ol class="anp-points"><li class="anp-wait">' + esc(L('coachWait')) + '</li></ol>';
    host.insertBefore(sec, host.querySelector('#anList'));
    st.coachBox = sec;
    st.copyBtn = sec.querySelector('.anp-copy');
    st.copyBtn.addEventListener('click', function () { copySummary(st); });
  }

  function paintCoach(st) {
    if (!st.coachBox) return;
    var ol = st.coachBox.querySelector('.anp-points');
    var c = st.coach;
    if (!st.data || !c) {
      ol.innerHTML = '<li class="anp-wait">' + esc(L('coachWait')) + '</li>';
      if (st.copyBtn) st.copyBtn.disabled = true;
      return;
    }
    var items = [];
    if (c.worst) {
      items.push('<li class="anp-p anp-p-worst"><b>' + esc(L('worst')) + '</b><span>' +
        esc(L('moveWord') + ' ' + moveLabel(c.worst.i) + ' ' + c.worst.san + ' — ' + kindLabel(c.worst.kind) +
          ' (' + L('dropWord', { n: Math.round(c.worst.d) }) + ')' +
          (c.worst.best ? ' · ' + L('betterWas') + ' ' + c.worst.best : '')) +
        '</span></li>');
    } else {
      items.push('<li class="anp-p anp-p-worst"><b>' + esc(L('worst')) + '</b><span>' + esc(L('noWorst')) + '</span></li>');
    }
    if (c.pattern) {
      items.push('<li class="anp-p anp-p-pat"><b>' + esc(L('pattern')) + '</b><span>' +
        esc(L('f_' + c.pattern.f) + ' — ' + L('times', { n: c.pattern.n })) + '</span></li>');
    } else {
      items.push('<li class="anp-p anp-p-pat"><b>' + esc(L('pattern')) + '</b><span>' + esc(L('noPattern')) + '</span></li>');
    }
    if (c.best) {
      items.push('<li class="anp-p anp-p-best"><b>' + esc(L('best')) + '</b><span>' +
        esc(L('moveWord') + ' ' + moveLabel(c.best.i) + ' ' + c.best.san + ' — ' +
          (c.best.bril ? L('brilliant') : kindLabel(c.best.kind))) + '</span></li>');
    } else {
      items.push('<li class="anp-p anp-p-best"><b>' + esc(L('best')) + '</b><span>' + esc(L('noBest')) + '</span></li>');
    }
    ol.innerHTML = items.join('');

    var brils = c.brils || [];
    var old = st.coachBox.querySelector('.anp-brils');
    if (old) old.parentNode.removeChild(old);
    if (brils.length) {
      var line = el('div', 'anp-brils');
      line.innerHTML = '<span class="anp-brils-lab">' + esc(L('brilliantCount')) + '</span>' +
        brils.map(function (i) {
          return '<button type="button" class="anp-bril-chip" data-at="' + i + '">!! ' +
            esc(moveLabel(i) + ' ' + st.plies[i].san) + '</button>';
        }).join('');
      line.querySelectorAll('.anp-bril-chip').forEach(function (b) {
        b.addEventListener('click', function () { jump(st, +b.dataset.at + 1); });
      });
      st.coachBox.appendChild(line);
    }
    if (st.copyBtn) st.copyBtn.disabled = false;
  }

  /* ---------- علامات قائمة النقلات ---------- */
  function markList(st) {
    if (!st.list) return;
    var rows = st.list.querySelectorAll('.arow');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i], idx = +row.dataset.i;
      var san = row.querySelector('.asan');
      if (!san) continue;
      var dot = san.querySelector('.anp-dot');
      if (!dot) {
        dot = el('i', 'anp-dot');
        san.insertBefore(dot, san.firstChild);
      }
      var r = st.rows[idx];
      var kind = st.bril[idx] ? 'bril' : (r && r.k ? r.k : '');
      dot.dataset.kind = kind || 'none';
      var ev = st.evs[idx + 1];
      var lab = kind === 'bril' ? L('brilliant') : (kind ? kindLabel(kind) : '');
      row.title = (lab ? lab : '') + (ev != null ? (lab ? ' · ' : '') + L('evalWord') + ' ' + evText(ev) : '');
      row.dataset.anp = kind || 'none';
    }
  }

  /* ---------- تزيين التقرير: علامة !! وعداد النقلات الرائعة ---------- */
  function decorateReport(st) {
    var host = st.report;
    if (!host) return;
    var seg = host.querySelector('.rp-seg button.on');
    var side = seg ? seg.dataset.side : st.coach.me;
    var n = 0;
    for (var bi in st.bril) {
      var bk = +bi;
      if (st.plies[bk] && st.plies[bk].color === side) n++;
    }
    host.querySelectorAll('.rp-row').forEach(function (row) {
      var idx = +row.dataset.i;
      var on = !!st.bril[idx] && st.plies[idx] && st.plies[idx].color === side;
      var mark = row.querySelector('.rp-bril');
      if (on && !mark) {
        var san = row.querySelector('.rp-san');
        var s = el('span', 'rp-bril', '!!');
        s.title = L('brilliant');
        if (san) san.insertAdjacentElement('afterend', s);
        row.classList.add('anp-bril-row');
      } else if (!on && mark) {
        mark.parentNode.removeChild(mark);
        row.classList.remove('anp-bril-row');
      }
    });
    /* سطر النقلات الرائعة جوه التقرير نفسه */
    var line = host.querySelector('.anp-rpline');
    var brils = [];
    for (var bi in st.bril) {
      var k = +bi;
      if (st.plies[k] && st.plies[k].color === side) brils.push(k);
    }
    brils.sort(function (x, y) { return x - y; });
    if (brils.length) {
      if (!line) {
        line = el('div', 'rp-card anp-rpline');
        var head = host.querySelector('.rp-head');
        if (head && head.nextSibling) host.insertBefore(line, head.nextSibling);
        else host.insertBefore(line, host.firstChild);
      }
      line.innerHTML = '<span class="anp-rpline-lab">!! ' + esc(L('brilliantCount')) + '</span>' +
        brils.map(function (i) {
          return '<button type="button" class="anp-bril-chip" data-at="' + i + '">' +
            esc(moveLabel(i) + ' ' + st.plies[i].san) + '</button>';
        }).join('');
      line.querySelectorAll('.anp-bril-chip').forEach(function (b) {
        b.addEventListener('click', function () { jump(st, +b.dataset.at + 1); });
      });
    } else if (line) {
      line.parentNode.removeChild(line);
    }
    var cats = host.querySelector('.rp-cats');
    if (cats) {
      var tile = cats.querySelector('.rp-cat.brilliant');
      if (!tile) {
        tile = el('div', 'rp-cat brilliant');
        cats.appendChild(tile);
      }
      tile.innerHTML = '<b>\u2066' + n + '\u2069</b><span>' + esc(L('brilliantCount')) + '</span>';
    }
  }

  /* ---------- نسخ الملخص ---------- */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        ok ? resolve() : reject(new Error('copy failed'));
      } catch (e) { reject(e); }
    });
  }
  function copySummary(st) {
    if (!st.data || !st.coach) { if (window.App) App.toast(L('copyNeed')); return; }
    var text = summaryText(st.rec, st.data, st.plies, st.rows, st.coach, st.open, st.bril);
    window.__anpSummary = text;
    copyText(text).then(function () {
      if (window.App) App.toast(L('copied'));
      if (st.copyBtn) st.copyBtn.classList.add('ok');
      setTimeout(function () { if (st.copyBtn) st.copyBtn.classList.remove('ok'); }, 1600);
    }).catch(function () {
      if (window.App) App.toast(L('copyFail'));
    });
  }

  /* ---------- تجميع التقييمات: المحفوظ أولًا، وبعده شغل المحرك الجاري ---------- */
  function buildEvs(st) {
    var n = st.plies.length, out = new Array(n + 1), i;
    for (i = 0; i <= n; i++) out[i] = null;
    var d = st.data;
    if (d && d.ev) for (i = 0; i <= n; i++) if (d.ev[i] != null) out[i] = d.ev[i];
    var job = window.Analysis ? Analysis.job(st.rec.id) : null;
    if (job && job.evals && job.fens) {
      for (i = 0; i <= n; i++) {
        if (out[i] != null) continue;
        var e = job.evals[i];
        if (e) out[i] = evPack(e, sideOf(job.fens[i]) === 'w');
      }
    }
    return out;
  }

  function refresh(st, force) {
    if (!st || !st.wrap || !st.wrap.isConnected) return;
    var job = window.Analysis ? Analysis.job(st.rec.id) : null;
    var data = window.Analysis ? Analysis.data(st.rec) : null;
    var changed = false;
    if (data && data !== st.data) { st.data = data; changed = true; }
    /* «حلّل من جديد» بيمسح التحليل: منفضلش عارضين ملخص قديم */
    else if (!data && st.data) { st.data = null; changed = true; }
    var evs = buildEvs(st);
    var evChanged = force || !st.evs || evs.length !== st.evs.length;
    if (!evChanged) {
      for (var i = 0; i < evs.length; i++) if (evs[i] !== st.evs[i]) { evChanged = true; break; }
    }
    st.evs = evs;
    if (changed || !st.coach) {
      st.rows = (st.data && st.data.m) || [];
      st.bril = brilliantSet(st.rows, st.plies, st.evs);
      st.coach = coachModel(st.rec, st.plies, st.rows, st.evs, st.bril);
      paintCoach(st);
      markList(st);
      decorateReport(st);
    }
    if (evChanged) { drawGraph(st); markList(st); }
    paintCursor(st);
    return job;
  }

  function attach() {
    var wrap = document.querySelector('.analysis-page');
    if (!wrap) return null;
    var list = wrap.querySelector('#anList');
    if (!list) return null;
    var m = String(location.hash || '').match(/^#\/analysis\/([^/?#]+)/);
    var id = m ? decodeURIComponent(m[1]) : '';
    var rec = (id && window.History) ? History.get(id) : null;
    if (!rec) return null;
    if (wrap.__anp && wrap.__anp.rec && wrap.__anp.rec.id === rec.id) return wrap.__anp;

    var st = {
      wrap: wrap, rec: rec, id: rec.id, list: list,
      report: wrap.querySelector('#anReport'),
      plies: rebuild(rec), rows: [], evs: null, bril: {}, coach: null, data: null,
      pos: 0, timers: []
    };
    if (!st.plies.length) return null;
    st.open = openingOf(st.plies);
    wrap.__anp = st;

    var head = wrap.querySelector('.an-side .side-head') || wrap.querySelector('.side-head');
    if (head) makeOpening(st, head);

    var boardWrap = wrap.querySelector('.game-main .board-wrap');
    if (boardWrap) {
      var g = el('section', 'anp-graph');
      g.innerHTML = '<div class="anp-graph-head">' +
        '<span class="anp-graph-title">' + esc(L('graphTitle')) + '</span>' +
        '<span class="anp-graph-sub">' + esc(L('graphSub')) + '</span>' +
        '</div><div class="anp-graph-body"></div>';
      boardWrap.parentNode.insertBefore(g, boardWrap.nextSibling);
      st.graphBox = g;
      st.graphBody = g.querySelector('.anp-graph-body');
    }

    var side = wrap.querySelector('.an-side');
    if (side && side.querySelector('#anList')) makeCoach(st, side);

    refresh(st, true);

    /* النقلة الحالية تتغير في كل رسم: نراقب شريط العدّاد */
    var nav = wrap.querySelector('#anNav');
    if (nav) {
      st.obsNav = new MutationObserver(function () { refresh(st, false); });
      st.obsNav.observe(nav, { childList: true, characterData: true, subtree: true });
    }
    st.obsList = new MutationObserver(function () { markList(st); });
    st.obsList.observe(list, { childList: true });
    if (st.report) {
      st.obsRep = new MutationObserver(function () { decorateReport(st); });
      st.obsRep.observe(st.report, { childList: true });
    }

    st.timer = setInterval(function () {
      if (!st.wrap || !st.wrap.isConnected) { clearInterval(st.timer); return; }
      refresh(st, false);
    }, 1000);

    st.onResize = function () { drawGraph(st); paintCursor(st); };
    window.addEventListener('resize', st.onResize);
    return st;
  }

  /* ---------- التركيب على الصفحة ---------- */
  function boot() {
    var view = document.getElementById('view');
    if (view && window.MutationObserver) {
      new MutationObserver(function () { try { attach(); } catch (e) {} }).observe(view, { childList: true });
    }
    if (window.App && App.render) {
      var orig = App.render;
      App.render = function () {
        var r = orig.apply(App, arguments);
        try { attach(); } catch (e) {}
        return r;
      };
    }
    try { attach(); } catch (e) {}
  }

  window.AnPlus = {
    openings: OPENS,
    openingOf: openingOf,
    attach: attach,
    /* للاختبار: الملخص اللي اتنسخ آخر مرة */
    lastSummary: function () { return window.__anpSummary || ''; }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
