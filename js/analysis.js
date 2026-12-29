/* Move analysis: replays a finished game, asks the local engine for one score
   per position, and turns the swing between two scores into a verdict, an
   accuracy number, the list of moves that went wrong and the turning points.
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
  var DEPTHS = { fast: 10, normal: 12, deep: 16 };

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

  function kindOf(drop) {
    if (drop < 1) return 'excellent';
    if (drop < 3.5) return 'good';
    if (drop < 8) return 'inaccuracy';
    if (drop < 16) return 'mistake';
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
        kind: null, drop: 0, acc: null, best: null, bestSan: ''
      });
      fens.push(c.fen());
    });
    return { fens: fens, plies: list };
  }

  /* a position that is already over needs no search */
  function terminal(fen) {
    var c = new Chess();
    try { c.load(fen); } catch (e) { return null; }
    if (c.isCheckmate()) return { cp: null, mate: -1, move: null };      // the side to move is mated
    if (c.isStalemate() || c.isInsufficientMaterial()) return { cp: 0, mate: null, move: null };
    return null;
  }

  function evalFen(fen, depth) {
    var term = terminal(fen);
    if (term) return Promise.resolve(term);
    return Engine.bestMove(fen, depth).then(function (r) {
      return { cp: r.cp, mate: r.mate, move: r.move };
    }).catch(function () { return null; });
  }

  function depthFor(list, pref) {
    if (DEPTHS[pref]) return DEPTHS[pref];
    var n = list.length;
    if (n > 120) return 10;
    return 12;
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
    var job = {
      id: id, rec: rec, fens: b.fens, plies: b.plies,
      depth: depthFor(b.plies, opts.depth),
      evals: [], pos: 0, state: 'queued', watchers: [], data: null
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

  /* one engine search per position; position i feeds the verdict of ply i-1 */
  function step(job) {
    var i = job.pos;
    if (i >= job.fens.length) return finish(job);
    notify(job);
    waitFree().then(function () {
      return evalFen(job.fens[i], job.depth);
    }).then(function (e) {
      job.evals[i] = e || null;
      job.pos = i + 1;
      notify(job);
      step(job);
    }).catch(function () {
      job.evals[i] = null;
      job.pos = i + 1;
      step(job);
    });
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

  function build(job) {
    var list = job.plies, evals = job.evals;
    if (!list.length) return null;
    var acc = { w: null, b: null }, cnt = { w: zero(), b: zero() };
    var sum = { w: 0, b: 0 }, num = { w: 0, b: 0 }, rows = [], bad = 0;

    for (var i = 0; i < list.length; i++) {
      var p = list[i], e1 = evals[i], e2 = evals[i + 1];
      if (!e1 || !e2) { bad++; rows.push({ k: '' }); continue; }
      var wb = winPct(e1);
      var wa = 100 - winPct(e2);          // e2 is scored for the other side
      var drop = Math.max(0, wb - wa);
      var isBest = sameMove(e1.move, p);
      var kind = isBest ? 'excellent' : kindOf(drop);
      var a = isBest ? 100 : accuracyOf(drop);
      rows.push({
        k: kind.charAt(0),
        d: Math.round(drop),
        a: Math.round(a),
        wb: Math.round(wb),
        wa: Math.round(wa),
        bu: e1.move ? (e1.move.from + e1.move.to + (e1.move.promotion || '')) : ''
      });
      cnt[p.color][kind]++;
      sum[p.color] += a;
      num[p.color]++;
    }
    if (bad === list.length) return null;
    acc.w = num.w ? Math.round(sum.w / num.w) : null;
    acc.b = num.b ? Math.round(sum.b / num.b) : null;
    return { v: 1, ts: Date.now(), depth: job.depth, n: list.length, acc: acc, cnt: cnt, m: rows, bad: bad };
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
    function weigh(r) { return r.analysis && r.analysis.m ? r.analysis.m.length * 58 + 420 : 160; }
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
      if (!r || !r.k) return;
      p.kind = KIND_OF[r.k] || null;
      p.drop = r.d || 0;
      p.acc = r.a;
      p.wpBefore = r.wb;
      p.wpAfter = r.wa;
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
    var base = t('an.v.' + p.kind);
    if (p.best && !sameMove(p.best, p)) {
      var san = sanOf(p);
      if (san) return base + ' · ' + t('an.bestWas') + ' ' + san;
    }
    return base;
  }

  var Analysis = {
    kinds: KINDS,

    /* the saved report of a finished game, or null */
    data: function (rec) {
      return rec && rec.analysis && rec.analysis.v === 1 && rec.analysis.m ? rec.analysis : null;
    },

    job: function (id) { return jobs[id] || null; },

    /* called right after a game ends: quietly score it in the background */
    auto: function (id) {
      var rec = window.History ? History.get(id) : null;
      if (!rec || !rec.moves || !rec.moves.length) return null;
      if (Analysis.data(rec)) return null;
      return startJob(rec, { depth: Store.get('analysisDepth') || 'auto' });
    },

    start: function (rec, opts) { return startJob(rec, opts || {}); },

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
        '    <div class="board-wrap"><div id="boardHost" class="board-host"></div></div>' +
        '    <div class="an-controls">' +
        '      <button class="btn" id="anFirst">⏮</button>' +
        '      <button class="btn" id="anPrev">◀</button>' +
        '      <button class="btn" id="anNext">▶</button>' +
        '      <button class="btn" id="anLast">⏭</button>' +
        '    </div>' +
        '  </div>' +
        '  <aside class="game-side an-side">' +
        '    <div class="side-head"><div class="sh-title">' + App.esc(t('an.title')) + '</div>' +
        '      <div class="sh-sub">' + App.esc(History.clockText(rec.clock)) + '</div></div>' +
        '    <div class="side-status" id="anStatus">' + App.esc(t('an.starting')) + '</div>' +
        '    <div class="an-bar"><i id="anFill" style="width:0%"></i></div>' +
        '    <div class="an-summary" id="anSum"></div>' +
        '    <div class="an-list" id="anList"></div>' +
        '    <button class="btn link" id="anBack">← ' + App.esc(t('hist.title')) + '</button>' +
        '  </aside>' +
        '</div></div>');
      document.getElementById('view').appendChild(wrap);
      document.body.classList.add('game-mode');
      document.body.classList.add('analysis-mode');

      var boardView = new Board(wrap.querySelector('#boardHost'), {
        orientation: me === 'b' ? 'b' : 'w',
        canSelect: function () { return false; }
      });

      var pos = list.length;
      var state = { side: me, depth: Store.get('analysisDepth') || 'auto', jobState: 'idle', pct: 0, text: '' };
      var data = Analysis.data(rec);

      function show(i) {
        pos = Math.max(0, Math.min(list.length, i));
        var c = new Chess();
        try { c.load(b.fens[pos]); } catch (e) {}
        boardView.setPosition(c);
        boardView.setCheck(c.inCheck() ? findKing(c, c.turn()) : null);
        boardView.markSquare(null);
        if (pos > 0) boardView.highlightLast(list[pos - 1].from, list[pos - 1].to);
        var info = list[pos - 1];
        if (info && info.best && !sameMove(info.best, info)) boardView.markSquare(info.best.to, 'sq-best');
        // LRI/PDI: otherwise RTL shows "6 / 5" for "5 / 6"
        wrap.querySelector('#anNav').textContent = '\u2066' + pos + ' / ' + list.length + '\u2069';
        var rows = wrap.querySelectorAll('.arow');
        for (var r = 0; r < rows.length; r++) rows[r].classList.toggle('on', +rows[r].dataset.i === pos - 1);
        if (info) wrap.querySelector('#anStatus').textContent = lineText(info);
        else wrap.querySelector('#anStatus').textContent = t('an.starting');
      }

      function jump(i) {
        show(i + 1);
        var el = wrap.querySelector('.game-layout');
        if (el && el.scrollIntoView) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      wrap.querySelector('#anFirst').addEventListener('click', function () { show(0); });
      wrap.querySelector('#anPrev').addEventListener('click', function () { show(pos - 1); });
      wrap.querySelector('#anNext').addEventListener('click', function () { show(pos + 1); });
      wrap.querySelector('#anLast').addEventListener('click', function () { show(list.length); });
      wrap.querySelector('#anBack').addEventListener('click', function () { App.go('#/history'); });

      try { var c0 = new Chess(); c0.load(b.fens[list.length]); boardView.setPosition(c0); } catch (e) {}
      if (window.Play && Play.watchFit) { Play.watchFit(wrap); if (Play._fit) Play._fit(); }

      var listEl = wrap.querySelector('#anList');
      if (!list.length) {
        listEl.innerHTML = '<div class="moves-empty">' + App.esc(t('game.noMovesYet')) + '</div>';
        wrap.querySelector('#anNav').textContent = '0 / 0';
      } else {
        list.forEach(function (p, i) {
          var row = App.h('<button class="arow" data-i="' + i + '">' +
            '<span class="anum">' + (Math.floor(i / 2) + 1) + (i % 2 ? '…' : '.') + '</span>' +
            '<span class="asan">' + App.esc(p.san) + '</span>' +
            '<span class="abadge" data-kind="">…</span>' +
            '</button>');
          row.addEventListener('click', function () { show(i + 1); });
          listEl.appendChild(row);
        });
      }

      function paintBadges() {
        var rows = wrap.querySelectorAll('.arow');
        for (var i = 0; i < rows.length; i++) {
          var p = list[i];
          var badge = rows[i].querySelector('.abadge');
          if (!p || !badge) continue;
          if (p.kind) { badge.dataset.kind = p.kind; badge.textContent = t('an.v.' + p.kind); }
          else { badge.dataset.kind = ''; badge.textContent = '…'; }
        }
        paintSummary();
      }

      function paintSummary() {
        var el = wrap.querySelector('#anSum');
        if (!el) return;
        var c = { excellent: 0, good: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
        list.forEach(function (p) { if (p.kind && p.color === state.side) c[p.kind]++; });
        el.innerHTML = KINDS.map(function (k) {
          return '<span class="an-chip ' + k + '">' + App.esc(t('an.v.' + k)) + ': <b>' + c[k] + '</b></span>';
        }).join('');
      }

      var host = wrap.querySelector('#anReport');

      function ctx() {
        return {
          rec: rec, plies: list, data: data,
          state: state.jobState, pct: state.pct, text: state.text,
          side: state.side, depth: state.depth, me: me,
          sanOf: sanOf,
          onJump: jump,
          onSide: function (s) { state.side = s; paintSummary(); paintReport(); },
          onDepth: function (d) {
            if (state.jobState === 'running' || state.jobState === 'queued') return;
            state.depth = d; Store.set('analysisDepth', d); data = null; Analysis.clear(rec); start();
          },
          onRedo: function () {
            if (state.jobState === 'running' || state.jobState === 'queued') return;
            data = null; Analysis.clear(rec); start();
          }
        };
      }

      function paintReport() {
        if (window.Report) Report.render(host, ctx());
      }

      function onJob(job) {
        if (job.state === 'queued' || job.state === 'running') {
          var total = job.fens.length;
          var pct = total ? Math.round(job.pos / total * 100) : 0;
          state.jobState = 'running';
          state.pct = pct;
          state.text = t('an.working', { n: Math.min(job.pos, total), t: total });
          wrap.querySelector('#anFill').style.width = pct + '%';
          wrap.querySelector('#anStatus').textContent = state.text;
          if (window.Report) Report.progress(host, pct, state.text);
          if (job.pos > 0) paintBadges();
          return;
        }
        state.jobState = job.state;
        data = job.data || Analysis.data(rec);
        if (data) applyData(list, data);
        state.pct = 100;
        state.text = t(data ? 'an.done' : 'an.failed');
        wrap.querySelector('#anFill').style.width = '100%';
        paintBadges();
        paintReport();
        show(pos);
      }

      function start() {
        applyData(list, data);
        if (!list.length) { state.jobState = 'idle'; paintReport(); return; }
        state.jobState = data ? 'done' : 'running';
        state.pct = data ? 100 : 0;
        state.text = data ? t('an.done') : t('an.loading');
        paintBadges();
        paintReport();
        wrap.querySelector('#anFill').style.width = state.pct + '%';
        if (data) { show(pos); return; }
        var job = Analysis.start(rec, { depth: state.depth });
        if (job.watchers.indexOf(onJob) < 0) job.watchers.push(onJob);
        onJob(job);
      }

      if (list.length) show(list.length);
      start();
    }
  };

  window.Analysis = Analysis;
})();
