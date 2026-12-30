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

  /* the increment chosen in the settings: seconds added after every move in
     bot and stage games; friend games pick their own on the friend page */
  function incPref() {
    var n = +(window.Store ? Store.get('inc') : 0);
    if (!isFinite(n) || n < 0 || n > 60) n = 0;
    return n;
  }

  function clockOf(min, inc) {
    if (!min) return null;
    var add = Math.max(0, Math.min(60, Math.round(+inc || 0)));
    return { base: min * 60, inc: add };
  }

  /* one row of increment chips: no increment, or +2 / +3 / +5 a move */
  function incChips(id, chosen) {
    return '<div class="chip-row" id="' + id + '">' + [0, 2, 3, 5].map(function (n) {
      return '<button class="chip' + (n === chosen ? ' on' : '') + '" data-inc="' + n + '">' +
        App.esc(n ? '+' + n : t('friend.noInc')) + '</button>';
    }).join('') + '</div>';
  }

  function bindIncRow(wrap, id, start) {
    var chosen = start || 0;
    wrap.querySelectorAll('#' + id + ' .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        Sound.click();
        chosen = +b.dataset.inc;
        wrap.querySelectorAll('#' + id + ' .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
    return function () { return chosen; };
  }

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
      return clockOf(+mode, incPref());
    },

    resumeSaved: function () {
      Play.pending = { resume: true };
      App.go('#/game/resume');
    },

    /* ---------- game view ---------- */
    renderGame: function (kind) {
      var cfg = Play.pending || {};
      /* a reload lands straight on #/game/online with nothing in memory:
         pick the saved friend match back up instead of bouncing home */
      if (!cfg.mode && kind === 'online') {
        var savedOnline = NET.openSession();
        if (savedOnline) {
          cfg = {
            mode: 'online', level: 3, playerColor: savedOnline.myColor || 'w',
            clock: validClock(savedOnline.clock), takebacks: 0,
            moves: savedOnline.moves, clocks: savedOnline.clocks || null, onlineRestore: true
          };
          Play.pending = cfg;
          if (!Play.online) NET.begin({ role: savedOnline.role, code: savedOnline.code, clock: savedOnline.clock, wrap: null, session: savedOnline });
        }
      }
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
        (cfg.mode === 'online' ? '      <button class="btn" id="btnGift">🎁 ' + App.esc(t('points.gift')) + '</button>' : '') +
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
      var giftBtn = wrap.querySelector('#btnGift');
      if (giftBtn) giftBtn.addEventListener('click', function () {
        App.modal({
          title: t('points.gift'),
          html: '<p>' + App.esc(t('points.giftAmount')) + '</p>' +
            '<input class="code-input" id="giftN" type="number" min="1" step="5" value="25" inputmode="numeric">',
          actions: [
            { label: t('common.cancel'), kind: 'ghost' },
            { label: t('common.ok'), kind: 'primary', onClick: function () {
              var el = document.getElementById('giftN');
              var n = Math.round(parseInt((el && el.value) || '0', 10));
              if (!n || n < 1) return;
              if (window.Points && n > Points.get()) { App.toast(t('points.notEnough')); return; }
              if (window.Points) Points.add(-n);
              Play.netSend('gift', { n: n });
              App.toast(t('points.giftSent', { n: n }));
            } }
          ]
        });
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
        if (cfg.mode === 'online' && Play.online && !Play.game.over) {
          App.modal({
            title: t('friend.liveEnd'),
            html: '<p>' + App.esc(t('friend.leaveQ')) + '</p>',
            actions: [
              { label: t('common.cancel'), kind: 'ghost' },
              { label: t('friend.back'), kind: 'danger', onClick: function () {
                Play.leaveOnline();
                App.go('#/home');
              } }
            ]
          });
          return;
        }
        Play.game.save();
        App.go('#/home');
      });

      Play.refresh(g, wrap, oppName, cfg);
      fitBoard(wrap);
      Play.watchFit(wrap);
      /* a restored friend match starts frozen until the friend answers */
      if (cfg.mode === 'online' && (!Play.online || !Play.online.conn || Play.online.dead)) {
        NET.pauseClock();
        NET.bar('warn', t('friend.reconnecting'), []);
      }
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
      if (cfg.mode === 'online') {
        if (Play.online && Play.online.dead) {
          stTxt = navigator.onLine === false ? t('friend.netYou') : t('friend.oppLeft');
        } else if (!g.over && g.chess.turn() !== g.playerColor) {
          stTxt = t('friend.oppThinking');
        }
      }
      if (g.chess.inCheck() && !g.over) stTxt = t('game.check') + ' · ' + stTxt;
      status.textContent = stTxt;
      status.classList.toggle('waiting', !!(cfg.mode === 'online' && Play.online && !Play.online.dead && !g.over && g.chess.turn() !== g.playerColor));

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
      if (cfg.mode === 'online') NET.saveSession();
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

      // points: friend matches move the rating, bot and stage games add their small amount
      var pointsLine = '';
      if (window.Points && !res.onboardFirst) {
        var delta = res.pointsDelta;
        if (cfg.mode === 'online' && Play.online && Play.online.oppPoints != null && !res._ptsDone) {
          res._ptsDone = true;
          var sc = Points.scoreOf(res.outcome);
          delta = Points.elo(Points.get(), Play.online.oppPoints, sc);
          if (delta) { Points.add(delta); res.pointsDelta = delta; }
        }
        if (delta) {
          pointsLine = '<p class="res-points ' + (delta > 0 ? 'up' : 'down') + '">' +
            Points.label(delta) + ' · ' + App.esc(t('points.title')) + ' ' + Points.get() + '</p>';
        }
      }

      if (cfg.mode === 'online') NET.clearSession();
      var overlay = App.modal({
        title: title,
        html: '<p class="res-sub">' + App.esc(sub) + '</p>' + goalLine + stars + pointsLine,
        actions: actions
      });
      overlay.classList.add('result-' + res.outcome);
      // a tournament match gets the "كمّل البطولة" button from progress.js
      if (window.Progress && Progress.onResult) Progress.onResult(res, cfg, overlay);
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
      var viewEl = document.getElementById('view');
      viewEl.innerHTML = '';
      viewEl.appendChild(wrap);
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
      // drills: puzzle rush, vision, guess the move (js/trainers.js)
      if (window.Trainers) {
        Trainers.routes.forEach(function (mode) {
          var drill = App.h('<button class="train-card">' +
            '<span class="tr-title">' + App.esc(Trainers.label(mode)) + '</span>' +
            '<span class="tr-sub">' + App.esc(Trainers.sub(mode)) + '</span>' +
            '</button>');
          drill.addEventListener('click', function () { Sound.click(); App.go('#/' + mode); });
          grid.appendChild(drill);
        });
      }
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
      var savedInc = Store.get('friendInc');
      if (savedInc == null) savedInc = 0;
      var wrap = App.h('<div class="page">' +
        '<div class="page-head"><h2 class="page-title">' + App.esc(t('friend.title')) + '</h2>' +
        '<p class="page-sub">' + App.esc(t('friend.subtitle')) + '</p></div>' +
        '<p class="page-sub">' + App.esc(t('friend.timeTitle')) + '</p>' +
        timeChips('friendTime', savedMin) +
        '<p class="page-sub">' + App.esc(t('friend.incTitle')) + '</p>' +
        incChips('friendInc', savedInc) +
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
        '    <input class="code-input" id="joinCode" maxlength="6" placeholder="ABC123" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + App.esc(code || '') + '">' +
        '    <button class="btn" id="btnJoin">' + App.esc(t('friend.join')) + '</button>' +
        '    <div class="fwait" id="joinMsg">' + App.esc(t('friend.hostChooses')) + '</div></div>' +
        '</div>' +
        '<div id="liveSlot"></div>' +
        '<p class="net-note">' + App.esc(t('friend.needNet')) + '</p>' +
        '</div>');
      document.getElementById('view').appendChild(wrap);

      var getMin = bindTimeRow(wrap, 'friendTime', savedMin);
      var getInc = bindIncRow(wrap, 'friendInc', savedInc);
      function remember() {
        var min = getMin();
        var inc = min ? getInc() : 0;
        Store.set('friendClock', min);
        Store.set('friendInc', inc);
        return clockOf(min, inc);
      }

      /* the code box takes the six characters and nothing else */
      var joinEl = wrap.querySelector('#joinCode');
      joinEl.addEventListener('input', function () {
        var v = String(joinEl.value || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
        if (v !== joinEl.value) joinEl.value = v;
      });
      joinEl.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); wrap.querySelector('#btnJoin').click(); }
      });

      wrap.querySelector('#btnLocal').addEventListener('click', function () {
        Sound.click();
        Play.pending = { mode: 'local', level: 3, playerColor: 'w', clock: remember(), takebacks: 99 };
        App.go('#/game/local');
      });

      wrap.querySelector('#btnCreate').addEventListener('click', function () {
        Sound.click();
        Play.startOnline('host', wrap, null, remember());
      });
      wrap.querySelector('#btnJoin').addEventListener('click', function () {
        Sound.click();
        var c = String(joinEl.value || '').trim().toUpperCase();
        if (c.length !== 6) { App.toast(t('friend.codeLen')); joinEl.focus(); return; }
        Play.startOnline('join', wrap, c, null);
      });

      /* a match that is still open (a refresh, or a friend who is waiting) */
      var live = NET.openSession();
      if (live) {
        var card = App.h('<div class="fcard live-card">' +
          '<h3>' + App.esc(t('friend.liveTitle')) + '</h3>' +
          '<p>' + App.esc(t('friend.liveSub', { n: (live.oppName || t('friend.opponent')), m: Math.ceil((live.moves || []).length / 2) })) + '</p>' +
          '<button class="btn primary" id="btnLiveBack">' + App.esc(t('friend.liveBack')) + '</button>' +
          '<button class="btn ghost" id="btnLiveEnd">' + App.esc(t('friend.liveEnd')) + '</button>' +
          '</div>');
        wrap.querySelector('#liveSlot').appendChild(card);
        card.querySelector('#btnLiveBack').addEventListener('click', function () {
          Sound.click();
          Play.restoreOnline();
        });
        card.querySelector('#btnLiveEnd').addEventListener('click', function () {
          Sound.click();
          Play.leaveOnline();
          App.render();
        });
      }

      if (code && String(code).length >= 4) {
        var invite = String(code).trim().toUpperCase();
        joinEl.value = invite;
        // the link is the invitation: open the match instead of waiting for a button
        setTimeout(function () {
          if (!document.body.contains(wrap)) return;
          if (Play.online && Play.online.conn) return;
          Play.startOnline('join', wrap, invite, null);
        }, 400);
      }
    },

    /* ---------- starting a friend match ---------- */
    startOnline: function (role, wrap, code, clock) {
      if (navigator.onLine === false) {
        var w0 = wrap && wrap.querySelector(role === 'host' ? '#waitBox' : '#joinMsg');
        if (w0) w0.textContent = t('friend.needNet');
        return;
      }
      var clean = String(code || '').trim().toUpperCase();
      if (role === 'join' && clean.length !== 6) {
        var w1 = wrap && wrap.querySelector('#joinMsg');
        if (w1) w1.textContent = t('friend.codeLen');
        return;
      }
      NET.begin({
        role: role,
        code: role === 'host' ? randomCode() : clean,
        clock: validClock(clock) || { base: 600, inc: 0 },
        wrap: wrap || null
      });
    },

    /* pick a match back up after a refresh */
    restoreOnline: function () {
      var s = NET.loadSession();
      if (!s || s.over || !s.moves || !s.moves.length) { NET.clearSession(); return false; }
      NET.begin({ role: s.role, code: s.code, clock: s.clock, wrap: null, session: s });
      Play.pending = {
        mode: 'online', level: 3, playerColor: s.myColor || 'w',
        clock: validClock(s.clock), takebacks: 0,
        moves: s.moves, clocks: s.clocks || null, onlineRestore: true
      };
      App.go('#/game/online');
      NET.pauseClock();
      NET.bar('warn', t('friend.reconnecting'), []);
      return true;
    },

    leaveOnline: function () { NET.teardown(); },

    startOnlineGame: function (clock, color) {
      Play.online.myColor = color;
      Play.pending = {
        mode: 'online', level: 3, playerColor: color,
        clock: validClock(clock), takebacks: 0
      };
      App.toast(t('friend.starting'));
      App.go('#/game/online');
    },

    startOnlineRematch: function () {
      if (!Play.online) return;
      Play.online.round = (Play.online.round || 0) + 1;
      Play.online.gid = Play.online.code + '#' + Play.online.round;
      NET.clearSession();
      var next = Play.online.myColor === 'w' ? 'b' : 'w';
      Play.startOnlineGame(Play.online.clock, next);
    },

    netSend: function (type, data) {
      return NET.sendRaw(type, data);
    }
  };

  /* =====================================================================
     Friend matches over the network.

     Everything both sides need lives in one session object, written to
     localStorage after every move, so a refresh (or a dead tab) can pick
     the match up again at the same position and the same clock.

     Wire protocol v2 adds "state" (a full snapshot for reconnects) and
     "ping"; hello / ready / move / end / gift / rematch are unchanged, so
     a friend running an older copy of the site can still play.
     ===================================================================== */
  var NET = {
    KEY: 'shab7maser_online_v2',
    PREFIX: 'shab7maser-',
    PROTO: 2,
    PING_MS: 4000,
    DEAD_MS: 13000,
    MAX_TRIES: 6,
    DIAL_MS: 3500,
    tries: 0,
    gone: 0,
    session: null,
    wrap: null,
    retryTimer: null,
    dialTimer: null,
    pingTimer: null,
    lastSeen: 0,
    givenUp: false,
    firstTimer: null
  };

  function validClock(c) {
    if (!c || typeof c !== 'object') return null;
    var base = Math.round(+c.base || 0);
    var inc = Math.round(+c.inc || 0);
    if (!(base > 0) || base > 60 * 180) return null;
    if (!(inc >= 0) || inc > 180) inc = 0;
    return { base: base, inc: inc };
  }

  function onGameRoute() { return /^#\/game\//.test(location.hash || ''); }

  /* the page the player is looking at: the wait box lives on the friend page */
  function waitEl() {
    var w = NET.wrap;
    if (w && document.body.contains(w)) {
      var role = (Play.online && Play.online.role) || 'host';
      return w.querySelector(role === 'host' ? '#waitBox' : '#joinMsg');
    }
    return null;
  }

  function setWait(text) {
    var el = waitEl();
    if (el) el.textContent = text;
  }

  /* a message plus one button to try again */
  function failWait(msg, retry) {
    var el = waitEl();
    if (!el) return;
    el.innerHTML = '';
    var s = document.createElement('span');
    s.textContent = msg;
    el.appendChild(s);
    if (retry) {
      el.appendChild(document.createElement('br'));
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ghost';
      b.style.marginTop = '8px';
      b.textContent = t('friend.retry');
      b.addEventListener('click', function () { Sound.click(); retry(); });
      el.appendChild(b);
    }
  }

  NET.errorText = function (type) {
    if (type === 'peer-unavailable') return t('friend.badCode');
    if (type === 'unavailable-id') return t('friend.idTaken');
    if (type === 'network' || type === 'socket-error' || type === 'socket-closed' ||
      type === 'server-error' || type === 'ssl-unavailable') return t('friend.needNet');
    if (type === 'browser-incompatible') return t('friend.noWebrtc');
    return t('friend.fail') + (type ? ' (' + type + ')' : '');
  };

  NET.begin = function (o) {
    NET.teardown(true);
    NET.wrap = o.wrap || null;
    NET.tries = 0;
    NET.gone = 0;
    NET.givenUp = false;
    NET.lastSeen = Date.now();
    var s = o.session || null;
    Play.online = {
      v: NET.PROTO, role: o.role, code: o.code,
      peer: null, conn: null,
      clock: validClock(o.clock) || { base: 600, inc: 0 },
      dead: false,
      myColor: (s && s.myColor) || (o.role === 'host' ? 'w' : 'b'),
      oppName: (s && s.oppName) || '', oppPoints: (s && s.oppPoints != null ? s.oppPoints : null),
      gid: (s && s.gid) || (o.code + '#0'),
      round: (s && s.round) || 0,
      started: !!(s && s.moves && s.moves.length),
      peerV: 1,
      resume: !!s
    };
    if (s) NET.session = s;
    setWait(t('common.loading'));
    NET.openPeer();
  };

  NET.openPeer = function () {
    var o = Play.online;
    if (!o) return;
    loadPeerJS().then(function () {
      if (Play.online !== o) return;
      var peer;
      try {
        peer = o.role === 'host' ? new window.Peer(NET.PREFIX + o.code) : new window.Peer();
      } catch (e) { NET.giveUp(NET.errorText('browser-incompatible')); return; }
      o.peer = peer;

      peer.on('open', function () {
        if (Play.online !== o) { try { peer.destroy(); } catch (e) {} return; }
        NET.onServer(o);
      });

      peer.on('error', function (err) {
        if (Play.online !== o) return;
        NET.onPeerError(err, o);
      });

      /* the signalling server dropped us: get back on it, the match does not end */
      peer.on('disconnected', function () {
        if (Play.online !== o) return;
        try { peer.reconnect(); } catch (e) {}
      });

      if (o.role === 'host') {
        peer.on('connection', function (conn) { NET.attach(conn); });
      }
    }).catch(function () {
      NET.giveUp(t('friend.fail'));
    });
  };

  NET.onServer = function (o) {
    if (o.role === 'host') {
      var box = NET.wrap && NET.wrap.querySelector('#codeBox');
      if (box) box.textContent = o.code;
      var copy = NET.wrap && NET.wrap.querySelector('#btnCopy');
      if (copy && copy.hidden) {
        copy.hidden = false;
        copy.addEventListener('click', function () {
          var link = location.origin + location.pathname + '#/friend/' + o.code;
          copyText(link, t('friend.linkCopied'));
        });
      }
      setWait(t('friend.waiting'));
      if (o.started) { NET.retryLater(600); return; }   // waiting for the friend to come back
      return;
    }
    /* the friend: dial the code */
    NET.dial();
    if (!o.started && !NET.firstTimer) {
      NET.firstTimer = setTimeout(function () {
        NET.firstTimer = null;
        if (!Play.online || Play.online !== o || (o.conn && o.conn.open)) return;
        NET.giveUp(t('friend.timeout'), true);
      }, 20000);
    }
  };

  NET.dial = function () {
    var o = Play.online;
    if (!o || o.role !== 'join') return;
    if (!o.peer || o.peer.destroyed) { NET.openPeer(); return; }
    if (o.conn && o.conn.open && !o.dead) return;
    var conn;
    try { conn = o.peer.connect(NET.PREFIX + o.code, { reliable: true }); } catch (e) { NET.retryLater(); return; }
    NET.attach(conn);
    /* a dial that never answers (the friend's tab is gone but the code is
       still registered) must not hang the retry loop */
    if (NET.dialTimer) clearTimeout(NET.dialTimer);
    NET.dialTimer = setTimeout(function () {
      NET.dialTimer = null;
      var cur = Play.online;
      if (!cur || cur.conn !== conn || (conn.open && !cur.dead)) return;
      try { conn.close(); } catch (e) {}
      NET.onClose(conn);
    }, NET.DIAL_MS);
  };

  NET.attach = function (conn) {
    var o = Play.online;
    if (!o) { try { conn.close(); } catch (e) {} return; }
    /* a double dial leaves two lines open: keep the one we already have */
    if (o.conn && o.conn !== conn && o.conn.open && !o.dead) { try { conn.close(); } catch (e) {} return; }
    o.conn = conn;
    o.dead = false;
    conn.on('open', function () { NET.onOpen(conn); });
    conn.on('data', function (data) { NET.onData(data, conn); });
    conn.on('close', function () { NET.onClose(conn); });
    conn.on('error', function (err) { NET.onConnError(err, conn); });
  };

  NET.onOpen = function (conn) {
    var o = Play.online;
    if (!o || o.conn !== conn) return;
    NET.tries = 0;
    NET.gone = 0;
    NET.givenUp = false;
    NET.lastSeen = Date.now();
    if (NET.firstTimer) { clearTimeout(NET.firstTimer); NET.firstTimer = null; }
    NET.hideBar();
    NET.startPing();
    setWait(t('friend.connected'));

    if (o.role === 'host') {
      NET.sendRaw('hello', {
        v: NET.PROTO, clock: o.clock, color: 'w', name: myName(),
        points: window.Points ? Points.get() : null,
        gid: o.gid, round: o.round
      });
      if (!o.started) {
        o.started = true;
        NET.saveSession();
        Play.startOnlineGame(o.clock, 'w');
      } else {
        NET.sendState();
        NET.resumeClock();
      }
    } else {
      NET.sendRaw('ready', { v: NET.PROTO, name: myName(), points: window.Points ? Points.get() : null });
      if (o.started) { NET.sendState(); NET.resumeClock(); }
    }
  };

  NET.onData = function (data, conn) {
    var o = Play.online;
    if (!o || o.conn !== conn || !data || !data.type) return;
    NET.lastSeen = Date.now();
    if (+data.v >= 2) o.peerV = +data.v;

    /* chat, gifts and pauses live in js/chat.js: a bad message there must
       never take the game down with it */
    try {
      if (window.FriendChat && FriendChat.onData(data)) return;
    } catch (e) { /* ignore */ }

    var g = Play.game;
    switch (data.type) {
      case 'hello':
        if (o.role !== 'join') return;
        o.clock = validClock(data.clock) || o.clock;
        o.oppName = String(data.name || '').trim();
        if (typeof data.points === 'number') o.oppPoints = data.points;
        if (data.gid) o.gid = String(data.gid);
        if (typeof data.round === 'number') o.round = data.round;
        NET.sendRaw('ready', { v: NET.PROTO, name: myName(), points: window.Points ? Points.get() : null });
        if (!o.started) {
          o.started = true;
          NET.saveSession();
          Play.startOnlineGame(o.clock, data.color === 'w' ? 'b' : 'w');
        } else {
          NET.sendState();
          NET.resumeClock();
          if (g && g.mode === 'online') { g.onUpdate(g); }
        }
        return;

      case 'ready':
        if (o.role !== 'host') return;
        o.oppName = String(data.name || '').trim();
        if (typeof data.points === 'number') o.oppPoints = data.points;
        if (g && g.mode === 'online') g.onUpdate(g);
        return;

      case 'state':
        NET.applyState(data);
        return;

      case 'ping':
        NET.sendRaw('pong', {});
        return;

      case 'pong':
        return;

      case 'move':
        if (g && g.mode === 'online') {
          g.remoteMove(data.from, data.to, data.promotion, data.clocks);
          NET.saveSession();
        }
        return;

      case 'end':
        if (g && g.mode === 'online') g.remoteEnd(data.reason, data.outcome);
        return;

      case 'gift':
        var n = Math.round(+data.n || 0);
        if (!(n >= 1)) return;
        n = Math.min(n, 1000);
        if (window.Points) { Points.add(n); App.toast(t('points.giftGot', { n: n })); }
        return;

      case 'rematch':
        /* an older copy asks for a fresh game: treat it as a request */
        App.toast(t('friend.rematchAsked'));
        if (window.FriendChat && FriendChat.askRematch) return;
        Play.startOnlineRematch();
        return;

      default:
        return;
    }
  };

  NET.snapshot = function () {
    var o = Play.online;
    if (!o) return null;
    var g = Play.game;
    if (!g || g.mode !== 'online' || !g.chess) {
      var s = NET.session || {};
      return {
        gid: o.gid, round: o.round, moves: s.moves || [], clocks: s.clocks || null,
        over: !!s.over, result: s.result || null, color: o.myColor, clock: o.clock
      };
    }
    return {
      gid: o.gid, round: o.round,
      moves: g.chess.history({ verbose: true }).map(function (m) { return [m.from, m.to, m.promotion || '']; }),
      clocks: g.clocks ? { w: Math.round(g.clocks.w), b: Math.round(g.clocks.b) } : null,
      over: !!g.over,
      result: g.result ? { outcome: g.result.outcome, reason: g.result.reason } : null,
      color: g.playerColor, clock: g.clockCfg || o.clock
    };
  };

  NET.sendState = function () {
    var s = NET.snapshot();
    if (s) NET.sendRaw('state', s);
  };

  /* the friend's snapshot wins only when it is ahead of us */
  NET.applyState = function (s) {
    var o = Play.online;
    if (!o || !s) return;
    if (s.gid && o.gid && s.gid !== o.gid && (o.peerV || 1) >= 2) return;
    var remote = Array.isArray(s.moves) ? s.moves : [];
    var g = Play.game;

    if (!g || g.mode !== 'online') {
      if (!remote.length) return;
      NET.remember(remote, s.clocks, s);
      if (onGameRoute()) NET.restoreFrom(s);
      return;
    }

    var mine = g.chess.history({ verbose: true });
    if (remote.length > mine.length) {
      NET.replay(remote.slice(mine.length));
      g.board.setPosition(g.chess);
      var h = g.chess.history({ verbose: true });
      if (h.length) g.board.highlightLast(h[h.length - 1].from, h[h.length - 1].to);
      g.board.setCheck(g.chess.inCheck() ? g.findKing(g.chess.turn()) : null);
    } else if (remote.length < mine.length) {
      NET.sendState();
    }
    if (s.clocks && remote.length >= mine.length) g.setClocks(s.clocks);

    if (s.over && !g.over && s.result) {
      g.finish({ outcome: s.result.outcome, reason: s.result.reason });
      return;
    }
    if (!g.over) {
      g.board.setInteractive(g.chess.turn() === g.playerColor);
      g.onUpdate(g);
    }
    NET.resumeClock();
    NET.hideBar();
    NET.saveSession();
  };

  NET.replay = function (list) {
    var g = Play.game;
    if (!g) return;
    for (var i = 0; i < list.length; i++) {
      var m = list[i];
      if (!m || !m.length) continue;
      try { g.chess.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) {}
    }
  };

  NET.remember = function (moves, clocks, s) {
    var o = Play.online;
    var prev = NET.session || {};
    NET.session = {
      v: 2, role: o ? o.role : prev.role, code: o ? o.code : prev.code,
      gid: (s && s.gid) || (o && o.gid) || prev.gid,
      round: (s && typeof s.round === 'number') ? s.round : (prev.round || 0),
      myColor: (o && o.myColor) || prev.myColor || 'w',
      oppName: (o && o.oppName) || prev.oppName || '',
      clock: validClock(s && s.clock) || (o && o.clock) || prev.clock,
      moves: moves || prev.moves || [],
      clocks: clocks || prev.clocks || null,
      over: !!(s && s.over), ts: Date.now()
    };
    if (s && s.result) NET.session.result = s.result;
    try { localStorage.setItem(NET.KEY, JSON.stringify(NET.session)); } catch (e) {}
  };

  /* rebuild the board from a snapshot (a refresh, or a friend who is ahead) */
  NET.restoreFrom = function (s) {
    var o = Play.online;
    if (!o || !s || !s.moves || !s.moves.length) return;
    Play.pending = {
      mode: 'online', level: 3,
      playerColor: s.color === 'w' || s.color === 'b' ? s.color : o.myColor,
      clock: validClock(s.clock) || o.clock, takebacks: 0,
      moves: s.moves, clocks: s.clocks || null, onlineRestore: true
    };
    o.myColor = Play.pending.playerColor;
    App.go('#/game/online');
  };

  NET.onClose = function (conn) {
    var o = Play.online;
    if (!o || o.conn !== conn) return;
    o.dead = true;
    o.conn = null;
    NET.stopPing();
    if (NET.firstTimer) { clearTimeout(NET.firstTimer); NET.firstTimer = null; }
    if (!o.started) {
      setWait(t('friend.disconnected'));
      NET.giveUp(t('friend.disconnected'), true);
      return;
    }
    NET.pauseClock();
    NET.bar('warn', t('friend.reconnecting'), []);
    NET.retryLater();
  };

  NET.onConnError = function (err, conn) {
    var o = Play.online;
    if (!o || o.conn !== conn) return;
    var type = (err && err.type) || '';
    if (type === 'peer-unavailable' && !o.started) { NET.giveUp(NET.errorText(type), true); return; }
    NET.onClose(conn);
  };

  NET.onPeerError = function (err, o) {
    var type = (err && err.type) || 'error';
    if (type === 'unavailable-id' && o.role === 'host') {
      /* the code is taken: a fresh code costs the friend nothing yet */
      try { o.peer.destroy(); } catch (e) {}
      if (o.started) { NET.retryLater(1500); return; }
      o.code = randomCode();
      o.gid = o.code + '#' + (o.round || 0);
      NET.openPeer();
      return;
    }
    if (type === 'peer-unavailable' && o.role === 'join') {
      if (!o.started) { NET.giveUp(NET.errorText(type), true); return; }
      /* the code is not registered any more: the friend closed the tab */
      NET.gone++;
      if (NET.gone >= 3) { NET.giveUp(t('friend.oppLeft'), true); return; }
      NET.retryLater();
      return;
    }
    if (type === 'network' || type === 'socket-error' || type === 'socket-closed' || type === 'server-error') {
      /* the signalling server is having a moment: keep the match, try again */
      if (o.started) { NET.retryLater(1500); return; }
      NET.giveUp(NET.errorText(type), true);
      return;
    }
    if (o.started) { NET.retryLater(1500); return; }
    NET.giveUp(NET.errorText(type), true);
  };

  /* ---------- coming back ---------- */
  NET.retryLater = function (delay) {
    var o = Play.online;
    if (!o || NET.givenUp) return;
    if (NET.retryTimer) return;
    NET.tries++;
    if (NET.tries > NET.MAX_TRIES) {
      NET.giveUp(o.started ? (navigator.onLine === false ? t('friend.netYou') : t('friend.oppLeft')) : t('friend.giveUp'), true);
      return;
    }
    var wait = delay || Math.min(2500, 800 + NET.tries * 500);
    if (o.started) NET.bar('warn', t('friend.reconnecting') + ' (' + NET.tries + ')', []);
    NET.retryTimer = setTimeout(function () {
      NET.retryTimer = null;
      var cur = Play.online;
      if (!cur || NET.givenUp) return;
      if (cur.conn && cur.conn.open && !cur.dead) return;
      if (cur.role === 'join') NET.dial();
      else if (!cur.peer || cur.peer.destroyed) NET.openPeer();
      else if (cur.peer.disconnected) { try { cur.peer.reconnect(); } catch (e) {} }
    }, wait);
  };

  NET.giveUp = function (msg, retry) {
    var o = Play.online;
    NET.givenUp = true;
    NET.stopPing();
    if (NET.retryTimer) { clearTimeout(NET.retryTimer); NET.retryTimer = null; }
    if (o && o.started) {
      NET.pauseClock();
      NET.bar('bad', msg, [
        { label: t('friend.retry'), kind: 'primary', onClick: function () { NET.retryNow(); } },
        { label: t('friend.back'), kind: 'ghost', onClick: function () { Play.leaveOnline(); App.go('#/home'); } }
      ]);
      return;
    }
    failWait(msg, retry ? function () {
      if (!o) return;
      var role = o.role, code = o.role === 'join' ? o.code : null, clock = o.clock;
      NET.begin({ role: role, code: code || randomCode(), clock: clock, wrap: NET.wrap });
    } : null);
  };

  NET.retryNow = function () {
    var o = Play.online;
    if (!o) return;
    NET.givenUp = false;
    NET.tries = 0;
    NET.hideBar();
    NET.bar('warn', t('friend.reconnecting'), []);
    if (o.role === 'join') {
      if (!o.peer || o.peer.destroyed) NET.openPeer();
      else NET.dial();
    } else {
      if (!o.peer || o.peer.destroyed) NET.openPeer();
      else if (o.peer.disconnected) { try { o.peer.reconnect(); } catch (e) {} }
    }
    NET.retryLater(300);
  };

  /* ---------- the clock during a drop ---------- */
  NET.pauseClock = function () {
    var g = Play.game;
    if (!g || g.mode !== 'online' || g.over) return;
    if (g.timer) { clearInterval(g.timer); g.timer = null; }
    g.__netPaused = true;
  };

  NET.resumeClock = function () {
    var g = Play.game;
    if (!g || g.mode !== 'online' || g.over) return;
    if (!g.__netPaused) return;
    g.__netPaused = false;
    if (window.FriendChat && FriendChat.isPaused && FriendChat.isPaused()) return;
    try { g.startClock(); } catch (e) {}
  };

  /* ---------- keepalive: a dead line that never says so ---------- */
  NET.startPing = function () {
    NET.stopPing();
    NET.lastSeen = Date.now();
    NET.pingTimer = setInterval(function () {
      var o = Play.online;
      if (!o) { NET.stopPing(); return; }
      if (!o.conn || !o.conn.open) return;
      if ((o.peerV || 1) < 2) return;          // an older friend has no keepalive
      NET.sendRaw('ping', {});
      if (Date.now() - NET.lastSeen > NET.DEAD_MS) {
        var conn = o.conn;
        try { conn.close(); } catch (e) {}
        NET.onClose(conn);
      }
    }, NET.PING_MS);
  };

  NET.stopPing = function () {
    if (NET.pingTimer) { clearInterval(NET.pingTimer); NET.pingTimer = null; }
  };

  /* ---------- transport ---------- */
  NET.sendRaw = function (type, data) {
    var o = Play.online;
    if (!o || !o.conn || !o.conn.open || o.dead) return false;
    var msg = {};
    for (var k in (data || {})) if (Object.prototype.hasOwnProperty.call(data, k)) msg[k] = data[k];
    msg.type = type;
    if (type !== 'cm-chat' && type.indexOf('cm-') !== 0) msg.v = NET.PROTO;
    try { o.conn.send(msg); return true; } catch (e) { return false; }
  };

  NET.teardown = function (keepSession) {
    NET.stopPing();
    if (NET.retryTimer) { clearTimeout(NET.retryTimer); NET.retryTimer = null; }
    if (NET.firstTimer) { clearTimeout(NET.firstTimer); NET.firstTimer = null; }
    if (NET.dialTimer) { clearTimeout(NET.dialTimer); NET.dialTimer = null; }
    var o = Play.online;
    if (o) {
      try { if (o.conn) o.conn.close(); } catch (e) {}
      try { if (o.peer) o.peer.destroy(); } catch (e) {}
    }
    Play.online = null;
    NET.givenUp = false;
    NET.tries = 0;
    NET.hideBar();
    if (!keepSession) NET.clearSession();
  };

  /* ---------- the session on disk ---------- */
  NET.loadSession = function () {
    if (NET.session) return NET.session;
    var raw = null;
    try { raw = localStorage.getItem(NET.KEY); } catch (e) {}
    if (!raw) return null;
    try {
      var s = JSON.parse(raw);
      if (!s || !s.code) return null;
      NET.session = s;
      return s;
    } catch (e) { return null; }
  };

  NET.openSession = function () {
    var s = NET.loadSession();
    if (!s || s.over) return null;
    if (!s.moves || !s.moves.length) return null;
    if (Date.now() - (s.ts || 0) > 30 * 60 * 1000) return null;
    return s;
  };

  NET.saveSession = function () {
    var o = Play.online;
    if (!o || !o.started) return;
    var g = Play.game;
    var moves = null, clocks = null, over = false, result = null;
    if (g && g.mode === 'online' && g.chess) {
      moves = g.chess.history({ verbose: true }).map(function (m) { return [m.from, m.to, m.promotion || '']; });
      clocks = g.clocks ? { w: Math.round(g.clocks.w), b: Math.round(g.clocks.b) } : null;
      over = !!g.over;
      if (g.result) result = { outcome: g.result.outcome, reason: g.result.reason };
    }
    var prev = NET.session || {};
    var s = {
      v: 2, role: o.role, code: o.code, gid: o.gid, round: o.round,
      myColor: o.myColor, oppName: o.oppName || prev.oppName || '',
      clock: validClock(o.clock), moves: moves || prev.moves || [],
      clocks: clocks || prev.clocks || null, over: over, ts: Date.now()
    };
    if (result) s.result = result;
    else if (prev.result) s.result = prev.result;
    NET.session = s;
    try { localStorage.setItem(NET.KEY, JSON.stringify(s)); } catch (e) {}
  };

  NET.clearSession = function () {
    NET.session = null;
    try { localStorage.removeItem(NET.KEY); } catch (e) {}
  };

  /* ---------- the bar on the game page ---------- */
  NET.bar = function (kind, text, actions) {
    var host = document.querySelector('#view .game-page') || document.querySelector('#view .page');
    if (!host) return;
    var bar = document.getElementById('netBar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'netBar';
      bar.className = 'net-bar';
      host.insertBefore(bar, host.firstChild);
    }
    bar.className = 'net-bar ' + kind;
    bar.innerHTML = '<span class="nb-dot" aria-hidden="true"></span><span class="nb-txt"></span><span class="nb-acts"></span>';
    bar.querySelector('.nb-txt').textContent = text;
    var acts = bar.querySelector('.nb-acts');
    (actions || []).forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ' + (a.kind || 'ghost') + ' nb-btn';
      b.textContent = a.label;
      b.addEventListener('click', a.onClick);
      acts.appendChild(b);
    });
  };

  NET.hideBar = function () {
    var b = document.getElementById('netBar');
    if (b && b.parentNode) b.parentNode.removeChild(b);
  };

  /* ---------- coming back on load ---------- */
  function bootRestore() {
    if (!window.Play || !window.App) return;
    var s = NET.loadSession();
    if (!s || s.over || !s.moves || !s.moves.length) return;
    if (Date.now() - (s.ts || 0) > 20 * 60 * 1000) { NET.clearSession(); return; }
    var route = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
    if (route !== 'home' && route !== 'friend' && route !== 'game') return;
    if (route === 'game' && Play.pending && Play.pending.mode === 'online') return;
    Play.restoreOnline();
  }

  /* a phone that lost its data and got it back should not wait for the timer */
  window.addEventListener('online', function () {
    var o = Play.online;
    if (!o || !o.dead) return;
    NET.tries = 0;
    NET.givenUp = false;
    NET.retryNow();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(bootRestore, 400); });
  } else {
    setTimeout(bootRestore, 400);
  }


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

  /* the library ships with the site, so a friend game never depends on a CDN
     being reachable; the CDN is only a fallback for a broken local copy */
  var PEER_SRC = ['js/peerjs.min.js', 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js'];

  function loadPeerJS() {
    if (window.Peer) return Promise.resolve();
    if (loadPeerJS._p) return loadPeerJS._p;
    loadPeerJS._p = new Promise(function (resolve, reject) {
      var i = 0;
      function next() {
        if (window.Peer) return resolve();
        if (i >= PEER_SRC.length) return reject(new Error('peer load failed'));
        var s = document.createElement('script');
        s.src = PEER_SRC[i++];
        s.async = true;
        s.onload = function () { window.Peer ? resolve() : next(); };
        s.onerror = next;
        document.head.appendChild(s);
      }
      next();
    });
    return loadPeerJS._p;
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
  Play.net = NET;          // the friend-match transport (used by the tests)
  window.Play = Play;
})();
