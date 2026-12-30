/* Finished games: saved locally, listed newest first, replay + analysis entry. */
(function () {
  var t = function (k, p) { return window.I18N.t(k, p); };
  var MAX = 300;

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  var History = {
    all: function () {
      var h = Store.get('history');
      if (!Array.isArray(h)) return [];
      /* an entry can go missing (an interrupted import, a half-written record):
         drop the holes instead of letting every caller trip over them */
      var out = [];
      for (var i = 0; i < h.length; i++) if (h[i] && typeof h[i] === 'object') out.push(h[i]);
      return out;
    },

    /* full stamp: day/month/year - hour:minute, as the player asked for */
    stamp: function (ts) {
      var d = new Date(ts);
      if (isNaN(d.getTime())) return '';
      return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear() +
        ' - ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
    },

    /* "5+3" when the game had an increment, "5 دقيقة" when it did not */
    clockText: function (clock) {
      if (!clock) return t('open.noClock');
      var min = Math.round(clock.base / 60);
      return min + (clock.inc ? '+' + clock.inc : '') + ' ' + t('time.unit');
    },

    playerName: function (rec) {
      return (rec && rec.playerName ? String(rec.playerName) : '').trim();
    },

    opponentText: function (rec) {
      if (rec.mode === 'online') return (rec.opponentName || '').trim() || t('friend.opponent');
      if (rec.mode === 'local') return t('friend.local');
      if (rec.mode === 'stage') return t('common.stage') + ' ' + rec.stageId;
      if (rec.mode === 'imported') {
        var w = (rec.whiteName || '').trim() || t('open.white');
        var b = (rec.blackName || '').trim() || t('open.black');
        if (!rec.me) return w + ' – ' + b;
        return (rec.playerColor === 'b' ? w : b) || t('hist.imported');
      }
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
        // an imported file is only about the player when his name was on one side
        if (r.imported && !r.me) continue;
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

    /* a finished game as PGN text: the writer lives in js/pgn.js */
    pgn: function (rec) {
      return window.PGN ? PGN.write(rec) : '';
    },

    download: function (rec) {
      return window.PGN ? PGN.download(rec) : false;
    },

    downloadAll: function () {
      return window.PGN ? PGN.downloadAll(History.all()) : false;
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
        '<div class="hist-tools">' +
        '  <button class="btn primary" id="btnImport">⬆ ' + App.esc(t('hist.import')) + '</button>' +
        (list.length ? '  <button class="btn" id="btnPgnAll">⬇ ' + App.esc(t('hist.pgnAll')) + '</button>' : '') +
        '  <input type="file" id="pgnFile" accept=".pgn,application/x-chess-pgn,text/plain" hidden>' +
        '</div>' +
        (list.length
          ? '<div class="hist-list" id="histList"></div>'
          : '<div class="hist-empty">' + App.esc(t('hist.empty')) +
            '<br><small style="font-size:12.5px;opacity:.8">' + App.esc(t('hist.importHint')) + '</small></div>') +
        (list.length ? '<div class="hist-foot"><button class="btn ghost" id="btnClear">' + App.esc(t('hist.clear')) + '</button></div>' : '') +
        '</div>');
      document.getElementById('view').appendChild(wrap);

      /* import: any PGN file from the device, every game in it joins the list */
      var fileInput = wrap.querySelector('#pgnFile');
      wrap.querySelector('#btnImport').addEventListener('click', function () {
        Sound.click();
        fileInput.click();
      });
      fileInput.addEventListener('change', function () {
        var f = this.files && this.files[0];
        this.value = '';
        if (!f || !window.PGN) return;
        var reader = new FileReader();
        reader.onload = function () {
          var res = null;
          try { res = PGN.importText(String(reader.result || '')); } catch (e) { res = null; }
          if (!res || !res.added) { App.toast(t('hist.importNone')); return; }
          App.toast(t('hist.importDone', { n: res.added }));
          App.render();
        };
        reader.onerror = function () { App.toast(t('hist.importError')); };
        reader.readAsText(f);
      });

      var allBtn = wrap.querySelector('#btnPgnAll');
      if (allBtn) allBtn.addEventListener('click', function () {
        Sound.click();
        if (History.downloadAll()) App.toast(t('hist.pgnAllDone'));
      });

      if (!list.length) return;

      var host = wrap.querySelector('#histList');
      list.forEach(function (rec) {
        var res = History.resultKey(rec.outcome);
        // an imported file with no name to match: show the real score, not a win or a loss
        var unknown = rec.imported && !rec.me;
        var open = rec.pgnResult === '*';           // the file had no result line
        var resCls = (unknown || open) ? 'draw' : res;
        var resTxt = open ? '—'
          : (unknown && rec.pgnResult
            ? (rec.pgnResult === '1/2-1/2' ? '½–½' : rec.pgnResult)
            : t('hist.' + res));
        var item = App.h('<div class="hist-item" style="display:flex;gap:8px;align-items:stretch;width:100%"></div>');
        var row = App.h('<button class="hrow ' + resCls + '" data-id="' + rec.id + '" style="flex:1;min-width:0">' +
          '<span class="hres">' + App.esc(resTxt) + '</span>' +
          '<span class="hmid">' +
          '  <span class="hopp" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' +
          App.esc((History.playerName(rec) ? History.playerName(rec) + ' · ' : '') + History.opponentText(rec)) + '</span>' +
          '  <span class="hstamp">' + App.esc(History.clockText(rec.clock) + ' · ' + History.stamp(rec.ts)) + '</span>' +
          '</span>' +
          '<span class="hmoves">' + (rec.moves ? Math.ceil(rec.moves.length / 2) : 0) + ' ' + App.esc(t('common.moves')) + '</span>' +
          (rec.points ? '<span class="hpts ' + (rec.points > 0 ? 'up' : 'down') + '">' + (window.Points ? Points.label(rec.points) : rec.points) + '</span>' : '') +
          '</button>');
        row.addEventListener('click', function () {
          Sound.click();
          App.go('#/analysis/' + rec.id);
        });
        var pgnBtn = App.h('<button class="btn ghost" id="pgn-' + rec.id + '" title="' + App.esc(t('hist.pgn')) + '" ' +
          'style="flex:0 0 auto;padding:0 10px;font-size:12px">⬇ PGN</button>');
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
