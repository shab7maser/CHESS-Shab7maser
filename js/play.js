/* Game view, promotion picker, result screen, training and friend modes. */
(function () {
  var t = function (k, p) { return window.I18N.t(k, p); };
  var App = window.App;
  var STANDARD_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var TIME_OPTIONS = [0, 5, 10, 15];

  function myName() {
    var n = window.Store && Store.get('playerName');
    return (n && String(n).trim()) || '';
  }

  function youLabel() { return myName() || t('game.you'); }

  function timeLabel(min) { return min ? min + ' ' + t('time.unit') : t('open.noClock'); }

  /* one row of time chips: open time + 5 / 10 / 15 minutes */
  function timeChips(id, chosen) {
    return '<div class="chip-row" id="' + id + '">' + TIME_OPTIONS.map(function (min) {
      return '<button class="chip' + (min === chosen ? ' on' : '') + '" data-min="' + min + '">' +
        App.esc(timeLabel(min)) + '</button>';
    }).join('') + '</div>';
  }

  function clockOf(min) { return min ? { base: min * 60, inc: 0 } : null; }

  /* wire a time row: returns a getter for the current choice */
  function bindTimeRow(wrap, id, start) {
    var chosen = start;
    wrap.querySelectorAll('#' + id + ' .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        Sound.click();
        chosen = +b.dataset.min;
        wrap.querySelectorAll('#' + id + ' .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
    return function () { return chosen; };
  }

  /* the board is a square: fit it to whatever space the layout leaves */
  function fitBoard(wrap) {
    var box = wrap.querySelector('.board-wrap');
    var host = wrap.querySelector('.board-host');
    var layout = wrap.querySelector('.game-layout');
    if (!box || !host) return;
    // measure against the full column, then pin board + panel to the board width
    if (layout) layout.style.gridTemplateColumns = '';
    var r = box.getBoundingClientRect();
    var size = Math.floor(Math.min(r.width, r.height));
    if (!size || size < 120) return;
    host.style.width = size + 'px';
    host.style.height = size + 'px';
    if (layout && window.innerWidth > 940) {
      layout.style.gridTemplateColumns = size + 'px 320px';
    }
  }

  var Play = {
    pending: null,
    game: null,
    online: null,

    /* ---------- launching ---------- */
    startStage: function (id) {
      Stages.load(id).then(function (st) {
        if (!st) { App.toast(t('stages.needPrev')); return; }
        Play.pending = {
          mode: 'stage',
          stageId: st.id,
          level: st.level,
          playerColor: st.playerColor,
          startFen: st.fen || STANDARD_FEN,
          goal: st.goal,
          goalValue: st.goalValue,
          clock: Play.stageClock(st),
          takebacks: Engine.takebacksFor(st.level),
          theme: st.theme
        };
        App.go('#/game/stage');
      }).catch(function () {
        App.toast('⚠');
      });
    },

    /* a stage keeps its own clock unless the player picked another one */
    stageClock: function (st) {
      var mode = Store.get('stageClock') || 'stage';
      if (mode === 'open') return null;
      if (mode === 'stage') return st.clock || null;
      return clockOf(+mode);
    },

    resumeSaved: function () {
      Play.pending = { resume: true };
      App.go('#/game/resume');
    },

    /* ---------- game view ---------- */
    renderGame: function (kind) {
      var cfg = Play.pending || {};
      if (cfg.resume) {
        var snap = Store.get('savedGame');
        if (!snap || snap.mode === 'online') { App.go('#/home'); return; }
        cfg = {
          mode: snap.mode, level: snap.level, playerColor: snap.playerColor,
          startFen: snap.startFen, stageId: snap.stageId, goal: snap.goal,
          goalValue: snap.goalValue, clock: snap.clock, takebacks: snap.takebacks,
          moves: snap.moves, clocks: snap.clocks, takebacksUsed: snap.takebacksUsed
        };
      }
      if (!cfg.mode) { App.go('#/play'); return; }

      var isBot = cfg.mode !== 'local' && cfg.mode !== 'online';
      var oppName = cfg.mode === 'local' ? t('game.oppTurn')
        : cfg.mode === 'online' ? ((Play.online && Play.online.oppName) || t('friend.opponent'))
          : t('bot.' + (cfg.level || 3) + '.name');

      var wrap = App.h('<div class="page game-page">' +
        '<div class="game-layout">' +
        '  <div class="game-main">' +
        '    <div class="pbar" id="barTop"></div>' +
        '    <div class="board-wrap"><div id="boardHost" class="board-host"></div></div>' +
        '    <div class="pbar" id="barBottom"></div>' +
        '  </div>' +
        '  <aside class="game-side">' +
        '    <div class="side-head" id="sideHead"></div>' +
        '    <div class="side-status" id="sideStatus"></div>' +
        '    <div class="moves-wrap"><div class="moves" id="moves"></div></div>' +
        '    <div class="side-actions">' +
        '      <button class="btn" id="btnUndo">' + App.esc(t('game.undo')) + '</button>' +
        '      <button class="btn" id="btnHint">' + App.esc(t('game.hint')) + '</button>' +
        '      <button class="btn" id="btnFlip">' + App.esc(t('game.flip')) + '</button>' +
        '      <button class="btn ghost" id="btnResign">' + App.esc(t('game.resign')) + '</button>' +
        '    </div>' +
        '    <div class="takeback-note" id="tbNote"></div>' +
        '    <button class="btn link" id="btnHome">← ' + App.esc(t('nav.home')) + '</button>' +
        '  </aside>' +
        '</div>' +
        '</div>');
      document.getElementById('view').appendChild(wrap);
      document.body.classList.add('game-mode');

      var g = new Game({
        host: wrap.querySelector('#boardHost'),
        cfg: cfg,
        onUpdate: function (game) { Play.refresh(game, wrap, oppName, cfg); },
        onTick: function (game) { Play.tickClock(game, wrap); },
        onEnd: function (res) { Play.showResult(res, cfg, wrap); },
        onPromotion: function (color, cb) { Play.pickPromotion(color, cb); },
        onHint: function () { App.toast('💡'); },
        onNet: function (type, data) { Play.netSend(type, data); }
      });
      Play.game = g;
      App.setGame(g);

      if (cfg.moves && cfg.moves.length) {
        // rebuild a resumed game
        cfg.moves.forEach(function (m) {
          try { g.chess.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) {}
        });
        g.playerMoves = g.countPlayerMoves();
        g.takebacksUsed = cfg.takebacksUsed || 0;
        if (cfg.clocks) g.setClocks(cfg.clocks);
        g.board.setPosition(g.chess);
        var hist = g.chess.history({ verbose: true });
        if (hist.length) g.board.highlightLast(hist[hist.length - 1].from, hist[hist.length - 1].to);
        g.board.setInteractive(g.chess.turn() === g.playerColor);
        g.save();
        g.maybeBotMove(false);
      }

      wrap.querySelector('#btnUndo').addEventListener('click', function () {
        if (Play.game.over) return;
        if (cfg.mode === 'online') { App.toast(t('game.onlineNoUndo')); return; }
        if (!Play.game.takeback()) App.toast(t('game.noUndoLeft'));
        else Sound.click();
      });
      wrap.querySelector('#btnHint').addEventListener('click', function () {
        Play.game.hint();
      });
      wrap.querySelector('#btnFlip').addEventListener('click', function () {
        Play.game.flip();
      });
      wrap.querySelector('#btnResign').addEventListener('click', function () {
        App.modal({
          title: t('game.resign'),
          html: '<p>' + App.esc(t('game.resignConfirm')) + '</p>',
          actions: [
            { label: t('common.cancel'), kind: 'ghost' },
            { label: t('common.yes'), kind: 'danger', onClick: function () { Play.game.resign(); } }
          ]
        });
      });
      wrap.querySelector('#btnHome').addEventListener('click', function () {
        Play.game.save();
        App.go('#/home');
      });

      Play.refresh(g, wrap, oppName, cfg);
      fitBoard(wrap);
      Play.watchFit(wrap);
      // load the engine in the background as soon as a bot game starts
      if (isBot) {
        Engine.load(function () {}).catch(function () { App.toast('⚠ engine'); });
      }
    },

    /* ---------- stepping back through the move list with the arrow keys ---------- */
    previewStep: function (delta) {
      var g = Play.game;
      if (!g || !g.chess || !g.board) return false;
      var hist = g.chess.history({ verbose: true });
      if (!hist.length) return false;
      var cur = (Play._preview == null) ? hist.length : Play._preview;
      var next = Math.max(0, Math.min(hist.length, cur + delta));
      if (next === cur && Play._preview != null) return true;
      Play._preview = next;
      var c = new Chess();
      try { c.load(g.startFen); } catch (e) { c = new Chess(); }
      for (var i = 0; i < next; i++) {
        try { c.move({ from: hist[i].from, to: hist[i].to, promotion: hist[i].promotion || 'q' }); } catch (e) {}
      }
      g.board.setPosition(c);
      g.board.setInteractive(false);
      if (next > 0) g.board.highlightLast(hist[next - 1].from, hist[next - 1].to);
      Play.markPreview(next);
      return true;
    },
    previewExit: function () {
      if (Play._preview == null) return false;
      Play._preview = null;
      Play.markPreview(-1);
      var g = Play.game;
      if (!g || !g.board) return false;
      g.board.setPosition(g.chess);
      var hist = g.chess.history({ verbose: true });
      if (hist.length) g.board.highlightLast(hist[hist.length - 1].from, hist[hist.length - 1].to);
      g.board.setInteractive(!g.over && (g.mode === 'local' || g.chess.turn() === g.playerColor));
      return true;
    },
    /* light the row of the move we are looking at, if the list is on screen */
    markPreview: function (ply) {
      var box = document.getElementById('moves');
      if (!box) return;
      box.querySelectorAll('.msan').forEach(function (el) {
        el.style.background = '';
        el.style.borderRadius = '';
        el.style.padding = '';
      });
      if (ply == null || ply < 0) return;
      var rows = box.querySelectorAll('.mrow');
      var row = Math.floor((ply - 1) / 2);
      if (!rows[row]) return;
      var cells = rows[row].querySelectorAll('.msan');
      var cell = cells[(ply - 1) % 2];
      if (cell) {
        cell.style.background = 'color-mix(in srgb, var(--accent) 30%, transparent)';
        cell.style.borderRadius = '6px';
        cell.style.padding = '0 3px';
      }
    },

    /* keep the board square when the window or the fullscreen state changes */
    watchFit: function (wrap) {
      if (Play._fit) window.removeEventListener('resize', Play._fit);
      Play._fit = function () { if (wrap.parentNode) fitBoard(wrap); };
      window.addEventListener('resize', Play._fit);
      window.addEventListener('orientationchange', Play._fit);
      if (window.ResizeObserver) {
        if (Play._ro) Play._ro.disconnect();
        Play._ro = new ResizeObserver(function () { Play._fit(); });
        Play._ro.observe(wrap.querySelector('.game-main'));
      }
    },

    /* clock-only repaint, called 4x a second while a clock runs */
    tickClock: function (g, wrap) {
      if (!g.clocks) return;
      var top = wrap.querySelector('#barTop .clock');
      var bottom = wrap.querySelector('#barBottom .clock');
      var topColor = g.playerColor === 'w' ? 'b' : 'w';
      if (top) {
        top.textContent = App.fmtClock(g.clocks[topColor]);
        top.classList.toggle('low', g.clocks[topColor] < 20000);
      }
      if (bottom) {
        bottom.textContent = App.fmtClock(g.clocks[g.playerColor]);
        bottom.classList.toggle('low', g.clocks[g.playerColor] < 20000);
      }
    },

    refresh: function (g, wrap, oppName, cfg) {
      var top = wrap.querySelector('#barTop');
      var bottom = wrap.querySelector('#barBottom');
      var whiteName = g.playerColor === 'w' ? youLabel() : oppName;
      var blackName = g.playerColor === 'w' ? oppName : youLabel();

      var sig = [whiteName, blackName, g.playerColor, !!g.clocks].join('|');
      if (wrap._barSig !== sig) {
        wrap._barSig = sig;
        function bar(name, color, isPlayer, active) {
          var cls = 'pbar ' + (isPlayer ? 'me' : 'opp') + (active ? ' active' : '');
          var dot = '<span class="pdot ' + (color === 'w' ? 'w' : 'b') + '"></span>';
          var clock = g.clocks ? '<span class="clock">' + App.fmtClock(g.clocks[color]) + '</span>' : '';
          return '<div class="' + cls + '">' + dot +
            '<span class="pname">' + App.esc(name) + '</span>' +
            (isPlayer ? '<span class="pbadge">' + App.esc(t('game.you')) + '</span>' : '') +
            clock + '</div>';
        }
        var topColor = g.playerColor === 'w' ? 'b' : 'w';
        top.innerHTML = bar(topColor === 'w' ? whiteName : blackName, topColor, false);
        bottom.innerHTML = bar(g.playerColor === 'w' ? whiteName : blackName, g.playerColor, true);
      }
      var topColorNow = g.playerColor === 'w' ? 'b' : 'w';
      top.firstElementChild.classList.toggle('active', g.chess.turn() === topColorNow && !g.over);
      bottom.firstElementChild.classList.toggle('active', g.chess.turn() === g.playerColor && !g.over);
      Play.tickClock(g, wrap);

      var head = wrap.querySelector('#sideHead');
      var label = cfg.mode === 'stage' ? t('game.stageBadge', { n: cfg.stageId })
        : cfg.mode === 'local' ? t('friend.local')
          : cfg.mode === 'online' ? t('friend.title')
            : t('home.playBot');
      var sub = cfg.mode === 'stage'
        ? Stages.goalText(cfg) + ' · ' + t('bot.' + cfg.level + '.name')
        : (cfg.clock ? Play.clockText(cfg.clock) : t('open.noClock'));
      head.innerHTML = '<div class="sh-title">' + App.esc(label) + '</div>' +
        '<div class="sh-sub">' + App.esc(sub) + '</div>';

      var status = wrap.querySelector('#sideStatus');
      var stTxt = g.over ? '' : (g.thinking ? t('game.thinking')
        : g.chess.turn() === g.playerColor ? t('game.yourTurn') : t('game.oppTurn'));
      if (cfg.mode === 'online' && Play.online && Play.online.dead) stTxt = t('friend.disconnected');
      if (g.chess.inCheck() && !g.over) stTxt = t('game.check') + ' · ' + stTxt;
      status.textContent = stTxt;

      var moves = wrap.querySelector('#moves');
      var pairs = g.movePairs();
      // count half-moves: the bot's reply fills the same pair, so pairs.length stays put
      var halfMoves = g.chess.history().length;
      if (wrap._moveCount !== halfMoves) {
        wrap._moveCount = halfMoves;
        if (!pairs.length) moves.innerHTML = '<div class="moves-empty">' + App.esc(t('game.noMovesYet')) + '</div>';
        else {
          moves.innerHTML = pairs.map(function (p) {
            return '<div class="mrow"><span class="mnum">' + p.n + '.</span>' +
              '<span class="msan">' + App.esc(p.white) + '</span>' +
              '<span class="msan">' + App.esc(p.black) + '</span></div>';
          }).join('');
          moves.scrollTop = moves.scrollHeight;
        }
      }

      var undoBtn = wrap.querySelector('#btnUndo');
      undoBtn.disabled = g.over || cfg.mode === 'online' || g.takebacksLeft <= 0;
      wrap.querySelector('#btnHint').disabled = g.over || g.chess.turn() !== g.playerColor;
      wrap.querySelector('#tbNote').textContent = cfg.mode === 'online' ? t('game.onlineNoUndo')
        : g.takebacksLeft > 0 ? t('game.takebacksLeft', { n: g.takebacksLeft })
          : t('game.takebacksNone');
    },

    clockText: function (clock) {
      var min = Math.round(clock.base / 60);
      return min + ' ' + t('time.unit') + (clock.inc ? ' +' + clock.inc : '');
    },

    pickPromotion: function (color, cb) {
      var pieces = ['q', 'r', 'b', 'n'];
      var html = '<div class="promo-row">' + pieces.map(function (p) {
        return '<button class="promo-btn" data-p="' + p + '">' +
          '<svg viewBox="0 0 45 45">' + window.PIECE_SVG[color + p.toUpperCase()] + '</svg></button>';
      }).join('') + '</div>';
      var overlay = App.modal({
        title: t('game.choosePiece'),
        html: html,
        actions: [{ label: t('common.cancel'), kind: 'ghost', onClick: function () { cb(null); } }]
      });
      overlay.querySelectorAll('.promo-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          App.closeModal(overlay);
          cb(b.dataset.p);
        });
      });
    },

    showResult: function (res, cfg, wrap) {
      var title, sub;
      if (res.outcome === 'white') title = t('open.white') + ' ♔';
      else if (res.outcome === 'black') title = t('open.black') + ' ♚';
      else if (res.outcome === 'win') title = t('result.win');
      else if (res.outcome === 'loss') title = t('result.lose');
      else title = t('result.draw');

      var reasons = {
        checkmate: 'result.byCheckmate', stalemate: 'result.byStalemate',
        repetition: 'result.byRepetition', insufficient: 'result.byInsufficient',
        fifty: 'result.byFifty', timeout: 'result.byTimeout', resign: 'result.byResign',
        goal: 'result.goalFailed'
      };
      sub = t(reasons[res.reason] || 'result.byCheckmate');

      var stars = '';
      if (res.stars) {
        stars = '<div class="stars-big">' + '★'.repeat(res.stars) + '<span>' + '★'.repeat(3 - res.stars) + '</span></div>';
      }
      var goalLine = '';
      if (cfg.mode === 'stage') {
        goalLine = '<p class="res-goal">' + App.esc(res.goalMet ? t('result.goalReached') : t('result.goalFailed')) +
          ' — ' + App.esc(Stages.goalText(cfg)) + '</p>';
      }

      var actions = [];
      if (cfg.mode === 'stage') {
        if (res.goalMet && cfg.stageId < Stages.TOTAL) {
          actions.push({
            label: t('result.nextStage'), kind: 'primary', onClick: function () {
              Play.startStage(cfg.stageId + 1);
            }
          });
        }
        actions.push({
          label: t('result.replay'), kind: '', onClick: function () { Play.startStage(cfg.stageId); }
        });
        actions.push({ label: t('result.backToStages'), kind: 'ghost', onClick: function () { App.go('#/stages'); } });
      } else if (res.recordId) {
        actions.push({
          label: t('an.open'), kind: 'primary', onClick: function () { App.go('#/analysis/' + res.recordId); }
        });
      }
      if (cfg.mode === 'online') {
        actions.push({
          label: t('result.rematch'), kind: 'primary', onClick: function () {
            Play.netSend('rematch', {});
            Play.startOnlineRematch();
          }
        });
        actions.push({ label: t('nav.home'), kind: 'ghost', onClick: function () { App.go('#/home'); } });
      } else {
        actions.push({ label: t('common.newGame'), kind: '', onClick: function () {
          Play.pending = JSON.parse(JSON.stringify(cfg));
          Play.pending.moves = null;
          App.render();
        } });
        actions.push({ label: t('nav.home'), kind: 'ghost', onClick: function () { App.go('#/home'); } });
      }

      var overlay = App.modal({
        title: title,
        html: '<p class="res-sub">' + App.esc(sub) + '</p>' + goalLine + stars,
        actions: actions
      });
      overlay.classList.add('result-' + res.outcome);
      if (res.recordId && window.Analysis) Analysis.auto(res.recordId);
    },

    /* ---------- training ---------- */
    renderTraining: function (section, index) {
      if (!Training.loaded()) {
        var host = document.getElementById('view');
        host.innerHTML = '<div class="loading-inline">' + App.esc(t('common.loading')) + '</div>';
        Training.load().then(function () { Play.renderTraining(section, index); })
          .catch(function () { host.innerHTML = '<div class="loading-inline">⚠</div>'; });
        return;
      }
      if (section) { Play.renderPuzzle(section, index || 0); return; }
      var wrap = App.h('<div class="page">' +
        '<div class="page-head"><h2 class="page-title">' + App.esc(t('train.title')) + '</h2>' +
        '<p class="page-sub">' + App.esc(t('train.subtitle')) + '</p></div>' +
        '<div class="train-grid" id="trainGrid"></div>' +
        '</div>');
      document.getElementById('view').appendChild(wrap);
      var grid = wrap.querySelector('#trainGrid');
      Training.sections.forEach(function (id) {
        var total = Training.count(id);
        var done = Training.solvedCount(id);
        var card = App.h('<button class="train-card">' +
          '<span class="tr-title">' + App.esc(t(Training.titleKey(id))) + '</span>' +
          '<span class="tr-sub">' + App.esc(t('train.solved', { n: done, t: total })) + '</span>' +
          '<span class="ch-bar"><i style="width:' + (total ? Math.round(done / total * 100) : 0) + '%"></i></span>' +
          '</button>');
        card.addEventListener('click', function () {
          Sound.click();
          var start = 0;
          for (var i = 0; i < total; i++) { if (!Training.isSolved(id, i)) { start = i; break; } }
          App.go('#/train/' + id + '/' + start);
        });
        grid.appendChild(card);
      });
    },

    renderPuzzle: function (section, index, opts) {
      opts = opts || {};
      var p = Training.get(section, index);
      if (!p) { App.go(opts.daily ? '#/home' : '#/train'); return; }
      var total = Training.count(section);
      if (index >= total) index = 0;

      var wrap = App.h('<div class="page game-page">' +
        '<div class="game-layout">' +
        '  <div class="game-main">' +
        '    <div class="pbar" id="barTop"><span class="pdot ' + (p.side === 'w' ? 'b' : 'w') + '"></span><span class="pname">' + App.esc(t('level.6')) + '</span></div>' +
        '    <div class="board-wrap"><div id="boardHost" class="board-host"></div></div>' +
        '    <div class="pbar me"><span class="pdot ' + p.side + '"></span><span class="pname">' + App.esc(t('game.you')) + '</span></div>' +
        '  </div>' +
        '  <aside class="game-side">' +
        '    <div class="side-head"><div class="sh-title">' + App.esc(opts.daily ? t('daily.title') : t(Training.titleKey(section))) + '</div>' +
        '      <div class="sh-sub">' + App.esc(opts.daily ? t('daily.subtitle') : t('train.solved', { n: Training.solvedCount(section), t: total })) + '</div></div>' +
        '    <div class="side-status" id="pStatus">' + App.esc(t('train.yourMove')) + '</div>' +
        '    <div class="side-actions">' +
        '      <button class="btn" id="btnHint">' + App.esc(t('train.hint')) + '</button>' +
        '      <button class="btn ghost" id="btnSol">' + App.esc(t('train.showSolution')) + '</button>' +
        '      <button class="btn primary" id="btnNext">' + App.esc(t('train.next')) + '</button>' +
        '    </div>' +
        '    <button class="btn link" id="btnBack">← ' + App.esc(t('train.backToList')) + '</button>' +
        '  </aside>' +
        '</div></div>');
      document.getElementById('view').appendChild(wrap);
      document.body.classList.add('game-mode');

      var chess = new Chess(p.fen);
      var step = 0;
      var solved = false;
      var board = new Board(wrap.querySelector('#boardHost'), {
        orientation: p.side === 'w' ? 'w' : 'b',
        canSelect: function (sq, color) { return !solved && color === p.side && chess.turn() === p.side; },
        onMove: function (from, to) { onMove(from, to); }
      });
      board.setPosition(chess);
      fitBoard(wrap);
      Play.watchFit(wrap);

      function uci(from, to, promo) { return from + to + (promo || ''); }

      function onMove(from, to) {
        var promoMoves = chess.moves({ square: from, verbose: true }).filter(function (m) { return m.to === to && m.promotion; });
        if (promoMoves.length) { Play.pickPromotion(p.side, function (pc) { if (pc) apply(from, to, pc); }); return; }
        apply(from, to, null);
      }

      function apply(from, to, promo) {
        var expected = p.line[step];
        var tryMove;
        try { tryMove = chess.move({ from: from, to: to, promotion: promo || 'q' }); } catch (e) { return; }
        if (uci(from, to, promo || '') !== expected && uci(from, to, 'q') !== expected) {
          chess.undo();
          board.setPosition(chess);
          board.flashIllegal();
          Sound.illegal();
          wrap.querySelector('#pStatus').textContent = t('train.wrong');
          return;
        }
        board.animateMove(tryMove);
        Sound.move();
        step++;
        if (step >= p.line.length || chess.isCheckmate()) {
          solved = true;
          Training.markSolved(section, index);
          if (opts.daily && window.App && App.dailyComplete) App.dailyComplete();
          Sound.win();
          wrap.querySelector('#pStatus').textContent = t('train.correct');
          board.setInteractive(false);
          board.setCheck(chess.inCheck() ? null : null);
          setTimeout(function () {
            App.modal({
              title: t('train.correct'),
              html: '<p class="res-sub">' + App.esc(t('train.solved', { n: Training.solvedCount(section), t: total })) + '</p>',
              actions: [
                { label: t('train.next'), kind: 'primary', onClick: function () { App.go('#/train/' + section + '/' + ((index + 1) % total)); } },
                { label: t('train.backToList'), kind: 'ghost', onClick: function () { App.go('#/train'); } }
              ]
            });
          }, 350);
          return;
        }
        // opponent replies
        var reply = p.line[step];
        setTimeout(function () {
          var mv;
          try {
            mv = chess.move({ from: reply.slice(0, 2), to: reply.slice(2, 4), promotion: reply[4] || 'q' });
          } catch (e) { return; }
          if (!mv) return;
          board.animateMove(mv);
          Sound.move();
          step++;
          if (step >= p.line.length) {
            solved = true;
            Training.markSolved(section, index);
            if (opts.daily && window.App && App.dailyComplete) App.dailyComplete();
            wrap.querySelector('#pStatus').textContent = t('train.correct');
          }
        }, 420);
      }

      wrap.querySelector('#btnHint').addEventListener('click', function () {
        if (solved) return;
        var need = p.line[step];
        board.highlightLast(need.slice(0, 2), need.slice(2, 4));
        App.toast(t('train.hint') + ': ' + need.slice(0, 2));
      });
      wrap.querySelector('#btnSol').addEventListener('click', function () {
        var sanLine = sanFromLine(p.fen, p.line);
        App.modal({ title: t('train.solution'), html: '<p class="sol-line">' + App.esc(sanLine) + '</p>', actions: [{ label: t('common.ok'), kind: 'primary' }] });
      });
      wrap.querySelector('#btnNext').addEventListener('click', function () {
        App.go('#/train/' + section + '/' + ((index + 1) % total));
      });
      wrap.querySelector('#btnBack').addEventListener('click', function () { App.go(opts.daily ? '#/home' : '#/train'); });
    },

    /* ---------- friend ---------- */
    renderFriend: function (code) {
      var savedMin = Store.get('friendClock');
      if (savedMin == null) savedMin = 10;
      var wrap = App.h('<div class="page">' +
        '<div class="page-head"><h2 class="page-title">' + App.esc(t('friend.title')) + '</h2>' +
        '<p class="page-sub">' + App.esc(t('friend.subtitle')) + '</p></div>' +
        '<p class="page-sub">' + App.esc(t('friend.timeTitle')) + '</p>' +
        timeChips('friendTime', savedMin) +
        '<p class="page-sub">' + App.esc(t('friend.timeNote')) + '</p>' +
        '<div class="friend-grid">' +
        '  <div class="fcard"><h3>' + App.esc(t('friend.local')) + '</h3><p>' + App.esc(t('friend.localDesc')) + '</p>' +
        '    <button class="btn primary" id="btnLocal">' + App.esc(t('friend.startLocal')) + '</button></div>' +
        '  <div class="fcard"><h3>' + App.esc(t('friend.create')) + '</h3>' +
        '    <p id="createHint">' + App.esc(t('friend.shareCode')) + '</p>' +
        '    <div class="code-box" id="codeBox">····</div>' +
        '    <button class="btn" id="btnCreate">' + App.esc(t('friend.create')) + '</button>' +
        '    <button class="btn ghost" id="btnCopy" hidden>' + App.esc(t('friend.copyLink')) + '</button>' +
        '    <div class="fwait" id="waitBox"></div></div>' +
        '  <div class="fcard"><h3>' + App.esc(t('friend.join')) + '</h3>' +
        '    <input class="code-input" id="joinCode" maxlength="6" placeholder="ABC123" autocomplete="off" value="' + App.esc(code || '') + '">' +
        '    <button class="btn" id="btnJoin">' + App.esc(t('friend.join')) + '</button>' +
        '    <div class="fwait" id="joinMsg">' + App.esc(t('friend.hostChooses')) + '</div></div>' +
        '</div>' +
        '<p class="net-note">' + App.esc(t('friend.needNet')) + '</p>' +
        '</div>');
      document.getElementById('view').appendChild(wrap);

      var getMin = bindTimeRow(wrap, 'friendTime', savedMin);
      function remember() {
        var min = getMin();
        Store.set('friendClock', min);
        return clockOf(min);
      }

      wrap.querySelector('#btnLocal').addEventListener('click', function () {
        Sound.click();
        Play.pending = { mode: 'local', level: 3, playerColor: 'w', clock: remember(), takebacks: 99 };
        App.go('#/game/local');
      });

      wrap.querySelector('#btnCreate').addEventListener('click', function () {
        Play.startOnline('host', wrap, null, remember());
      });
      wrap.querySelector('#btnJoin').addEventListener('click', function () {
        var c = (wrap.querySelector('#joinCode').value || '').trim().toUpperCase();
        if (c.length < 4) { App.toast(t('friend.enterCode')); return; }
        Play.startOnline('join', wrap, c, null);
      });
      if (code && code.length >= 4) {
        var invite = code.trim().toUpperCase();
        wrap.querySelector('#joinCode').value = invite;
        // the link is the invitation: open the match instead of waiting for a button
        setTimeout(function () {
          if (!document.body.contains(wrap)) return;
          if (Play.online && Play.online.conn) return;
          Play.startOnline('join', wrap, invite, null);
        }, 400);
      }
    },

    startOnline: function (role, wrap, code, clock) {
      var wait = wrap.querySelector(role === 'host' ? '#waitBox' : '#joinMsg');
      wait.textContent = t('common.loading');
      Play.online = { role: role, peer: null, conn: null, clock: clock || { base: 600, inc: 0 }, dead: false, myColor: role === 'host' ? 'w' : 'b', oppName: '' };
      loadPeerJS().then(function () {
        var peerId = role === 'host' ? 'shab7maser-' + randomCode() : null;
        var peer = peerId ? new window.Peer(peerId) : new window.Peer();
        Play.online.peer = peer;

        peer.on('error', function (err) {
          var type = (err && err.type) || 'error';
          if (type === 'unavailable-id' && role === 'host') {
            // the code was taken: try another one
            try { peer.destroy(); } catch (e) {}
            Play.startOnline('host', wrap, null, clock);
            return;
          }
          wait.textContent = t('friend.fail') + ' (' + type + ')';
        });

        peer.on('open', function () {
          if (role === 'host') {
            var shown = peer.id.replace(/^shab7maser-/, '');
            wrap.querySelector('#codeBox').textContent = shown;
            var copy = wrap.querySelector('#btnCopy');
            if (copy) {
              copy.hidden = false;
              copy.addEventListener('click', function () {
                var link = location.origin + location.pathname + '#/friend/' + shown;
                copyText(link, t('friend.linkCopied'));
              });
            }
            wait.textContent = t('friend.waiting');
          } else {
            var conn = peer.connect('shab7maser-' + code, { reliable: true });
            Play.bindConn(conn, 'join', wait);
          }
        });

        if (role === 'host') {
          peer.on('connection', function (conn) { Play.bindConn(conn, 'host', wait); });
        }
      }).catch(function () {
        wait.textContent = t('friend.fail');
      });
    },

    bindConn: function (conn, role, wait) {
      Play.online.conn = conn;
      var greeted = false;

      conn.on('open', function () {
        if (role === 'host') {
          // the host owns the clock and always sits on white in the first game
          conn.send({ type: 'hello', clock: Play.online.clock, color: 'w', name: myName() });
          if (wait) wait.textContent = t('friend.connected');
          Play.startOnlineGame(Play.online.clock, 'w');
        } else if (wait) {
          wait.textContent = t('friend.connected');
        }
      });

      conn.on('data', function (data) {
        if (!data || !data.type) return;
        if (window.FriendChat && FriendChat.onData(data)) return;
        var g = Play.game;
        if (data.type === 'hello' && role === 'join' && !greeted) {
          greeted = true;
          Play.online.clock = data.clock || { base: 600, inc: 0 };
          Play.online.oppName = (data.name || '').trim();
          conn.send({ type: 'ready', name: myName() });
          Play.startOnlineGame(Play.online.clock, data.color === 'w' ? 'b' : 'w');
          return;
        }
        if (data.type === 'ready' && role === 'host') {
          Play.online.oppName = (data.name || '').trim();
          if (Play.game && Play.game.mode === 'online') Play.game.onUpdate(Play.game);
          return;
        }
        if (data.type === 'move' && g && g.mode === 'online') {
          g.remoteMove(data.from, data.to, data.promotion, data.clocks);
          return;
        }
        if (data.type === 'end' && g && g.mode === 'online') {
          g.remoteEnd(data.reason, data.outcome);
          return;
        }
        if (data.type === 'rematch') {
          App.toast(t('friend.rematchAsked'));
          Play.startOnlineRematch();
        }
      });

      conn.on('close', function () {
        if (!Play.online) return;
        Play.online.dead = true;
        if (Play.game && Play.game.mode === 'online') {
          Play.game.onUpdate(Play.game);
          App.toast(t('friend.disconnected'));
        } else if (wait) {
          wait.textContent = t('friend.disconnected');
        }
      });

      conn.on('error', function () {
        if (wait) wait.textContent = t('friend.fail');
      });
    },

    startOnlineGame: function (clock, color) {
      Play.online.myColor = color;
      Play.pending = {
        mode: 'online', level: 3, playerColor: color,
        clock: clock || null, takebacks: 0
      };
      App.toast(t('friend.starting'));
      App.go('#/game/online');
    },

    startOnlineRematch: function () {
      if (!Play.online) return;
      var next = Play.online.myColor === 'w' ? 'b' : 'w';
      Play.startOnlineGame(Play.online.clock, next);
    },

    netSend: function (type, data) {
      if (!Play.online || !Play.online.conn || Play.online.dead) return;
      try { Play.online.conn.send(Object.assign({ type: type }, data || {})); } catch (e) {}
    }
  };

  function copyText(text, okMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { App.toast(okMsg); }, function () { App.toast(text); });
    } else {
      App.toast(text);
    }
  }

  function randomCode() {
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = '';
    for (var i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  function loadPeerJS() {
    if (window.Peer) return Promise.resolve();
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
      s.onload = function () { window.Peer ? resolve() : reject(new Error('peer missing')); };
      s.onerror = function () { reject(new Error('peer load failed')); };
      document.head.appendChild(s);
    });
  }

  function sanFromLine(fen, line) {
    var c = new Chess(fen), out = [];
    for (var i = 0; i < line.length; i++) {
      var u = line[i];
      try {
        var m = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
        if (m) out.push(m.san);
      } catch (e) { break; }
    }
    return out.join(' ');
  }

  Play.fit = fitBoard;
  window.Play = Play;
})();
