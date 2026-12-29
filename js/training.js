/* Training puzzles: mate in 1/2/3, checked by the engine at build time. */
(function () {
  function section(id) {
    var data = window.PUZZLES;
    if (!data) return null;
    return data[id] || null;
  }

  var Training = {
    sections: ['mate1', 'mate2', 'mate3'],
    loaded: function () { return !!window.PUZZLES; },
    load: function () {
      if (window.PUZZLES) return Promise.resolve();
      if (Training._p) return Training._p;
      Training._p = new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = 'data/puzzles.js';
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
      });
      return Training._p;
    },
    titleKey: function (id) {
      return id === 'mate1' ? 'train.mate1' : id === 'mate2' ? 'train.mate2' : 'train.mate3';
    },
    count: function (id) {
      var s = section(id);
      return s ? s.length : 0;
    },
    solvedCount: function (id) {
      var s = section(id);
      if (!s) return 0;
      var n = 0;
      for (var i = 0; i < s.length; i++) if (Store.puzzleSolved(id + ':' + i)) n++;
      return n;
    },
    /* puzzle = {fen, side, line:[uci...], mate:n} */
    get: function (id, index) {
      var s = section(id);
      if (!s || !s[index]) return null;
      var p = s[index];
      return { id: id, index: index, fen: p[0], line: p[1], mate: p[2], side: p[3] || 'w' };
    },
    isSolved: function (id, index) { return Store.puzzleSolved(id + ':' + index); },
    markSolved: function (id, index) { Store.solvePuzzle(id + ':' + index); }
  };

  window.Training = Training;
})();
