/* شطرنج 960 (فيشر) + مفتاح «سحب القطع» — v1
   - توليد ترتيب خلفي عشوائي صحيح (قواعد 960): الفيلان على لونين مختلفين، الملك بين الرخين.
   - تبييت 960 كامل مبني فوق chess.js: الملك يروح g/c والرخ يروح f/d، مع فحص المسار والهجوم.
   - مفتاحين في الإعدادات: «شطرنج 960» (نوع اللعب) و«سحب القطع» (شغال/مقفول).
   كل الربط يتم وقت التشغيل: مفيش تعديل جوه game.js أو board.js. */
(function () {
  'use strict';

  var STD_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var FILES = 'abcdefgh';
  var EMPTY = -1;               // chess.js: EMPTY = -1 (0x88)

  function store(k, dflt) {
    try { var v = window.Store ? Store.get(k) : undefined; return v === undefined || v === null ? dflt : v; }
    catch (e) { return dflt; }
  }
  function put(k, v) { try { window.Store && Store.set(k, v); } catch (e) {} }

  /* =====================================================================
     1) التوليد والتحقق
     ===================================================================== */

  function freeSlots(back) {
    var out = [];
    for (var i = 0; i < 8; i++) if (!back[i]) out.push(i);
    return out;
  }

  /* ترتيب خلفي صحيح: فيل على مربع فاتح وفيل على مربع غامق، ثم وزير، ثم حصانين،
     وآخر ثلاث مربعات رخ–ملك–رخ (فالملك دايماً بين الرخين). */
  function generate(rng) {
    rng = rng || Math.random;
    var back = [null, null, null, null, null, null, null, null];
    var light = [0, 2, 4, 6], dark = [1, 3, 5, 7];
    back[light[Math.floor(rng() * 4)]] = 'b';
    back[dark[Math.floor(rng() * 4)]] = 'b';

    var slots = freeSlots(back);
    back[slots[Math.floor(rng() * slots.length)]] = 'q';

    slots = freeSlots(back);
    back[slots[Math.floor(rng() * slots.length)]] = 'n';
    slots = freeSlots(back);
    back[slots[Math.floor(rng() * slots.length)]] = 'n';

    slots = freeSlots(back).sort(function (a, b) { return a - b; });
    back[slots[0]] = 'r';
    back[slots[1]] = 'k';
    back[slots[2]] = 'r';
    return back.join('');
  }

  /* فحص ترتيب خلفي (حروف صغيرة) على قواعد 960 */
  function validate(back) {
    if (typeof back !== 'string' || back.length !== 8) return false;
    var count = { r: 0, n: 0, b: 0, q: 0, k: 0 };
    var bishops = [], rooks = [], king = -1;
    for (var i = 0; i < 8; i++) {
      var c = back[i];
      if (!Object.prototype.hasOwnProperty.call(count, c)) return false;
      count[c]++;
      if (c === 'b') bishops.push(i);
      if (c === 'r') rooks.push(i);
      if (c === 'k') king = i;
    }
    if (count.r !== 2 || count.n !== 2 || count.b !== 2 || count.q !== 1 || count.k !== 1) return false;
    if (bishops.length !== 2 || bishops[0] % 2 === bishops[1] % 2) return false;  // فيلان على لونين
    if (king < 0 || rooks.length !== 2) return false;
    if (!(rooks[0] < king && king < rooks[1])) return false;                       // الملك بين الرخين
    return true;
  }

  function fenFromBack(back) {
    return back.toLowerCase() + '/pppppppp/8/8/8/8/PPPPPPPP/' +
      back.toUpperCase() + ' w KQkq - 0 1';
  }

  function randomBack() {
    for (var i = 0; i < 100; i++) {
      var b = generate(Math.random);
      if (validate(b)) return b;
    }
    return 'rnbqkbnr';
  }

  function randomFen() { return fenFromBack(randomBack()); }

  /* =====================================================================
     2) قراءة الوضع الابتدائي (مربعات الملك والرخين)
     ===================================================================== */

  function expandRank(r) {
    var out = [];
    for (var i = 0; i < r.length; i++) {
      var c = r[i];
      if (c >= '1' && c <= '8') {
        var n = +c;
        while (n-- > 0) out.push(null);
      } else out.push(c);
    }
    return out.length === 8 ? out : null;
  }

  function sideInfo(rank, color) {
    if (!rank) return null;
    var k = rank.indexOf('k');
    if (k < 0) return null;
    var rooks = [];
    for (var i = 0; i < 8; i++) if (rank[i] === 'r') rooks.push(i);
    var left = null, right = null;
    for (var j = 0; j < rooks.length; j++) {
      if (rooks[j] < k && (left === null || rooks[j] > left)) left = rooks[j];
      if (rooks[j] > k && (right === null || rooks[j] < right)) right = rooks[j];
    }
    var rk = color === 'w' ? '1' : '8';
    return {
      king: FILES[k] + rk,
      q: left === null ? null : FILES[left] + rk,
      k: right === null ? null : FILES[right] + rk
    };
  }

  function startInfo(fen) {
    var info = { w: null, b: null };
    var parts = String(fen || '').trim().split(/\s+/);
    if (parts.length < 4) return info;
    var ranks = parts[0].split('/');
    if (ranks.length !== 8) return info;
    info.b = sideInfo(expandRank(ranks[0]), 'b');
    var wRank = expandRank(ranks[7]);
    if (wRank) wRank = wRank.map(function (x) { return x ? String(x).toLowerCase() : x; });
    info.w = sideInfo(wRank, 'w');
    return info;
  }

  /* هل الموقف ده ترتيب 960 (قطع الصف الأخير في بيوتها، مفيش نقلات)؟ */
  function looksLike960Start(fen) {
    var parts = String(fen || '').trim().split(/\s+/);
    if (parts.length < 4) return false;
    var ranks = parts[0].split('/');
    if (ranks.length !== 8) return false;
    if (ranks[2] !== '8' || ranks[3] !== '8' || ranks[4] !== '8' || ranks[5] !== '8') return false;
    if (ranks[1] !== 'pppppppp' || ranks[6] !== 'PPPPPPPP') return false;
    var back = ranks[7], top = ranks[0];
    if (back === 'RNBQKBNR' && top === 'rnbqkbnr') return false;
    return validate(back.toLowerCase()) && validate(top);
  }

  function initRights(fen, info) {
    var field = String(fen || '').split(/\s+/)[2] || '-';
    return {
      w: { k: field.indexOf('K') > -1 && !!(info.w && info.w.k), q: field.indexOf('Q') > -1 && !!(info.w && info.w.q) },
      b: { k: field.indexOf('k') > -1 && !!(info.b && info.b.k), q: field.indexOf('q') > -1 && !!(info.b && info.b.q) }
    };
  }

  function cloneRights(r) {
    return { w: { k: !!(r && r.w.k), q: !!(r && r.w.q) }, b: { k: !!(r && r.b.k), q: !!(r && r.b.q) } };
  }

  function findKing(chess, color) {
    if (!chess || typeof chess.findPiece !== 'function') return null;
    var list = chess.findPiece({ type: 'k', color: color });
    return list && list.length ? list[0] : null;
  }

  /* =====================================================================
     3) قواعد التبييت في 960
     ===================================================================== */

  function pathClear(chess, a, b, ignore) {
    if (!a || !b || a[1] !== b[1]) return false;
    var fa = FILES.indexOf(a[0]), fb = FILES.indexOf(b[0]);
    if (fa < 0 || fb < 0) return false;
    var lo = Math.min(fa, fb), hi = Math.max(fa, fb);
    for (var f = lo; f <= hi; f++) {
      var sq = FILES[f] + a[1];
      if (ignore.indexOf(sq) > -1) continue;
      if (chess.get(sq)) return false;
    }
    return true;
  }

  /* كل نقلات التبييت القانونية للدور الحالي */
  function castleMoves(chess) {
    var out = [];
    var info = chess.__c960info, rights = chess.__c960rights;
    if (!info || !rights) return out;
    var us = chess.turn(), them = us === 'w' ? 'b' : 'w';
    var side = info[us];
    if (!side || !side.king) return out;

    var kingSq = findKing(chess, us);
    if (!kingSq || kingSq !== side.king) return out;              // الملك اتحرك
    if (chess.isAttacked(kingSq, them)) return out;                // ممنوع التبييت من كش

    ['k', 'q'].forEach(function (f) {
      var rookSq = side[f];
      if (!rookSq || !rights[us][f]) return;
      var rp = chess.get(rookSq);
      if (!rp || rp.type !== 'r' || rp.color !== us) return;       // الرخ مش موجود

      var rank = us === 'w' ? '1' : '8';
      var kingTo = (f === 'k' ? 'g' : 'c') + rank;
      var rookTo = (f === 'k' ? 'f' : 'd') + rank;
      var ignore = [kingSq, rookSq];

      if (!pathClear(chess, kingSq, kingTo, ignore)) return;
      if (!pathClear(chess, rookSq, rookTo, ignore)) return;

      // الملك ما يعديش على مربع مهاجم
      var kf = FILES.indexOf(kingSq[0]), kt = FILES.indexOf(kingTo[0]);
      var step = kt >= kf ? 1 : -1;
      for (var i = kf; ; i += step) {
        var s = FILES[i] + rank;
        if (chess.isAttacked(s, them)) return;
        if (i === kt) break;
      }

      out.push({
        color: us, piece: 'k', from: kingSq,
        to: kingTo === kingSq ? rookSq : kingTo,
        flags: f, san: f === 'k' ? 'O-O' : 'O-O-O',
        c960: { kingFrom: kingSq, kingTo: kingTo, rookFrom: rookSq, rookTo: rookTo }
      });
    });
    return out;
  }

  function applyCastle(chess, c) {
    var us = c.color;
    var snapshot = {
      board: chess._board.slice(),
      kings: { w: chess._kings.w, b: chess._kings.b },
      turn: chess._turn,
      castling: { w: chess._castling.w, b: chess._castling.b },
      ep: chess._epSquare,
      half: chess._halfMoves,
      num: chess._moveNumber,
      hash: chess._hash,
      rights: cloneRights(chess.__c960rights),
      header: { SetUp: chess._header ? chess._header.SetUp : null, FEN: chess._header ? chess._header.FEN : null }
    };
    var mv = {
      color: us, from: c.from, to: c.c960.kingTo, piece: 'k',
      flags: c.flags, san: c.san, c960: c.c960, before: chess.fen()
    };

    chess.remove(c.c960.kingFrom);
    if (c.c960.rookFrom !== c.c960.kingFrom) chess.remove(c.c960.rookFrom);
    chess.put({ type: 'k', color: us }, c.c960.kingTo);
    chess.put({ type: 'r', color: us }, c.c960.rookTo);

    if (chess._header && snapshot.header) {
      chess._header.SetUp = snapshot.header.SetUp;
      chess._header.FEN = snapshot.header.FEN;
    }
    chess._castling[us] = 0;
    chess.__c960rights[us].k = false;
    chess.__c960rights[us].q = false;
    chess._epSquare = EMPTY;
    chess._halfMoves++;
    if (us === 'b') chess._moveNumber++;
    chess._turn = us === 'w' ? 'b' : 'w';
    mv.after = chess.fen();

    chess._history.push({
      move: mv,
      kings: { b: chess._kings.b, w: chess._kings.w },
      turn: chess._turn,
      castling: { b: chess._castling.b, w: chess._castling.w },
      epSquare: chess._epSquare,
      halfMoves: chess._halfMoves,
      moveNumber: chess._moveNumber,
      __c960: snapshot
    });
    try { chess._incPositionCount(); } catch (e) {}
    return mv;
  }

  function rightsField(chess) {
    var info = chess.__c960info, r = chess.__c960rights;
    if (!info || !r) return '-';
    var s = '';
    ['w', 'b'].forEach(function (us) {
      var side = info[us];
      if (!side || !side.king) return;
      if (findKing(chess, us) !== side.king) return;          // الملك ساب مربعه: الحقوق راحت
      ['k', 'q'].forEach(function (f) {
        if (!r[us][f] || !side[f]) return;
        var p = chess.get(side[f]);
        if (!p || p.type !== 'r' || p.color !== us) return;
        s += us === 'w' ? f.toUpperCase() : f;
      });
    });
    return s || '-';
  }

  /* =====================================================================
     4) تركيب قواعد 960 على نسخة chess.js
     ===================================================================== */

  function patchChess(chess) {
    if (!chess || chess.__c960) return chess;
    var fen0 = chess.fen();
    chess.__c960 = true;
    chess.__c960info = startInfo(fen0);
    chess.__c960rights = initRights(fen0, chess.__c960info);

    var origMoves = chess.moves;
    var origMove = chess.move;
    var origUndo = chess.undo;
    var origFen = chess.fen;
    var origLoad = chess.load;
    var origHistory = chess.history;
    var origPgn = chess.pgn;

    chess.load = function (fen, opts) {
      var res = origLoad.call(this, fen, opts);
      this.__c960info = startInfo(fen);
      this.__c960rights = initRights(fen, this.__c960info);
      return res;
    };

    chess.fen = function (opts) {
      var f = origFen.call(this, opts);
      if (!this.__c960) return f;
      var parts = f.split(' ');
      if (parts.length < 4) return f;
      parts[2] = rightsField(this);
      return parts.join(' ');
    };

    chess.moves = function (opts) {
      var o = opts || {};
      var res = origMoves.call(this, o);
      if (!this.__c960) return res;
      var verbose = !!o.verbose;
      var out = [], i;
      for (i = 0; i < res.length; i++) {
        var m = res[i];
        if (verbose) {
          var fl = String(m.flags || '');
          if (fl.indexOf('k') > -1 || fl.indexOf('q') > -1) continue;   // تبييت chess.js القياسي: نشيله
        } else if (m === 'O-O' || m === 'O-O-O') continue;
        out.push(m);
      }
      var us = this.turn();
      var info = this.__c960info;
      if (o.square && !(info && info[us] && info[us].king === o.square)) return out;
      var list = castleMoves(this);
      for (i = 0; i < list.length; i++) out.push(verbose ? list[i] : list[i].san);
      return out;
    };

    chess.move = function (m, o) {
      if (this.__c960 && m && typeof m === 'object' && typeof m.from === 'string' && typeof m.to === 'string') {
        var list = castleMoves(this);
        for (var i = 0; i < list.length; i++) {
          var c = list[i];
          if (c.c960.kingFrom !== m.from) continue;
          if (m.to === c.c960.kingTo || m.to === c.c960.rookFrom || m.to === m.from) {
            return applyCastle(this, c);
          }
        }
      }
      var prev = cloneRights(this.__c960rights);
      var mv = origMove.call(this, m, o);
      if (mv && this.__c960) {
        var us = mv.color, them = us === 'w' ? 'b' : 'w';
        var info = this.__c960info;
        if (mv.piece === 'k') { this.__c960rights[us].k = false; this.__c960rights[us].q = false; }
        else if (mv.piece === 'r' && info && info[us]) {
          if (mv.from === info[us].k) this.__c960rights[us].k = false;
          if (mv.from === info[us].q) this.__c960rights[us].q = false;
        }
        if (mv.captured === 'r' && info && info[them]) {
          if (mv.to === info[them].k) this.__c960rights[them].k = false;
          if (mv.to === info[them].q) this.__c960rights[them].q = false;
        }
        var entry = this._history[this._history.length - 1];
        if (entry) {
          entry.__prevRights = prev;
          if (entry.move && mv.san) entry.move.san = mv.san;
          entry.__pretty = mv;
        }
      }
      return mv;
    };

    /* chess.js's own history() replays the game through _undoMove/_makeMove,
       and a 960 castle is not a move those two know. We keep every SAN as it is
       played and read the list straight out of the stack instead. */
    chess.history = function (opts) {
      if (!this.__c960) return origHistory.apply(this, arguments);
      var verbose = !!(opts && opts.verbose);
      var out = [];
      for (var i = 0; i < this._history.length; i++) {
        var e = this._history[i];
        if (!e || !e.move) continue;
        out.push(verbose ? (e.__pretty || e.move) : (e.move.san || ''));
      }
      return out;
    };

    chess.pgn = function (opts) {
      if (!this.__c960) return origPgn.apply(this, arguments);
      var lines = [], h = this._header || {};
      Object.keys(h).forEach(function (k) {
        if (h[k] != null && h[k] !== '') lines.push('[' + k + ' "' + h[k] + '"]');
      });
      lines.push('');
      var mv = this.history();
      for (var i = 0; i < mv.length; i += 2) {
        lines.push((i / 2 + 1) + '. ' + mv[i] + (mv[i + 1] ? ' ' + mv[i + 1] : ''));
      }
      return lines.join('\n');
    };

    chess.undo = function () {
      var top = this._history[this._history.length - 1];
      if (top && top.__c960) {
        this._history.pop();
        var s = top.__c960;
        this._board = s.board.slice();
        this._kings = { w: s.kings.w, b: s.kings.b };
        this._turn = s.turn;
        this._castling = { w: s.castling.w, b: s.castling.b };
        this._epSquare = s.ep;
        this._halfMoves = s.half;
        this._moveNumber = s.num;
        this._hash = s.hash;
        this.__c960rights = cloneRights(s.rights);
        return top.move;
      }
      var prev = top && top.__prevRights ? top.__prevRights : null;
      var res = origUndo.call(this);
      if (prev) this.__c960rights = cloneRights(prev);
      return res;
    };

    return chess;
  }

  /* =====================================================================
     5) لفّ Game: نختار الوضع الابتدائي ونركّب القواعد
     ===================================================================== */

  function decide960(cfg) {
    if (!cfg) return false;
    if (cfg.chess960 === true) return true;
    var fen = cfg.startFen;
    if (fen && looksLike960Start(fen)) return true;              // استكمال/إعادة ماتش 960 محفوظ
    var mode = cfg.mode || 'open';
    if (mode !== 'open' && mode !== 'stage') return false;       // الصحاب والأونلاين زي ما هما
    if (store('chess960', false) !== true) return false;
    if (fen && fen !== STD_FEN) return false;                    // مرحلة بموقف جاهز: تسيب موقفها
    if (!fen || fen === STD_FEN) cfg.startFen = randomFen();
    return true;
  }

  var OrigGame = window.Game;
  if (OrigGame) {
    function Game960(opts) {
      opts = opts || {};
      var cfg = opts.cfg || {};
      var use = decide960(cfg);
      OrigGame.call(this, opts);
      if (use) {
        patchChess(this.chess);
        this.__c960 = true;
        this.chess960 = true;
        put('c960Active', true);
      } else {
        put('c960Active', false);
      }
    }
    Game960.prototype = OrigGame.prototype;
    Game960.prototype.constructor = Game960;
    window.Game = Game960;
  }

  /* =====================================================================
     5ب) المحرك: Stockfish بيرفض FEN فيه حقوق تبييت على مربعات مش e1/a1/h1،
     فبنديله نفس الوضع بحقوق مقفولة. القطع بتلعب عادي، والبوت ما يبيّتش في 960.
     ===================================================================== */

  if (window.Engine) {
    var stripCastling = function (fen) {
      var p = String(fen || '').split(/\s+/);
      if (p.length < 4) return fen;
      if (p[2] === '-') return fen;
      p[2] = '-';
      return p.join(' ');
    };
    var engineFen = function (o) {
      if (!o || !o.fen) return o;
      if (store('c960Active', false) !== true) return o;
      var copy = {};
      for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) copy[k] = o[k];
      copy.fen = stripCastling(o.fen);
      return copy;
    };
    if (typeof Engine.getMove === 'function') {
      var origGetMove = Engine.getMove;
      Engine.getMove = function (o) { return origGetMove.call(this, engineFen(o)); };
    }
    if (typeof Engine.bestMove === 'function') {
      var origBest = Engine.bestMove;
      Engine.bestMove = function (fen, depth) { return origBest.call(this, stripCastling(fen), depth); };
    }
  }

  /* =====================================================================
     6) رسم التبييت 960 على الرقعة (الملك والرخ كل واحد لمربعه)
     ===================================================================== */

  if (window.Board && Board.prototype) {
    var origAnimate = Board.prototype.animateMove;

    Board.prototype.animateMove = function (move) {
      if (!move || !move.c960) return origAnimate.apply(this, arguments);
      var k = move.c960;
      var self = this;
      var kingNode = this.pieces[k.kingFrom];
      var rookNode = this.pieces[k.rookFrom];
      delete this.pieces[k.kingFrom];
      if (k.rookFrom !== k.kingFrom) delete this.pieces[k.rookFrom];

      function settle(node, sq, type) {
        if (!node) { self.place(sq, type, move.color, false); return; }
        self.pieces[sq] = node;
        node.dataset.sq = sq;
        var p = self.squareToPos(sq);
        node.style.transform = 'translate(' + (p.col * 100) + '%,' + (p.row * 100) + '%)';
        node.classList.add('pc-moved');
        setTimeout(function () { node.classList.remove('pc-moved'); }, 260);
      }
      settle(kingNode, k.kingTo, 'k');
      settle(rookNode, k.rookTo, 'r');

      this.clearSelection();
      this.highlightLast(k.kingFrom, k.kingTo);
    };
  }

  /* =====================================================================
     7) مفتاح «سحب القطع» + معاينة المربع تحت الإصبع أثناء السحب
     ===================================================================== */

  if (window.Board && Board.prototype) {
    var origMove2 = Board.prototype.onPointerMove;

    Board.prototype.onPointerMove = function (e) {
      if (store('drag', true) === false) return;         // السحب مقفول: الضغط-الضغط بس
      var r = origMove2.apply(this, arguments);
      // معاينة المربع اللي تحت الإصبع/الماوس
      var d = this.dragState;
      if (d && d.dragging) {
        var sq = this.squareAtPoint(e.clientX, e.clientY);
        if (this.__hoverSq !== sq) {
          if (this.__hoverSq) {
            var old = this.squareEl(this.__hoverSq);
            if (old) old.classList.remove('sq-over', 'sq-over-bad');
          }
          this.__hoverSq = sq;
          if (sq) {
            var el = this.squareEl(sq);
            if (el) {
              var ok = this.legalTargets.indexOf(sq) > -1;
              el.classList.add(ok ? 'sq-over' : 'sq-over-bad');
            }
          }
        }
      }
      return r;
    };

    var origUp = Board.prototype.onPointerUp;
    Board.prototype.onPointerUp = function () {
      if (this.__hoverSq) {
        var el = this.squareEl(this.__hoverSq);
        if (el) el.classList.remove('sq-over', 'sq-over-bad');
        this.__hoverSq = null;
      }
      return origUp.apply(this, arguments);
    };

    var origClear = Board.prototype.clearSelection;
    Board.prototype.clearSelection = function () {
      if (this.__hoverSq) {
        var el = this.squareEl(this.__hoverSq);
        if (el) el.classList.remove('sq-over', 'sq-over-bad');
        this.__hoverSq = null;
      }
      return origClear.apply(this, arguments);
    };
  }

  /* =====================================================================
     8) واجهة الإعدادات + اختيار نوع اللعب
     ===================================================================== */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function settingsCard() {
    var on960 = store('chess960', false) === true;
    var dragOn = store('drag', true) !== false;
    var box = document.createElement('div');
    box.className = 'set-group c960-group';
    box.setAttribute('data-c960-card', '1');
    box.innerHTML =
      '<div class="set-row"><div class="set-lab">شطرنج 960 (فيشر)</div>' +
      '<label class="switch"><input type="checkbox" id="c960Toggle"' + (on960 ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="set-hint">نوع لعب جديد: ترتيب قطع خلفي عشوائي صحيح — الفيلان على لونين مختلفين والملك بين الرخين. يشتغل في اللعب الحر والمراحل وأمام البوت.</div>' +
      '<div class="set-row"><div class="set-lab">سحب القطع</div>' +
      '<label class="switch"><input type="checkbox" id="c960Drag"' + (dragOn ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="set-hint">تسحب القطعة بإصبعك أو بالماوس وتفلتها على المربع الهدف، والمربعات المسموحة تبان أثناء السحب. لو قفلته، تنقل بالضغط مرتين.</div>';

    box.querySelector('#c960Toggle').addEventListener('change', function () {
      put('chess960', this.checked);
      if (window.Sound && Sound.click) Sound.click();
      syncTypeRow();
      if (window.App && App.toast) App.toast(this.checked ? 'شطرنج 960 شغال' : 'رجعت للشطرنج العادي');
    });
    box.querySelector('#c960Drag').addEventListener('change', function () {
      put('drag', this.checked);
      if (window.Sound && Sound.click) Sound.click();
      if (window.App && App.toast) App.toast(this.checked ? 'سحب القطع شغال' : 'سحب القطع مقفول');
    });
    return box;
  }

  function syncTypeRow() {
    var row = document.getElementById('c960TypeRow');
    if (!row) return;
    var on = store('chess960', false) === true;
    row.querySelectorAll('.chip').forEach(function (b) {
      b.classList.toggle('on', (b.dataset.type === '960') === on);
    });
  }

  function typeRow() {
    var on = store('chess960', false) === true;
    var box = document.createElement('div');
    box.className = 'set-row col c960-type';
    box.setAttribute('data-c960-type', '1');
    box.innerHTML =
      '<div class="set-lab">نوع اللعب</div>' +
      '<div class="chip-row" id="c960TypeRow" style="margin-top:10px;margin-bottom:0">' +
      '<button class="chip' + (on ? '' : ' on') + '" data-type="std">شطرنج عادي</button>' +
      '<button class="chip' + (on ? ' on' : '') + '" data-type="960">شطرنج 960</button>' +
      '</div>' +
      '<div class="set-hint">شطرنج 960 يبدأ بترتيب عشوائي صحيح كل ماتش.</div>';
    box.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        put('chess960', b.dataset.type === '960');
        if (window.Sound && Sound.click) Sound.click();
        syncTypeRow();
      });
    });
    return box;
  }

  function decorate() {
    var view = document.getElementById('view');
    if (!view) return;

    // صفحة الإعدادات
    var pages = view.querySelectorAll('.page.settings');
    for (var i = 0; i < pages.length; i++) {
      var p = pages[i];
      if (p.querySelector('[data-c960-card]')) continue;
      var group = p.querySelector('.set-group');
      if (!group) continue;
      p.appendChild(settingsCard());
    }

    // صفحة بدء ماتش البوت
    var start = view.querySelector('#btnStart');
    if (start && !view.querySelector('[data-c960-type]')) {
      var host = start.closest ? start.closest('.setup-actions') : null;
      var row = typeRow();
      if (host && host.parentNode) host.parentNode.insertBefore(row, host);
      else {
        var pg = view.querySelector('.page');
        if (pg) pg.appendChild(row);
      }
    }

    // شارة 960 على صفحة الماتش (فوق الرقعة، وبتظهر على الموبايل كمان)
    var wrapB = view.querySelector('.game-page .board-wrap');
    var head = view.querySelector('.game-page .side-head');
    var is960 = !!(window.Play && Play.game && Play.game.__c960);
    if (wrapB && is960 && !wrapB.querySelector('.c960-badge')) {
      var badge = document.createElement('span');
      badge.className = 'c960-badge c960-corner';
      badge.textContent = '960';
      badge.title = 'شطرنج 960 (فيشر)';
      wrapB.appendChild(badge);
    }
    if (head && !is960) {
      var old = head.querySelector('.c960-badge');
      if (old) old.remove();
    }
  }

  function watch() {
    var view = document.getElementById('view');
    if (!view) return;
    if (window.MutationObserver) {
      var mo = new MutationObserver(function () { decorate(); });
      mo.observe(view, { childList: true, subtree: true });
    }
    decorate();
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watch);
    else watch();
  }

  // شارة 960 بعد كل تحديث للماتش
  if (window.Play && typeof Play.refresh === 'function') {
    var origRefresh = Play.refresh;
    Play.refresh = function () {
      var r = origRefresh.apply(this, arguments);
      try { decorate(); } catch (e) {}
      return r;
    };
  }

  /* أي نسخة chess.js تبدأ من ترتيب 960 (تحليل/إعادة ماتش/المحرك) تاخد القواعد كمان */

  if (window.Chess) {
    var OrigChess = window.Chess;
    function Chess960(fen, opts) {
      var inst = new OrigChess(fen, opts);
      if (looksLike960Start(inst.fen())) patchChess(inst);
      return inst;
    }
    Chess960.prototype = OrigChess.prototype;
    window.Chess = Chess960;
  }

  window.Chess960 = {
    generate: generate,
    validate: validate,
    fenFromBack: fenFromBack,
    randomBack: randomBack,
    randomFen: randomFen,
    patch: patchChess,
    is960: function () { return store('c960Active', false) === true; }
  };
})();
