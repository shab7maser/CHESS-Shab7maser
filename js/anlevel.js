/* ============================================================================
   anlevel — مستويات عمق التحليل (analysis depth levels).

   One setting for the whole site: five levels, and every level is a depth
   ceiling plus a time cap for one position. js/analysis.js asks this file for
   the config of the level the player picked (Store key `analysisLevel`), so
   the report, the graph, the coach and the move verdicts in js/anplus.js all
   run at the same depth. js/report.js draws the same five names in the
   report's quick switcher, and the settings page gets the picker from here.

   No engine, no library, no network: it only decides two numbers.
   ========================================================================== */
(function () {
  'use strict';

  var KEY = 'analysisLevel';
  var DEFAULT = 'mid';

  /* depth   = the deepest iteration the engine may reach for one position.
     movetime = the time cap in ms, so a sharp middlegame can never hang the
     tab. Whichever limit comes first ends that position, so a level is really
     "how long the engine is allowed to think". */
  var LEVELS = [
    { id: 'beginner', depth: 6, movetime: 400,
      ar: { name: 'مبتدئ', hint: 'أسرع تحليل' },
      en: { name: 'Beginner', hint: 'Fastest pass' } },
    { id: 'mid', depth: 10, movetime: 1000,
      ar: { name: 'متوسط', hint: 'توازن بين السرعة والعمق' },
      en: { name: 'Average', hint: 'Balanced speed and depth' } },
    { id: 'pro', depth: 14, movetime: 2000,
      ar: { name: 'محترف', hint: 'تحليل أعمق' },
      en: { name: 'Pro', hint: 'Deeper analysis' } },
    { id: 'veteran', depth: 18, movetime: 4000,
      ar: { name: 'مخضرم', hint: 'عمق كبير ووقت أطول' },
      en: { name: 'Veteran', hint: 'High depth, longer wait' } },
    { id: 'king', depth: 22, movetime: 8000,
      ar: { name: 'ملك الشطرنج', hint: 'أعمق وأبطأ' },
      en: { name: 'Chess King', hint: 'Deepest and slowest' } }
  ];

  /* the three presets the report used before this file existed: an old saved
     report keeps its own numbers, and the old Store key maps to a level */
  var LEGACY = { fast: 'beginner', normal: 'mid', deep: 'pro' };

  var T = {
    ar: {
      title: 'التحليل',
      sub: 'عمق تحليل المباراة وسرعته. الاختيار بيتحفظ وبيطبق على كل تحليل جديد.',
      now: 'المستوى الحالي: {name} · عمق {d} · {s} ثانية لكل نقلة'
    },
    en: {
      title: 'Analysis',
      sub: 'How deep and how fast the game analysis runs. The choice is saved and applies to every new analysis.',
      now: 'Current level: {name} · depth {d} · {s}s per move'
    }
  };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function byId(id) {
    for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i];
    return null;
  }

  function lang() {
    var l = (window.I18N && I18N.getLang) ? String(I18N.getLang() || 'ar') : 'ar';
    return (l === 'ar' || l === 'eg') ? 'ar' : 'en';
  }

  /* the level in force: the saved one, else the old preset's level, else متوسط */
  function level() {
    var saved = window.Store ? Store.get(KEY) : null;
    var hit = byId(saved);
    if (hit) return hit;
    var old = window.Store ? Store.get('analysisDepth') : null;
    if (old && LEGACY[old]) return byId(LEGACY[old]);
    return byId(DEFAULT);
  }

  function set(id) {
    if (!byId(id)) return false;
    if (window.Store) Store.set(KEY, id);
    return true;
  }

  /* {depth, movetime, pref} for js/analysis.js, or null for an unknown id */
  function cfg(id) {
    var lv = byId(id);
    if (!lv) return null;
    return { depth: lv.depth, movetime: lv.movetime, pref: lv.id };
  }

  function label(id) {
    var lv = byId(id);
    return lv ? lv[lang()].name : '';
  }

  function seconds(lv) {
    var s = lv.movetime / 1000;
    return (s % 1 === 0) ? String(s) : String(s).replace(/0+$/, '');
  }

  function nowText(id) {
    var lv = byId(id) || level();
    return T[lang()].now
      .replace('{name}', lv[lang()].name)
      .replace('{d}', String(lv.depth))
      .replace('{s}', seconds(lv));
  }

  /* the picker's look: two lines per level, wrapping on a phone, using the
     site's own colour variables so every theme and skin keeps working */
  var CSS = '.anlv-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:10px}' +
    '@media (min-width:640px){.anlv-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}' +
    '.anlv{display:flex;flex-direction:column;align-items:flex-start;gap:3px;min-width:0;font:inherit;text-align:start;' +
    'padding:9px 12px;border-radius:12px;border:1px solid var(--line-2);background:var(--panel-2);color:var(--text);' +
    'cursor:pointer;transition:.16s var(--ease)}' +
    '.anlv:hover{border-color:var(--accent)}' +
    '.anlv:focus-visible{outline:2px solid var(--accent);outline-offset:2px}' +
    '.anlv.on{background:linear-gradient(135deg,var(--accent),var(--accent-2));color:var(--accent-ink);border-color:transparent}' +
    '.anlv-name{font-size:13.5px;font-weight:700;line-height:1.2;max-width:100%;overflow-wrap:anywhere}' +
    '.anlv-hint{font-size:11.5px;line-height:1.3;opacity:.78;max-width:100%;overflow-wrap:anywhere}';

  function injectStyle() {
    if (document.getElementById('anLvStyle')) return;
    var st = document.createElement('style');
    st.id = 'anLvStyle';
    st.textContent = CSS;
    document.head.appendChild(st);
  }

  /* the settings block: one section, five choices, one line saying what the
     current choice costs */
  function block() {
    injectStyle();
    var cur = level().id, L = T[lang()], lg = lang();
    return '<div class="set-group" id="anLvGroup">' +
      '<div class="set-row col"><div class="set-lab">' + esc(L.title) + '</div>' +
      '<div class="set-hint">' + esc(L.sub) + '</div>' +
      '<div class="anlv-grid" id="anLvRow" role="group" aria-label="' + esc(L.title) + '">' +
      LEVELS.map(function (lv) {
        var on = lv.id === cur;
        return '<button type="button" class="anlv' + (on ? ' on' : '') + '" data-anlv="' + lv.id + '"' +
          ' aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="anlv-name">' + esc(lv[lg].name) + '</span>' +
          '<span class="anlv-hint">' + esc(lv[lg].hint) + '</span></button>';
      }).join('') +
      '</div>' +
      '<div class="set-hint" id="anLvNow">' + esc(nowText(cur)) + '</div>' +
      '</div></div>';
  }

  /* wire the picker up. Changing it only saves the choice: an analysis that is
     already running keeps the depth it started with. */
  function bind(root) {
    if (!root || !root.querySelector) return;
    var host = root.querySelector('#anLvRow');
    if (!host) return;
    var now = root.querySelector('#anLvNow');
    var btns = host.querySelectorAll('[data-anlv]');
    function paint() {
      var cur = level().id;
      for (var i = 0; i < btns.length; i++) {
        var on = btns[i].getAttribute('data-anlv') === cur;
        btns[i].classList.toggle('on', on);
        btns[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      if (now) now.textContent = nowText(cur);
    }
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener('click', function () {
        if (window.Sound && Sound.click) Sound.click();
        set(this.getAttribute('data-anlv'));
        paint();
      });
    }
    paint();
  }

  window.AnLevel = {
    KEY: KEY,
    DEFAULT: DEFAULT,
    LEVELS: LEVELS,
    id: function () { return level().id; },
    level: level,
    cfg: cfg,
    set: set,
    label: label,
    now: nowText,
    block: block,
    bind: bind
  };
})();
