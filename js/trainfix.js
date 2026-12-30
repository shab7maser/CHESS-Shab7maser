/* v39 — مباريات التدريب («العب من هنا» و«مواقفي») تفضل في السجل، لكن مش في الإحصائيات.
   ملف جديد بيلف الدوال الموجودة من برّه (History.stats / Store.recordResult /
   Points.forGame) ومش بيغيّر أي ملف تاني ولا شكل السجل. */
(function () {
  'use strict';

  var STD_HEAD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR';

  function head(fen) {
    var f = String(fen || '').trim().split(/\s+/);
    return f[0] || '';
  }

  /* مباراة تدريب: بدأت من موقف — إما بـtrainFrom (v36/v38) أو بـstartFen مش البداية */
  function isTraining(rec) {
    if (!rec || typeof rec !== 'object') return false;
    if (rec.trainFrom) return true;
    if (rec.mode === 'open' && rec.startFen) return head(rec.startFen) !== STD_HEAD;
    return false;
  }

  function trainingGame(g) {
    if (!g || !g.cfg) return false;
    if (g.cfg.trainFrom) return true;
    return g.cfg.mode === 'open' && !!g.cfg.startFen && head(g.cfg.startFen) !== STD_HEAD;
  }

  /* المباراة اللي بتخلص دلوقتي (بنقراها من App.currentGame وقت النداء) */
  function live() {
    try {
      var g = window.App && App.currentGame ? App.currentGame() : null;
      return trainingGame(g);
    } catch (e) { return false; }
  }

  /* 1) السجل: نسبة الكسب، عدد المباريات، أفضل فتحة، والاستريك — كلها من History.stats */
  var H = window.History;
  if (H && typeof H.stats === 'function' && !H.__trainStats) {
    H.__trainStats = true;
    var origStats = H.stats;
    H.stats = function () {
      var origAll = H.all;
      H.all = function () {
        return origAll.apply(H, arguments).filter(function (r) { return !isTraining(r); });
      };
      try { return origStats.apply(this, arguments); }
      finally { H.all = origAll; }
    };
  }
  if (H) H.isTraining = isTraining;

  /* 2) كارت الانتصارات/التعادلات/الخسائر في الرئيسية: Store.recordResult */
  if (window.Store && typeof Store.recordResult === 'function' && !Store.__trainResult) {
    Store.__trainResult = true;
    var origResult = Store.recordResult;
    Store.recordResult = function () {
      if (live()) return;
      return origResult.apply(Store, arguments);
    };
  }

  /* 3) النقط: Points.forGame (صفر للتدريب = مفيش تغيير في الرصيد ولا في السجل) */
  if (window.Points && typeof Points.forGame === 'function' && !Points.__trainPoints) {
    Points.__trainPoints = true;
    var origForGame = Points.forGame;
    Points.forGame = function () {
      if (live()) return 0;
      return origForGame.apply(Points, arguments);
    };
  }

  window.TrainFix = { isTraining: isTraining, live: live };
})();
