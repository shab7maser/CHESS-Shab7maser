/* «نهايات اللعب» — أوضاع كش مات شهيرة بوضعيات جاهزة: اللاعب بيلعب ضد البوت
   لحد ما يوصل للمات، وبيقدر يطلب تلميح بعد عدد محاولات. ملف مستقل: كل النصوص
   جواه (فصحى + مصري + إنجليزي)، والتقدم بيتحفظ في localStorage بمفتاح خاص
   بالقسم. الرقعة من board.js والمحرك من engine.js. */
(function () {
  'use strict';

  var KEY = 'shab7maser_endgames_v1';
  var BOT_LEVEL = 2;      // مدافع ضعيف: بيسيب فرصة حقيقية للاعب
  var HINT_AFTER = 3;     // عدد النقلات قبل ما التلميح يتفتح

  /* ---------------- النصوص العامة ---------------- */
  var UI = {
    ar: {
      nav: 'نهايات اللعب',
      title: 'نهايات اللعب',
      sub: 'أوضاع كش مات جاهزة: العب ضد البوت لحد ما توصل للمات، ولو اتزنقت خد تلميح.',
      overall: 'أتممت {n} من {t} وضع',
      open: 'العب الوضع',
      back: 'كل الأوضاع',
      youPlay: 'أنت بتلعب بالأبيض ضد البوت.',
      mateGoal: 'الهدف: كش مات لملك الأسود.',
      hintBtn: 'تلميح',
      hintLocked: 'التلميح هيتفتح بعد {n} نقلات',
      hintNow: 'التلميح',
      reset: 'من الأول',
      botThinking: 'البوت بيفكر…',
      yourTurn: 'دورك.',
      win: 'كش مات! تمام كده.',
      winSub: 'الوضع ده خلص. جرّب اللي بعده.',
      stalemate: 'تعادل! ملك الأسود اتزنق ومش في كش — دي أشهر غلطة في النهايات.',
      drawOther: 'تعادل. جرّب تاني وخلّي الملك دايمًا في كش أو مساحة يتحرك فيها.',
      lost: 'خسرت القطعة. من الأول أحسن.',
      moveNo: 'نقلتك رقم {n}',
      stepsTitle: 'الطريقة باختصار',
      nextEndgame: 'الوضع اللي بعده',
      doneTag: 'خلص',
      engineWait: 'بجهّز البوت…',
      again: 'جرّب تاني'
    },
    eg: {
      nav: 'نهايات اللعب',
      title: 'نهايات اللعب',
      sub: 'أوضاع كش مات جاهزة: العب ضد البوت لحد ما توصل للمات، ولو اتزنقت خد تلميح.',
      overall: 'خلصت {n} من {t} وضع',
      open: 'العب الوضع',
      back: 'كل الأوضاع',
      youPlay: 'إنت بتلعب بالأبيض ضد البوت.',
      mateGoal: 'الهدف: كش مات لملك الأسود.',
      hintBtn: 'تلميح',
      hintLocked: 'التلميح هيتفتح بعد {n} نقلات',
      hintNow: 'التلميح',
      reset: 'من الأول',
      botThinking: 'البوت بيفكر…',
      yourTurn: 'دورك.',
      win: 'كش مات! تمام كده.',
      winSub: 'الوضع ده خلص. جرّب اللي بعده.',
      stalemate: 'تعادل! ملك الأسود اتزنق ومش في كش — دي أشهر غلطة في النهايات.',
      drawOther: 'تعادل. جرّب تاني وخلّي الملك دايمًا في كش أو مساحة يتحرك فيها.',
      lost: 'خسرت القطعة. من الأول أحسن.',
      moveNo: 'نقلتك رقم {n}',
      stepsTitle: 'الطريقة باختصار',
      nextEndgame: 'الوضع اللي بعده',
      doneTag: 'خلص',
      engineWait: 'بجهّز البوت…',
      again: 'جرّب تاني'
    },
    en: {
      nav: 'Endgames',
      title: 'Endgames',
      sub: 'Ready-made mating positions: play the bot until checkmate, and take a hint if you get stuck.',
      overall: '{n} of {t} positions finished',
      open: 'Play it',
      back: 'All positions',
      youPlay: 'You play White against the bot.',
      mateGoal: 'Goal: checkmate the black king.',
      hintBtn: 'Hint',
      hintLocked: 'Hints unlock after {n} moves',
      hintNow: 'Hint',
      reset: 'Start over',
      botThinking: 'The bot is thinking…',
      yourTurn: 'Your turn.',
      win: 'Checkmate! Done.',
      winSub: 'This position is finished. Try the next one.',
      stalemate: 'Stalemate! The black king has no move but is not in check — the classic endgame slip.',
      drawOther: 'A draw. Try again and keep the king either in check or with a square to go to.',
      lost: 'You lost a piece. Better start over.',
      moveNo: 'Your move {n}',
      stepsTitle: 'How it works',
      nextEndgame: 'Next position',
      doneTag: 'Done',
      engineWait: 'Warming up the bot…',
      again: 'Try again'
    }
  };

  /* ---------------- الأوضاع ---------------- */
  var ENDGAMES = [
    {
      id: 'queen',
      name: ['ملك ووزير ضد ملك', 'ملك ووزير ضد ملك', 'King and queen vs king'],
      sub: ['أسهل مات، وفيه فخ واحد بس: التعادل بالزنقة.',
        'أسهل مات، وفيه فخ واحد بس: التعادل بالزنقة.',
        'The easiest mate, with one trap: stalemate.'],
      fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1',
      steps: [
        ['قرّب ملكك من ملك الخصم، وخلي الوزير يضيّق عليه من بعيد.',
          'قرّب ملكك من ملك الخصم، وخلي الوزير يضيّق عليه من بعيد.',
          'Walk your king towards the enemy king while the queen cuts space from afar.'],
        ['الوزير قريب أوي من غير حماية بيتاكل. خليه دايمًا محمي بملكك أو بعيد عنه.',
          'الوزير قريب أوي من غير حماية بيتاكل. خليه دايمًا محمي بملكك أو بعيد عنه.',
          'An unprotected queen close to the king gets taken. Keep it defended or far away.'],
        ['لما الملك يوصل للحرف، هات الوزير جنبه ووّجه المات.',
          'لما الملك يوصل للحرف، هات الوزير جنبه ووّجه المات.',
          'Once the king reaches the edge, bring the queen next to it and mate.'],
        ['خد بالك من الزنقة: ملك مالوش نقلة ومش في كش = تعادل مش فوز.',
          'خد بالك من الزنقة: ملك مالوش نقلة ومش في كش = تعادل مش فوز.',
          'Mind stalemate: a king with no legal move and no check is a draw, not a win.']
      ],
      hints: [
        ['قرّب ملكك خطوة ناحية ملك الخصم، والوزير يفضل مراقب بعيد.',
          'قرّب ملكك خطوة ناحية ملك الخصم، والوزير يفضل مراقب بعيد.',
          'Step your king closer; keep the queen watching from a distance.'],
        ['خلي الوزير على بُعد نقلة حصان من ملك الخصم: بيضيّق عليه من غير كش.',
          'خلي الوزير على بُعد نقلة حصان من ملك الخصم: بيضيّق عليه من غير كش.',
          'Put the queen a knight-move away from the king: it squeezes without checking.'],
        ['الملك على الحرف؟ هات الوزير على نفس الصف اللي جنبه، والمات جاي.',
          'الملك على الحرف؟ هات الوزير على نفس الصف اللي جنبه، والمات جاي.',
          'King on the edge? Bring the queen to the next line across and mate follows.']
      ]
    },
    {
      id: 'two-rooks',
      name: ['ملك وقلعتين ضد ملك', 'ملك وقلعتين ضد ملك', 'King and two rooks vs king'],
      sub: ['القلعتين مع بعض بيعملوا سلم: صف ورا صف لحد الحرف.',
        'القلعتين مع بعض بيعملوا سلم: صف ورا صف لحد الحرف.',
        'Two rooks make a ladder: one rank after another, up to the edge.'],
      fen: '8/8/8/4k3/8/8/8/R3K2R w KQ - 0 1',
      steps: [
        ['قلعة بتقف على صف بعيد وتقفل الطريق على ملك الخصم.',
          'قلعة بتقف على صف بعيد وتقفل الطريق على ملك الخصم.',
          'One rook takes a far rank and cuts the enemy king off.'],
        ['التانية بتطلع صف فوق وتضيّق أكتر، وملكك مش محتاج يتحرك خالص.',
          'التانية بتطلع صف فوق وتضيّق أكتر، وملكك مش محتاج يتحرك خالص.',
          'The second rook climbs one rank and squeezes again; your king never moves.'],
        ['لما الملك يوصل للحرف، نزّل القلعة اللي فوق على الصف اللي جنبه: مات.',
          'لما الملك يوصل للحرف، نزّل القلعة اللي فوق على الصف اللي جنبه: مات.',
          'At the edge, drop the higher rook to the neighbouring rank: mate.']
      ],
      hints: [
        ['حرّك قلعة على الصف اللي فيه ملك الخصم أو الصف اللي بعده، من غير ما تقرب منه.',
          'حرّك قلعة على الصف اللي فيه ملك الخصم أو الصف اللي بعده، من غير ما تقرب منه.',
          'Send a rook to the king\'s rank or the one behind it, staying far away.'],
        ['القلعة التانية تطلع صف واحد بس: كل صف بتقفله بيضيّق على الملك.',
          'القلعة التانية تطلع صف واحد بس: كل صف بتقفله بيضيّق على الملك.',
          'Move the other rook up exactly one rank: each rank you close squeezes the king.'],
        ['الملك على الحرف؟ القلعة تنزل على الصف اللي جنبه وهي محمية بالتانية: مات.',
          'الملك على الحرف؟ القلعة تنزل على الصف اللي جنبه وهي محمية بالتانية: مات.',
          'King on the edge? Drop the rook to the next rank, guarded by the other: mate.']
      ]
    },
    {
      id: 'rook',
      name: ['ملك وقلعة ضد ملك', 'ملك وقلعة ضد ملك', 'King and rook vs king'],
      sub: ['القلعة بتقص المساحة، والملك بيسند. محتاجة صبر مش سرعة.',
        'القلعة بتقص المساحة، والملك بيسند. محتاجة صبر مش سرعة.',
        'The rook cuts space, the king supports. It needs patience, not speed.'],
      fen: '8/8/8/4k3/8/8/8/R3K3 w Q - 0 1',
      steps: [
        ['خلي ملكك على بُعد نقلة حصان من ملك الخصم.',
          'خلي ملكك على بُعد نقلة حصان من ملك الخصم.',
          'Keep your king a knight-move away from the enemy king.'],
        ['القلعة بتحرس الصف اللي ورا ملك الخصم، فيتراجع خطوة كل مرة.',
          'القلعة بتحرس الصف اللي ورا ملك الخصم، فبيتراجع خطوة كل مرة.',
          'The rook guards the rank behind the king, so it steps back each time.'],
        ['على الحرف، القلعة بتنزل الصف اللي جنبه وملكك بيحميها: مات.',
          'على الحرف، القلعة بتنزل الصف اللي جنبه وملكك بيحميها: مات.',
          'At the edge, the rook drops to the next rank with your king guarding it: mate.']
      ],
      hints: [
        ['ملكك هو اللي بيزق: قرّبه من ملك الخصم والقلعة بعيدة بتحرس صف.',
          'ملكك هو اللي بيزق: قرّبه من ملك الخصم والقلعة بعيدة بتحرس صف.',
          'Your king does the pushing: bring it closer while the rook guards a rank.'],
        ['خلي المسافة بين الملكين نقلة حصان، والقلعة تقفل الصف اللي بعده.',
          'خلي المسافة بين الملكين نقلة حصان، والقلعة تقفل الصف اللي بعده.',
          'Keep a knight-move gap between the kings and let the rook close the next rank.'],
        ['الملك على الحرف؟ القلعة تنزل صف قدامه وهي محمية بملكك: كش مات.',
          'الملك على الحرف؟ القلعة تنزل صف قدامه وهي محمية بملكك: كش مات.',
          'King on the edge? Drop the rook one rank ahead, protected by your king: mate.']
      ]
    },
    {
      id: 'bishop-knight',
      name: ['ملك وفيل وحصان ضد ملك', 'ملك وفيل وحصان ضد ملك', 'King, bishop and knight vs king'],
      sub: ['أصعب مات في الشطرنج: لازم تزق الملك للركن اللي بلون الفيل.',
        'أصعب مات في الشطرنج: لازم تزق الملك للركن اللي بلون الفيل.',
        'The hardest mate in chess: push the king into the corner that matches your bishop.'],
      fen: '8/8/8/4k3/8/8/8/1NB1K3 w - - 0 1',
      steps: [
        ['الفيل بيقفل مربعات لون واحد، والحصان بيكمّل التاني. مش بيعملوا حاجة لوحدهم.',
          'الفيل بيقفل مربعات لون واحد، والحصان بيكمّل التاني. مش بيعملوا حاجة لوحدهم.',
          'The bishop covers one colour, the knight the other. Neither works alone.'],
        ['امشي بالقطعتين مع بعض: الفيل بيحرس، والحصان بيضيّق، وملكك بيزق.',
          'امشي بالقطعتين مع بعض: الفيل بيحرس، والحصان بيضيّق، وملكك بيزق.',
          'Move them together: the bishop guards, the knight squeezes, your king pushes.'],
        ['الهدف ركن من لون الفيل. فيل c1 على مربع غامق، فالركن المطلوب a1 أو h8.',
          'الهدف ركن من لون الفيل. فيل c1 على مربع غامق، فالركن المطلوب a1 أو h8.',
          'Aim for a corner of the bishop\'s colour. The c1 bishop is dark, so a1 or h8.'],
        ['لما الملك يبقى في الركن، المات بيبقى: الفيل بيحمي الحصان، والحصان بيكش من غير ما يفتح طريق للهروب.',
          'لما الملك يبقى في الركن، المات بيبقى: الفيل بيحمي الحصان، والحصان بيكش من غير ما يفتح طريق للهروب.',
          'In the corner the mate appears: the bishop guards the knight and the knight checks without opening an escape.']
      ],
      hints: [
        ['حرّك الحصان بحيث يقفل مربعات قدام ملك الخصم، والفيل يفضل على القطر.',
          'حرّك الحصان بحيث يقفل مربعات قدام ملك الخصم، والفيل يفضل على القطر.',
          'Move the knight to take squares from the king while the bishop holds the diagonal.'],
        ['اقطع على الملك نص الرقعة الأول (الخط بين d وe)، وبعدين ادفعه للركن الغامق.',
          'اقطع على الملك نص الرقعة الأول (الخط بين d وe)، وبعدين ادفعه للركن الغامق.',
          'Cut the board in half first (the d–e line), then drive the king to the dark corner.'],
        ['الملك بقى قريب من الركن؟ خلي ملكك خطوة وراه، والحصان يجي جنبه، والفيل يغطي مربعات الهروب.',
          'الملك بقى قريب من الركن؟ خلي ملكك خطوة وراه، والحصان يجي جنبه، والفيل يغطي مربعات الهروب.',
          'King near the corner? Put your king a step behind, bring the knight close, and cover the escape squares with the bishop.']
      ]
    }
  ];

  /* ---------------- أدوات ---------------- */
  function lang() {
    var l = (window.I18N && window.I18N.getLang) ? window.I18N.getLang() : 'ar';
    return (l === 'ar' || l === 'eg') ? l : 'en';
  }
  function t(key, params) {
    var d = UI[lang()] || UI.eg;
    var s = d[key];
    if (s == null) s = UI.en[key];
    if (s == null) return key;
    if (params) s = s.replace(/\{(\w+)\}/g, function (m, k) { return params[k] != null ? params[k] : m; });
    return s;
  }
  function pick(triple) {
    if (triple == null) return '';
    if (typeof triple === 'string') return triple;
    var i = lang() === 'en' ? 2 : (lang() === 'eg' ? 1 : 0);
    return triple[i] || triple[0] || '';
  }
  function pickList(list) {
    return (list || []).map(function (x) { return pick(x); });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function snd(name) {
    if (window.Sound && typeof window.Sound[name] === 'function') {
      try { window.Sound[name](); } catch (e) {}
    }
  }

  /* ---------------- التقدم ---------------- */
  var prog = loadProgress();
  function loadProgress() {
    var empty = { done: {}, v: 1 };
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return empty;
      var d = JSON.parse(raw);
      if (!d || typeof d !== 'object' || !d.done) return empty;
      return { done: d.done, v: 1 };
    } catch (e) { return empty; }
  }
  function saveProgress() {
    try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {}
  }
  function isDone(id) { return !!prog.done[id]; }
  function markDone(id) {
    if (prog.done[id]) return;
    prog.done[id] = 1;
    saveProgress();
  }
  function doneCount() {
    var n = 0;
    ENDGAMES.forEach(function (g) { if (isDone(g.id)) n++; });
    return n;
  }

  /* ---------------- رقعة صغيرة ساكنة ---------------- */
  function miniBoard(fen) {
    var rows = String(fen || '').split(' ')[0].split('/');
    var html = '';
    for (var r = 0; r < 8; r++) {
      var row = rows[r] || '8';
      var col = 0;
      for (var i = 0; i < row.length; i++) {
        var ch = row[i];
        if (ch >= '1' && ch <= '8') {
          for (var k = 0; k < +ch; k++) { html += '<span class="eg-mc ' + (((r + col) % 2) ? 'd' : 'l') + '"></span>'; col++; }
        } else {
          var white = ch === ch.toUpperCase();
          var key = (white ? 'w' : 'b') + ch.toUpperCase();
          html += '<span class="eg-mc ' + (((r + col) % 2) ? 'd' : 'l') + '">' +
            '<svg viewBox="0 0 45 45" aria-hidden="true">' + (window.PIECE_SVG[key] || '') + '</svg></span>';
          col++;
        }
      }
    }
    return '<div class="eg-mini" dir="ltr">' + html + '</div>';
  }

  /* ---------------- حالة الصفحة ---------------- */
  var live = { board: null, timers: [], onRoute: false, cancel: null };

  function later(fn, ms) {
    var id = setTimeout(function () {
      var i = live.timers.indexOf(id);
      if (i > -1) live.timers.splice(i, 1);
      fn();
    }, ms);
    live.timers.push(id);
    return id;
  }
  function teardown() {
    live.timers.forEach(function (id) { clearTimeout(id); });
    live.timers = [];
    if (live.cancel) { try { live.cancel(); } catch (e) {} live.cancel = null; }
    if (live.board && live.board.destroy) { try { live.board.destroy(); } catch (e) {} }
    live.board = null;
    live.onRoute = false;
  }
  window.addEventListener('hashchange', function () {
    var route = (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0];
    if (route !== 'endgames' && live.onRoute) teardown();
  });

  function go(hash) {
    if (location.hash === hash) Endgames.render();
    else location.hash = hash;
  }
  function routeId() {
    var parts = (location.hash || '#/home').replace(/^#\/?/, '').split('/');
    return parts[0] === 'endgames' ? (parts[1] || '') : '';
  }

  /* ---------------- صفحة القسم ---------------- */
  function renderSection(host) {
    var done = doneCount(), all = ENDGAMES.length;
    var pct = all ? Math.round(done / all * 100) : 0;
    var wrap = el('div', 'page eg-page');
    var cards = ENDGAMES.map(function (g) {
      return '<button class="eg-card' + (isDone(g.id) ? ' is-done' : '') + '" data-id="' + g.id + '">' +
        '<span class="eg-card-board">' + miniBoard(g.fen) + '</span>' +
        '<span class="eg-card-body">' +
        '  <span class="eg-card-title">' + esc(pick(g.name)) + '</span>' +
        '  <span class="eg-card-tag">' + esc(pick(g.sub)) + '</span>' +
        '  <span class="eg-card-foot">' + (isDone(g.id) ? '<span class="eg-done">✓ ' + esc(t('doneTag')) + '</span>' : '<span class="eg-open">' + esc(t('open')) + '</span>') + '</span>' +
        '</span>' +
        '</button>';
    }).join('');
    wrap.innerHTML =
      '<section class="eg-hero">' +
      '  <h1 class="eg-h1">' + esc(t('title')) + '</h1>' +
      '  <p class="eg-sub">' + esc(t('sub')) + '</p>' +
      '  <div class="eg-progress"><div class="eg-bar"><i style="width:' + pct + '%"></i></div>' +
      '    <div class="eg-progress-lab">' + esc(t('overall', { n: done, t: all })) + '</div></div>' +
      '</section>' +
      '<div class="eg-grid">' + cards + '</div>';
    host.appendChild(wrap);
    wrap.querySelectorAll('.eg-card').forEach(function (b) {
      b.addEventListener('click', function () { snd('click'); go('#/endgames/' + b.dataset.id); });
    });
  }

  /* ---------------- صفحة الوضع ---------------- */
  function renderPosition(host, id) {
    var game = null, idx = -1;
    ENDGAMES.forEach(function (g, i) { if (g.id === id) { game = g; idx = i; } });
    if (!game) { renderSection(host); return; }

    var steps = pickList(game.steps);
    var hints = pickList(game.hints);

    var wrap = el('div', 'page eg-page eg-detail');
    wrap.innerHTML =
      '<div class="eg-top"><button class="eg-back" id="egBack">← ' + esc(t('back')) + '</button>' +
      '  <span class="eg-crumb">' + esc((idx + 1) + ' / ' + ENDGAMES.length) + '</span></div>' +
      '<h1 class="eg-h1">' + esc(pick(game.name)) + '</h1>' +
      '<p class="eg-sub">' + esc(pick(game.sub)) + '</p>' +
      '<div class="eg-body">' +
      '<section class="eg-card-big">' +
      '  <div class="eg-boardwrap"><div class="board-host" id="egBoard"></div></div>' +
      '  <div class="eg-status" id="egStatus">' + esc(t('youPlay') + ' ' + t('mateGoal')) + '</div>' +
      '  <div class="eg-actions">' +
      '    <button class="btn primary" id="egHint">' + esc(t('hintBtn')) + '</button>' +
      '    <button class="btn ghost" id="egReset">' + esc(t('reset')) + '</button>' +
      '  </div>' +
      '  <div class="eg-hintbox" id="egHintBox" hidden></div>' +
      '</section>' +
      '<section class="eg-steps"><div class="eg-steps-lab">' + esc(t('stepsTitle')) + '</div><ol>' +
      steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') +
      '</ol></section>' +
      '</div>' +
      '<div class="eg-next" id="egNext"></div>';
    host.appendChild(wrap);
    live.onRoute = true;

    wrap.querySelector('#egBack').addEventListener('click', function () { snd('click'); go('#/endgames'); });

    var boardHost = wrap.querySelector('#egBoard');
    var statusEl = wrap.querySelector('#egStatus');
    var hintBtn = wrap.querySelector('#egHint');
    var hintBox = wrap.querySelector('#egHintBox');
    var resetBtn = wrap.querySelector('#egReset');
    var nextBox = wrap.querySelector('#egNext');

    var chess = new Chess(game.fen);
    var live_state = { over: false, thinking: false, moves: 0, hintIdx: 0, waitingEngine: false };
    var board = new window.Board(boardHost, {
      orientation: 'w',
      getMoves: function (sq) { return live_state.over ? [] : chess.moves({ square: sq, verbose: true }); },
      canSelect: function (sq, color) { return !live_state.over && !live_state.thinking && color === 'w' && chess.turn() === 'w'; },
      onMove: function (from, to, meta) { if (!meta.illegal) playerMove(from, to); }
    });
    live.board = board;
    board.setPosition(chess);

    function say(msg, kind) {
      statusEl.textContent = msg;
      statusEl.className = 'eg-status' + (kind ? ' ' + kind : '');
    }

    function updateHintBtn() {
      var left = HINT_AFTER - live_state.moves;
      if (live_state.over) { hintBtn.disabled = true; return; }
      hintBtn.disabled = left > 0;
      hintBtn.textContent = left > 0 ? t('hintLocked', { n: left }) : t('hintNow');
    }

    function showNext() {
      var nx = ENDGAMES[idx + 1];
      nextBox.innerHTML = nx
        ? '<button class="btn primary" id="egNextBtn">' + esc(t('nextEndgame')) + ' → ' + esc(pick(nx.name)) + '</button>'
        : '';
      var b = nextBox.querySelector('#egNextBtn');
      if (b) b.addEventListener('click', function () { snd('click'); go('#/endgames/' + nx.id); });
    }

    function finishWin() {
      live_state.over = true;
      board.setInteractive(false);
      board.setCheck(findKing('b'));
      say(t('win') + ' ' + t('winSub'), 'ok');
      snd('win');
      markDone(game.id);
      updateHintBtn();
      showNext();
    }

    function finishDraw(kind) {
      live_state.over = true;
      board.setInteractive(false);
      say(kind === 'stalemate' ? t('stalemate') : t('drawOther'), 'bad');
      snd('draw');
      updateHintBtn();
    }

    function findKing(side) {
      var sq = null;
      chess.board().forEach(function (row) {
        row.forEach(function (c) { if (c && c.type === 'k' && c.color === side) sq = c.square; });
      });
      return sq;
    }

    function checkEnd() {
      if (chess.isCheckmate()) { finishWin(); return true; }
      if (chess.isStalemate()) { finishDraw('stalemate'); return true; }
      if (chess.isInsufficientMaterial()) { finishDraw('draw'); return true; }
      if (chess.isThreefoldRepetition && chess.isThreefoldRepetition()) { finishDraw('draw'); return true; }
      return false;
    }

    /* مدافع بسيط لو المحرك مش متاح */
    function randomReply() {
      var all = chess.moves({ verbose: true });
      if (!all.length) return null;
      var kingMoves = all.filter(function (m) { return (m.piece || '').toLowerCase() === 'k'; });
      var pool = kingMoves.length ? kingMoves : all;
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function botMove() {
      if (live_state.over) return;
      live_state.thinking = true;
      board.setInteractive(false);
      say(t('botThinking'), '');
      var fen = chess.fen();
      var started = Date.now();
      var ask;
      if (window.Engine && Engine.getMove) {
        ask = Engine.getMove({
          fen: fen,
          level: BOT_LEVEL,
          randomFn: Math.random,
          randomMove: randomReply
        }).catch(function () { return randomReply(); });
      } else {
        ask = Promise.resolve(randomReply());
      }
      ask.then(function (mv) {
        var wait = Math.max(0, 340 - (Date.now() - started));
        later(function () {
          live_state.thinking = false;
          if (live_state.over) return;
          if (!mv) { checkEnd(); return; }
          var done = null;
          try { done = chess.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' }); } catch (e) { done = null; }
          if (!done) { checkEnd(); return; }
          board.setPosition(chess);
          board.highlightLast(done.from, done.to);
          snd(done.captured ? 'capture' : (chess.inCheck() ? 'check' : 'move'));
          if (chess.inCheck()) board.setCheck(findKing('w'));
          if (checkEnd()) return;
          board.setInteractive(true);
          say(t('yourTurn') + ' ' + t('moveNo', { n: live_state.moves }), '');
          updateHintBtn();
        }, wait);
      });
    }

    function playerMove(from, to) {
      if (live_state.over || live_state.thinking) return;
      var mv = chess.move({ from: from, to: to, promotion: 'q' });
      if (!mv) { board.setPosition(chess); board.flashIllegal(); snd('illegal'); return; }
      board.animateMove(mv);
      snd(mv.captured ? 'capture' : (chess.inCheck() ? 'check' : 'move'));
      board.highlightLast(mv.from, mv.to);
      board.markSquare(null);
      if (chess.inCheck()) board.setCheck(findKing('b'));
      live_state.moves++;
      if (checkEnd()) return;
      board.setInteractive(false);
      botMove();
    }

    hintBtn.addEventListener('click', function () {
      if (live_state.over || live_state.thinking) return;
      snd('click');
      var text = hints[Math.min(live_state.hintIdx, hints.length - 1)];
      live_state.hintIdx++;
      hintBox.hidden = false;
      hintBox.innerHTML = '<span class="eg-hint-lab">' + esc(t('hintNow')) + ' ' + live_state.hintIdx + '</span><p>' + esc(text) + '</p>';
      /* لو المحرك جاهز، علّم القطعة اللي عليها الدور */
      if (window.Engine && Engine.getMove) {
        Engine.getMove({ fen: chess.fen(), level: 5, randomFn: Math.random, randomMove: randomReply })
          .then(function (mv) {
            if (mv && !live_state.over) board.markSquare(mv.from, 'sq-best');
          })
          .catch(function () {});
      }
    });

    resetBtn.addEventListener('click', function () {
      snd('click');
      chess = new Chess(game.fen);
      board.setPosition(chess);
      board.markSquare(null);
      board.setCheck(null);
      board.setInteractive(true);
      live_state.over = false;
      live_state.thinking = false;
      live_state.moves = 0;
      live_state.hintIdx = 0;
      hintBox.hidden = true;
      hintBox.innerHTML = '';
      nextBox.innerHTML = '';
      say(t('youPlay') + ' ' + t('mateGoal'), '');
      updateHintBtn();
    });

    updateHintBtn();
    if (isDone(game.id)) showNext();
  }

  /* ---------------- التصدير ---------------- */
  var Endgames = {
    render: function (id) {
      var host = document.getElementById('view');
      if (!host) return;
      teardown();
      id = id || routeId();
      if (id) renderPosition(host, id);
      else renderSection(host);
      live.onRoute = true;
    },
    teardown: teardown,
    list: ENDGAMES
  };

  window.Endgames = Endgames;
})();
