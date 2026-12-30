/* Move analysis: replays a finished game, asks the local engine for one score
   per position, and turns the swing between two scores into a verdict, an
   accuracy number, a plain-language reason in the player's language, the list
   of moves that went wrong, the turning points and one tip for next time.
   Runs after every finished game (bot, stage, local, friend) and is saved with
   the history record so the report can be opened again later. */
(function () {
  /* the report file carries the strings the i18n table does not have yet */
  var t = function (k, p) {
    if (window.Report && window.Report.t) return window.Report.t(k, p);
    return window.I18N.t(k, p);
  };
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var KINDS = ['excellent', 'good', 'inaccuracy', 'mistake', 'blunder'];
  var KIND_OF = { e: 'excellent', g: 'good', i: 'inaccuracy', m: 'mistake', b: 'blunder' };

  /* depth and a time cap per position, so "deep" is really deeper but can
     never leave the tab waiting on one sharp middlegame for a minute */
  var DEPTHS = {
    fast: { depth: 12, movetime: 320 },
    normal: { depth: 16, movetime: 800 },
    deep: { depth: 20, movetime: 1400 }
  };
  /* The player's analysis level (js/anlevel.js: five levels from مبتدئ to ملك
     الشطرنج) decides the depth and the time cap of every position. The three
     presets above stay only so a report saved before the levels still opens
     with the numbers it was made with. */
  function levelCfg(pref) {
    if (window.AnLevel) {
      var c = AnLevel.cfg(pref);
      if (c) return c;
    }
    var d = DEPTHS[pref];
    return d ? { depth: d.depth, movetime: d.movetime, pref: pref } : null;
  }

  /* the level the report page starts with: the saved one, else the old preset */
  function currentPref() {
    return window.AnLevel ? AnLevel.id() : (Store.get('analysisDepth') || 'auto');
  }
  var VERSION = 3;

  var jobs = {};      // record id -> job
  var queue = [];     // jobs waiting for the engine
  var running = false;

  /* ---------- the numbers ---------- */
  /* winning chance for the side to move, from a centipawn or mate score */
  function winPct(e) {
    if (!e) return 50;
    if (e.mate != null) return e.mate > 0 ? 100 : 0;
    var cp = Math.max(-2000, Math.min(2000, e.cp || 0));
    return 100 / (1 + Math.exp(-0.00368208 * cp));
  }

  /* how much winning chance a move threw away, in percentage points:
     best move 0-2, fine 2-5, rushed 5-10, mistake 10-20, blunder over 20 */
  function kindOf(drop) {
    if (drop < 2) return 'excellent';
    if (drop < 5) return 'good';
    if (drop < 10) return 'inaccuracy';
    if (drop < 20) return 'mistake';
    return 'blunder';
  }

  /* how accurate one move was, 0..100, from how much winning chance it kept */
  function accuracyOf(drop) {
    if (drop <= 0) return 100;
    var a = 103.1668 * Math.exp(-0.04354 * drop) - 3.1669;
    return Math.max(0, Math.min(100, a));
  }

  function sameMove(a, b) {
    if (!a || !b) return false;
    return a.from === b.from && a.to === b.to && (a.promotion || '') === (b.promotion || '');
  }

  function zero() { return { excellent: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 }; }

  /* ---------- the game, as positions ---------- */
  function safeStart(rec) {
    var c = new Chess();
    try { c.load((rec && rec.startFen) || START); } catch (e) { try { c.load(START); } catch (e2) {} }
    return c.fen();
  }

  /* fens[i] is the board before ply i (fens[n] after the last ply) */
  function board(rec) {
    var fens = [safeStart(rec)];
    var list = [];
    var c = new Chess();
    try { c.load(fens[0]); } catch (e) {}
    (rec.moves || []).forEach(function (m) {
      var before = c.fen();
      var mv = null;
      try { mv = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) {}
      if (!mv) return;
      list.push({
        from: mv.from, to: mv.to, promotion: mv.promotion || null,
        san: mv.san, color: mv.color, fenBefore: before,
        kind: null, drop: 0, acc: null, best: null, bestSan: '',
        reason: null, fault: null
      });
      fens.push(c.fen());
    });
    return { fens: fens, plies: list };
  }

  /* ---------- reading the position (for the plain-language reason) ---------- */
  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
  var BACK = { w: ['a1', 'b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1'], b: ['a8', 'b8', 'c8', 'd8', 'e8', 'f8', 'g8', 'h8'] };
  var CENTER = { d4: 1, e4: 1, d5: 1, e5: 1, c4: 1, f4: 1, c5: 1, f5: 1 };
  var OTHER = { w: 'b', b: 'w' };

  function fenToChess(fen) {
    var c = new Chess();
    try { c.load(fen); } catch (e) { return null; }
    return c;
  }

  /* every square of one colour with a piece on it */
  function piecesOf(c, color) {
    var out = [];
    var rows = c.board();
    for (var r = 0; r < 8; r++) {
      for (var k = 0; k < 8; k++) {
        var cell = rows[r][k];
        if (cell && cell.color === color) out.push({ square: cell.square, type: cell.type, value: VAL[cell.type] });
      }
    }
    return out;
  }

  function defenders(c, square, color) {
    var list = [];
    try { list = c.attackers(square, color) || []; } catch (e) { list = []; }
    return list.filter(function (s) { return s !== square; });
  }

  function attackersOf(c, square, color) {
    try { return c.attackers(square, color) || []; } catch (e) { return []; }
  }

  /* what a side is about to lose for nothing: the worst hanging piece.
     A piece counts as hanging when the cheapest enemy attacker costs less
     than it does, or when nothing defends it at all. */
  function loosePiece(c, color) {
    var worst = null;
    var mine = piecesOf(c, color);
    for (var i = 0; i < mine.length; i++) {
      var p = mine[i];
      if (p.type === 'k') continue;
      var atk = attackersOf(c, p.square, OTHER[color]);
      if (!atk.length) continue;
      var def = defenders(c, p.square, color);
      var cheapest = 99;
      for (var j = 0; j < atk.length; j++) {
        var a = c.get(atk[j]);
        if (a) cheapest = Math.min(cheapest, VAL[a.type]);
      }
      var loss = 0;
      if (!def.length) loss = p.value;
      else if (cheapest < p.value) loss = p.value - cheapest;
      if (loss > 0 && (!worst || loss > worst.loss)) worst = { square: p.square, type: p.type, loss: loss, guarded: def.length > 0 };
    }
    return worst;
  }

  /* the worst free capture sitting on the board for one side */
  function freeCapture(c, color) {
    var targets = piecesOf(c, OTHER[color]);
    for (var i = 0; i < targets.length; i++) {
      var q = targets[i];
      if (q.type === 'k') continue;
      var atk = attackersOf(c, q.square, color);
      if (!atk.length) continue;
      if (!defenders(c, q.square, OTHER[color]).length) return q;
    }
    return null;
  }

  /* Was a friendly piece attacked at c0 and safe at c1? */
  function rescuedPiece(c0, c1, color, skipSquare) {
    var mine = piecesOf(c0, color);
    for (var i = 0; i < mine.length; i++) {
      var p = mine[i];
      if (p.type === 'k') continue;
      if (skipSquare && p.square === skipSquare) continue;
      var atk0 = attackersOf(c0, p.square, OTHER[color]).length;
      if (!atk0) continue;
      var atk1 = attackersOf(c1, p.square, OTHER[color]).length;
      var def1 = defenders(c1, p.square, color).length;
      if (!atk1 || def1) return p;
    }
    return null;
  }

  /* one short, checkable sentence about the move the engine wanted:
     what to do and why. Nothing here guesses: every rule looks at the board. */
  function reasonFor(fenBefore, best, played, score, drop) {
    var c0 = fenToChess(fenBefore);
    if (!c0 || !best || !best.from || !best.to) return { r: 'safe', rp: {} };
    var C = c0.turn(), O = OTHER[C];
    var bp = c0.get(best.from);
    if (!bp) return { r: 'safe', rp: {} };

    if (score && score.mate != null && score.mate > 0) {
      return { r: 'mate', rp: { n: Math.abs(score.mate) } };
    }

    var c1 = fenToChess(c0.fen());
    var mv = null;
    try { mv = c1.move({ from: best.from, to: best.to, promotion: best.promotion || 'q' }); } catch (e) {}
    if (!mv) return { r: 'safe', rp: {} };

    if (c0.inCheck()) return { r: 'block', rp: { p: bp.type } };

    var flags = mv.flags || '';
    if (flags.indexOf('k') > -1 || flags.indexOf('q') > -1) return { r: 'castle', rp: {} };
    if (mv.promotion) return { r: 'promote', rp: {} };

    if (mv.captured) {
      var guarded = defenders(c0, best.to, O).length > 0;
      if (!guarded || VAL[mv.captured] > VAL[bp.type]) {
        return { r: 'win', rp: { p: mv.captured, s: best.to } };
      }
    }

    var loose0 = loosePiece(c0, C), loose1 = loosePiece(c1, C);
    /* the piece that was in danger is the one that walked away */
    if (loose0 && loose0.loss >= 2 && loose0.square === best.from && (!loose1 || loose1.loss < loose0.loss)) {
      return { r: 'save', rp: { p: loose0.type } };
    }
    /* the new move stands on a square that guards the piece in danger */
    if (loose0 && loose0.loss >= 2 && loose0.square !== best.from &&
        attackersOf(c1, loose0.square, C).indexOf(best.to) > -1) {
      return { r: 'protect', rp: { p: bp.type, s: best.to, p2: loose0.type } };
    }
    if (c1.inCheck()) return { r: 'check', rp: { p: bp.type, s: best.to } };

    var backRank = BACK[C].indexOf(best.from) > -1;
    if (backRank && (bp.type === 'n' || bp.type === 'b' || bp.type === 'q')) {
      return { r: 'develop', rp: { p: bp.type, s: best.to } };
    }
    if (CENTER[best.to] && (bp.type === 'n' || bp.type === 'b' || bp.type === 'q')) {
      return { r: 'center', rp: { p: bp.type, s: best.to } };
    }

    /* the new move attacks something that is not defended, or worth more */
    var mine = piecesOf(c1, O);
    for (var i = 0; i < mine.length; i++) {
      var q = mine[i];
      if (q.type === 'k') continue;
      var atk = attackersOf(c1, q.square, C);
      if (atk.indexOf(best.to) < 0) continue;
      var def = defenders(c1, q.square, O).length;
      if (!def || q.value > VAL[mv.piece || bp.type]) {
        return { r: 'threat', rp: { p: q.type, s: q.square } };
      }
    }

    if (bp.type === 'r' && openFile(c1, best.to)) return { r: 'openfile', rp: {} };
    if (score && winPct(score) < 12) return { r: 'lost', rp: {} };
    if (drop >= 15) return { r: 'big', rp: {} };
    return { r: 'safe', rp: {} };
  }

  function openFile(c, square) {
    var file = square[0], rank = +square[1], i, p;
    for (i = 1; i <= 8; i++) {
      if (i === rank) continue;
      p = c.get(file + i);
      if (p && p.type === 'p') return false;
    }
    return true;
  }

  /* what the move the player actually made did to their own position.
     Only facts: a piece left loose, a bad trade, or a free capture the engine
     took and the player did not. */
  function faultFor(fenBefore, played, best) {
    var c0 = fenToChess(fenBefore);
    if (!c0) return null;
    var C = c0.turn(), O = OTHER[C];
    var c2 = fenToChess(c0.fen());
    var mv = null;
    try { mv = c2.move({ from: played.from, to: played.to, promotion: played.promotion || 'q' }); } catch (e) { return null; }

    var before = loosePiece(c0, C), after = loosePiece(c2, C);
    if (after && after.loss >= 2 && (!before || after.loss > before.loss)) {
      return { f: 'hang', fp: { p: after.type, s: after.square } };
    }
    if (mv.captured) {
      var back = attackersOf(c2, played.to, O);
      if (back.length) {
        var cheapest = 99;
        for (var i = 0; i < back.length; i++) {
          var a = c2.get(back[i]);
          if (a) cheapest = Math.min(cheapest, VAL[a.type]);
        }
        var gained = VAL[mv.captured], lost = VAL[mv.piece] || 0;
        if (cheapest < lost && gained < lost) return { f: 'lose', fp: { p: mv.piece } };
      }
    }
    if (best && best.from && !mv.captured) {
      var cb = fenToChess(c0.fen());
      var bm = null;
      try { bm = cb.move({ from: best.from, to: best.to, promotion: best.promotion || 'q' }); } catch (e) {}
      if (bm && bm.captured) {
        var guarded = defenders(c0, best.to, O).length > 0;
        if (!guarded || VAL[bm.captured] > VAL[bm.piece]) {
          return { f: 'misscapture', fp: { p: bm.captured } };
        }
      }
    }
    return null;
  }

  /* ---------- a position that is already over needs no search ---------- */
  function terminal(fen) {
    var c = new Chess();
    try { c.load(fen); } catch (e) { return null; }
    if (c.isCheckmate()) return { cp: null, mate: -1, move: null };      // the side to move is mated
    if (c.isStalemate() || c.isInsufficientMaterial()) return { cp: 0, mate: null, move: null };
    return null;
  }

  function evalFen(fen, cfg) {
    var term = terminal(fen);
    if (term) return Promise.resolve(term);
    return Engine.bestMove(fen, cfg).then(function (r) {
      return { cp: r.cp, mate: r.mate, move: r.move, got: r.depth || 0 };
    }).catch(function () { return null; });
  }

  function depthFor(list, pref) {
    if (levelCfg(pref)) return pref;
    if (window.AnLevel) return AnLevel.id();
    return list.length > 120 ? 'fast' : 'normal';
  }

  /* the engine is shared with the bot: never take it while a game is live */
  function waitFree() {
    return new Promise(function (resolve) {
      (function poll() {
        var g = window.App && window.App.currentGame && window.App.currentGame();
        if (!g || g.over) return resolve();
        setTimeout(poll, 400);
      })();
    });
  }

  /* ---------- the background job ---------- */
  function notify(job) {
    for (var i = 0; i < job.watchers.length; i++) {
      try { job.watchers[i](job); } catch (e) {}
    }
  }

  function startJob(rec, opts) {
    opts = opts || {};
    var id = rec.id;
    if (jobs[id] && (jobs[id].state === 'running' || jobs[id].state === 'queued')) return jobs[id];
    var b = board(rec);
    var pref = depthFor(b.plies, opts.depth);
    var base = levelCfg(pref) || DEPTHS.normal;
    var cfg = { depth: base.depth, movetime: base.movetime };
    /* a long game gets a shorter cap per position, so the deepest level stays
       a wait of minutes at most instead of an hour */
    if (b.plies.length > 60) cfg = { depth: cfg.depth, movetime: Math.round(cfg.movetime * 0.7) };
    var job = {
      id: id, rec: rec, fens: b.fens, plies: b.plies,
      pref: pref, cfg: cfg,
      depth: cfg.depth,
      evals: [], pos: 0, state: 'queued', watchers: [], data: null,
      started: Date.now(), reached: 0, cancelled: false
    };
    job.promise = new Promise(function (res) { job.resolve = res; });
    jobs[id] = job;
    queue.push(job);
    pump();
    return job;
  }

  function pump() {
    if (running || !queue.length) return;
    var job = queue.shift();
    if (!job || !job.fens.length) return pump();
    running = true;
    job.state = 'running';
    Engine.load(function () {}).then(function () {
      step(job);
    }).catch(function () {
      job.state = 'failed';
      running = false;
      notify(job);
      job.resolve(null);
      pump();
    });
  }

  /* one engine search per position; position i feeds the verdict of ply i-1.
     Every search is capped by the depth/movetime pair of the chosen level, and
     the loop hands the main thread a breath between positions so scrolling and
     the nav buttons stay smooth while a deep pass runs. */
  function step(job) {
    var i = job.pos;
    if (job.cancelled) return abort(job);
    if (i >= job.fens.length) return finish(job);
    notify(job);
    waitFree().then(function () {
      return evalFen(job.fens[i], job.cfg);
    }).then(function (e) {
      job.evals[i] = e || null;
      if (e && e.got > job.reached) job.reached = e.got;
      job.pos = i + 1;
      notify(job);
      setTimeout(function () { step(job); }, 0);
    }).catch(function () {
      job.evals[i] = null;
      job.pos = i + 1;
      setTimeout(function () { step(job); }, 0);
    });
  }

  function abort(job) {
    running = false;
    job.state = 'cancelled';
    notify(job);
    job.resolve(null);
    pump();
  }

  function finish(job) {
    running = false;
    var data = build(job);
    job.data = data;
    job.state = data ? 'done' : 'failed';
    if (data) saveAnalysis(job.rec, data);
    notify(job);
    job.resolve(data);
    pump();
  }

  /* ---------- the report data ---------- */
  function build(job) {
    var list = job.plies, evals = job.evals;
    if (!list.length) return null;
    var acc = { w: null, b: null }, cnt = { w: zero(), b: zero() };
    var sum = { w: 0, b: 0 }, num = { w: 0, b: 0 }, rows = [], bad = 0;
    var faults = { hang: 0, misscapture: 0, lose: 0 };
    var me = (job.rec && job.rec.playerColor) === 'b' ? 'b' : 'w';
    var opening = { sum: 0, num: 0 };

    for (var i = 0; i < list.length; i++) {
      var p = list[i], e1 = evals[i], e2 = evals[i + 1];
      if (!e1 || !e2) { bad++; rows.push({ k: '' }); continue; }
      var wb = winPct(e1);
      var wa = 100 - winPct(e2);          // e2 is scored for the other side
      var drop = Math.max(0, wb - wa);
      var isBest = sameMove(e1.move, p);
      var kind = isBest ? 'excellent' : kindOf(drop);
      var a = isBest ? 100 : accuracyOf(drop);
      var why = null, fault = null;
      if (!isBest && drop >= 2) {
        why = reasonFor(p.fenBefore, e1.move, p, e1, drop);
        fault = faultFor(p.fenBefore, p, e1.move);
      }
      rows.push({
        k: kind.charAt(0),
        d: Math.round(drop),
        a: Math.round(a),
        wb: Math.round(wb),
        wa: Math.round(wa),
        bu: e1.move ? (e1.move.from + e1.move.to + (e1.move.promotion || '')) : '',
        r: why ? why.r : '',
        rp: why ? why.rp : null,
        f: fault ? fault.f : '',
        fp: fault ? fault.fp : null
      });
      cnt[p.color][kind]++;
      sum[p.color] += a;
      num[p.color]++;
      if (fault) faults[fault.f] = (faults[fault.f] || 0) + 1;
      if (p.color === me && i < 20) { opening.sum += a; opening.num++; }
    }
    if (bad === list.length) return null;
    acc.w = num.w ? Math.round(sum.w / num.w) : null;
    acc.b = num.b ? Math.round(sum.b / num.b) : null;

    /* the three moments that decided it, from the player's own moves */
    var mine = [];
    for (var j = 0; j < rows.length; j++) {
      if (!rows[j].k || list[j].color !== me) continue;
      if (rows[j].d >= 5) mine.push({ i: j, d: rows[j].d });
    }
    mine.sort(function (x, y) { return y.d - x.d; });
    var moments = mine.slice(0, 3).map(function (x) { return x.i; }).sort(function (x, y) { return x - y; });

    var castled = false;
    for (var k = 0; k < list.length; k++) {
      if (list[k].color === me && (list[k].san === 'O-O' || list[k].san === 'O-O-O')) { castled = true; break; }
    }
    var tip = 'good';
    if (faults.hang >= 2) tip = 'hang';
    else if (faults.misscapture >= 2) tip = 'capture';
    else if (cnt[me].blunder + cnt[me].mistake >= 3) tip = 'careful';
    else if (!castled && cnt[me].blunder >= 1) tip = 'king';
    else if (opening.num >= 6 && opening.sum / opening.num < 82) tip = 'develop';
    else if (faults.lose >= 1) tip = 'capture';

    /* the raw score of every position, packed as one integer each: the eval
       bar needs the number, not only the winning chance */
    var ev = [];
    for (var q = 0; q <= list.length; q++) {
      var white = (String(job.fens[q]).split(' ')[1] !== 'b');
      ev.push(evPack(evals[q], white));
    }

    /* the mistake the player makes most: the one line the summary leads with */
    var repeat = null;
    ['blunder', 'mistake'].forEach(function (k) {
      var n = cnt[me][k];
      if (n && (!repeat || n > repeat.n)) repeat = { k: k, n: n };
    });

    return {
      v: VERSION, ts: Date.now(), depth: job.reached || job.depth, pref: job.pref,
      n: list.length, acc: acc, cnt: cnt, m: rows, bad: bad, ev: ev,
      sum: { me: me, moments: moments, tip: tip, castled: castled, faults: faults, repeat: repeat }
    };
  }

  /* ---------- keeping it with the game ---------- */
  function saveAnalysis(rec, data) {
    try {
      var list = (window.History ? History.all() : Store.get('history')) || [];
      var hit = null;
      for (var i = 0; i < list.length; i++) if (list[i].id === rec.id) { hit = list[i]; break; }
      if (!hit) return;
      hit.analysis = data;
      trim(list);
      Store.set('history', list);
    } catch (e) {}
  }

  /* localStorage is small: drop the oldest reports before it fills up */
  function trim(list) {
    var budget = 2400000, size = 0, i;
    function weigh(r) {
      if (!r.analysis || !r.analysis.m) return 160;
      return r.analysis.m.length * 78 + (r.analysis.ev ? r.analysis.ev.length * 7 : 0) + 520;
    }
    for (i = 0; i < list.length; i++) size += weigh(list[i]);
    for (i = list.length - 1; i >= 0 && size > budget; i--) {
      if (!list[i].analysis) continue;
      size -= weigh(list[i]);
      delete list[i].analysis;
    }
  }

  /* ---------- the screen ---------- */
  function findKing(chess, color) {
    var rows = chess.board();
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var cell = rows[r][c];
      if (cell && cell.type === 'k' && cell.color === color) return cell.square;
    }
    return null;
  }

  function applyData(list, data) {
    list.forEach(function (p, i) {
      var r = data && data.m ? data.m[i] : null;
      p.kind = null; p.drop = 0; p.acc = null; p.best = null; p.bestSan = '';
      p.reason = null; p.reasonP = null; p.fault = null; p.faultP = null;
      if (!r || !r.k) return;
      p.kind = KIND_OF[r.k] || null;
      p.drop = r.d || 0;
      p.acc = r.a;
      p.wpBefore = r.wb;
      p.wpAfter = r.wa;
      p.reason = r.r || null;
      p.reasonP = r.rp || null;
      p.fault = r.f || null;
      p.faultP = r.fp || null;
      if (r.bu && r.bu.length >= 4) {
        p.best = {
          from: r.bu.slice(0, 2), to: r.bu.slice(2, 4),
          promotion: r.bu.length > 4 ? r.bu.slice(4, 5) : null
        };
      }
    });
  }

  function sanOf(p) {
    if (!p.best) return '';
    if (p.bestSan) return p.bestSan;
    var c = new Chess();
    try { c.load(p.fenBefore); } catch (e) { return ''; }
    var mv = null;
    try { mv = c.move({ from: p.best.from, to: p.best.to, promotion: p.best.promotion || 'q' }); } catch (e) {}
    p.bestSan = mv ? mv.san : '';
    return p.bestSan;
  }

  function lineText(p) {
    if (!p.kind) return p.san || '';
    if (window.Report && Report.why) {
      var s = Report.why(p);
      if (s) return s;
    }
    var base = t('anx.k.' + p.kind);
    if (p.best && !sameMove(p.best, p)) {
      var san = sanOf(p);
      if (san) return base + ' · ' + t('an.bestWas') + ' ' + san;
    }
    return base;
  }

  /* ---------- what a move looks like on the board ----------
     Every ply gets a verdict: a symbol, a colour and one short line of
     Egyptian Arabic. The symbol is the chess one people already know from
     other programs (?!, ? and ??) so the board reads the same way, and the
     sentence is ours. */
  var SYMBOL = { excellent: '!', good: '✓', inaccuracy: '?!', mistake: '?', blunder: '??' };
  var BAD = { inaccuracy: 1, mistake: 1, blunder: 1 };
  var KIND_COLOR = {
    excellent: '#22c55e', good: '#84cc16', inaccuracy: '#eab308',
    mistake: '#f97316', blunder: '#ef4444'
  };
  /* the training hint that follows a bad move, by what actually went wrong */
  var HINT = {
    hang: 'anx.tip.hang',
    misscapture: 'anx.tip.misscapture',
    lose: 'anx.tip.lose',
    generic: 'anx.tip.generic'
  };

  /* ---------- the number on the eval bar ----------
     Positions are stored as one integer each, from White's point of view:
     centipawns, clamped, and a mate score packed far above any normal score. */
  var MATE_BASE = 9000;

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

  function evUnpack(v) {
    if (v == null) return null;
    if (Math.abs(v) >= 8000) return { mate: (v > 0 ? 1 : -1) * (MATE_BASE - Math.abs(v)) };
    return { cp: v };
  }

  function sideOf(fen) { return (String(fen).split(' ')[1] === 'b') ? 'b' : 'w'; }

  /* the same curve the report uses, so the bar and the accuracy agree */
  function cpFromWin(p) {
    p = Math.max(1, Math.min(99, p));
    return Math.log(p / (100 - p)) / 0.00368208;
  }

  /* A plain position score for when the engine has not answered yet: material,
     a little for the centre and for pieces that left the back rank. It is only
     ever a stand-in - the real number replaces it as soon as the search lands. */
  var PVAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
  var CBONUS = {
    d4: 16, e4: 20, d5: 16, e5: 20, c4: 8, f4: 8, c5: 8, f5: 8,
    c3: 8, f3: 8, c6: 8, f6: 8, b1: 4, g1: 4, b8: 4, g8: 4,
    d2: 4, e2: 4, d7: 4, e7: 4
  };

  function staticEval(fen) {
    var c = fenToChess(fen);
    if (!c) return null;
    var s = 0, rows = c.board();
    for (var r = 0; r < 8; r++) {
      for (var k = 0; k < 8; k++) {
        var cell = rows[r][k];
        if (!cell) continue;
        var v = PVAL[cell.type] || 0;
        v += CBONUS[cell.square] || 0;
        if ((cell.type === 'n' || cell.type === 'b') && /[18]/.test(cell.square[1])) v -= 14;
        s += cell.color === 'w' ? v : -v;
      }
    }
    try { s += c.moves().length * (c.turn() === 'w' ? 4 : -4); } catch (e) {}
    return { cp: Math.round(s), approx: true };
  }

  /* white's share of the bar, 0..100 */
  function whiteShare(e) {
    if (!e) return 50;
    if (e.mate != null) return e.mate > 0 ? 100 : 0;
    return 100 / (1 + Math.exp(-0.00368208 * Math.max(-2000, Math.min(2000, e.cp || 0))));
  }

  function evalText(e) {
    if (!e) return '';
    if (e.mate != null) return (e.mate > 0 ? '+' : '−') + 'M' + Math.abs(e.mate);
    var v = (e.cp || 0) / 100;
    return (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2);
  }

  function scoreOf(e) {
    if (!e) return 0;
    if (e.mate != null) return e.mate > 0 ? 99 : -99;
    return (e.cp || 0) / 100;
  }

  /* ---------- arrows: the move that was played, the move that was better ---------- */
  function makeArrow(host, cls) {
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'an-arrow ' + cls);
    svg.setAttribute('viewBox', '0 0 8 8');
    svg.setAttribute('aria-hidden', 'true');
    host.appendChild(svg);
    return svg;
  }

  function drawArrow(svg, view, from, to) {
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    if (!from || !to) return;
    var a = view.squareToPos(from), b = view.squareToPos(to);
    if (!a || !b) return;
    var x1 = a.col + 0.5, y1 = a.row + 0.5, x2 = b.col + 0.5, y2 = b.row + 0.5;
    var dx = x2 - x1, dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var head = 0.52, width = 0.26;
    var bx = x2 - ux * head, by = y2 - uy * head;
    var ns = 'http://www.w3.org/2000/svg';
    var line = document.createElementNS(ns, 'line');
    line.setAttribute('x1', x1); line.setAttribute('y1', y1);
    line.setAttribute('x2', bx); line.setAttribute('y2', by);
    line.setAttribute('stroke-width', '0.13');
    line.setAttribute('stroke-linecap', 'round');
    var tri = document.createElementNS(ns, 'polygon');
    tri.setAttribute('points',
      (x2) + ',' + (y2) + ' ' +
      (bx - uy * width) + ',' + (by + ux * width) + ' ' +
      (bx + uy * width) + ',' + (by - ux * width));
    svg.appendChild(line);
    svg.appendChild(tri);
  }

  /* ---------- the square a bad move landed on ---------- */
  function clearMarks(marks) {
    for (var i = 0; i < marks.length; i++) {
      marks[i].classList.remove('sq-an-kind');
      delete marks[i].dataset.anKind;
      delete marks[i].dataset.tag;
    }
    marks.length = 0;
  }

  function tagSquare(marks, view, square, kind) {
    var el = view.squareEl ? view.squareEl(square) : null;
    if (!el) return;
    el.classList.add('sq-an-kind');
    el.dataset.anKind = kind;
    el.dataset.tag = SYMBOL[kind] || '';
    marks.push(el);
  }
  /* ---------- the explorer: what else could be played here ---------- */
  var exCache = {};     // fen -> {rows, depth}

  function uciToSan(fen, uci) {
    if (!uci || uci.length < 4) return null;
    var c = fenToChess(fen);
    if (!c) return null;
    var mv = null;
    try { mv = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci.length > 4 ? uci[4] : 'q' }); } catch (e) { return null; }
    if (!mv) return null;
    return { san: mv.san, from: mv.from, to: mv.to, promotion: mv.promotion || null, fen: c.fen() };
  }

  function searchFen(fen) {
    var term = terminal(fen);
    if (term) return Promise.resolve({ fen: fen, rows: [], over: true, depth: 0 });
    var white = sideOf(fen) === 'w';
    return Engine.load(function () {}).then(function () {
      return Engine.bestMove(fen, { depth: 13, movetime: 800, multipv: 4 });
    }).then(function (r) {
      var lines = (r.lines && r.lines.length) ? r.lines.slice(0, 4) : [];
      if (!lines.length && r.move) {
        lines = [{ cp: r.cp, mate: r.mate, pv: [r.move.from + r.move.to + (r.move.promotion || '')] }];
      }
      var rows = [];
      for (var i = 0; i < lines.length; i++) {
        var row = lines[i];
        var uci = row.pv && row.pv[0];
        if (!uci) continue;
        var mv = uciToSan(fen, uci);
        if (!mv) continue;
        var cp = row.cp == null ? null : (white ? row.cp : -row.cp);
        var mate = row.mate == null ? null : (white ? row.mate : -row.mate);
        rows.push({
          san: mv.san, from: mv.from, to: mv.to, promotion: mv.promotion, fen: mv.fen,
          cp: cp, mate: mate, score: mate != null ? (mate > 0 ? 99 : -99) : (cp || 0) / 100
        });
      }
      return { fen: fen, rows: rows, depth: r.depth || 0 };
    }).catch(function () { return { fen: fen, rows: [], failed: true, depth: 0 }; });
  }

  var Analysis = {
    kinds: KINDS,
    symbols: SYMBOL,
    colorOf: function (kind) { return KIND_COLOR[kind] || ''; },

    /* the saved report of a finished game, or null */
    data: function (rec) {
      var a = rec && rec.analysis;
      return a && a.v >= 1 && a.v <= VERSION && a.m ? a : null;
    },

    job: function (id) { return jobs[id] || null; },

    /* called right after a game ends: quietly score it in the background */
    auto: function (id) {
      var rec = window.History ? History.get(id) : null;
      lastAuto = { id: id, at: Date.now() };
      if (!rec || !rec.moves || !rec.moves.length) return null;
      if (Analysis.data(rec)) return null;
      return startJob(rec, { depth: currentPref() });
    },

    start: function (rec, opts) { return startJob(rec, opts || {}); },

    cancel: function (rec) {
      var job = rec && jobs[rec.id];
      if (!job) return;
      if (job.state === 'queued') {
        var at = queue.indexOf(job);
        if (at > -1) queue.splice(at, 1);
        job.state = 'cancelled';
        notify(job);
        job.resolve(null);
        return;
      }
      job.cancelled = true;
    },

    clear: function (rec) {
      if (!rec) return;
      try {
        var list = History.all();
        for (var i = 0; i < list.length; i++) if (list[i].id === rec.id) { delete list[i].analysis; break; }
        Store.set('history', list);
      } catch (e) {}
      delete jobs[rec.id];
    },

    render: function (id) {
      var rec = History.get(id);
      if (!rec) { App.go('#/history'); return; }
      // the result modal (or any other dialog) is still on top when the player
      // taps "analyse the game": close it, the router does not
      var open = document.querySelector('.overlay');
      if (open) App.closeModal(open);
      var b = board(rec);
      var list = b.plies;
      var me = rec.playerColor === 'b' ? 'b' : 'w';

      var wrap = App.h('<div class="page game-page analysis-page">' +
        '<div id="anReport" class="an-report"></div>' +
        '<div class="game-layout">' +
        '  <div class="game-main">' +
        '    <div class="pbar" id="anBar"><span class="pname">' + App.esc(History.opponentText(rec)) + '</span>' +
        '      <span class="pbadge">' + App.esc(History.stamp(rec.ts)) + '</span>' +
        '      <span class="clock" id="anNav">0 / 0</span></div>' +
        '    <div class="an-evalrow">' +
        '      <div class="an-evalbar" id="anEvalBar" role="img" aria-label="' + App.esc(t('anx.eval')) + '"><i id="anEvalW"></i><span class="an-evalmid" id="anEvalMid"></span></div>' +
        '      <span class="an-evalnum" id="anEvalNum">0.00</span>' +
        '    </div>' +
        '    <div class="board-wrap"><div id="boardHost" class="board-host"></div></div>' +
        '    <div class="an-verdict" id="anVerdict" hidden></div>' +
        '    <div class="an-bestbar">' +
        '      <button class="btn" id="anBest">' + App.esc(t('an.showBest')) + '</button>' +
        '      <button class="btn ghost an-stop" id="anStop" hidden>' + App.esc(t('an.stop')) + '</button>' +
        '    </div>' +
        '    <div class="an-controls">' +
        '      <button type="button" class="btn" id="anFirst" aria-label="' + App.esc(t('anx.first')) + '">⏮</button>' +
        '      <button type="button" class="btn" id="anPrev">◀ <b>' + App.esc(t('anx.prev')) + '</b></button>' +
        '      <button type="button" class="btn" id="anNext"><b>' + App.esc(t('anx.next')) + '</b> ▶</button>' +
        '      <button type="button" class="btn" id="anLast" aria-label="' + App.esc(t('anx.last')) + '">⏭</button>' +
        '    </div>' +
        '    <section class="anx" id="anExplorer">' +
        '      <div class="anx-head">' +
        '        <span class="anx-title">' + App.esc(t('anx.title')) + '</span>' +
        '        <span class="anx-where" id="anxWhere"></span>' +
        '        <button type="button" class="anx-btn" id="anxGo">' + App.esc(t('anx.run')) + '</button>' +
        '      </div>' +
        '      <div class="anx-rows" id="anxRows"></div>' +
        '      <div class="anx-foot" id="anxFoot"></div>' +
        '    </section>' +
        '  </div>' +
        '  <aside class="game-side an-side">' +
        '    <div class="side-head"><div class="sh-title">' + App.esc(t('an.title')) + '</div>' +
        '      <div class="sh-sub">' + App.esc(History.clockText(rec.clock)) + '</div></div>' +
        '    <div class="side-status" id="anStatus">' + App.esc(t('an.starting')) + '</div>' +
        '    <div class="an-bar"><i id="anFill" style="width:0%"></i></div>' +
        '    <div class="an-summary" id="anSum"></div>' +
        '    <div class="an-legend">' +
        '      <span><i class="lg lg-best"></i>' + App.esc(t('anx.legendBest')) + '</span>' +
        '      <span><i class="lg lg-played"></i>' + App.esc(t('anx.legendPlayed')) + '</span>' +
        '    </div>' +
        '    <div class="an-list" id="anList"></div>' +
        '    <div class="an-kbd">' + App.esc(t('anx.kbd')) + '</div>' +
        '    <button class="btn link" id="anBack">← ' + App.esc(t('hist.title')) + '</button>' +
        '</aside>' +
        '</div></div>');
      document.getElementById('view').appendChild(wrap);
      document.body.classList.add('game-mode');
      document.body.classList.add('analysis-mode');

      var boardHost = wrap.querySelector('#boardHost');
      var boardView = new Board(boardHost, {
        orientation: me === 'b' ? 'b' : 'w',
        canSelect: function () { return false; }
      });
      var arrowPlayed = makeArrow(boardHost, 'an-arrow-played');
      var arrowBest = makeArrow(boardHost, 'an-arrow-best');
      var marks = [];

      var els = {
        nav: wrap.querySelector('#anNav'),
        evalW: wrap.querySelector('#anEvalW'),
        evalNum: wrap.querySelector('#anEvalNum'),
        verdict: wrap.querySelector('#anVerdict'),
        list: wrap.querySelector('#anList'),
        sum: wrap.querySelector('#anSum'),
        status: wrap.querySelector('#anStatus'),
        fill: wrap.querySelector('#anFill'),
        best: wrap.querySelector('#anBest'),
        stop: wrap.querySelector('#anStop'),
        host: wrap.querySelector('#anReport'),
        anxRows: wrap.querySelector('#anxRows'),
        anxWhere: wrap.querySelector('#anxWhere'),
        anxFoot: wrap.querySelector('#anxFoot'),
        anxGo: wrap.querySelector('#anxGo')
      };

      var pos = list.length;
      var pv = [];                 // the explorer's preview line: [{san, fen, from, to}]
      var state = {
        side: me, depth: currentPref(), jobState: 'idle',
        pct: 0, text: ''
      };
      var data = Analysis.data(rec);
      var evs = null;              // white-perspective scores, one per position
      var exToken = 0;
      var exTimer = null;
      var staticCache = {};

      /* ---------- the score of every position, White's point of view ---------- */
      function buildEvs() {
        var out = [], i;
        for (i = 0; i <= list.length; i++) out.push(null);
        if (data && data.ev) {
          for (i = 0; i <= list.length; i++) if (data.ev[i] != null) out[i] = data.ev[i];
        }
        /* an older report kept only win percentages: rebuild the score from
           them, so a game analysed before today still gets a working bar */
        if (data && data.m) {
          for (i = 0; i <= list.length; i++) {
            if (out[i] != null) continue;
            var mover, row, ww;
            if (i < list.length) {
              row = data.m[i];
              if (!row || row.wb == null) continue;
              mover = list[i].color;
              ww = mover === 'w' ? row.wb : 100 - row.wb;
            } else {
              row = data.m[list.length - 1];
              if (!row || row.wa == null) continue;
              mover = list[list.length - 1].color === 'w' ? 'b' : 'w';
              ww = mover === 'w' ? row.wa : 100 - row.wa;
            }
            out[i] = Math.round(cpFromWin(ww));
          }
        }
        return out;
      }

      function evOf(i) {
        if (evs && evs[i] != null) return evUnpack(evs[i]);
        var job = jobs[rec.id];
        if (job && job.evals && job.evals[i]) {
          return evUnpack(evPack(job.evals[i], sideOf(b.fens[i]) === 'w'));
        }
        if (staticCache[i] === undefined) staticCache[i] = staticEval(b.fens[i]);
        return staticCache[i];
      }

      function previewEval() {
        if (!pv.length) return null;
        var res = exCache[pv[pv.length - 1].fen];
        if (!res || !res.rows || !res.rows.length) return null;
        var top = res.rows[0];
        if (top.mate == null && top.cp == null) return null;
        return { cp: top.cp, mate: top.mate };
      }

      function paintEval() {
        var e = pv.length ? previewEval() : evOf(pos);
        els.evalW.style.width = whiteShare(e).toFixed(1) + '%';
        els.evalNum.textContent = e ? '\u2066' + evalText(e) + '\u2069' : '\u2066—\u2069';
        els.evalNum.dataset.side = !e ? 'none' : (scoreOf(e) > 0.05 ? 'w' : scoreOf(e) < -0.05 ? 'b' : 'even');
        els.evalNum.dataset.approx = (e && e.approx) ? '1' : '';
        els.evalNum.title = (e && e.approx) ? t('anx.approx') : t('anx.eval');
      }

      /* ---------- the strip under the board: what just happened and why ---------- */
      function moveNo(i) { return (Math.floor(i / 2) + 1) + (i % 2 ? '…' : '.'); }

      function paintVerdict() {
        var v = els.verdict;
        if (pv.length) {
          var line = pv.map(function (x) { return x.san; }).join(' ');
          v.hidden = false;
          v.className = 'an-verdict is-preview';
          v.innerHTML = '<span class="av-sym">◈</span>' +
            '<span class="av-main"><b>' + App.esc(t('anx.preview')) + '</b>' +
            '<span class="av-why">' + App.esc(line) + '</span></span>' +
            '<button type="button" class="av-btn" id="avBack">' + App.esc(t('anx.back')) + '</button>';
          var back = v.querySelector('#avBack');
          if (back) back.addEventListener('click', popPreview);
          return;
        }
        var ply = pos > 0 ? list[pos - 1] : null;
        if (!ply) {
          v.hidden = false;
          v.className = 'an-verdict is-start';
          v.innerHTML = '<span class="av-sym">♟</span><span class="av-main">' +
            '<span class="av-why">' + App.esc(t('anx.start')) + '</span></span>';
          return;
        }
        if (!ply.kind) { v.hidden = true; v.innerHTML = ''; return; }
        var why = (window.Report && Report.why) ? Report.why(ply) : '';
        var bestSan = (ply.best && !sameMove(ply.best, ply)) ? sanOf(ply) : '';
        var tip = (ply.kind === 'mistake' || ply.kind === 'blunder')
          ? t(HINT[ply.fault] || HINT.generic) : '';
        v.hidden = false;
        v.className = 'an-verdict k-' + ply.kind;
        v.innerHTML =
          '<span class="av-sym">' + App.esc(SYMBOL[ply.kind] || '') + '</span>' +
          '<span class="av-main">' +
          '  <span class="av-top"><b>' + App.esc(t('anx.k.' + ply.kind)) + '</b>' +
          '  <span class="av-move">' + App.esc(moveNo(pos - 1) + ' ' + ply.san) + '</span></span>' +
          (why ? '  <span class="av-why">' + App.esc(why) + '</span>' : '') +
          (bestSan ? '  <span class="av-best">' + App.esc(t('an.bestWas')) + ' <b>' + App.esc(bestSan) + '</b></span>' : '') +
          (tip ? '  <span class="av-tip"><i>' + App.esc(t('anx.tipTitle')) + '</i>' + App.esc(tip) + '</span>' : '') +
          '</span>' +
          (ply.kind === 'blunder' ? '<button type="button" class="av-btn" id="avTrain">' + App.esc(t('anx.train')) + '</button>' : '');
        var train = v.querySelector('#avTrain');
        if (train) train.addEventListener('click', function () { App.go('#/train'); });
      }

      function paintStatus() {
        if (pv.length) {
          els.status.textContent = t('anx.preview') + ' ' + pv.map(function (x) { return x.san; }).join(' ');
          return;
        }
        var info = pos > 0 ? list[pos - 1] : null;
        els.status.textContent = info ? lineText(info) : t('an.starting');
      }

      /* the button parks the board on the position where the better move
         belongs: this move first, then the nearest one before it, then the
         first one after it */
      function better(i) {
        var p = list[i];
        return !!(p && p.best && p.kind && p.kind !== 'excellent' && !sameMove(p.best, p));
      }

      function paintBestBtn() {
        var target = -1;
        if (better(pos)) target = pos;
        if (target < 0) for (var i = pos - 1; i >= 0; i--) if (better(i)) { target = i; break; }
        if (target < 0) for (var j = pos + 1; j < list.length; j++) if (better(j)) { target = j; break; }
        els.best.disabled = target < 0;
        els.best.dataset.at = target;
      }

      function showBest() {
        var target = +els.best.dataset.at;
        if (target < 0) return;
        show(target);
        var el = wrap.querySelector('.game-layout');
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      /* ---------- the board for one position ---------- */
      function currentFen() { return pv.length ? pv[pv.length - 1].fen : b.fens[pos]; }

      function paint() {
        var fen = currentFen();
        var c = new Chess();
        try { c.load(fen); } catch (e) {}
        boardView.setPosition(c);
        boardView.setCheck(c.inCheck() ? findKing(c, c.turn()) : null);
        clearMarks(marks);
        boardView.markSquare(null);
        drawArrow(arrowPlayed, boardView, null, null);
        drawArrow(arrowBest, boardView, null, null);
        if (pv.length) {
          var step = pv[pv.length - 1];
          boardView.highlightLast(step.from, step.to);
          arrowPlayed.setAttribute('class', 'an-arrow an-arrow-played k-bestmove');
          drawArrow(arrowPlayed, boardView, step.from, step.to);
        } else if (pos > 0) {
          var ply = list[pos - 1];
          boardView.highlightLast(ply.from, ply.to);
          arrowPlayed.setAttribute('class', 'an-arrow an-arrow-played k-' + (ply.kind || 'none'));
          drawArrow(arrowPlayed, boardView, ply.from, ply.to);
          if (ply.best && !sameMove(ply.best, ply)) {
            drawArrow(arrowBest, boardView, ply.best.from, ply.best.to);
            boardView.markSquare(ply.best.to, 'sq-best');
          }
          if (ply.kind && BAD[ply.kind]) tagSquare(marks, boardView, ply.to, ply.kind);
        } else {
          boardView.highlightLast('', '');
        }
        // LRI/PDI: otherwise RTL shows "6 / 5" for "5 / 6"
        els.nav.textContent = '\u2066' + pos + ' / ' + list.length + '\u2069';
        var rows = els.list.querySelectorAll('.arow');
        for (var r = 0; r < rows.length; r++) {
          rows[r].classList.toggle('on', !pv.length && +rows[r].dataset.i === pos - 1);
        }
        paintEval();
        paintVerdict();
        paintStatus();
        paintBestBtn();
        scheduleExplorer(false);
      }

      function show(i) {
        pv.length = 0;
        pos = Math.max(0, Math.min(list.length, i));
        paint();
      }

      function step(d) {
        if (pv.length) {
          if (d < 0) popPreview();
          return;
        }
        show(pos + d);
      }

      function pushPreview(row) {
        if (pv.length > 14) pv.shift();
        pv.push({ san: row.san, fen: row.fen, from: row.from, to: row.to });
        paint();
      }

      function popPreview() {
        if (!pv.length) return;
        pv.pop();
        paint();
      }

      /* ---------- the explorer panel ---------- */
      function whereText() {
        if (pv.length) return t('anx.preview') + ' ' + pv.map(function (x) { return x.san; }).join(' ');
        if (!pos) return t('anx.whereStart');
        var ply = list[pos - 1];
        return t('anx.where', { n: moveNo(pos - 1) + ' ' + (ply ? ply.san : '') });
      }

      function scheduleExplorer(force) {
        var fen = currentFen();
        if (exTimer) { clearTimeout(exTimer); exTimer = null; }
        var cached = exCache[fen];
        if (cached) { paintExplorer(cached); return; }
        if (!force && (state.jobState === 'running' || state.jobState === 'queued')) {
          paintExplorer({ fen: fen, wait: true });
          return;
        }
        exTimer = setTimeout(function () { runExplorer(fen); }, force ? 0 : 260);
      }

      function runExplorer(fen) {
        var token = ++exToken;
        paintExplorer({ fen: fen, loading: true });
        searchFen(fen).then(function (res) {
          if (token !== exToken) return;
          exCache[fen] = res;
          paintExplorer(res);
          if (pv.length || res.fen === currentFen()) paintEval();
        });
      }

      function paintExplorer(res) {
        els.anxWhere.textContent = whereText();
        els.anxGo.hidden = true;
        els.anxFoot.textContent = '';
        if (res && res.loading) {
          els.anxRows.innerHTML = '<div class="anx-note">' + App.esc(t('anx.loading')) + '</div>';
          return;
        }
        if (res && res.wait) {
          els.anxRows.innerHTML = '<div class="anx-note">' + App.esc(t('anx.wait')) + '</div>';
          els.anxGo.hidden = false;
          return;
        }
        if (res && res.failed) {
          els.anxRows.innerHTML = '<div class="anx-note">' + App.esc(t('anx.failed')) + '</div>';
          els.anxGo.hidden = false;
          return;
        }
        if (res && res.over) {
          els.anxRows.innerHTML = '<div class="anx-note">' + App.esc(t('anx.over')) + '</div>';
          return;
        }
        var rows = (res && res.rows) || [];
        if (!rows.length) {
          els.anxRows.innerHTML = '<div class="anx-note">' + App.esc(t('anx.none')) + '</div>';
          els.anxGo.hidden = false;
          return;
        }
        els.anxRows.innerHTML = rows.map(function (row, i) {
          var share = row.mate != null ? (row.mate > 0 ? 100 : 0)
            : 100 / (1 + Math.exp(-0.00368208 * Math.max(-2000, Math.min(2000, row.cp || 0))));
          share = Math.max(4, Math.min(96, share));
          var side = row.score > 0.05 ? 'w' : row.score < -0.05 ? 'b' : 'even';
          return '<button type="button" class="anx-row" data-i="' + i + '">' +
            '<span class="anx-san">' + App.esc(row.san) + '</span>' +
            '<span class="anx-ev" data-side="' + side + '">' + App.esc(evalText(row)) + '</span>' +
            '<span class="anx-mini"><i style="width:' + share.toFixed(0) + '%"></i></span>' +
            '</button>';
        }).join('');
        var btns = els.anxRows.querySelectorAll('.anx-row');
        for (var i = 0; i < btns.length; i++) {
          btns[i].addEventListener('click', function () {
            var row = rows[+this.dataset.i];
            if (row) pushPreview(row);
          });
        }
        if (res.depth) els.anxFoot.textContent = t('anx.depth', { n: res.depth });
      }

      /* ---------- the move list ---------- */
      function paintList() {
        var rows = els.list.querySelectorAll('.arow');
        for (var i = 0; i < rows.length; i++) {
          var p = list[i];
          if (!p) continue;
          var badge = rows[i].querySelector('.abadge');
          var ev = rows[i].querySelector('.aev');
          if (badge) {
            if (p.kind) {
              badge.dataset.kind = p.kind;
              badge.textContent = SYMBOL[p.kind] || '';
              badge.title = t('anx.k.' + p.kind);
              rows[i].classList.add('k-' + p.kind);
            } else {
              badge.dataset.kind = '';
              badge.textContent = '…';
            }
          }
          if (ev) {
            var e = evOf(i + 1);
            ev.textContent = e ? '\u2066' + evalText(e) + '\u2069' : '';
          }
        }
        paintSummary();
      }

      function paintSummary() {
        if (!els.sum) return;
        var c = { excellent: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
        list.forEach(function (p) { if (p.kind && p.color === state.side) c[p.kind]++; });
        els.sum.innerHTML = KINDS.map(function (k) {
          return '<span class="an-chip ' + k + '">' + App.esc(t('anx.k.' + k)) + ' <b>\u2066' + c[k] + '\u2069</b></span>';
        }).join('');
      }

      /* ---------- the report above the board ---------- */
      function ctx() {
        return {
          rec: rec, plies: list, data: data,
          state: state.jobState, pct: state.pct, text: state.text,
          side: state.side, depth: state.depth, me: me,
          sanOf: sanOf,
          onJump: function (i) { show(i + 1); },
          onBefore: function (i) { show(i); },
          onShowBest: showBest,
          onSide: function (s) { state.side = s; paintSummary(); paintReport(); },
          onDepth: function (d) {
            if (state.jobState === 'running' || state.jobState === 'queued') Analysis.cancel(rec);
            state.depth = d;
            if (window.AnLevel) AnLevel.set(d); else Store.set('analysisDepth', d);
            data = null; Analysis.clear(rec); start();
          },
          onRedo: function () {
            if (state.jobState === 'running' || state.jobState === 'queued') Analysis.cancel(rec);
            data = null; Analysis.clear(rec); start();
          }
        };
      }

      function paintReport() {
        if (window.Report) Report.render(els.host, ctx());
      }

      function onJob(job) {
        if (job.state === 'queued' || job.state === 'running') {
          var total = job.fens.length;
          var pct = total ? Math.round(job.pos / total * 100) : 0;
          state.jobState = 'running';
          state.pct = pct;
          state.text = t('an.working', { n: Math.min(job.pos, total), t: total });
          els.fill.style.width = pct + '%';
          els.status.textContent = state.text;
          els.stop.hidden = false;
          if (window.Report) Report.progress(els.host, pct, state.text);
          if (job.pos > 0) { paintList(); paintEval(); }
          return;
        }
        els.stop.hidden = true;
        state.jobState = job.state;
        data = job.data || Analysis.data(rec);
        evs = buildEvs();
        if (data) applyData(list, data);
        state.pct = 100;
        state.text = t(job.state === 'cancelled' ? 'an.stopped' : (data ? 'an.done' : 'an.failed'));
        els.fill.style.width = '100%';
        paintList();
        paintReport();
        paint();
      }

      function start() {
        evs = buildEvs();
        applyData(list, data);
        if (!list.length) {
          state.jobState = 'idle';
          paintReport();
          paint();
          return;
        }
        state.jobState = data ? 'done' : 'running';
        state.pct = data ? 100 : 0;
        state.text = data ? t('an.done') : t('an.loading');
        paintList();
        paintReport();
        els.fill.style.width = state.pct + '%';
        paint();
        if (data) return;
        var job = Analysis.start(rec, { depth: state.depth });
        if (job.watchers.indexOf(onJob) < 0) job.watchers.push(onJob);
        onJob(job);
      }

      /* ---------- the move list, built once ---------- */
      if (!list.length) {
        els.list.innerHTML = '<div class="moves-empty">' + App.esc(t('game.noMovesYet')) + '</div>';
        els.nav.textContent = '0 / 0';
      } else {
        list.forEach(function (p, i) {
          var row = App.h('<button type="button" class="arow" data-i="' + i + '">' +
            '<span class="anum">' + (Math.floor(i / 2) + 1) + (i % 2 ? '…' : '.') + '</span>' +
            '<span class="asan">' + App.esc(p.san) + '</span>' +
            '<span class="aev"></span>' +
            '<span class="abadge" data-kind="">…</span>' +
            '</button>');
          row.addEventListener('click', function () { show(i + 1); });
          els.list.appendChild(row);
        });
      }

      /* ---------- the buttons ---------- */
      wrap.querySelector('#anFirst').addEventListener('click', function () { show(0); });
      wrap.querySelector('#anPrev').addEventListener('click', function () { step(-1); });
      wrap.querySelector('#anNext').addEventListener('click', function () { step(1); });
      wrap.querySelector('#anLast').addEventListener('click', function () { show(list.length); });
      wrap.querySelector('#anBack').addEventListener('click', function () { App.go('#/history'); });
      els.best.addEventListener('click', showBest);
      els.stop.addEventListener('click', function () {
        Analysis.cancel(rec);
        state.jobState = 'cancelled';
        state.text = t('an.stopped');
        els.stop.hidden = true;
        paintReport();
      });
      els.anxGo.addEventListener('click', function () { scheduleExplorer(true); });

      /* ---------- the keyboard: the same walk, no mouse ---------- */
      function onKey(e) {
        if (!wrap.isConnected) { document.removeEventListener('keydown', onKey, true); return; }
        var node = e.target;
        var tag = node && node.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (node && node.isContentEditable)) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var k = e.key;
        if (k === 'ArrowLeft') step(-1);
        else if (k === 'ArrowRight') step(1);
        else if (k === 'Home') show(0);
        else if (k === 'End') show(list.length);
        else if (k === ' ' || k === 'PageDown') step(1);
        else if (k === 'PageUp') step(-1);
        else return;
        e.preventDefault();
      }
      document.addEventListener('keydown', onKey, true);

      if (window.Play && Play.watchFit) { Play.watchFit(wrap); if (Play._fit) Play._fit(); }

      start();
    }
  };
  /* ---------- the short report that shows up right after a game ----------
     Five lines: result, your accuracy, the big mistakes, the one move that
     hurt most and a tip. The full review stays on the analysis page, and the
     modal's own button is renamed to take you there. */
  var lastAuto = null;

  function miniModel(rec, data) {
    var b = board(rec);
    applyData(b.plies, data);
    var me = rec.playerColor === 'b' ? 'b' : 'w';
    var big = 0, small = 0, worst = null;
    b.plies.forEach(function (p, i) {
      if (p.color !== me || !p.kind) return;
      if (p.kind === 'blunder') big++;
      else if (p.kind === 'mistake') small++;
      if (!worst || p.drop > worst.drop) { worst = p; worst.i = i; }
    });
    return { me: me, big: big, small: small, worst: worst };
  }

  function miniBody(rec, data) {
    var App = window.App;
    var m = miniModel(rec, data);
    var acc = (data.acc && data.acc[m.me] != null) ? '\u2066' + Math.round(data.acc[m.me]) + '%\u2069' : '\u2014';
    var res = History.resultKey(rec.outcome);
    var out = [];
    out.push('<div class="mini-line mini-head">' +
      '<span class="mini-res ' + res + '">' + App.esc(t('hist.' + res)) + '</span>' +
      '<span class="mini-opp">' + App.esc(History.opponentText(rec)) + '</span></div>');
    out.push('<div class="mini-line"><span class="mini-k">' + App.esc(t('an.miniAcc')) + '</span>' +
      '<span class="mini-v">' + acc + '</span></div>');
    out.push('<div class="mini-line"><span class="mini-k">' + App.esc(t('an.miniBig')) + '</span>' +
      '<span class="mini-v">' + (m.big ? '\u2066' + m.big + '\u2069' : App.esc(t('an.miniNone'))) +
      (m.small ? ' \u00b7 ' + App.esc(t('an.miniMist')) + ' \u2066' + m.small + '\u2069' : '') + '</span></div>');
    var w = m.worst;
    if (w && w.drop >= 5) {
      var why = (window.Report && Report.short) ? Report.short(w) : '';
      var no = Math.floor(w.i / 2) + 1;
      out.push('<div class="mini-line mini-worst"><span class="mini-k">' + App.esc(t('an.miniWorst')) + '</span>' +
        '<span class="mini-v">\u2066' + no + '\u2069. ' + App.esc(w.san) +
        (why ? ' \u2014 ' + App.esc(why) : '') + '</span></div>');
    }
    if (data.sum && data.sum.tip) {
      out.push('<div class="mini-line mini-tip"><span class="mini-k">' + App.esc(t('an.tip')) + '</span>' +
        '<span class="mini-v">' + App.esc(t('an.tip.' + data.sum.tip)) + '</span></div>');
    }
    return '<div class="mini-title">' + App.esc(t('an.miniTitle')) + '</div>' + out.join('');
  }

  function maybeMini(overlay) {
    if (!overlay || overlay.dataset.mini) return;
    overlay.dataset.mini = '1';
    if (!lastAuto || Date.now() - lastAuto.at > 15000) return;
    var rec = window.History ? History.get(lastAuto.id) : null;
    if (!rec) return;
    var body = overlay.querySelector('.modal-body');
    if (!body) return;
    var card = document.createElement('div');
    card.className = 'mini-report';
    body.appendChild(card);
    var acts = overlay.querySelectorAll('.modal-actions .btn');
    for (var i = 0; i < acts.length; i++) {
      if (acts[i].textContent.trim() === t('an.open')) acts[i].textContent = t('an.fullReview');
    }
    function paint() {
      var d = Analysis.data(rec);
      card.innerHTML = d ? miniBody(rec, d)
        : '<div class="mini-wait">' + window.App.esc(t('an.miniWait')) + '</div>';
    }
    paint();
    if (!Analysis.data(rec)) {
      var job = Analysis.job(rec.id) || Analysis.start(rec, { depth: currentPref() });
      if (job) job.watchers.push(function (j) {
        if (j.state === 'done' || j.state === 'failed' || j.state === 'cancelled') paint();
      });
    }
  }

  function watchResult() {
    if (!window.MutationObserver) return;
    new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var added = muts[i].addedNodes;
        for (var j = 0; j < added.length; j++) {
          var n = added[j];
          if (!n || n.nodeType !== 1 || !n.classList || !n.classList.contains('overlay')) continue;
          if (!/\bresult-(win|loss|draw)\b/.test(n.className)) continue;
          maybeMini(n);
        }
      }
    }).observe(document.body, { childList: true });
  }

  /* ---------- "game reviews": the analysed games, on the history page ---------- */
  function reviewSection() {
    var view = document.getElementById('view');
    if (!view) return;
    var page = view.querySelector('.page');
    if (!page || page.querySelector('#reviewSec')) return;
    var list = (window.History ? History.all() : []).filter(function (r) {
      return r && r.analysis && r.analysis.m;
    });
    if (!list.length) return;
    var App = window.App;
    var sec = App.h('<section class="rv-sec" id="reviewSec">' +
      '<div class="rv-head"><h3>' + App.esc(t('an.reviewSec')) + '</h3>' +
      '<span class="rv-sub">' + App.esc(t('an.reviewSub')) + '</span></div>' +
      '<div class="rv-list"></div></section>');
    var host = sec.querySelector('.rv-list');
    list.slice(0, 12).forEach(function (rec) {
      var d = rec.analysis;
      var me = rec.playerColor === 'b' ? 'b' : 'w';
      var cnt = (d.cnt && d.cnt[me]) || {};
      var big = (cnt.blunder || 0) + (cnt.mistake || 0);
      var res = History.resultKey(rec.outcome);
      var row = App.h('<button type="button" class="rv-row ' + res + '" data-id="' + App.esc(rec.id) + '">' +
        '<span class="rv-res">' + App.esc(t('hist.' + res)) + '</span>' +
        '<span class="rv-mid"><span class="rv-opp">' + App.esc(History.opponentText(rec)) + '</span>' +
        '<span class="rv-stamp">' + App.esc(History.stamp(rec.ts)) + '</span></span>' +
        '<span class="rv-acc">' + (d.acc && d.acc[me] != null ? '\u2066' + Math.round(d.acc[me]) + '%\u2069' : '\u2014') + '</span>' +
        '<span class="rv-big">' + App.esc(t('an.miniBig')) + ' \u2066' + big + '\u2069</span>' +
        '<span class="rv-go">' + App.esc(t('an.reviewOpen')) + ' \u203a</span>' +
        '</button>');
      row.addEventListener('click', function () {
        if (window.Sound) Sound.click();
        App.go('#/analysis/' + rec.id);
      });
      host.appendChild(row);
    });
    var head = page.querySelector('.page-head');
    if (head && head.nextSibling) page.insertBefore(sec, head.nextSibling);
    else page.appendChild(sec);
  }

  if (window.History && History.render) {
    var origHistoryRender = History.render;
    History.render = function () {
      origHistoryRender.apply(History, arguments);
      try { reviewSection(); } catch (e) {}
    };
  }
  if (document.body) watchResult();
  else document.addEventListener('DOMContentLoaded', watchResult);

  window.Analysis = Analysis;
})();
