/* One game: rules, clock, bot moves, takebacks, goals, saving. */
(function () {
  var t = function (k, p) { return window.I18N.t(k, p); };
  var STANDARD_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

  function Game(opts) {
    this.host = opts.host;
    this.cfg = opts.cfg || {};
    this.onUpdate = opts.onUpdate || function () {};
    this.onTick = opts.onTick || null;           // clock-only repaint (cheap)
    this.onEnd = opts.onEnd || function () {};
    this.onPromotion = opts.onPromotion || null;
    this.onHint = opts.onHint || function () {};
    this.onNet = opts.onNet || null;             // online transport hook

    this.mode = this.cfg.mode || 'open';         // open | stage | local | online
    this.level = this.cfg.level || 3;
    this.playerColor = this.cfg.playerColor || 'w';
    this.startFen = this.cfg.startFen || STANDARD_FEN;
    this.stageId = this.cfg.stageId || null;
    this.goal = this.cfg.goal || 'win';
    this.goalValue = this.cfg.goalValue || 0;
    this.clockCfg = this.cfg.clock || null;      // {base: seconds, inc: seconds} or null
    this.takebacksLeft = this.cfg.takebacks != null ? this.cfg.takebacks : 3;

    this.chess = new Chess();
    try { this.chess.load(this.startFen); } catch (e) { this.chess.load(STANDARD_FEN); }
    this.takebacksUsed = 0;
    this.playerMoves = 0;
    this.over = false;
    this.result = null;
    this.thinking = false;
    this.engineFailed = false;
    this.timer = null;
    this.clocks = this.clockCfg ? { w: this.clockCfg.base * 1000, b: this.clockCfg.base * 1000 } : null;
    this.lastTick = 0;
    this.hintSquares = null;

    var self = this;
    this.board = new Board(this.host, {
      orientation: this.playerColor === 'b' ? 'b' : 'w',
      canSelect: function (sq, color) { return self.canSelect(sq, color); },
      getMoves: function (sq) { return self.chess.moves({ square: sq, verbose: true }); },
      onMove: function (from, to, meta) { self.handleUserMove(from, to, meta); }
    });
    this.board.setPosition(this.chess);
    this.startClock();
    this.maybeBotMove(true);
  }

  Game.prototype.canSelect = function (sq, color) {
    if (this.over) return false;
    if (this.mode === 'local') return color === this.chess.turn();
    if (this.chess.turn() !== this.playerColor) return false;
    return color === this.playerColor;
  };

  Game.prototype.isBotTurn = function () {
    if (this.over || this.mode === 'local' || this.mode === 'online') return false;
    return this.chess.turn() !== this.playerColor;
  };

  /* send a message to the friend (online only) */
  Game.prototype.netSend = function (type, data) {
    if (this.mode !== 'online' || !this.onNet) return;
    try { this.onNet(type, data || {}); } catch (e) {}
  };

  /* a move arrived from the friend over the network */
  Game.prototype.remoteMove = function (from, to, promotion, clocks) {
    if (this.over || this.mode !== 'online') return;
    if (this.chess.turn() === this.playerColor) return;
    this.doMove(from, to, promotion, false);
    if (clocks) this.setClocks(clocks);
    if (!this.over) {
      this.board.setInteractive(this.chess.turn() === this.playerColor);
      this.onUpdate(this);
    }
  };

  /* the friend resigned or flagged: we win */
  Game.prototype.remoteEnd = function (reason, outcome) {
    if (this.over) return;
    this.finish({ outcome: outcome === 'draw' ? 'draw' : 'win', reason: reason || 'resign' });
  };

  /* adopt a clock snapshot from the friend so both sides stay together */
  Game.prototype.setClocks = function (clocks) {
    if (!this.clocks || !clocks) return;
    if (typeof clocks.w !== 'number' || typeof clocks.b !== 'number') return;
    this.clocks.w = Math.max(0, clocks.w);
    this.clocks.b = Math.max(0, clocks.b);
    this.lastTick = Date.now();
  };

  /* ---------- clocks ---------- */
  Game.prototype.startClock = function () {
    if (!this.clockCfg) return;
    var self = this;
    this.lastTick = Date.now();
    this.timer = setInterval(function () {
      if (self.over) { self.lastTick = Date.now(); return; }
      var now = Date.now();
      var dt = now - self.lastTick;
      self.lastTick = now;
      var side = self.chess.turn();
      self.clocks[side] -= dt;
      self.clockCues(side);
      if (self.clocks[side] <= 0) {
        self.clocks[side] = 0;
        self.flag(side);
        return;
      }
      // repaint only the two clock labels: the move list is not rebuilt 5x a second
      if (self.onTick) self.onTick(self);
      else self.onUpdate(self);
    }, 250);
  };

  /* a warning at 30 seconds and a tick for each of the last ten */
  Game.prototype.clockCues = function (side) {
    if (!this.clocks || this.over) return;
    var ms = this.clocks[side];
    if (!(ms > 0)) return;
    if (!this._cue) this._cue = { w: null, b: null };
    var sec = Math.ceil(ms / 1000);
    if (this._cue[side] === sec) return;
    this._cue[side] = sec;
    if (sec === 30) Sound.clockWarn();
    else if (sec <= 10) Sound.clockTick(sec);
  };

  Game.prototype.flag = function (side) {
    if (this.over) return;
    if (this.mode === 'local') {
      this.finish({ outcome: side === 'w' ? 'black' : 'white', reason: 'timeout' });
      return;
    }
    this.finish({ outcome: side === this.playerColor ? 'loss' : 'win', reason: 'timeout' });
  };

  Game.prototype.addIncrement = function (side) {
    if (this.clockCfg && this.clockCfg.inc) this.clocks[side] += this.clockCfg.inc * 1000;
  };

  /* ---------- moving ---------- */
  Game.prototype.handleUserMove = function (from, to, meta) {
    if (this.over) return;
    if (this.mode !== 'local' && this.chess.turn() !== this.playerColor) return;

    var self = this;
    var moves = this.chess.moves({ square: from, verbose: true }).filter(function (m) { return m.to === to; });
    if (!moves.length) {
      if (meta && meta.illegal) { Sound.illegal(); this.board.flashIllegal(); }
      return;
    }
    var needsPromotion = moves.some(function (m) { return !!m.promotion; });
    if (needsPromotion && this.onPromotion) {
      var mover = this.chess.turn();
      this.board.setInteractive(false);
      this.onPromotion(mover, function (piece) {
        self.board.setInteractive(!self.over && (self.mode === 'local' || self.chess.turn() === self.playerColor));
        if (!piece) { self.board.setPosition(self.chess); return; }
        self.doMove(from, to, piece, false);
      });
      return;
    }
    this.doMove(from, to, null, false);
  };

  Game.prototype.doMove = function (from, to, promotion, byBot) {
    if (window.Play && Play.previewExit) Play.previewExit();   // a real move ends the move-list preview
    var mv;
    try {
      mv = this.chess.move({ from: from, to: to, promotion: promotion || 'q' });
    } catch (e) {
      if (byBot) {
        // engine produced an illegal move: play a legal one instead
        var all = this.chess.moves({ verbose: true });
        if (!all.length) return;
        mv = this.chess.move(all[Math.floor(Math.random() * all.length)]);
      } else {
        Sound.illegal();
        return;
      }
    }
    if (!mv) return;

    this.board.animateMove(mv);
    this.addIncrement(mv.color);

    if (mv.promotion) Sound.promote();
    else if (mv.captured) Sound.capture();
    else if (mv.flags.indexOf('k') > -1 || mv.flags.indexOf('q') > -1) Sound.castle();
    else Sound.move();

    if (mv.color === this.playerColor) this.playerMoves++;

    if (this.mode === 'online' && mv.color === this.playerColor) {
      this.netSend('move', {
        from: mv.from, to: mv.to, promotion: mv.promotion || null,
        clocks: this.clocks ? { w: this.clocks.w, b: this.clocks.b } : null
      });
      this.board.setInteractive(false);
    }

    var checkSq = this.chess.inCheck() ? this.findKing(this.chess.turn()) : null;
    this.board.setCheck(checkSq);
    if (checkSq) Sound.check();

    this.save();
    this.onUpdate(this);

    if (this.checkEnd()) return;

    if (this.goal === 'mate' && mv.color === this.playerColor && this.playerMoves >= this.goalValue) {
      // ran out of moves before mating
      this.finish({ outcome: 'loss', reason: 'goal' });
      return;
    }

    this.maybeBotMove(false);
  };

  Game.prototype.findKing = function (color) {
    var rows = this.chess.board();
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var cell = rows[r][c];
      if (cell && cell.type === 'k' && cell.color === color) return cell.square;
    }
    return null;
  };

  Game.prototype.maybeBotMove = function (first) {
    if (!this.isBotTurn()) return;
    var self = this;
    this.thinking = true;
    this.board.setInteractive(false);
    this.onUpdate(this);

    var minDelay = first ? 380 : 260;
    var started = Date.now();

    var randomMove = function () {
      var all = self.chess.moves({ verbose: true });
      if (!all.length) return null;
      var captures = all.filter(function (m) { return m.captured; });
      var pool = (captures.length && Math.random() < 0.55) ? captures : all;
      var m = pool[Math.floor(Math.random() * pool.length)];
      return { from: m.from, to: m.to, promotion: m.promotion || null };
    };

    var fen = this.chess.fen();
    var request = this.engineFailed
      ? Promise.resolve(randomMove())
      : Engine.getMove({
          fen: fen,
          level: this.level,
          randomFn: Math.random,
          randomMove: randomMove,
          movetime: this.level === 6 ? this.botTimeBudget() : 0
        }).catch(function () {
          self.engineFailed = true;
          return randomMove();
        });

    request.then(function (move) {
      var wait = Math.max(0, minDelay - (Date.now() - started));
      setTimeout(function () {
        self.thinking = false;
        if (self.over) return;
        if (!move) { self.checkEnd(); return; }
        self.doMove(move.from, move.to, move.promotion, true);
        self.board.setInteractive(!self.over && self.chess.turn() === self.playerColor);
        self.onUpdate(self);
      }, wait);
    });
  };

  Game.prototype.botTimeBudget = function () {
    if (!this.clocks) return 1200;
    var left = this.clocks[this.chess.turn()];
    return Math.max(250, Math.min(1600, left / 25));
  };

  /* ---------- endings ---------- */
  Game.prototype.checkEnd = function () {
    if (this.chess.isCheckmate()) {
      var winner = this.chess.turn() === 'w' ? 'b' : 'w';
      var playerWon = winner === this.playerColor;
      this.finish({ outcome: this.mode === 'local' ? (winner === 'w' ? 'white' : 'black') : (playerWon ? 'win' : 'loss'), reason: 'checkmate' });
      return true;
    }
    if (this.chess.isStalemate()) { this.finish({ outcome: 'draw', reason: 'stalemate' }); return true; }
    if (this.chess.isInsufficientMaterial()) { this.finish({ outcome: 'draw', reason: 'insufficient' }); return true; }
    if (this.chess.isThreefoldRepetition()) { this.finish({ outcome: 'draw', reason: 'repetition' }); return true; }
    if (this.chess.isDrawByFiftyMoves && this.chess.isDrawByFiftyMoves()) { this.finish({ outcome: 'draw', reason: 'fifty' }); return true; }
    return false;
  };

  Game.prototype.finish = function (res) {
    if (this.over) return;
    this.over = true;
    this.thinking = false;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    this.board.setInteractive(false);

    var goalMet = false;
    // the tutorial's first match is a demo: it must not touch the home stats or history
    var tutorialMatch = !!(this.cfg && this.cfg.onboardFirst);
    if (this.mode === 'stage') {
      if (this.goal === 'draw') goalMet = (res.outcome === 'win' || res.outcome === 'draw');
      else goalMet = res.outcome === 'win';
    }
    res.goalMet = goalMet;
    res.goal = this.goal;
    this.result = res;

    if (res.outcome === 'win' || res.outcome === 'white') Sound.win();
    else if (res.outcome === 'loss' || res.outcome === 'black') Sound.lose();
    else Sound.draw();

    if (this.mode === 'stage' && goalMet) {
      var stars = this.takebacksUsed === 0 ? 3 : (this.takebacksUsed <= 2 ? 2 : 1);
      Store.setStageStars(this.stageId, stars);
      res.stars = stars;
    } else if (this.mode === 'open' && !tutorialMatch) {
      // bot games feed the home stats; local and online games do not
      Store.recordResult(res.outcome);
    }
    // points: small and capped for bot and stage games, nothing for local play
    if (!tutorialMatch && window.Points && (this.mode === 'open' || this.mode === 'stage')) {
      var pts = Points.forGame(this.mode, this.level, res.outcome);
      if (pts) { Points.add(pts); res.pointsDelta = pts; }
    }
    if (this.mode !== 'online') Store.set('savedGame', null);

    // every finished game goes to the local history list (stages keep their own record)
    if (window.History && !tutorialMatch) {
      res.recordId = History.add({
        mode: this.mode,
        level: this.level,
        stageId: this.stageId,
        playerColor: this.playerColor,
        startFen: this.startFen,
        clock: this.clockCfg,
        outcome: res.outcome,
        reason: res.reason,
        playerName: (window.Store && (Store.get('playerName') || '').trim()) || '',
        opponentName: (this.mode === 'online' && window.Play && Play.online && Play.online.oppName) || '',
        moves: this.chess.history({ verbose: true }).map(function (m) {
          return [m.from, m.to, m.promotion || ''];
        }),
        ts: Date.now(),
        points: res.pointsDelta || 0,
        pointsTotal: window.Points ? Points.get() : null
      }).id;
    }

    if (this.mode === 'online') this.netSend('end', { reason: res.reason, outcome: res.outcome });
    if (window.App && App.themeAfterMatch) App.themeAfterMatch();

    this.onUpdate(this);
    this.onEnd(res);
  };

  /* ---------- player actions ---------- */
  Game.prototype.takeback = function () {
    if (this.over) return false;
    if (this.mode === 'online') return false;      // would desync the two boards
    if (this.takebacksLeft <= 0) return false;
    var undone = 0;
    // undo the bot's reply first (if it moved last), then the player's move
    while (this.chess.history().length > 0) {
      var hist = this.chess.history({ verbose: true });
      var last = hist[hist.length - 1];
      this.chess.undo();
      undone++;
      if (this.mode === 'local') break;
      if (last.color === this.playerColor) break;
    }
    if (!undone) return false;
    this.takebacksLeft--;
    this.takebacksUsed++;
    this.playerMoves = this.countPlayerMoves();
    this.board.setPosition(this.chess);
    var h = this.chess.history({ verbose: true });
    if (h.length) this.board.highlightLast(h[h.length - 1].from, h[h.length - 1].to);
    this.board.setCheck(this.chess.inCheck() ? this.findKing(this.chess.turn()) : null);
    this.board.setInteractive(this.mode === 'local' || this.chess.turn() === this.playerColor);
    this.save();
    this.onUpdate(this);
    return true;
  };

  Game.prototype.countPlayerMoves = function () {
    var hist = this.chess.history({ verbose: true });
    var n = 0;
    for (var i = 0; i < hist.length; i++) if (hist[i].color === this.playerColor) n++;
    return n;
  };

  Game.prototype.resign = function () {
    if (this.over) return;
    if (this.mode === 'local') {
      // whoever is to move gives the point to the other side
      this.finish({ outcome: this.chess.turn() === 'w' ? 'black' : 'white', reason: 'resign' });
      return;
    }
    this.finish({ outcome: 'loss', reason: 'resign' });
  };

  Game.prototype.hint = function () {
    var self = this;
    if (this.over || this.chess.turn() !== this.playerColor) return;
    Engine.bestMove(this.chess.fen(), 13).then(function (res) {
      if (!res.move) return;
      self.hintSquares = res.move;
      self.board.highlightLast(res.move.from, res.move.to);
      self.onHint(res.move);
    }).catch(function () {});
  };

  Game.prototype.flip = function () {
    this.board.setOrientation(this.board.orientation === 'w' ? 'b' : 'w');
  };

  Game.prototype.destroy = function () {
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    if (this.board) this.board.destroy();
    this.destroyed = true;
  };

  /* ---------- persistence ---------- */
  Game.prototype.save = function () {
    if (this.mode === 'online') return;            // a friend game cannot be resumed offline
    if (this.over) { Store.set('savedGame', null); return; }
    var moves = this.chess.history({ verbose: true }).map(function (m) {
      return [m.from, m.to, m.promotion || ''];
    });
    Store.set('savedGame', {
      mode: this.mode,
      level: this.level,
      playerColor: this.playerColor,
      startFen: this.startFen,
      stageId: this.stageId,
      goal: this.goal,
      goalValue: this.goalValue,
      clock: this.clockCfg,
      takebacks: this.takebacksLeft,
      takebacksUsed: this.takebacksUsed,
      clocks: this.clocks,
      moves: moves,
      ts: Date.now()
    });
  };

  /* ---------- move list ---------- */
  Game.prototype.movePairs = function () {
    var hist = this.chess.history({ verbose: true });
    var pairs = [];
    for (var i = 0; i < hist.length; i += 2) {
      pairs.push({
        n: Math.floor(i / 2) + 1,
        white: hist[i] ? hist[i].san : '',
        black: hist[i + 1] ? hist[i + 1].san : ''
      });
    }
    return pairs;
  };

  window.Game = Game;
})();
