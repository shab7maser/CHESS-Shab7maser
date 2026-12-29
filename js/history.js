/* Finished games: saved locally, listed newest first, replay + analysis entry. */
(function () {
  var t = function (k, p) { return window.I18N.t(k, p); };
  var MAX = 60;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var History = {
    all: function () {
      var h = Store.get('history');
      return Array.isArray(h) ? h : [];
    },

    /* full stamp: day/month/year - hour:minute, as the player asked for */
    stamp: function (ts) {
      var d = new Date(ts);
      if (isNaN(d.getTime())) return '';
      return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() +
        ' - ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    },

    clockText: function (clock) {
      if (!clock) return t('open.noClock');
      var min = Math.round(clock.base / 60);
      return min + ' ' + t('time.unit') + (clock.inc ? ' +' + clock.inc : '');
    },

    playerName: function (rec) {
      return (rec && rec.playerName ? String(rec.playerName) : '').trim();
    },

    opponentText: function (rec) {
      if (rec.mode === 'online') return (rec.opponentName || '').trim() || t('friend.opponent');
      if (rec.mode === 'local') return t('friend.local');
      if (rec.mode === 'stage') return t('common.stage') + ' ' + rec.stageId;
      return t('bot.' + (rec.level || 3) + '.name');
    },

    resultKey: function (outcome) {
      if (outcome === 'win' || outcome === 'white') return 'win';
      if (outcome === 'loss' || outcome === 'black') return 'lose';
      return 'draw';
    },

    /* the opening signature: the first four plies in SAN */
    openingOf: function (rec) {
      var c = new Chess();
      try { if (rec.startFen) c.load(rec.startFen); } catch (e) { return ''; }
      var sans = [];
      var mv = rec.moves || [];
      for (var i = 0; i < Math.min(4, mv.length); i++) {
        try {
          var m = c.move({ from: mv[i][0], to: mv[i][1], promotion: mv[i][2] || 'q' });
          if (m) sans.push(m.san);
        } catch (e) { break; }
      }
      return sans.join(' ');
    },

    /* everything the stats screen shows, worked out from the saved games */
    stats: function () {
      var list = History.all();
      var s = {
        games: 0, wins: 0, losses: 0, draws: 0,
        whiteGames: 0, whiteWins: 0, blackGames: 0, blackWins: 0,
        winRate: 0, whiteRate: 0, blackRate: 0, streak: 0, avgMoves: 0,
        opening: '', openingCount: 0
      };
      var openings = {}, plies = 0;
      for (var i = 0; i < list.length; i++) {
        var r = list[i];
        if (!r) continue;
        var res = History.resultKey(r.outcome);
        s.games++;
        if (res === 'win') s.wins++;
        else if (res === 'lose') s.losses++;
        else s.draws++;
        if (r.playerColor === 'b') { s.blackGames++; if (res === 'win') s.blackWins++; }
        else { s.whiteGames++; if (res === 'win') s.whiteWins++; }
        plies += (r.moves ? r.moves.length : 0);
        var op = History.openingOf(r);
        if (op) openings[op] = (openings[op] || 0) + 1;
      }
      s.winRate = s.games ? Math.round(s.wins * 100 / s.games) : 0;
      s.whiteRate = s.whiteGames ? Math.round(s.whiteWins * 100 / s.whiteGames) : 0;
      s.blackRate = s.blackGames ? Math.round(s.blackWins * 100 / s.blackGames) : 0;
      s.avgMoves = s.games ? Math.round(plies / s.games / 2) : 0;
      var best = '', bestN = 0;
      for (var k in openings) if (openings[k] > bestN) { best = k; bestN = openings[k]; }
      s.opening = best;
      s.openingCount = bestN;
      for (var j = 0; j < list.length; j++) {
        if (History.resultKey(list[j].outcome) === 'win') s.streak++;
        else break;
      }
      return s;
    },

    /* a finished game as PGN text */
    pgn: function (rec) {
      var STANDARD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
      var startFen = rec.startFen || STANDARD;
      var c = new Chess();
      try { c.load(startFen); } catch (e) { startFen = STANDARD; c = new Chess(); }
      var sans = [];
      (rec.moves || []).forEach(function (m) {
        try {
          var mv = c.move({ from: m[0], to: m[1], promotion: m[2] || 'q' });
          if (mv) sans.push(mv.san);
        } catch (e) {}
      });
      var result = '1/2-1/2';
      if (rec.outcome === 'white') result = '1-0';
      else if (rec.outcome === 'black') result = '0-1';
      else if (rec.outcome === 'win') result = rec.playerColor === 'b' ? '0-1' : '1-0';
      else if (rec.outcome === 'loss') result = rec.playerColor === 'b' ? '1-0' : '0-1';
      var d = new Date(rec.ts || Date.now());
      var date = d.getFullYear() + '.' + pad(d.getMonth() + 1) + '.' + pad(d.getDate());
      var me = (History.playerName(rec) || 'Player');
      var white = rec.playerColor === 'b' ? History.opponentText(rec) : me;
      var black = rec.playerColor === 'b' ? me : History.opponentText(rec);
      var head = [
        '[Event "Shab7maser chess"]',
        '[Site "shab7maser"]',
        '[Date "' + date + '"]',
        '[White "' + String(white).replace(/"/g, "'") + '"]',
        '[Black "' + String(black).replace(/"/g, "'") + '"]',
        '[Result "' + result + '"]'
      ];
      if (startFen !== STANDARD) head.push('[SetUp "1"]', '[FEN "' + startFen + '"]');
      var body = '';
      for (var i = 0; i < sans.length; i += 2) {
        body += (i / 2 + 1) + '. ' + sans[i] + (sans[i + 1] ? ' ' + sans[i + 1] : '') + ' ';
      }
      body = (body + result).replace(/\s+/g, ' ').trim();
      var lines = [];
      var cur = '';
      body.split(' ').forEach(function (tok) {
        if ((cur + ' ' + tok).length > 78) { lines.push(cur); cur = tok; }
        else cur = cur ? cur + ' ' + tok : tok;
      });
      if (cur) lines.push(cur);
      return head.join('\n') + '\n\n' + lines.join('\n') + '\n';
    },

    download: function (rec) {
      try {
        var blob = new Blob([History.pgn(rec)], { type: 'application/x-chess-pgn' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'shab7maser-' + (rec.id || Date.now().toString(36)) + '.pgn';
        document.body.appendChild(a);
        a.click();
        setTimeout(function () {
          try { URL.revokeObjectURL(url); } catch (e) {}
          if (a.parentNode) a.parentNode.removeChild(a);
        }, 1500);
        return true;
      } catch (e) { return false; }
    },

    add: function (rec) {
      var list = History.all().slice();
      rec.id = rec.id || ('g' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36));
      rec.ts = rec.ts || Date.now();
      list.unshift(rec);
      if (list.length > MAX) list.length = MAX;
      Store.set('history', list);
      return rec;
    },

    get: function (id) {
      var list = History.all();
      if (!id) return list[0] || null;
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
      return null;
    },

    clear: function () { Store.set('history', []); },

    render: function () {
      var App = window.App;
      var list = History.all();
      var wrap = App.h('<div class="page">' +
        '<div class="page-head"><h2 class="page-title">' + App.esc(t('hist.title')) + '</h2>' +
        '<p class="page-sub">' + App.esc(t('hist.subtitle')) + '</p></div>' +
        (list.length
          ? '<div class="hist-list" id="histList"></div>'
          : '<div class="hist-empty">' + App.esc(t('hist.empty')) + '</div>') +
        (list.length ? '<div class="hist-foot"><button class="btn ghost" id="btnClear">' + App.esc(t('hist.clear')) + '</button></div>' : '') +
        '</div>');
      document.getElementById('view').appendChild(wrap);
      if (!list.length) return;

      var host = wrap.querySelector('#histList');
      list.forEach(function (rec) {
        var res = History.resultKey(rec.outcome);
        var item = App.h('<div class="hist-item" style="display:flex;gap:8px;align-items:stretch;width:100%"></div>');
        var row = App.h('<button class="hrow ' + res + '" data-id="' + rec.id + '" style="flex:1;min-width:0">' +
          '<span class="hres">' + App.esc(t('hist.' + res)) + '</span>' +
          '<span class="hmid">' +
          '  <span class="hopp" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
          App.esc((History.playerName(rec) ? History.playerName(rec) + ' · ' : '') + History.opponentText(rec)) + '</span>' +
          '  <span class="hstamp">' + App.esc(History.clockText(rec.clock) + ' · ' + History.stamp(rec.ts)) + '</span>' +
          '</span>' +
          '<span class="hmoves">' + (rec.moves ? Math.ceil(rec.moves.length / 2) : 0) + ' ' + App.esc(t('common.moves')) + '</span>' +
          '</button>');
        row.addEventListener('click', function () {
          Sound.click();
          App.go('#/analysis/' + rec.id);
        });
        var pgnBtn = App.h('<button class="btn ghost" id="pgn-' + rec.id + '" title="' + App.esc(t('hist.pgn')) + '" ' +
          'style="flex:0 0 auto;padding:0 10px;font-size:12px">PGN</button>');
        pgnBtn.addEventListener('click', function () {
          Sound.click();
          if (History.download(rec)) App.toast(t('hist.pgnDone'));
        });
        item.appendChild(row);
        item.appendChild(pgnBtn);
        host.appendChild(item);
      });

      wrap.querySelector('#btnClear').addEventListener('click', function () {
        App.modal({
          title: t('hist.clear'),
          html: '<p>' + App.esc(t('hist.clearConfirm')) + '</p>',
          actions: [
            { label: t('common.cancel'), kind: 'ghost' },
            { label: t('common.yes'), kind: 'danger', onClick: function () { History.clear(); App.render(); } }
          ]
        });
      });
    }
  };

  window.History = History;
})();
