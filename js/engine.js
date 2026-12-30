/* Stockfish 19 Lite (wasm, single threaded) inside a blob worker.
   The engine files are base64-packed in engine-data.js so the site works when
   index.html is opened straight from a folder (no server, no fetch). */
(function () {
  var LEVELS = {
    1: { skill: 0, depth: 1, multipv: 6, random: 0.22, bias: 2.4, movetime: 0, takebacks: 5 },
    2: { skill: 2, depth: 2, multipv: 5, random: 0.12, bias: 1.4, movetime: 0, takebacks: 4 },
    3: { skill: 5, depth: 4, multipv: 4, random: 0.04, bias: 0.9, movetime: 0, takebacks: 3 },
    4: { skill: 10, depth: 7, multipv: 2, random: 0, bias: 0.4, movetime: 0, takebacks: 2 },
    5: { skill: 15, depth: 11, multipv: 1, random: 0, bias: 0, movetime: 0, takebacks: 1 },
    6: { skill: 20, depth: 0, multipv: 1, random: 0, bias: 0, movetime: 1400, takebacks: 0 }
  };

  var worker = null;
  var loading = null;
  var listeners = [];
  var busy = false;
  var queue = [];
  var current = null;   // {resolve, reject, lines, best, tag}
  var scriptLoaded = false;

  function b64ToU8(b64) {
    var s = atob(b64), u = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    return u;
  }

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = function () { reject(new Error('failed to load ' + src)); };
      document.head.appendChild(s);
    });
  }

  function spawn() {
    var wasm = b64ToU8(window.SF_DATA.wasm);
    var loaderSrc = new TextDecoder().decode(b64ToU8(window.SF_DATA.loader));
    // The engine runs in a blob worker. A page opened from a folder has an
    // opaque origin, where fetching blob: URLs is refused, so the worker gets
    // the wasm bytes in memory and a tiny fetch shim serves them to the
    // emscripten loader. No network, no file access, works everywhere.
    var boot = [
      'var __bytes=null;',
      'self.onmessage=function(e){',
      '  var d=e.data;',
      '  if(!d||d.cmd!=="init") return;',
      '  __bytes=new Uint8Array(d.wasm);',
      '  var orig=self.fetch;',
      '  self.fetch=function(url,opts){',
      '    if(String(url).indexOf("mem:")===0){',
      '      return Promise.resolve(new Response(__bytes,{status:200,headers:{"Content-Type":"application/wasm"}}));',
      '    }',
      '    return orig?orig.call(self,url,opts):Promise.reject(new Error("fetch blocked"));',
      '  };',
      '  self.onmessage=null;',
      '  try{(0,eval)(d.src);}catch(err){postMessage("info string BOOTFAIL "+err);}',
      '};'
    ].join('\n');
    var bootUrl = URL.createObjectURL(new Blob([boot], { type: 'text/javascript' }));
    var w = new Worker(bootUrl + '#mem%3A%2F%2Fwasm');
    w.onmessage = function (ev) {
      var d = ev.data;
      if (typeof d === 'string') onLine(d);
      else if (d && d.type) onLine(String(d.text || ''));
    };
    w.onerror = function (e) {
      console.error('engine worker error', e && e.message);
      if (current) { var c = current; current = null; busy = false; c.reject(new Error('engine error')); drain(); }
    };
    w.postMessage({ cmd: 'init', wasm: wasm.buffer, src: loaderSrc }, [wasm.buffer]);
    return w;
  }

  function send(cmd) { if (worker) worker.postMessage(cmd); }

  function settle(job, result) {
    if (job.timer) { clearTimeout(job.timer); job.timer = null; }
    if (job.stopper) { clearTimeout(job.stopper); job.stopper = null; }
    job.resolve(result);
  }

  function onLine(line) {
    if (!current) {
      for (var i = 0; i < listeners.length; i++) listeners[i](line);
      return;
    }
    current.lines.push(line);
    var done = current.until ? current.until(line) : line.indexOf('bestmove') === 0;
    if (done) {
      var c = current;
      current = null;
      busy = false;
      var best = null;
      for (var j = c.lines.length - 1; j >= 0; j--) {
        if (c.lines[j].indexOf('bestmove') === 0) { best = c.lines[j].split(/\s+/)[1]; break; }
      }
      settle(c, { lines: c.lines, best: best === '(none)' ? null : best });
      drain();
    }
  }

  /* A watchdog keeps one bad search from freezing the board forever:
     ask the engine to stop, then hand back whatever it already reported. */
  function armWatchdog(job) {
    if (!job.timeout) return;
    job.timer = setTimeout(function () {
      send('stop');
      job.stopper = setTimeout(function () {
        if (current !== job) return;
        var lines = job.lines.slice();
        current = null;
        busy = false;
        settle(job, { lines: lines, best: null });
        drain();
      }, 1200);
    }, job.timeout);
  }

  function drain() {
    if (busy || !queue.length) return;
    var job = queue.shift();
    busy = true;
    current = job;
    job.lines = [];
    try { job.run(); } catch (e) {
      current = null;
      busy = false;
      job.reject(e);
      drain();
      return;
    }
    armWatchdog(job);
  }

  function request(fn, until, timeout) {
    return new Promise(function (resolve, reject) {
      queue.push({ resolve: resolve, reject: reject, run: fn, until: until, timeout: timeout || 20000 });
      drain();
    });
  }

  function parseInfos(lines) {
    var infos = [];
    for (var i = 0; i < lines.length; i++) {
      var l = lines[i];
      if (l.indexOf('info') !== 0 || l.indexOf(' pv ') < 0) continue;
      var depth = +(l.match(/ depth (\d+)/) || [0, 0])[1];
      var mpv = +(l.match(/ multipv (\d+)/) || [0, 1])[1];
      var cpM = l.match(/ score cp (-?\d+)/);
      var mateM = l.match(/ score mate (-?\d+)/);
      var pvM = l.match(/ pv (.+)$/);
      infos.push({
        depth: depth,
        multipv: mpv,
        cp: cpM ? +cpM[1] : null,
        mate: mateM ? +mateM[1] : null,
        pv: pvM ? pvM[1].trim().split(/\s+/) : []
      });
    }
    return infos;
  }

  /* keep only the rows of the deepest fully reported iteration */
  function bestIteration(infos) {
    if (!infos.length) return [];
    var maxDepth = 0;
    for (var i = 0; i < infos.length; i++) if (infos[i].depth > maxDepth) maxDepth = infos[i].depth;
    var rows = infos.filter(function (x) { return x.depth === maxDepth; });
    rows.sort(function (a, b) { return a.multipv - b.multipv; });
    return rows;
  }

  function uciToMove(uci) {
    if (!uci || uci.length < 4) return null;
    return {
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci.length > 4 ? uci[4] : null
    };
  }

  var Engine = {
    LEVELS: LEVELS,
    isReady: function () { return !!worker; },
    takebacksFor: function (level) { return (LEVELS[level] || LEVELS[3]).takebacks; },

    load: function (onProgress) {
      if (worker) return Promise.resolve();
      if (loading) return loading;
      loading = Promise.resolve()
        .then(function () {
          if (window.SF_DATA) return;
          if (onProgress) onProgress('data');
          return loadScript('engine/engine-data.js').then(function () { scriptLoaded = true; });
        })
        .then(function () {
          if (onProgress) onProgress('start');
          worker = spawn();
          return request(function () {
            send('uci');
          }, function (l) { return l === 'uciok'; }, 30000).then(function () {
            send('setoption name Threads value 1');
            send('setoption name Hash value 16');
            send('isready');
          });
        })
        .catch(function (err) {
          loading = null;
          if (worker) { try { worker.terminate(); } catch (e) {} }
          worker = null;
          busy = false;
          current = null;
          queue.length = 0;
          throw err;
        });
      return loading;
    },

    newGame: function () {
      if (!worker) return;
      send('ucinewgame');
      send('isready');
    },

    setLevel: function (level) {
      var cfg = LEVELS[level] || LEVELS[3];
      send('setoption name MultiPV value ' + cfg.multipv);
      send('setoption name Skill Level value ' + cfg.skill);
    },

    /* Ask the engine for a move. opts: {fen, level, movetime, legalCount, randomFn} */
    getMove: function (opts) {
      var level = opts.level || 3;
      var cfg = LEVELS[level] || LEVELS[3];
      var self = this;
      return this.load().then(function () {
        return request(function () {
          send('setoption name MultiPV value ' + cfg.multipv);
          send('setoption name Skill Level value ' + cfg.skill);
          send('position fen ' + opts.fen);
          var go;
          if (cfg.movetime || opts.movetime) go = 'go movetime ' + Math.max(60, Math.round(cfg.movetime || opts.movetime));
          else go = 'go depth ' + cfg.depth;
          send(go);
        }, function (l) { return l.indexOf('bestmove') === 0; },
          (cfg.movetime || opts.movetime ? Math.max(60, cfg.movetime || opts.movetime) : 800 * cfg.depth) + 12000
        ).then(function (res) {
          var rows = bestIteration(parseInfos(res.lines));
          var pick = null;

          if (opts.randomFn && cfg.random && opts.randomFn() < cfg.random) {
            // a plain random legal move, for the easiest levels
            pick = opts.randomMove ? opts.randomMove() : null;
          }
          if (!pick && rows.length) {
            if (rows.length > 1) {
              var weights = [], total = 0;
              for (var i = 0; i < rows.length; i++) {
                var w = Math.pow(i + 1, cfg.bias);
                weights.push(w); total += w;
              }
              var r = (opts.randomFn ? opts.randomFn() : Math.random()) * total, acc = 0, idx = 0;
              for (var j = 0; j < weights.length; j++) {
                acc += weights[j];
                if (r <= acc) { idx = j; break; }
              }
              pick = uciToMove(rows[idx].pv[0]);
            } else {
              pick = uciToMove(rows[0].pv[0]);
            }
          }
          if (!pick) pick = uciToMove(res.best);
          return pick;
        });
      });
    },

    /* Best move for the hint button / puzzle checking / the game analysis.
       opts is either a depth number (older callers) or
       {depth, movetime, multipv, skill}: movetime caps the search in ms so a
       deep setting can never hang the tab on a sharp middlegame. */
    bestMove: function (fen, opts) {
      var o = (typeof opts === 'number' || !opts) ? { depth: opts || 12 } : opts;
      var depth = o.depth || 12;
      var movetime = o.movetime || 0;
      var multipv = o.multipv || 1;
      var skill = o.skill == null ? 20 : o.skill;
      var budget = movetime ? movetime + 9000 : 800 * depth + 12000;
      return this.load().then(function () {
        return request(function () {
          send('setoption name MultiPV value ' + multipv);
          send('setoption name Skill Level value ' + skill);
          send('position fen ' + fen);
          send(movetime ? 'go depth ' + depth + ' movetime ' + movetime : 'go depth ' + depth);
        }, function (l) { return l.indexOf('bestmove') === 0; }, budget).then(function (res) {
          var rows = bestIteration(parseInfos(res.lines));
          var score = rows.length ? rows[0] : null;
          return {
            move: uciToMove(res.best),
            cp: score ? score.cp : null,
            mate: score ? score.mate : null,
            pv: score ? score.pv : [],
            depth: score ? score.depth : 0,
            lines: rows
          };
        });
      });
    },

    /* how deep the last search actually got: shown in the report */
    reachedDepth: function (res) { return res && res.depth ? res.depth : 0; },

    stop: function () { if (worker) send('stop'); },
    addListener: function (fn) { listeners.push(fn); }
  };

  window.Engine = Engine;
})();
