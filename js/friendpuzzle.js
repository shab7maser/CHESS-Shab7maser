/* «لغز من صاحبك» — حزمة ألغاز بين الأصحاب، من غير سيرفر.

   الفكرة: اللاعب بيعمل لغز من أي وضع (أو من FEN)، بيسجّل نقلة الحل واحدة
   واحدة، واللغز كله بيتحوّل لكود قصير (base64 في اللينك). صاحبه بيفتح
   اللينك أو بيلزق الكود، بيحل اللغز على الرقعة، والعدّاد بيقيس وقته وأخطاءه.
   المقارنة (مين حل أسرع ومين حل) بترجع في «كود نتيجة» بيتبعت لصاحب اللغز.

   مفيش سيرفر ومفيش حساب: الكود نفسه هو اللغز، وكود النتيجة هو الرد.
   الملف مستقل: الرقعة والقطع وchess.js من ملفات الموقع نفسها، والنصوص جواه
   (مصري + إنجليزي)، والصفحات بتتزرع بلَفّ Extras.owns / Extras.render وقت
   التشغيل — زي js/learnsuite.js — فمحدش من ملفات الموقع التانية بيتلمس. */
(function () {
  'use strict';

  var KEY = 'shab7maser_fzp_v1';
  var START = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var ROUTES = { fzp: 1, fzcreate: 1, fzpmine: 1, fz: 1 };
  var MAX_LINE = 40;

  /* ---------------- النصوص ---------------- */
  var UI = {
    eg: {
      nav: 'لغز من صاحبك',
      homeDesc: 'اعمل لغز من أي وضع، ابعت الكود لصاحبك، وشوف مين حل أسرع',
      title: 'لغز من صاحبك',
      sub: 'لغز بيتسافر في كود صغير: انت بتعمله، صاحبك بيحله، والنتيجة بترجعلك في كود تاني. مفيش سيرفر ومفيش حساب.',
      cCreate: 'اعمل لغز',
      cCreateD: 'من وضع على الرقعة أو من FEN، سجّل الحل، وخد الكود واللينك.',
      cSolve: 'حلّ لغز صاحبك',
      cSolveD: 'الصق الكود اللي وصلك، أو افتح اللينك اللي بعتهولك.',
      cMine: 'ألغاز صحابي',
      cMineD: 'اللي عملته، اللي حلّيته، ونتايجك مع أصحابك.',
      pasteLab: 'الكود اللي وصلك',
      pastePh: 'الصق الكود أو اللينك هنا',
      open: 'افتح اللغز',
      badCode: 'الكود مش مفهوم — اتأكد إنك نسخته كله من الأول للآخر.',
      howT: 'بيشتغل إزاي؟',
      how1: '١. انت بتجهّز وضع على الرقعة (أو بتلزق FEN) وبتسجّل نقلات الحل.',
      how2: '٢. بتدوس «اعمل الكود» وتبعت الكود أو اللينك لصاحبك على واتساب أو تليجرام.',
      how3: '٣. صاحبك بيلزق الكود، بيحل اللغز، وبيرجعلك كود نتيجة: وقته وأخطاءه — والموقع بيقول مين أسرع.',
      create: 'اعمل لغز',
      s1: '١) الوضع',
      s1h: 'العب أي نقلات (للطرفين) توصل للوضع اللي عايزه، أو الصق FEN جاهز.',
      undo: 'رجّع نقلة',
      reset: 'من الأول',
      fromCur: 'من وضع حالي',
      fenLab: 'FEN',
      load: 'حمّل',
      fenBad: 'FEN مش صحيح',
      s2: '٢) الحل',
      s2h: 'سجّل نقلات الحل: نقلتك، رد الخصم، نقلتك… كل نقلة بتتسجل بالترتيب.',
      startLine: 'سجّل الحل',
      stopLine: 'خلاص، الحل تم',
      clearLine: 'امسح الحل',
      lineEmpty: 'لسه مفيش حل مسجل.',
      s3: '٣) انشر',
      nameLab: 'اسمك',
      namePh: 'صاحبك',
      test: 'جرّب اللغز',
      testStop: 'وقف التجربة',
      make: 'اعمل الكود واللينك',
      codeLab: 'الكود',
      linkLab: 'اللينك',
      copy: 'انسخ',
      copied: 'اتنسخ',
      share: 'شارك',
      fileNote: 'انت فاتح الموقع من ملف، فاللينك مش هيفتح عند صاحبك — ابعت الكود، وهو شغال في أي حال.',
      needLine: 'سجّل نقلة واحدة على الأقل في الحل الأول.',
      needPos: 'الوضع ده خلص (كش مات أو تعادل) — رجّع نقلة أو غيّر الوضع.',
      testDone: 'خلصت التجربة في {t} ثانية — {m}',
      baseSaved: 'النتيجة دي اتخزنت كتحدي في الكود.',
      solveTitle: 'لغز من {name}',
      solveSub: 'حلّها في أسرع وقت. العدّاد بيبدأ لما تدوس «ابدأ الحل».',
      start: 'ابدأ الحل',
      yourTurn: 'دورك — العب النقلة',
      reply: 'الخصم بيرد…',
      wrong: 'مش دي النقلة — جرّب تاني',
      good: 'صح — كمّل',
      solved: 'حلّيتها',
      failed: 'ما حلتش',
      giveUp: 'استسلم',
      giveUpAsk: 'متأكد إنك عايز تستسلم؟ هتتسجل إنك ما حلتش.',
      time: 'الوقت',
      mistakes: 'أخطاء',
      baseLab: 'تحدي صاحبك',
      noBase: 'مفيش تحدي — صاحبك ماسجّلش وقته.',
      youFaster: 'حلّيتها أسرع من صاحبك بـ {s} ثانية.',
      theyFaster: 'صاحبك كان أسرع منك بـ {s} ثانية.',
      tie: 'نفس الوقت بالظبط — تعادل.',
      tieYou: 'نفس الوقت، وانت أقل أخطاء.',
      tieThem: 'نفس الوقت، وصاحبك أقل أخطاء.',
      youSolvedTheyNot: 'حلّيتها، وصاحبك ماسجّلهاش.',
      notSolved: 'ما حلتهاش — صاحبك حلها.',
      yourTest: 'دي تجربة للغزك — النتيجة مش بتتحسب في نتايجك.',
      sendRes: 'ابعت النتيجة لصاحبك',
      sendResHint: 'انسخ الكود ده وابعته لصاحبك، وهو يلزقه في «ألغاز صحابي» ويشوف مين كسب.',
      again: 'حاول تاني',
      back: 'رجوع',
      mine: 'ألغاز صحابي',
      tabMine: 'ألغازي',
      tabSolved: 'حلّيتها',
      tabStats: 'نتايجي',
      emptyMine: 'لسه ماعملتش لغز.',
      emptySolved: 'لسه ماحلّتش لغز من صاحبك.',
      waiting: 'مستني رد',
      resLine: '{n} حلها في {t} — {m}',
      resFail: '{n} ماحلّهاش',
      pasteRes: 'الصق كود النتيجة اللي وصلك من صاحبك',
      resSaved: 'اتسجلت نتيجة {n}.',
      resUnknown: 'مفيش لغز بالرقم ده عندك — اتأكد إن الكود من لغز انت عملته.',
      del: 'احذف',
      delAsk: 'تحذف اللغز ده من قايمتك؟ (الكود اللي بعته لصاحبك هيفضل شغال)',
      copyCode: 'انسخ الكود',
      copyLink: 'انسخ اللينك',
      openIt: 'افتح',
      stCreated: 'ألغاز عملتها',
      stSolved: 'ألغاز حلّيتها',
      stWins: 'كسبت',
      stLosses: 'خسرت',
      stBest: 'أسرع حل',
      stAvg: 'متوسط وقتك',
      stMist: 'إجمالي أخطاءك',
      sec: 'ث',
      none: '—',
      moves: '{n} نقلة',
      you: 'انت',
      friendWord: 'صاحبك',
      wonTag: 'كسبت',
      lostTag: 'خسرت',
      tieTag: 'تعادل',
      fromCurT: 'من وضع حالي',
      pickCur: 'اختار من فين تبدأ',
      curSaved: 'المباراة اللي وقفتها',
      curLast: 'آخر مباراة خلصت',
      curStart: 'من الأول',
      curNone: 'مفيش مباراة محفوظة',
      startFrom: 'الوضع اللي بدأت منه',
      recording: 'بنسجّل الحل — كل نقلة بتتضاف'
    },
    en: {
      nav: 'A puzzle from a friend',
      homeDesc: 'Build a puzzle from any position, send the code, see who solved faster',
      title: 'A puzzle from a friend',
      sub: 'The puzzle travels in one short code: you build it, your friend solves it, and the result comes back in another code. No server, no account.',
      cCreate: 'Build a puzzle',
      cCreateD: 'From a position on the board or from a FEN, record the line, get the code and link.',
      cSolve: 'Solve a friend’s puzzle',
      cSolveD: 'Paste the code you were sent, or open the link.',
      cMine: 'Friends’ puzzles',
      cMineD: 'What you made, what you solved, and your results.',
      pasteLab: 'The code you were sent',
      pastePh: 'Paste the code or the link here',
      open: 'Open the puzzle',
      badCode: 'That code does not read — make sure you copied all of it.',
      howT: 'How it works',
      how1: '1. You set a position on the board (or paste a FEN) and record the solution moves.',
      how2: '2. You press “Make the code” and send the code or link to your friend.',
      how3: '3. Your friend pastes it, solves it, and sends back a result code with their time and mistakes — the site says who was faster.',
      create: 'Build a puzzle',
      s1: '1) The position',
      s1h: 'Play any moves (both sides) to reach the position you want, or paste a FEN.',
      undo: 'Undo',
      reset: 'From the start',
      fromCur: 'From a current position',
      fenLab: 'FEN',
      load: 'Load',
      fenBad: 'That FEN is not valid',
      s2: '2) The solution',
      s2h: 'Record the line: your move, the opponent’s reply, your move… each move is saved in order.',
      startLine: 'Record the line',
      stopLine: 'Done recording',
      clearLine: 'Clear the line',
      lineEmpty: 'No line recorded yet.',
      s3: '3) Publish',
      nameLab: 'Your name',
      namePh: 'your friend',
      test: 'Try the puzzle',
      testStop: 'Stop the test',
      make: 'Make the code and link',
      codeLab: 'Code',
      linkLab: 'Link',
      copy: 'Copy',
      copied: 'Copied',
      share: 'Share',
      fileNote: 'You opened the site from a file, so the link will not open on your friend’s device — send the code, it works either way.',
      needLine: 'Record at least one solution move first.',
      needPos: 'This position is already over (mate or draw) — undo a move or change it.',
      testDone: 'Test finished in {t}s — {m}',
      baseSaved: 'That result is now the challenge inside the code.',
      solveTitle: 'A puzzle from {name}',
      solveSub: 'Solve it as fast as you can. The clock starts when you press “Start”.',
      start: 'Start',
      yourTurn: 'Your move',
      reply: 'The opponent replies…',
      wrong: 'Not that move — try again',
      good: 'Right — keep going',
      solved: 'Solved',
      failed: 'Not solved',
      giveUp: 'Give up',
      giveUpAsk: 'Give up? It will be recorded as not solved.',
      time: 'Time',
      mistakes: 'Mistakes',
      baseLab: 'Your friend’s challenge',
      noBase: 'No challenge — your friend recorded no time.',
      youFaster: 'You solved it {s}s faster than your friend.',
      theyFaster: 'Your friend was {s}s faster than you.',
      tie: 'Exactly the same time — a draw.',
      tieYou: 'Same time, and you made fewer mistakes.',
      tieThem: 'Same time, and your friend made fewer mistakes.',
      youSolvedTheyNot: 'You solved it; your friend did not record a result.',
      notSolved: 'Not solved — your friend solved it.',
      yourTest: 'This is a test of your own puzzle — it does not count in your results.',
      sendRes: 'Send the result back',
      sendResHint: 'Copy this code to your friend; they paste it into “Friends’ puzzles” to see who won.',
      again: 'Try again',
      back: 'Back',
      mine: 'Friends’ puzzles',
      tabMine: 'My puzzles',
      tabSolved: 'Solved',
      tabStats: 'My results',
      emptyMine: 'You have not built a puzzle yet.',
      emptySolved: 'You have not solved a friend’s puzzle yet.',
      waiting: 'Waiting for a reply',
      resLine: '{n} solved it in {t} — {m}',
      resFail: '{n} did not solve it',
      pasteRes: 'Paste the result code your friend sent',
      resSaved: 'Recorded {n}’s result.',
      resUnknown: 'No puzzle with that number — make sure the code is from a puzzle you built.',
      del: 'Delete',
      delAsk: 'Delete this puzzle from your list? (the code you sent keeps working)',
      copyCode: 'Copy code',
      copyLink: 'Copy link',
      openIt: 'Open',
      stCreated: 'Puzzles built',
      stSolved: 'Puzzles solved',
      stWins: 'Won',
      stLosses: 'Lost',
      stBest: 'Fastest solve',
      stAvg: 'Your average time',
      stMist: 'Your total mistakes',
      sec: 's',
      none: '—',
      moves: '{n} moves',
      you: 'You',
      friendWord: 'your friend',
      wonTag: 'Won',
      lostTag: 'Lost',
      tieTag: 'Draw',
      fromCurT: 'From a current position',
      pickCur: 'Pick where to start',
      curSaved: 'The game you paused',
      curLast: 'The last finished game',
      curStart: 'The start position',
      curNone: 'No saved game',
      startFrom: 'The position you started from',
      recording: 'Recording the line — each move is added'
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
  /* المربعات والنقلات والأكواد لاتينية: نعزلها LRI/PDI عشان ما تتقلبش في RTL */
  function ltr(s) { return '\u2066' + s + '\u2069'; }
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
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function click() { if (window.Sound && Sound.click) { try { Sound.click(); } catch (e) {} } }
  function toast(msg) { if (window.App && App.toast) { try { App.toast(msg); } catch (e) {} } }
  function go(hash) { if (window.App && App.go) App.go(hash); }

  function copyText(text, okMsg) {
    var done = function () { toast(okMsg || t('copied')); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    } else {
      fallbackCopy(text, done);
    }
  }
  function fallbackCopy(text, done) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand && document.execCommand('copy');
      document.body.removeChild(ta);
      if (ok) done(); else toast(text);
    } catch (e) { toast(text); }
  }
  function playerName() {
    var n = window.Store && Store.get('playerName');
    return (n && String(n).trim()) || '';
  }
  function cleanName(s) {
    return String(s == null ? '' : s).replace(/[|\r\n\t]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24);
  }
  /* «غلطة واحدة / غلطتين / ٣ غلطات» — الأرقام لوحدها بتقرا وحش في الجملة */
  function mistakesText(n) {
    n = Math.max(0, parseInt(n, 10) || 0);
    if (lang() === 'en') return n === 0 ? 'no mistakes' : (n === 1 ? '1 mistake' : n + ' mistakes');
    if (n === 0) return 'من غير أخطاء';
    if (n === 1) return 'غلطة واحدة';
    if (n === 2) return 'غلطتين';
    return n + ' غلطات';
  }

  function fmtSec(ms) {
    var s = Math.max(0, ms) / 1000;
    if (s < 60) return (Math.round(s * 10) / 10).toFixed(1);
    var m = Math.floor(s / 60);
    var r = Math.round(s - m * 60);
    return m + ':' + (r < 10 ? '0' : '') + r;
  }
  function stamp(ts) {
    var d = new Date(ts);
    if (isNaN(d.getTime())) return '';
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return p2(d.getDate()) + '/' + p2(d.getMonth() + 1) + '/' + p2(d.getFullYear());
  }

  /* ---------------- التشفير: الكود = اللغز ---------------- */
  function b64e(str) {
    var bin = encodeURIComponent(str).replace(/%([0-9A-F]{2})/g, function (m, p) {
      return String.fromCharCode(parseInt(p, 16));
    });
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }
  function b64d(str) {
    var s = String(str || '').replace(/\s+/g, '').replace(/-/g, '+').replace(/_/g, '/');
    while (s.length % 4) s += '=';
    var bin = atob(s), pct = '';
    for (var i = 0; i < bin.length; i++) {
      var c = bin.charCodeAt(i);
      pct += '%' + (c < 16 ? '0' : '') + c.toString(16);
    }
    return decodeURIComponent(pct);
  }

  /* FEN مختصر: بنشيل الحقول اللي على وضعها الافتراضي عشان الكود يفضل قصير */
  function shortFen(fen) {
    var f = String(fen || '').trim().split(/\s+/);
    var out = [f[0], f[1] || 'w', f[2] || '-', f[3] || '-'];
    while (out.length > 2 && out[out.length - 1] === '-') out.pop();
    return out.join(' ');
  }
  function expandFen(s) {
    var f = String(s || '').trim().split(/\s+/);
    if (f.length === 1) f.push('w');
    if (f.length === 2) f.push('-');
    if (f.length === 3) f.push('-');
    while (f.length < 6) f.push(f.length === 4 ? '0' : '1');
    return f.slice(0, 6).join(' ');
  }
  function fenOk(fen) {
    try {
      var c = new Chess(expandFen(fen));
      return !!c.fen();
    } catch (e) { return false; }
  }

  /* اللغز: FZ1|id|fen|line|at|base|name  (base = "t,m" بالسنتيثانية) */
  function encodePuzzle(p) {
    var raw = [
      'FZ1',
      p.id,
      shortFen(p.fen),
      (p.line || []).join(','),
      Number(p.at || Date.now()).toString(36),
      p.base ? (Math.round(p.base.t * 100) + ',' + (p.base.m || 0)) : '',
      cleanName(p.name) || ''
    ].join('|');
    return b64e(raw);
  }
  function decodePuzzle(code) {
    var raw;
    try { raw = b64d(code); } catch (e) { return null; }
    if (!raw) return null;
    var parts = String(raw).split('|');
    if (parts.length < 6 || parts[0] !== 'FZ1') return null;
    var fen = expandFen(parts[2]);
    if (!fenOk(fen)) return null;
    var line = String(parts[3] || '').split(',').filter(function (m) {
      return /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(m);
    });
    if (!line.length || line.length > MAX_LINE) return null;
    /* كل نقلة لازم تكون قانونية من اللي قبلها، وإلا الكود مش سليم */
    var chk = new Chess(fen);
    for (var i = 0; i < line.length; i++) {
      var mv;
      try {
        mv = chk.move({ from: line[i].slice(0, 2), to: line[i].slice(2, 4), promotion: line[i][4] || 'q' });
      } catch (e) { return null; }
      if (!mv) return null;
    }
    var base = null;
    if (parts[5]) {
      var b = parts[5].split(',');
      var bt = parseInt(b[0], 10);
      if (isFinite(bt) && bt > 0 && bt < 3600000) base = { t: bt / 100, m: Math.max(0, parseInt(b[1], 10) || 0) };
    }
    return {
      id: String(parts[1] || '').replace(/[^a-z0-9]/gi, '').slice(0, 8),
      fen: fen,
      line: line,
      at: parseInt(parts[4], 36) || 0,
      base: base,
      name: cleanName(parts.slice(6).join('|'))
    };
  }

  /* النتيجة: FR1|id|ok|cs|m|name|at */
  function encodeResult(r) {
    return b64e([
      'FR1', r.id, r.ok ? '1' : '0',
      Math.round((r.t || 0) * 100), Math.max(0, r.m || 0),
      cleanName(r.name) || '', Number(r.at || Date.now()).toString(36)
    ].join('|'));
  }
  function decodeResult(code) {
    var raw;
    try { raw = b64d(code); } catch (e) { return null; }
    var p = String(raw || '').split('|');
    if (p.length < 6 || p[0] !== 'FR1') return null;
    var cs = parseInt(p[3], 10);
    if (!isFinite(cs) || cs < 0 || cs > 3600000) return null;
    return {
      id: String(p[1] || '').replace(/[^a-z0-9]/gi, '').slice(0, 8),
      ok: p[2] === '1',
      t: cs / 100,
      m: Math.max(0, parseInt(p[4], 10) || 0),
      name: cleanName(p[5]),
      at: parseInt(p[6], 36) || Date.now()
    };
  }
  function newId() {
    var chars = 'abcdefghijkmnpqrstuvwxyz23456789', s = '';
    for (var i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }

  /* ---------------- المحفوظ (localStorage) ---------------- */
  function blank() { return { mine: [], solved: [] }; }
  function load() {
    var raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { return blank(); }
    if (!raw) return blank();
    var d;
    try { d = JSON.parse(raw); } catch (e) { return blank(); }
    if (!d || typeof d !== 'object') return blank();
    if (!Array.isArray(d.mine)) d.mine = [];
    if (!Array.isArray(d.solved)) d.solved = [];
    return d;
  }
  function save(d) {
    try { window.localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {}
  }
  function addMine(rec) {
    var d = load();
    d.mine = d.mine.filter(function (x) { return x && x.id !== rec.id; });
    d.mine.unshift(rec);
    if (d.mine.length > 40) d.mine = d.mine.slice(0, 40);
    save(d);
  }
  function mineById(id) {
    var d = load();
    for (var i = 0; i < d.mine.length; i++) if (d.mine[i].id === id) return d.mine[i];
    return null;
  }
  function removeMine(id) {
    var d = load();
    d.mine = d.mine.filter(function (x) { return x && x.id !== id; });
    save(d);
  }
  /* بنسيب أحسن محاولة لكل كود: المحلولة قبل اللي ما اتحلتش، والأسرع بين المحلولين */
  function recordSolved(rec) {
    var d = load();
    var old = null;
    for (var i = 0; i < d.solved.length; i++) if (d.solved[i].id === rec.id) { old = d.solved[i]; break; }
    if (old) {
      if (old.ok && !rec.ok) return;
      if (old.ok === rec.ok && rec.t >= old.t) return;
      d.solved = d.solved.filter(function (x) { return x && x.id !== rec.id; });
    }
    d.solved.unshift(rec);
    if (d.solved.length > 60) d.solved = d.solved.slice(0, 60);
    save(d);
  }

  /* ---------------- المقارنة ---------------- */
  /* بيرجّع {who: 'you'|'them'|'tie'|'none', text} */
  function verdict(base, res, baseName) {
    if (!res || !res.ok) {
      if (base) return { who: 'them', text: t('notSolved') };
      return { who: 'none', text: t('failed') };
    }
    if (!base) return { who: 'none', text: t('youSolvedTheyNot') };
    var dt = base.t - res.t;
    if (Math.abs(dt) < 0.15) {
      if (res.m < (base.m || 0)) return { who: 'you', text: t('tieYou') };
      if (res.m > (base.m || 0)) return { who: 'them', text: t('tieThem') };
      return { who: 'tie', text: t('tie') };
    }
    if (dt > 0) return { who: 'you', text: t('youFaster', { s: (Math.round(dt * 10) / 10).toFixed(1) }) };
    return { who: 'them', text: t('theyFaster', { s: (Math.round(-dt * 10) / 10).toFixed(1) }) };
  }

  function uciEq(a, b) {
    if (a === b) return true;
    var A = String(a).length === 4 ? a + 'q' : String(a);
    var B = String(b).length === 4 ? b + 'q' : String(b);
    return A === B;
  }

  /* ---------------- محرّك الحل: بيتشارك بين صفحة الحل وتجربة اللغز ----------------
     بيمسك دوره هو بس: نقلات اللاعب بتتقارن بخط الحل، وردود الخصم بتتلعب لوحدها.
     أي نقلة غلط بترجع الوضع زي ما كان وبتتحسب خطأ. */
  function Solver(cfg) {
    this.fen = expandFen(cfg.fen);
    this.line = (cfg.line || []).slice();
    this.board = cfg.board || null;
    this.onEvent = cfg.onEvent || function () {};
    this.chess = new Chess(this.fen);
    this.side = this.chess.turn();
    this.step = 0;
    this.mistakes = 0;
    this.startedAt = 0;
    this.endedAt = 0;
    this.finished = false;
    this.ok = false;
  }
  Solver.prototype.start = function () {
    if (this.startedAt || this.finished) return;
    this.startedAt = Date.now();
    if (this.board) this.board.setInteractive(true);
    this.onEvent('start');
  };
  Solver.prototype.elapsed = function () {
    if (!this.startedAt) return 0;
    return (this.finished && this.endedAt ? this.endedAt : Date.now()) - this.startedAt;
  };
  Solver.prototype.canSelect = function (sq, color) {
    if (this.finished || !this.startedAt) return false;
    if (this.chess.turn() !== this.side) return false;
    return color === this.side;
  };
  Solver.prototype.movesFrom = function (sq) {
    return this.chess.moves({ square: sq, verbose: true });
  };
  Solver.prototype.handle = function (from, to) {
    if (this.finished || !this.startedAt) return;
    if (this.chess.turn() !== this.side) return;
    var self = this;
    var promo = this.chess.moves({ square: from, verbose: true }).filter(function (m) {
      return m.to === to && m.promotion;
    });
    if (promo.length) {
      if (window.Play && Play.pickPromotion) {
        Play.pickPromotion(this.side, function (pc) {
          if (!pc) { if (self.board) self.board.setPosition(self.chess); return; }
          self.apply(from, to, pc);
        });
      }
      return;
    }
    this.apply(from, to, null);
  };
  Solver.prototype.apply = function (from, to, promo) {
    var want = this.line[this.step] || '';
    var mv = null;
    try { mv = this.chess.move({ from: from, to: to, promotion: promo || 'q' }); } catch (e) { mv = null; }
    if (!mv) { if (this.board) this.board.flashIllegal(); return; }
    if (!uciEq(want, from + to + (promo || ''))) {
      this.chess.undo();
      if (this.board) { this.board.setPosition(this.chess); this.board.flashIllegal(); }
      this.mistakes++;
      if (window.Sound && Sound.illegal) Sound.illegal();
      this.onEvent('wrong', { from: from, to: to });
      return;
    }
    if (this.board) this.board.animateMove(mv);
    if (window.Sound) {
      if (mv.captured) Sound.capture(); else Sound.move();
      if (this.chess.inCheck()) Sound.check();
    }
    this.step++;
    this.onEvent('good');
    if (this.step >= this.line.length) { this.finish(true); return; }
    this.reply();
  };
  Solver.prototype.reply = function () {
    var self = this;
    var next = this.line[this.step];
    if (!next) { this.finish(true); return; }
    if (this.board) this.board.setInteractive(false);
    this.onEvent('reply');
    setTimeout(function () {
      if (self.finished) return;
      var mv = null;
      try { mv = self.chess.move({ from: next.slice(0, 2), to: next.slice(2, 4), promotion: next[4] || 'q' }); } catch (e) { mv = null; }
      if (!mv) { self.finish(true); return; }
      if (self.board) self.board.animateMove(mv);
      if (window.Sound) {
        if (mv.captured) Sound.capture(); else Sound.move();
        if (self.chess.inCheck()) Sound.check();
      }
      self.step++;
      if (self.step >= self.line.length) { self.finish(true); return; }
      if (self.board) self.board.setInteractive(true);
      self.onEvent('turn');
    }, 420);
  };
  Solver.prototype.finish = function (ok) {
    if (this.finished) return;
    this.finished = true;
    this.ok = !!ok;
    this.endedAt = Date.now();
    if (this.board) this.board.setInteractive(false);
    if (window.Sound) { if (ok) Sound.win(); else Sound.lose(); }
    this.onEvent('done', { ok: this.ok });
  };
  Solver.prototype.giveUp = function () { this.finish(false); };

  /* ---------------- حالة الصفحة اللي شغالة دلوقتي ---------------- */
  var state = { create: null, solve: null, timers: [] };
  function stopTimers() {
    for (var i = 0; i < state.timers.length; i++) { try { clearInterval(state.timers[i]); } catch (e) {} }
    state.timers = [];
  }
  function teardown() {
    stopTimers();
    if (state.solve && state.solve.board) { try { state.solve.board.destroy(); } catch (e) {} }
    if (state.create && state.create.board) { try { state.create.board.destroy(); } catch (e) {} }
    state.solve = null;
    state.create = null;
  }

  /* ---------------- هب «لغز من صاحبك» ---------------- */
  function codeFromInput(v) {
    var s = String(v || '').trim();
    if (!s) return '';
    var i = s.indexOf('#/fz/');
    if (i >= 0) s = s.slice(i + 5);
    else if (s.indexOf('/fz/') >= 0) s = s.slice(s.indexOf('/fz/') + 4);
    return s.replace(/[?#].*$/, '').replace(/[^A-Za-z0-9_-]/g, '');
  }

  function renderHub() {
    var wrap = h('<div class="page fz-page">' +
      '<div class="fz-head"><h2 class="fz-title">' + esc(t('title')) + '</h2></div>' +
      '<p class="fz-sub">' + esc(t('sub')) + '</p>' +
      '<div class="fz-cards">' +
      '  <button class="fz-card" data-go="create"><span class="fz-glyph">✎</span>' +
      '    <span class="fz-ct">' + esc(t('cCreate')) + '</span>' +
      '    <span class="fz-cd">' + esc(t('cCreateD')) + '</span></button>' +
      '  <button class="fz-card" data-go="solve"><span class="fz-glyph">♟</span>' +
      '    <span class="fz-ct">' + esc(t('cSolve')) + '</span>' +
      '    <span class="fz-cd">' + esc(t('cSolveD')) + '</span></button>' +
      '  <button class="fz-card" data-go="mine"><span class="fz-glyph">★</span>' +
      '    <span class="fz-ct">' + esc(t('cMine')) + '</span>' +
      '    <span class="fz-cd">' + esc(t('cMineD')) + '</span></button>' +
      '</div>' +
      '<div class="fz-panel">' +
      '  <h3>' + esc(t('pasteLab')) + '</h3>' +
      '  <div class="fz-paste">' +
      '    <input class="fz-input" id="fzPaste" placeholder="' + esc(t('pastePh')) + '" autocomplete="off" spellcheck="false">' +
      '    <button class="btn primary" id="fzOpen">' + esc(t('open')) + '</button>' +
      '  </div>' +
      '  <p class="fz-hint">' + esc(t('howT')) + '</p>' +
      '  <div class="fz-how">' +
      '    <div>' + esc(t('how1')) + '</div>' +
      '    <div>' + esc(t('how2')) + '</div>' +
      '    <div>' + esc(t('how3')) + '</div>' +
      '  </div>' +
      '</div>' +
      '</div>');
    document.getElementById('view').appendChild(wrap);

    wrap.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        var k = b.getAttribute('data-go');
        if (k === 'create') go('#/fzcreate');
        else if (k === 'mine') go('#/fzpmine');
        else wrap.querySelector('#fzPaste').focus();
      });
    });

    var input = wrap.querySelector('#fzPaste');
    function open() {
      var code = codeFromInput(input.value);
      if (!code) { toast(t('badCode')); input.focus(); return; }
      if (!decodePuzzle(code)) { toast(t('badCode')); input.focus(); return; }
      click();
      go('#/fz/' + code);
    }
    wrap.querySelector('#fzOpen').addEventListener('click', open);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); open(); } });
  }

  /* ---------------- صفحة العمل: الوضع ← الحل ← النشر ---------------- */
  function fenFromRecord(rec) {
    if (!rec) return null;
    var c;
    try { c = new Chess(expandFen(rec.startFen || START)); } catch (e) { return null; }
    var mv = Array.isArray(rec.moves) ? rec.moves : [];
    for (var i = 0; i < mv.length; i++) {
      var m = mv[i];
      if (!m || m.length < 2) continue;
      try { c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) { return null; }
    }
    return c.fen();
  }

  function lineSans(fen, line) {
    var out = [], c;
    try { c = new Chess(expandFen(fen)); } catch (e) { return out; }
    for (var i = 0; i < line.length; i++) {
      var mv = null;
      try { mv = c.move({ from: line[i].slice(0, 2), to: line[i].slice(2, 4), promotion: line[i][4] || 'q' }); } catch (e) { mv = null; }
      if (!mv) break;
      out.push(mv.san);
    }
    return out;
  }

  function renderCreate() {
    var C = {
      chess: new Chess(START),
      phase: 'pos',     // pos | line | locked | test
      fen0: null,
      line: [],
      base: null,
      name: playerName(),
      id: '',
      code: '',
      board: null,
      solver: null,
      testEnded: false
    };
    state.create = C;

    var wrap = h('<div class="page fz-page">' +
      '<div class="fz-head"><button class="fz-back" id="bBack">← ' + esc(t('back')) + '</button>' +
      '  <h2 class="fz-title">' + esc(t('create')) + '</h2></div>' +
      '<div class="fz-main">' +
      '  <div>' +
      '    <div class="fz-board"><div id="fzBoard" class="board-host"></div></div>' +
      '    <div class="fz-status" id="fzStatus"></div>' +
      '  </div>' +
      '  <div class="fz-side">' +
      '    <div class="fz-panel">' +
      '      <h3>' + esc(t('s1')) + '</h3>' +
      '      <p class="fz-hint">' + esc(t('s1h')) + '</p>' +
      '      <div class="fz-row">' +
      '        <button class="btn" id="bUndo">' + esc(t('undo')) + '</button>' +
      '        <button class="btn ghost" id="bReset">' + esc(t('reset')) + '</button>' +
      '      </div>' +
      '      <div class="fz-row"><button class="btn ghost" id="bCur">' + esc(t('fromCur')) + '</button></div>' +
      '      <div class="fz-row">' +
      '        <input class="fz-input" id="fFen" placeholder="' + esc(t('fenLab')) + '" autocomplete="off" spellcheck="false">' +
      '        <button class="btn" id="bFen">' + esc(t('load')) + '</button>' +
      '      </div>' +
      '      <div class="fz-fen" id="fenOut"></div>' +
      '    </div>' +
      '    <div class="fz-panel">' +
      '      <h3>' + esc(t('s2')) + '</h3>' +
      '      <p class="fz-hint">' + esc(t('s2h')) + '</p>' +
      '      <div class="fz-row">' +
      '        <button class="btn primary" id="bLine">' + esc(t('startLine')) + '</button>' +
      '        <button class="btn ghost" id="bClear">' + esc(t('clearLine')) + '</button>' +
      '      </div>' +
      '      <div class="fz-line" id="lineOut"></div>' +
      '    </div>' +
      '    <div class="fz-panel">' +
      '      <h3>' + esc(t('s3')) + '</h3>' +
      '      <div class="fz-row">' +
      '        <input class="fz-input name" id="fName" maxlength="24" placeholder="' + esc(t('namePh')) + '" value="' + esc(C.name) + '">' +
      '      </div>' +
      '      <div class="fz-row">' +
      '        <button class="btn" id="bTest">' + esc(t('test')) + '</button>' +
      '        <button class="btn primary" id="bMake">' + esc(t('make')) + '</button>' +
      '      </div>' +
      '      <div id="outBox"></div>' +
      '    </div>' +
      '  </div>' +
      '</div>');
    document.getElementById('view').appendChild(wrap);

    var q = function (id) { return wrap.querySelector('#' + id); };
    var board = new Board(q('fzBoard'), {
      orientation: 'w',
      canSelect: function (sq, color) {
        if (C.phase === 'test') return C.solver ? C.solver.canSelect(sq, color) : false;
        if (C.phase === 'pos' || C.phase === 'line') return color === C.chess.turn();
        return false;
      },
      getMoves: function (sq) {
        if (C.phase === 'test') return C.solver ? C.solver.movesFrom(sq) : [];
        return C.chess.moves({ square: sq, verbose: true });
      },
      onMove: function (from, to) {
        if (C.phase === 'test') { if (C.solver) C.solver.handle(from, to); return; }
        setupMove(from, to);
      }
    });
    C.board = board;
    board.setPosition(C.chess);

    function status(msg, bad) {
      var s = q('fzStatus');
      s.textContent = msg || '';
      s.classList.toggle('bad', !!bad);
    }

    function setupMove(from, to) {
      var promo = C.chess.moves({ square: from, verbose: true }).filter(function (m) {
        return m.to === to && m.promotion;
      });
      if (promo.length) {
        Play.pickPromotion(C.chess.turn(), function (pc) {
          if (!pc) { board.setPosition(C.chess); return; }
          apply(from, to, pc);
        });
        return;
      }
      apply(from, to, null);
    }
    function apply(from, to, promo) {
      var mv = null;
      try { mv = C.chess.move({ from: from, to: to, promotion: promo || 'q' }); } catch (e) { mv = null; }
      if (!mv) { board.flashIllegal(); if (window.Sound) Sound.illegal(); return; }
      board.animateMove(mv);
      if (window.Sound) {
        if (mv.captured) Sound.capture(); else Sound.move();
        if (C.chess.inCheck()) Sound.check();
      }
      if (C.phase === 'line') C.line.push(mv.from + mv.to + (mv.promotion || ''));
      paint();
    }

    function rebuild() {
      C.chess = new Chess(C.fen0 || START);
      for (var i = 0; i < C.line.length; i++) {
        var u = C.line[i];
        try { C.chess.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' }); } catch (e) { break; }
      }
      board.setPosition(C.chess);
    }

    function paint() {
      var fen = (C.phase === 'pos') ? C.chess.fen() : (C.fen0 || C.chess.fen());
      q('fenOut').textContent = fen;
      var sans = lineSans(C.fen0 || C.chess.fen(), C.line);
      var lineEl = q('lineOut');
      if (!sans.length) {
        lineEl.innerHTML = '<span class="fz-empty">' + esc(t('lineEmpty')) + '</span>';
      } else {
        var html = '';
        for (var i = 0; i < sans.length; i++) {
          if (i % 2 === 0) html += '<span class="fz-mv"><b>' + (i / 2 + 1) + '.</b></span>';
          html += '<span class="fz-mv">' + esc(sans[i]) + '</span>';
        }
        lineEl.innerHTML = html;
      }
      var recording = C.phase === 'line';
      q('bLine').textContent = recording ? t('stopLine') : t('startLine');
      q('bLine').classList.toggle('primary', !recording);
      q('bClear').disabled = !C.line.length;
      q('bTest').disabled = !C.line.length || C.phase === 'test';
      q('bMake').disabled = !C.line.length;
      q('bFen').disabled = C.phase === 'test';
      q('bUndo').disabled = C.phase === 'test';
      q('bReset').disabled = C.phase === 'test';
      q('bCur').disabled = C.phase === 'test';
      if (C.phase === 'line') status('\u25CF ' + t('recording'));
      else if (C.phase !== 'test') status('');
      if (C.phase !== 'test') C.testEnded = false;
    }

    /* --- الأزرار --- */
    q('bBack').addEventListener('click', function () { click(); go('#/fzp'); });

    q('bUndo').addEventListener('click', function () {
      click();
      if (C.phase === 'test') return;
      if (C.phase === 'line' && C.line.length) {
        C.line.pop();
        rebuild();
      } else {
        if (!C.chess.undo()) return;
        board.setPosition(C.chess);
      }
      paint();
    });

    q('bReset').addEventListener('click', function () {
      click();
      stopTimers();
      C.phase = 'pos';
      C.fen0 = null;
      C.line = [];
      C.base = null;
      C.code = '';
      C.chess = new Chess(START);
      board.setPosition(C.chess);
      q('outBox').innerHTML = '';
      paint();
    });

    q('bCur').addEventListener('click', function () {
      click();
      if (C.phase === 'test') return;
      var saved = window.Store ? Store.get('savedGame') : null;
      var hist = (window.History && History.all) ? History.all() : [];
      var actions = [];
      if (saved) actions.push({
        label: t('curSaved'), onClick: function () { loadFen(fenFromRecord(saved)); }
      });
      if (hist.length) actions.push({
        label: t('curLast'), onClick: function () { loadFen(fenFromRecord(hist[0])); }
      });
      actions.push({ label: t('curStart'), kind: 'ghost', onClick: function () { loadFen(START); } });
      if (!saved && !hist.length) toast(t('curNone'));
      App.modal({ title: t('pickCur'), html: '<p class="fz-hint">' + esc(t('fromCurT')) + '</p>', actions: actions });
    });

    q('bFen').addEventListener('click', function () {
      click();
      var v = q('fFen').value.trim();
      if (!v) return;
      if (!fenOk(v)) { toast(t('fenBad')); return; }
      loadFen(expandFen(v));
      q('fFen').value = '';
    });
    q('fFen').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); q('bFen').click(); }
    });

    function loadFen(fen) {
      if (!fen) { toast(t('fenBad')); return; }
      var c;
      try { c = new Chess(expandFen(fen)); } catch (e) { toast(t('fenBad')); return; }
      stopTimers();
      C.phase = 'pos';
      C.line = [];
      C.fen0 = null;
      C.base = null;
      C.code = '';
      C.chess = c;
      board.setPosition(C.chess);
      q('outBox').innerHTML = '';
      paint();
      if (C.chess.isGameOver()) toast(t('needPos'));
    }

    q('bLine').addEventListener('click', function () {
      click();
      if (C.phase === 'test') return;
      if (C.phase === 'line') { C.phase = 'locked'; paint(); return; }
      if (C.phase === 'locked') { C.phase = 'line'; paint(); return; }
      /* من وضع التجهيز: الوضع الحالي هو بداية الحل */
      if (C.chess.isGameOver()) { toast(t('needPos')); return; }
      C.fen0 = C.chess.fen();
      C.line = [];
      C.base = null;
      C.code = '';
      q('outBox').innerHTML = '';
      C.phase = 'line';
      paint();
    });

    q('bClear').addEventListener('click', function () {
      click();
      if (!C.line.length) return;
      C.line = [];
      C.base = null;
      C.code = '';
      q('outBox').innerHTML = '';
      if (C.fen0) rebuild();
      paint();
    });

    q('bTest').addEventListener('click', function () {
      click();
      if (!C.line.length) { toast(t('needLine')); return; }
      if (C.phase === 'test') { endTest(false); return; }
      startTest();
    });

    function startTest() {
      stopTimers();
      C.phase = 'test';
      C.testEnded = false;
      C.solver = new Solver({
        fen: C.fen0, line: C.line, board: board,
        onEvent: function (kind, data) {
          if (kind === 'wrong') status(t('wrong'), true);
          else if (kind === 'good') status(t('good'));
          else if (kind === 'reply') status(t('reply'));
          else if (kind === 'done') endTest(data && data.ok);
        }
      });
      board.setPosition(C.solver.chess);
      board.setInteractive(true);
      C.solver.start();
      var tick = setInterval(function () {
        if (!C.solver || C.solver.finished) return;
        status(fmtSec(C.solver.elapsed()) + ' ' + t('sec') + ' — ' + t('mistakes') + ': ' + C.solver.mistakes);
      }, 100);
      state.timers.push(tick);
      paint();
      status('0.0 ' + t('sec'));
    }

    function endTest(ok) {
      stopTimers();
      if (!C.solver) return;
      var sv = C.solver;
      C.phase = 'locked';
      var res = { ok: !!ok, t: sv.elapsed() / 1000, m: sv.mistakes };
      if (ok) C.base = { t: res.t, m: res.m };
      var box = q('outBox');
      box.innerHTML = '';
      var card = h('<div class="fz-panel">' +
        '<h3>' + esc(ok ? t('solved') : t('failed')) + '</h3>' +
        '<div class="fz-stats">' +
        '  <div class="fz-stat"><span class="v">' + esc(fmtSec(res.t * 1000)) + '</span><span class="l">' + esc(t('time')) + '</span></div>' +
        '  <div class="fz-stat"><span class="v">' + res.m + '</span><span class="l">' + esc(t('mistakes')) + '</span></div>' +
        '</div>' +
        (ok ? '<p class="fz-ok">' + esc(t('baseSaved')) + '</p>' : '') +
        '<div class="fz-row"><button class="btn" id="tAgain">' + esc(t('again')) + '</button></div>' +
        '</div>');
      box.appendChild(card);
      card.querySelector('#tAgain').addEventListener('click', function () {
        click();
        box.innerHTML = '';
        startTest();
      });
      status(ok ? t('testDone', { t: fmtSec(res.t * 1000), m: res.m + ' ' + t('mistakes') }) : t('failed'), !ok);
      C.solver = null;
      rebuild();
      paint();
      status(ok ? t('testDone', { t: fmtSec(res.t * 1000), m: res.m + ' ' + t('mistakes') }) : t('failed'), !ok);
    }

    q('bMake').addEventListener('click', function () {
      click();
      if (!C.line.length) { toast(t('needLine')); return; }
      if (C.phase === 'test') endTest(false);
      C.name = cleanName(q('fName').value);
      if (!C.id) C.id = newId();
      C.code = encodePuzzle({ id: C.id, fen: C.fen0, line: C.line, at: Date.now(), base: C.base, name: C.name });
      var link = shareLink(C.code);
      addMine({
        id: C.id, code: C.code, fen: C.fen0, line: C.line.slice(),
        name: C.name, at: Date.now(), base: C.base, results: []
      });
      var box = q('outBox');
      box.innerHTML = '';
      var panel = h('<div class="fz-panel">' +
        '<h3>' + esc(t('codeLab')) + '</h3>' +
        '<div class="fz-code" id="codeOut">' + esc(C.code) + '</div>' +
        '<div class="fz-row">' +
        '  <button class="btn primary" id="cCopy">' + esc(t('copyCode')) + '</button>' +
        '  <button class="btn" id="cLink">' + esc(t('copyLink')) + '</button>' +
        '  <button class="btn ghost" id="cShare">' + esc(t('share')) + '</button>' +
        '</div>' +
        '<div class="fz-hint" style="direction:ltr;text-align:left;word-break:break-all">' + esc(link) + '</div>' +
        (isFilePage() ? '<div class="fz-note">' + esc(t('fileNote')) + '</div>' : '') +
        '</div>');
      box.appendChild(panel);
      panel.querySelector('#cCopy').addEventListener('click', function () { click(); copyText(C.code); });
      panel.querySelector('#cLink').addEventListener('click', function () { click(); copyText(link); });
      panel.querySelector('#cShare').addEventListener('click', function () {
        click();
        shareIt(C.name, C.code, link);
      });
      paint();
      try { panel.scrollIntoView({ block: 'center' }); } catch (e) {}
    });

    paint();
  }

  function isFilePage() {
    return location.protocol === 'file:';
  }
  function shareLink(code) {
    var base = location.href.split('#')[0];
    return base + '#/fz/' + code;
  }
  function shareIt(name, code, link) {
    var text = t('solveTitle', { name: name || t('namePh') }) + '\n' + link + '\n\n' + code;
    if (navigator.share) {
      navigator.share({ title: t('title'), text: text }).catch(function () { copyText(code); });
    } else {
      copyText(code);
    }
  }

  /* ---------------- صفحة الحل ---------------- */
  function renderBadCode() {
    var wrap = h('<div class="page fz-page">' +
      '<div class="fz-head"><button class="fz-back" id="bBack">← ' + esc(t('back')) + '</button>' +
      '  <h2 class="fz-title">' + esc(t('title')) + '</h2></div>' +
      '<div class="fz-panel"><p class="fz-verdict">' + esc(t('badCode')) + '</p>' +
      '<div class="fz-row"><button class="btn primary" id="bHub">' + esc(t('cSolve')) + '</button></div></div>' +
      '</div>');
    document.getElementById('view').appendChild(wrap);
    wrap.querySelector('#bBack').addEventListener('click', function () { click(); go('#/fzp'); });
    wrap.querySelector('#bHub').addEventListener('click', function () { click(); go('#/fzp'); });
  }

  function renderSolve(code) {
    var P = decodePuzzle(code);
    if (!P) { renderBadCode(); return; }
    var own = !!mineById(P.id);
    var S = { p: P, code: code, board: null, solver: null, timer: null, started: false, done: false, res: null, own: own };
    state.solve = S;

    var who = P.name || t('namePh');
    var wrap = h('<div class="page fz-page">' +
      '<div class="fz-head"><button class="fz-back" id="bBack">← ' + esc(t('back')) + '</button>' +
      '  <h2 class="fz-title">' + esc(t('solveTitle', { name: who })) + '</h2></div>' +
      '<p class="fz-sub">' + esc(t('solveSub')) + '</p>' +
      '<div class="fz-main">' +
      '  <div>' +
      '    <div class="fz-board"><div id="fzBoard" class="board-host"></div></div>' +
      '    <div class="fz-status" id="fzStatus"></div>' +
      '  </div>' +
      '  <div class="fz-side">' +
      '    <div class="fz-panel" id="clockPanel">' +
      '      <div class="fz-clock"><b id="fzTime">0.0</b><span>' + esc(t('sec')) + '</span></div>' +
      '      <div class="fz-stats">' +
      '        <div class="fz-stat"><span class="v" id="fzMist">0</span><span class="l">' + esc(t('mistakes')) + '</span></div>' +
      '        <div class="fz-stat"><span class="v" id="fzSteps">0/' + P.line.length + '</span><span class="l">' + esc(t('moves', { n: P.line.length })) + '</span></div>' +
      '      </div>' +
      '      <div class="fz-row"><button class="btn primary" id="bStart">' + esc(t('start')) + '</button></div>' +
      '      <div class="fz-row"><button class="btn ghost" id="bGive">' + esc(t('giveUp')) + '</button></div>' +
      '      <div id="baseRow"></div>' +
      '    </div>' +
      '    <div id="resBox"></div>' +
      '  </div>' +
      '</div>');
    document.getElementById('view').appendChild(wrap);
    var q = function (id) { return wrap.querySelector('#' + id); };

    q('bBack').addEventListener('click', function () { click(); go('#/fzp'); });

    /* تحدي صاحبك: وقته وأخطاءه */
    if (P.base) {
      q('baseRow').innerHTML = '<p class="fz-hint"><b>' + esc(t('baseLab')) + ':</b> ' +
        esc(fmtSec(P.base.t * 1000)) + ' ' + esc(t('sec')) + ' — ' + esc(mistakesText(P.base.m)) + '</p>';
    } else {
      q('baseRow').innerHTML = '<p class="fz-hint">' + esc(t('noBase')) + '</p>';
    }

    var board = new Board(q('fzBoard'), {
      orientation: 'w',
      canSelect: function (sq, color) { return S.solver ? S.solver.canSelect(sq, color) : false; },
      getMoves: function (sq) { return S.solver ? S.solver.movesFrom(sq) : []; },
      onMove: function (from, to) { if (S.solver) S.solver.handle(from, to); }
    });
    S.board = board;
    board.setPosition(new Chess(P.fen));
    board.setInteractive(false);

    function status(msg, bad) {
      var s = q('fzStatus');
      s.textContent = msg || '';
      s.classList.toggle('bad', !!bad);
    }

    q('bStart').addEventListener('click', function () {
      click();
      if (S.started || S.done) return;
      S.started = true;
      q('bStart').disabled = true;
      q('bStart').textContent = t('start');
      S.solver = new Solver({
        fen: P.fen, line: P.line, board: board,
        onEvent: function (kind, data) {
          if (kind === 'wrong') status(t('wrong'), true);
          else if (kind === 'good') {
            status(t('good'));
            q('fzSteps').textContent = (S.solver ? S.solver.step : 0) + '/' + P.line.length;
          } else if (kind === 'reply') status(t('reply'));
          else if (kind === 'done') finish(data && data.ok);
        }
      });
      board.setInteractive(true);
      S.solver.start();
      status(t('yourTurn'));
      S.timer = setInterval(function () {
        if (!S.solver || S.solver.finished) return;
        q('fzTime').textContent = fmtSec(S.solver.elapsed());
        q('fzMist').textContent = S.solver.mistakes;
      }, 100);
      state.timers.push(S.timer);
    });

    q('bGive').addEventListener('click', function () {
      if (!S.solver || S.done) { go('#/fzp'); return; }
      App.modal({
        title: t('giveUp'),
        html: '<p>' + esc(t('giveUpAsk')) + '</p>',
        actions: [
          { label: t('giveUp'), kind: 'danger', onClick: function () { if (S.solver) S.solver.giveUp(); } },
          { label: t('back'), kind: 'ghost' }
        ]
      });
    });

    function finish(ok) {
      if (S.done) return;
      S.done = true;
      if (S.timer) { clearInterval(S.timer); S.timer = null; }
      var sv = S.solver;
      var tSec = sv ? sv.elapsed() / 1000 : 0;
      var m = sv ? sv.mistakes : 0;
      S.res = { ok: !!ok, t: tSec, m: m };
      q('fzTime').textContent = fmtSec(tSec * 1000);
      q('fzMist').textContent = m;
      q('fzSteps').textContent = (sv ? sv.step : 0) + '/' + P.line.length;
      q('bStart').disabled = true;
      q('bStart').style.display = 'none';
      q('bGive').textContent = t('back');
      status(ok ? t('solved') : t('failed'), !ok);

      if (!S.own) {
        recordSolved({
          id: P.id, code: code, from: P.name || '', fen: P.fen, at: Date.now(),
          t: tSec, m: m, ok: !!ok, base: P.base, line: P.line.length
        });
      }

      var v = verdict(P.base, S.res, who);
      var box = q('resBox');
      box.innerHTML = '';
      var panel = h('<div class="fz-panel">' +
        '<h3>' + esc(ok ? t('solved') : t('failed')) + '</h3>' +
        '<div class="fz-stats">' +
        '  <div class="fz-stat"><span class="v">' + esc(fmtSec(tSec * 1000)) + '</span><span class="l">' + esc(t('time')) + '</span></div>' +
        '  <div class="fz-stat"><span class="v">' + m + '</span><span class="l">' + esc(t('mistakes')) + '</span></div>' +
        '</div>' +
        '<p class="fz-verdict">' + esc(v.text) + '</p>' +
        (S.own ? '<p class="fz-hint">' + esc(t('yourTest')) + '</p>' : '') +
        '<div id="sendBox"></div>' +
        '<div class="fz-row"><button class="btn" id="bAgain">' + esc(t('again')) + '</button>' +
        '  <button class="btn ghost" id="bBack2">' + esc(t('back')) + '</button></div>' +
        '</div>');
      box.appendChild(panel);
      panel.querySelector('#bBack2').addEventListener('click', function () { click(); go('#/fzp'); });
      panel.querySelector('#bAgain').addEventListener('click', function () {
        click();
        go('#/fz/' + code);
      });

      if (!S.own) {
        var send = h('<div><div class="fz-row" style="margin-top:4px"><button class="btn primary" id="bSend">' + esc(t('sendRes')) + '</button></div>' +
          '<div id="sendOut"></div></div>');
        panel.querySelector('#sendBox').appendChild(send);
        send.querySelector('#bSend').addEventListener('click', function () {
          click();
          var out = panel.querySelector('#sendOut');
          if (out.dataset.on) return;
          out.dataset.on = '1';
          var rc = encodeResult({ id: P.id, ok: !!ok, t: tSec, m: m, name: playerName() || t('friendWord') });
          out.innerHTML = '<p class="fz-hint">' + esc(t('sendResHint')) + '</p>' +
            '<div class="fz-code">' + esc(rc) + '</div>' +
            '<div class="fz-row"><button class="btn" id="bCopyRes">' + esc(t('copy')) + '</button></div>';
          out.querySelector('#bCopyRes').addEventListener('click', function () { click(); copyText(rc); });
        });
      }
    }
  }

  /* ---------------- «ألغاز صحابي» ---------------- */
  function miniBoard(fen) {
    var rows = String(fen || START).split(' ')[0].split('/');
    var black = { k: '\u265A', q: '\u265B', r: '\u265C', b: '\u265D', n: '\u265E', p: '\u265F' };
    var white = { k: '\u2654', q: '\u2655', r: '\u2656', b: '\u2657', n: '\u2658', p: '\u2659' };
    var html = '';
    for (var r = 0; r < 8; r++) {
      var rank = rows[r] || '8', line = [];
      for (var i = 0; i < rank.length; i++) {
        var ch = rank[i];
        if (ch >= '1' && ch <= '8') { for (var k = 0; k < +ch; k++) line.push(''); }
        else line.push(ch);
      }
      for (var c = 0; c < 8; c++) {
        var p = line[c] || '';
        var cls = ((r + c) % 2 === 0) ? 'l' : 'd';
        var g = '';
        if (p) g = (p === p.toUpperCase()) ? (white[p.toLowerCase()] || '') : (black[p.toLowerCase()] || '');
        html += '<i class="' + cls + '">' + g + '</i>';
      }
    }
    return '<div class="fz-mini" aria-hidden="true">' + html + '</div>';
  }

  /* مقارنة من ناحية صاحب اللغز */
  function ownerVerdict(base, res) {
    if (!res) return 'none';
    if (!res.ok) return 'win';
    if (!base) return 'none';
    var dt = (res.t || 0) - (base.t || 0);
    if (Math.abs(dt) < 0.15) {
      if ((res.m || 0) > (base.m || 0)) return 'win';
      if ((res.m || 0) < (base.m || 0)) return 'loss';
      return 'tie';
    }
    return dt > 0 ? 'win' : 'loss';
  }

  function renderMine() {
    var d = load();
    var tab = 'mine';
    var wrap = h('<div class="page fz-page">' +
      '<div class="fz-head"><button class="fz-back" id="bBack">← ' + esc(t('back')) + '</button>' +
      '  <h2 class="fz-title">' + esc(t('mine')) + '</h2></div>' +
      '<div class="fz-tabs">' +
      '  <button class="fz-tab on" data-tab="mine">' + esc(t('tabMine')) + ' (' + d.mine.length + ')</button>' +
      '  <button class="fz-tab" data-tab="solved">' + esc(t('tabSolved')) + ' (' + d.solved.length + ')</button>' +
      '  <button class="fz-tab" data-tab="stats">' + esc(t('tabStats')) + '</button>' +
      '</div>' +
      '<div id="tabBody"></div>');
    document.getElementById('view').appendChild(wrap);
    var q = function (id) { return wrap.querySelector('#' + id); };
    q('bBack').addEventListener('click', function () { click(); go('#/fzp'); });

    wrap.querySelectorAll('.fz-tab').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        tab = b.getAttribute('data-tab');
        wrap.querySelectorAll('.fz-tab').forEach(function (x) { x.classList.toggle('on', x === b); });
        paint();
      });
    });

    function paint() {
      d = load();
      var body = q('tabBody');
      body.innerHTML = '';
      if (tab === 'mine') body.appendChild(mineList(d));
      else if (tab === 'solved') body.appendChild(solvedList(d));
      else body.appendChild(statsView(d));
    }

    function receiveBox() {
      var box = h('<div class="fz-panel">' +
        '<h3>' + esc(t('pasteRes')) + '</h3>' +
        '<div class="fz-paste">' +
        '  <input class="fz-input" id="resIn" placeholder="' + esc(t('pasteRes')) + '" autocomplete="off" spellcheck="false">' +
        '  <button class="btn primary" id="resGo">' + esc(t('load')) + '</button>' +
        '</div></div>');
      function take() {
        var code = codeFromInput(box.querySelector('#resIn').value);
        var r = code ? decodeResult(code) : null;
        if (!r) { toast(t('badCode')); return; }
        var rec = mineById(r.id);
        if (!rec) { toast(t('resUnknown')); return; }
        var all = load();
        var target = null;
        for (var i = 0; i < all.mine.length; i++) if (all.mine[i].id === r.id) target = all.mine[i];
        if (!target) { toast(t('resUnknown')); return; }
        target.results = Array.isArray(target.results) ? target.results : [];
        target.results = target.results.filter(function (x) { return !x || x.name !== r.name; });
        target.results.unshift({ name: r.name || t('namePh'), t: r.t, m: r.m, ok: r.ok, at: r.at });
        save(all);
        toast(t('resSaved', { n: r.name || t('namePh') }));
        paint();
      }
      box.querySelector('#resGo').addEventListener('click', function () { click(); take(); });
      box.querySelector('#resIn').addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); take(); }
      });
      return box;
    }

    function mineList(dd) {
      var frag = document.createDocumentFragment();
      frag.appendChild(receiveBox());
      if (!dd.mine.length) {
        var empty = h('<p class="fz-hint" style="margin-top:14px">' + esc(t('emptyMine')) + '</p>');
        frag.appendChild(empty);
        return frag;
      }
      var list = h('<div class="fz-list" style="margin-top:12px"></div>');
      dd.mine.forEach(function (rec) {
        var sans = lineSans(rec.fen, rec.line || []);
        var results = Array.isArray(rec.results) ? rec.results : [];
        var resHtml = '';
        if (!results.length) resHtml = '<div class="fz-res n">' + esc(t('waiting')) + '</div>';
        results.forEach(function (r) {
          var v = ownerVerdict(rec.base, r);
          var cls = v === 'win' ? 'w' : (v === 'loss' ? 'l' : 'n');
          var tag = v === 'win' ? t('wonTag') : (v === 'loss' ? t('lostTag') : (v === 'tie' ? t('tieTag') : ''));
          resHtml += '<div class="fz-res"><span class="' + cls + '">' +
            esc(t(r.ok ? 'resLine' : 'resFail', { n: r.name || t('namePh'), t: fmtSec((r.t || 0) * 1000) + ' ' + t('sec'), m: mistakesText(r.m) })) +
            (tag ? ' <span class="fz-tag">' + esc(tag) + '</span>' : '') +
            '</span></div>';
        });
        var item = h('<div class="fz-item">' + miniBoard(rec.fen) +
          '<div class="fz-item-main">' +
          '  <div class="fz-item-top"><b>#' + esc(rec.id) + '</b>' +
          '    <span class="fz-tag">' + esc(t('moves', { n: (rec.line || []).length })) + '</span>' +
          '    <span>' + esc(stamp(rec.at)) + '</span>' +
          (rec.base ? '<span class="fz-tag">' + esc(fmtSec(rec.base.t * 1000)) + ' ' + esc(t('sec')) + '</span>' : '') +
          '  </div>' +
          '  <div class="fz-line">' + sans.map(function (s) { return '<span class="fz-mv">' + esc(s) + '</span>'; }).join('') + '</div>' +
          '  ' + resHtml +
          '  <div class="fz-item-actions">' +
          '    <button class="btn" data-a="code">' + esc(t('copyCode')) + '</button>' +
          '    <button class="btn ghost" data-a="link">' + esc(t('copyLink')) + '</button>' +
          '    <button class="btn ghost" data-a="open">' + esc(t('openIt')) + '</button>' +
          '    <button class="btn ghost" data-a="del">' + esc(t('del')) + '</button>' +
          '  </div>' +
          '</div></div>');
        item.querySelectorAll('[data-a]').forEach(function (b) {
          b.addEventListener('click', function () {
            click();
            var a = b.getAttribute('data-a');
            if (a === 'code') copyText(rec.code);
            else if (a === 'link') copyText(shareLink(rec.code));
            else if (a === 'open') go('#/fz/' + rec.code);
            else if (a === 'del') {
              App.modal({
                title: t('del'), html: '<p>' + esc(t('delAsk')) + '</p>',
                actions: [
                  { label: t('del'), kind: 'danger', onClick: function () { removeMine(rec.id); paint(); } },
                  { label: t('back'), kind: 'ghost' }
                ]
              });
            }
          });
        });
        list.appendChild(item);
      });
      frag.appendChild(list);
      return frag;
    }

    function solvedList(dd) {
      var frag = document.createDocumentFragment();
      if (!dd.solved.length) {
        frag.appendChild(h('<p class="fz-hint">' + esc(t('emptySolved')) + '</p>'));
        return frag;
      }
      var list = h('<div class="fz-list"></div>');
      dd.solved.forEach(function (rec) {
        var v = verdict(rec.base, rec, rec.from);
        var cls = v.who === 'you' ? 'w' : (v.who === 'them' ? 'l' : 'n');
        var item = h('<div class="fz-item">' + miniBoard(rec.fen) +
          '<div class="fz-item-main">' +
          '  <div class="fz-item-top"><b>' + esc(rec.from || t('namePh')) + '</b>' +
          '    <span class="fz-tag">' + esc(t('moves', { n: rec.line || 0 })) + '</span>' +
          '    <span>' + esc(stamp(rec.at)) + '</span></div>' +
          '  <div class="fz-res"><span class="' + cls + '">' + esc(v.text) + '</span></div>' +
          '  <div class="fz-res n">' + esc(t('time')) + ': ' + esc(fmtSec((rec.t || 0) * 1000)) + ' ' + esc(t('sec')) +
          ' — ' + esc(mistakesText(rec.m)) +
          (rec.base ? ' — ' + esc(t('baseLab')) + ': ' + esc(fmtSec(rec.base.t * 1000)) + ' ' + esc(t('sec')) : '') + '</div>' +
          '  <div class="fz-item-actions">' +
          '    <button class="btn ghost" data-a="open">' + esc(t('openIt')) + '</button>' +
          '  </div>' +
          '</div></div>');
        item.querySelector('[data-a="open"]').addEventListener('click', function () { click(); go('#/fz/' + rec.code); });
        list.appendChild(item);
      });
      frag.appendChild(list);
      return frag;
    }

    function statsView(dd) {
      var solvedOk = dd.solved.filter(function (r) { return r && r.ok; });
      var wins = 0, losses = 0, ties = 0;
      dd.solved.forEach(function (r) {
        if (!r) return;
        var v = verdict(r.base, r, r.from);
        if (v.who === 'you') wins++;
        else if (v.who === 'them') losses++;
        else if (v.who === 'tie') ties++;
      });
      dd.mine.forEach(function (rec) {
        (rec.results || []).forEach(function (r) {
          var v = ownerVerdict(rec.base, r);
          if (v === 'win') wins++;
          else if (v === 'loss') losses++;
          else if (v === 'tie') ties++;
        });
      });
      var best = null, sum = 0, mist = 0;
      solvedOk.forEach(function (r) {
        if (best == null || r.t < best) best = r.t;
        sum += r.t || 0;
        mist += r.m || 0;
      });
      var avg = solvedOk.length ? sum / solvedOk.length : null;
      function cell(v, l) {
        return '<div class="fz-stat fz-big"><span class="v">' + esc(v) + '</span><span class="l">' + esc(l) + '</span></div>';
      }
      var grid = h('<div class="fz-statgrid">' +
        cell(dd.mine.length, t('stCreated')) +
        cell(solvedOk.length, t('stSolved')) +
        cell(wins, t('stWins')) +
        cell(losses, t('stLosses')) +
        cell(best != null ? fmtSec(best * 1000) + ' ' + t('sec') : t('none'), t('stBest')) +
        cell(avg != null ? fmtSec(avg * 1000) + ' ' + t('sec') : t('none'), t('stAvg')) +
        cell(mist, t('stMist')) +
        cell(ties, '=') +
        '</div>');
      return grid;
    }

    paint();
  }

  /* ---------------- الربط بالموقع ---------------- */
  function routeName() {
    return (location.hash || '#/home').replace(/^#\/?/, '').split('/')[0] || 'home';
  }
  function renderRoute(name, parts) {
    if (name === 'fzp') renderHub();
    else if (name === 'fzcreate') renderCreate();
    else if (name === 'fzpmine') renderMine();
    else if (name === 'fz') renderSolve((parts && parts[1]) || '');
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
    if (sec.querySelector('[data-fz]')) return;
    var card = h('<button class="mode-card" data-fz="#/fzp">' +
      '<span class="mode-glyph">\uD83E\uDDE9</span>' +
      '<span class="mode-title">' + esc(t('nav')) + '</span>' +
      '<span class="mode-desc">' + esc(t('homeDesc')) + '</span></button>');
    card.addEventListener('click', function () { click(); go('#/fzp'); });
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

  window.FriendPuzzle = {
    ROUTES: ROUTES,
    encodePuzzle: encodePuzzle,
    decodePuzzle: decodePuzzle,
    encodeResult: encodeResult,
    decodeResult: decodeResult,
    shortFen: shortFen,
    expandFen: expandFen,
    shareLink: shareLink,
    load: load
  };

  if (!install()) document.addEventListener('DOMContentLoaded', install);
})();
