/* Local storage: settings, progress, saved game. */
(function () {
  var KEY = 'shab7maser_chess_v1';

  var defaults = {
    lang: null,            // language code, null = ask on first open
    playerName: '',        // the name the player typed ('' = no name)
    theme: 'dark',         // 'dark' | 'light'
    sound: true,           // sound effects on/off
    volume: 0.6,           // sound effects level
    music: true,           // background music on/off
    musicTrack: 'calm',    // 'calm' | 'focus' | 'epic' | 'oriental'
    musicVolume: 0.4,      // music level
    muted: false,          // full mute, independent of the two levels
    haptics: true,         // vibration on the phone, own switch
    themeMode: 'dark',     // 'dark' | 'light' | 'auto' (auto = follow the device)
    themeRandom: 'off',    // 'off' | '2m' | '3m' | 'match' | '2match'
    daily: null,           // today's exercise: {day, key, solved, streak, lastDone}
    botLevel: 3,           // default level for open mode (1..6)
    coords: true,
    currentStage: 1,       // where the player got to
    progress: {},          // stageId -> stars (1..3)
    puzzles: {},           // puzzleId -> true
    savedGame: null,       // unfinished game snapshot
    stats: { wins: 0, losses: 0, draws: 0 },
    history: [],           // finished games, newest first
    logo: 'default',       // which site logo the header shows (see js/logos.js)
    pieceStyle: 'classic',
    boardStyle: 'classic',
    stageClock: 'stage',
    openClock: 10,
    friendClock: 10,
    inc: 0,                // seconds added to the clock after every move (0 / 2 / 3 / 5 / 10)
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
        if (!Array.isArray(data.history)) data.history = [];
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
