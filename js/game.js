/* One game: rules, clock, bot moves, takebacks, goals, saving. */
(function () {
  var t = function (k, p) { return window.I18N.t(k, p); };

  function Game(opts) {
    this.host = opts.host;
    this.cfg = opts.cfg || {};
    this.onUpdate = opts.onUpdate || function () {};
    this.onEnd = opts.onEnd || function () {};
    this.onPromotion = opts.onPromotion || null;
    this.onHint = opts.onHint || function () {};

    this.mode = this.cfg.mode || 'open';         // open | stage | local
    this.level = this.cfg.level || 3;
    this.playerColor = this.cfg.playerColor || 'w';
    this.startFen = this.cfg.startFen || 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
    this.stageId = this.cfg.stageId || null;
    this.goal = this.cfg.goal || 'win';
    this.goalValue = this.cfg.goalValue || 0;
    this.clockCfg = this.cfg.clock || null;      // {base: seconds, inc: seconds} or null
    this.takebacksLeft = this.cfg.takebacks != null ? this.cfg.takebacks : 3;

    this.chess = new Chess();
    this.chess.load(this.startFen);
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
    if (this.clockCfg) this.board.setOrientation(this.playerColor === 'b' ? 'b' : 'w');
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

  /* a move arrived from the friend over the network */
  Game.prototype.remoteMove = function (from, to, promotion) {
    if (this.over || this.mode !== 'online') return;
    if (this.chess.turn() === this.playerColor) return;
    this.doMove(from, to, promotion, false);
    if (!this.over) this.board.setInteractive(this.chess.turn() === this.playerColor);
  };

  /* ---------- clocks ---------- */
  Game.prototype.startClock = function () {
    if (!this.clockCfg) return;
    var self = this;
    this.lastTick = Date.now();
    this.timer = setInterval(function () {
      if (self.over || self.thinking && false) { self.lastTick = Date.now(); return; }
      var now = Date.now();
      var dt = now - self.lastTick;
      self.lastTick = now;
      var side = self.chess.turn();
      self.clocks[side] -= dt;
      if (self.clocks[side] <= 0) {
        self.clocks[side] = 0;
        self.flag(side);
        return;
      }
      self.onUpdate(self);
    }, 200);
  };

  Game.prototype.flag = function (side) {
    if (this.over) return;
    var playerIsWhite = this.playerColor === 'w';
    var loserIsPlayer = (side === this.playerColor);
    if (this.mode === 'local') {
      this.finish({ outcome: side === 'w' ? 'black' : 'white', reason: 'timeout' });
      return;
    }
    this.finish({ outcome: loserIsPlayer ? 'loss' : 'win', reason: 'timeout' });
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
      this.board.setInteractive(false);
      this.onPromotion(this.playerColor, function (piece) {
        self.board.setInteractive(!self.over && (self.mode === 'local' || self.chess.turn() === self.playerColor));
        if (!piece) { self.board.setPosition(self.chess); return; }
        self.doMove(from, to, piece, false);
      });
      return;
    }
    this.doMove(from, to, null, false);
  };

  Game.prototype.doMove = function (from, to, promotion, byBot) {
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

    if (this.mode === 'online' && mv.color === this.playerColor && this.onMoveSent) {
      this.onMoveSent({ from: mv.from, to: mv.to, promotion: mv.promotion || null });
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
    if (this.chess.isDraw && this.chess.isDraw()) { this.finish({ outcome: 'draw', reason: 'fifty' }); return true; }
    return false;
  };

  Game.prototype.finish = function (res) {
    if (this.over) return;
    this.over = true;
    this.thinking = false;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
    this.board.setInteractive(false);

    var goalMet = false;
    if (this.mode === 'stage') {
      if (this.goal === 'draw') goalMet = (res.outcome === 'win' || res.outcome === 'draw');
      else goalMet = res.outcome === 'win';
    }
    res.goalMet = goalMet;
    res.goal = this.goal;
    this.result = res;

    if (res.outcome === 'win') Sound.win();
    else if (res.outcome === 'loss') Sound.lose();
    else Sound.draw();

    if (this.mode === 'stage' && goalMet) {
      var stars = this.takebacksUsed === 0 ? 3 : (this.takebacksUsed <= 2 ? 2 : 1);
      Store.setStageStars(this.stageId, stars);
      res.stars = stars;
    } else if (this.mode === 'open' || this.mode === 'local') {
      if (res.outcome === 'win' || res.outcome === 'loss' || res.outcome === 'draw') Store.recordResult(res.outcome);
    }
    Store.set('savedGame', null);
    this.onUpdate(this);
    this.onEnd(res);
  };

  /* ---------- player actions ---------- */
  Game.prototype.takeback = function () {
    if (this.over) return false;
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
    this.playerMoves = Math.max(0, this.playerMoves - 1);
    this.board.setPosition(this.chess);
    var h = this.chess.history({ verbose: true });
    if (h.length) this.board.highlightLast(h[h.length - 1].from, h[h.length - 1].to);
    this.board.setCheck(this.chess.inCheck() ? this.findKing(this.chess.turn()) : null);
    this.board.setInteractive(this.mode === 'local' || this.chess.turn() === this.playerColor);
    this.save();
    this.onUpdate(this);
    return true;
  };

  Game.prototype.resign = function () {
    if (this.over) return;
    this.finish({ outcome: this.mode === 'local' ? 'draw' : 'loss', reason: 'resign' });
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
    this.destroyed = true;
  };

  /* ---------- persistence ---------- */
  Game.prototype.save = function () {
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

  Game.resumeSnapshot = function (snap) {
    if (!snap) return null;
    var g = Object.create(Game.prototype);
    return snap;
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
