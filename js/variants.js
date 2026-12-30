/* ============================================================================
   variants — أوضاع اللعب بقواعد بديلة + تحدي نفس الوضع.

   الملف ده بيضيف حاجتين للموقع من غير ما يلمس أي ملف قديم:
     ١) تلات أوضاع محلية كلها جوه المتصفح (من غير سيرفر):
        King of the Hill، Three-check، Atomic. لكل وضع محرك نقلات وقواعد
        ومات وقفة خاصين بيه (مفيش Stockfish هنا: محرك صغير مكتوب هنا).
     ٢) «تحدي نفس الوضع»: تختار وضع أو FEN، يطلع كود/لينك، صاحبك يفتحه
        ويلعب نفس الوضع ضد البوت أو ضدك مباشر (WebRTC)، وتقارنوا النتيجة
        وعدد النقلات.

   الربط: App.render بتتلف، والقايمة الرئيسية بتاخد تاب، والرئيسية كارت.
   ========================================================================== */
(function () {
  'use strict';

  var START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var FILES = 'abcdefgh';
  var HILL = { d4: 1, d5: 1, e4: 1, e5: 1 };
  var KN = [-33, -31, -18, -14, 14, 18, 31, 33];
  var KG = [-17, -16, -15, -1, 1, 15, 16, 17];
  var BD = [-17, -15, 15, 17];
  var RD = [-16, -1, 1, 16];
  var PV = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var PST = {
    p: [0, 0, 0, 0, 0, 0, 0, 0, 50, 50, 50, 50, 50, 50, 50, 50, 10, 10, 20, 30, 30, 20, 10, 10, 5, 5, 10, 25, 25, 10, 5, 5, 0, 0, 0, 20, 20, 0, 0, 0, 5, -5, -10, 0, 0, -10, -5, 5, 5, 10, 10, -20, -20, 10, 10, 5, 0, 0, 0, 0, 0, 0, 0, 0],
    n: [-50, -40, -30, -30, -30, -30, -40, -50, -40, -20, 0, 0, 0, 0, -20, -40, -30, 0, 10, 15, 15, 10, 0, -30, -30, 5, 15, 20, 20, 15, 5, -30, -30, 0, 15, 20, 20, 15, 0, -30, -30, 5, 10, 15, 15, 10, 5, -30, -40, -20, 0, 5, 5, 0, -20, -40, -50, -40, -30, -30, -30, -30, -40, -50],
    b: [-20, -10, -10, -10, -10, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 10, 10, 5, 0, -10, -10, 5, 5, 10, 10, 5, 5, -10, -10, 0, 10, 10, 10, 10, 0, -10, -10, 10, 10, 10, 10, 10, 10, -10, -10, 5, 0, 0, 0, 0, 5, -10, -20, -10, -10, -10, -10, -10, -10, -20],
    r: [0, 0, 0, 0, 0, 0, 0, 0, 5, 10, 10, 10, 10, 10, 10, 5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, -5, 0, 0, 0, 0, 0, 0, -5, 0, 0, 0, 5, 5, 0, 0, 0],
    q: [-20, -10, -10, -5, -5, -10, -10, -20, -10, 0, 0, 0, 0, 0, 0, -10, -10, 0, 5, 5, 5, 5, 0, -10, -5, 0, 5, 5, 5, 5, 0, -5, 0, 0, 5, 5, 5, 5, 0, -5, -10, 5, 5, 5, 5, 5, 0, -10, -10, 0, 5, 0, 0, 0, 0, -10, -20, -10, -10, -5, -5, -10, -10, -20],
    k: [-30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -30, -40, -40, -50, -50, -40, -40, -30, -20, -30, -30, -40, -40, -30, -30, -20, -10, -20, -20, -20, -20, -20, -20, -10, 20, 20, 0, 0, 0, 0, 20, 20, 20, 30, 10, 0, 0, 10, 30, 20],
    kEnd: [-50, -40, -30, -20, -20, -30, -40, -50, -30, -20, -10, 0, 0, -10, -20, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 30, 40, 40, 30, -10, -30, -30, -10, 20, 30, 30, 20, -10, -30, -30, -30, 0, 0, 0, 0, -30, -30, -50, -30, -30, -30, -30, -30, -30, -50]
  };

  function onB(i) { return (i & 0x88) === 0; }
  function sq88(name) { return (8 - (+name[1])) * 16 + FILES.indexOf(name[0]); }
  function nameOf(i) { return FILES[i & 7] + (8 - (i >> 4)); }
  function idx64(i) { return ((i >> 4) << 3) + (i & 7); }
  function isWhiteP(p) { return p === p.toUpperCase(); }
  function other(c) { return c === 'w' ? 'b' : 'w'; }

  /* ---------- FEN ---------- */
  function fromFen(fen) {
    var parts = String(fen || '').trim().split(/\s+/);
    var pos = {
      b: new Array(128).fill(null), turn: 'w',
      cast: { K: 0, Q: 0, k: 0, q: 0 }, ep: -1, half: 0, full: 1,
      checks: { w: 0, b: 0 }
    };
    var rows = (parts[0] || '').split('/');
    if (rows.length !== 8) throw new Error('bad fen');
    for (var r = 0; r < 8; r++) {
      var f = 0;
      for (var i = 0; i < rows[r].length; i++) {
        var ch = rows[r][i];
        if (ch >= '1' && ch <= '8') { f += +ch; continue; }
        if (!/^[pnbrqkPNBRQK]$/.test(ch) || f > 7) throw new Error('bad fen');
        pos.b[r * 16 + f] = ch;
        f++;
      }
    }
    if (parts[1] === 'b') pos.turn = 'b';
    var cs = parts[2] || '-';
    for (var j = 0; j < cs.length; j++) if (pos.cast[cs[j]] != null) pos.cast[cs[j]] = 1;
    if (parts[3] && parts[3] !== '-') pos.ep = sq88(parts[3]);
    pos.half = Math.max(0, Math.min(200, parseInt(parts[4], 10) || 0));
    pos.full = Math.max(1, parseInt(parts[5], 10) || 1);
    /* optional three-check counters: a 7th/8th field "1+0" style */
    var tc = parts[6];
    if (tc && /^\d\+\d$/.test(tc)) {
      var ab = tc.split('+');
      pos.checks.w = Math.min(9, +ab[0] || 0);
      pos.checks.b = Math.min(9, +ab[1] || 0);
    }
    return pos;
  }

  function toFen(pos) {
    var rows = [];
    for (var r = 0; r < 8; r++) {
      var s = '', empty = 0;
      for (var f = 0; f < 8; f++) {
        var p = pos.b[r * 16 + f];
        if (!p) { empty++; continue; }
        if (empty) { s += empty; empty = 0; }
        s += p;
      }
      if (empty) s += empty;
      rows.push(s);
    }
    var cs = '';
    ['K', 'Q', 'k', 'q'].forEach(function (k) { if (pos.cast[k]) cs += k; });
    var fen = rows.join('/') + ' ' + pos.turn + ' ' + (cs || '-') + ' ' +
      (pos.ep >= 0 ? nameOf(pos.ep) : '-') + ' ' + pos.half + ' ' + pos.full;
    if (pos.checks.w || pos.checks.b) fen += ' ' + pos.checks.w + '+' + pos.checks.b;
    return fen;
  }

  /* ---------- attacks ---------- */
  function attacked(pos, sq, by) {
    var b = pos.b;
    var white = by === 'w';
    var pd = white ? 16 : -16;            // the pawn that attacks sq stands below it
    var p1 = sq + pd - 1, p2 = sq + pd + 1;
    if (onB(p1)) { var a = b[p1]; if (a && isWhiteP(a) === white && a.toLowerCase() === 'p') return true; }
    if (onB(p2)) { var a2 = b[p2]; if (a2 && isWhiteP(a2) === white && a2.toLowerCase() === 'p') return true; }
    for (var i = 0; i < 8; i++) {
      var n = sq + KN[i];
      if (!onB(n)) continue;
      var q = b[n];
      if (q && isWhiteP(q) === white && q.toLowerCase() === 'n') return true;
    }
    for (var k = 0; k < 8; k++) {
      var g = sq + KG[k];
      if (!onB(g)) continue;
      var q2 = b[g];
      if (q2 && isWhiteP(q2) === white && q2.toLowerCase() === 'k') return true;
    }
    for (var d1 = 0; d1 < 4; d1++) {
      var dir = BD[d1], t = sq + dir;
      while (onB(t)) {
        var pp = b[t];
        if (pp) {
          if (isWhiteP(pp) === white) {
            var lt = pp.toLowerCase();
            if (lt === 'b' || lt === 'q') return true;
          }
          break;
        }
        t += dir;
      }
    }
    for (var d2 = 0; d2 < 4; d2++) {
      var dir2 = RD[d2], t2 = sq + dir2;
      while (onB(t2)) {
        var pp2 = b[t2];
        if (pp2) {
          if (isWhiteP(pp2) === white) {
            var lt2 = pp2.toLowerCase();
            if (lt2 === 'r' || lt2 === 'q') return true;
          }
          break;
        }
        t2 += dir2;
      }
    }
    return false;
  }

  function findKing(pos, color) {
    var target = color === 'w' ? 'K' : 'k';
    for (var i = 0; i < 128; i++) if (pos.b[i] === target) return i;
    return -1;
  }
  function inCheck(pos, color) {
    var k = findKing(pos, color);
    if (k < 0) return false;
    return attacked(pos, k, other(color));
  }

  /* ---------- move generation ---------- */
  function mk(f, t, piece, captured, flags, promotion) {
    return {
      from: nameOf(f), to: nameOf(t), piece: piece.toLowerCase(), color: isWhiteP(piece) ? 'w' : 'b',
      captured: captured ? captured.toLowerCase() : null, flags: flags || '', promotion: promotion || null
    };
  }

  function genPseudo(pos) {
    var out = [], b = pos.b, turn = pos.turn, white = turn === 'w';
    for (var i = 0; i < 128; i++) {
      var p = b[i];
      if (!p || isWhiteP(p) !== white) continue;
      var t = p.toLowerCase();
      if (t === 'p') {
        var dir = white ? -16 : 16;
        var startRow = white ? 6 : 1;
        var one = i + dir;
        var promoRow = white ? 0 : 7;
        if (onB(one) && !b[one]) {
          if ((one >> 4) === promoRow) pushPromos(out, i, one, p, null, 'n');
          else {
            out.push(mk(i, one, p, null, 'n'));
            var two = one + dir;
            if ((i >> 4) === startRow && !b[two]) out.push(mk(i, two, p, null, 'b'));
          }
        }
        for (var s = -1; s <= 1; s += 2) {
          var c = i + dir + s;
          if (!onB(c)) continue;
          var q = b[c];
          if (q && isWhiteP(q) !== white) {
            if ((c >> 4) === promoRow) pushPromos(out, i, c, p, q, 'c');
            else out.push(mk(i, c, p, q, 'c'));
          } else if (!q && c === pos.ep) {
            out.push(mk(i, c, p, white ? 'p' : 'P', 'ce'));
          }
        }
        continue;
      }
      if (t === 'n' || t === 'k') {
        var offs = t === 'n' ? KN : KG;
        for (var j = 0; j < 8; j++) {
          var to = i + offs[j];
          if (!onB(to)) continue;
          var tp = b[to];
          if (!tp) out.push(mk(i, to, p, null, 'n'));
          else if (isWhiteP(tp) !== white) out.push(mk(i, to, p, tp, 'c'));
        }
        if (t === 'k') genCastles(pos, out, i, white);
        continue;
      }
      var rays = t === 'b' ? BD : t === 'r' ? RD : KG;
      for (var r2 = 0; r2 < rays.length; r2++) {
        var d = rays[r2], sq = i + d;
        while (onB(sq)) {
          var oc = b[sq];
          if (!oc) { out.push(mk(i, sq, p, null, 'n')); sq += d; continue; }
          if (isWhiteP(oc) !== white) out.push(mk(i, sq, p, oc, 'c'));
          break;
        }
      }
    }
    return out;
  }

  function pushPromos(out, f, t, p, cap, base) {
    ['q', 'r', 'b', 'n'].forEach(function (pr) {
      out.push(mk(f, t, p, cap, base === 'c' ? 'cp' : 'np', pr));
    });
  }

  function genCastles(pos, out, i, white) {
    var b = pos.b;
    var home = white ? 116 : 4;             // e1 / e8
    if (i !== home) return;
    var ks = white ? 'K' : 'k', qs = white ? 'Q' : 'q';
    if (attacked(pos, home, white ? 'b' : 'w')) return;
    if (pos.cast[ks] && !b[home + 1] && !b[home + 2] && b[home + 3] === (white ? 'R' : 'r') &&
      !attacked(pos, home + 1, other(pos.turn)) && !attacked(pos, home + 2, other(pos.turn))) {
      out.push(mk(i, home + 2, b[i], null, 'k'));
    }
    if (pos.cast[qs] && !b[home - 1] && !b[home - 2] && !b[home - 3] && b[home - 4] === (white ? 'R' : 'r') &&
      !attacked(pos, home - 1, other(pos.turn)) && !attacked(pos, home - 2, other(pos.turn))) {
      out.push(mk(i, home - 2, b[i], null, 'q'));
    }
  }

  /* ---------- apply a move ---------- */
  function apply(pos, mv, variant) {
    var b = pos.b.slice();
    var f = sq88(mv.from), t = sq88(mv.to);
    var p = b[f];
    var white = isWhiteP(p);
    var cap = null;
    var next = {
      b: b, turn: other(pos.turn),
      cast: { K: pos.cast.K, Q: pos.cast.Q, k: pos.cast.k, q: pos.cast.q },
      ep: -1, half: pos.half + 1, full: pos.full + (pos.turn === 'b' ? 1 : 0),
      checks: { w: pos.checks.w, b: pos.checks.b }
    };
    if (mv.flags.indexOf('e') > -1) {
      var epSq = white ? t + 16 : t - 16;
      cap = b[epSq];
      b[epSq] = null;
    } else if (b[t]) cap = b[t];
    b[f] = null;
    b[t] = mv.promotion ? (white ? mv.promotion.toUpperCase() : mv.promotion) : p;

    if (mv.flags.indexOf('k') > -1) { b[t + 1] = null; b[t - 1] = white ? 'R' : 'r'; }
    else if (mv.flags.indexOf('q') > -1) { b[t - 2] = null; b[t + 1] = white ? 'R' : 'r'; }

    if (p.toLowerCase() === 'k') { if (white) { next.cast.K = 0; next.cast.Q = 0; } else { next.cast.k = 0; next.cast.q = 0; } }
    if (p.toLowerCase() === 'r') {
      if (f === 119) next.cast.K = 0; else if (f === 112) next.cast.Q = 0;
      else if (f === 7) next.cast.k = 0; else if (f === 0) next.cast.q = 0;
    }
    if (cap && cap.toLowerCase() === 'r') {
      if (t === 119) next.cast.K = 0; else if (t === 112) next.cast.Q = 0;
      else if (t === 7) next.cast.k = 0; else if (t === 0) next.cast.q = 0;
    }
    if (mv.flags.indexOf('b') > -1) next.ep = white ? f - 16 : f + 16;
    if (p.toLowerCase() === 'p' || cap) next.half = 0;

    if (variant === 'atomic' && (cap || mv.flags.indexOf('e') > -1)) {
      b[t] = null;
      for (var k = 0; k < 8; k++) {
        var n = t + KG[k];
        if (!onB(n)) continue;
        var x = b[n];
        if (x && x.toLowerCase() !== 'p') b[n] = null;
      }
    }
    if (variant === 'threecheck' && inCheck(next, other(white ? 'w' : 'b'))) {
      next.checks[white ? 'w' : 'b']++;
    }
    return next;
  }

  function legalMoves(pos, variant) {
    var all = genPseudo(pos), out = [];
    for (var i = 0; i < all.length; i++) {
      var nx = apply(pos, all[i], variant);
      var me = pos.turn;
      if (variant === 'atomic' && findKing(nx, me) < 0) continue;
      if (inCheck(nx, me)) continue;
      out.push(all[i]);
    }
    return out;
  }

  /* ---------- end of game ---------- */
  function onHill(pos, color) {
    var k = findKing(pos, color);
    if (k < 0) return false;
    return !!HILL[nameOf(k)];
  }

  function quickEnd(pos, variant) {
    if (variant === 'atomic') {
      if (findKing(pos, 'w') < 0) return { winner: 'b', reason: 'explode' };
      if (findKing(pos, 'b') < 0) return { winner: 'w', reason: 'explode' };
      return null;
    }
    if (variant === 'koth') {
      if (onHill(pos, 'w')) return { winner: 'w', reason: 'hill' };
      if (onHill(pos, 'b')) return { winner: 'b', reason: 'hill' };
      return null;
    }
    if (variant === 'threecheck') {
      if (pos.checks.w >= 3) return { winner: 'w', reason: 'checks' };
      if (pos.checks.b >= 3) return { winner: 'b', reason: 'checks' };
    }
    return null;
  }

  function gameEnd(pos, variant, moves) {
    var q = quickEnd(pos, variant);
    if (q) return q;
    var list = moves || legalMoves(pos, variant);
    if (!list.length) {
      if (inCheck(pos, pos.turn)) return { winner: other(pos.turn), reason: 'mate' };
      return { winner: null, reason: 'stalemate' };
    }
    if (pos.half >= 100) return { winner: null, reason: 'fifty' };
    return null;
  }

  /* ---------- evaluation ---------- */
  function evalPos(pos, variant) {
    var s = 0, b = pos.b, i, p;
    var queens = 0, wMat = 0, bMat = 0, wKing = -1, bKing = -1, wPieces = [], bPieces = [];
    for (i = 0; i < 128; i++) {
      p = b[i];
      if (!p) continue;
      var white = isWhiteP(p), t = p.toLowerCase(), v = PV[t];
      if (t === 'q') queens++;
      if (t === 'k') { if (white) wKing = i; else bKing = i; continue; }
      if (white) { wMat += v; wPieces.push(i); } else { bMat += v; bPieces.push(i); }
      var idx = idx64(i);
      var tab = PST[t];
      s += white ? (v + tab[idx]) : -(v + tab[63 - idx]);
    }
    var endgame = wMat + bMat < 2400 || queens === 0;
    var kt = endgame ? PST.kEnd : PST.k;
    if (wKing >= 0) s += kt[idx64(wKing)];
    if (bKing >= 0) s -= kt[63 - idx64(bKing)];

    if (variant === 'koth') {
      /* الملك قرب النص هو الفكرة: كل ما يقرب من d4/d5/e4/e5 بيبقى أحسن */
      if (wKing >= 0) s += 26 * (7 - hillDist(wKing));
      if (bKing >= 0) s -= 26 * (7 - hillDist(bKing));
    } else if (variant === 'threecheck') {
      s += 190 * pos.checks.w - 190 * pos.checks.b;
      if (inCheck(pos, 'b')) s += 60;
      if (inCheck(pos, 'w')) s -= 60;
    } else if (variant === 'atomic') {
      /* القطع اللي جنب ملكك وقود انفجار، واللي جنب ملك الخصم خطر عليه */
      if (wKing >= 0) for (i = 0; i < wPieces.length; i++) if (near(wPieces[i], wKing)) s -= 14;
      if (bKing >= 0) for (i = 0; i < bPieces.length; i++) if (near(bPieces[i], bKing)) s += 14;
      if (wKing >= 0 && bKing >= 0) {
        for (i = 0; i < wPieces.length; i++) if (near(wPieces[i], bKing)) s += 10;
        for (i = 0; i < bPieces.length; i++) if (near(bPieces[i], wKing)) s -= 10;
      }
    }
    return s;
  }

  function near(a, b) {
    var ar = a >> 4, af = a & 7, br = b >> 4, bf = b & 7;
    return Math.abs(ar - br) <= 1 && Math.abs(af - bf) <= 1;
  }
  function hillDist(i) {
    var r = i >> 4, f = i & 7, best = 99;
    for (var k in HILL) {
      var hr = (8 - (+k[1])) , hf = FILES.indexOf(k[0]);
      var d = Math.max(Math.abs(r - hr), Math.abs(f - hf));
      if (d < best) best = d;
    }
    return best;
  }

  /* ---------- search ---------- */
  var MATE = 100000;

  function orderMoves(pos, moves) {
    for (var i = 0; i < moves.length; i++) {
      var m = moves[i], sc = 0;
      if (m.captured) sc += 10 * PV[m.captured] - PV[m.piece];
      if (m.promotion) sc += PV[m.promotion];
      m._sc = sc;
    }
    moves.sort(function (a, b) { return b._sc - a._sc; });
    return moves;
  }

  function quiesce(pos, variant, alpha, beta, depth, ctx) {
    var stand = evalPos(pos, variant) * (pos.turn === 'w' ? 1 : -1);
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    if (depth <= 0) return alpha;
    var moves = genPseudo(pos).filter(function (m) { return m.captured || m.promotion; });
    orderMoves(pos, moves);
    for (var i = 0; i < moves.length; i++) {
      var nx = apply(pos, moves[i], variant);
      if (variant === 'atomic' && findKing(nx, pos.turn) < 0) continue;
      if (inCheck(nx, pos.turn)) continue;
      ctx.nodes++;
      var q = quickEnd(nx, variant);
      var sc;
      if (q) sc = q.winner === null ? 0 : (q.winner === pos.turn ? MATE - 1 : -MATE + 1);
      else sc = -quiesce(nx, variant, -beta, -alpha, depth - 1, ctx);
      if (sc >= beta) return beta;
      if (sc > alpha) alpha = sc;
    }
    return alpha;
  }

  function negamax(pos, variant, depth, alpha, beta, ply, ctx) {
    if (ctx.nodes++ > ctx.maxNodes || Date.now() > ctx.deadline) { ctx.cut = true; return evalPos(pos, variant) * (pos.turn === 'w' ? 1 : -1); }
    var q = quickEnd(pos, variant);
    if (q) return q.winner === null ? 0 : (q.winner === pos.turn ? MATE - ply : -MATE + ply);
    var moves = legalMoves(pos, variant);
    if (!moves.length) return inCheck(pos, pos.turn) ? -MATE + ply : 0;
    if (depth <= 0) return quiesce(pos, variant, alpha, beta, 2, ctx);
    orderMoves(pos, moves);
    var best = -MATE * 2;
    for (var i = 0; i < moves.length; i++) {
      var nx = apply(pos, moves[i], variant);
      var sc = -negamax(nx, variant, depth - 1, -beta, -alpha, ply + 1, ctx);
      if (ctx.cut) break;
      if (sc > best) best = sc;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }
    return best === -MATE * 2 ? evalPos(pos, variant) * (pos.turn === 'w' ? 1 : -1) : best;
  }

  var LEVELS = {
    1: { depth: 1, q: 0, rand: 0.40, ms: 200 },
    2: { depth: 2, q: 0, rand: 0.20, ms: 300 },
    3: { depth: 2, q: 1, rand: 0.06, ms: 420 },
    4: { depth: 3, q: 1, rand: 0.02, ms: 620 },
    5: { depth: 3, q: 1, rand: 0, ms: 900 },
    6: { depth: 4, q: 1, rand: 0, ms: 1300 }
  };

  function pickMove(pos, variant, level) {
    var cfg = LEVELS[level] || LEVELS[3];
    var moves = legalMoves(pos, variant);
    if (!moves.length) return null;
    if (moves.length === 1) return moves[0];
    if (Math.random() < cfg.rand) return moves[Math.floor(Math.random() * moves.length)];
    orderMoves(pos, moves);
    var ctx = { nodes: 0, maxNodes: 160000, deadline: Date.now() + cfg.ms, cut: false };
    var best = moves[0], bestScore = -MATE * 2;
    /* نافذة كاملة لكل نقلة في الجذر: مع نافذة ضيقة كل النقلات الهادية
       بترجع نفس الرقم وبيبقى الاختيار عشوائي (طلع h5 في الافتتاح) */
    for (var i = 0; i < moves.length; i++) {
      var nx = apply(pos, moves[i], variant);
      var sc = -negamax(nx, variant, cfg.depth - 1, -MATE * 2, MATE * 2, 1, ctx);
      if (ctx.cut) break;
      if (sc > bestScore) { bestScore = sc; best = moves[i]; }
    }
    return best;
  }

  /* ---------- perft (للاختبار) ---------- */
  function perft(fen, depth, variant) {
    var pos = typeof fen === 'string' ? fromFen(fen) : fen;
    if (depth <= 0) return 1;
    var moves = legalMoves(pos, variant);
    if (depth === 1) return moves.length;
    var n = 0;
    for (var i = 0; i < moves.length; i++) n += perft(apply(pos, moves[i], variant), depth - 1, variant);
    return n;
  }

  var Engine = {
    START_FEN: START_FEN, LEVELS: LEVELS, PV: PV,
    fromFen: fromFen, toFen: toFen, sq88: sq88, nameOf: nameOf, onHill: onHill,
    attacked: attacked, inCheck: inCheck, findKing: findKing, legalMoves: legalMoves,
    apply: apply, evalPos: evalPos, gameEnd: gameEnd, quickEnd: quickEnd,
    pickMove: pickMove, perft: perft, genPseudo: genPseudo
  };
  if (typeof window !== 'undefined') window.VEngine = Engine;
  else if (typeof module !== 'undefined' && module.exports) module.exports = Engine;

  /* ==========================================================================
     الكلام
     ========================================================================== */
  var VAR = {
    standard: { id: 'standard', glyph: '♟', ar: 'عادي', en: 'Standard',
      ruleAr: 'شطرنج عادي بنفس القواعد المعروفة.', ruleEn: 'Ordinary chess.' },
    koth: { id: 'koth', glyph: '♔', ar: 'ملك التل', en: 'King of the Hill',
      ruleAr: 'أول واحد يوصّل ملكه لأي مربع من النص (d4 · d5 · e4 · e5) يكسب.',
      ruleEn: 'First to walk a king onto d4, d5, e4 or e5 wins.' },
    threecheck: { id: 'threecheck', glyph: '✚', ar: '٣ كش', en: 'Three-check',
      ruleAr: 'أول واحد يعمل كش ٣ مرات يكسب — الكش بيتعدّ لكل لاعب لوحده.',
      ruleEn: 'First to give three checks wins; each side counts its own.' },
    atomic: { id: 'atomic', glyph: '✷', ar: 'ذرّي', en: 'Atomic',
      ruleAr: 'القطعة اللي بتتاكل بتفرقع هي واللي حواليها (ما عدا البيادق). الملك مايتاخدش كش — لو انفجر خسرت.',
      ruleEn: 'A capture explodes both pieces and the neighbours (pawns survive). A king cannot be taken: if it blows up, you lose.' }
  };
  var ORDER = ['koth', 'threecheck', 'atomic'];

  var TX = {
    ar: {
      nav: 'أوضاع', navShort: 'أوضاع',
      title: 'أوضاع اللعب', sub: 'تلات قواعد بديلة، كلها على جهازك من غير سيرفر — والمحرك والبوت بيشتغلوا في التلاتة.',
      homeTitle: 'أوضاع اللعب', homeDesc: 'ملك التل · ٣ كش · ذرّي',
      pick: 'اختار الوضع', level: 'مستوى البوت', color: 'لونك',
      white: 'أبيض', black: 'أسود', random: 'عشوائي',
      start: 'ابدأ اللعب', resume: 'كمّل آخر مباراة',
      chalTitle: 'تحدي نفس الوضع',
      chalSub: 'اختار وضع أو الصق FEN، ابعت اللينك لصاحبك، وكل واحد يلعب من نفس الوضع. بعد ما تخلصوا تقارنوا النتيجة وعدد النقلات.',
      fen: 'الوضع (FEN)', useLast: 'هات آخر وضع', useCurrent: 'الوضع الحالي',
      makeLink: 'اعمل لينك التحدي', makeLive: 'تحدي مباشر (ضدي)',
      copy: 'انسخ', copied: 'اتنسخ ✓', linkReady: 'اللينك جاهز — ابعته لصاحبك:',
      liveWait: 'مستني صاحبك يدخل… سيب الصفحة مفتوحة. الكود: {c}',
      liveJoin: 'صاحبك مستنيك — ادخل تلعب ضده', liveEnter: 'ادخل المباراة',
      liveFail: 'الاتصال ما قامش. اتأكد إن النت شغال عندكم الاتنين، أو العبوا نفس الوضع كل واحد لوحده وقارنوا بالكود.',
      chalFrom: 'تحدي من {n}', chalAnon: 'تحدي وضع',
      playBot: 'العب ضد البوت', playLive: 'العب ضدي (مباشر)',
      myResult: 'نتيجتك: {r} في {m} نقلة', friendResult: 'نتيجة صاحبك',
      codeBox: 'كود النتيجة', codeHint: 'الصق كود صاحبك عشان تقارنوا',
      compare: 'قارن', cmpTitle: 'مين كمّل أحسن؟',
      you: 'أنت', friend: 'صاحبك', result: 'النتيجة', movesN: 'النقلات',
      betterYou: 'أنت كمّلت أحسن', betterFriend: 'صاحبك كمّل أحسن', betterTie: 'اتعادلتم',
      badCode: 'الكود مش مفهوم — اتأكد إنه متنسخ كامل',
      copyCode: 'انسخ كود النتيجة',
      win: 'كسبت', loss: 'خسرت', draw: 'تعادل', cancel: 'إلغاء',
      r_mate: 'كش مات', r_hill: 'الملك وصل التل', r_checks: '٣ كش', r_explode: 'الملك انفجر',
      r_stalemate: 'مفيش نقلات (تعادل)', r_fifty: 'قاعدة الـ ٥٠ نقلة', r_repetition: 'تكرار الوضع',
      r_resign: 'استسلمت', r_liveend: 'صاحبك خرج من المباراة', r_insufficient: 'قطع مش كفاية',
      yourTurn: 'دورك', botTurn: 'بوت بيفكر…', oppTurn: 'دور الخصم',
      bot: 'بوت', levelShort: 'مستوى {n}',
      resign: 'استسلم', undo: 'رجوع', flip: 'اقلب', home: 'الرئيسية', newGame: 'لعبة جديدة',
      chalThis: 'تحدي بالوضع ده', moves: 'النقلات', noMoves: 'لسه مفيش نقلات',
      checks: 'كش', hillNow: 'الملك على التل',
      invalidFen: 'الـ FEN مش مظبوط — اتأكد من الوضع',
      invalidPos: 'الوضع ده خلص أصلاً (حد كسب أو الملك مش موجود)',
      savedResume: 'فيه مباراة محفوظة', review: 'مراجعة', prev: 'السابق', next: 'التالي',
      first: 'الأول', last: 'الآخر', history: 'السجل', saved: 'المباراة اتحفظت في السجل',
      liveTurn: 'دور صاحبك…', liveDead: 'الاتصال قطع',
      noKings: 'الوضع لازم يكون فيه ملكين',
      fenFromLast: 'آخر وضع اتلعب', nothingYet: 'لسه مفيش حاجة تلعبها',
      recent: 'آخر أوضاع لعبتها'
    },
    en: {
      nav: 'Variants', navShort: 'Variants',
      title: 'Game modes', sub: 'Three alternate rule sets, all local with no server - and the engine and bot work in all three.',
      homeTitle: 'Game modes', homeDesc: 'King of the Hill - Three-check - Atomic',
      pick: 'Pick the mode', level: 'Bot level', color: 'Your colour',
      white: 'White', black: 'Black', random: 'Random',
      start: 'Start playing', resume: 'Resume last game',
      chalTitle: 'Same-position challenge',
      chalSub: 'Pick a position or paste a FEN, send the link to a friend, and you both play from it. Then compare the result and the move count.',
      fen: 'Position (FEN)', useLast: 'Use the last position', useCurrent: 'Current position',
      makeLink: 'Make the challenge link', makeLive: 'Live challenge (against me)',
      copy: 'Copy', copied: 'Copied', linkReady: 'Link ready - send it to your friend:',
      liveWait: 'Waiting for your friend... keep this page open. Code: {c}',
      liveJoin: 'Your friend is waiting - join the game', liveEnter: 'Enter the game',
      liveFail: 'The connection did not come up. Check the internet on both sides, or both play the position alone and compare codes.',
      chalFrom: 'Challenge from {n}', chalAnon: 'Position challenge',
      playBot: 'Play against the bot', playLive: 'Play against me (live)',
      myResult: 'Your result: {r} in {m} moves', friendResult: "Your friend's result",
      codeBox: 'Result code', codeHint: 'Paste your friend code to compare',
      compare: 'Compare', cmpTitle: 'Who did better?',
      you: 'You', friend: 'Friend', result: 'Result', movesN: 'Moves',
      betterYou: 'You did better', betterFriend: 'Your friend did better', betterTie: 'A tie',
      badCode: 'That code is not readable - make sure it is complete',
      copyCode: 'Copy the result code',
      win: 'Won', loss: 'Lost', draw: 'Draw', cancel: 'Cancel',
      r_mate: 'Checkmate', r_hill: 'King reached the hill', r_checks: 'Three checks', r_explode: 'King exploded',
      r_stalemate: 'No legal moves (draw)', r_fifty: 'Fifty-move rule', r_repetition: 'Repetition',
      r_resign: 'You resigned', r_liveend: 'Your friend left the game', r_insufficient: 'Not enough material',
      yourTurn: 'Your turn', botTurn: 'Bot is thinking...', oppTurn: 'Opponent to move',
      bot: 'Bot', levelShort: 'Level {n}',
      resign: 'Resign', undo: 'Undo', flip: 'Flip', home: 'Home', newGame: 'New game',
      chalThis: 'Challenge with this position', moves: 'Moves', noMoves: 'No moves yet',
      checks: 'Checks', hillNow: 'King on the hill',
      invalidFen: 'That FEN is not valid - check the position',
      invalidPos: 'This position is already over (someone won, or a king is missing)',
      savedResume: 'A game is saved', review: 'Review', prev: 'Previous', next: 'Next',
      first: 'First', last: 'Last', history: 'History', saved: 'Saved to the history',
      liveTurn: "Friend's turn...", liveDead: 'Connection lost',
      noKings: 'The position needs both kings',
      fenFromLast: 'Last position played', nothingYet: 'Nothing to resume yet',
      recent: 'Recent variant games'
    }
  };
  TX.eg = TX.ar;

  function lang() {
    var l = '';
    try { l = (window.I18N && I18N.getLang && I18N.getLang()) || ''; } catch (e) {}
    if (!l) return 'ar';
    return (l === 'ar' || l === 'eg' || l.indexOf('ar') === 0) ? 'ar' : 'en';
  }
  function isAr() { return lang() === 'ar'; }
  function T(k, p) {
    var d = TX[lang()] || TX.ar;
    var s = d[k] != null ? d[k] : (TX.ar[k] != null ? TX.ar[k] : k);
    if (p) s = String(s).replace(/\{(\w+)\}/g, function (m, key) { return p[key] != null ? p[key] : m; });
    return s;
  }
  function esc(s) {
    if (window.App && App.esc) return App.esc(String(s == null ? '' : s));
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function h(html) {
    if (window.App && App.h) return App.h(html);
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function toast(msg) { if (window.App && App.toast) App.toast(msg); }
  function click() { if (window.Sound && Sound.click) Sound.click(); }
  function varName(id) { var v = VAR[id] || VAR.koth; return isAr() ? v.ar : v.en; }
  function varRule(id) { var v = VAR[id] || VAR.koth; return isAr() ? v.ruleAr : v.ruleEn; }
  function resWord(o) { return o === 'win' ? T('win') : o === 'loss' ? T('loss') : T('draw'); }
  function reasonWord(r) { return T('r_' + (r || 'mate')); }

  /* ---------- helpers on the engine ---------- */
  function asChess(pos) {
    return {
      board: function () {
        var rows = [];
        for (var r = 0; r < 8; r++) {
          var row = [];
          for (var f = 0; f < 8; f++) {
            var p = pos.b[r * 16 + f];
            row.push(p ? { square: FILES[f] + (8 - r), type: p.toLowerCase(), color: isWhiteP(p) ? 'w' : 'b' } : null);
          }
          rows.push(row);
        }
        return rows;
      }
    };
  }

  function sanOf(pos, mv, variant) {
    var s;
    if (mv.flags.indexOf('k') > -1) s = 'O-O';
    else if (mv.flags.indexOf('q') > -1) s = 'O-O-O';
    else {
      var p = mv.piece, isPawn = p === 'p';
      var amb = Engine.legalMoves(pos, variant).filter(function (m) {
        return m.piece === p && m.to === mv.to && m.from !== mv.from;
      });
      var dis = '';
      if (amb.length) {
        var sameFile = amb.some(function (m) { return m.from[0] === mv.from[0]; });
        var sameRank = amb.some(function (m) { return m.from[1] === mv.from[1]; });
        if (!sameFile) dis = mv.from[0];
        else if (!sameRank) dis = mv.from[1];
        else dis = mv.from;
      }
      s = isPawn ? (mv.captured ? mv.from[0] + 'x' : '') : p.toUpperCase() + dis + (mv.captured ? 'x' : '');
      s += mv.to;
      if (mv.promotion) s += '=' + mv.promotion.toUpperCase();
    }
    var nx = Engine.apply(pos, mv, variant);
    var end = Engine.quickEnd(nx, variant);
    if (!end) {
      var legal = Engine.legalMoves(nx, variant);
      if (Engine.inCheck(nx, nx.turn)) s += legal.length ? '+' : '#';
    }
    return s;
  }

  function posKey(pos, variant) {
    return Engine.toFen(pos).split(' ').slice(0, 4).join(' ') + '|' + variant;
  }

  /* ==========================================================================
     المباراة
     ========================================================================== */
  var SAVE_KEY = 'variantsSave';
  var LIVE_S = null;      // the live transport of the current game, if any

  function thinMaterial(pos) {
    var minors = 0;
    for (var i = 0; i < 128; i++) {
      var p = pos.b[i];
      if (!p) continue;
      var t = p.toLowerCase();
      if (t === 'p' || t === 'r' || t === 'q') return false;
      if (t === 'n' || t === 'b') minors++;
    }
    return minors <= 1;
  }

  function findMove(pos, variant, from, to, promo) {
    var list = Engine.legalMoves(pos, variant);
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (m.from === from && m.to === to && (!promo || m.promotion === promo)) return m;
    }
    return null;
  }

  function VGame(st, host) {
    this.st = st;
    this.host = host;
    this.thinking = false;
    this.rv = -1;
    this.startPos = Engine.fromFen(st.startFen);
    this.pos = this.startPos;
    this.ply = [];
    var self = this;
    if (!st.keys || !st.keys.length) st.keys = [posKey(this.startPos, st.variant)];
    this.board = new Board(host, {
      orientation: st.color === 'b' ? 'b' : 'w',
      canSelect: function (sq, color) { return self.canSelect(sq, color); },
      getMoves: function (sq) { return self.movesFrom(sq); },
      onMove: function (from, to, meta) { self.userMove(from, to, meta); }
    });
    /* a re-render (language switch, rotation) rebuilds the board from the moves */
    var p = this.startPos;
    (st.moves || []).forEach(function (m) {
      var mv = findMove(p, st.variant, m[0], m[1], m[2]);
      if (!mv) return;
      var san = sanOf(p, mv, st.variant);
      p = Engine.apply(p, mv, st.variant);
      self.ply.push({ pos: p, mv: mv, san: san });
    });
    this.pos = p;
    this.viewPos = p;
    this.board.setPosition(asChess(p));
    this.paint();
    if (st.review) { this.rv = this.ply.length; this.showPly(this.rv); }
    else if (!st.over) this.maybeBot();
  }

  VGame.prototype.isMyTurn = function () {
    if (this.st.over || this.st.review) return false;
    return this.pos.turn === this.st.color;
  };

  VGame.prototype.canSelect = function (sq, color) {
    if (!this.isMyTurn()) return false;
    return color === this.pos.turn;
  };

  VGame.prototype.movesFrom = function (sq) {
    if (!this.isMyTurn()) return [];
    return Engine.legalMoves(this.pos, this.st.variant).filter(function (m) { return m.from === sq; });
  };

  VGame.prototype.userMove = function (from, to, meta) {
    var list = Engine.legalMoves(this.pos, this.st.variant).filter(function (m) {
      return m.from === from && m.to === to;
    });
    if (!list.length) {
      if (window.Sound && Sound.illegal) Sound.illegal();
      this.board.flashIllegal();
      return;
    }
    var self = this;
    if (list.length > 1 && window.Play && Play.pickPromotion) {
      this.board.setInteractive(false);
      Play.pickPromotion(this.pos.turn, function (pr) {
        self.board.setInteractive(true);
        if (!pr) { self.board.setPosition(asChess(self.pos)); return; }
        var mv = list.filter(function (m) { return m.promotion === pr; })[0];
        if (mv) self.play(mv, false);
      });
      return;
    }
    this.play(list[0], false);
  };

  VGame.prototype.sound = function (mv, next) {
    if (!window.Sound) return;
    try {
      if (Engine.inCheck(next, next.turn) && Sound.check) Sound.check();
      else if (mv.promotion && Sound.promote) Sound.promote();
      else if (mv.captured && Sound.capture) Sound.capture();
      else if (mv.flags.indexOf('k') > -1 || mv.flags.indexOf('q') > -1) { if (Sound.castle) Sound.castle(); }
      else if (Sound.move) Sound.move();
    } catch (e) {}
  };

  VGame.prototype.play = function (mv, remote) {
    if (this.st.over) return;
    var before = this.pos;
    var san = sanOf(before, mv, this.st.variant);
    var next = Engine.apply(before, mv, this.st.variant);
    this.sound(mv, next);
    this.pos = next;
    this.viewPos = next;
    this.ply.push({ pos: next, mv: mv, san: san });
    this.st.moves.push([mv.from, mv.to, mv.promotion || '']);
    this.st.keys.push(posKey(next, this.st.variant));
    this.animate(mv);
    this.paint();
    if (!remote && this.st.live) this.st.live.send({ t: 'mv', from: mv.from, to: mv.to, p: mv.promotion || '' });
    saveState(this.st);
    var end = this.endCheck();
    if (end) { this.finish(end, remote); return; }
    if (!remote) this.maybeBot();
    else this.paint();
  };

  VGame.prototype.animate = function (mv) {
    var self = this;
    var flags = mv.flags || '';
    this.board.animateMove({
      from: mv.from, to: mv.to, piece: mv.piece, color: mv.color,
      captured: mv.captured, promotion: mv.promotion, flags: flags
    });
    /* atomic: what the explosion took away fades out */
    var gone = [];
    Object.keys(this.board.pieces).forEach(function (sq) {
      var p = self.pos.b[sq88(sq)];
      if (!p) { gone.push(sq); return; }
      var node = self.board.pieces[sq];
      if (node && (node.dataset.type !== p.toLowerCase() || node.dataset.color !== (isWhiteP(p) ? 'w' : 'b'))) gone.push(sq);
    });
    gone.forEach(function (sq) { if (sq !== mv.to) self.board.remove(sq, true); });
    setTimeout(function () {
      if (!self.board || self.board.destroyed) return;
      self.board.setPosition(asChess(self.pos));
      self.marks();
    }, 220);
  };

  VGame.prototype.marks = function () {
    var p = this.viewPos || this.pos;
    this.board.setCheck(Engine.inCheck(p, p.turn) ? Engine.nameOf(Engine.findKing(p, p.turn)) : null);
    /* مربعات التل في وضع ملك التل */
    var sqs = this.host.querySelectorAll('.sq');
    for (var i = 0; i < sqs.length; i++) sqs[i].classList.remove('vx-hill');
    if (this.st.variant === 'koth') {
      var names = Object.keys(HILL);
      for (var j = 0; j < names.length; j++) {
        var el = this.board.squareEl(names[j]);
        if (el) el.classList.add('vx-hill');
      }
    }
  };

  VGame.prototype.endCheck = function () {
    var e = Engine.gameEnd(this.pos, this.st.variant);
    if (e) return e;
    var k = posKey(this.pos, this.st.variant), n = 0;
    for (var i = 0; i < this.st.keys.length; i++) if (this.st.keys[i] === k) n++;
    if (n >= 3) return { winner: null, reason: 'repetition' };
    if (this.st.variant === 'standard' && thinMaterial(this.pos)) return { winner: null, reason: 'insufficient' };
    return null;
  };

  VGame.prototype.maybeBot = function () {
    if (this.st.over || this.st.review || this.st.live) return;
    if (this.pos.turn === this.st.color) return;
    var self = this;
    this.thinking = true;
    this.paint();
    setTimeout(function () {
      if (self.st.over || !self.board || self.board.destroyed) return;
      var mv = null;
      try { mv = Engine.pickMove(self.pos, self.st.variant, self.st.level); } catch (e) { mv = null; }
      self.thinking = false;
      if (!mv) { self.paint(); return; }
      self.play(mv, true);
    }, 140);
  };

  VGame.prototype.finish = function (end, remote) {
    if (this.st.over) return;
    this.st.over = true;
    this.thinking = false;
    var outcome = end.winner === null ? 'draw' : (end.winner === this.st.color ? 'win' : 'loss');
    this.st.result = { outcome: outcome, reason: end.reason };
    if (this.st.live && !remote) this.st.live.send({ t: 'end', o: outcome, r: end.reason });
    if (window.Sound) {
      try {
        if (outcome === 'win' && Sound.win) Sound.win();
        else if (outcome === 'loss' && Sound.lose) Sound.lose();
        else if (Sound.draw) Sound.draw();
      } catch (e) {}
    }
    if (!this.st.review && window.History) {
      this.st.recordId = History.add({
        mode: this.st.variant, variant: this.st.variant,
        level: this.st.level, playerColor: this.st.color, startFen: this.st.startFen,
        outcome: outcome, reason: end.reason, moves: this.st.moves.slice(),
        ts: Date.now(), points: 0, variantGame: true,
        playerName: (window.Store && (Store.get('playerName') || '').trim()) || '',
        opponentName: this.st.liveName || ''
      }).id;
    }
    saveState(this.st);
    this.paint();
  };

  VGame.prototype.resign = function () {
    if (this.st.over) return;
    this.finish({ winner: other(this.st.color), reason: 'resign' }, false);
  };

  VGame.prototype.undo = function () {
    if (this.st.over || this.st.review || this.st.live) return false;
    if (!this.ply.length) return false;
    /* the bot's reply and my move both come off */
    var back = this.pos.turn === this.st.color ? 2 : 1;
    if (this.ply.length < back) back = this.ply.length;
    for (var i = 0; i < back; i++) {
      this.ply.pop();
      this.st.moves.pop();
      this.st.keys.pop();
    }
    this.pos = this.ply.length ? this.ply[this.ply.length - 1].pos : this.startPos;
    this.board.setPosition(asChess(this.pos));
    this.board.setInteractive(true);
    this.viewPos = this.pos;
    this.paint();
    saveState(this.st);
    if (this.pos.turn !== this.st.color) this.maybeBot();
    return true;
  };

  VGame.prototype.flip = function () {
    this.board.setOrientation(this.board.orientation === 'w' ? 'b' : 'w');
  };

  VGame.prototype.showPly = function (i) {
    if (!this.st.review) return;
    if (i < 0) i = 0;
    if (i > this.ply.length) i = this.ply.length;
    this.rv = i;
    var p = i === 0 ? this.startPos : this.ply[i - 1].pos;
    this.viewPos = p;
    this.board.setPosition(asChess(p));
    this.board.setInteractive(false);
    var self = this;
    if (i > 0) {
      var mv = this.ply[i - 1].mv;
      this.board.highlightLast(mv.from, mv.to);
      this.board.setCheck(Engine.inCheck(p, p.turn) ? Engine.nameOf(Engine.findKing(p, p.turn)) : null);
    }
    this.paint();
  };

  VGame.prototype.paint = function () {
    if (!this.host || !this.host.isConnected) return;
    this.marks();
    var st = this.st;
    var top = document.getElementById('vxTop'), bot = document.getElementById('vxBot');
    var status = document.getElementById('vxStatus');
    var moves = document.getElementById('vxMoves');
    var meName = (window.Store && (Store.get('playerName') || '').trim()) || T('you');
    var oppName = st.liveName || (T('bot') + ' ' + st.level);
    var oppBadge = st.liveName ? T('friend') : T('levelShort', { n: st.level });
    if (top) top.innerHTML = barHtml(oppName, other(st.color), oppBadge, this.checkBadge(other(st.color)));
    if (bot) bot.innerHTML = barHtml(meName, st.color, T('you'), this.checkBadge(st.color));
    if (status) {
      var txt;
      if (st.over) txt = resWord(st.result ? st.result.outcome : 'draw');
      else if (st.review) txt = T('review');
      else if (this.thinking) txt = T('botTurn');
      else if (this.pos.turn === st.color) txt = T('yourTurn');
      else txt = st.live ? T('liveTurn') : T('botTurn');
      status.textContent = txt;
    }
    if (moves) moves.innerHTML = this.movesHtml();
    var liveDot = document.getElementById('vxLive');
    if (liveDot) liveDot.hidden = !st.live;
    paintResult(st);
  };

  function barHtml(name, color, badge, extra) {
    return '<span class="pdot ' + color + '"></span>' +
      '<span class="pname">' + esc(name) + '</span>' +
      (badge ? '<span class="pbadge">' + esc(badge) + '</span>' : '') +
      (extra || '');
  }

  VGame.prototype.checkBadge = function (color) {
    if (this.st.variant !== 'threecheck') return '';
    var n = this.pos.checks[color] || 0;
    return '<span class="vx-ck" data-c="' + color + '">' + esc(T('checks')) + ' ' + n + '/3</span>';
  };

  VGame.prototype.movesHtml = function () {
    if (!this.ply.length) return '<div class="vx-empty">' + esc(T('noMoves')) + '</div>';
    var rows = [];
    for (var i = 0; i < this.ply.length; i += 2) {
      var a = this.ply[i], b = this.ply[i + 1];
      var rv = this.st.review;
      rows.push('<div class="vx-mrow">' +
        '<span class="vx-mn">' + (i / 2 + 1) + '.</span>' +
        '<span class="vx-ms' + (rv && this.rv === i + 1 ? ' on' : '') + '" dir="ltr" data-i="' + (i + 1) + '">' + esc(a.san) + '</span>' +
        (b ? '<span class="vx-ms' + (rv && this.rv === i + 2 ? ' on' : '') + '" dir="ltr" data-i="' + (i + 2) + '">' + esc(b.san) + '</span>' : '<span class="vx-ms vx-ms-empty"></span>') +
        '</div>');
    }
    return rows.join('');
  };

  /* ==========================================================================
     الحفظ والرجوع
     ========================================================================== */
  function saveState(st) {
    if (!window.Store || !st || st.review) return;
    try {
      Store.set(SAVE_KEY, {
        variant: st.variant, level: st.level, color: st.color, startFen: st.startFen,
        moves: st.moves.slice(), keys: st.keys.slice(), over: !!st.over,
        result: st.result || null, ts: Date.now(), liveName: st.liveName || ''
      });
    } catch (e) {}
  }
  function loadState() {
    try {
      var s = Store.get(SAVE_KEY);
      if (!s || !s.startFen || !s.variant) return null;
      return s;
    } catch (e) { return null; }
  }
  function clearState() { try { Store.set(SAVE_KEY, null); } catch (e) {} }

  /* ==========================================================================
     كود التحدي
     ========================================================================== */
  function b64e(obj) {
    try {
      var s = JSON.stringify(obj);
      var enc = btoa(unescape(encodeURIComponent(s)));
      return enc.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) { return ''; }
  }
  function b64d(str) {
    try {
      var s = String(str || '').replace(/-/g, '+').replace(/_/g, '/');
      while (s.length % 4) s += '=';
      return JSON.parse(decodeURIComponent(escape(atob(s))));
    } catch (e) { return null; }
  }
  function baseUrl() { return String(location.href).split('#')[0]; }
  function myName() {
    var n = window.Store ? (Store.get('playerName') || '') : '';
    return String(n).trim();
  }
  function validFen(text, variant) {
    var fen = String(text || '').trim();
    if (!fen) return null;
    var pos;
    try { pos = Engine.fromFen(fen); } catch (e) { return null; }
    if (Engine.findKing(pos, 'w') < 0 || Engine.findKing(pos, 'b') < 0) return { error: 'noKings' };
    if (Engine.gameEnd(pos, variant || 'standard')) return { error: 'over' };
    return { fen: fen, pos: pos };
  }

  /* ==========================================================================
     شاشة المباراة
     ========================================================================== */
  var CUR = null;      // {st, g, wrap}
  var PENDING = null;  // the config waiting for #/variants/game

  function startGame(cfg) {
    PENDING = cfg;
    if (window.App) App.go('#/variants/game');
    else renderGameRoute();
  }

  function renderGameRoute() {
    var view = document.getElementById('view');
    if (!view) return;
    var st = PENDING;
    if (!st) {
      var s = loadState();
      if (!s) { App.go('#/variants'); return; }
      st = s;
      st.challenge = null;
      st.live = null;
    }
    PENDING = null;
    if (st.live === true) st.live = { send: function (o) { LIVE.send(o); } };
    if (CUR && CUR.g && CUR.g.board) { try { CUR.g.board.destroy(); } catch (e) {} }
    var me = myName() || T('you');
    var isReview = !!st.review;
    var wrap = h('<div class="page vx-page' + (isReview ? ' vx-review' : '') + '">' +
      '<div class="vx-head">' +
      '  <button class="btn ghost vx-icon" id="vxBack" title="' + esc(T('home')) + '">↩</button>' +
      '  <div class="vx-headmain">' +
      '    <div class="vx-title"><span class="vx-glyph">' + (VAR[st.variant] || VAR.koth).glyph + '</span>' +
      '      <b>' + esc(varName(st.variant)) + '</b>' +
      '      <span class="vx-lv">' + esc(isReview ? T('review') : T('levelShort', { n: st.level })) + '</span></div>' +
      '    <div class="vx-status" id="vxStatus"></div>' +
      '  </div>' +
      '  <button class="btn ghost vx-icon" id="vxFlip" title="' + esc(T('flip')) + '">⇅</button>' +
      '</div>' +
      '<div id="vxResult"></div>' +
      '<div class="vx-grid">' +
      '  <div class="vx-main">' +
      '    <div class="pbar" id="vxTop"></div>' +
      '    <div class="vx-boardwrap"><div id="vxBoard" class="vx-board"></div></div>' +
      '    <div class="pbar" id="vxBot"></div>' +
      (isReview
        ? '<div class="vx-ctrl">' +
          '<button class="btn" id="vxFirst">⏮</button>' +
          '<button class="btn" id="vxPrev">◀ ' + esc(T('prev')) + '</button>' +
          '<button class="btn" id="vxNext">' + esc(T('next')) + ' ▶</button>' +
          '<button class="btn" id="vxLast">⏭</button>' +
          '</div>'
        : '') +
      '  </div>' +
      '  <aside class="vx-side">' +
      '    <div class="vx-movehead"><span>' + esc(T('moves')) + '</span><span class="vx-live" id="vxLive" hidden>●</span></div>' +
      '    <div class="vx-moves" id="vxMoves"></div>' +
      '    <div class="vx-actions">' +
      (isReview ? '' :
        '      <button class="btn" id="vxUndo">' + esc(T('undo')) + '</button>' +
        '      <button class="btn ghost" id="vxResign">' + esc(T('resign')) + '</button>') +
      '      <button class="btn" id="vxChal">' + esc(T('chalThis')) + '</button>' +
      '      <button class="btn ghost" id="vxHome">' + esc(T('home')) + '</button>' +
      '    </div>' +
      '  </aside>' +
      '</div>' +
      '</div>');
    view.appendChild(wrap);
    var g = new VGame(st, wrap.querySelector('#vxBoard'));
    CUR = { st: st, g: g, wrap: wrap };
    wrap.querySelector('#vxBack').addEventListener('click', function () { click(); App.go('#/variants'); });
    wrap.querySelector('#vxFlip').addEventListener('click', function () { click(); g.flip(); });
    wrap.querySelector('#vxHome').addEventListener('click', function () { click(); App.go('#/home'); });
    var undo = wrap.querySelector('#vxUndo');
    if (undo) undo.addEventListener('click', function () {
      click();
      if (!g.undo()) toast(T('noMoves'));
    });
    var resign = wrap.querySelector('#vxResign');
    if (resign) resign.addEventListener('click', function () {
      if (st.over) return;
      App.modal({
        title: T('resign'),
        html: '<p>' + esc(T('resign')) + '?</p>',
        actions: [
          { label: T('cancel'), kind: 'ghost' },
          { label: T('resign'), kind: 'danger', onClick: function () { g.resign(); } }
        ]
      });
    });
    wrap.querySelector('#vxChal').addEventListener('click', function () {
      click();
      CHAL_SEED = { fen: Engine.toFen(g.pos), variant: st.variant };
      App.go('#/variants');
      setTimeout(function () {
        var sec = document.getElementById('vxChalBox');
        if (sec && sec.scrollIntoView) sec.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 80);
    });
    var moves = wrap.querySelector('#vxMoves');
    if (moves && isReview) {
      moves.addEventListener('click', function (e) {
        var el = e.target;
        while (el && el !== moves && !el.dataset.i) el = el.parentNode;
        if (el && el.dataset && el.dataset.i) { click(); g.showPly(+el.dataset.i); }
      });
    }
    if (isReview) {
      wrap.querySelector('#vxFirst').addEventListener('click', function () { click(); g.showPly(0); });
      wrap.querySelector('#vxPrev').addEventListener('click', function () { click(); g.showPly(g.rv - 1); });
      wrap.querySelector('#vxNext').addEventListener('click', function () { click(); g.showPly(g.rv + 1); });
      wrap.querySelector('#vxLast').addEventListener('click', function () { click(); g.showPly(g.ply.length); });
    }
    paintResult(st);
  }

  function paintResult(st) {
    var box = document.getElementById('vxResult');
    if (!box) return;
    if (!st.over || !st.result) { box.innerHTML = ''; return; }
    var o = st.result.outcome;
    var code = codeOf({ g: st.variant, o: o, m: st.moves.length, n: myName() });
    var chal = st.challenge;
    box.innerHTML = '<div class="vx-res ' + o + '">' +
      '<div class="vx-res-t">' + esc(resWord(o)) + '</div>' +
      '<div class="vx-res-s">' + esc(reasonWord(st.result.reason)) + '</div>' +
      '<div class="vx-res-n">' + esc(T('movesN')) + ': ' + st.moves.length + '</div>' +
      (chal ? '<div class="vx-res-mine">' + esc(T('myResult', { r: resWord(o), m: st.moves.length })) + '</div>' : '') +
      '<div class="vx-res-a">' +
      '  <button class="btn primary" id="vxNew">' + esc(T('newGame')) + '</button>' +
      '  <button class="btn" id="vxCopyCode">' + esc(T('copyCode')) + '</button>' +
      '  <button class="btn ghost" id="vxToHistory">' + esc(T('history')) + '</button>' +
      '</div>' +
      '<div class="vx-code" id="vxCode">' + esc(code) + '</div>' +
      '</div>';
    var nb = box.querySelector('#vxNew');
    if (nb) nb.addEventListener('click', function () {
      click();
      startGame({ variant: st.variant, level: st.level, color: st.color, startFen: START_FEN, moves: [], keys: [] });
    });
    var cb = box.querySelector('#vxCopyCode');
    if (cb) cb.addEventListener('click', function () { copyText(code); });
    var hb = box.querySelector('#vxToHistory');
    if (hb) hb.addEventListener('click', function () { click(); App.go('#/history'); });
  }

  function copyText(txt) {
    function done() { toast(T('copied')); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, function () { fallbackCopy(txt, done); });
        return;
      }
    } catch (e) {}
    fallbackCopy(txt, done);
  }
  function fallbackCopy(txt, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      done();
    } catch (e) { toast(txt); }
  }

  function codeOf(o) {
    return 'VCH1-' + b64e({ g: o.g, o: o.o, m: o.m, n: o.n || '' });
  }
  function readCode(txt) {
    var s = String(txt || '').trim();
    if (!s) return null;
    var i = s.indexOf('VCH1-');
    if (i >= 0) s = s.slice(i + 5);
    else {
      var j = s.indexOf('#/variants/challenge/');
      if (j >= 0) { var payload = b64d(s.slice(j + 21).trim()); return payload ? { g: payload.g, o: payload.o, m: payload.m, n: payload.n } : null; }
    }
    var o = b64d(s.split(/\s/)[0]);
    if (!o || !o.g || !o.o) return null;
    return { g: o.g, o: o.o, m: +o.m || 0, n: o.n || '' };
  }

  /* ==========================================================================
     الشاشة الرئيسية للأوضاع
     ========================================================================== */
  var PICK = { variant: 'koth', level: 3, color: 'w' };
  var CHAL_SEED = null;

  function botName(n) {
    try {
      var s = window.I18N && I18N.t('bot.' + n + '.name');
      if (s && s !== 'bot.' + n + '.name') return s;
    } catch (e) {}
    return T('bot') + ' ' + n;
  }

  function lastFen() {
    var s = loadState();
    if (s) {
      try {
        var pos = Engine.fromFen(s.startFen);
        (s.moves || []).forEach(function (m) {
          var mv = findMove(pos, s.variant, m[0], m[1], m[2]);
          if (mv) pos = Engine.apply(pos, mv, s.variant);
        });
        return { fen: Engine.toFen(pos), variant: s.variant };
      } catch (e) {}
    }
    var rec = lastVariantRecord();
    if (rec) {
      try {
        var p = Engine.fromFen(rec.startFen || START_FEN);
        (rec.moves || []).forEach(function (m) {
          var mv = findMove(p, rec.variant, m[0], m[1], m[2]);
          if (mv) p = Engine.apply(p, mv, rec.variant);
        });
        return { fen: Engine.toFen(p), variant: rec.variant };
      } catch (e) {}
    }
    return { fen: START_FEN, variant: PICK.variant };
  }

  function variantRecords() {
    if (!window.History) return [];
    return History.all().filter(function (r) { return r && r.variant; });
  }
  function lastVariantRecord() { var l = variantRecords(); return l[0] || null; }

  function renderLobby() {
    var view = document.getElementById('view');
    if (!view) return;
    var saved = loadState();
    var last = lastFen();
    var recs = variantRecords().slice(0, 6);
    var wrap = h('<div class="page vx-page">' +
      '<div class="page-head"><h2 class="page-title">' + esc(T('title')) + '</h2>' +
      '<p class="page-sub">' + esc(T('sub')) + '</p></div>' +
      '<div class="vx-cards" id="vxCards">' +
      ORDER.map(function (id) {
        var v = VAR[id];
        return '<button class="vx-card' + (PICK.variant === id ? ' on' : '') + '" data-v="' + id + '">' +
          '<span class="vx-card-g">' + v.glyph + '</span>' +
          '<span class="vx-card-t">' + esc(isAr() ? v.ar : v.en) + '</span>' +
          '<span class="vx-card-d">' + esc(isAr() ? v.ruleAr : v.ruleEn) + '</span>' +
          '</button>';
      }).join('') +
      '</div>' +
      '<div class="vx-setup">' +
      '  <div class="vx-row"><span class="vx-lab">' + esc(T('level')) + '</span>' +
      '    <div class="chip-row" id="vxLevels">' +
      [1, 2, 3, 4, 5, 6].map(function (n) {
        return '<button class="chip' + (PICK.level === n ? ' on' : '') + '" data-l="' + n + '">' + esc(botName(n)) + '</button>';
      }).join('') + '</div></div>' +
      '  <div class="vx-row"><span class="vx-lab">' + esc(T('color')) + '</span>' +
      '    <div class="chip-row" id="vxColors">' +
      ['w', 'b', 'r'].map(function (c) {
        var lab = c === 'w' ? T('white') : c === 'b' ? T('black') : T('random');
        return '<button class="chip' + (PICK.color === c ? ' on' : '') + '" data-c="' + c + '">' + esc(lab) + '</button>';
      }).join('') + '</div></div>' +
      '  <div class="vx-row vx-row-go">' +
      '    <button class="btn primary big" id="vxStart">' + esc(T('start')) + '</button>' +
      (saved && !saved.over ? '    <button class="btn big" id="vxResume">' + esc(T('resume')) + '</button>' : '') +
      '  </div>' +
      '</div>' +
      '<section class="vx-sec" id="vxChalBox">' +
      '  <h3 class="vx-sec-t">' + esc(T('chalTitle')) + '</h3>' +
      '  <p class="vx-sec-s">' + esc(T('chalSub')) + '</p>' +
      '  <label class="vx-lab" for="vxFen">' + esc(T('fen')) + '</label>' +
      '  <textarea class="vx-fen" id="vxFen" dir="ltr" spellcheck="false" rows="2"></textarea>' +
      '  <div class="vx-fen-row">' +
      '    <button class="btn ghost" id="vxUseLast">' + esc(T('useLast')) + '</button>' +
      '    <div class="chip-row" id="vxChalVar">' +
      ORDER.concat(['standard']).map(function (id) {
        return '<button class="chip' + (id === PICK.variant ? ' on' : '') + '" data-cv="' + id + '">' + esc(varName(id)) + '</button>';
      }).join('') + '</div>' +
      '  </div>' +
      '  <div class="vx-fen-row">' +
      '    <button class="btn primary" id="vxMake">' + esc(T('makeLink')) + '</button>' +
      '    <button class="btn" id="vxMakeLive">' + esc(T('makeLive')) + '</button>' +
      '  </div>' +
      '  <div class="vx-out" id="vxOut"></div>' +
      '</section>' +
      '<section class="vx-sec">' +
      '  <h3 class="vx-sec-t">' + esc(T('cmpTitle')) + '</h3>' +
      '  <p class="vx-sec-s">' + esc(T('codeHint')) + '</p>' +
      '  <div class="vx-fen-row">' +
      '    <input class="vx-code-in" id="vxCodeIn" dir="ltr" spellcheck="false" placeholder="VCH1-...">' +
      '    <button class="btn" id="vxCompare">' + esc(T('compare')) + '</button>' +
      '  </div>' +
      '  <div class="vx-out" id="vxCmp"></div>' +
      '</section>' +
      (recs.length ? '<section class="vx-sec"><h3 class="vx-sec-t">' + esc(T('recent')) + '</h3>' +
        '<div class="vx-recent">' + recs.map(function (r) {
          return '<button class="vx-rec" data-id="' + esc(r.id) + '">' +
            '<span class="vx-rec-r ' + (r.outcome === 'win' ? 'win' : r.outcome === 'loss' ? 'loss' : 'draw') + '">' + esc(resWord(r.outcome)) + '</span>' +
            '<span class="vx-rec-n">' + esc(varName(r.variant)) + ' · ' + esc(botName(r.level || 3)) + '</span>' +
            '<span class="vx-rec-m">' + Math.ceil((r.moves || []).length / 2) + ' ' + esc(T('movesN')) + '</span>' +
            '</button>';
        }).join('') + '</div></section>' : '') +
      '</div>');
    view.appendChild(wrap);

    wrap.querySelector('#vxCards').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-v]') : null;
      if (!b) return;
      click();
      PICK.variant = b.dataset.v;
      var all = wrap.querySelectorAll('#vxCards .vx-card');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === b);
    });
    wrap.querySelector('#vxLevels').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-l]') : null;
      if (!b) return;
      click();
      PICK.level = +b.dataset.l;
      var all = this.querySelectorAll('.chip');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === b);
    });
    wrap.querySelector('#vxColors').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-c]') : null;
      if (!b) return;
      click();
      PICK.color = b.dataset.c;
      var all = this.querySelectorAll('.chip');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === b);
    });
    wrap.querySelector('#vxStart').addEventListener('click', function () {
      click();
      var color = PICK.color === 'r' ? (Math.random() < 0.5 ? 'w' : 'b') : PICK.color;
      startGame({ variant: PICK.variant, level: PICK.level, color: color, startFen: START_FEN, moves: [], keys: [] });
    });
    var rb = wrap.querySelector('#vxResume');
    if (rb) rb.addEventListener('click', function () { click(); App.go('#/variants/game'); });

    /* --- التحدي --- */
    var fenBox = wrap.querySelector('#vxFen');
    fenBox.value = last.fen;
    var chalVar = PICK.variant;
    if (CHAL_SEED) {
      fenBox.value = CHAL_SEED.fen;
      chalVar = CHAL_SEED.variant;
      var seedChips = wrap.querySelectorAll('#vxChalVar .chip');
      for (var si = 0; si < seedChips.length; si++) seedChips[si].classList.toggle('on', seedChips[si].dataset.cv === chalVar);
      CHAL_SEED = null;
    }
    wrap.querySelector('#vxChalVar').addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-cv]') : null;
      if (!b) return;
      click();
      chalVar = b.dataset.cv;
      var all = this.querySelectorAll('.chip');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i] === b);
    });
    wrap.querySelector('#vxUseLast').addEventListener('click', function () {
      click();
      var l = lastFen();
      fenBox.value = l.fen;
      var all = wrap.querySelectorAll('#vxChalVar .chip');
      for (var i = 0; i < all.length; i++) all[i].classList.toggle('on', all[i].dataset.cv === l.variant);
      chalVar = l.variant;
    });
    function chalPayload() {
      var v = validFen(fenBox.value, chalVar);
      if (!v || v.error) { toast(T(v && v.error === 'over' ? 'invalidPos' : 'invalidFen')); return null; }
      var p = { v: 1, g: chalVar, f: v.fen, l: PICK.level, c: PICK.color === 'r' ? 'w' : PICK.color, n: myName() };
      /* لو أنت لعبت نفس الوضع قبل كده، نتيجتك تروح مع اللينك */
      var rec = variantRecords().filter(function (r) {
        return r.variant === chalVar && r.startFen === v.fen;
      })[0];
      if (rec) { p.o = rec.outcome; p.m = (rec.moves || []).length; }
      return p;
    }
    wrap.querySelector('#vxMake').addEventListener('click', function () {
      click();
      var p = chalPayload();
      if (!p) return;
      var link = baseUrl() + '#/variants/challenge/' + b64e(p);
      showLink(wrap.querySelector('#vxOut'), link, p);
    });
    wrap.querySelector('#vxMakeLive').addEventListener('click', function () {
      click();
      var p = chalPayload();
      if (!p) return;
      var box = wrap.querySelector('#vxOut');
      var code = randCode();
      p.r = code;
      var link = baseUrl() + '#/variants/challenge/' + b64e(p);
      box.innerHTML = '<div class="vx-wait"><b>' + esc(T('liveWait', { c: code })) + '</b>' +
        '<div class="vx-link">' + esc(link) + '</div>' +
        '<div class="vx-fen-row"><button class="btn" id="vxCopyLink">' + esc(T('copy')) + '</button>' +
        '<button class="btn ghost" id="vxCancelLive">✕</button></div></div>';
      box.querySelector('#vxCopyLink').addEventListener('click', function () { copyText(link); });
      box.querySelector('#vxCancelLive').addEventListener('click', function () { click(); LIVE.stop(); box.innerHTML = ''; });
      LIVE.host(code, p, function (cfg, guestName) {
        startGame({
          variant: p.g, level: p.l, color: 'w', startFen: p.f, moves: [], keys: [],
          live: true, liveName: guestName || T('friend'), challenge: p
        });
      }, function (msg) {
        toast(msg);
      });
    });

    /* --- المقارنة --- */
    wrap.querySelector('#vxCompare').addEventListener('click', function () {
      click();
      var code = readCode(wrap.querySelector('#vxCodeIn').value);
      var out = wrap.querySelector('#vxCmp');
      if (!code) { out.innerHTML = '<div class="vx-err">' + esc(T('badCode')) + '</div>'; return; }
      var mine = null;
      var recs2 = variantRecords().filter(function (r) { return r.variant === code.g; });
      if (recs2.length) mine = { o: recs2[0].outcome, m: (recs2[0].moves || []).length, n: myName() };
      out.innerHTML = cmpHtml(mine, code);
    });

    var recent = wrap.querySelector('.vx-recent');
    if (recent) recent.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-id]') : null;
      if (!b) return;
      click();
      App.go('#/variants/replay/' + b.dataset.id);
    });
  }

  function showLink(box, link, p) {
    box.innerHTML = '<div class="vx-wait"><b>' + esc(T('linkReady')) + '</b>' +
      '<div class="vx-link">' + esc(link) + '</div>' +
      '<div class="vx-fen-row"><button class="btn" id="vxCopyLink">' + esc(T('copy')) + '</button>' +
      '<button class="btn ghost" id="vxTryMine">' + esc(T('playBot')) + '</button></div></div>';
    box.querySelector('#vxCopyLink').addEventListener('click', function () { copyText(link); });
    box.querySelector('#vxTryMine').addEventListener('click', function () {
      click();
      startGame({ variant: p.g, level: p.l, color: p.c, startFen: p.f, moves: [], keys: [], challenge: p });
    });
  }

  function rankOf(o) { return o === 'win' ? 3 : o === 'draw' ? 2 : 1; }
  function cmpHtml(mine, theirs) {
    var a = mine || { o: null, m: 0 };
    var b = theirs || { o: null, m: 0 };
    var rows = [];
    function line(label, o, m, cls) {
      return '<div class="vx-cmp-row"><span class="vx-cmp-l">' + esc(label) + '</span>' +
        '<span class="vx-cmp-r ' + cls + '">' + (o ? esc(resWord(o)) : '—') + '</span>' +
        '<span class="vx-cmp-m">' + (m ? m + ' ' + esc(T('movesN')) : '—') + '</span></div>';
    }
    var verdict = '';
    if (a.o && b.o) {
      var ra = rankOf(a.o), rb = rankOf(b.o);
      var better = 0;
      if (ra !== rb) better = ra > rb ? 1 : -1;
      else if (a.m !== b.m) {
        if (a.o === 'win') better = a.m < b.m ? 1 : -1;
        else better = a.m > b.m ? 1 : -1;
      }
      verdict = better === 0 ? T('betterTie') : better > 0 ? T('betterYou') : T('betterFriend');
      rows.push(line(T('you'), a.o, a.m, a.o));
      rows.push(line(b.n ? b.n : T('friend'), b.o, b.m, b.o));
      return '<div class="vx-cmp"><div class="vx-cmp-v">' + esc(verdict) + '</div>' + rows.join('') + '</div>';
    }
    rows.push(line(T('you'), a.o, a.m, a.o));
    rows.push(line(b.n ? b.n : T('friend'), b.o, b.m, b.o));
    return '<div class="vx-cmp">' + rows.join('') + '</div>';
  }

  function randCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 5; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  /* ==========================================================================
     صفحة التحدي (اللي صاحبك بيفتحها)
     ========================================================================== */
  var PREVIEW = null;

  function renderChallenge(code) {
    var view = document.getElementById('view');
    if (!view) return;
    var p = b64d(code);
    if (!p || !p.g || !p.f) { badChallenge(T('badCode')); return; }
    var v = validFen(p.f, p.g);
    if (!v || v.error) { badChallenge(T(v && v.error === 'over' ? 'invalidPos' : 'invalidFen')); return; }
    var vv = VAR[p.g] || VAR.koth;
    var from = (p.n || '').trim();
    var who = from || T('chalAnon');
    var wrap = h('<div class="page vx-page vx-chal-page">' +
      '<div class="page-head"><h2 class="page-title">' + esc(T('chalTitle')) + '</h2>' +
      '<p class="page-sub">' + esc(T('chalFrom', { n: who })) + '</p></div>' +
      '<div class="vx-chal-card">' +
      '  <div class="vx-chal-top"><span class="vx-glyph">' + vv.glyph + '</span>' +
      '    <b>' + esc(isAr() ? vv.ar : vv.en) + '</b>' +
      '    <span class="vx-lv">' + esc(T('levelShort', { n: p.l || 3 })) + '</span>' +
      '    <span class="vx-lv">' + esc((p.c === 'b' ? T('black') : T('white'))) + '</span></div>' +
      '  <p class="vx-chal-rule">' + esc(isAr() ? vv.ruleAr : vv.ruleEn) + '</p>' +
      '  <div class="vx-chal-board"><div id="vxPrev" class="vx-board"></div></div>' +
      (p.o ? '  <div class="vx-chal-res">' + esc(T('friendResult')) + ': <b>' + esc(resWord(p.o)) + '</b> · ' + (+p.m || 0) + ' ' + esc(T('movesN')) + '</div>' : '') +
      '  <div class="vx-chal-acts">' +
      '    <button class="btn primary big" id="vxPlayBot">' + esc(T('playBot')) + '</button>' +
      (p.r ? '    <button class="btn big" id="vxPlayLive">' + esc(T('playLive')) + '</button>' : '') +
      '    <button class="btn ghost" id="vxChalHome">' + esc(T('home')) + '</button>' +
      '  </div>' +
      '  <div class="vx-out" id="vxChalOut"></div>' +
      '</div>' +
      '</div>');
    view.appendChild(wrap);
    var b = new Board(wrap.querySelector('#vxPrev'), {
      orientation: p.c === 'b' ? 'b' : 'w',
      canSelect: function () { return false; },
      getMoves: function () { return []; },
      onMove: function () {}
    });
    b.setPosition(asChess(Engine.fromFen(p.f)));
    PREVIEW = b;
    wrap.querySelector('#vxPlayBot').addEventListener('click', function () {
      click();
      startGame({
        variant: p.g, level: p.l || 3, color: p.c === 'b' ? 'b' : 'w',
        startFen: p.f, moves: [], keys: [], challenge: p
      });
    });
    var lv = wrap.querySelector('#vxPlayLive');
    if (lv) lv.addEventListener('click', function () {
      click();
      var out = wrap.querySelector('#vxChalOut');
      out.innerHTML = '<div class="vx-wait">…</div>';
      LIVE.join(p.r, function (cfg, hostName) {
        startGame({
          variant: p.g, level: p.l || 3, color: 'b', startFen: p.f, moves: [], keys: [],
          live: true, liveName: hostName || T('friend'), challenge: p
        });
      }, function (msg) {
        out.innerHTML = '<div class="vx-err">' + esc(msg) + '</div>' +
          '<div class="vx-fen-row"><button class="btn" id="vxPlayBot2">' + esc(T('playBot')) + '</button></div>';
        var b2 = out.querySelector('#vxPlayBot2');
        if (b2) b2.addEventListener('click', function () {
          startGame({ variant: p.g, level: p.l || 3, color: p.c === 'b' ? 'b' : 'w', startFen: p.f, moves: [], keys: [], challenge: p });
        });
      });
    });
    wrap.querySelector('#vxChalHome').addEventListener('click', function () { click(); App.go('#/home'); });
  }

  function badChallenge(msg) {
    var view = document.getElementById('view');
    if (!view) return;
    var wrap = h('<div class="page vx-page"><div class="page-head"><h2 class="page-title">' + esc(T('chalTitle')) + '</h2></div>' +
      '<div class="vx-err">' + esc(msg) + '</div>' +
      '<div class="vx-fen-row"><button class="btn" id="vxGoVariants">' + esc(T('title')) + '</button></div></div>');
    view.appendChild(wrap);
    wrap.querySelector('#vxGoVariants').addEventListener('click', function () { click(); App.go('#/variants'); });
  }

  function renderReplay(id) {
    var rec = window.History ? History.get(id) : null;
    if (!rec || !rec.variant) { App.go('#/variants'); return; }
    PENDING = {
      variant: rec.variant, level: rec.level || 3, color: rec.playerColor === 'b' ? 'b' : 'w',
      startFen: rec.startFen || START_FEN, moves: (rec.moves || []).slice(),
      keys: [], over: true, review: true, recordId: rec.id,
      result: { outcome: rec.outcome, reason: rec.reason }
    };
    renderGameRoute();
  }

  /* ==========================================================================
     الاتصال المباشر (WebRTC عن طريق PeerJS — نفس اللي بيتسخدم في مباراة صاحبك)
     ========================================================================== */
  var LIVE = {
    peer: null, conn: null, code: '', role: '', dead: false, ping: 0, tries: 0,
    onStart: null, onErr: null,
    load: function () {
      if (window.Peer) return Promise.resolve();
      if (LIVE._p) return LIVE._p;
      LIVE._p = new Promise(function (resolve, reject) {
        var srcs = ['js/peerjs.min.js', 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'], i = 0;
        function next() {
          if (window.Peer) return resolve();
          if (i >= srcs.length) return reject(new Error('peer load failed'));
          var s = document.createElement('script');
          s.src = srcs[i++];
          s.async = true;
          s.onload = function () { window.Peer ? resolve() : next(); };
          s.onerror = next;
          document.head.appendChild(s);
        }
        next();
      });
      return LIVE._p;
    },
    attach: function (conn) {
      LIVE.conn = conn;
      conn.on('data', function (d) { LIVE.data(d); });
      conn.on('close', function () { LIVE.dead = true; toast(T('liveDead')); });
      conn.on('error', function () { LIVE.dead = true; });
    },
    data: function (d) {
      if (!d || typeof d !== 'object') return;
      if (d.t === 'ping') { LIVE.send({ t: 'pong' }); return; }
      if (d.t === 'pong') return;
      if (d.t === 'hi' && LIVE.role === 'host') {
        LIVE.send({ t: 'cfg', g: LIVE.cfg.g, f: LIVE.cfg.f, l: LIVE.cfg.l, c: 'w', n: myName() });
        if (LIVE.onStart) LIVE.onStart(LIVE.cfg, (d.n || '').trim());
        return;
      }
      if (d.t === 'cfg' && LIVE.role === 'guest') {
        if (LIVE.onStart) LIVE.onStart({ g: d.g, f: d.f, l: d.l, c: d.c, n: d.n }, (d.n || '').trim());
        return;
      }
      if (!CUR || !CUR.g || !CUR.st.live) return;
      if (d.t === 'mv') {
        var mv = findMove(CUR.g.pos, CUR.st.variant, d.from, d.to, d.p || null);
        if (mv) CUR.g.play(mv, true);
        return;
      }
      if (d.t === 'end') {
        var mine = d.o === 'win' ? 'loss' : d.o === 'loss' ? 'win' : 'draw';
        CUR.g.finish({ winner: mine === 'draw' ? null : (mine === 'win' ? CUR.st.color : other(CUR.st.color)), reason: d.r || 'resign' }, true);
      }
    },
    host: function (code, cfg, onStart, onErr) {
      LIVE.stop();
      LIVE.role = 'host'; LIVE.code = code; LIVE.cfg = cfg; LIVE.onStart = onStart; LIVE.onErr = onErr;
      LIVE.load().then(function () {
        var peer;
        try { peer = new window.Peer('shab7v-' + code); } catch (e) { onErr(T('liveFail')); return; }
        LIVE.peer = peer;
        peer.on('open', function () {});
        peer.on('connection', function (conn) {
          LIVE.attach(conn);
          conn.on('open', function () {});
        });
        peer.on('error', function (err) {
          var t = err && err.type;
          if (t === 'unavailable-id') { onErr(T('liveFail')); return; }
          if (t === 'peer-unavailable') return;
          onErr(T('liveFail'));
        });
        peer.on('disconnected', function () { try { peer.reconnect(); } catch (e) {} });
      }).catch(function () { onErr(T('liveFail')); });
    },
    join: function (code, onStart, onErr) {
      LIVE.stop();
      LIVE.role = 'guest'; LIVE.code = code; LIVE.onStart = onStart; LIVE.onErr = onErr;
      var failed = false;
      var timer = setTimeout(function () { if (!LIVE.conn) { failed = true; onErr(T('liveFail')); } }, 14000);
      LIVE.load().then(function () {
        var peer;
        try { peer = new window.Peer(); } catch (e) { clearTimeout(timer); onErr(T('liveFail')); return; }
        LIVE.peer = peer;
        peer.on('open', function () {
          var conn = peer.connect('shab7v-' + code, { reliable: true });
          LIVE.attach(conn);
          conn.on('open', function () { clearTimeout(timer); LIVE.send({ t: 'hi', n: myName() }); });
        });
        peer.on('error', function (err) {
          var t = err && err.type;
          if (t === 'peer-unavailable') { clearTimeout(timer); onErr(T('liveFail')); return; }
          clearTimeout(timer);
          onErr(T('liveFail'));
        });
      }).catch(function () { clearTimeout(timer); onErr(T('liveFail')); });
    },
    send: function (o) {
      if (!LIVE.conn || !LIVE.conn.open) return;
      try { LIVE.conn.send(o); } catch (e) {}
    },
    stop: function () {
      if (LIVE.ping) { clearInterval(LIVE.ping); LIVE.ping = 0; }
      try { if (LIVE.conn) LIVE.conn.close(); } catch (e) {}
      try { if (LIVE.peer) LIVE.peer.destroy(); } catch (e) {}
      LIVE.conn = null; LIVE.peer = null; LIVE.dead = false;
      LIVE.onStart = null;
    }
  };

  /* ==========================================================================
     السجل: سطر الوضع في قائمة المباريات
     ========================================================================== */
  function patchHistory() {
    if (!window.History) return;
    if (!History.__vxPatched) {
      History.__vxPatched = true;
      var origOpp = History.opponentText;
      History.opponentText = function (rec) {
        if (rec && rec.variant) {
          return rec.opponentName ? String(rec.opponentName) : botName(rec.level || 3);
        }
        return origOpp.apply(History, arguments);
      };
    }
    if (App.render && !App.__vxHistWrap) {
      App.__vxHistWrap = true;
      var origRender = History.render;
      History.render = function () {
        var r = origRender.apply(History, arguments);
        try { decorateHistory(); } catch (e) {}
        return r;
      };
    }
  }

  function decorateHistory() {
    var rows = document.querySelectorAll('.hist-item .hrow[data-id]');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row.dataset.vxDone) continue;
      var rec = History.get(row.dataset.id);
      if (!rec || !rec.variant) continue;
      row.dataset.vxDone = '1';
      var badge = document.createElement('span');
      badge.className = 'vx-hbadge';
      badge.textContent = varName(rec.variant);
      var mid = row.querySelector('.hmid');
      if (mid) mid.insertBefore(badge, mid.firstChild);
      /* سطر الوضع بيفتح صفحة مراجعة بالمحرك بتاع الوضع، مش تحليل Stockfish */
      var fresh = row.cloneNode(true);
      row.parentNode.replaceChild(fresh, row);
      fresh.addEventListener('click', function () {
        click();
        App.go('#/variants/replay/' + this.dataset.id);
      });
    }
  }

  /* ==========================================================================
     الربط بالموقع
     ========================================================================== */
  function teardown() {
    if (CUR && CUR.g && CUR.g.board) { try { CUR.g.board.destroy(); } catch (e) {} }
    if (PREVIEW) { try { PREVIEW.destroy(); } catch (e) {} PREVIEW = null; }
    CUR = null;
    /* الاتصال المباشر بيفضل شغال جوه صفحات الأوضاع (المباراة نفسها)،
       وبيتقفل بس لما اللاعب يخرج بره القسم */
    if (!/^#\/variants/.test(location.hash || '')) LIVE.stop();
  }

  function route() {
    var hash = location.hash || '';
    var view = document.getElementById('view');
    if (!view) return;
    var m = /^#\/variants(?:\/(.+))?$/.exec(hash);
    if (!m) { teardown(); return; }
    var parts = String(m[1] || '').split('/');
    var sub = parts[0] || '';
    /* الموقع بيرسم الرئيسية لأي مسار مش معروف، فبنسيب المكان لصفحتنا */
    if (view.firstChild) view.innerHTML = '';
    if (sub === 'game') { teardown(); renderGameRoute(); return; }
    if (sub === 'challenge') { teardown(); renderChallenge(parts[1] || ''); return; }
    if (sub === 'replay') { teardown(); renderReplay(parts[1] || ''); return; }
    teardown();
    renderLobby();
  }

  function labelNav() {
    var b = document.querySelector('#mainNav [data-nav="variants"]');
    if (!b) return;
    var short = window.innerWidth <= 620;
    b.textContent = T('nav');
  }

  function addNav() {
    var nav = document.getElementById('mainNav');
    if (!nav || nav.querySelector('[data-nav="variants"]')) return;
    var b = document.createElement('button');
    b.setAttribute('data-nav', 'variants');
    b.textContent = T('nav');
    b.addEventListener('click', function () { click(); App.go('#/variants'); });
    nav.appendChild(b);
  }

  function homeCard() {
    var home = document.querySelector('.home');
    if (!home || home.querySelector('#vxHomeCard')) return;
    var sec = h('<section class="modes" id="vxHomeCard"></section>');
    var card = h('<button class="mode-card" data-vxgo="1">' +
      '<span class="mode-glyph">♔</span>' +
      '<span class="mode-title">' + esc(T('homeTitle')) + '</span>' +
      '<span class="mode-desc">' + esc(T('homeDesc')) + '</span>' +
      '</button>');
    card.addEventListener('click', function () { click(); App.go('#/variants'); });
    sec.appendChild(card);
    var strip = home.querySelector('.stat-strip');
    if (strip) home.insertBefore(sec, strip);
    else home.appendChild(sec);
  }

  function afterRender() {
    try { addNav(); } catch (e) {}
    try { labelNav(); } catch (e) {}
    try { route(); } catch (e) {}
    try { if (!location.hash || location.hash === '#/home' || location.hash === '#') homeCard(); } catch (e) {}
    try { patchHistory(); } catch (e) {}
  }

  function boot(tries) {
    tries = tries || 0;
    if (!window.App || !App.render || !window.Store) {
      if (tries < 60) setTimeout(function () { boot(tries + 1); }, 100);
      return;
    }
    if (window.__variantsLoaded) return;
    window.__variantsLoaded = true;
    var orig = App.render;
    App.render = function () {
      var r = orig.apply(App, arguments);
      afterRender();
      return r;
    };
    addNav();
    if (location.hash && location.hash.indexOf('#/variants') === 0) {
      try { route(); } catch (e) {}
    } else {
      homeCard();
    }
    patchHistory();
  }

  window.Variants = {
    VAR: VAR, Engine: Engine, T: T,
    start: startGame, route: route,
    code: codeOf, readCode: readCode, b64e: b64e, b64d: b64d,
    /* للاختبار */
    game: function () { return CUR && CUR.g; },
    state: function () { return CUR && CUR.st; }
  };

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(0); });
    else boot(0);
  }
})();
