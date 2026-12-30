/* تحليل المباراة — a material-only review of a finished game.
   Reads the moves already saved in History (no engine, no extra library) and
   marks the moments where the player lost material or left a piece to be
   taken. Adds a "حلّل مباراتي" button to the result screen and the page it
   opens, without touching the code that draws either of them. */
(function () {
  'use strict';

  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  var GLYPH = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
  var BIG = 2;      // a knight or more: the smallest swing the list cares about
  var TOP = 3;      // how many moments the list shows
  var ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M4 19V11M9 19V5M14 19v-5M19 19v-8"/></svg>';
  var BULB = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M9 18h6M10 21h4"/>' +
    '<path d="M12 3a6 6 0 0 0-3.7 10.7c.5.4.9 1 .9 1.6V16h5.6v-.7c0-.6.4-1.2.9-1.6A6 6 0 0 0 12 3z"/></svg>';

  /* ---------- strings (Arabic, Egyptian reads the same; anything else is English) ---------- */
  var STR = {
    ar: {
      title: 'تحليل المباراة',
      sub: '{res} · {opp} · {n} نقلة · {date}',
      cta: 'حلّل مباراتي',
      noEngine: 'بدون محرك',
      quickTitle: 'ملخص سريع',
      more: 'التفاصيل',
      statErrors: 'أخطاء مادة',
      statWorst: 'أكبر خسارة',
      statFinal: 'ميزان المادة',
      none: 'مفيش',
      even: 'متساوي',
      moments: 'أهم اللحظات',
      momentsSub: 'أكبر {n} لحظات اتأثر فيها ميزان المادة',
      moveNo: 'نقلة {n}',
      moveNoB: 'نقلة {n}…',
      played: 'لعبت',
      couldPlay: 'كان ينفع',
      whatLost: 'خسرت {p}',
      whatLostFor: 'خسرت {p} مقابل {q}',
      whatLostAlone: 'خسرت {p} سايبه من غير حماية',
      whatLostPts: 'خسرت {n} نقاط مادة',
      missed: 'ضيّعت فرصة كسب {p}',
      missedSub: 'كان قدامك أخذ مضمون',
      advice: 'نصيحة',
      chart: 'ميزان المادة على مدار المباراة',
      chartHint: 'فوق الخط: كسبان مادة · تحت الخط: خسران مادة',
      clean: 'لعبت نضيف المباراة دي',
      cleanSub: 'مفيش خسارة مادة كبيرة في المباراة. كمّل كده.',
      shortSub: 'المباراة قصيرة، فمفيش لحظات كفاية نحللها.',
      backHist: 'السجل',
      home: 'الرئيسية',
      pts: '{n} نقاط',
      tagLoss: 'خسارة مادة',
      tagMiss: 'فرصة ضايعة',
      'pc.p': 'بيدق', 'pc.n': 'حصان', 'pc.b': 'فيل', 'pc.r': 'رخ', 'pc.q': 'ملكة', 'pc.k': 'ملك',
      advGood: 'مفيش غلطة مادة خالص، فجرّب بعد كده بوت أعلى مستوى شوية. مستواك يستحمل.',
      advQueen: 'خلي بالك من الملكة، متسيبها في مكان مكشوف أبدًا. لو حسّيت إنها في خطر حرّكها قبل أي حاجة.',
      advMiss: 'لما تلاقي قطعة قصادك من غير حماية خودها على طول. الفرص دي هي اللي بتكسب المباريات.',
      advLoose: 'قطعك لازم تحمي بعضها. أي قطعة سايبة لوحدها هتتاخد، اربط قطعك ببعضها الأول.',
      advGen: 'قبل كل نقلة اسأل نفسك سؤال واحد: القطعة اللي هحطها دي محمية؟ السؤال ده يوفّر عليك كتير.'
    },
    en: {
      title: 'Game review',
      sub: '{res} · {opp} · {n} moves · {date}',
      cta: 'Review my game',
      noEngine: 'no engine',
      quickTitle: 'Quick summary',
      more: 'Details',
      statErrors: 'Material errors',
      statWorst: 'Biggest loss',
      statFinal: 'Material balance',
      none: 'none',
      even: 'even',
      moments: 'Key moments',
      momentsSub: 'The {n} moments that moved the material balance most',
      moveNo: 'Move {n}',
      moveNoB: 'Move {n}…',
      played: 'You played',
      couldPlay: 'You could play',
      whatLost: 'You lost a {p}',
      whatLostFor: 'You lost a {p} for a {q}',
      whatLostAlone: 'You left a {p} hanging',
      whatLostPts: 'You lost {n} points of material',
      missed: 'You missed winning a {p}',
      missedSub: 'A free capture was on the board',
      advice: 'Tip',
      chart: 'Material balance through the game',
      chartHint: 'Above the line: you are up material · below: you are down',
      clean: 'That was a clean game',
      cleanSub: 'No big material loss in this game. Keep it up.',
      shortSub: 'The game was short, so there is not much to review.',
      backHist: 'History',
      home: 'Home',
      pts: '{n} points',
      tagLoss: 'Material lost',
      tagMiss: 'Chance missed',
      'pc.p': 'pawn', 'pc.n': 'knight', 'pc.b': 'bishop', 'pc.r': 'rook', 'pc.q': 'queen', 'pc.k': 'king',
      advGood: 'No material mistakes at all, so try a stronger bot next time. Your level can take it.',
      advQueen: 'Watch your queen: never leave it standing where it can be taken. Move it the moment it is attacked.',
      advMiss: 'When a piece is sitting there for free, take it at once. Those chances win games.',
      advLoose: 'Keep your pieces protecting each other. A piece on its own gets taken, so connect them first.',
      advGen: 'Before every move ask yourself one thing: is the piece I am putting there defended? It saves a lot.'
    }
  };

  function lang() {
    var l = window.I18N ? I18N.getLang() : 'ar';
    return STR[l] ? l : (l === 'ar' || l === 'eg' ? 'ar' : 'en');
  }
  function tx(k, p) {
    var d = STR[lang()] || STR.ar;
    var s = d[k] || STR.ar[k] || k;
    if (!p) return s;
    return s.replace(/\{(\w+)\}/g, function (m, name) {
      return p[name] == null ? m : String(p[name]);
    });
  }
  function pname(type) { return type ? tx('pc.' + type) : ''; }
  function otherColor(c) { return c === 'w' ? 'b' : 'w'; }

  /* ---------- the board, as numbers ---------- */
  function balance(c, me) {
    var rows = c.board(), mine = 0, theirs = 0;
    for (var r = 0; r < rows.length; r++) {
      for (var f = 0; f < rows[r].length; f++) {
        var p = rows[r][f];
        if (!p || !p.type) continue;
        var v = VAL[p.type] || 0;
        if (p.color === me) mine += v; else theirs += v;
      }
    }
    return mine - theirs;
  }

  /* Static exchange evaluation: what the side to move wins by taking on sq,
     assuming both sides recapture with their cheapest piece. Pure material,
     no search, so it answers "is this capture really free?" and nothing else. */
  function swing(c, sq, side, depth) {
    if (depth > 24) return 0;
    var onSq = c.get(sq);
    if (!onSq || !onSq.type) return 0;
    var atts = c.attackers(sq, side) || [];
    if (!atts.length) return 0;
    var from = null, low = 99;
    for (var i = 0; i < atts.length; i++) {
      var a = c.get(atts[i]);
      if (!a || !a.type) continue;
      var v = VAL[a.type] || 0;
      if (v < low) { low = v; from = atts[i]; }
    }
    if (!from) return 0;
    var copy = new Chess(c.fen());
    var promo = null;
    var pc = copy.get(from);
    if (pc && pc.type === 'p' && (sq.charAt(1) === '8' || sq.charAt(1) === '1')) promo = 'q';
    var mv = null;
    try { mv = copy.move({ from: from, to: sq, promotion: promo || undefined }); } catch (e) { mv = null; }
    if (!mv) return 0;
    return (VAL[onSq.type] || 0) - Math.max(0, swing(copy, sq, copy.turn(), depth + 1));
  }

  /* the material a specific legal capture wins, in pawns */
  function seeMove(c, m) {
    var copy = new Chess(c.fen());
    var mv = null;
    try { mv = copy.move({ from: m.from, to: m.to, promotion: m.promotion || undefined }); } catch (e) { mv = null; }
    if (!mv) return 0;
    var won = VAL[mv.captured || ''] || 0;
    return won - Math.max(0, swing(copy, m.to, copy.turn(), 0));
  }

  /* the best capture on the board for the side to move, when it wins a piece */
  function bestCapture(c) {
    var list = c.moves({ verbose: true });
    var best = null;
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (!m.captured || (VAL[m.captured] || 0) < 3) continue;   // a pawn is not a missed win
      var gain = seeMove(c, m);
      if (gain >= BIG && (!best || gain > best.gain)) best = { san: m.san, gain: gain, type: m.captured };
    }
    return best;
  }

  /* ---------- the review itself ---------- */
  function analyse(rec) {
    var me = rec.playerColor === 'b' ? 'b' : 'w';
    var c = new Chess();
    if (rec.startFen) { try { c.load(rec.startFen); } catch (e) { c = new Chess(); } }
    var startBal = balance(c, me);
    var list = rec.moves || [];
    var plies = [];

    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (!m || !m[0] || !m[1]) break;
      var before = c.fen();
      var mine = c.turn() === me;
      var best = mine ? bestCapture(c) : null;
      var mv = null;
      try { mv = c.move({ from: m[0], to: m[1], promotion: m[2] || undefined }); } catch (e) { mv = null; }
      if (!mv) break;
      plies.push({
        san: mv.san, color: mv.color, piece: mv.piece, captured: mv.captured || '',
        promo: mv.promotion || '', fenAfter: c.fen(), balAfter: balance(c, me),
        best: best, no: parseInt(before.split(' ')[5], 10) || (Math.floor(i / 2) + 1)
      });
    }

    var chart = [startBal];
    for (var j = 0; j < plies.length; j++) chart.push(plies[j].balAfter);

    var all = [];
    for (var k = 0; k < plies.length; k++) {
      var p = plies[k];
      if (p.color !== me) continue;
      var beforeBal = k === 0 ? startBal : plies[k - 1].balAfter;
      var next = plies[k + 1] || null;
      var afterBal = next ? next.balAfter : p.balAfter;
      var drop = beforeBal - afterBal;
      var lost = next && next.captured ? next.captured : '';
      var alone = false;

      if (lost && next) {
        try {
          var cb = new Chess(p.fenAfter);
          var sitting = cb.get(next.to);
          if (sitting && sitting.color === me) alone = !(cb.attackers(next.to, me) || []).length;
        } catch (e) { alone = false; }
      }

      // material lost: the opponent's reply took something and the balance fell
      if (drop >= BIG && !(next && next.promo)) {
        var what;
        if (lost && p.captured) what = tx('whatLostFor', { p: pname(lost), q: pname(p.captured) });
        else if (lost && alone) what = tx('whatLostAlone', { p: pname(lost) });
        else if (lost) what = tx('whatLost', { p: pname(lost) });
        else what = tx('whatLostPts', { n: drop });
        all.push({
          kind: 'loss', no: p.no, black: p.color === 'b', san: p.san, what: what,
          delta: -drop, ply: k, glyph: lost ? GLYPH[lost] : '!', piece: lost, alone: alone
        });
      }

      // a free capture the player did not take
      if (p.best && p.best.gain >= BIG && !p.captured) {
        all.push({
          kind: 'miss', no: p.no, black: p.color === 'b', san: p.san,
          what: tx('missed', { p: pname(p.best.type) }), alt: p.best.san,
          delta: p.best.gain, ply: k, glyph: GLYPH[p.best.type], piece: p.best.type, alone: false
        });
      }
    }

    var sorted = all.slice().sort(function (a, b) {
      var d = Math.abs(b.delta) - Math.abs(a.delta);
      return d || (a.ply - b.ply);
    });

    var maxDrop = 0, worstPiece = '';
    for (var q = 0; q < all.length; q++) {
      if (all[q].kind !== 'loss') continue;
      var d2 = -all[q].delta;
      if (d2 > maxDrop) { maxDrop = d2; worstPiece = all[q].piece; }
    }

    return {
      me: me,
      plies: plies,
      chart: chart,
      moments: sorted.slice(0, TOP),
      errors: all.length,
      maxDrop: maxDrop,
      worstPiece: worstPiece,
      finalBal: chart.length ? chart[chart.length - 1] : 0,
      advice: adviceOf(all)
    };
  }

  function adviceOf(all) {
    if (!all.length) return tx('advGood');
    var queen = 0, miss = 0, loose = 0, lost = 0;
    for (var i = 0; i < all.length; i++) {
      var m = all[i];
      if (m.kind === 'miss') { miss++; continue; }
      lost++;
      if (m.piece === 'q') queen++;
      if (m.alone) loose++;
    }
    if (queen) return tx('advQueen');
    if (miss && miss >= lost) return tx('advMiss');
    if (loose >= 2) return tx('advLoose');
    return tx('advGen');
  }

  /* ---------- drawing ---------- */
  function resLabel(rec) {
    if (rec.imported && !rec.me && rec.pgnResult) {
      return rec.pgnResult === '1/2-1/2' ? '½–½' : rec.pgnResult;
    }
    var key = window.History ? History.resultKey(rec.outcome) : 'draw';
    return window.I18N ? I18N.t('hist.' + key) : key;
  }

  function sign(n) { return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n); }

  function chartSvg(series) {
    var n = series.length;
    if (n < 2) return '';
    var max = 0;
    for (var i = 0; i < n; i++) max = Math.max(max, Math.abs(series[i]));
    if (!max) return '';
    max = Math.max(3, max);
    var half = 16, unit = half / max;

    function yOf(v) { return (half - v * unit).toFixed(2); }
    var line = 'M0,' + yOf(series[0]);
    for (var j = 1; j < n; j++) line += ' H' + j + ' V' + yOf(series[j]);
    line += ' H' + n;
    var area = line + ' L' + n + ',' + half + ' L0,' + half + ' Z';

    return '<svg class="rv-chart" viewBox="0 0 ' + n + ' ' + (half * 2) + '" preserveAspectRatio="none" ' +
      'role="img" aria-label="' + App.esc(tx('chart')) + '">' +
      '<defs><clipPath id="rvClipUp"><rect x="0" y="0" width="' + n + '" height="' + half + '"></rect></clipPath>' +
      '<clipPath id="rvClipDown"><rect x="0" y="' + half + '" width="' + n + '" height="' + half + '"></rect></clipPath></defs>' +
      '<rect class="rv-zero" x="0" y="' + (half - 0.18) + '" width="' + n + '" height="0.36"></rect>' +
      '<path class="rv-fill up" d="' + area + '" clip-path="url(#rvClipUp)"></path>' +
      '<path class="rv-fill down" d="' + area + '" clip-path="url(#rvClipDown)"></path>' +
      '<path class="rv-curve up" d="' + line + '" clip-path="url(#rvClipUp)"></path>' +
      '<path class="rv-curve down" d="' + line + '" clip-path="url(#rvClipDown)"></path>' +
      '</svg>';
  }

  function momentHtml(m) {
    var no = tx(m.black ? 'moveNoB' : 'moveNo', { n: m.no });
    var delta = (m.delta > 0 ? '+' : '−') + Math.abs(m.delta);
    return '<article class="rv-item ' + m.kind + '">' +
      '<div class="rv-item-head">' +
      '<span class="rv-no">' + App.esc(no) + '</span>' +
      '<span class="rv-tag">' + App.esc(tx(m.kind === 'miss' ? 'tagMiss' : 'tagLoss')) + '</span>' +
      '<span class="rv-delta">' + App.esc(delta) + '</span>' +
      '</div>' +
      '<div class="rv-line"><span class="rv-k">' + App.esc(tx('played')) + '</span>' +
      '<b class="rv-san">' + App.esc(m.san) + '</b></div>' +
      (m.alt ? '<div class="rv-line alt"><span class="rv-k">' + App.esc(tx('couldPlay')) + '</span>' +
        '<b class="rv-san">' + App.esc(m.alt) + '</b></div>' : '') +
      '<p class="rv-what"><span class="rv-glyph" aria-hidden="true">' + m.glyph + '</span>' + App.esc(m.what) + '</p>' +
      '</article>';
  }

  function pageHtml(rec, a) {
    var moves = Math.ceil((rec.moves || []).length / 2);
    var sub = tx('sub', {
      res: resLabel(rec), opp: History.opponentText(rec), n: moves, date: History.stamp(rec.ts)
    });
    var finalTxt = a.finalBal === 0 ? tx('even') : sign(a.finalBal);
    var graph = a.plies.length >= 4 ? chartSvg(a.chart) : '';
    var worst = a.maxDrop ? pname(a.worstPiece) : tx('none');
    var list;

    if (a.moments.length) {
      list = '<section class="rv-block">' +
        '<div class="rv-block-head"><h3 class="rv-h3">' + App.esc(tx('moments')) + '</h3>' +
        '<p class="rv-h3sub">' + App.esc(tx('momentsSub', { n: a.moments.length })) + '</p></div>' +
        '<div class="rv-items">' + a.moments.map(momentHtml).join('') + '</div></section>';
    } else {
      list = '<section class="rv-card rv-clean">' +
        '<span class="rv-clean-ic" aria-hidden="true">✓</span>' +
        '<div><h3 class="rv-h3">' + App.esc(tx('clean')) + '</h3>' +
        '<p class="rv-clean-sub">' + App.esc(a.plies.length < 12 ? tx('shortSub') : tx('cleanSub')) + '</p></div>' +
        '</section>';
    }

    return '<div class="page rv-page">' +
      '<div class="rv-head">' +
      '<h2 class="page-title">' + App.esc(tx('title')) + '</h2>' +
      '<button type="button" class="btn ghost rv-back" id="rvBack">' + App.esc(tx('backHist')) + '</button>' +
      '</div>' +
      '<p class="rv-sub">' + App.esc(sub) + '</p>' +
      '<section class="rv-card rv-sum">' +
      '<div class="rv-stats">' +
      '<div class="rv-stat"><b>' + a.errors + '</b><span>' + App.esc(tx('statErrors')) + '</span></div>' +
      '<div class="rv-stat"><b>' + App.esc(worst) + '</b><span>' + App.esc(tx('statWorst')) + '</span></div>' +
      '<div class="rv-stat"><b class="' + (a.finalBal > 0 ? 'up' : a.finalBal < 0 ? 'down' : '') + '">' +
      App.esc(finalTxt) + '</b><span>' + App.esc(tx('statFinal')) + '</span></div>' +
      '</div>' +
      '<div class="rv-advice"><span class="rv-adv-ic" aria-hidden="true">' + BULB + '</span>' +
      '<div><b>' + App.esc(tx('advice')) + '</b><p>' + App.esc(a.advice) + '</p></div></div>' +
      '</section>' +
      (graph ? '<section class="rv-card rv-graph">' +
        '<div class="rv-graph-head"><h3 class="rv-h3">' + App.esc(tx('chart')) + '</h3>' +
        '<span class="rv-hint">' + App.esc(tx('chartHint')) + '</span></div>' +
        graph + '</section>' : '') +
      list +
      '<div class="rv-actions">' +
      '<button type="button" class="btn primary" id="rvBack2">' + App.esc(tx('backHist')) + '</button>' +
      '<button type="button" class="btn ghost" id="rvHome">' + App.esc(tx('home')) + '</button>' +
      '</div>' +
      '</div>';
  }

  /* ---------- the page ---------- */
  function render(id) {
    var rec = window.History ? History.get(id) : null;
    if (!rec) { App.go('#/history'); return; }

    // the same clean-up App.render does before it routes to a page
    var game = App.currentGame ? App.currentGame() : null;
    if (game) { if (App.setGame) App.setGame(null); if (game.destroy) game.destroy(); }
    if (window.Play) window.Play.game = null;
    document.body.classList.remove('game-mode');
    document.body.classList.remove('analysis-mode');
    App.applyLang();
    App.renderShell();

    var view = document.getElementById('view');
    view.innerHTML = '';
    var wrap = App.h(pageHtml(rec, analyse(rec)));
    view.appendChild(wrap);

    function back() { Sound.click(); App.go('#/history'); }
    var b1 = wrap.querySelector('#rvBack');
    var b2 = wrap.querySelector('#rvBack2');
    if (b1) b1.addEventListener('click', back);
    if (b2) b2.addEventListener('click', back);
    wrap.querySelector('#rvHome').addEventListener('click', function () {
      Sound.click();
      App.go('#/home');
    });
    window.scrollTo(0, 0);
  }

  /* ---------- the button on the result screen ---------- */
  function addButton(res) {
    if (!res || !res.recordId || !window.History) return;
    var rec = History.get(res.recordId);
    if (!rec || !rec.moves || rec.moves.length < 2) return;
    var overlays = document.querySelectorAll('.overlay');
    var ov = overlays.length ? overlays[overlays.length - 1] : null;
    if (!ov || ov.querySelector('.rv-cta')) return;
    var box = ov.querySelector('.modal-actions');
    if (!box) return;
    var btn = App.h('<button type="button" class="btn rv-cta">' + ICON + '<span>' + App.esc(tx('cta')) + '</span></button>');
    btn.addEventListener('click', function () {
      Sound.click();
      App.closeModal(ov);
      App.go('#/review/' + rec.id);
    });
    box.insertBefore(btn, box.firstChild);
  }

  /* ---------- the compact card inside the analysis page ---------- */
  function quickCard(id) {
    var aside = document.querySelector('.an-side');
    if (!aside || document.getElementById('rvQuick') || !window.History) return;
    var rec = History.get(id);
    if (!rec || !rec.moves || rec.moves.length < 2) return;
    var a;
    try { a = analyse(rec); } catch (e) { return; }

    var html = '<section class="rv-quick" id="rvQuick">' +
      '<div class="rv-quick-head"><span>' + App.esc(tx('quickTitle')) + '</span>' +
      '<i>' + App.esc(tx('noEngine')) + '</i></div>';

    if (!a.errors) {
      html += '<p class="rv-quick-clean">' + App.esc(tx('clean')) + '</p>';
    } else {
      html += '<div class="rv-quick-stats">' +
        '<span>' + App.esc(tx('statErrors')) + ': <b>' + a.errors + '</b></span>' +
        '<span>' + App.esc(tx('statWorst')) + ': <b>' + App.esc(a.worstPiece ? pname(a.worstPiece) : '—') + '</b></span>' +
        '<span>' + App.esc(tx('statFinal')) + ': <b>' + (a.finalBal > 0 ? '+' : '') + a.finalBal + '</b></span>' +
        '</div><ul class="rv-quick-list">';
      for (var i = 0; i < a.moments.length; i++) {
        var m = a.moments[i];
        html += '<li><span class="rv-q-n">' + m.no + '</span>' +
          '<span class="rv-q-san">' + App.esc(m.san) + '</span>' +
          '<span class="rv-q-what">' + App.esc(m.what) + '</span></li>';
      }
      html += '</ul>';
    }
    html += '<button type="button" class="btn link rv-quick-more">' + App.esc(tx('more')) + ' ←</button></section>';

    var box = App.h(html);
    var back = aside.querySelector('#anBack');
    if (back) aside.insertBefore(box, back); else aside.appendChild(box);
    var more = box.querySelector('.rv-quick-more');
    if (more) more.addEventListener('click', function () { App.go('#/review/' + rec.id); });
  }

  /* ---------- hooking in, without touching their code ---------- */
  function boot() {
    if (!window.Play || !window.App || !window.History) return false;

    /* the result screen already carries the engine review button, so this
       feature stays out of its way and lives inside the analysis page */

    var renderApp = App.render;
    App.render = function () {
      var h = location.hash || '';
      var m = /^#\/review\/([^\/?#]+)/.exec(h);
      if (m) {
        var id = m[1];
        try { id = decodeURIComponent(id); } catch (e) {}
        render(id);
        return;
      }
      var out = renderApp.apply(this, arguments);
      var a = /^#\/analysis\/([^\/?#]+)/.exec(h);
      if (a) {
        var aid = a[1];
        try { aid = decodeURIComponent(aid); } catch (e) {}
        setTimeout(function () { quickCard(aid); }, 0);
      }
      return out;
    };
    return true;
  }

  if (!boot()) {
    document.addEventListener('DOMContentLoaded', function () { boot(); });
  }

  window.Review = { render: render, analyse: analyse, addButton: addButton };
})();
