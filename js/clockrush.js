/* «ضد الساعة» — تدريب على السرعة: نقلة كل كام ثانية.

   اللاعب بيلعب ضد بوت الموقع، وكل نقلة عليها عدّاد (٢ / ٣ / ٥ / ١٠ ثواني).
   نقلة في الوقت = صح، والوقت لما يخلص بيحصل واحد من اتنين حسب اختياره:
   «اخسر النقلة» — الموقع بيلعب نقلة قانونية مكانه والجولة بتكمل، أو
   «اخسر الجولة» — الجولة بتخلص على طول. في الآخر نتيجة واضحة:
   كام نقلة صح، كام خطأ، أطول سلسلة، وأسرع نقلة.

   الملف مستقل: الرقعة من js/board.js والمحرك من js/engine.js والصوت من
   js/sound.js، والنصوص جواه (مصري + إنجليزي)، والصفحات بتتزرع بلَفّ
   Extras.owns / Extras.render وقت التشغيل — زي js/learnsuite.js.
   التدريب مابيسجّلش في سجل المباريات ولا في النقاط ولا في الإحصائيات. */
(function () {
  'use strict';

  var KEY = 'shab7maser_cr_v1';
  var ROUTES = { clockrush: 1 };
  var SECS = [2, 3, 5, 10];
  var TARGETS = [10, 20, 30, 0];

  var UI = {
    eg: {
      nav: 'ضد الساعة',
      homeDesc: 'نقلة كل كام ثانية — عدّاد وصوت، ونتيجة في الآخر',
      title: 'ضد الساعة',
      sub: 'تدريب على السرعة: لازم تلعب نقلة قبل ما العدّاد يخلص. اختار الوقت، وشوف في الآخر كام نقلة صح وكام خطأ.',
      secTitle: 'الوقت لكل نقلة',
      modeTitle: 'لو الوقت خلص',
      modeMove: 'اخسر النقلة',
      modeRound: 'اخسر الجولة',
      modeMoveD: 'الموقع بيلعب نقلة قانونية مكانك والجولة بتكمل.',
      modeRoundD: 'الجولة بتخلص على طول والنتيجة بتظهر.',
      levelTitle: 'الخصم',
      targetTitle: 'عدد النقلات',
      targetOpen: 'مفتوح',
      start: 'ابدأ',
      bestTitle: 'أحسن نتيجة',
      bestNone: 'لسه مالعبتش',
      bestLine: '{ok} صح / {bad} خطأ',
      hint: 'أي نقلة قانونية في الوقت = صح. العدّاد بيقف وانت مستني الخصم، وبيرجع يشتغل أول ما الدور يرجعلك.',
      back: 'رجوع',
      yourTurn: 'دورك — العب قبل ما العدّاد يخلص',
      thinking: 'الخصم بيلعب…',
      autoMove: 'الوقت خلص — الموقع لعب نقلة مكانك',
      timeout: 'الوقت خلص',
      okLab: 'صح',
      badLab: 'خطأ',
      streakLab: 'سلسلة',
      perMove: 'لكل نقلة',
      stop: 'خلاص — النتيجة',
      quit: 'رجوع',
      resTitle: 'نتيجة الجولة',
      resOk: 'نقلة صح',
      resBad: 'أخطاء',
      resStreak: 'أطول سلسلة',
      resFast: 'أسرع نقلة',
      resAvg: 'متوسط النقلة',
      again: 'تاني',
      setup: 'تغيير الإعدادات',
      newBest: 'أحسن نتيجة لحد دلوقتي!',
      whyTarget: 'خلصت النقلات اللي طلبتها.',
      whyTimeout: 'الوقت خلص والجولة خلصت.',
      whyMateWin: 'كش مات — كسبت الخصم.',
      whyMateLose: 'كش مات عليك.',
      whyDraw: 'الجولة انتهت بتعادل.',
      whyStop: 'انت وقفت الجولة.',
      movesN: '{n} نقلة',
      open: 'مفتوح',
      secN: '{n} ثانية',
      of: 'من',
      tooFast: 'معلش، ابدأ من الأول',
      needEngine: 'المحرك بيحمّل…',
      none: '—'
    },
    en: {
      nav: 'Against the clock',
      homeDesc: 'A move every few seconds — a counter, a sound, and a result at the end',
      title: 'Against the clock',
      sub: 'A speed drill: play a move before the counter runs out. Pick the time, then see how many moves were in time and how many were missed.',
      secTitle: 'Time per move',
      modeTitle: 'If the time runs out',
      modeMove: 'Lose the move',
      modeRound: 'Lose the round',
      modeMoveD: 'The site plays a legal move for you and the round goes on.',
      modeRoundD: 'The round ends right there and the result shows.',
      levelTitle: 'Opponent',
      targetTitle: 'Number of moves',
      targetOpen: 'Open',
      start: 'Start',
      bestTitle: 'Best result',
      bestNone: 'Nothing played yet',
      bestLine: '{ok} in time / {bad} missed',
      hint: 'Any legal move in time counts. The counter stops while the opponent is to move and restarts when it is your turn again.',
      back: 'Back',
      yourTurn: 'Your move — before the counter runs out',
      thinking: 'The opponent is moving…',
      autoMove: 'Time ran out — a move was played for you',
      timeout: 'Time ran out',
      okLab: 'In time',
      badLab: 'Missed',
      streakLab: 'Streak',
      perMove: 'per move',
      stop: 'Done — the result',
      quit: 'Back',
      resTitle: 'Round result',
      resOk: 'moves in time',
      resBad: 'missed',
      resStreak: 'Longest streak',
      resFast: 'Fastest move',
      resAvg: 'Average move',
      again: 'Again',
      setup: 'Change the setup',
      newBest: 'Your best result yet!',
      whyTarget: 'You played all the moves you asked for.',
      whyTimeout: 'Time ran out and the round ended.',
      whyMateWin: 'Checkmate — you beat the bot.',
      whyMateLose: 'Checkmate against you.',
      whyDraw: 'The round ended in a draw.',
      whyStop: 'You stopped the round.',
      movesN: '{n} moves',
      open: 'Open',
      secN: '{n} seconds',
      of: 'of',
      tooFast: 'Start again',
      needEngine: 'The engine is loading…',
      none: '—'
    }
  };

  function lang() {
    var l = (window.I18N && window.I18N.getLang) ? window.I18N.getLang() : 'ar';
    return (l === 'ar' || l === 'eg') ? 'eg' : 'en';
  }
  function t(key, params) {
    var d = UI[lang()] || UI.eg;
    var s = d[key];
    if (s == null) s = UI.en[key];
    if (s == null) return key;
    if (params) s = s.replace(/\{(\w+)\}/g, function (m, k) { return params[k] != null ? params[k] : m; });
    return s;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function h(html) {
    var d = document.createElement('div');
    d.innerHTML = html.trim();
    return d.firstElementChild;
  }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function go(hash) { if (window.App && App.go) App.go(hash); }
  function fmtSec(ms) {
    var s = Math.max(0, ms) / 1000;
    return (Math.round(s * 10) / 10).toFixed(1);
  }
  function levelName(n) {
    if (window.I18N && I18N.t) {
      try { return I18N.t('level.' + n); } catch (e) {}
    }
    return 'L' + n;
  }

  /* ---------------- الإعدادات المحفوظة ---------------- */
  function loadCfg() {
    var d = null;
    try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { d = null; }
    if (!d || typeof d !== 'object') d = {};
    return {
      sec: SECS.indexOf(+d.sec) >= 0 ? +d.sec : 3,
      mode: d.mode === 'round' ? 'round' : 'move',
      level: (+d.level >= 1 && +d.level <= 6) ? +d.level : 3,
      target: TARGETS.indexOf(+d.target) >= 0 ? +d.target : 20,
      best: (d.best && typeof d.best === 'object') ? d.best : {},
      rounds: +d.rounds || 0
    };
  }
  function saveCfg(c) {
    try { window.localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
  }
  function bestKey(sec, mode) { return sec + '-' + mode; }

  /* ---------------- صفحة الإعداد ---------------- */
  var state = { round: null, timer: null };

  function renderSetup() {
    var cfg = loadCfg();
    var wrap = h('<div class="page cr-page">' +
      '<div class="cr-head"><h2>' + esc(t('title')) + '</h2></div>' +
      '<p class="cr-sub">' + esc(t('sub')) + '</p>' +
      '<div class="cr-main">' +
      '  <div class="cr-card">' +
      '    <h3>' + esc(t('secTitle')) + '</h3>' +
      '    <div class="cr-chips" id="chSec"></div>' +
      '    <h3>' + esc(t('modeTitle')) + '</h3>' +
      '    <div class="cr-chips" id="chMode"></div>' +
      '    <p class="cr-hint" id="modeHint"></p>' +
      '    <h3>' + esc(t('levelTitle')) + '</h3>' +
      '    <div class="cr-chips" id="chLevel"></div>' +
      '    <h3>' + esc(t('targetTitle')) + '</h3>' +
      '    <div class="cr-chips" id="chTarget"></div>' +
      '    <div class="cr-go"><button class="btn primary big" id="bStart">' + esc(t('start')) + '</button></div>' +
      '    <p class="cr-hint">' + esc(t('hint')) + '</p>' +
      '  </div>' +
      '  <div class="cr-card">' +
      '    <h3>' + esc(t('bestTitle')) + '</h3>' +
      '    <div class="cr-best" id="bestBox"></div>' +
      '  </div>' +
      '</div>');
    document.getElementById('view').appendChild(wrap);
    var q = function (id) { return wrap.querySelector('#' + id); };

    function chips(host, items, cur, onPick) {
      host.innerHTML = '';
      items.forEach(function (it) {
        var b = h('<button class="cr-chip' + (it.v === cur ? ' on' : '') + '">' + esc(it.label) + '</button>');
        b.addEventListener('click', function () {
          click();
          host.querySelectorAll('.cr-chip').forEach(function (x) { x.classList.toggle('on', x === b); });
          onPick(it.v);
        });
        host.appendChild(b);
      });
    }

    function paintBest() {
      var box = q('bestBox');
      var c = loadCfg();
      var rows = '';
      SECS.forEach(function (s) {
        var a = c.best[bestKey(s, 'move')], b = c.best[bestKey(s, 'round')];
        if (!a && !b) return;
        var line = '';
        if (a) line += t('bestLine', { ok: a.ok, bad: a.bad }) + ' (' + t('modeMove') + ')';
        if (b) line += (line ? ' · ' : '') + t('bestLine', { ok: b.ok, bad: b.bad }) + ' (' + t('modeRound') + ')';
        rows += '<div class="cr-best-row"><span class="s">' + esc(t('secN', { n: s })) + '</span><b>' + esc(line) + '</b></div>';
      });
      box.innerHTML = rows || ('<div class="cr-best-row none"><b>' + esc(t('bestNone')) + '</b></div>');
    }

    function paintModeHint() {
      q('modeHint').textContent = cfg.mode === 'round' ? t('modeRoundD') : t('modeMoveD');
    }

    chips(q('chSec'), SECS.map(function (s) { return { v: s, label: t('secN', { n: s }) }; }), cfg.sec, function (v) {
      cfg.sec = v; saveCfg(cfg);
    });
    chips(q('chMode'), [{ v: 'move', label: t('modeMove') }, { v: 'round', label: t('modeRound') }], cfg.mode, function (v) {
      cfg.mode = v; saveCfg(cfg); paintModeHint();
    });
    chips(q('chLevel'), [1, 2, 3, 4, 5, 6].map(function (n) { return { v: n, label: levelName(n) }; }), cfg.level, function (v) {
      cfg.level = v; saveCfg(cfg);
    });
    chips(q('chTarget'), TARGETS.map(function (n) {
      return { v: n, label: n ? t('movesN', { n: n }) : t('targetOpen') };
    }), cfg.target, function (v) {
      cfg.target = v; saveCfg(cfg);
    });
    paintModeHint();
    paintBest();

    q('bStart').addEventListener('click', function () {
      click();
      saveCfg(cfg);
      go('#/clockrush/play');
    });
  }

  /* ---------------- الجولة ---------------- */
  function stopTimer() {
    if (state.timer) { clearInterval(state.timer); state.timer = null; }
  }
  function teardown() {
    stopTimer();
    if (state.round && state.round.board) { try { state.round.board.destroy(); } catch (e) {} }
    state.round = null;
  }

  function renderPlay() {
    var cfg = loadCfg();
    var wrap = h('<div class="page cr-page">' +
      '<div class="cr-head"><button class="cr-back" id="bBack">← ' + esc(t('quit')) + '</button>' +
      '  <h2>' + esc(t('title')) + '</h2></div>' +
      '<div class="cr-playmain">' +
      '  <div class="cr-boardcol">' +
      '    <div class="cr-hud" id="crHud">' +
      '      <div class="cr-num" id="crNum"><b id="crNumVal">0.0</b><em>' + esc(t('perMove')) + '</em></div>' +
      '      <div class="cr-track" id="crTrack"><i id="crFill"></i></div>' +
      '      <div class="cr-mini">' +
      '        <span class="hot"><b id="crOk">0</b>' + esc(t('okLab')) + '</span>' +
      '        <span class="cold"><b id="crBad">0</b>' + esc(t('badLab')) + '</span>' +
      '        <span><b id="crStreak">0</b>' + esc(t('streakLab')) + '</span>' +
      '      </div>' +
      '    </div>' +
      '    <div class="cr-board"><div id="crBoard" class="board-host"></div></div>' +
      '    <div class="cr-turn" id="crTurn"></div>' +
      '  </div>' +
      '  <div class="cr-side">' +
      '    <div class="cr-card">' +
      '      <div class="cr-info">' +
      '        <div><span>' + esc(t('secTitle')) + '</span><b>' + esc(t('secN', { n: cfg.sec })) + '</b></div>' +
      '        <div><span>' + esc(t('modeTitle')) + '</span><b>' + esc(cfg.mode === 'round' ? t('modeRound') : t('modeMove')) + '</b></div>' +
      '        <div><span>' + esc(t('levelTitle')) + '</span><b>' + esc(levelName(cfg.level)) + '</b></div>' +
      '        <div><span>' + esc(t('targetTitle')) + '</span><b>' + esc(cfg.target ? t('movesN', { n: cfg.target }) : t('targetOpen')) + '</b></div>' +
      '      </div>' +
      '      <div class="cr-actions">' +
      '        <button class="btn" id="bStop">' + esc(t('stop')) + '</button>' +
      '      </div>' +
      '    </div>' +
      '    <div id="resBox"></div>' +
      '  </div>' +
      '</div>');
    document.getElementById('view').appendChild(wrap);
    var q = function (id) { return wrap.querySelector('#' + id); };

    var R = {
      cfg: cfg,
      chess: new Chess(),
      perMs: cfg.sec * 1000,
      mode: cfg.mode,
      level: cfg.level,
      target: cfg.target,
      ok: 0, bad: 0, streak: 0, bestStreak: 0, times: [],
      over: false, active: false, paused: false,
      deadline: 0, lastWhole: null,
      board: null, engineFailed: false
    };
    state.round = R;

    var board = new Board(q('crBoard'), {
      orientation: 'w',
      canSelect: function (sq, color) {
        if (R.over || R.paused || !R.active) return false;
        return R.chess.turn() === 'w' && color === 'w';
      },
      getMoves: function (sq) { return R.chess.moves({ square: sq, verbose: true }); },
      onMove: function (from, to, meta) {
        if (R.over || R.paused) return;
        if (meta && meta.illegal) { if (window.Sound) Sound.illegal(); return; }
        userMove(from, to);
      }
    });
    R.board = board;
    board.setPosition(R.chess);

    function turnMsg(msg, good) {
      var el = q('crTurn');
      el.textContent = msg || '';
      el.classList.toggle('go', !!good);
    }
    function counters() {
      q('crOk').textContent = R.ok;
      q('crBad').textContent = R.bad;
      q('crStreak').textContent = R.streak;
    }
    function moveSound(mv) {
      if (!window.Sound) return;
      if (mv.captured) Sound.capture(); else Sound.move();
      if (R.chess.inCheck()) Sound.check();
    }
    function hudFlash(cls) {
      var el = q('crHud');
      el.classList.remove('hit', 'miss');
      void el.offsetWidth;
      el.classList.add(cls);
    }

    /* ---------- العدّاد ---------- */
    function paintClock(left) {
      var pct = Math.max(0, Math.min(1, left / R.perMs));
      q('crNumVal').textContent = fmtSec(left);
      q('crFill').style.width = (pct * 100) + '%';
      var num = q('crNum'), tr = q('crTrack');
      var warn = pct <= 0.5, danger = pct <= 0.22;
      num.classList.toggle('warn', warn && !danger);
      num.classList.toggle('danger', danger);
      tr.classList.toggle('warn', warn && !danger);
      tr.classList.toggle('danger', danger);
    }

    function tick() {
      var R2 = state.round;
      if (!R2 || R2 !== R || R.over || !R.active) return;
      var left = R.deadline - Date.now();
      if (left < 0) left = 0;
      paintClock(left);
      var whole = Math.ceil(left / 1000);
      if (whole !== R.lastWhole) {
        R.lastWhole = whole;
        if (whole >= 1 && whole <= 3 && window.Sound) Sound.clockTick(whole);
      }
      if (left <= 0) {
        R.active = false;
        stopTimer();
        onTimeout();
      }
    }

    function arm() {
      if (R.over) return;
      R.deadline = Date.now() + R.perMs;
      R.active = true;
      R.lastWhole = null;
      paintClock(R.perMs);
      turnMsg(t('yourTurn'), true);
      if (window.Sound) Sound.clockTick(10);   /* نبضة خفيفة: دورك بدأ */
      stopTimer();
      state.timer = setInterval(tick, 50);
    }

    /* ---------- نقلات اللاعب ---------- */
    function userMove(from, to) {
      if (R.over || R.paused || !R.active) return;
      if (R.chess.turn() !== 'w') return;
      var promo = R.chess.moves({ square: from, verbose: true }).filter(function (m) {
        return m.to === to && m.promotion;
      });
      if (promo.length && window.Play && Play.pickPromotion) {
        /* اختيار القطعة بياخد ثانية: العدّاد بيتجمّد ويرجع باللي فاضل بالظبط */
        var leftMs = Math.max(400, R.deadline - Date.now());
        R.active = false;
        stopTimer();
        board.setInteractive(false);
        Play.pickPromotion('w', function (pc) {
          if (R.over) return;
          board.setInteractive(true);
          if (!pc) {
            board.setPosition(R.chess);
            R.deadline = Date.now() + leftMs;
            R.active = true;
            state.timer = setInterval(tick, 50);
            paintClock(leftMs);
            return;
          }
          R.deadline = Date.now() + leftMs;
          R.active = true;
          applyPlayer(from, to, pc);
        });
        return;
      }
      applyPlayer(from, to, null);
    }

    function applyPlayer(from, to, promo) {
      var used = R.deadline ? Math.max(0, Math.min(R.perMs, Date.now() - (R.deadline - R.perMs))) : 0;
      var mv = null;
      try { mv = R.chess.move({ from: from, to: to, promotion: promo || 'q' }); } catch (e) { mv = null; }
      if (!mv) { board.flashIllegal(); if (window.Sound) Sound.illegal(); return; }
      R.active = false;
      stopTimer();
      board.animateMove(mv);
      moveSound(mv);
      R.ok++;
      R.streak++;
      if (R.streak > R.bestStreak) R.bestStreak = R.streak;
      R.times.push(used);
      counters();
      hudFlash('hit');
      if (checkOver()) return;
      if (R.target && (R.ok + R.bad) >= R.target) { endRound('target'); return; }
      botTurn();
    }

    /* ---------- دور الخصم ---------- */
    function randomMove() {
      var all = R.chess.moves({ verbose: true });
      if (!all.length) return null;
      var m = all[Math.floor(Math.random() * all.length)];
      return { from: m.from, to: m.to, promotion: m.promotion || null };
    }

    function botTurn() {
      R.active = false;
      stopTimer();
      turnMsg(t('thinking'));
      board.setInteractive(false);
      var req;
      if (R.engineFailed || !window.Engine) {
        req = Promise.resolve(randomMove());
      } else {
        req = Engine.getMove({
          fen: R.chess.fen(), level: R.level,
          randomFn: Math.random, randomMove: randomMove
        }).catch(function () { R.engineFailed = true; return randomMove(); });
      }
      req.then(function (move) {
        setTimeout(function () {
          if (R.over || state.round !== R) return;
          if (!move) { checkOver(); return; }
          var mv = null;
          try { mv = R.chess.move({ from: move.from, to: move.to, promotion: move.promotion || 'q' }); } catch (e) { mv = null; }
          if (!mv) {
            var all = R.chess.moves({ verbose: true });
            if (all.length) { try { mv = R.chess.move(all[0]); } catch (e) { mv = null; } }
          }
          if (!mv) { checkOver(); return; }
          board.animateMove(mv);
          moveSound(mv);
          if (checkOver()) return;
          board.setInteractive(true);
          arm();
        }, 220);
      });
    }

    /* ---------- الوقت خلص ---------- */
    function onTimeout() {
      if (R.over) return;
      R.bad++;
      R.streak = 0;
      counters();
      hudFlash('miss');
      if (window.Sound) { Sound.clockWarn(); if (Sound.haptic) Sound.haptic('illegal'); }
      if (R.mode === 'round') { endRound('timeout'); return; }
      /* اخسر النقلة: نقلة قانونية بتتلعب مكانك والجولة بتكمل */
      turnMsg(t('autoMove'));
      var all = R.chess.moves({ verbose: true });
      if (!all.length) { checkOver(); return; }
      var pick = all[Math.floor(Math.random() * all.length)];
      var mv = null;
      try { mv = R.chess.move({ from: pick.from, to: pick.to, promotion: pick.promotion || 'q' }); } catch (e) { mv = null; }
      if (!mv) { checkOver(); return; }
      board.animateMove(mv);
      moveSound(mv);
      if (checkOver()) return;
      if (R.target && (R.ok + R.bad) >= R.target) { endRound('target'); return; }
      botTurn();
    }

    function checkOver() {
      var c = R.chess;
      if (c.isCheckmate()) {
        endRound(c.turn() === 'w' ? 'mateLose' : 'mateWin');
        return true;
      }
      if (c.isStalemate() || c.isInsufficientMaterial() || c.isThreefoldRepetition() ||
          (c.isDrawByFiftyMoves && c.isDrawByFiftyMoves())) {
        endRound('draw');
        return true;
      }
      return false;
    }

    /* ---------- النتيجة ---------- */
    function endRound(reason) {
      if (R.over) return;
      R.over = true;
      R.active = false;
      stopTimer();
      board.setInteractive(false);
      turnMsg('');

      var fast = null, sum = 0;
      R.times.forEach(function (ms) {
        if (fast == null || ms < fast) fast = ms;
        sum += ms;
      });
      var avg = R.times.length ? sum / R.times.length : null;
      var lost = reason === 'timeout' || reason === 'mateLose';

      if (window.Sound) {
        if (reason === 'timeout' || reason === 'mateLose') Sound.lose();
        else if (reason === 'mateWin') Sound.win();
        else Sound.draw();
      }

      /* أحسن نتيجة: أكتر نقلات صح، ولو اتساوى الأقل أخطاء */
      var c = loadCfg();
      var key = bestKey(R.cfg.sec, R.mode);
      var old = c.best[key];
      var better = !old || R.ok > old.ok || (R.ok === old.ok && R.bad < old.bad);
      if (better && (R.ok + R.bad) > 0) {
        c.best[key] = { ok: R.ok, bad: R.bad, ts: Date.now() };
      }
      c.rounds = (c.rounds || 0) + 1;
      saveCfg(c);

      var why = {
        target: t('whyTarget'), timeout: t('whyTimeout'), mateWin: t('whyMateWin'),
        mateLose: t('whyMateLose'), draw: t('whyDraw'), stop: t('whyStop')
      }[reason] || '';

      var box = q('resBox');
      box.innerHTML = '';
      var card = h('<div class="cr-card cr-result' + (lost ? ' lost' : '') + '">' +
        '<h3>' + esc(t('resTitle')) + '</h3>' +
        '<div class="cr-res-top"><b>' + R.ok + '</b><span>' + esc(t('resOk')) +
        (R.target ? ' / ' + R.target : '') + '</span></div>' +
        '<div class="cr-res-grid">' +
        '  <div><span>' + esc(t('resBad')) + '</span><b>' + R.bad + '</b></div>' +
        '  <div><span>' + esc(t('resStreak')) + '</span><b>' + R.bestStreak + '</b></div>' +
        '  <div><span>' + esc(t('resFast')) + '</span><b>' + (fast != null ? fmtSec(fast) : t('none')) + '</b></div>' +
        '  <div><span>' + esc(t('resAvg')) + '</span><b>' + (avg != null ? fmtSec(avg) : t('none')) + '</b></div>' +
        '</div>' +
        '<p class="cr-res-line">' + esc(why) + (better ? ' <span class="new">' + esc(t('newBest')) + '</span>' : '') + '</p>' +
        '<div class="cr-row">' +
        '  <button class="btn primary" id="rAgain">' + esc(t('again')) + '</button>' +
        '  <button class="btn ghost" id="rSetup">' + esc(t('setup')) + '</button>' +
        '</div>' +
        '</div>');
      box.appendChild(card);
      card.querySelector('#rAgain').addEventListener('click', function () { click(); go('#/clockrush/play'); });
      card.querySelector('#rSetup').addEventListener('click', function () { click(); go('#/clockrush'); });
      if (window.innerWidth <= 899) {
        try { card.scrollIntoView({ block: 'nearest' }); } catch (e) {}
      }
      q('bStop').disabled = true;
      q('bStop').textContent = t('resTitle');
    }

    q('bBack').addEventListener('click', function () { click(); go('#/clockrush'); });
    q('bStop').addEventListener('click', function () {
      click();
      if (R.over) { go('#/clockrush'); return; }
      endRound('stop');
    });

    arm();
  }

  /* ---------------- الربط بالموقع ---------------- */
  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }
  function renderRoute(name, parts) {
    if (name !== 'clockrush') return;
    if (parts && parts[1] === 'play') renderPlay();
    else renderSetup();
  }

  function injectHome() {
    var home = document.querySelector('#view .home');
    if (!home) return;
    var sec = home.querySelector('#fzHomeSec');
    if (!sec) {
      sec = document.createElement('section');
      sec.className = 'modes';
      sec.id = 'fzHomeSec';
      var strip = home.querySelector('.stat-strip');
      if (strip) home.insertBefore(sec, strip); else home.appendChild(sec);
    }
    if (sec.querySelector('[data-cr]')) return;
    var card = h('<button class="mode-card" data-cr="#/clockrush">' +
      '<span class="mode-glyph">\u23F1</span>' +
      '<span class="mode-title">' + esc(t('nav')) + '</span>' +
      '<span class="mode-desc">' + esc(t('homeDesc')) + '</span></button>');
    card.addEventListener('click', function () { click(); go('#/clockrush'); });
    sec.appendChild(card);
  }

  function install() {
    if (!window.Extras || !window.App) return false;
    var owns = Extras.owns, render = Extras.render;
    Extras.owns = function (name) { return !!ROUTES[name] || owns.apply(this, arguments); };
    Extras.render = function (name, parts) {
      if (ROUTES[name]) { renderRoute(name, parts); return; }
      return render.apply(this, arguments);
    };
    var appRender = App.render;
    App.render = function () {
      teardown();
      var out = appRender.apply(this, arguments);
      try { if (routeName() === 'home') injectHome(); } catch (e) {}
      return out;
    };
    return true;
  }

  window.ClockRush = { ROUTES: ROUTES, loadCfg: loadCfg };
  if (!install()) document.addEventListener('DOMContentLoaded', install);
})();
