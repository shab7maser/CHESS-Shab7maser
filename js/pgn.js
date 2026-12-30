/* PGN out and in.
   Out: the standard Seven Tag Roster (Event/Site/Date/Round/White/Black/Result)
   plus the extra tags that make a file useful (TimeControl, Termination, FEN),
   with the moves in SAN and the line wrapped at 80 columns — the shape lichess
   and chess.com read without a complaint.
   In: a file holding one game or fifty, with comments, variations, NAGs and
   FEN setups, each game turning into a normal history record that opens in the
   analysis page. */
(function () {
  var STANDARD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
  var STR = ['Event', 'Site', 'Date', 'Round', 'White', 'Black', 'Result'];
  var TERM = {
    checkmate: 'normal', resign: 'normal', timeout: 'time forfeit',
    stalemate: 'normal', repetition: 'normal', insufficient: 'normal',
    fifty: 'normal', goal: 'normal', abandoned: 'unterminated'
  };

  function t(k, p) { return window.I18N.t(k, p); }

  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* a tag value may never carry a quote or a line break */
  function clean(s) {
    return String(s == null ? '' : s).replace(/"/g, "'").replace(/[\r\n\t]+/g, ' ').trim();
  }

  function dateTag(ts) {
    var d = new Date(ts || Date.now());
    if (isNaN(d.getTime())) return '????.??.??';
    return d.getFullYear() + '.' + pad2(d.getMonth() + 1) + '.' + pad2(d.getDate());
  }

  /* ---------- writing ---------- */

  /* the result as PGN writes it: 1-0 / 0-1 / 1/2-1/2 / * */
  function resultOf(rec) {
    if (rec.pgnResult) return rec.pgnResult;
    var o = rec.outcome;
    if (o === 'white') return '1-0';
    if (o === 'black') return '0-1';
    if (o === 'win') return rec.playerColor === 'b' ? '0-1' : '1-0';
    if (o === 'loss') return rec.playerColor === 'b' ? '1-0' : '0-1';
    return '1/2-1/2';
  }

  function clockTag(clock) {
    if (!clock || typeof clock.base !== 'number') return '';
    return Math.round(clock.base) + '+' + Math.round(clock.inc || 0);
  }

  /* the moves of a record as SAN, replayed from its own starting position */
  function sanList(rec) {
    var startFen = rec.startFen || STANDARD;
    var c = new Chess();
    try { c.load(startFen); } catch (e) { startFen = STANDARD; c = new Chess(); }
    var sans = [];
    (rec.moves || []).forEach(function (m) {
      if (!m || !m[0] || !m[1]) return;
      try {
        var mv = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' });
        if (mv) sans.push(mv.san);
      } catch (e) { /* a broken ply ends the line, the rest still exports */ }
    });
    return { sans: sans, startFen: startFen };
  }

  function wrap(tokens) {
    var lines = [], cur = '';
    tokens.forEach(function (tok) {
      if (cur && (cur + ' ' + tok).length > 78) { lines.push(cur); cur = tok; }
      else cur = cur ? cur + ' ' + tok : tok;
    });
    if (cur) lines.push(cur);
    return lines.join('\n');
  }

  function write(rec) {
    rec = rec || {};
    var info = sanList(rec);
    var tags = rec.pgnTags || {};
    var res = resultOf(rec);
    var opp = '';
    if (window.History) opp = History.opponentText(rec) || '';
    var me = clean(rec.playerName) || 'Player';
    var white = tags.White != null ? tags.White : (rec.whiteName || (rec.playerColor === 'b' ? opp : me));
    var black = tags.Black != null ? tags.Black : (rec.playerColor === 'b' ? me : (rec.blackName || opp));

    /* chess.js fills the tags a file left out with "?" / "????.??.??" */
    var known = function (v) { return v && v !== '?' && !/\?/.test(v) ? v : ''; };
    var head = [
      '[Event "' + clean(known(tags.Event) || rec.eventName || 'Shab7maser chess') + '"]',
      '[Site "' + clean(known(tags.Site) || 'shab7maser') + '"]',
      '[Date "' + clean(known(tags.Date) || dateTag(rec.ts)) + '"]',
      '[Round "' + clean(known(tags.Round) || '-') + '"]',
      '[White "' + (clean(white) || '?') + '"]',
      '[Black "' + (clean(black) || '?') + '"]',
      '[Result "' + res + '"]'
    ];

    /* every tag the file came with, kept as it was, after the seven above */
    var extra = [];
    Object.keys(tags).forEach(function (k) {
      if (STR.indexOf(k) > -1 || k === 'FEN' || k === 'SetUp') return;
      var v = clean(known(tags[k]));
      if (!v) return;
      extra.push('[' + k + ' "' + v + '"]');
    });
    if (!tags.TimeControl && clockTag(rec.clock)) extra.push('[TimeControl "' + clockTag(rec.clock) + '"]');
    if (!tags.Termination && rec.reason && TERM[rec.reason]) extra.push('[Termination "' + TERM[rec.reason] + '"]');
    if (info.startFen !== STANDARD) extra.push('[SetUp "1"]', '[FEN "' + info.startFen + '"]');

    var toks = [];
    for (var i = 0; i < info.sans.length; i += 2) {
      toks.push((i / 2 + 1) + '.');
      toks.push(info.sans[i]);
      if (info.sans[i + 1]) toks.push(info.sans[i + 1]);
    }
    toks.push(res);

    return head.concat(extra).join('\n') + '\n\n' + wrap(toks) + '\n';
  }

  /* several games in one file: a blank line between them */
  function writeAll(list) {
    return (list || []).map(function (r) { return write(r); }).join('\n');
  }

  /* ---------- reading ---------- */

  /* one chunk per game: a tag line starts a new game as soon as the current
     one has any movetext under it */
  function splitGames(text) {
    var lines = String(text == null ? '' : text).split(/\r?\n/);
    var out = [], cur = [], hasBody = false;
    lines.forEach(function (line) {
      var isTag = /^\s*\[\s*[A-Za-z][A-Za-z0-9_]*\s+"/.test(line);
      if (isTag && hasBody) { out.push(cur.join('\n')); cur = []; hasBody = false; }
      cur.push(line);
      if (!isTag && line.trim()) hasBody = true;
    });
    if (cur.length) out.push(cur.join('\n'));
    return out.filter(function (g) { return /\S/.test(g); });
  }

  function goodFen(fen) {
    if (!fen) return '';
    try { var c = new Chess(); c.load(fen); return c.fen(); } catch (e) { return ''; }
  }

  /* "300+3" or "40/7200:1800" or "-" */
  function parseTimeControl(v) {
    if (!v) return null;
    var m = /^\s*(\d+)\s*\+\s*(\d+)\s*$/.exec(v);
    if (m) return { base: +m[1], inc: +m[2] };
    m = /^\s*(\d+)\s*\/\s*(\d+)\s*:\s*(\d+)\s*$/.exec(v);
    if (m) return { base: +m[3], inc: 0 };
    return null;
  }

  function parseDate(v) {
    if (!v) return 0;
    var m = /^(\d{4})\.(\d{1,2})\.(\d{1,2})/.exec(String(v).trim());
    if (!m) return 0;
    var d = new Date(+m[1], (+m[2]) - 1, +m[3], 12, 0, 0);
    return isNaN(d.getTime()) ? 0 : d.getTime();
  }

  function sameName(a, b) {
    if (!a || !b) return false;
    return String(a).toLowerCase().replace(/\s+/g, ' ').trim() === String(b).toLowerCase().replace(/\s+/g, ' ').trim();
  }

  function readOne(text) {
    var c = new Chess();
    try { c.loadPgn(text, { strict: false }); } catch (e) { return null; }
    var head = {};
    try { head = c.header() || {}; } catch (e) { head = {}; }
    var hist = [];
    try { hist = c.history({ verbose: true }) || []; } catch (e) { hist = []; }
    if (!hist.length && !head.FEN) return null;

    var moves = hist.map(function (m) { return [m.from, m.to, m.promotion || '']; });
    var result = String(head.Result || '*').trim();
    var white = String(head.White || '').trim();
    var black = String(head.Black || '').trim();
    var myName = '';
    try { myName = String((window.Store && Store.get('playerName')) || '').trim(); } catch (e) {}

    /* who was the player here? the name he typed in the settings, if it is
       on one side of the board; otherwise white, unconfirmed */
    var color = 'w', me = false;
    if (myName && sameName(black, myName) && !sameName(white, myName)) { color = 'b'; me = true; }
    else if (myName && sameName(white, myName)) { color = 'w'; me = true; }

    var outcome;
    if (result === '1-0') outcome = color === 'w' ? 'win' : 'loss';
    else if (result === '0-1') outcome = color === 'w' ? 'loss' : 'win';
    else outcome = 'draw';

    var ts = parseDate(head.Date);
    var rec = {
      mode: 'imported',
      imported: true,
      me: me,
      level: 3,
      playerColor: color,
      playerName: me ? myName : '',
      opponentName: (color === 'w' ? black : white) || '',
      whiteName: white || 'White',
      blackName: black || 'Black',
      startFen: goodFen(head.FEN) || STANDARD,
      clock: parseTimeControl(head.TimeControl),
      outcome: outcome,
      reason: 'imported',
      moves: moves,
      pgnResult: result,
      pgnTags: head,
      eventName: String(head.Event || '').trim(),
      ts: ts || Date.now(),
      points: 0
    };
    return rec;
  }

  /* read a whole file: returns {added, skipped, ids} */
  function importText(text) {
    var games = splitGames(text);
    var recs = [], skipped = 0;
    games.forEach(function (g) {
      var rec = null;
      try { rec = readOne(g); } catch (e) { rec = null; }
      if (rec && rec.moves.length) recs.push(rec);
      else skipped++;
    });
    if (!recs.length) return { added: 0, skipped: skipped, ids: [] };
    /* oldest first, so the newest game sits on top of the list */
    recs.sort(function (a, b) { return (a.ts || 0) - (b.ts || 0); });
    var ids = [];
    recs.forEach(function (r) {
      if (!window.History) return;
      ids.push(History.add(r).id);
    });
    return { added: ids.length, skipped: skipped, ids: ids };
  }

  /* ---------- files ---------- */
  function save(text, filename) {
    try {
      var blob = new Blob([text], { type: 'application/x-chess-pgn' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () {
        try { URL.revokeObjectURL(url); } catch (e) {}
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 1500);
      return true;
    } catch (e) { return false; }
  }

  function fileName(rec) {
    return 'shab7maser-' + (rec && rec.id ? rec.id : Date.now().toString(36)) + '.pgn';
  }

  function download(rec) {
    return save(write(rec), fileName(rec));
  }

  function downloadAll(list) {
    list = list || [];
    if (!list.length) return false;
    var name = 'shab7maser-' + dateTag(Date.now()).replace(/\./g, '') + '.pgn';
    return save(writeAll(list), name);
  }

  window.PGN = {
    STANDARD: STANDARD,
    write: write,
    writeAll: writeAll,
    download: download,
    downloadAll: downloadAll,
    save: save,
    splitGames: splitGames,
    readOne: readOne,
    importText: importText
  };
})();
