/* Board rendering, animation, selection, drag and drop. */
(function () {
  var FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function Board(host, opts) {
    this.host = host;
    this.opts = opts || {};
    this.orientation = this.opts.orientation || 'w';
    this.interactive = this.opts.interactive !== false;
    this.onMove = this.opts.onMove || function () {};
    this.onSelect = this.opts.onSelect || function () {};
    this.pieces = {};      // square -> element
    this.selected = null;
    this.legalTargets = [];
    this.dragState = null;
    this.lastMove = null;
    this.build();
  }

  Board.prototype.build = function () {
    var self = this;
    this.host.innerHTML = '';
    this.host.classList.add('board-host');

    this.grid = el('div', 'board-grid');
    this.pieceLayer = el('div', 'board-pieces');
    this.host.appendChild(this.grid);
    this.host.appendChild(this.pieceLayer);

    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var sq = el('div', 'sq');
        sq.dataset.col = c;
        sq.dataset.row = r;
        sq.classList.add(((r + c) % 2 === 0) ? 'sq-light' : 'sq-dark');
        this.grid.appendChild(sq);
      }
    }
    this.squares = this.grid.children;

    this.grid.addEventListener('pointerdown', function (e) { self.onPointerDown(e); });
    this.pieceLayer.addEventListener('pointerdown', function (e) { self.onPointerDown(e); });
    // document-level drag listeners are kept so destroy() can remove them again
    this._onMove = function (e) { self.onPointerMove(e); };
    this._onUp = function (e) { self.onPointerUp(e); };
    document.addEventListener('pointermove', this._onMove);
    document.addEventListener('pointerup', this._onUp);
    document.addEventListener('pointercancel', this._onUp);
  };

  /* Detach the global listeners and drop the piece nodes. */
  Board.prototype.destroy = function () {
    if (this.destroyed) return;
    this.destroyed = true;
    this.dragState = null;
    document.removeEventListener('pointermove', this._onMove);
    document.removeEventListener('pointerup', this._onUp);
    document.removeEventListener('pointercancel', this._onUp);
    this.host.innerHTML = '';
    this.pieces = {};
  };

  Board.prototype.squareToPos = function (square) {
    var f = FILES.indexOf(square[0]);
    var rank = parseInt(square[1], 10);
    if (f < 0 || !rank) return null;
    if (this.orientation === 'w') return { col: f, row: 8 - rank };
    return { col: 7 - f, row: rank - 1 };
  };

  Board.prototype.posToSquare = function (col, row) {
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    if (this.orientation === 'w') return FILES[col] + (8 - row);
    return FILES[7 - col] + (row + 1);
  };

  Board.prototype.setOrientation = function (o) {
    if (this.orientation === o) return;
    this.orientation = o;
    this.relayout();
  };

  Board.prototype.relayout = function () {
    var self = this;
    this.host.classList.toggle('flipped', this.orientation === 'b');
    Object.keys(this.pieces).forEach(function (sq) {
      var p = self.squareToPos(sq);
      self.pieces[sq].style.transform = 'translate(' + (p.col * 100) + '%,' + (p.row * 100) + '%)';
    });
    this.drawCoords();
    if (this.lastMove) this.highlightLast(this.lastMove.from, this.lastMove.to);
  };

  Board.prototype.drawCoords = function () {
    if (!Store.get('coords')) { this.host.classList.add('no-coords'); return; }
    this.host.classList.remove('no-coords');
    for (var i = 0; i < this.squares.length; i++) {
      var sq = this.squares[i];
      sq.innerHTML = '';
      var col = +sq.dataset.col, row = +sq.dataset.row;
      var name = this.posToSquare(col, row);
      // file letter on the bottom row, rank number on the left column
      if (row === 7) {
        var f = el('span', 'coord coord-file', name[0]);
        sq.appendChild(f);
      }
      if (col === 0) {
        var rk = el('span', 'coord coord-rank', name[1]);
        sq.appendChild(rk);
      }
    }
  };

  Board.prototype.makePiece = function (type, color) {
    var d = el('div', 'pc pc-' + color);
    d.innerHTML = '<svg viewBox="0 0 45 45" aria-hidden="true">' + (window.PIECE_SVG[color + type.toUpperCase()] || '') + '</svg>';
    d.dataset.type = type;
    d.dataset.color = color;
    return d;
  };

  Board.prototype.place = function (square, type, color, animate) {
    var p = this.squareToPos(square);
    var node = this.makePiece(type, color);
    node.dataset.sq = square;
    node.style.transform = 'translate(' + (p.col * 100) + '%,' + (p.row * 100) + '%)';
    if (!animate) node.style.transition = 'none';
    this.pieceLayer.appendChild(node);
    this.pieces[square] = node;
    if (!animate) {
      // force a reflow so later moves animate again
      void node.offsetWidth;
      node.style.transition = '';
    }
    return node;
  };

  Board.prototype.remove = function (square, fade) {
    var node = this.pieces[square];
    if (!node) return;
    delete this.pieces[square];
    if (fade) {
      node.classList.add('pc-gone');
      setTimeout(function () { if (node.parentNode) node.parentNode.removeChild(node); }, 220);
    } else if (node.parentNode) {
      node.parentNode.removeChild(node);
    }
  };

  /* Full rebuild from a chess.js instance. */
  Board.prototype.setPosition = function (chess) {
    var self = this;
    Object.keys(this.pieces).forEach(function (sq) { self.remove(sq, false); });
    this.pieceLayer.innerHTML = '';
    this.pieces = {};
    var rows = chess.board();
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var cell = rows[r][c];
        if (!cell) continue;
        this.place(cell.square, cell.type, cell.color, false);
      }
    }
    this.clearSelection();
    this.drawCoords();
  };

  /* Animated move using the chess.js verbose move object. */
  Board.prototype.animateMove = function (move) {
    var from = move.from, to = move.to;
    var node = this.pieces[from];
    var self = this;

    if (move.flags.indexOf('e') > -1) {
      // en passant: captured pawn sits on the file of the target, rank of the origin
      var capSq = to[0] + from[1];
      this.remove(capSq, true);
    } else if (move.captured) {
      this.remove(to, true);
    }

    if (node) {
      delete this.pieces[from];
      this.pieces[to] = node;
      node.dataset.sq = to;
      var p = this.squareToPos(to);
      node.style.transform = 'translate(' + (p.col * 100) + '%,' + (p.row * 100) + '%)';
      node.classList.add('pc-moved');
      setTimeout(function () { node.classList.remove('pc-moved'); }, 260);
    } else {
      // fallback: rebuild the square from scratch
      this.remove(to, false);
      this.place(to, move.piece, move.color, false);
    }

    if (move.promotion && node) {
      var newType = move.promotion;
      setTimeout(function () {
        var p2 = self.squareToPos(to);
        self.remove(to, false);
        var fresh = self.place(to, newType, move.color, false);
        fresh.style.transition = 'none';
        fresh.style.transform = 'translate(' + (p2.col * 100) + '%,' + (p2.row * 100) + '%)';
        fresh.classList.add('pc-pop');
        setTimeout(function () { fresh.classList.remove('pc-pop'); }, 320);
      }, 170);
    }

    if (move.flags.indexOf('k') > -1) {
      // white kingside: rook h -> f
      this.slideRook(from[0] === 'e' ? (move.color === 'w' ? 'h1' : 'h8') : null, move.color === 'w' ? 'f1' : 'f8');
    } else if (move.flags.indexOf('q') > -1) {
      this.slideRook(move.color === 'w' ? 'a1' : 'a8', move.color === 'w' ? 'd1' : 'd8');
    }

    this.clearSelection();
    this.highlightLast(from, to);
  };

  Board.prototype.slideRook = function (fromSq, toSq) {
    if (!fromSq) return;
    var node = this.pieces[fromSq];
    if (!node) return;
    delete this.pieces[fromSq];
    this.pieces[toSq] = node;
    node.dataset.sq = toSq;
    var p = this.squareToPos(toSq);
    node.style.transform = 'translate(' + (p.col * 100) + '%,' + (p.row * 100) + '%)';
  };

  Board.prototype.highlightLast = function (from, to) {
    this.lastMove = { from: from, to: to };
    for (var i = 0; i < this.squares.length; i++) this.squares[i].classList.remove('sq-last');
    var a = this.squareEl(from), b = this.squareEl(to);
    if (a) a.classList.add('sq-last');
    if (b) b.classList.add('sq-last');
  };

  Board.prototype.squareEl = function (square) {
    var p = this.squareToPos(square);
    if (!p) return null;
    return this.squares[p.row * 8 + p.col];
  };

  /* extra highlight used by the analysis board (best move the player missed) */
  Board.prototype.markSquare = function (square, cls) {
    for (var i = 0; i < this.squares.length; i++) this.squares[i].classList.remove('sq-best');
    if (!square) return;
    var e = this.squareEl(square);
    if (e) e.classList.add(cls || 'sq-best');
  };

  Board.prototype.setCheck = function (square) {
    for (var i = 0; i < this.squares.length; i++) this.squares[i].classList.remove('sq-check');
    if (!square) return;
    var e = this.squareEl(square);
    if (e) e.classList.add('sq-check');
  };

  Board.prototype.clearSelection = function () {
    this.selected = null;
    this.legalTargets = [];
    for (var i = 0; i < this.squares.length; i++) {
      this.squares[i].classList.remove('sq-sel', 'sq-dot', 'sq-cap');
    }
    var nodes = this.pieceLayer.children;
    for (var j = 0; j < nodes.length; j++) nodes[j].classList.remove('pc-sel');
  };

  Board.prototype.select = function (square, moves) {
    var self = this;
    this.clearSelection();
    this.selected = square;
    var sEl = this.squareEl(square);
    if (sEl) sEl.classList.add('sq-sel');
    if (this.pieces[square]) this.pieces[square].classList.add('pc-sel');
    (moves || []).forEach(function (m) {
      var t = self.squareEl(m.to);
      if (!t) return;
      t.classList.add(m.captured || m.flags.indexOf('e') > -1 ? 'sq-cap' : 'sq-dot');
      self.legalTargets.push(m.to);
    });
    this.onSelect(square);
  };

  Board.prototype.setInteractive = function (v) {
    this.interactive = !!v;
    if (!v) this.clearSelection();
    this.host.classList.toggle('not-interactive', !v);
  };

  /* --- pointer handling --- */
  Board.prototype.eventSquare = function (e) {
    var target = e.target;
    while (target && target !== this.host) {
      if (target.dataset && target.dataset.sq) return target.dataset.sq;
      if (target.classList && target.classList.contains('sq')) {
        return this.posToSquare(+target.dataset.col, +target.dataset.row);
      }
      target = target.parentNode;
    }
    return null;
  };

  Board.prototype.onPointerDown = function (e) {
    if (!this.interactive) return;
    var sq = this.eventSquare(e);
    if (!sq) return;
    e.preventDefault();
    var node = this.pieces[sq];

    // second click on a legal target = move
    if (this.selected && this.legalTargets.indexOf(sq) > -1 && sq !== this.selected) {
      this.tryMove(this.selected, sq);
      return;
    }

    if (!node) { this.clearSelection(); return; }
    if (this.opts.canSelect && !this.opts.canSelect(sq, node.dataset.color)) {
      this.clearSelection();
      return;
    }

    if (this.selected === sq) { this.clearSelection(); return; }
    if (this.opts.onPick) this.opts.onPick(sq);

    var moves = this.opts.getMoves ? this.opts.getMoves(sq) : [];
    this.select(sq, moves);

    this.dragState = {
      from: sq,
      startX: e.clientX,
      startY: e.clientY,
      dragging: false,
      node: node
    };
  };

  Board.prototype.onPointerMove = function (e) {
    var d = this.dragState;
    if (!d || !d.node) return;
    if (!d.dragging) {
      if (Math.abs(e.clientX - d.startX) < 5 && Math.abs(e.clientY - d.startY) < 5) return;
      d.dragging = true;
      d.node.classList.add('pc-drag');
      d.node.style.pointerEvents = 'none';
      d.rect = this.pieceLayer.getBoundingClientRect();
    }
    var size = d.rect.width / 8;
    var x = e.clientX - d.rect.left - size / 2;
    var y = e.clientY - d.rect.top - size / 2;
    d.node.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  };

  Board.prototype.onPointerUp = function (e) {
    var d = this.dragState;
    if (!d) return;
    this.dragState = null;
    if (d.dragging) {
      d.node.classList.remove('pc-drag');
      d.node.style.pointerEvents = '';
      var p = this.squareToPos(d.from);
      d.node.style.transform = 'translate(' + (p.col * 100) + '%,' + (p.row * 100) + '%)';
      var target = document.elementFromPoint(e.clientX, e.clientY);
      var sq = null;
      var t = target;
      while (t && t !== this.host) {
        if (t.classList && t.classList.contains('sq')) { sq = this.posToSquare(+t.dataset.col, +t.dataset.row); break; }
        t = t.parentNode;
      }
      if (!sq) sq = this.squareAtPoint(e.clientX, e.clientY);
      if (sq && sq !== d.from) {
        if (this.legalTargets.indexOf(sq) > -1) this.tryMove(d.from, sq);
        else { this.onMove(d.from, sq, { illegal: true }); }
      }
    }
  };

  /* Fallback hit test: map a viewport point to a square using the board box. */
  Board.prototype.squareAtPoint = function (x, y) {
    var r = this.pieceLayer.getBoundingClientRect();
    if (!r.width || !r.height) return null;
    var col = Math.floor((x - r.left) / (r.width / 8));
    var row = Math.floor((y - r.top) / (r.height / 8));
    if (col < 0 || col > 7 || row < 0 || row > 7) return null;
    return this.posToSquare(col, row);
  };

  Board.prototype.tryMove = function (from, to) {
    this.onMove(from, to, {});
  };

  Board.prototype.flashIllegal = function () {
    this.host.classList.add('shake');
    var self = this;
    setTimeout(function () { self.host.classList.remove('shake'); }, 320);
  };

  window.Board = Board;
})();
