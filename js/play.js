/* Game view, promotion picker, result screen, training and friend modes. */
(function () {
  var t = function (k, p) { return window.I18N.t(k, p); };
  var App = window.App;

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
          startFen: st.fen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
          goal: st.goal,
          goalValue: st.goalValue,
          clock: st.clock,
          takebacks: Engine.takebacksFor(st.level),
          theme: st.theme
        };
        App.go('#/game/stage');
        if (location.hash === '#/game/stage') App.render();
      }).catch(function () {
        App.toast('⚠');
      });
    },

    resumeSaved: function () {
      Play.pending = { resume: true };
      App.go('#/game/resume');
      if (location.hash === '#/game/resume') App.render();
    },

    /* ---------- game view ---------- */
    renderGame: function (kind) {
      var cfg = Play.pending || {};
      if (cfg.resume) {
        var snap = Store.get('savedGame');
        if (!snap) { App.go('#/home'); return; }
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
        : cfg.mode === 'online' ? t('friend.title')
          : t('level.' + (cfg.level || 3));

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

      var host = wrap.querySelector('#boardHost');

      var g = new Game({
        host: host,
        cfg: cfg,
        onUpdate: function (game) { Play.refresh(game, wrap, oppName, cfg); },
        onEnd: function (res) { Play.showResult(res, cfg, wrap); },
        onPromotion: function (color, cb) { Play.pickPromotion(color, cb); },
        onHint: function () { App.toast('💡'); }
      });
      Play.game = g;
      App.setGame(g);

      if (cfg.moves && cfg.moves.length) {
        // rebuild a resumed game
        cfg.moves.forEach(function (m) {
          try { g.chess.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) {}
        });
        g.playerMoves = Math.floor(g.chess.history().length / 2);
        g.takebacksUsed = cfg.takebacksUsed || 0;
        if (cfg.clocks) g.clocks = cfg.clocks;
        g.board.setPosition(g.chess);
        var hist = g.chess.history({ verbose: true });
        if (hist.length) g.board.highlightLast(hist[hist.length - 1].from, hist[hist.length - 1].to);
        g.board.setInteractive(g.chess.turn() === g.playerColor);
        g.save();
        g.maybeBotMove(false);
      }

      if (cfg.mode === 'online' && Play.online) Play.online.attach(g);

      wrap.querySelector('#btnUndo').addEventListener('click', function () {
        if (Play.game.over) return;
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
      // load the engine in the background as soon as a bot game starts
      if (isBot) {
        Engine.load(function () {}).catch(function () { App.toast('⚠ engine'); });
      }
    },

    refresh: function (g, wrap, oppName, cfg) {
      var top = wrap.querySelector('#barTop');
      var bottom = wrap.querySelector('#barBottom');
      var whiteName = g.playerColor === 'w' ? t('game.you') : oppName;
      var blackName = g.playerColor === 'w' ? oppName : t('game.you');
      var whiteIsPlayer = g.playerColor === 'w';

      function bar(name, color, isPlayer, clockMs, active) {
        var cls = 'pbar ' + (isPlayer ? 'me' : 'opp') + (active ? ' active' : '');
        var dot = '<span class="pdot ' + (color === 'w' ? 'w' : 'b') + '"></span>';
        var clock = g.clocks ? '<span class="clock' + (clockMs < 20000 ? ' low' : '') + '">' + App.fmtClock(clockMs) + '</span>' : '';
        return '<div class="' + cls + '">' + dot +
          '<span class="pname">' + App.esc(name) + '</span>' +
          (isPlayer ? '<span class="pbadge">' + App.esc(t('game.you')) + '</span>' : '') +
          clock + '</div>';
      }

      var topColor = g.playerColor === 'w' ? 'b' : 'w';
      top.innerHTML = bar(topColor === 'w' ? whiteName : blackName, topColor, false,
        g.clocks ? g.clocks[topColor] : 0, g.chess.turn() === topColor && !g.over);
      bottom.innerHTML = bar(whiteIsPlayer ? whiteName : blackName, g.playerColor, true,
        g.clocks ? g.clocks[g.playerColor] : 0, g.chess.turn() === g.playerColor && !g.over);

      var head = wrap.querySelector('#sideHead');
      var label = cfg.mode === 'stage' ? t('game.stageBadge', { n: cfg.stageId })
        : cfg.mode === 'local' ? t('friend.local')
          : cfg.mode === 'online' ? t('friend.title')
            : t('home.playBot');
      head.innerHTML = '<div class="sh-title">' + App.esc(label) + '</div>' +
        (cfg.mode === 'stage' ? '<div class="sh-sub">' + App.esc(Stages.goalText(cfg)) + ' · ' + App.esc(t('level.' + cfg.level)) + '</div>' : '<div class="sh-sub">' + App.esc(t('level.' + (cfg.level || 3))) + '</div>');

      var status = wrap.querySelector('#sideStatus');
      var stTxt = g.over ? '' : (g.thinking ? t('game.thinking')
        : g.chess.turn() === g.playerColor ? t('game.yourTurn') : t('game.oppTurn'));
      if (g.chess.inCheck() && !g.over) stTxt = t('game.check') + ' · ' + stTxt;
      status.textContent = stTxt;

      var moves = wrap.querySelector('#moves');
      var pairs = g.movePairs();
      if (!pairs.length) moves.innerHTML = '<div class="moves-empty">' + App.esc(t('game.noMovesYet')) + '</div>';
      else {
        moves.innerHTML = pairs.map(function (p) {
          return '<div class="mrow"><span class="mnum">' + p.n + '.</span>' +
            '<span class="msan">' + App.esc(p.white) + '</span>' +
            '<span class="msan">' + App.esc(p.black) + '</span></div>';
        }).join('');
        moves.scrollTop = moves.scrollHeight;
      }

      var undoBtn = wrap.querySelector('#btnUndo');
      undoBtn.disabled = g.over || g.takebacksLeft <= 0;
      wrap.querySelector('#btnHint').disabled = g.over || g.chess.turn() !== g.playerColor;
      wrap.querySelector('#tbNote').textContent = g.takebacksLeft > 0
        ? t('game.takebacksLeft', { n: g.takebacksLeft })
        : t('game.takebacksNone');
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
      if (res.outcome === 'win' || res.outcome === 'white' || res.outcome === 'black') {
        title = cfg.mode === 'local' && res.outcome === 'black' ? t('open.black') + ' ♚' : t('result.win');
        if (cfg.mode === 'local' && res.outcome === 'white') title = t('open.white') + ' ♔';
      } else if (res.outcome === 'loss') title = t('result.lose');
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
      } else {
        actions.push({ label: t('common.newGame'), kind: 'primary', onClick: function () {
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

    renderPuzzle: function (section, index) {
      var p = Training.get(section, index);
      if (!p) { App.go('#/train'); return; }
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
        '    <div class="side-head"><div class="sh-title">' + App.esc(t(Training.titleKey(section))) + '</div>' +
        '      <div class="sh-sub">' + App.esc(t('train.solved', { n: Training.solvedCount(section), t: total })) + '</div></div>' +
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

      var chess = new Chess(p.fen);
      var step = 0;
      var solved = false;
      var board = new Board(wrap.querySelector('#boardHost'), {
        orientation: p.side === 'w' ? 'w' : 'b',
        canSelect: function (sq, color) { return !solved && color === p.side && chess.turn() === p.side; },
        onMove: function (from, to) { onMove(from, to); }
      });
      board.setPosition(chess);

      function uci(from, to, promo) { return from + to + (promo || ''); }

      function onMove(from, to) {
        var need = p.line[step];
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
      wrap.querySelector('#btnBack').addEventListener('click', function () { App.go('#/train'); });
    },

    /* ---------- friend ---------- */
    renderFriend: function () {
      var wrap = App.h('<div class="page">' +
        '<div class="page-head"><h2 class="page-title">' + App.esc(t('friend.title')) + '</h2>' +
        '<p class="page-sub">' + App.esc(t('friend.subtitle')) + '</p></div>' +
        '<div class="friend-grid">' +
        '  <div class="fcard"><h3>' + App.esc(t('friend.local')) + '</h3><p>' + App.esc(t('friend.localDesc')) + '</p>' +
        '    <button class="btn primary" id="btnLocal">' + App.esc(t('friend.startLocal')) + '</button></div>' +
        '  <div class="fcard"><h3>' + App.esc(t('friend.create')) + '</h3>' +
        '    <p id="createHint">' + App.esc(t('friend.shareCode')) + '</p>' +
        '    <div class="code-box" id="codeBox">····</div>' +
        '    <button class="btn" id="btnCreate">' + App.esc(t('friend.create')) + '</button>' +
        '    <div class="fwait" id="waitBox"></div></div>' +
        '  <div class="fcard"><h3>' + App.esc(t('friend.join')) + '</h3>' +
        '    <input class="code-input" id="joinCode" maxlength="6" placeholder="ABC123" autocomplete="off">' +
        '    <button class="btn" id="btnJoin">' + App.esc(t('friend.join')) + '</button>' +
        '    <div class="fwait" id="joinMsg"></div></div>' +
        '</div>' +
        '<p class="net-note">' + App.esc(t('friend.needNet')) + '</p>' +
        '</div>');
      document.getElementById('view').appendChild(wrap);

      wrap.querySelector('#btnLocal').addEventListener('click', function () {
        Play.pending = { mode: 'local', level: 3, playerColor: 'w', clock: { base: 600, inc: 0 }, takebacks: 99 };
        App.go('#/game/local');
      });

      wrap.querySelector('#btnCreate').addEventListener('click', function () {
        Play.startOnline('host', wrap);
      });
      wrap.querySelector('#btnJoin').addEventListener('click', function () {
        var code = (wrap.querySelector('#joinCode').value || '').trim().toUpperCase();
        if (code.length < 4) { App.toast(t('friend.enterCode')); return; }
        Play.startOnline('join', wrap, code);
      });
    },

    startOnline: function (role, wrap, code) {
      var wait = wrap.querySelector(role === 'host' ? '#waitBox' : '#joinMsg');
      wait.textContent = t('common.loading');
      loadPeerJS().then(function () {
        var peer = new window.Peer();
        Play.online = { peer: peer, conn: null };
        peer.on('error', function (err) {
          wait.textContent = t('friend.fail') + ' (' + (err && err.type || 'error') + ')';
        });
        if (role === 'host') {
          var myCode = randomCode();
          peer.on('open', function () {
            wrap.querySelector('#codeBox').textContent = myCode;
            wait.textContent = t('friend.waiting');
          });
          peer.on('connection', function (conn) { Play.bindConn(conn, 'host', wait); });
          // PeerJS needs the id at construction: recreate with the code
          peer.destroy();
          peer = new window.Peer('shab7maser-' + myCode);
          Play.online.peer = peer;
          peer.on('error', function (err) { wait.textContent = t('friend.fail') + ' (' + (err && err.type || 'error') + ')'; });
          peer.on('open', function () {
            wrap.querySelector('#codeBox').textContent = myCode;
            wait.textContent = t('friend.waiting');
          });
          peer.on('connection', function (conn) { Play.bindConn(conn, 'host', wait); });
        } else {
          peer.on('open', function () {
            var conn = peer.connect('shab7maser-' + code, { reliable: true });
            Play.bindConn(conn, 'join', wait);
          });
        }
      }).catch(function () {
        wait.textContent = t('friend.fail');
      });
    },

    bindConn: function (conn, role, wait) {
      Play.online.conn = conn;
      conn.on('open', function () {
        wait.textContent = t('friend.connected');
        Play.pending = {
          mode: 'online', level: 3, playerColor: role === 'host' ? 'w' : 'b',
          clock: { base: 600, inc: 0 }, takebacks: 3
        };
        App.go('#/game/online');
        if (location.hash === '#/game/online') App.render();
      });
      conn.on('data', function (data) {
        var g = Play.game;
        if (!g || !data) return;
        if (data.type === 'move') {
          g.remoteMove(data.from, data.to, data.promotion);
        }
      });
      conn.on('error', function () { wait.textContent = t('friend.fail'); });
    },

    attach: function (g) {
      if (!Play.online || !Play.online.conn) return;
      var conn = Play.online.conn;
      g.onMoveSent = function (mv) {
        try { conn.send({ type: 'move', from: mv.from, to: mv.to, promotion: mv.promotion || null }); } catch (e) {}
      };
    }
  };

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

  window.Play = Play;
})();
