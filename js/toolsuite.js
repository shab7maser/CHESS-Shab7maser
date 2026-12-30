/* v59 — حزمة «الأدوات» لموقع الشطرنج Shab7maser.

   ملف جديد بالكامل (js/toolsuite.js + css/toolsuite.css) وكل ربطه بيحصل
   وقت التشغيل باللف حوالين الدوال المنشورة: App.render / App.renderHome /
   App.renderSettings / App.renderOpenSetup / History.render / Play.renderGame /
   Play.refresh / Game.prototype.doMove / Game.prototype.remoteMove /
   Engine.getMove. مفيش أي سطر اتغير جوه ملفات الموقع التانية غير سطر الـCSS
   وسطر الـscript في index.html، وسطرين PRECACHE في sw.js.

   اللي جواه:
     ١) PGN: تصدير أي مباراة، استيراد ملف أو نص، وفتح المستورد في التحليل،
        ومشاركة مباراة كرابط الـPGN متشفّر في الـhash (#/pgn/...).
     ٢) كيبورد: أسهم لتحريك مؤشر المربعات، Enter للاختيار/النقلة، Esc للإلغاء،
        U / F / N زي ما كانوا، وShift+سهم لمعاينة النقلات، وشاشة مساعدة.
     ٣) إشعارات المتصفح لما دورك في مباراة صحاب أو لما التاب مش نشط، والإذن
        بيتطلب مرة واحدة بس من الإعدادات.
     ٤) نطق النقلات بالعربي (SpeechSynthesis) بمفتاح في الإعدادات، مقفول افتراضيًا.
     ٥) ٤ أنماط بوت (هجومي / دفاعي / جامبيت / موضعي) بأوزان اختيار مختلفة عند
        المحرك — نفس العمق ونفس المستوى، مش تغيير قوة.
     ٦) إحصائيات كل افتتاح: عدد المباريات ونسبة الفوز، من السجل + جدول
        الافتتاحيات اللي في js/anplus.js (AnPlus.openings).
   كل النصوص هنا جوه الملف، فمفيش أي تعديل على js/i18n.js. */
(function () {
  'use strict';

  if (window.ToolSuite && window.ToolSuite.__v59) return;

  /* ====================== الكلام ====================== */
  var TEXT = {
    ar: {
      page: 'الأدوات',
      sub: 'تصدير واستيراد PGN، الكيبورد، الإشعارات، نطق النقلات، أنماط البوت، وإحصائيات كل افتتاح.',
      tabPgn: 'PGN',
      tabKeys: 'الكيبورد',
      tabNotif: 'الإشعارات',
      tabSpeech: 'النطق',
      tabBots: 'أنماط البوت',
      tabOpen: 'الافتتاحيات',

      exportTitle: 'صدّر مباراة',
      exportHint: 'أي مباراة من السجل تنزل كملف .pgn بنفس اسمها.',
      exportAll: 'صدّر كل المباريات',
      share: 'رابط',
      shareTitle: 'رابط المباراة',
      shareHint: 'الرابط فيه الـPGN نفسه، فأي حد يفتحه المباراة تفتح عنده في التحليل على طول.',
      copy: 'انسخ الرابط',
      copied: 'الرابط اتنسخ',
      copyFail: 'حدد الرابط وانسخه بإيدك',
      exportDone: 'الملف نزل',

      importTitle: 'استورد PGN',
      importHint: 'الصق نص PGN أو اختار ملف من الجهاز — المباراة بتتضاف للسجل وتفتح في التحليل.',
      paste: 'الصق نص PGN هنا…',
      pickFile: 'اختار ملف .pgn',
      importGo: 'استورد وافتح في التحليل',
      importDone: 'اتضافت {n} مباراة للسجل',
      importNone: 'مفيش مباراة تصلح في النص ده',
      importErr: 'مش قادر أقرا الملف',
      noGames: 'لسه مفيش مباريات في السجل — العب مباراة أو استورد ملف PGN.',
      openAnalysis: 'افتح في التحليل',
      rowTools: 'أدوات المباراة',

      keysTitle: 'مفاتيح الكيبورد',
      keysSub: 'على الكمبيوتر، وانت جوه صفحة اللعب.',
      keyArrows: 'تحريك المؤشر بين المربعات',
      keyEnter: 'اختيار القطعة / تنفيذ النقلة',
      keyEsc: 'إلغاء الاختيار أو قفل النافذة',
      keyU: 'تراجع عن نقلة',
      keyF: 'قلب اللوحة',
      keyN: 'مباراة جديدة',
      keyShift: 'التنقل بين النقلات (معاينة)',
      keyHelp: 'شاشة المساعدة دي',
      helpOpen: 'افتح شاشة المساعدة',
      helpTitle: 'مفاتيح الكيبورد',
      close: 'تمام',
      cursorHint: 'المؤشر على',

      notifTitle2: 'إشعارات دورك',
      notifHint: 'إشعار من المتصفح لما دورك في مباراة صحاب، أو لما التاب مش نشط. الإذن بيتطلب مرة واحدة بس.',
      notifAllow: 'اسمح بالإشعارات',
      notifOn: 'شغّل إشعارات دورك',
      notifGranted: 'الإذن متاح',
      notifDefault: 'لسه مطلبش الإذن',
      notifDenied: 'الإذن مرفوض من المتصفح',
      notifUnsupported: 'المتصفح مش بيدعم الإشعارات',
      notifDeniedHint: 'من إعدادات المتصفح للموقع ده: الإشعارات ← السماح، وبعدين ارجع شغّل الإشعارات.',
      notifTest: 'جرّب إشعار',
      notifTestTitle: 'دورك في مباراة الصحاب',
      notifTestBody: 'ده إشعار تجربة من صفحة الأدوات.',
      notifNeedPerm: 'لازم تسمح بالإشعارات الأول.',
      notifSent: 'الإشعار اتبعت',
      notifTurnTitle: 'دورك!',
      notifTurnBody: 'دورك في مباراة الصحاب.',
      notifTurnBodyOpp: 'دورك ضد {name}.',

      speechTitle2: 'نطق النقلات',
      speechHint: 'النقلة تتقال بالعربي بعد ما تتلعب: «الحصان إلى f3»، «كش»، «كش مات».',
      speechOn: 'انطق النقلات',
      speechTry: 'جرّب',
      speechSample: 'الحصان إلى f3، كش',
      speechUnsupported: 'المتصفح مش بيدعم النطق.',
      speechNoVoice: 'مفيش صوت عربي على الجهاز — هينطق بالصوت الافتراضي.',

      botsTitle: 'أنماط البوت',
      botsHint: '٤ أنماط بتغيّر أوزان اختيار النقلة عند المحرك، مش قوته: نفس العمق ونفس المستوى.',
      botsPick: 'نمط الخصم',
      botsNone: 'عادي',
      botsNote: 'النمط بيتحفظ، وبيشتغل على مباريات البوت الجديدة.',
      botAggressive: 'هجومي',
      botAggressiveD: 'بيدوّر على الكش والأكل والضغط على الملك، وممكن يسيب مادة بسيطة.',
      botDefensive: 'دفاعي',
      botDefensiveD: 'بيحافظ على قطعه ويحصّن ملكه، وبياخد المقايضات الآمنة.',
      botGambit: 'جامبيت',
      botGambitD: 'بيضحي بمادة مقابل مبادرة: كش وضغط وطرق مفتوحة.',
      botPositional: 'موضعي',
      botPositionalD: 'بيحب الوسط والتطوير وبيتجنب المخاطرة.',

      openTitle2: 'إحصائيات الافتتاحيات',
      openHint: 'لكل افتتاح بيلعبه: عدد المباريات ونسبة الفوز.',
      openName: 'الافتتاح',
      openGames: 'مباريات',
      openWins: 'فوز',
      openRate: 'نسبة الفوز',
      openEmpty: 'لسه مفيش مباريات كفاية — العب شوية وهتلاقي إحصائياتك هنا.',
      openUnknown: 'افتتاح مش معروف',

      fab: 'الأدوات',
      settingsGroup: 'الأدوات',
      settingsLink: 'افتح صفحة الأدوات',
      shareOpen: 'المباراة اتفتحت في التحليل'
    },
    en: {
      page: 'Tools',
      sub: 'PGN export and import, keyboard, notifications, spoken moves, bot styles and per-opening stats.',
      tabPgn: 'PGN',
      tabKeys: 'Keyboard',
      tabNotif: 'Notifications',
      tabSpeech: 'Speech',
      tabBots: 'Bot styles',
      tabOpen: 'Openings',

      exportTitle: 'Export a game',
      exportHint: 'Any game in the history downloads as a .pgn file with its own name.',
      exportAll: 'Export every game',
      share: 'Link',
      shareTitle: 'Game link',
      shareHint: 'The link carries the PGN itself, so whoever opens it gets the game straight in the analysis page.',
      copy: 'Copy the link',
      copied: 'Link copied',
      copyFail: 'Select the link and copy it yourself',
      exportDone: 'File downloaded',

      importTitle: 'Import PGN',
      importHint: 'Paste PGN text or pick a file — the game joins the history and opens in the analysis page.',
      paste: 'Paste PGN text here…',
      pickFile: 'Pick a .pgn file',
      importGo: 'Import and open in analysis',
      importDone: '{n} game(s) added to the history',
      importNone: 'No playable game in that text',
      importErr: 'Could not read that file',
      noGames: 'No games yet — play one or import a PGN file.',
      openAnalysis: 'Open in analysis',
      rowTools: 'Game tools',

      keysTitle: 'Keyboard shortcuts',
      keysSub: 'On a computer, inside the game page.',
      keyArrows: 'Move the cursor between squares',
      keyEnter: 'Pick a piece / play the move',
      keyEsc: 'Cancel the selection or close a dialog',
      keyU: 'Undo a move',
      keyF: 'Flip the board',
      keyN: 'New game',
      keyShift: 'Step through the moves (preview)',
      keyHelp: 'This help screen',
      helpOpen: 'Open the help screen',
      helpTitle: 'Keyboard shortcuts',
      close: 'Got it',
      cursorHint: 'Cursor on',

      notifTitle2: 'Your-turn notifications',
      notifHint: 'A browser notification when it is your turn in a friend game, or when the tab is not active. The permission is asked once only.',
      notifAllow: 'Allow notifications',
      notifOn: 'Turn on your-turn notifications',
      notifGranted: 'Permission granted',
      notifDefault: 'Permission not asked yet',
      notifDenied: 'Permission blocked by the browser',
      notifUnsupported: 'This browser has no notifications',
      notifDeniedHint: 'In the browser settings for this site: Notifications → Allow, then turn the switch on again.',
      notifTest: 'Send a test notification',
      notifTestTitle: 'Your turn in the friend game',
      notifTestBody: 'A test notification from the tools page.',
      notifNeedPerm: 'Allow notifications first.',
      notifSent: 'Notification sent',
      notifTurnTitle: 'Your turn!',
      notifTurnBody: 'Your turn in the friend game.',
      notifTurnBodyOpp: 'Your turn against {name}.',

      speechTitle2: 'Spoken moves',
      speechHint: 'Each move is spoken in Arabic after it is played: “knight to f3”, “check”, “checkmate”.',
      speechOn: 'Speak the moves',
      speechTry: 'Try it',
      speechSample: 'knight to f3, check',
      speechUnsupported: 'This browser has no speech.',
      speechNoVoice: 'No Arabic voice on this device — the default voice will read it.',

      botsTitle: 'Bot styles',
      botsHint: 'Four styles change the move-choice weights in the engine, not its strength: same depth, same level.',
      botsPick: 'Opponent style',
      botsNone: 'Plain',
      botsNote: 'The style is remembered and applies to new bot games.',
      botAggressive: 'Aggressive',
      botAggressiveD: 'Hunts checks, captures and the enemy king, and may give away a little material.',
      botDefensive: 'Defensive',
      botDefensiveD: 'Keeps its pieces and its king safe, and takes the safe trades.',
      botGambit: 'Gambit',
      botGambitD: 'Gives material for the initiative: checks, pressure and open lines.',
      botPositional: 'Positional',
      botPositionalD: 'Likes the centre, development, and no risk.',

      openTitle2: 'Opening stats',
      openHint: 'For every opening you play: games and win rate.',
      openName: 'Opening',
      openGames: 'Games',
      openWins: 'Wins',
      openRate: 'Win rate',
      openEmpty: 'Not enough games yet — play a few and your stats show up here.',
      openUnknown: 'Unrecognised opening',

      fab: 'Tools',
      settingsGroup: 'Tools',
      settingsLink: 'Open the tools page',
      shareOpen: 'The game opened in analysis'
    }
  };

  function langKey() {
    var l = '';
    try { l = (window.I18N && I18N.getLang && I18N.getLang()) || ''; } catch (e) {}
    if (!l) return 'ar';
    return (l === 'ar' || l === 'eg' || l.indexOf('ar-') === 0) ? 'ar' : 'en';
  }

  function s(k, p) {
    var d = TEXT[langKey()] || TEXT.ar;
    var v = d[k];
    if (v == null) v = TEXT.ar[k];
    if (v == null) return '';
    if (p) v = String(v).replace(/\{(\w+)\}/g, function (m, key) { return p[key] != null ? p[key] : m; });
    return v;
  }

  function esc(v) {
    if (window.App && App.esc) return App.esc(String(v == null ? '' : v));
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function click() {
    try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {}
  }

  function toast(msg) {
    try { if (window.App && App.toast) App.toast(msg); } catch (e) {}
  }

  /* ====================== الحالة ====================== */
  var K = {
    speech: 'tsSpeech',      // نطق النقلات (مقفول افتراضيًا)
    notif: 'tsNotif',        // إشعارات دورك
    asked: 'tsPermAsked',    // الإذن اتطلب مرة واحدة
    style: 'botStyle',       // نمط البوت المختار
    tab: 'tsTab'             // تاب صفحة الأدوات
  };

  var S = {
    toolsRoute: false,
    activeStyle: '',      // النمط الشغال في المباراة الحالية
    cursor: null,         // مربع مؤشر الكيبورد
    lastNotify: 0,
    lastSpoken: '',
    conn: null,           // اتصال صاحب المباراة اللي بنسمع عليه
    watch: null,
    helpOpen: false
  };

  function get(k, d) {
    try {
      var v = window.Store ? Store.get(k) : undefined;
      return (v === undefined || v === null) ? d : v;
    } catch (e) { return d; }
  }

  function set(k, v) {
    try { if (window.Store) Store.set(k, v); } catch (e) {}
  }

  /* ====================== ١) PGN ====================== */

  function b64urlEncode(str) {
    var bytes = new TextEncoder().encode(String(str));
    var bin = '';
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function b64urlDecode(str) {
    var b = String(str).replace(/-/g, '+').replace(/_/g, '/');
    while (b.length % 4) b += '=';
    var bin = atob(b);
    var bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder().decode(bytes);
  }

  function pgnOf(rec) {
    if (!window.PGN) return '';
    try { return PGN.write(rec) || ''; } catch (e) { return ''; }
  }

  /* ملف .pgn بنفس اسم المباراة اللي في السجل (js/pgn.js بيكتب الاسم) */
  function exportGame(rec) {
    if (!rec || !window.PGN) return false;
    try { return !!PGN.download(rec); } catch (e) { return false; }
  }

  function exportAll() {
    if (!window.History || !window.PGN) return false;
    var list = History.all();
    if (!list.length) return false;
    try { return !!PGN.downloadAll(list); } catch (e) { return false; }
  }

  function shareLink(rec) {
    var text = pgnOf(rec);
    if (!text) return '';
    var base = location.href.split('#')[0];
    return base + '#/pgn/' + b64urlEncode(text);
  }

  function copyText(text) {
    var done = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () { toast(s('copied')); }, function () {});
        return true;
      }
    } catch (e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', 'readonly');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      done = document.execCommand('copy');
      document.body.removeChild(ta);
    } catch (e) { done = false; }
    toast(done ? s('copied') : s('copyFail'));
    return done;
  }

  /* استيراد نص PGN: بيرجّع id أحدث مباراة اتضافت، أو '' */
  function importText(text) {
    if (!text || !window.PGN || !window.History) return '';
    var res = null;
    try { res = PGN.importText(String(text)); } catch (e) { res = null; }
    if (!res || !res.added || !res.ids || !res.ids.length) return '';
    return res.ids[res.ids.length - 1];
  }

  function readFile(file, cb) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () { cb(String(reader.result || '')); };
    reader.onerror = function () { cb(''); };
    reader.readAsText(file);
  }

  function openInAnalysis(id) {
    if (!id) return false;
    try { App.go('#/analysis/' + id); return true; } catch (e) { return false; }
  }

  /* الرابط المشترك: #/pgn/<base64url> — بيتقرا أول ما الصفحة تفتح */
  function shareHash() {
    var m = /^#\/pgn\/([A-Za-z0-9\-_]+)/.exec(location.hash || '');
    return m ? m[1] : '';
  }

  function handleShareHash() {
    var data = shareHash();
    if (!data) return false;
    var text = '';
    try { text = b64urlDecode(data); } catch (e) { text = ''; }
    var id = text ? importText(text) : '';
    var base = location.pathname + location.search;
    if (id) {
      toast(s('shareOpen'));
      try { location.replace(base + '#/analysis/' + id); } catch (e) {}
    } else {
      toast(s('importNone'));
      try { location.replace(base + '#/history'); } catch (e) {}
    }
    return true;
  }

  /* ====================== ٢) الكيبورد ====================== */

  function liveGame() {
    var g = window.Play && Play.game;
    if (!g || !g.chess || !g.board || !g.board.host) return null;
    if (!document.body.contains(g.board.host)) return null;
    if (document.querySelector('.analysis-page')) return null;
    return g;
  }

  function cursorOf(g) {
    if (S.cursor && /^[a-h][1-8]$/.test(S.cursor)) return S.cursor;
    S.cursor = g.playerColor === 'b' ? 'e7' : 'e2';
    return S.cursor;
  }

  function paintCursor(g) {
    var host = g.board.host;
    var sqs = host.querySelectorAll('.sq');
    for (var i = 0; i < sqs.length; i++) sqs[i].classList.remove('ts-cursor');
    var el = g.board.squareEl(cursorOf(g));
    if (el) el.classList.add('ts-cursor');
  }

  function moveCursor(g, dc, dr) {
    var pos = g.board.squareToPos(cursorOf(g));
    if (!pos) return;
    var col = Math.max(0, Math.min(7, pos.col + dc));
    var row = Math.max(0, Math.min(7, pos.row + dr));
    var next = g.board.posToSquare(col, row);
    if (!next) return;
    S.cursor = next;
    paintCursor(g);
  }

  function activateCursor(g) {
    var sq = cursorOf(g);
    var board = g.board;
    if (board.selected && board.legalTargets && board.legalTargets.indexOf(sq) > -1 && sq !== board.selected) {
      board.tryMove(board.selected, sq);
      return true;
    }
    if (board.selected === sq) { board.clearSelection(); return true; }
    var piece = null;
    try { piece = g.chess.get(sq); } catch (e) { piece = null; }
    if (!piece) { board.clearSelection(); return true; }
    var ok = true;
    try { ok = g.canSelect ? g.canSelect(sq, piece.color) : true; } catch (e) { ok = true; }
    if (!ok) { board.clearSelection(); return true; }
    var moves = [];
    try { moves = g.chess.moves({ square: sq, verbose: true }) || []; } catch (e) { moves = []; }
    board.select(sq, moves);
    return true;
  }

  function helpRows() {
    var rows = [
      ['← → ↑ ↓', s('keyArrows')],
      ['Enter', s('keyEnter')],
      ['Esc', s('keyEsc')],
      ['U', s('keyU')],
      ['F', s('keyF')],
      ['N', s('keyN')],
      ['Shift + ← →', s('keyShift')],
      ['?', s('keyHelp')]
    ];
    return '<div class="ts-help">' + rows.map(function (r) {
      return '<div class="ts-help-row"><span class="ts-help-txt">' + esc(r[1]) + '</span>' +
        '<kbd class="ts-kbd">' + esc(r[0]) + '</kbd></div>';
    }).join('') + '</div>';
  }

  function helpModal() {
    if (!window.App) return null;
    S.helpOpen = true;
    var ov = App.modal({
      title: s('helpTitle'),
      html: '<p class="ts-help-sub">' + esc(s('keysSub')) + '</p>' + helpRows(),
      actions: [{ label: s('close'), kind: 'primary', onClick: function () { S.helpOpen = false; } }]
    });
    return ov;
  }

  function typingIn(e) {
    var el = e.target || {};
    var tag = String(el.tagName || '').toUpperCase();
    return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable === true;
  }

  function onKeyDown(e) {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    if (typingIn(e)) return;

    if (e.key === 'Escape') {
      var g0 = liveGame();
      if (!g0) return;
      if (window.Play && Play.previewExit && Play.previewExit()) { e.preventDefault(); return; }
      if (g0.board.selected) { g0.board.clearSelection(); e.preventDefault(); return; }
      return;   // النوافذ المفتوحة: app.js بيقفلها بنفسه
    }

    if (e.key === '?' || e.key === '؟' || (e.key === '/' && e.shiftKey)) {
      if (document.querySelector('.overlay')) return;
      e.preventDefault();
      helpModal();
      return;
    }

    var g = liveGame();
    if (!g) return;
    if (document.querySelector('.overlay')) return;

    var k = String(e.key || '');
    if (k === 'ArrowLeft' || k === 'ArrowRight' || k === 'ArrowUp' || k === 'ArrowDown') {
      if (e.shiftKey) {
        var step = (k === 'ArrowLeft' || k === 'ArrowUp') ? -1 : 1;
        if (window.Play && Play.previewStep && Play.previewStep(step)) e.preventDefault();
        return;
      }
      var dc = k === 'ArrowLeft' ? -1 : (k === 'ArrowRight' ? 1 : 0);
      var dr = k === 'ArrowUp' ? -1 : (k === 'ArrowDown' ? 1 : 0);
      e.preventDefault();
      if (window.Play && Play.previewExit) Play.previewExit();
      moveCursor(g, dc, dr);
      return;
    }

    if (k === 'Enter') {
      e.preventDefault();
      if (window.Play && Play.previewExit) Play.previewExit();
      paintCursor(g);
      activateCursor(g);
      return;
    }

    var low = k.toLowerCase();
    if (low === 'u') {
      var ub = document.getElementById('btnUndo');
      if (ub && !ub.disabled) { e.preventDefault(); ub.click(); }
      return;
    }
    if (low === 'f') {
      var fb = document.getElementById('btnFlip');
      if (fb && !fb.disabled) { e.preventDefault(); fb.click(); }
      return;
    }
    if (low === 'n') {
      e.preventDefault();
      if (App.newGameKey) App.newGameKey();
    }
  }

  /* ====================== ٣) إشعارات المتصفح ====================== */

  function permission() {
    try {
      if (!window.Notification) return 'unsupported';
      return Notification.permission || 'default';
    } catch (e) { return 'unsupported'; }
  }

  function notifEnabled() { return !!get(K.notif, false); }

  function setNotif(v) {
    set(K.notif, !!v);
    syncSettings();
    return notifEnabled();
  }

  /* الإذن بيتطلب من هنا بس (زرار في الإعدادات) ومرة واحدة */
  function askPermission() {
    if (permission() === 'granted') { syncSettings(); return Promise.resolve('granted'); }
    if (permission() === 'unsupported') return Promise.resolve('unsupported');
    if (permission() === 'denied') return Promise.resolve('denied');
    set(K.asked, true);
    var p;
    try { p = Notification.requestPermission(); } catch (e) { return Promise.resolve('denied'); }
    return Promise.resolve(p).then(function (res) {
      syncSettings();
      return res || permission();
    }).catch(function () { return permission(); });
  }

  function fireNotify(title, body) {
    if (!notifEnabled()) return false;
    if (permission() !== 'granted') return false;
    var opts = { body: body || '', tag: 'shab7maser-turn', icon: 'icons/icon-192.png' };
    try {
      var n = new Notification(title || s('notifTurnTitle'), opts);
      try { if (n && n.close) setTimeout(function () { try { n.close(); } catch (e) {} }, 9000); } catch (e) {}
      S.lastNotify = Date.now();
      return true;
    } catch (e) { return false; }
  }

  /* دورك: مباراة صحاب دايمًا، وأي وضع تاني لو التاب مش نشط */
  function turnNotify(g) {
    if (!notifEnabled()) return false;
    var mode = g && g.mode;
    if (!(mode === 'online' || document.hidden)) return false;
    if (Date.now() - S.lastNotify < 4000) return false;
    var opp = '';
    try { opp = (window.Play && Play.online && Play.online.oppName) || ''; } catch (e) {}
    return fireNotify(s('notifTurnTitle'), opp ? s('notifTurnBodyOpp', { name: opp }) : s('notifTurnBody'));
  }

  /* ====================== ٤) نطق النقلات ====================== */

  var PIECE_AR = { p: 'البيدق', n: 'الحصان', b: 'الفيل', r: 'الرخ', q: 'الوزير', k: 'الملك' };

  function speechOn() { return !!get(K.speech, false); }

  function setSpeech(v) {
    set(K.speech, !!v);
    syncSettings();
    return speechOn();
  }

  function arVoice() {
    try {
      if (!window.speechSynthesis || !speechSynthesis.getVoices) return null;
      var list = speechSynthesis.getVoices() || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i] && /^ar/i.test(String(list[i].lang || ''))) return list[i];
      }
    } catch (e) {}
    return null;
  }

  function speak(text) {
    if (!text) return false;
    if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') return false;
    if (get('muted', false) === true) return false;
    try {
      var u = new SpeechSynthesisUtterance(String(text));
      var v = arVoice();
      u.lang = v && v.lang ? v.lang : 'ar-EG';
      if (v) u.voice = v;
      u.rate = 0.95;
      u.pitch = 1;
      /* بنلغي الطابور بس لما يبقى فيه كلام متراكم (نقلات سريعة)، مش كلام
         أي حزمة تانية بيتكلم في نفس اللحظة */
      try {
        if (speechSynthesis.speaking && speechSynthesis.pending) speechSynthesis.cancel();
      } catch (e) {}
      speechSynthesis.speak(u);
      S.lastSpoken = String(text);
      return true;
    } catch (e) { return false; }
  }

  /* «الحصان إلى f3» / «البيدق يأخذ على e5» / «كش» / «كش مات» */
  function moveWords(mv, chess) {
    if (!mv) return '';
    var flags = String(mv.flags || '');
    if (flags.indexOf('k') > -1) return 'تبييت قصير';
    if (flags.indexOf('q') > -1) return 'تبييت طويل';
    var name = PIECE_AR[mv.piece] || PHRASE('القطعة');
    var out = name + (mv.captured ? ' يأخذ على ' : ' إلى ') + mv.to;
    if (mv.promotion) out += ' وترقية إلى ' + (PIECE_AR[mv.promotion] || PHRASE('وزير'));
    var mate = false, chk = false;
    try {
      mate = !!(chess && chess.isCheckmate && chess.isCheckmate());
      chk = !!(chess && chess.inCheck && chess.inCheck());
    } catch (e) { mate = false; chk = false; }
    if (mate) out += ' كش مات';
    else if (chk) out += ' كش';
    return out;
  }

  function sayMove(mv, chess) {
    if (!speechOn() || !mv) return false;
    return speak(moveWords(mv, chess));
  }

  /* ====================== ٥) أنماط البوت ======================
     النمط مش بيغيّر قوة المحرك: نفس العمق ونفس مستوى المهارة ونفس الـMultiPV.
     اللي بيتغير هو أوزان الاختيار بين أحسن ٥ نقلات اللي المحرك رشحهم:
     كل نقلة بتاخد تقييم المحرك + وزن بيعبّر عن أسلوب النمط. */

  var STYLES = [
    /* رموز شطرنج عادية (مش إيموجي) عشان تطلع بنفس الشكل على كل جهاز */
    { id: 'aggressive', name: 'botAggressive', desc: 'botAggressiveD', glyph: '♞' },
    { id: 'defensive', name: 'botDefensive', desc: 'botDefensiveD', glyph: '♜' },
    { id: 'gambit', name: 'botGambit', desc: 'botGambitD', glyph: '♟' },
    { id: 'positional', name: 'botPositional', desc: 'botPositionalD', glyph: '♝' }
  ];

  var VAL = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

  function styleById(id) {
    for (var i = 0; i < STYLES.length; i++) if (STYLES[i].id === id) return STYLES[i];
    return null;
  }

  function styleName(id) {
    var st = styleById(id);
    return st ? s(st.name) : '';
  }

  function onSquare(sq, list) {
    for (var i = 0; i < list.length; i++) if (list[i] === sq) return true;
    return false;
  }

  /* ملامح النقلة: بتتحسب على الوضع بعد النقلة، من ناحية اللي بيلعب */
  function featuresOf(fen, mv, mover) {
    var f = {
      capture: 0, check: false, attacked: 0, hanging: 0,
      center: 0, dev: 0, castled: false, pawnAdv: 0, kingRing: 0, oppMoves: 0
    };
    var c = new Chess();
    try { c.load(fen); } catch (e) { return f; }
    var played = null;
    try { played = c.move({ from: mv.from, to: mv.to, promotion: mv.promotion || 'q' }); } catch (e) { return f; }
    if (!played) return f;
    var foe = mover === 'w' ? 'b' : 'w';
    f.capture = played.captured ? (VAL[played.captured] || 0) : 0;
    try { f.check = !!c.inCheck(); } catch (e) {}
    var theirs = [];
    try { theirs = c.attackers(played.to, foe) || []; } catch (e) { theirs = []; }
    f.attacked = theirs.length;
    var minAtt = 99;
    for (var a = 0; a < theirs.length; a++) {
      var pc = null;
      try { pc = c.get(theirs[a]); } catch (e) { pc = null; }
      if (pc) minAtt = Math.min(minAtt, VAL[pc.type] || 0);
    }
    var mineVal = VAL[played.promotion || played.piece] || 0;
    f.hanging = (f.attacked && minAtt < mineVal) ? (mineVal - minAtt) : 0;

    var rows = c.board();
    var kingSq = null;
    var central = mover === 'w' ? ['d4', 'e4', 'd5', 'e5', 'c4', 'f4'] : ['d4', 'e4', 'd5', 'e5', 'c5', 'f5'];
    var home = mover === 'w' ? ['b1', 'c1', 'f1', 'g1'] : ['b8', 'c8', 'f8', 'g8'];
    for (var r = 0; r < 8; r++) {
      for (var col = 0; col < 8; col++) {
        var cell = rows[r][col];
        if (!cell) continue;
        if (cell.color === foe && cell.type === 'k') kingSq = cell.square;
        if (cell.color !== mover) continue;
        if (onSquare(cell.square, central)) f.center++;
        if ((cell.type === 'n' || cell.type === 'b') && !onSquare(cell.square, home)) f.dev++;
        if (cell.type === 'k') {
          if (cell.square === (mover === 'w' ? 'g1' : 'g8') || cell.square === (mover === 'w' ? 'c1' : 'c8')) f.castled = true;
        }
      }
    }
    if (played.piece === 'p') {
      var rank = parseInt(played.to[1], 10);
      if (mover === 'w' ? rank >= 5 : rank <= 4) f.pawnAdv = 1;
    }
    /* ضغط على ملك الخصم: كام مربع حوالين الملك بنهدده */
    if (kingSq) {
      var f0 = kingSq.charCodeAt(0) - 97, r0 = parseInt(kingSq[1], 10);
      for (var d1 = -1; d1 <= 1; d1++) {
        for (var d2 = -1; d2 <= 1; d2++) {
          if (!d1 && !d2) continue;
          var nf = f0 + d1, nr = r0 + d2;
          if (nf < 0 || nf > 7 || nr < 1 || nr > 8) continue;
          var sq = String.fromCharCode(97 + nf) + nr;
          var att = [];
          try { att = c.attackers(sq, mover) || []; } catch (e) { att = []; }
          if (att.length) f.kingRing++;
        }
      }
    }
    try { f.oppMoves = (c.moves() || []).length; } catch (e) { f.oppMoves = 0; }
    return f;
  }

  function styleBonus(f, style) {
    if (style === 'aggressive') {
      return f.capture * 45 + (f.check ? 95 : 0) + f.kingRing * 26 + f.center * 6 + f.pawnAdv * 5 - f.hanging * 10;
    }
    if (style === 'defensive') {
      return -f.hanging * 130 - (f.attacked ? 45 : 0) + (f.castled ? 75 : 0) +
        f.dev * 22 + f.capture * 30 + f.center * 4 + (f.oppMoves > 40 ? -20 : 0);
    }
    if (style === 'gambit') {
      var comp = (f.check || f.kingRing >= 2) ? 1 : 0;
      var sac = f.hanging ? f.hanging : 0;
      return sac * (comp ? 75 : -85) + (f.check ? 65 : 0) + f.kingRing * 22 + f.capture * 12 + f.pawnAdv * 4;
    }
    /* positional */
    return f.center * 18 + f.dev * 20 + (f.castled ? 65 : 0) + f.pawnAdv * 6 - f.hanging * 70 + f.capture * 10;
  }

  function quality(cp, mate) {
    if (mate != null) return mate > 0 ? 100000 : -100000;
    if (cp == null) return 0;
    return Math.max(-400, Math.min(400, cp));
  }

  function pickStyled(res, opts, style, lvl) {
    var fen = opts.fen;
    var mover = 'w';
    try { mover = String(fen.split(' ')[1] || 'w') === 'b' ? 'b' : 'w'; } catch (e) {}
    var cands = [];
    var seen = {};
    var lines = (res && res.lines) || [];
    for (var i = 0; i < lines.length; i++) {
      var u = lines[i].pv && lines[i].pv[0];
      if (!u || String(u).length < 4 || seen[u]) continue;
      seen[u] = 1;
      cands.push({ uci: String(u), cp: lines[i].cp, mate: lines[i].mate });
    }
    if (!cands.length && res && res.move) {
      cands.push({
        uci: res.move.from + res.move.to + (res.move.promotion || ''),
        cp: res.cp, mate: res.mate
      });
    }
    if (!cands.length) return null;

    var rnd = opts.randomFn || Math.random;
    var weak = Math.max(0, Math.min(1, (20 - (lvl.skill || 0)) / 20));
    var best = null, bestScore = -Infinity;
    for (var j = 0; j < cands.length; j++) {
      var cd = cands[j];
      var mv = {
        from: cd.uci.slice(0, 2), to: cd.uci.slice(2, 4),
        promotion: cd.uci.length > 4 ? cd.uci[4] : null
      };
      var f = featuresOf(fen, mv, mover);
      var score = quality(cd.cp, cd.mate) + styleBonus(f, style);
      /* المستويات الضعيفة بتفضل عشوائية شوية زي ما كانت */
      score += (rnd() - 0.5) * 2 * weak * 110;
      if (score > bestScore) { bestScore = score; best = mv; }
    }
    return best;
  }

  function installEngineHook() {
    if (!window.Engine || Engine.__tsHooked) return;
    var orig = Engine.getMove;
    Engine.getMove = function (opts) {
      var g = window.Play && Play.game;
      var style = (g && g.cfg && g.cfg.botStyle) || '';
      if (!style || !opts || !opts.fen) return orig.apply(this, arguments);
      var lvl = (Engine.LEVELS && Engine.LEVELS[opts.level]) || (Engine.LEVELS && Engine.LEVELS[3]) || { skill: 5, depth: 4 };
      /* نفس عشوائية المستوى السهل */
      if (lvl.random && opts.randomFn && opts.randomMove && opts.randomFn() < lvl.random) {
        var rm = opts.randomMove();
        return Promise.resolve(rm);
      }
      var depth = lvl.depth || 10;
      var mt = lvl.movetime || opts.movetime || 0;
      return Engine.bestMove(opts.fen, { depth: depth, movetime: mt, multipv: 5, skill: lvl.skill == null ? 20 : lvl.skill })
        .then(function (res) {
          var pick = pickStyled(res, opts, style, lvl);
          /* أي نقلة مش قانونية (أو مفيش نقلة) بترجع للمحرك الأصلي: البوت
             مايفضلش واقف مستني نقلة مش هتيجي */
          if (!pick) return orig.call(Engine, opts);
          var ok = false;
          try {
            var c = new Chess();
            c.load(opts.fen);
            ok = !!c.move({ from: pick.from, to: pick.to, promotion: pick.promotion || 'q' });
          } catch (e) { ok = false; }
          return ok ? pick : orig.call(Engine, opts);
        })
        .catch(function () { return orig.call(Engine, opts); });
    };
    Engine.__tsHooked = true;
  }

  /* ====================== ٦) إحصائيات الافتتاحيات ====================== */

  function sanListOf(rec) {
    var out = [];
    if (!rec || !rec.moves || !rec.moves.length) return out;
    var c = new Chess();
    try { c.load(rec.startFen || PGN.STANDARD); } catch (e) { return out; }
    for (var i = 0; i < rec.moves.length; i++) {
      var m = rec.moves[i];
      if (!m || !m[0] || !m[1]) break;
      var mv = null;
      try { mv = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' }); } catch (e) { mv = null; }
      if (!mv) break;
      out.push(mv.san);
    }
    return out;
  }

  function matchOpening(sans) {
    var table = (window.AnPlus && AnPlus.openings) || [];
    if (!table.length || !sans.length) return null;
    var best = null, bestLen = 0;
    for (var i = 0; i < table.length; i++) {
      var line = String(table[i][0] || '').split(' ');
      if (!line.length || line.length > sans.length || line.length <= bestLen) continue;
      var ok = true;
      for (var j = 0; j < line.length; j++) {
        if (line[j] !== sans[j]) { ok = false; break; }
      }
      if (ok) { best = table[i]; bestLen = line.length; }
    }
    if (!best) return null;
    return { ar: best[1], en: best[2], plies: bestLen };
  }

  function openingTable() {
    var list = (window.History && History.all) ? History.all() : [];
    var map = {}, order = [];
    var ar = langKey() === 'ar';
    for (var i = 0; i < list.length; i++) {
      var rec = list[i];
      if (!rec || !rec.moves || !rec.moves.length) continue;
      if (rec.imported && !rec.me) continue;   // نفس قاعدة History.stats
      var sans = sanListOf(rec);
      if (!sans.length) continue;
      var m = matchOpening(sans);
      var key = m ? (ar ? m.ar : m.en) : s('openUnknown');
      var row = map[key];
      if (!row) { row = map[key] = { name: key, games: 0, wins: 0, losses: 0, draws: 0, line: sans.slice(0, 6).join(' ') }; order.push(key); }
      row.games++;
      var res = window.History ? History.resultKey(rec.outcome) : 'draw';
      if (res === 'win') row.wins++;
      else if (res === 'lose') row.losses++;
      else row.draws++;
    }
    var rows = order.map(function (k) {
      var r = map[k];
      r.rate = r.games ? Math.round(r.wins * 100 / r.games) : 0;
      return r;
    });
    rows.sort(function (a, b) { return b.games - a.games || b.wins - a.wins; });
    return rows;
  }

  /* ====================== صفحة الأدوات ====================== */

  var TABS = [
    { id: 'pgn', label: 'tabPgn' },
    { id: 'keys', label: 'tabKeys' },
    { id: 'notif', label: 'tabNotif' },
    { id: 'speech', label: 'tabSpeech' },
    { id: 'bots', label: 'tabBots' },
    { id: 'open', label: 'tabOpen' }
  ];

  function gameRow(rec) {
    var res = window.History ? History.resultKey(rec.outcome) : 'draw';
    var opp = window.History ? History.opponentText(rec) : '';
    var stamp = window.History ? History.stamp(rec.ts) : '';
    var resTxt = res === 'win' ? '1-0' : (res === 'lose' ? '0-1' : '½-½');
    return '<div class="ts-game" data-id="' + esc(rec.id) + '">' +
      '<span class="ts-game-main">' +
      '<span class="ts-game-name">' + esc(opp || '—') + '</span>' +
      '<span class="ts-game-meta">' + esc(stamp) + ' · ' + esc(resTxt) + '</span>' +
      '</span>' +
      '<span class="ts-game-btns">' +
      '<button type="button" class="ts-mini" data-act="pgn">⬇ PGN</button>' +
      '<button type="button" class="ts-mini" data-act="link">🔗 ' + esc(s('share')) + '</button>' +
      '<button type="button" class="ts-mini" data-act="an">' + esc(s('openAnalysis')) + '</button>' +
      '</span></div>';
  }

  function panelPgn() {
    var list = (window.History && History.all) ? History.all() : [];
    var games = list.slice(0, 8).map(gameRow).join('');
    return '<section class="ts-panel" data-panel="pgn">' +
      '<h3 class="ts-h">' + esc(s('exportTitle')) + '</h3>' +
      '<p class="ts-note">' + esc(s('exportHint')) + '</p>' +
      (list.length ? '<div class="ts-games" id="tsGames">' + games + '</div>' +
        '<div class="ts-actions"><button type="button" class="btn" id="tsExportAll">' + esc(s('exportAll')) + '</button></div>'
        : '<p class="ts-empty">' + esc(s('noGames')) + '</p>') +
      '<h3 class="ts-h">' + esc(s('importTitle')) + '</h3>' +
      '<p class="ts-note">' + esc(s('importHint')) + '</p>' +
      '<textarea class="ts-paste" id="tsPaste" rows="6" spellcheck="false" dir="ltr" placeholder="' + esc(s('paste')) + '"></textarea>' +
      '<div class="ts-actions">' +
      '<label class="btn ghost ts-filebtn" for="tsFile">' + esc(s('pickFile')) +
      '<input type="file" id="tsFile" accept=".pgn,application/x-chess-pgn,text/plain" hidden></label>' +
      '<button type="button" class="btn primary" id="tsImportGo">' + esc(s('importGo')) + '</button>' +
      '</div>' +
      '<div class="ts-out" id="tsOut" role="status" aria-live="polite"></div>' +
      '</section>';
  }

  function panelKeys() {
    return '<section class="ts-panel" data-panel="keys">' +
      '<h3 class="ts-h">' + esc(s('keysTitle')) + '</h3>' +
      '<p class="ts-note">' + esc(s('keysSub')) + '</p>' +
      helpRows() +
      '<div class="ts-actions"><button type="button" class="btn" id="tsHelpBtn">' + esc(s('helpOpen')) + '</button></div>' +
      '</section>';
  }

  function permText() {
    var p = permission();
    if (p === 'granted') return s('notifGranted');
    if (p === 'denied') return s('notifDenied');
    if (p === 'unsupported') return s('notifUnsupported');
    return s('notifDefault');
  }

  function panelNotif() {
    var p = permission();
    return '<section class="ts-panel" data-panel="notif">' +
      '<h3 class="ts-h">' + esc(s('notifTitle2')) + '</h3>' +
      '<p class="ts-note">' + esc(s('notifHint')) + '</p>' +
      '<div class="ts-state"><span class="ts-dot ' + esc(p) + '"></span><span id="tsPermText">' + esc(permText()) + '</span></div>' +
      '<div class="ts-switchrow"><span>' + esc(s('notifOn')) + '</span>' +
      '<label class="switch"><input type="checkbox" id="tsNotifChk"' + (notifEnabled() ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="ts-actions">' +
      (p === 'granted' || p === 'unsupported' ? '' :
        '<button type="button" class="btn primary" id="tsAllow">' + esc(s('notifAllow')) + '</button>') +
      '<button type="button" class="btn" id="tsNotifTest">' + esc(s('notifTest')) + '</button>' +
      '</div>' +
      (p === 'denied' ? '<p class="ts-note ts-warn">' + esc(s('notifDeniedHint')) + '</p>' : '') +
      '</section>';
  }

  function panelSpeech() {
    var ok = !!(window.speechSynthesis && typeof SpeechSynthesisUtterance !== 'undefined');
    return '<section class="ts-panel" data-panel="speech">' +
      '<h3 class="ts-h">' + esc(s('speechTitle2')) + '</h3>' +
      '<p class="ts-note">' + esc(s('speechHint')) + '</p>' +
      '<div class="ts-switchrow"><span>' + esc(s('speechOn')) + '</span>' +
      '<label class="switch"><input type="checkbox" id="tsSpeechChk"' + (speechOn() ? ' checked' : '') + '><span></span></label></div>' +
      '<div class="ts-actions"><button type="button" class="btn" id="tsSpeechTry">' + esc(s('speechTry')) + '</button></div>' +
      (ok ? (arVoice() ? '' : '<p class="ts-note">' + esc(s('speechNoVoice')) + '</p>')
        : '<p class="ts-note ts-warn">' + esc(s('speechUnsupported')) + '</p>') +
      '</section>';
  }

  function panelBots() {
    var cur = get(K.style, '');
    var cards = STYLES.map(function (st) {
      return '<button type="button" class="ts-style-card' + (cur === st.id ? ' on' : '') + '" data-style="' + esc(st.id) + '">' +
        '<span class="ts-style-glyph" aria-hidden="true">' + st.glyph + '</span>' +
        '<span class="ts-style-name">' + esc(s(st.name)) + '</span>' +
        '<span class="ts-style-desc">' + esc(s(st.desc)) + '</span></button>';
    }).join('');
    return '<section class="ts-panel" data-panel="bots">' +
      '<h3 class="ts-h">' + esc(s('botsTitle')) + '</h3>' +
      '<p class="ts-note">' + esc(s('botsHint')) + '</p>' +
      '<div class="ts-style-grid" id="tsStyleGrid">' +
      '<button type="button" class="ts-style-card' + (!cur ? ' on' : '') + '" data-style="">' +
      '<span class="ts-style-glyph" aria-hidden="true">♚</span>' +
      '<span class="ts-style-name">' + esc(s('botsNone')) + '</span>' +
      '<span class="ts-style-desc">' + esc(s('botsHint')) + '</span></button>' + cards +
      '</div>' +
      '<p class="ts-note">' + esc(s('botsNote')) + '</p>' +
      '</section>';
  }

  function panelOpen() {
    var rows = openingTable();
    if (!rows.length) {
      return '<section class="ts-panel" data-panel="open">' +
        '<h3 class="ts-h">' + esc(s('openTitle2')) + '</h3>' +
        '<p class="ts-empty">' + esc(s('openEmpty')) + '</p></section>';
    }
    var body = rows.map(function (r) {
      return '<div class="ts-open-row">' +
        '<span class="ts-open-name">' + esc(r.name) + '</span>' +
        '<span class="ts-open-num">' + r.games + '</span>' +
        '<span class="ts-open-num">' + r.wins + '</span>' +
        '<span class="ts-open-rate"><i style="width:' + r.rate + '%"></i><b>' + r.rate + '%</b></span>' +
        '</div>';
    }).join('');
    return '<section class="ts-panel" data-panel="open">' +
      '<h3 class="ts-h">' + esc(s('openTitle2')) + '</h3>' +
      '<p class="ts-note">' + esc(s('openHint')) + '</p>' +
      '<div class="ts-open-head"><span>' + esc(s('openName')) + '</span><span>' + esc(s('openGames')) + '</span>' +
      '<span>' + esc(s('openWins')) + '</span><span>' + esc(s('openRate')) + '</span></div>' +
      body + '</section>';
  }

  function renderTools() {
    var view = document.getElementById('view');
    if (!view) return;
    view.innerHTML = '';        // الصفحة بتترسم لوحدها، ومفيش نسخة قديمة تفضل تحتها
    var tab = get(K.tab, 'pgn');
    if (!TABS.some(function (x) { return x.id === tab; })) tab = 'pgn';

    var wrap = App.h('<div class="page ts-page">' +
      '<div class="page-head"><h2 class="page-title">' + esc(s('page')) + '</h2>' +
      '<p class="page-sub">' + esc(s('sub')) + '</p></div>' +
      '<div class="ts-tabs" role="tablist">' +
      TABS.map(function (x) {
        return '<button type="button" class="ts-tab' + (x.id === tab ? ' on' : '') + '" data-tab="' + x.id + '" role="tab">' + esc(s(x.label)) + '</button>';
      }).join('') + '</div>' +
      panelPgn() + panelKeys() + panelNotif() + panelSpeech() + panelBots() + panelOpen() +
      '</div>');
    view.appendChild(wrap);

    function showTab(id) {
      set(K.tab, id);
      wrap.querySelectorAll('.ts-tab').forEach(function (b) { b.classList.toggle('on', b.dataset.tab === id); });
      wrap.querySelectorAll('.ts-panel').forEach(function (p) { p.classList.toggle('on', p.dataset.panel === id); });
    }
    showTab(tab);
    wrap.querySelectorAll('.ts-tab').forEach(function (b) {
      b.addEventListener('click', function () { click(); showTab(b.dataset.tab); });
    });

    bindPgnPanel(wrap);
    bindStyleCards(wrap);
    bindNotifPanel(wrap);
    bindSpeechPanel(wrap);

    var helpBtn = wrap.querySelector('#tsHelpBtn');
    if (helpBtn) helpBtn.addEventListener('click', function () { click(); helpModal(); });
  }

  /* ---------- ربط تاب PGN ---------- */
  function bindPgnPanel(wrap) {
    var out = wrap.querySelector('#tsOut');
    function say(msg) { if (out) out.textContent = msg; }

    var games = wrap.querySelector('#tsGames');
    if (games) {
      games.addEventListener('click', function (ev) {
        var b = ev.target && ev.target.closest ? ev.target.closest('.ts-mini') : null;
        if (!b) return;
        var row = b.closest('.ts-game');
        if (!row) return;
        var rec = window.History ? History.get(row.dataset.id) : null;
        if (!rec) return;
        click();
        var act = b.dataset.act;
        if (act === 'pgn') { if (exportGame(rec)) toast(s('exportDone')); }
        else if (act === 'link') { shareModal(rec); }
        else if (act === 'an') { openInAnalysis(rec.id); }
      });
    }

    var all = wrap.querySelector('#tsExportAll');
    if (all) all.addEventListener('click', function () {
      click();
      if (exportAll()) toast(s('exportDone'));
    });

    var go = wrap.querySelector('#tsImportGo');
    var paste = wrap.querySelector('#tsPaste');
    function run(text) {
      var id = importText(text);
      if (!id) { say(s('importNone')); toast(s('importNone')); return; }
      say(s('importDone', { n: 1 }));
      toast(s('importDone', { n: 1 }));
      if (paste) paste.value = '';
      openInAnalysis(id);
    }
    if (go) go.addEventListener('click', function () {
      click();
      run(paste ? paste.value : '');
    });
    var file = wrap.querySelector('#tsFile');
    if (file) file.addEventListener('change', function () {
      var f = this.files && this.files[0];
      this.value = '';
      if (!f) return;
      readFile(f, function (text) {
        if (!text) { say(s('importErr')); return; }
        run(text);
      });
    });
  }

  function bindStyleCards(wrap) {
    wrap.querySelectorAll('.ts-style-card').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        set(K.style, b.dataset.style || '');
        wrap.querySelectorAll('.ts-style-card').forEach(function (x) { x.classList.toggle('on', x === b); });
        toast(s(b.dataset.style ? 'botsNote' : 'botsNone'));
      });
    });
  }

  function bindNotifPanel(wrap) {
    var chk = wrap.querySelector('#tsNotifChk');
    if (chk) chk.addEventListener('change', function () {
      setNotif(this.checked);
      if (this.checked && permission() === 'default') {
        askPermission().then(function () { renderTools(); });
      }
    });
    var allow = wrap.querySelector('#tsAllow');
    if (allow) allow.addEventListener('click', function () {
      click();
      askPermission().then(function (res) {
        if (res === 'granted') { setNotif(true); toast(s('notifGranted')); }
        renderTools();
      });
    });
    var test = wrap.querySelector('#tsNotifTest');
    if (test) test.addEventListener('click', function () {
      click();
      if (permission() !== 'granted') { toast(s('notifNeedPerm')); return; }
      if (!notifEnabled()) setNotif(true);
      if (fireNotify(s('notifTestTitle'), s('notifTestBody'))) toast(s('notifSent'));
      else toast(s('notifNeedPerm'));
    });
  }

  function bindSpeechPanel(wrap) {
    var chk = wrap.querySelector('#tsSpeechChk');
    if (chk) chk.addEventListener('change', function () { setSpeech(this.checked); });
    var tryBtn = wrap.querySelector('#tsSpeechTry');
    if (tryBtn) tryBtn.addEventListener('click', function () {
      click();
      speak(s('speechSample'));
    });
  }

  /* ====================== نوافذ المشاركة وأدوات الصف ====================== */

  function shareModal(rec) {
    var link = shareLink(rec);
    if (!link) { toast(s('importNone')); return null; }
    var ov = App.modal({
      title: s('shareTitle'),
      html: '<p class="ts-note">' + esc(s('shareHint')) + '</p>' +
        '<input class="ts-link" id="tsLinkInput" readonly value="' + esc(link) + '" dir="ltr">',
      actions: [
        { label: s('copy'), kind: 'primary', onClick: function () { copyText(link); } },
        { label: s('close'), kind: 'ghost' }
      ]
    });
    var inp = ov && ov.querySelector('#tsLinkInput');
    if (inp) setTimeout(function () { try { inp.focus(); inp.select(); } catch (e) {} }, 120);
    return ov;
  }

  function rowMenu(id) {
    var rec = window.History ? History.get(id) : null;
    if (!rec) return null;
    var opp = History.opponentText(rec) || '—';
    return App.modal({
      title: s('rowTools'),
      html: '<p class="ts-note">' + esc(opp + ' · ' + History.stamp(rec.ts)) + '</p>',
      actions: [
        {
          label: s('exportTitle'), kind: '', onClick: function () {
            if (exportGame(rec)) toast(s('exportDone'));
          }
        },
        { label: s('share'), kind: '', onClick: function () { shareModal(rec); } },
        { label: s('openAnalysis'), kind: '', onClick: function () { openInAnalysis(rec.id); } },
        { label: s('close'), kind: 'ghost' }
      ]
    });
  }

  /* زرار «أدوات المباراة» على كل صف في السجل */
  function decorateHistory() {
    var items = document.querySelectorAll('#histList .hist-item');
    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      if (item.querySelector('.ts-rowbtn')) continue;
      var row = item.querySelector('.hrow');
      if (!row) continue;
      var id = row.getAttribute('data-id');
      if (!id) continue;
      var b = App.h('<button type="button" class="btn ghost ts-rowbtn" title="' + esc(s('rowTools')) + '" aria-label="' + esc(s('rowTools')) + '">⋯</button>');
      (function (recId) {
        b.addEventListener('click', function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          click();
          rowMenu(recId);
        });
      })(id);
      item.appendChild(b);
    }
  }

  /* ====================== الزرار العايم ====================== */

  function addFab() {
    if (!document.body || document.getElementById('tsFab')) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.id = 'tsFab';
    b.className = 'ts-fab';
    b.title = s('fab');
    b.setAttribute('aria-label', s('fab'));
    b.innerHTML = '<span class="ts-fab-ico" aria-hidden="true">🧰</span><span class="ts-fab-lab">' + esc(s('fab')) + '</span>';
    b.addEventListener('click', function () { click(); App.go('#/toolsuite'); });
    document.body.appendChild(b);
  }

  /* ====================== صفوف الإعدادات ====================== */

  function syncSettings() {
    var n = document.getElementById('tsSetNotif');
    if (n) n.checked = notifEnabled();
    var sp = document.getElementById('tsSetSpeech');
    if (sp) sp.checked = speechOn();
    var n2 = document.getElementById('tsNotifChk');
    if (n2) n2.checked = notifEnabled();
    var sp2 = document.getElementById('tsSpeechChk');
    if (sp2) sp2.checked = speechOn();
  }

  function settingsGroup() {
    var page = document.querySelector('#view .page.settings');
    if (!page) return;
    var old = document.getElementById('tsSetGroup');
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var p = permission();
    var group = document.createElement('div');
    group.className = 'set-group';
    group.id = 'tsSetGroup';
    group.innerHTML =
      '<div class="set-row"><div class="set-lab">' + esc(s('settingsGroup')) + '</div>' +
      '<button type="button" class="btn ghost ts-goto" id="tsOpenTools">' + esc(s('settingsLink')) + '</button></div>' +
      '<div class="set-row col"><div class="set-lab">' + esc(s('notifTitle2')) + '</div>' +
      '<div class="ts-setline">' +
      '<label class="switch"><input type="checkbox" id="tsSetNotif"' + (notifEnabled() ? ' checked' : '') + '><span></span></label>' +
      (p === 'granted' || p === 'unsupported' ? '' :
        '<button type="button" class="btn primary" id="tsSetAllow">' + esc(s('notifAllow')) + '</button>') +
      '</div>' +
      '<div class="set-hint" id="tsSetPerm">' + esc(permText()) + '</div>' +
      '<div class="set-hint">' + esc(s('notifHint')) + '</div>' +
      (p === 'denied' ? '<div class="set-hint ts-warn">' + esc(s('notifDeniedHint')) + '</div>' : '') +
      '</div>' +
      '<div class="set-row col"><div class="set-lab">' + esc(s('speechOn')) + '</div>' +
      '<div class="ts-setline">' +
      '<label class="switch"><input type="checkbox" id="tsSetSpeech"' + (speechOn() ? ' checked' : '') + '><span></span></label>' +
      '<button type="button" class="btn ghost" id="tsSetTry">' + esc(s('speechTry')) + '</button>' +
      '</div>' +
      '<div class="set-hint">' + esc(s('speechHint')) + '</div></div>';

    var danger = page.querySelector('.set-group.danger');
    if (danger && danger.parentNode) danger.parentNode.insertBefore(group, danger);
    else page.appendChild(group);

    var open = group.querySelector('#tsOpenTools');
    if (open) open.addEventListener('click', function () { click(); App.go('#/toolsuite'); });

    var nchk = group.querySelector('#tsSetNotif');
    if (nchk) nchk.addEventListener('change', function () {
      var on = this.checked;
      setNotif(on);
      if (on && permission() === 'default') {
        askPermission().then(function () { if (permission() === 'granted') setNotif(true); settingsGroup(); });
      }
    });

    var allow = group.querySelector('#tsSetAllow');
    if (allow) allow.addEventListener('click', function () {
      click();
      askPermission().then(function (res) {
        if (res === 'granted') { setNotif(true); toast(s('notifGranted')); }
        settingsGroup();
      });
    });

    var sp = group.querySelector('#tsSetSpeech');
    if (sp) sp.addEventListener('change', function () { setSpeech(this.checked); });

    var tryBtn = group.querySelector('#tsSetTry');
    if (tryBtn) tryBtn.addEventListener('click', function () { click(); speak(s('speechSample')); });
  }

  /* ====================== أنماط البوت في صفحة اختيار الخصم ====================== */

  function injectStyles() {
    var page = document.querySelector('#view .page.setup');
    if (!page || document.getElementById('tsStyles')) return;
    var grid = page.querySelector('.level-grid');
    if (!grid) return;
    var cur = get(K.style, '');
    var box = document.createElement('div');
    box.className = 'ts-styles';
    box.id = 'tsStyles';
    box.innerHTML = '<p class="page-sub">' + esc(s('botsPick')) + '</p>' +
      '<div class="ts-style-grid">' +
      '<button type="button" class="ts-style-card' + (!cur ? ' on' : '') + '" data-style="">' +
      '<span class="ts-style-glyph" aria-hidden="true">♚</span>' +
      '<span class="ts-style-name">' + esc(s('botsNone')) + '</span></button>' +
      STYLES.map(function (st) {
        return '<button type="button" class="ts-style-card' + (cur === st.id ? ' on' : '') + '" data-style="' + esc(st.id) + '">' +
          '<span class="ts-style-glyph" aria-hidden="true">' + st.glyph + '</span>' +
          '<span class="ts-style-name">' + esc(s(st.name)) + '</span></button>';
      }).join('') + '</div>' +
      '<p class="ts-note">' + esc(s('botsNote')) + '</p>';
    grid.parentNode.insertBefore(box, grid.nextSibling);
    box.querySelectorAll('.ts-style-card').forEach(function (b) {
      b.addEventListener('click', function () {
        click();
        set(K.style, b.dataset.style || '');
        box.querySelectorAll('.ts-style-card').forEach(function (x) { x.classList.toggle('on', x === b); });
      });
    });
  }

  function markStyleName(g, wrap) {
    if (!g || !g.cfg || !g.cfg.botStyle || !wrap) return;
    var name = styleName(g.cfg.botStyle);
    if (!name) return;
    var names = wrap.querySelectorAll('.pbar.opp .pname');
    for (var i = 0; i < names.length; i++) {
      if (names[i].textContent.indexOf(name) === -1) names[i].textContent = names[i].textContent + ' · ' + name;
    }
  }

  /* ====================== لف حوالين المباراة ====================== */

  function watchConn() {
    var o = window.Play && Play.online;
    var conn = o && o.conn;
    if (!conn || conn === S.conn || typeof conn.on !== 'function') return;
    S.conn = conn;
    try {
      conn.on('data', function (data) {
        try {
          if (!data || data.type !== 'move') return;
          var g = window.Play && Play.game;
          /* لو صفحة المباراة مفتوحة، doMove هو اللي بينبّه */
          if (g && g.mode === 'online' && g.chess && !g.over && g.chess.turn() === g.playerColor) return;
          turnNotify({ mode: 'online' });
        } catch (e) {}
      });
    } catch (e) { S.conn = null; }
  }

  function startWatch() {
    watchConn();
    if (S.watch) return;
    S.watch = setInterval(function () { try { watchConn(); } catch (e) {} }, 1000);
  }

  function installWraps() {
    if (!window.App || !window.Play || !window.Game || !window.History) return false;
    if (window.__tsWrapped) return true;
    window.__tsWrapped = true;

    /* المسار #/toolsuite مش مستخدم في الموقع، فبنرسم صفحتنا بعد ما الراوتر
       يخلص أي حاجة (مش بنلمس الراوتر نفسه ولا أي صفحة تانية). */
    var render = App.render;
    App.render = function () {
      S.toolsRoute = /^#\/toolsuite/.test(location.hash || '');
      var out = render.apply(this, arguments);
      if (S.toolsRoute) {
        try {
          var v = document.getElementById('view');
          if (v) { v.innerHTML = ''; renderTools(); }
        } catch (e) { /* لو حصل أي خطأ، الصفحة اللي الراوتر رسمها بتفضل زي ما هي */ }
      }
      return out;
    };

    var settings = App.renderSettings;
    App.renderSettings = function () {
      var out = settings.apply(this, arguments);
      try { settingsGroup(); } catch (e) {}
      return out;
    };

    var setup = App.renderOpenSetup;
    App.renderOpenSetup = function () {
      var out = setup.apply(this, arguments);
      try { injectStyles(); } catch (e) {}
      return out;
    };

    var histRender = History.render;
    History.render = function () {
      var out = histRender.apply(History, arguments);
      try { decorateHistory(); } catch (e) {}
      return out;
    };

    var renderGame = Play.renderGame;
    Play.renderGame = function () {
      var cfg = Play.pending;
      if (cfg && cfg.mode === 'open' && !cfg.botStyle) {
        var st = get(K.style, '');
        if (st) cfg.botStyle = st;
      }
      return renderGame.apply(this, arguments);
    };

    var refresh = Play.refresh;
    Play.refresh = function (g, wrap) {
      var out = refresh.apply(this, arguments);
      try { markStyleName(g, wrap); } catch (e) {}
      return out;
    };

    var doMove = Game.prototype.doMove;
    Game.prototype.doMove = function () {
      var before = -1;
      try { before = this.chess.history().length; } catch (e) {}
      var out = doMove.apply(this, arguments);
      try {
        var after = this.chess.history().length;
        if (after > before) {
          var h = this.chess.history({ verbose: true });
          var mv = h[h.length - 1];
          sayMove(mv, this.chess);
          if (!this.over && this.chess.turn() === this.playerColor) turnNotify(this);
        }
      } catch (e) {}
      return out;
    };
    return true;
  }

  /* ====================== التركيب ====================== */

  function install() {
    if (!window.App || !window.Play || !window.Game || !window.History || !window.Engine) return false;
    installEngineHook();
    installWraps();
    addFab();
    startWatch();
    document.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('hashchange', function () { try { handleShareHash(); } catch (e) {} });
    try { handleShareHash(); } catch (e) {}
    return true;
  }

  if (!install()) {
    document.addEventListener('DOMContentLoaded', function () { install(); }, { once: true });
  }

  /* ====================== الواجهة العامة (والتستات) ====================== */
  window.ToolSuite = {
    __v59: true,
    version: 59,
    pgn: {
      exportGame: exportGame,
      exportAll: exportAll,
      importText: importText,
      shareLink: shareLink,
      shareModal: shareModal,
      openInAnalysis: openInAnalysis,
      encode: b64urlEncode,
      decode: b64urlDecode
    },
    keys: {
      help: helpModal,
      rows: helpRows,
      cursor: function () { return S.cursor; }
    },
    notify: {
      permission: permission,
      ask: askPermission,
      fire: fireNotify,
      turn: turnNotify,
      enabled: notifEnabled,
      set: setNotif
    },
    speech: {
      enabled: speechOn,
      set: setSpeech,
      speak: speak,
      words: moveWords
    },
    bots: {
      styles: STYLES,
      current: function () { return get(K.style, ''); },
      set: function (id) { set(K.style, id || ''); return get(K.style, ''); },
      name: styleName,
      pick: pickStyled
    },
    openings: { table: openingTable },
    render: renderTools,
    state: function () {
      return {
        route: S.toolsRoute,
        tab: get(K.tab, 'pgn'),
        cursor: S.cursor,
        speech: speechOn(),
        notif: notifEnabled(),
        permission: permission(),
        style: get(K.style, ''),
        lastSpoken: S.lastSpoken,
        lastNotify: S.lastNotify,
        helpOpen: S.helpOpen
      };
    }
  };
})();
