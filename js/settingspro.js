/* Settings Pro (v61) — one organised settings page for شطرنج Shab7maser.
   Everything the player can tune lives here: collapsible sections, three
   ready profiles (مبتدئ / متوسط / محترف), a search box, a per-section
   "رجّع الافتراضي" and one global reset.  Every switch writes to Store the
   moment it changes, so a reload keeps it.

   This file only builds the page and moves the blocks the other modules
   already inject into .page.settings — it never edits them, so sound, themes,
   dialects, analysis, the lab, the backup panel and the friend games keep
   working exactly as they did. */
(function () {
  'use strict';

  var UI_KEY = 'shab7maser_settingsui_v1';

  function t(k, p) { try { return window.I18N ? I18N.t(k, p) : k; } catch (e) { return k; } }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function isAr() {
    var l = 'ar';
    try { l = window.I18N ? I18N.getLang() : 'ar'; } catch (e) {}
    return l === 'ar' || l === 'eg' || l === 'fl' || l === 'sd';
  }
  function L(ar, en) { return isAr() ? ar : en; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function h(html) { var d = document.createElement('div'); d.innerHTML = String(html).trim(); return d.firstElementChild; }
  function store(k, d) { try { return window.Store ? Store.get(k) : d; } catch (e) { return d; } }
  function put(k, v) { try { if (window.Store) Store.set(k, v); } catch (e) {} }
  function clone(o) { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return o; } }
  function same(a, b) { return JSON.stringify(a) === JSON.stringify(b); }

  /* ---------------------------------------------------------------- *
   *  every key the site keeps, with the value it falls back to        *
   * ---------------------------------------------------------------- */
  var AUDIO_DEF = {
    master: true, sfx: true, sfxVol: 0.6, music: true, musicVol: 0.45,
    speech: true, speechVol: 0.9, speechScope: 'checks', mode: 'theme'
  };

  var DEF = {
    lang: null, playerName: '', theme: 'dark', sound: true, volume: 0.6,
    music: true, musicTrack: 'calm', musicVolume: 0.4, muted: false, haptics: true,
    themeMode: 'dark', themeRandom: 'off', botLevel: 3, coords: true,
    stageClock: 'stage', openClock: 10, friendClock: 10, friendInc: 0, inc: 0,
    pieceStyle: 'classic', boardStyle: 'classic', logo: 'default',
    analysisDepth: 'auto', motion: 'on', pageBg: 'default', dialect: null,
    voiceVolume: 0.9, notif: true, premove: false,
    labMode: 'edit', labOrient: 'w', labFen: null, themeMatchCount: 0, sfxMix: null,
    a11yContrast: false, a11yColorblind: false, remindOn: false, remindTime: '20:00',
    audio: AUDIO_DEF, fontSize: 'md', pieceZoom: 'md', settingsProfile: 'middle',
    quality: '', boardLight: 'normal',
    /* progress and saved data (never touched by "رجّع الافتراضي" for a section) */
    currentStage: 1, progress: {}, puzzles: {}, savedGame: null,
    stats: { wins: 0, losses: 0, draws: 0 }, history: [], daily: null,
    points: 1000, pointsLog: [], earnedPoints: 0, starsSpent: 0, badges: {},
    streakBest: 0, unlocks: {}, unlocksMigrated: false, playDays: {},
    timeRatings: { cats: {}, seen: {} }, tournaments: [], tournament: null,
    koTournament: null, rushBest: {}, lastBackup: null, seenIntro: false,
    'shab7maser_quests_v1': null
  };

  /* the settings keys a profile may move (progress is never a profile) */
  var PROFILE_KEYS = [
    'botLevel', 'analysisDepth', 'stageClock', 'openClock', 'friendClock', 'inc',
    'friendInc', 'coords', 'premove', 'haptics', 'notif', 'motion', 'themeRandom',
    'boardStyle', 'pieceStyle', 'pageBg', 'pieceZoom', 'fontSize', 'voiceVolume', 'audio'
  ];

  var PROFILES = {
    beginner: {
      ar: 'مبتدئ', en: 'Beginner', ic: 'lvl1',
      hintAr: 'مساعدة أكتر، وقت أطول، تحليل سريع وحركات واضحة',
      hintEn: 'More help, more time, a quick analysis and clear animation',
      patch: {
        botLevel: 1, analysisDepth: 'fast', stageClock: 'stage',
        openClock: 15, friendClock: 15, inc: 5, friendInc: 3,
        coords: true, premove: false, haptics: true, notif: true,
        motion: 'on', themeRandom: 'off', boardStyle: 'classic', pieceStyle: 'classic',
        pageBg: 'default', pieceZoom: 'lg', fontSize: 'lg', voiceVolume: 0.9,
        audio: { master: true, sfx: true, sfxVol: 0.6, music: true, musicVol: 0.4, speech: true, speechVol: 0.9, speechScope: 'all', mode: 'theme' },
        feedback: { on: true, voice: 'female' }
      }
    },
    middle: {
      ar: 'متوسط', en: 'Middle', ic: 'lvl2',
      hintAr: 'توازن: مساعدة معقولة، وقت ١٠ دقايق، تحليل عادي',
      hintEn: 'Balanced: some help, 10-minute games, normal analysis',
      patch: {
        botLevel: 3, analysisDepth: 'normal', stageClock: 'stage',
        openClock: 10, friendClock: 10, inc: 3, friendInc: 0,
        coords: true, premove: true, haptics: true, notif: true,
        motion: 'on', themeRandom: 'off', boardStyle: 'classic', pieceStyle: 'classic',
        pageBg: 'default', pieceZoom: 'md', fontSize: 'md', voiceVolume: 0.9,
        audio: { master: true, sfx: true, sfxVol: 0.6, music: true, musicVol: 0.4, speech: true, speechVol: 0.9, speechScope: 'checks', mode: 'theme' },
        feedback: { on: true, voice: 'female' }
      }
    },
    pro: {
      ar: 'محترف', en: 'Pro', ic: 'lvl3',
      hintAr: 'أقل مساعدة، وقت قصير، تحليل عميق وحركات أسرع',
      hintEn: 'Less help, fast time, deep analysis and no animation',
      patch: {
        botLevel: 6, analysisDepth: 'deep', stageClock: '5',
        openClock: 5, friendClock: 5, inc: 2, friendInc: 2,
        coords: false, premove: true, haptics: false, notif: false,
        motion: 'off', themeRandom: 'off', boardStyle: 'classic', pieceStyle: 'classic',
        pageBg: 'default', pieceZoom: 'md', fontSize: 'md', voiceVolume: 0.6,
        audio: { master: true, sfx: true, sfxVol: 0.5, music: false, musicVol: 0.3, speech: false, speechVol: 0.6, speechScope: 'checks', mode: 'theme' },
        feedback: { on: false, voice: 'off' }
      }
    }
  };


  /* ---------------------------------------------------------------- *
   *  inline icons (no emoji, no files: they follow the theme colour)  *
   * ---------------------------------------------------------------- */
  var ICONS = {
    look: '<circle cx="12" cy="12" r="9"/><circle cx="8.8" cy="10.2" r="1.1" fill="currentColor" stroke="none"/><circle cx="15.2" cy="10.2" r="1.1" fill="currentColor" stroke="none"/><circle cx="12" cy="15.4" r="1.1" fill="currentColor" stroke="none"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.4 4 5.6 4 9s-1.4 6.6-4 9c-2.6-2.4-4-5.6-4-9s1.4-6.6 4-9z"/>',
    sound: '<path d="M4 9.5h3l4.5-3.6v12.2L7 14.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6"/><path d="M18 6.6a7.4 7.4 0 0 1 0 10.8"/>',
    play: '<circle cx="12" cy="7" r="2.6"/><path d="M8.6 20c0-3 1.5-4.6 3.4-4.6s3.4 1.6 3.4 4.6"/><path d="M7.5 12.4h9"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><rect x="7.5" y="12" width="3" height="5"/><rect x="12.5" y="8.5" width="3" height="8.5"/><rect x="17" y="5.5" width="2.4" height="11.5"/>',
    target: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="4.6"/><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none"/>',
    chat: '<path d="M4.5 6.5h15v9.5h-8L7 20v-4H4.5z"/>',
    bell: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 2h-14z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    keys: '<rect x="3" y="7" width="18" height="10" rx="2"/><path d="M7 11h.01M11 11h.01M15 11h.01M8 14h8"/>',
    user: '<circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c0-3.4 3.1-5.6 7-5.6s7 2.2 7 5.6"/>',
    disk: '<rect x="4" y="4" width="16" height="16" rx="2.4"/><path d="M8 4v5h7V4"/><path d="M8 20v-5h8v5"/>',
    lvl1: '<rect x="6" y="13" width="4" height="6" rx="1" fill="currentColor" stroke="none"/><rect x="11" y="13" width="4" height="6" rx="1" opacity=".28" stroke="none" fill="currentColor"/><rect x="16" y="13" width="4" height="6" rx="1" opacity=".28" stroke="none" fill="currentColor"/>',
    lvl2: '<rect x="6" y="13" width="4" height="6" rx="1" fill="currentColor" stroke="none"/><rect x="11" y="9" width="4" height="10" rx="1" fill="currentColor" stroke="none"/><rect x="16" y="13" width="4" height="6" rx="1" opacity=".28" stroke="none" fill="currentColor"/>',
    lvl3: '<rect x="6" y="13" width="4" height="6" rx="1" fill="currentColor" stroke="none"/><rect x="11" y="9" width="4" height="10" rx="1" fill="currentColor" stroke="none"/><rect x="16" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    edit: '<path d="M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z"/><path d="M14.5 6l3.5 3.5"/>',
    pick: '<path d="M6 18l6-11 6 11"/><path d="M9 14h6"/>'
  };

  function svg(name, size) {
    var s = size || 18;
    return '<svg class="sp-svg" viewBox="0 0 24 24" width="' + s + '" height="' + s +
      '" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (ICONS[name] || '') + '</svg>';
  }


  /* three of the city looks are added to the board list after js/i18n.js has
     already loaded, so their names never got a translation and the grid showed
     "th.giza".  Fill only the ones that come back as their own key. */
  function fixThemeNames() {
    try {
      if (!window.I18N || I18N.__spThemeNames) return;
      var orig = I18N.t, NAMES = {
        alex: { ar: 'الإسكندرية', en: 'Alexandria' }, cairo: { ar: 'القاهرة', en: 'Cairo' },
        giza: { ar: 'الجيزة', en: 'Giza' }, glass: { ar: 'زجاج', en: 'Glass' }
      };
      I18N.t = function (key, params) {
        var v = orig.call(I18N, key, params);
        if (v !== key) return v;
        var m = /^th\.([a-z]+)$/.exec(key);
        if (!m || !NAMES[m[1]]) return v;
        var n = NAMES[m[1]];
        return isAr() ? n.ar : n.en;
      };
      I18N.__spThemeNames = true;
    } catch (e) {}
  }

  var SECS = [
    { id: 'appearance', ar: 'المظهر', en: 'Look', ic: 'look' },
    { id: 'language', ar: 'اللغة واللهجة', en: 'Language', ic: 'globe' },
    { id: 'sound', ar: 'الصوت', en: 'Sound', ic: 'sound' },
    { id: 'play', ar: 'اللعب', en: 'Play', ic: 'play' },
    { id: 'analysis', ar: 'التحليل', en: 'Analysis', ic: 'chart' },
    { id: 'training', ar: 'التدريب', en: 'Training', ic: 'target' },
    { id: 'memes', ar: 'الميمز والتعليقات', en: 'Memes & feedback', ic: 'chat' },
    { id: 'notify', ar: 'الإشعارات والوصولية', en: 'Notifications', ic: 'bell' },
    { id: 'keys', ar: 'الكيبورد', en: 'Keyboard', ic: 'keys' },
    { id: 'profile', ar: 'البروفايل', en: 'Profile', ic: 'user' },
    { id: 'data', ar: 'البيانات والتطبيق', en: 'Data & app', ic: 'disk' }
  ];

  var NUM = { botLevel: 1, openClock: 1, friendClock: 1, friendInc: 1, inc: 1, themeMatchCount: 1 };

  /* which section owns which key, so "رجّع الافتراضي" for a section is exact */
  var SEC_KEYS = {
    appearance: ['theme', 'themeMode', 'themeRandom', 'boardStyle', 'pieceStyle', 'logo', 'pageBg', 'motion', 'fontSize', 'pieceZoom', 'quality', 'boardLight', 'themeMatchCount'],
    language: ['lang', 'dialect'],
    sound: ['audio', 'voiceVolume', 'sound', 'volume', 'music', 'musicTrack', 'musicVolume', 'muted', 'sfxMix'],
    play: ['botLevel', 'stageClock', 'openClock', 'friendClock', 'inc', 'friendInc', 'coords', 'haptics', 'premove'],
    analysis: ['analysisDepth', 'labMode', 'labOrient', 'labFen'],
    training: ['rushBest'],
    memes: ['voiceVolume'],
    notify: ['notif', 'a11yContrast', 'a11yColorblind', 'remindOn', 'remindTime'],
    keys: [],
    profile: ['playerName', 'settingsProfile'],
    data: []
  };

  /* ---------------------------------------------------------------- *
   *  small row builders                                              *
   * ---------------------------------------------------------------- */
  function rowSw(key, label, hint, id) {
    return '<div class="set-row sp-row" data-key="' + esc(key) + '">' +
      '<div class="set-lab">' + esc(label) +
      (hint ? '<span class="set-hint">' + esc(hint) + '</span>' : '') + '</div>' +
      '<label class="switch"><input type="checkbox" data-sp="switch" data-key="' + esc(key) + '"' +
      (id ? ' id="' + esc(id) + '"' : '') + '><span></span></label></div>';
  }

  function rowChips(key, label, opts, hint) {
    return '<div class="set-row col sp-row" data-key="' + esc(key) + '">' +
      '<div class="set-lab">' + esc(label) + '</div>' +
      '<div class="chip-row sp-chips" data-sp="chips" data-key="' + esc(key) + '" style="margin-top:10px;margin-bottom:0">' +
      opts.map(function (o) {
        return '<button type="button" class="chip" data-val="' + esc(o[0]) + '">' + esc(o[1]) + '</button>';
      }).join('') + '</div>' +
      (hint ? '<div class="set-hint">' + esc(hint) + '</div>' : '') + '</div>';
  }

  function rowInfo(key, label, valHtml, hint) {
    return '<div class="set-row sp-row sp-info-row" data-key="' + esc(key) + '">' +
      '<div class="set-lab">' + esc(label) +
      (hint ? '<span class="set-hint">' + esc(hint) + '</span>' : '') + '</div>' +
      '<div class="set-val sp-val">' + (valHtml || '') + '</div></div>';
  }

  function rowGo(label, hint, hash, btn) {
    return '<div class="set-row sp-row"><div class="set-lab">' + esc(label) +
      (hint ? '<span class="set-hint">' + esc(hint) + '</span>' : '') + '</div>' +
      '<button type="button" class="btn" data-go="' + esc(hash) + '" style="margin-inline-start:auto">' +
      esc(btn || L('افتح', 'Open')) + '</button></div>';
  }

  /* ---------------------------------------------------------------- *
   *  sections                                                        *
   * ---------------------------------------------------------------- */

  /* المظهر: the three theme grids the site already draws, the logo picker,
     the mode, the random look, the text and piece size, then whatever the
     theme modules add (page background, city looks, whole themes). */
  function secAppearance() {
    var App = window.App || {};
    var site = store('theme', 'dark'), board = store('boardStyle', 'classic'), pieces = store('pieceStyle', 'classic');
    var out = '';
    try {
      out += App.themeBlock('site', t('set.siteTheme'), App.siteThemes || [], site, App.themeSitePreview(site));
      out += App.themeBlock('board', t('set.boardStyle'), App.boardThemes || [], board, App.themePreviewBoard(board, 'board'));
      out += App.themeBlock('pieces', t('set.pieceStyle'), App.pieceThemes || [], pieces, App.themePreviewBoard(pieces, 'pieces'));
      out += App.logoBlock();
    } catch (e) {}
    out += rowChips('themeMode', L('الوضع', 'Mode'), [
      ['light', t('settings.light')], ['dark', t('settings.dark')], ['auto', t('set.modeAuto')]
    ], L('فاتح أو غامق أو يتبع إعداد الموبايل.', 'Light, dark, or follow the device.'));
    out += rowChips('themeRandom', L('تغيير الشكل تلقائيًا', 'Auto theme'), [
      ['off', t('rand.off')], ['2m', t('rand.2m')], ['3m', t('rand.3m')],
      ['match', t('rand.match')], ['2match', t('rand.2match')]
    ], L('الموقع يغيّر شكله لوحده كل شوية.', 'The site changes its own look now and then.'));
    out += rowChips('fontSize', L('حجم الخط', 'Text size'), [
      ['sm', L('صغير', 'Small')], ['md', L('عادي', 'Normal')], ['lg', L('كبير', 'Large')]
    ], L('حجم نص الصفحات (مش الرقعة).', 'Text size on the pages, not the board.'));
    out += rowChips('pieceZoom', L('حجم القطع', 'Piece size'), [
      ['sm', L('صغير', 'Small')], ['md', L('عادي', 'Normal')], ['lg', L('كبير', 'Large')]
    ], L('القطع على الرقعة تكبر أو تصغر شوية.', 'The pieces on the board, a little bigger or smaller.'));
    out += rowChips('quality', L('الجودة', 'Quality'), [
      ['high', L('عالية', 'High')], ['med', L('متوسطة', 'Medium')], ['low', L('منخفضة', 'Low')]
    ], L('الأنيميشن والظلال والبلور والتأثيرات. «منخفضة» تخلي الموقع خفيف جدًا على الموبايل الضعيف.',
         'Animation, shadows, blur and effects. Low keeps the site very light on a slow phone.'));
    out += rowChips('boardLight', L('إضاءة الرقعة', 'Board light'), [
      ['calm', L('هادي', 'Calm')], ['normal', L('عادي', 'Normal')], ['bright', L('ساطع', 'Bright')], ['golden', L('وقت الغروب', 'Golden hour')]
    ], L('إضاءة الرقعة والقطع والتوهج حولها.', 'How bright the board and pieces are, and the glow around them.'));
    return out;
  }

  /* اللغة واللهجة: the same language grid the site draws (with the two
     dialects that js/dialects.js adds), plus a one-tap dialect row. */
  function secLanguage() {
    var App = window.App || {};
    var grid = '';
    try { grid = App.langGrid ? App.langGrid(I18N.getLang(), 'segLang') : ''; } catch (e) {}
    var out = '<div class="set-row col sp-row" data-key="lang"><div class="set-lab">' +
      esc(L('لغة الموقع', 'Site language')) + '</div>' + grid +
      '<div class="set-hint">' + esc(L('كل النصوص والأصوات بتتغيّر مع اللغة.', 'All the text and the voice follow this.')) + '</div></div>';
    out += rowChips('dialect', L('اللهجة', 'Dialect'), [
      ['ar', L('فصحى', 'Standard')], ['eg', L('مصري', 'Egyptian')],
      ['fl', L('فلاحي', 'Falahi')], ['sd', L('صعيدي', 'Saidi')]
    ], L('بيغيّر كلام الموقع بس، مش اللعب.', 'Only the wording of the site changes, not the game.'));
    return out;
  }

  /* الصوت: the sound engine's own card moves in here, plus the mirror keys
     the rest of the site still reads (they follow it automatically). */
  function secSound() {
    var out = '<div class="sp-slot" data-slot="audio"></div>';
    out += '<div class="set-row col sp-row" data-key="mirror">' +
      '<div class="set-lab">' + esc(L('مفاتيح الصوت القديمة', 'Old sound keys')) +
      '<span class="set-hint">' + esc(L('بتتزامن لوحدها مع محرك الصوت فوق — مالهاش أزرار تانية عشان مايبقاش فيه مفتاحين لنفس الحاجة.',
        'They follow the sound engine above on their own — no second set of switches for the same thing.')) + '</span></div>' +
      '<div class="sp-mirror" id="spMirror"></div>' +
      '<div class="sp-inline"><button type="button" class="btn ghost" data-act="syncAudio">' +
      esc(L('زامن دلوقتي', 'Sync now')) + '</button></div></div>';
    return out;
  }

  /* اللعب: clocks, level, increments, and the board switches that the
     premove / turn-notice modules hang their own rows on. */
  function secPlay() {
    var out = '';
    out += rowChips('botLevel', L('مستوى البوت الافتراضي', 'Default bot level'), [1, 2, 3, 4, 5, 6].map(function (l) {
      return [l, t('level.' + l)];
    }), L('المستوى اللي بيتفتح عليه «العب مع بوت».', 'The level the bot game opens on.'));
    out += rowChips('stageClock', L('وقت المراحل', 'Stage clock'), [
      ['stage', L('زي ما المرحلة محددة', 'As the stage sets it')], ['open', L('من غير وقت', 'No clock')],
      ['5', L('٥ دقايق', '5 min')], ['10', L('١٠ دقايق', '10 min')], ['15', L('١٥ دقيقة', '15 min')]
    ], L('الوقت اللي بتبدأ بيه المراحل.', 'The clock stages start with.'));
    out += rowChips('openClock', L('وقت اللعب الحر', 'Open game clock'), [
      [0, L('من غير وقت', 'No clock')], [5, L('٥ دقايق', '5 min')], [10, L('١٠ دقايق', '10 min')], [15, L('١٥ دقيقة', '15 min')]
    ]);
    out += rowChips('friendClock', L('وقت لعب الصحاب', 'Friend game clock'), [
      [0, L('من غير وقت', 'No clock')], [5, L('٥ دقايق', '5 min')], [10, L('١٠ دقايق', '10 min')], [15, L('١٥ دقيقة', '15 min')]
    ]);
    out += rowChips('inc', L('زيادة بعد كل نقلة', 'Increment per move'), [
      [0, L('من غير زيادة', 'No increment')], [2, '+2'], [3, '+3'], [5, '+5'], [10, '+10']
    ], L('ثواني بتتزاد للساعة بعد كل نقلة.', 'Seconds added to the clock after every move.'));
    out += rowChips('friendInc', L('زيادة لعب الصحاب', 'Friend game increment'), [
      [0, L('من غير زيادة', 'No increment')], [2, '+2'], [3, '+3'], [5, '+5']
    ]);
    out += rowSw('haptics', L('اهتزاز الموبايل', 'Phone vibration'), L('اهتزاز خفيف مع النقلات والكش.', 'A light buzz on moves and checks.'), 'chkHaptics');
    out += rowSw('coords', L('إظهار الإحداثيات', 'Show coordinates'), L('الحروف والأرقام على حواف الرقعة.', 'Letters and numbers round the board.'), 'chkCoords');
    return out;
  }

  /* التحليل: how deep the engine goes, and the free board's own switches. */
  function secAnalysis() {
    var out = '';
    out += rowChips('analysisDepth', L('عمق التحليل', 'Analysis depth'), [
      ['auto', L('تلقائي', 'Auto')], ['fast', L('سريع', 'Fast')],
      ['normal', L('عادي', 'Normal')], ['deep', L('عميق', 'Deep')]
    ], L('بيتطبّق على التحليل الجاي — التحليل الشغال ما بيتلغيش.', 'Applies to the next analysis — a running one is never cancelled.'));
    out += rowChips('labMode', L('وضع المعمل', 'Lab mode'), [
      ['edit', L('تركيب وضع', 'Set up a position')], ['moves', L('لعب نقلات', 'Play moves')]
    ]);
    out += rowChips('labOrient', L('اتجاه المعمل', 'Lab direction'), [
      ['w', L('الأبيض تحت', 'White at the bottom')], ['b', L('الأبيض فوق', 'White on top')]
    ]);
    out += rowInfo('labFen', L('الوضع المحفوظ في المعمل', 'Saved lab position'),
      '<span id="spLabFen">—</span>', L('بيتحفظ لوحده لما تخرج من المعمل.', 'Saved on its own when you leave the lab.'));
    out += '<div class="set-row sp-row sp-inline-row"><div class="set-lab">' + esc(L('الصفحات', 'Pages')) + '</div>' +
      '<div class="sp-inline" style="margin-inline-start:auto">' +
      '<button type="button" class="btn" data-go="#/analysis">' + esc(L('التحليل', 'Analysis')) + '</button>' +
      '<button type="button" class="btn ghost" data-go="#/lab">' + esc(L('المعمل', 'Lab')) + '</button>' +
      '</div></div>';
    return out;
  }

  /* التدريب: what the drills keep, and a way to clear them. */
  function secTraining() {
    var out = '';
    out += rowInfo('daily', L('تمرين اليوم', 'Daily exercise'), '<span id="spDaily">—</span>');
    out += rowInfo('puzzles', L('الألغاز المحلولة', 'Puzzles solved'), '<span id="spPuzzles">—</span>');
    out += rowInfo('rushBest', L('أفضل نتيجة في التدريبات', 'Best drill scores'), '<span id="spRush">—</span>');
    out += rowInfo('progress', L('المراحل', 'Stages'), '<span id="spStages">—</span>');
    out += rowGo(L('التمارين المخصصة', 'Custom drills'),
      L('التمرين والتدريبات السريعة كلها من صفحة التدريب.', 'All the drills open from the training page.'),
      '#/train', L('افتح التدريب', 'Open training'));
    out += '<div class="sp-slot" data-slot="tutorial"></div>';
    return out;
  }

  /* الميمز والتعليقات: the move verdict card (word + voice) moves in here. */
  function secMemes() {
    return '<div class="sp-slot" data-slot="feedback"></div>' +
      '<div class="set-row col sp-row"><div class="set-hint" style="margin-top:0">' +
      esc(L('دي الكلمة اللي بتطلع على الرقعة بعد كل نقلة، وصوتها. تقدر تقفلها من فوق.',
        'This is the word that pops up after every move, and its voice. Turn it off above.')) +
      '</div></div>';
  }

  /* الإشعارات والوصولية: the turn notice, then the accessibility card
     (contrast, colour-blind pieces, the daily reminder). */
  function secNotify() {
    var out = rowSw('notif', L('تنبيه «دورك»', '“Your turn” notice'),
      L('عنوان التاب بيقول «دورك» لما يجي دورك في لعب الصحاب.', 'The tab title says “your turn” in a friend game.'));
    out += '<div class="sp-slot" data-slot="a11y"></div>';
    return out;
  }

  /* الكيبورد: the shortcuts, listed the same way the old page listed them. */
  function secKeys() {
    var rows = [['← →', t('keys.nav')], ['U', t('keys.undo')], ['F', t('keys.flip')],
      ['N', t('keys.newGame')], ['Esc', t('keys.esc')]];
    return '<div class="set-row col sp-row"><div class="set-lab">' + esc(t('keys.title')) + '</div>' +
      '<div class="set-hint" style="margin-top:6px">' + esc(t('keys.hint')) + '</div>' +
      '<div style="display:grid;gap:9px;margin-top:12px">' + rows.map(function (r) {
        return '<div class="sp-krow"><span>' + esc(r[1]) + '</span>' +
          '<kbd>' + esc(r[0]) + '</kbd></div>';
      }).join('') + '</div></div>' +
      '<div class="set-row col sp-row"><div class="set-hint" style="margin-top:0">' +
      esc(L('الاختصارات دي ثابتة في النسخة دي. أي زرار تاني مش هنا.', 'These are the shortcuts in this version. Nothing else is bound.')) +
      '</div></div>';
  }

  /* البروفايل: the name, what the player has done, and the way to the rest. */
  function secProfile() {
    var out = '<div class="set-row col sp-row" data-key="playerName">' +
      '<div class="set-lab">' + esc(t('name.label')) + '</div>' +
      '<input id="inpName" type="text" maxlength="40" autocomplete="off" placeholder="' + esc(t('name.placeholder')) +
      '" value="' + esc(store('playerName', '')) + '" class="sp-input"></div>';
    out += rowInfo('profileStats', L('حصيلتك', 'Your record'), '<span id="spStats">—</span>');
    out += rowInfo('settingsProfile', L('البروفايل المختار', 'Chosen profile'), '<span id="spProfileNow">—</span>');
    out += '<div class="set-row sp-row sp-inline-row"><div class="set-lab">' + esc(L('الصفحات', 'Pages')) + '</div>' +
      '<div class="sp-inline" style="margin-inline-start:auto">' +
      '<button type="button" class="btn" data-go="#/stats">' + esc(L('إحصائياتك', 'Your stats')) + '</button>' +
      '<button type="button" class="btn ghost" data-go="#/history">' + esc(L('السجل', 'History')) + '</button>' +
      '<button type="button" class="btn ghost" data-go="#/backup">' + esc(L('نسخة احتياطية', 'Backup')) + '</button>' +
      '</div></div>';
    return out;
  }

  /* the saved data, one line each, with a way to clear that one thing */
  var DATA_ROWS = [
    { k: 'currentStage', ar: 'المرحلة الحالية', en: 'Current stage' },
    { k: 'progress', ar: 'المراحل المكتملة', en: 'Finished stages' },
    { k: 'puzzles', ar: 'الألغاز المحلولة', en: 'Solved puzzles' },
    { k: 'savedGame', ar: 'مباراة محفوظة', en: 'Saved game' },
    { k: 'stats', ar: 'نتايج المباريات', en: 'Match record' },
    { k: 'history', ar: 'سجل المباريات', en: 'Match history' },
    { k: 'daily', ar: 'تمرين اليوم والستريك', en: 'Daily exercise & streak' },
    { k: 'points', ar: 'النقاط', en: 'Points' },
    { k: 'pointsLog', ar: 'حركة النقاط', en: 'Points log' },
    { k: 'earnedPoints', ar: 'نقاط مكسوبة', en: 'Earned points' },
    { k: 'starsSpent', ar: 'نجوم مصروفة', en: 'Stars spent' },
    { k: 'badges', ar: 'الأوسمة', en: 'Badges' },
    { k: 'streakBest', ar: 'أطول ستريك', en: 'Best streak' },
    { k: 'unlocks', ar: 'أشكال مفتوحة', en: 'Unlocked looks' },
    { k: 'unlocksMigrated', ar: 'ترحيل الأشكال', en: 'Looks migrated' },
    { k: 'playDays', ar: 'أيام اللعب', en: 'Play days' },
    { k: 'timeRatings', ar: 'تصنيف الأوقات', en: 'Time ratings' },
    { k: 'tournaments', ar: 'البطولات', en: 'Tournaments' },
    { k: 'tournament', ar: 'بطولة نشطة', en: 'Active tournament' },
    { k: 'koTournament', ar: 'بطولة خروج المغلوب', en: 'Knock-out cup' },
    { k: 'rushBest', ar: 'أفضل نتيجة تدريب', en: 'Best drill score' },
    { k: 'lastBackup', ar: 'آخر نسخة احتياطية', en: 'Last backup' },
    { k: 'seenIntro', ar: 'شاشة البداية', en: 'Intro seen' },
    { k: 'themeMatchCount', ar: 'عدّاد تغيير الشكل', en: 'Theme change counter' },
    { k: 'shab7maser_quests_v1', ar: 'المهام اليومية', en: 'Daily quests' }
  ];

  function secData() {
    var out = '<div class="sp-slot" data-slot="pwa"></div>';
    out += '<div class="sp-slot" data-slot="backup"></div>';
    out += '<div class="set-row col sp-row"><div class="set-lab">' + esc(L('اللي محفوظ على الجهاز', 'Saved on this device')) +
      '<span class="set-hint">' + esc(L('كل مفتاح هنا ظاهر بقيمته، وتقدر تمسحه لوحده.', 'Every key here is shown with its value, and can be cleared on its own.')) +
      '</span></div></div>';
    out += DATA_ROWS.map(function (r) {
      return '<div class="set-row sp-row sp-data" data-key="' + esc(r.k) + '">' +
        '<div class="set-lab">' + esc(isAr() ? r.ar : r.en) + '</div>' +
        '<div class="sp-data-val" data-sum="' + esc(r.k) + '">—</div>' +
        '<button type="button" class="btn ghost sp-mini" data-clear="' + esc(r.k) + '">' + esc(L('امسح', 'Clear')) + '</button>' +
        '</div>';
    }).join('');
    out += '<div class="set-row col sp-row" data-key="audit"><div class="set-lab">' + esc(L('كل مفاتيح المتجر', 'Every store key')) +
      '<span class="set-hint">' + esc(L('فحص تلقائي: أي مفتاح في Store مش ظاهر في الصفحة بيتكتب هنا.', 'A self-check: any store key that is not on this page shows up here.')) +
      '</span></div><div class="sp-audit" id="spAudit">—</div></div>';
    out += '<div class="set-row col sp-row"><div class="set-lab">' + esc(L('قبل وبعد', 'Before & after')) +
      '<span class="set-hint">' + esc(L('جدول باللي اتغيّر في الموقع من أول نسخة.', 'A table of what changed since the first version.')) + '</span></div>' +
      '<a class="btn ghost" href="whatsnew.html" target="_blank" rel="noopener">' + esc(L('افتح صفحة قبل وبعد', 'Open before & after')) + '</a></div>';
    out += '<div class="set-row col sp-row"><div class="set-lab">' + esc(t('settings.about')) + ' · ' + esc(t('settings.version')) + '</div>' +
      '<p class="about-body">' + esc(t('settings.aboutBody')) + '</p>' +
      '<p class="about-credits">' + esc(t('settings.credits')) + '</p></div>';
    return out;
  }

  var SEC_BODY = {
    appearance: secAppearance, language: secLanguage, sound: secSound, play: secPlay,
    analysis: secAnalysis, training: secTraining, memes: secMemes, notify: secNotify,
    keys: secKeys, profile: secProfile, data: secData
  };

  /* ---------------------------------------------------------------- *
   *  the page                                                        *
   * ---------------------------------------------------------------- */
  function profileCards() {
    var cur = store('settingsProfile', '');
    return Object.keys(PROFILES).map(function (id) {
      var p = PROFILES[id];
      return '<button type="button" class="sp-prof' + (id === cur ? ' on' : '') + '" data-prof="' + id + '">' +
        '<span class="sp-prof-ic">' + svg(p.ic, 20) + '</span>' +
        '<span class="sp-prof-name">' + esc(isAr() ? p.ar : p.en) + '</span>' +
        '<span class="sp-prof-hint">' + esc(isAr() ? p.hintAr : p.hintEn) + '</span>' +
        '<span class="sp-prof-mark">' + esc(L('مطبّق', 'Applied')) + '</span></button>';
    }).join('');
  }

  function pageHtml() {
    var out = '<div class="page settings sp-page" dir="rtl">' +
      '<div class="sp-head">' +
      '  <div class="sp-head-top"><h2 class="page-title">' + esc(t('settings.title')) + '</h2>' +
      '    <span class="sp-count" id="spCount"></span></div>' +
      '  <p class="page-sub">' + esc(L('كل حاجة اللاعب يقدر يظبطها في مكان واحد: اختار بروفايل يظبطلك مجموعة مرة واحدة، وبعدها غيّر أي حاجة بإيدك.',
        'Everything the player can tune, in one place: pick a profile to set a group at once, then change anything by hand.')) + '</p>' +
      '  </div>' +
      /* ---------- الأساسي بس: ٦ كروت اللي اللاعب بيغيّرها كل يوم ---------- */
      '  <div class="sp-quick" id="spQuick">' +
      rowChips('themeMode', L('الوضع', 'Mode'), [['light', t('settings.light')], ['dark', t('settings.dark')], ['auto', t('set.modeAuto')]], '') +
      rowChips('boardStyle', L('شكل الرقعة', 'Board'), [['classic', t('th.classic')], ['wood', t('th.wood')], ['glass', t('th.glass')], ['stone', t('th.stone')]], '') +
      rowChips('quality', L('الجودة', 'Quality'), [['high', L('عالية', 'High')], ['med', L('متوسطة', 'Medium')], ['low', L('منخفضة', 'Low')]], '') +
      rowChips('boardLight', L('إضاءة الرقعة', 'Board light'), [['calm', L('هادي', 'Calm')], ['normal', L('عادي', 'Normal')], ['bright', L('ساطع', 'Bright')], ['golden', L('وقت الغروب', 'Golden hour')]], '') +
      '  <div class="set-row sp-row" data-key="playerName"><div class="set-lab">' + esc(L('اسمك', 'Your name')) + '</div>' +
      '  <input class="inp" id="spQuickName" type="text" maxlength="20" value="' + esc(store('playerName', '') || '') + '"></div>' +
      rowChips('lang', L('اللغة', 'Language'), [['ar', 'عربي'], ['en', 'English'], ['fr', 'Français'], ['es', 'Español']], '') +
      '  <div class="set-row sp-row sp-quick-sw" data-key="sound"><div class="set-lab">' + esc(L('الصوت', 'Sound')) + '</div>' +
      '  <label class="switch"><input type="checkbox" id="spQuickSound"' + (store('sound', true) !== false ? ' checked' : '') + '><span></span></label></div>' +
      '  </div>' +
      '  <details class="sp-adv" id="spAdv"><summary>' + esc(L('متقدم — كل الإعدادات', 'Advanced — every setting')) + '</summary>' +
      '  <div class="sp-prof-state" id="spProfState"></div>' +
      '  <div class="sp-search">' +
      '    <span class="sp-search-ic" aria-hidden="true">🔍</span>' +
      '    <input type="search" id="spSearch" autocomplete="off" placeholder="' +
      esc(L('دوّر على إعداد… (مثال: الصوت، العمق، الوقت)', 'Search a setting… (sound, depth, clock)')) + '" aria-label="' +
      esc(L('بحث في الإعدادات', 'Search settings')) + '">' +
      '    <button type="button" class="sp-search-x" id="spSearchX" aria-label="' + esc(L('مسح البحث', 'Clear search')) + '">×</button>' +
      '  </div>' +
      '  <div class="sp-tools">' +
      '    <button type="button" class="btn ghost" id="spOpenAll">' + esc(L('افتح الكل', 'Open all')) + '</button>' +
      '    <button type="button" class="btn ghost" id="spCloseAll">' + esc(L('اقفل الكل', 'Close all')) + '</button>' +
      '    <span class="sp-found" id="spFound"></span>' +
      '  </div>' +
      SECS.map(function (s) {
        var body = '';
        try { body = (SEC_BODY[s.id] || function () { return ''; })(); } catch (e) { body = ''; }
        return '<section class="sp-sec" data-sec="' + s.id + '">' +
          '<button type="button" class="sp-sec-head" data-toggle="' + s.id + '" aria-expanded="true">' +
          '<span class="sp-ic" aria-hidden="true">' + svg(s.ic, 18) + '</span>' +
          '<span class="sp-t">' + esc(isAr() ? s.ar : s.en) + '</span>' +
          '<span class="sp-n" data-n="' + s.id + '"></span>' +
          '<span class="sp-chev" aria-hidden="true">⌄</span></button>' +
          '<div class="sp-body" data-body="' + s.id + '">' +
          ((SEC_KEYS[s.id] && SEC_KEYS[s.id].length)
            ? '<div class="sp-sec-bar"><button type="button" class="btn ghost sp-mini" data-reset="' + s.id + '">' +
              esc(L('رجّع افتراضي القسم', 'Reset this section')) + '</button></div>'
            : '') +
          body + '</div>' +
          '</section>';
      }).join('') +
      '<div class="set-group danger sp-danger">' +
      '  <div class="set-row"><div class="set-lab">' + esc(L('رجّع كل الإعدادات الافتراضية', 'Reset every setting')) +
      '<span class="set-hint">' + esc(L('بيرجّع الإعدادات بس — تقدمك ومبارياتك وأوسمتك بيفضلوا زي ما هما.',
        'Settings only — your progress, games and badges stay as they are.')) + '</span></div>' +
      '  <button type="button" class="btn danger" id="spResetAll" style="margin-inline-start:auto">' +
      esc(L('رجّع الافتراضي', 'Reset all')) + '</button></div>' +
      '  <div class="set-row"><div class="set-lab">' + esc(L('امسح كل حاجة', 'Wipe everything')) +
      '<span class="set-hint">' + esc(L('ده بيمسح التقدم والمباريات والأوسمة كمان — مش بس الإعدادات.',
        'This clears progress, games and badges too — not just settings.')) + '</span></div>' +
      '  <button type="button" class="btn danger" id="spWipe" style="margin-inline-start:auto">' +
      esc(L('امسح الكل', 'Wipe all')) + '</button></div>' +
      '</div>' +
      '</details>' +
      '</div>';
    return out;
  }

  /* ---------------------------------------------------------------- *
   *  state                                                           *
   * ---------------------------------------------------------------- */
  var myPage = null;
  var ui = { open: {} };
  var adoptQueued = false;

  function loadUI() {
    try {
      var raw = localStorage.getItem(UI_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o && typeof o === 'object' && o.open && typeof o.open === 'object') ui.open = o.open;
    } catch (e) {}
  }
  function saveUI() {
    try { localStorage.setItem(UI_KEY, JSON.stringify({ open: ui.open })); } catch (e) {}
  }

  function toast(msg) { try { if (window.App && App.toast) App.toast(msg); } catch (e) {} }
  function click() { try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {} }

  /* ---------------------------------------------------------------- *
   *  values                                                          *
   * ---------------------------------------------------------------- */
  function displayValue(k) {
    if (k === 'themeMode') {
      var m = store('themeMode', 'dark');
      if (m === 'auto') return 'auto';
      try { return window.App && App.resolveTheme ? App.resolveTheme() : (store('theme', 'dark')); } catch (e) { return store('theme', 'dark'); }
    }
    if (k === 'dialect') {
      var l = store('lang', 'ar');
      if (l === 'fl' || l === 'sd') return l;
      return l === 'ar' ? 'ar' : 'eg';
    }
    return store(k, DEF[k]);
  }

  function audioCfg() {
    var out = {}, k, raw = store('audio', null);
    for (k in AUDIO_DEF) out[k] = AUDIO_DEF[k];
    if (raw && typeof raw === 'object') {
      for (k in raw) if (Object.prototype.hasOwnProperty.call(raw, k) && raw[k] != null) out[k] = raw[k];
    }
    return out;
  }

  /* the six keys the rest of the site still reads: they mirror the sound
     engine, so there is only ever one set of switches for the same thing */
  function syncMirror() {
    var c = audioCfg(), pairs = [
      ['sound', c.sfx !== false && c.master !== false],
      ['volume', Math.round((c.sfxVol == null ? 0.6 : c.sfxVol) * 100) / 100],
      ['music', c.music === true],
      ['musicVolume', Math.round((c.musicVol == null ? 0.4 : c.musicVol) * 100) / 100],
      ['muted', c.mode === 'muted' || c.master === false]
    ];
    pairs.forEach(function (p) {
      if (!same(store(p[0], null), p[1])) put(p[0], p[1]);
    });
    var box = myPage && $('#spMirror', myPage);
    if (!box) return;
    box.innerHTML = pairs.map(function (p) {
      return '<span class="sp-mirror-k"><b>' + esc(p[0]) + '</b> ' +
        esc(typeof p[1] === 'boolean' ? (p[1] ? 'on' : 'off') : p[1]) + '</span>';
    }).join('') + '<span class="sp-mirror-k"><b>musicTrack</b> ' + esc(store('musicTrack', 'calm')) + '</span>' +
      '<span class="sp-mirror-k"><b>sfxMix</b> ' + (store('sfxMix', null) ? esc(L('مخصص', 'custom')) : esc(L('افتراضي', 'default'))) + '</span>';
  }

  /* ---------------------------------------------------------------- *
   *  painting                                                        *
   * ---------------------------------------------------------------- */
  function paint() {
    if (!myPage) return;
    $$('[data-sp="switch"]', myPage).forEach(function (inp) {
      var k = inp.dataset.key;
      var v = store(k, DEF[k]);
      inp.checked = v !== false && v != null && v !== 'off';
    });
    $$('.sp-chips', myPage).forEach(function (row) {
      var cur = String(displayValue(row.dataset.key));
      $$('.chip', row).forEach(function (b) {
        b.classList.toggle('on', String(b.dataset.val) === cur);
        b.setAttribute('aria-pressed', String(b.dataset.val) === cur ? 'true' : 'false');
      });
    });
    paintThemes();
    paintLogos();
    paintLang();
    paintInfo();
    paintProfiles();
    paintCounts();
    syncMirror();
    paintAudit();
  }

  function paintThemes() {
    var KEY = { site: 'theme', board: 'boardStyle', pieces: 'pieceStyle' };
    var ATTR = { site: 'data-theme', board: 'data-board', pieces: 'data-pieces' };
    Object.keys(KEY).forEach(function (kind) {
      var cur = store(KEY[kind], kind === 'site' ? 'dark' : 'classic');
      var row = $('#' + kind + 'Row', myPage);
      if (row) $$('.th-opt', row).forEach(function (b) { b.classList.toggle('on', b.dataset.k === cur); });
      var pv = $('#' + kind + 'Preview', myPage);
      if (pv) pv.setAttribute(ATTR[kind], cur);
      var wrap = $('.set-row[data-kind="' + kind + '"]', myPage);
      if (wrap) wrap.dataset.key = KEY[kind];
    });
  }

  function paintLogos() {
    var cur = 'default';
    try { cur = window.App && App.logoId ? App.logoId() : store('logo', 'default'); } catch (e) {}
    $$('#logoRow .logo-opt', myPage).forEach(function (b) {
      var on = b.dataset.logo === cur;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function paintLang() {
    var cur = displayValue('dialect');
    var lang = store('lang', 'ar');
    var grid = $('#segLang', myPage);
    if (grid) {
      $$('button', grid).forEach(function (b) {
        var on = b.dataset.lang === (cur === 'fl' || cur === 'sd' ? cur : lang);
        b.style.borderColor = on ? 'var(--accent)' : 'var(--line-2)';
        b.style.background = on ? 'color-mix(in srgb, var(--accent) 16%, var(--panel-2))' : 'var(--panel-2)';
      });
    }
  }

  function sumOf(k) {
    var v = store(k, DEF[k]);
    function n(x) { return Array.isArray(x) ? x.length : (x && typeof x === 'object' ? Object.keys(x).length : 0); }
    switch (k) {
      case 'currentStage': return String(v || 1);
      case 'progress': return n(v) + ' ' + L('مرحلة', 'stages');
      case 'puzzles': return n(v) + ' ' + L('لغز', 'puzzles');
      case 'savedGame': return v ? L('فيه مباراة محفوظة', 'one saved game') : L('مفيش', 'none');
      case 'stats': return L('ف ', 'W ') + ((v && v.wins) || 0) + ' · ' + L('خ ', 'L ') + ((v && v.losses) || 0) + ' · ' + L('ت ', 'D ') + ((v && v.draws) || 0);
      case 'history': return n(v) + ' ' + L('مباراة', 'games');
      case 'daily':
        if (!v || typeof v !== 'object') return L('لسه ما اتعملش', 'not started');
        return L('ستريك ', 'streak ') + (v.streak || 0) + ' · ' + (v.solved ? L('محلول النهاردة', 'solved today') : L('لسه', 'not yet'));
      case 'points': return String(Math.round(Number(v) || 0));
      case 'pointsLog': return n(v) + ' ' + L('حركة', 'entries');
      case 'earnedPoints': case 'starsSpent': return String(Math.round(Number(v) || 0));
      case 'badges': return n(v) + ' ' + L('وسام', 'badges');
      case 'streakBest': return String(Number(v) || 0);
      case 'unlocks': return n(v) + ' ' + L('شكل', 'looks');
      case 'unlocksMigrated': return v ? L('اتعمل', 'done') : L('لسه', 'not yet');
      case 'playDays': return n(v) + ' ' + L('يوم', 'days');
      case 'timeRatings': return v && v.cats ? n(v.cats) + ' ' + L('فئة', 'categories') : '0';
      case 'tournaments': return n(v) + ' ' + L('بطولة', 'cups');
      case 'tournament': return v && v.active ? L('نشطة', 'active') : L('مفيش', 'none');
      case 'koTournament': return v ? L('محفوظة', 'saved') : L('مفيش', 'none');
      case 'rushBest':
        if (!v || typeof v !== 'object') return '—';
        return Object.keys(v).map(function (t2) { return t2 + L('د: ', 'm: ') + v[t2]; }).join(' · ') || '—';
      case 'lastBackup': return v ? new Date(Number(v)).toLocaleString() : L('مفيش', 'none');
      case 'seenIntro': return v ? L('اتشافت', 'seen') : L('لأ', 'no');
      case 'themeMatchCount': return String(Number(v) || 0);
      default: return String(v == null ? '—' : v);
    }
  }

  function paintInfo() {
    function set(id, html) { var el = $('#' + id, myPage); if (el) el.textContent = html; }
    set('spDaily', sumOf('daily'));
    set('spPuzzles', sumOf('puzzles'));
    set('spRush', sumOf('rushBest'));
    set('spStages', sumOf('progress') + ' · ' + L('المرحلة ', 'stage ') + sumOf('currentStage'));
    set('spLabFen', store('labFen', null) ? L('فيه وضع محفوظ', 'a position is saved') : L('فاضي', 'empty'));
    var st = store('stats', null) || {};
    set('spStats', sumOf('stats') + ' · ' + L('نقاط ', 'points ') + sumOf('points') + ' · ' + sumOf('history'));
    var prof = store('settingsProfile', '');
    set('spProfileNow', PROFILES[prof] ? (isAr() ? PROFILES[prof].ar : PROFILES[prof].en) : L('مفيش', 'none'));
    $$('[data-sum]', myPage).forEach(function (el) { el.textContent = sumOf(el.dataset.sum); });
  }

  function feedbackState() {
    try {
      var raw = localStorage.getItem('shab7maser_feedback_v1');
      if (!raw) return { on: true, voice: 'female' };
      var o = JSON.parse(raw) || {};
      return { on: o.on !== false, voice: o.voice || 'female' };
    } catch (e) { return { on: true, voice: 'female' }; }
  }

  function deviation() {
    var id = store('settingsProfile', '');
    var p = PROFILES[id];
    if (!p) return { id: '', changed: [], total: 0 };
    var changed = [];
    PROFILE_KEYS.forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(p.patch, k)) return;
      var want = p.patch[k], have = store(k, DEF[k]);
      if (k === 'audio') {
        var c = audioCfg(), ok = true, kk;
        for (kk in want) if (String(c[kk]) !== String(want[kk])) ok = false;
        if (!ok) changed.push(k);
      } else if (!same(want, have)) changed.push(k);
    });
    if (p.patch.feedback) {
      var f = feedbackState();
      if (f.on !== p.patch.feedback.on || f.voice !== p.patch.feedback.voice) changed.push('feedback');
    }
    return { id: id, changed: changed, total: PROFILE_KEYS.length };
  }

  function paintProfiles() {
    var cur = store('settingsProfile', '');
    $$('[data-prof]', myPage).forEach(function (b) { b.classList.toggle('on', b.dataset.prof === cur); });
    var dev = deviation(), box = $('#spProfState', myPage);
    $$('.sp-row', myPage).forEach(function (r) {
      var k = r.dataset.key;
      r.classList.toggle('sp-out', !!k && dev.changed.indexOf(k) > -1);
    });
    if (!box) return;
    if (!cur) {
      box.innerHTML = '<span class="sp-state-ic">' + svg('pick', 16) + '</span>' +
        esc(L('اختار بروفايل فوق، وبعدها عدّل أي حاجة بإيدك.', 'Pick a profile above, then change anything by hand.'));
      return;
    }
    if (!dev.changed.length) {
      box.innerHTML = '<span class="sp-state-ic">' + svg('check', 16) + '</span>' +
        esc(L('البروفايل مطبّق بالكامل. أي مفتاح تعدّله هيتعلّم إنه خرج عن البروفايل.',
          'The profile is fully applied. Any key you change gets marked as outside it.'));
      return;
    }
    box.innerHTML = '<span class="sp-state-ic">' + svg('edit', 16) + '</span>' +
      '<span>' + esc(L('خرجت عن البروفايل في ', 'Outside the profile in ') + dev.changed.length +
        L(' إعداد.', ' settings.')) + '</span>' +
      '<button type="button" class="btn ghost sp-mini" data-prof="' + esc(cur) + '">' +
      esc(L('رجّع للبروفايل', 'Back to the profile')) + '</button>';
  }

  function paintCounts() {
    var total = 0;
    SECS.forEach(function (s) {
      var sec = $('[data-sec="' + s.id + '"]', myPage);
      if (!sec) return;
      var n = $$('.sp-row, .set-row', $('[data-body="' + s.id + '"]', myPage) || sec).filter(function (r) { return !r.hidden; }).length;
      total += n;
      var badge = $('[data-n="' + s.id + '"]', myPage);
      if (badge) badge.textContent = n ? String(n) : '';
    });
    var c = $('#spCount', myPage);
    if (c) c.textContent = total ? (total + L(' إعداد', ' settings')) : '';
  }

  function knownKeys() {
    var s = {}, k;
    for (k in DEF) s[k] = true;
    s.settingsProfile = true; s.fontSize = true; s.pieceZoom = true;
    return s;
  }

  function paintAudit() {
    var box = $('#spAudit', myPage);
    if (!box) return;
    var known = knownKeys(), all = [];
    try { all = Object.keys(Store.all()); } catch (e) { all = []; }
    var missing = all.filter(function (k) { return !known[k]; });
    box.textContent = missing.length
      ? (L('مفاتيح مش ظاهرة: ', 'Not shown: ') + missing.join(' · '))
      : (L('كل ', 'All ') + all.length + L(' مفتاح في المتجر ظاهر في الصفحة دي.', ' store keys are on this page.'));
    box.classList.toggle('sp-bad', missing.length > 0);
  }

  /* ---------------------------------------------------------------- *
   *  writing a value                                                 *
   * ---------------------------------------------------------------- */
  function applyKey(k, v) {
    var App = window.App || {}, S = window.Sound;
    try {
      switch (k) {
        case 'theme': case 'boardStyle': case 'pieceStyle':
          if (k === 'theme') put('themeMode', 'manual');
          if (App.applyTheme) App.applyTheme();
          break;
        case 'themeMode': if (App.applyTheme) App.applyTheme(); break;
        case 'themeRandom': if (App.startThemeRotation) App.startThemeRotation(); break;
        case 'logo': if (App.setLogo) App.setLogo(v); break;
        case 'pageBg': document.documentElement.setAttribute('data-pagebg', v || 'default'); break;
        case 'motion': document.documentElement.setAttribute('data-motion', v === 'off' ? 'off' : 'on'); break;
        case 'quality': if (window.Quality) Quality.set(v); break;
        case 'boardLight': if (window.Quality) Quality.light(v); break;
        case 'fontSize': document.documentElement.setAttribute('data-fontsize', v || 'md'); break;
        case 'pieceZoom': document.documentElement.setAttribute('data-piecezoom', v || 'md'); break;
        case 'haptics': if (S && S.setHaptics) S.setHaptics(!!v); break;
        case 'coords':
          var g = App.currentGame && App.currentGame();
          if (g && g.board && g.board.drawCoords) g.board.drawCoords();
          break;
        case 'premove': if (window.Premove && window.Premove.set) window.Premove.set(!!v); break;
        case 'notif': if (window.MyTurn && window.MyTurn.set) window.MyTurn.set(!!v); break;
        case 'audio': if (S && S.refresh) S.refresh(); break;
        case 'lang': case 'dialect':
          if (App.applyLang) App.applyLang();
          /* تغيير اللغة بيعيد بناء صفحة الإعدادات كلها (~١١ ثانية). لو اللاعب
             بيدوس لغات ورا بعض، بنطبّق اللغة فورًا وبنعيد الرسم مرة واحدة بعد
             ما يخلص — مش بنلغي أي دوسة، بس بنلمّ الرسم. */
          if (App.render) {
            clearTimeout(window.__langR);
            window.__langR = setTimeout(function () { try { App.render(); } catch (e) {} }, 300);
          }
          break;
      }
    } catch (e) {}
  }

  function setKey(k, v) {
    if (k === 'dialect') k = 'lang';
    put(k, v);
    applyKey(k, v);
    paint();
  }

  /* ---------------------------------------------------------------- *
   *  profiles                                                        *
   * ---------------------------------------------------------------- */
  function applyProfile(id) {
    var p = PROFILES[id];
    if (!p) return;
    var patch = p.patch, k;
    for (k in patch) {
      if (!Object.prototype.hasOwnProperty.call(patch, k) || k === 'feedback') continue;
      if (k === 'audio') {
        var merged = audioCfg(), kk;
        for (kk in patch.audio) merged[kk] = patch.audio[kk];
        put('audio', merged);
      } else {
        put(k, patch[k]);
      }
    }
    if (patch.feedback) {
      try {
        if (window.MoveFeedback) {
          MoveFeedback.set(patch.feedback.on !== false);
          if (patch.feedback.voice) MoveFeedback.setVoice(patch.feedback.voice);
        }
      } catch (e) {}
    }
    put('settingsProfile', id);
    ['theme', 'motion', 'fontSize', 'pieceZoom', 'pageBg', 'haptics', 'premove', 'notif', 'themeRandom', 'quality', 'boardLight']
      .forEach(function (key) { applyKey(key, store(key, DEF[key])); });
    try { if (window.Sound && Sound.refresh) Sound.refresh(); } catch (e) {}
    try { if (window.App && App.render) App.render(); } catch (e) {}
    toast(L('اتطبّق بروفايل ', 'Profile applied: ') + (isAr() ? p.ar : p.en) + ' — ' +
      L('كل مفتاح لسه بتعديلك.', 'every key is still yours to change.'));
  }

  /* ---------------------------------------------------------------- *
   *  resets                                                          *
   * ---------------------------------------------------------------- */
  function ask(title, body, okLabel, fn) {
    try {
      if (window.App && App.modal) {
        App.modal({
          title: title,
          html: '<p style="margin:0 0 10px">' + esc(body) + '</p>',
          actions: [
            { label: t('common.cancel'), kind: 'ghost' },
            { label: okLabel, kind: 'danger', onClick: fn }
          ]
        });
        return;
      }
    } catch (e) {}
    if (window.confirm(body)) fn();
  }

  function doReset(keys) {
    keys.forEach(function (k) {
      if (k === 'lang' || k === 'dialect' || k === 'playerName' || k === 'settingsProfile') return;
      if (k === 'audio') { put('audio', clone(AUDIO_DEF)); return; }
      if (Object.prototype.hasOwnProperty.call(DEF, k)) put(k, clone(DEF[k]));
    });
    ['theme', 'themeMode', 'themeRandom', 'motion', 'fontSize', 'pieceZoom', 'pageBg', 'haptics', 'premove', 'notif', 'quality', 'boardLight']
      .forEach(function (k) { applyKey(k, store(k, DEF[k])); });
    try { if (window.Sound && Sound.refresh) Sound.refresh(); } catch (e) {}
    try { if (window.App && App.render) App.render(); } catch (e) {}
    toast(L('رجع الافتراضي', 'Back to the defaults'));
  }

  function resetSection(id) {
    var keys = SEC_KEYS[id] || [];
    var sec = null;
    SECS.forEach(function (s) { if (s.id === id) sec = s; });
    if (!keys.length) { toast(L('مفيش إعدادات في القسم ده', 'Nothing to reset here')); return; }
    ask(L('رجّع افتراضي ', 'Reset ') + (isAr() ? sec.ar : sec.en),
      L('كل إعداد في القسم ده هيرجع لقيمته الأصلية. تقدر ترجع في أي وقت.',
        'Every setting in this section goes back to its original value. You can come back any time.'),
      L('رجّع', 'Reset'), function () { doReset(keys); });
  }

  function resetAllSettings() {
    ask(L('رجّع كل الإعدادات', 'Reset every setting'),
      L('كل الإعدادات هترجع زي أول مرة: الشكل، الصوت، الوقت، التحليل… لكن تقدمك ومبارياتك وأوسمتك مش هيتلمسوا.',
        'Every setting goes back to how it was the first time: look, sound, clocks, analysis… your progress, games and badges are not touched.'),
      L('رجّع الكل', 'Reset all'), function () {
        var keys = [];
        Object.keys(SEC_KEYS).forEach(function (s) { keys = keys.concat(SEC_KEYS[s]); });
        keys = keys.concat(PROFILE_KEYS).filter(function (k, i, a) { return a.indexOf(k) === i; });
        put('settingsProfile', 'middle');
        doReset(keys);
      });
  }

  function wipeAll() {
    ask(L('امسح كل حاجة', 'Wipe everything'),
      L('ده بيمسح التقدم والمباريات والأوسمة والإعدادات كلها — زي أول مرة بالظبط. مش ممكن ترجع بعدها غير بنسخة احتياطية.',
        'This clears progress, games, badges and every setting — exactly like the first time. Only a backup can bring it back.'),
      L('امسح', 'Wipe'), function () {
        try { Store.reset(); } catch (e) {}
        try { if (window.App) { App.applyLang(); App.applyTheme(); } } catch (e) {}
        setTimeout(function () { location.reload(); }, 250);
      });
  }

  function clearDataKey(k) {
    if (!Object.prototype.hasOwnProperty.call(DEF, k)) return;
    ask(L('امسح: ', 'Clear: ') + k,
      L('القيمة دي هترجع فاضية/صفر. مش ممكن ترجع بعدها غير بنسخة احتياطية.',
        'This value goes back to empty/zero. Only a backup can bring it back.'),
      L('امسح', 'Clear'), function () {
        put(k, clone(DEF[k]));
        try { if (window.App && App.render) App.render(); } catch (e) {}
        toast(L('اتمسح', 'Cleared'));
      });
  }

  /* ---------------------------------------------------------------- *
   *  open / close + search                                           *
   * ---------------------------------------------------------------- */
  function setOpen(id, open) {
    var sec = myPage && $('[data-sec="' + id + '"]', myPage);
    if (!sec) return;
    sec.classList.toggle('closed', !open);
    var head = $('.sp-sec-head', sec);
    if (head) head.setAttribute('aria-expanded', open ? 'true' : 'false');
    ui.open[id] = open;
    saveUI();
  }

  function applyOpenState() {
    SECS.forEach(function (s) {
      var open = ui.open[s.id] === undefined ? true : !!ui.open[s.id];
      setOpen(s.id, open);
    });
  }

  function norm(s) {
    return String(s == null ? '' : s).toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ').trim();
  }

  function filter() {
    /* كل حاجة بعد «متقدم» بتتنقل جواه، فاللي ظاهر أول ما تفتح = الأساسي بس */
    var adv = $('#spAdv', myPage);
    if (adv && !adv.__filled) {
      var n = adv.nextElementSibling;
      while (n) { var nx = n.nextElementSibling; adv.appendChild(n); n = nx; }
      adv.__filled = 1;
    }
    var nm = $('#spQuickName', myPage);
    if (nm) nm.addEventListener('change', function () { setKey('playerName', nm.value.trim().slice(0, 20)); });
    var qs = $('#spQuickSound', myPage);
    if (qs) qs.addEventListener('change', function () { setKey('sound', !!qs.checked); try { if (window.Sound && Sound.refresh) Sound.refresh(); } catch (e) {} });
    var inp = $('#spSearch', myPage);
    if (!inp) return;
    var q = norm(inp.value);
    var alt = q.indexOf('ال') === 0 ? q.slice(2) : '';
    var found = 0;
    SECS.forEach(function (s) {
      var sec = $('[data-sec="' + s.id + '"]', myPage);
      var body = $('[data-body="' + s.id + '"]', myPage);
      if (!sec || !body) return;
      var title = norm(isAr() ? s.ar : s.en);
      var titleHit = !!q && (title.indexOf(q) > -1 || (alt && title.indexOf(alt) > -1));
      var n = 0;
      $$('.sp-row, .set-row', body).forEach(function (r) {
        var txt = norm(r.textContent);
        var hit = !q || titleHit || txt.indexOf(q) > -1 || (alt && txt.indexOf(alt) > -1);
        r.hidden = !hit;
        if (hit) n++;
      });
      sec.hidden = !!q && n === 0;
      if (q && n) setOpen(s.id, true);
      found += q ? n : 0;
    });
    var f = $('#spFound', myPage);
    if (f) f.textContent = q ? (found + L(' نتيجة', ' found')) : '';
    var x = $('#spSearchX', myPage);
    if (x) x.classList.toggle('on', !!q);
    paintCounts();
  }

  /* ---------------------------------------------------------------- *
   *  events (delegated: the rows are moved around, so one listener)   *
   * ---------------------------------------------------------------- */
  function wire() {
    if (!myPage || myPage.__wired) return;
    myPage.__wired = true;
    myPage.addEventListener('click', onClick);
    myPage.addEventListener('change', onChange);
    myPage.addEventListener('input', onInput);
  }

  function onClick(ev) {
    var el = ev.target;
    if (!el || !el.closest) return;

    var tog = el.closest('[data-toggle]');
    if (tog) {
      click();
      var id = tog.dataset.toggle;
      var sec = tog.closest('.sp-sec');
      setOpen(id, sec ? sec.classList.contains('closed') : true);
      return;
    }
    if (el.closest('#spOpenAll')) { click(); SECS.forEach(function (s) { setOpen(s.id, true); }); return; }
    if (el.closest('#spCloseAll')) { click(); SECS.forEach(function (s) { setOpen(s.id, false); }); return; }
    if (el.closest('#spSearchX')) {
      var inp = $('#spSearch', myPage);
      if (inp) { inp.value = ''; filter(); inp.focus(); }
      return;
    }
    if (el.closest('#spResetAll')) { click(); resetAllSettings(); return; }
    if (el.closest('#spWipe')) { click(); wipeAll(); return; }

    var rst = el.closest('[data-reset]');
    if (rst) { click(); resetSection(rst.dataset.reset); return; }

    var prof = el.closest('[data-prof]');
    if (prof) { click(); applyProfile(prof.dataset.prof); return; }

    var go = el.closest('[data-go]');
    if (go) {
      click();
      try { App.go(go.dataset.go); } catch (e) { location.hash = go.dataset.go; }
      return;
    }
    var act = el.closest('[data-act]');
    if (act) {
      click();
      if (act.dataset.act === 'syncAudio') { syncMirror(); paint(); toast(L('اتزامنت', 'Synced')); }
      return;
    }
    var clr = el.closest('[data-clear]');
    if (clr) { click(); clearDataKey(clr.dataset.clear); return; }

    var chip = el.closest('.sp-chips .chip');
    if (chip && chip.dataset.val != null) {
      click();
      var row = chip.closest('.sp-chips');
      var v = chip.dataset.val;
      if (NUM[row.dataset.key]) v = +v;
      if (v === 'true') v = true;
      setKey(row.dataset.key, v);
      return;
    }

    var th = el.closest('.th-opt[data-k]');
    if (th) {
      click();
      var kindRow = th.closest('.set-row[data-kind]');
      if (!kindRow) return;
      var kind = kindRow.dataset.kind;
      var map = { site: 'theme', board: 'boardStyle', pieces: 'pieceStyle' };
      var key = map[kind];
      if (!key) return;
      put(key, th.dataset.k);
      if (kind === 'site') put('themeMode', 'manual');
      applyKey(key, th.dataset.k);
      paint();
      return;
    }

    var logo = el.closest('.logo-opt[data-logo]');
    if (logo) { click(); put('logo', logo.dataset.logo); applyKey('logo', logo.dataset.logo); paint(); return; }

    var langBtn = el.closest('#segLang button[data-lang]');
    if (langBtn) { setKey('lang', langBtn.dataset.lang); return; }
  }

  function onChange(ev) {
    var el = ev.target;
    if (!el || !el.closest) return;
    if (el.matches('[data-sp="switch"]')) {
      click();
      setKey(el.dataset.key, !!el.checked);
      return;
    }
    if (el.id === 'inpName') {
      var v = String(el.value || '').trim();
      put('playerName', v);
      el.value = v;
      paint();
      toast(t('common.saved'));
    }
  }

  function onInput(ev) {
    var el = ev.target;
    if (!el || !el.closest) return;
    if (el.id === 'spSearch') { filter(); return; }
    if (el.id === 'inpName') { put('playerName', String(el.value || '')); }
  }

  /* ---------------------------------------------------------------- *
   *  taking the injected blocks and putting them in their section     *
   * ---------------------------------------------------------------- */
  function bodyOf(secId) { return myPage ? $('[data-body="' + secId + '"]', myPage) : null; }

  function place(node, secId, slotName) {
    var body = bodyOf(secId);
    if (!node || !body) return;
    var slot = slotName ? $('[data-slot="' + slotName + '"]', body) : null;
    if (slot) { slot.parentNode.replaceChild(node, slot); return; }
    if (node.parentNode !== body) body.appendChild(node);
  }

  function moveRow(row, secId) {
    var body = bodyOf(secId);
    if (!body || !row) return;
    if (row.parentNode !== body) body.appendChild(row);
  }

  var adopting = false;
  function adopt() {
    if (!myPage || !myPage.isConnected) return;
    if (adopting) return;
    adopting = true;
    if (pageObs) { try { pageObs.disconnect(); } catch (e) {} }
    try { adoptBody(); } finally {
      if (pageObs && myPage && myPage.isConnected) {
        try { pageObs.takeRecords(); } catch (e) {}
        try { pageObs.observe(myPage, { childList: true, subtree: true }); } catch (e) {}
      }
      adopting = false;
    }
  }

  function adoptBody() {
    /* the page js/app.js builds is no longer needed: its blocks live here now */
    $$('#view .page.settings').forEach(function (p) {
      if (p !== myPage && !myPage.contains(p)) p.remove();
    });
    place($('#audioGroup'), 'sound', 'audio');
    place($('#a11yGroup'), 'notify', 'a11y');
    place($('#fbSetGroup'), 'memes', 'feedback');
    place($('#pwaGroup'), 'data', 'pwa');
    place($('#tutGroup'), 'data', 'tutorial');
    place($('#bk2Panel'), 'data', 'backup');

    var ex = $('.ex-set', myPage);
    if (ex) {
      $$('.set-row', ex).forEach(function (r) {
        if (r.querySelector('#chkMotion')) moveRow(r, 'appearance');
        else moveRow(r, 'data');
      });
      if (!ex.querySelector('.set-row')) ex.remove();
    }
    $$('.sp-slot', myPage).forEach(function (s) {
      if (!s.firstElementChild && !s.querySelector('.set-group')) s.remove();
    });
    [['#pzBgRow', 'pageBg'], ['#cpRow', 'boardStyle'], ['#ptpRow', 'boardStyle']].forEach(function (pair) {
      var n = $(pair[0], myPage);
      if (n && !n.dataset.key) n.dataset.key = pair[1];
    });
    paintThemes();
    paintLogos();
    paintLang();
    paintCounts();
  }

  /* ---------------------------------------------------------------- *
   *  render                                                          *
   * ---------------------------------------------------------------- */
  var pageObs = null;
  function watch() {
    if (!window.MutationObserver || !myPage) return;
    /* واحد بس: كل render كان بيعمل مراقب جديد والقديم بيفضل شغال،
       فكل لمسة كانت بتولّد سلسلة adopt لا نهائية (الصفحة كانت بتعيد رسم نفسها) */
    if (pageObs) { try { pageObs.disconnect(); } catch (e) {} pageObs = null; }
    pageObs = new MutationObserver(function () {
      if (adoptQueued || adopting) return;
      adoptQueued = true;
      var run = function () { adoptQueued = false; if (adopting) return; try { adopt(); } catch (e) {} };
      if (window.requestAnimationFrame) requestAnimationFrame(run); else setTimeout(run, 32);
    });
    pageObs.observe(myPage, { childList: true, subtree: true });
  }

  /* كل حاجة غير الأساسي بتتنقل جوه «متقدم» — تنظيم وطي، مفيش وظيفة بتتشال */
  function tidyAdvanced() {
    var adv = myPage && $('#spAdv', myPage);
    if (!adv) return;
    var kids = Array.prototype.slice.call(myPage.children);
    for (var i = 0; i < kids.length; i++) {
      var el = kids[i];
      if (el === adv) continue;
      var cl = (el.className || '').toString();
      if (cl.indexOf('sp-head') >= 0 || cl.indexOf('sp-quick') >= 0) continue;
      adv.appendChild(el);
    }
    /* أي صف اتحقن جوه كروت الأساسي (زي تكبير الرقعة على التابلت) بيرجع للمتقدم */
    var q = $('#spQuick', myPage);
    var keep = { themeMode: 1, boardStyle: 1, quality: 1, boardLight: 1, playerName: 1, lang: 1, sound: 1 };
    if (q) {
      Array.prototype.slice.call(q.children).forEach(function (el) {
        var k = el.getAttribute && el.getAttribute('data-key');
        if (!k || !keep[k]) adv.appendChild(el);
      });
    }
  }

  function render() {
    var view = document.getElementById('view');
    if (!view) return;
    myPage = h(pageHtml());
    view.appendChild(myPage);
    wire();
    applyOpenState();
    paint();
    watch();
    tidyAdvanced();
    setTimeout(tidyAdvanced, 400);
    setTimeout(tidyAdvanced, 1200);
  }

  /* ---------------------------------------------------------------- *
   *  boot                                                            *
   * ---------------------------------------------------------------- */
  function bootAttrs() {
    try {
      document.documentElement.setAttribute('data-fontsize', store('fontSize', 'md'));
      document.documentElement.setAttribute('data-piecezoom', store('pieceZoom', 'md'));
      if (store('pageBg', 'default')) document.documentElement.setAttribute('data-pagebg', store('pageBg', 'default'));
      document.documentElement.setAttribute('data-motion', store('motion', 'on') === 'off' ? 'off' : 'on');
    } catch (e) {}
  }

  fixThemeNames();
  loadUI();
  bootAttrs();

  if (window.App && typeof App.renderSettings === 'function') {
    var legacy = App.renderSettings;
    App.renderSettings = function () {
      var ok = false;
      /* الأول الصفحة القديمة (هي اللي بتحقن بلوكات الصوت/الوصولية/النسخ)،
         وبعدين صفحتنا، وبعدين adopt فورًا — عشان المستخدم مايشوفش الصفحة
         القديمة تلمع قبل الجديدة */
      try { legacy.apply(App, arguments); } catch (e) {}
      try { render(); ok = true; } catch (e) {
        if (window.console) console.error('[settingspro]', e);
        if (myPage && myPage.parentNode) myPage.parentNode.removeChild(myPage);
        myPage = null;
      }
      if (!ok) return;
      try { adopt(); } catch (e) {}
      [0, 60, 220, 700, 1500].forEach(function (ms) {
        setTimeout(function () { try { adopt(); } catch (e) {} }, ms);
      });
    };
  }

  window.SettingsPro = {
    render: function () { try { App.render(); } catch (e) {} },
    profiles: function () { return Object.keys(PROFILES); },
    applyProfile: applyProfile,
    deviation: deviation,
    audit: function () {
      var known = knownKeys(), all = [];
      try { all = Object.keys(Store.all()); } catch (e) {}
      return { total: all.length, missing: all.filter(function (k) { return !known[k]; }) };
    },
    openAll: function () { SECS.forEach(function (s) { setOpen(s.id, true); }); },
    closeAll: function () { SECS.forEach(function (s) { setOpen(s.id, false); }); },
    search: function (q) { var i = myPage && $('#spSearch', myPage); if (i) { i.value = q; filter(); } }
  };
})();
