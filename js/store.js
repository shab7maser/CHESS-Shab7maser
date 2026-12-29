/* Local storage: settings, progress, saved game. */
(function () {
  var KEY = 'shab7maser_chess_v1';

  var defaults = {
    lang: null,            // 'ar' | 'en' | 'eg'  (null = ask on first open)
    theme: 'dark',         // 'dark' | 'light'
    sound: true,
    volume: 0.6,
    botLevel: 3,           // default level for open mode (1..6)
    coords: true,
    currentStage: 1,       // where the player got to
    progress: {},          // stageId -> stars (1..3)
    puzzles: {},           // puzzleId -> true
    savedGame: null,       // unfinished game snapshot
    stats: { wins: 0, losses: 0, draws: 0 },
    seenIntro: false
  };

  var data;

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function load() {
    data = clone(defaults);
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        for (var k in parsed) if (Object.prototype.hasOwnProperty.call(parsed, k)) data[k] = parsed[k];
        if (!data.stats) data.stats = clone(defaults.stats);
        if (!data.progress) data.progress = {};
        if (!data.puzzles) data.puzzles = {};
      }
    } catch (e) { /* private mode / bad data: start fresh */ }
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
  }

  var Store = {
    get: function (k) { return data[k]; },
    set: function (k, v) { data[k] = v; save(); return v; },
    patch: function (obj) { for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) data[k] = obj[k]; save(); },
    all: function () { return data; },
    reset: function () { data = clone(defaults); save(); },

    stageStars: function (id) { return data.progress[id] || 0; },
    setStageStars: function (id, stars) {
      if (stars > (data.progress[id] || 0)) data.progress[id] = stars;
      if (id >= (data.currentStage || 1)) data.currentStage = id + 1;
      save();
    },
    stagesDone: function () { return Object.keys(data.progress).length; },
    puzzleSolved: function (id) { return !!data.puzzles[id]; },
    solvePuzzle: function (id) { data.puzzles[id] = true; save(); },
    puzzlesSolved: function () { return Object.keys(data.puzzles).length; },
    recordResult: function (outcome) {
      if (outcome === 'win') data.stats.wins++;
      else if (outcome === 'loss') data.stats.losses++;
      else data.stats.draws++;
      save();
    }
  };

  load();
  window.Store = Store;
})();
