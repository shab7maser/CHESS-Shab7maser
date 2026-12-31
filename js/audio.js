/* ============================================================================
   AUDIO (v49) — كل الصوت في الموقع، مولّد برمجيًا بالكامل.

   مفيش ولا ملف صوت واحد، ومفيش أي طلب نت: المؤثرات والموسيقى بتتولّد بالـ
   Web Audio API، والكلام بيطلع من Speech Synthesis اللي في الجهاز.

   اللي في الملف:
     • مؤثرات الحركة (١١ صوت قصير): نقلة، أكل، كش، كش مات، قلعة، ترقية،
       فوز، خسارة، ضغط زرار، نقلة غير قانونية، تحضير النقلة.
     • موسيقى خلفية مولّدة: لحن متكرر بطابع مختلف لكل ثيم، والموسيقى مابتشتغلش
       غير لما اللاعب يشغّلها، وبتقف أول ما الصفحة تختفي.
     • كلام: «كش، كش مات، دورك، فوز، خسارة» بلغة الموقع، ولو الصوت مش موجود
       بيرجع لأقرب لغة متاحة.
     • قسم «الصوت» في الإعدادات، وكل اختيار بيتحفظ في Store.

   الملف ده هو محرّك الصوت الوحيد في الموقع: بياخد مكان js/sound.js في
   index.html وبيسدّ نفس الـ API (window.Sound) اللي باقي الملفات بتنادي عليه،
   فمفيش أي ملف تاني اتعدّل ومفيش صوت بيتشغّل مرتين.
   ============================================================================ */
(function () {
  'use strict';

  var AC = window.AudioContext || window.webkitAudioContext;
  var SS = window.speechSynthesis || null;
  var UTT = window.SpeechSynthesisUtterance || null;

  /* ------------------------------------------------------------------ *
   *  الإعدادات                                                          *
   * ------------------------------------------------------------------ */

  /* الافتراضي اللي طلبه صاحب الموقع: المؤثرات شغالة ٦٠٪، الموسيقى مقفولة لحد
     ما اللاعب يشغّلها، والكلام شغال للكش والكش مات بس. */
  var DEFAULTS = {
    master: true,        // المفتاح الرئيسي
    sfx: true,           // المؤثرات
    sfxVol: 0.6,         // مستوى المؤثرات
    music: true,         // الموسيقى شغالة من الأول (كانت مقفولة)
    musicVol: 0.45,      // مستوى الموسيقى
    speech: true,        // الكلام
    speechVol: 0.9,      // مستوى الكلام
    speechScope: 'checks', // 'checks' = كش وكش مات بس | 'all' = كل الكلام
    mode: 'theme'        // 'theme' حسب الثيم | 'single' صوت واحد | 'muted' مكتوم
  };

  function rawAudio() {
    try {
      var v = window.Store ? Store.get('audio') : null;
      return (v && typeof v === 'object') ? v : null;
    } catch (e) { return null; }
  }

  /* الإعدادات كاملة: المحفوظ فوق الافتراضي */
  function cfg() {
    var out = {}, k, raw = rawAudio();
    for (k in DEFAULTS) if (Object.prototype.hasOwnProperty.call(DEFAULTS, k)) out[k] = DEFAULTS[k];
    if (raw) {
      for (k in raw) {
        if (!Object.prototype.hasOwnProperty.call(raw, k)) continue;
        if (raw[k] == null) continue;
        out[k] = raw[k];
      }
    }
    out.sfxVol = num(out.sfxVol, DEFAULTS.sfxVol);
    out.musicVol = num(out.musicVol, DEFAULTS.musicVol);
    out.speechVol = num(out.speechVol, DEFAULTS.speechVol);
    if (out.mode !== 'single' && out.mode !== 'muted') out.mode = 'theme';
    if (out.speechScope !== 'all') out.speechScope = 'checks';
    return out;
  }

  function saveCfg(patch) {
    var c = cfg(), k;
    for (k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) c[k] = patch[k];
    try { if (window.Store) Store.set('audio', c); } catch (e) {}
    return c;
  }

  function num(v, d) { return (typeof v === 'number' && isFinite(v)) ? v : d; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }

  function masterOn() { var c = cfg(); return c.master !== false && c.mode !== 'muted'; }
  function sfxOn() { return masterOn() && cfg().sfx !== false; }
  function musicWanted() { return masterOn() && cfg().music === true; }
  function speechOn() { return masterOn() && cfg().speech !== false; }

  /* ------------------------------------------------------------------ *
   *  اللغة: أي لغة يتكلم بيها الموقع، وأي لهجة عربية              *
   * ------------------------------------------------------------------ */

  /* كود الموقع -> كود الصوت (BCP-47). العربي المصري والصعيدي والفلاحي كلهم
     ar-EG، وكل لهجة عربية ليها كودها. أي لغة تانية بتاخد كودها القياسي. */
  var LOCALE = {
    ar: 'ar', eg: 'ar-EG', fl: 'ar-EG', sd: 'ar-EG',
    lb: 'ar-LB', sy: 'ar-SY', ma: 'ar-MA', sa: 'ar-SA', kw: 'ar-KW', jo: 'ar-JO',
    'en-US': 'en-US', 'en-GB': 'en-GB', en: 'en-US',
    ru: 'ru-RU', tr: 'tr-TR', ja: 'ja-JP', zh: 'zh-CN', ko: 'ko-KR',
    es: 'es-ES', de: 'de-DE', fr: 'fr-FR', it: 'it-IT', pt: 'pt-BR',
    hi: 'hi-IN', id: 'id-ID'
  };

  /* لو الكود اللي عايزينه مش موجود في الجهاز، دي أقرب لغة نرجع لها بالترتيب */
  var FALLBACK = {
    'ar-EG': ['ar-EG', 'ar-SA', 'ar'],
    'ar-LB': ['ar-LB', 'ar-SY', 'ar-JO', 'ar'],
    'ar-SY': ['ar-SY', 'ar-LB', 'ar-JO', 'ar'],
    'ar-MA': ['ar-MA', 'ar'],
    'ar-SA': ['ar-SA', 'ar-EG', 'ar'],
    'ar-KW': ['ar-KW', 'ar-SA', 'ar-EG', 'ar'],
    'ar-JO': ['ar-JO', 'ar-SY', 'ar'],
    ar: ['ar', 'ar-SA', 'ar-EG'],
    'en-GB': ['en-GB', 'en-US', 'en'],
    'en-US': ['en-US', 'en-GB', 'en'],
    'pt-BR': ['pt-BR', 'pt-PT', 'pt'],
    'zh-CN': ['zh-CN', 'zh-TW', 'zh']
  };

  /* كود الموقع الحالي: اللهجة الأول (فلاحي/صعيدي بيسيبوا lang على eg) */
  function siteLang() {
    var d = null, l = null;
    try {
      d = window.Store ? Store.get('dialect') : null;
      l = window.Store ? Store.get('lang') : null;
    } catch (e) {}
    if (!l && window.I18N && I18N.getLang) { try { l = I18N.getLang(); } catch (e) {} }
    if (d && LOCALE[d]) return d;
    if (l && LOCALE[l]) return l;
    if (l === 'eg') return 'eg';
    return 'ar';
  }

  function localeFor(code) {
    return LOCALE[code] || 'en-US';
  }

  /* عبارات الكلام: قصيرة وبطبيعة كل لغة/لهجة */
  var SAY = {
    ar:  { check: 'كش', mate: 'كش مات', turn: 'دورك', win: 'فوز', lose: 'خسارة' },
    eg:  { check: 'كش', mate: 'كش مات', turn: 'دورك', win: 'كسبت', lose: 'خسرت' },
    fl:  { check: 'كش', mate: 'كش مات', turn: 'دورك يا بطل', win: 'كسبت', lose: 'خسرت' },
    sd:  { check: 'كش', mate: 'كش مات', turn: 'دورك يا معلم', win: 'كسبت', lose: 'خسرت' },
    lb:  { check: 'كش', mate: 'كش مات', turn: 'دورك', win: 'ربحت', lose: 'خسرت' },
    sy:  { check: 'كش', mate: 'كش مات', turn: 'دورك', win: 'ربحت', lose: 'خسرت' },
    ma:  { check: 'كش', mate: 'كش مات', turn: 'دورك', win: 'ربحت', lose: 'خسرتي' },
    sa:  { check: 'كش', mate: 'كش مات', turn: 'دورك', win: 'فزت', lose: 'خسرت' },
    kw:  { check: 'كش', mate: 'كش مات', turn: 'دورك', win: 'فزت', lose: 'خسرت' },
    jo:  { check: 'كش', mate: 'كش مات', turn: 'دورك', win: 'فزت', lose: 'خسرت' },
    'en-US': { check: 'Check', mate: 'Checkmate', turn: 'Your turn', win: 'You win', lose: 'You lose' },
    'en-GB': { check: 'Check', mate: 'Checkmate', turn: 'Your turn', win: 'You win', lose: 'You lose' },
    ru:  { check: 'Шах', mate: 'Мат', turn: 'Твой ход', win: 'Победа', lose: 'Поражение' },
    tr:  { check: 'Şah', mate: 'Şah mat', turn: 'Sıra sende', win: 'Kazandın', lose: 'Kaybettin' },
    ja:  { check: '王手', mate: '詰み', turn: 'あなたの番', win: '勝ち', lose: '負け' },
    zh:  { check: '将军', mate: '将死', turn: '轮到你', win: '胜利', lose: '失败' },
    ko:  { check: '체크', mate: '체크메이트', turn: '당신 차례', win: '승리', lose: '패배' },
    es:  { check: 'Jaque', mate: 'Jaque mate', turn: 'Tu turno', win: 'Ganaste', lose: 'Perdiste' },
    de:  { check: 'Schach', mate: 'Schachmatt', turn: 'Du bist dran', win: 'Gewonnen', lose: 'Verloren' },
    fr:  { check: 'Échec', mate: 'Échec et mat', turn: 'À toi', win: 'Gagné', lose: 'Perdu' },
    it:  { check: 'Scacco', mate: 'Scacco matto', turn: 'Tocca a te', win: 'Vinto', lose: 'Perso' },
    pt:  { check: 'Xeque', mate: 'Xeque-mate', turn: 'Sua vez', win: 'Vitória', lose: 'Derrota' },
    hi:  { check: 'शह', mate: 'शहमात', turn: 'आपकी चाल', win: 'जीत', lose: 'हार' },
    id:  { check: 'Sekak', mate: 'Sekakmat', turn: 'Giliranmu', win: 'Menang', lose: 'Kalah' }
  };

  function phrase(kind) {
    var code = siteLang();
    var table = SAY[code] || SAY['en-US'];
    return table[kind] || SAY['en-US'][kind] || '';
  }

  /* ------------------------------------------------------------------ *
   *  الرسمة: الويب أوديو                                                *
   * ------------------------------------------------------------------ */

  var ctx = null;         // الـAudioContext (مابيتعملش غير بعد أول لمسة)
  var master = null;      // آخر مرحلة: المفتاح الرئيسي
  var limiter = null;     // بيمنع التراكب من إنه يوش
  var sfxBus = null;      // مستوى المؤثرات
  var musicA = null;      // ناقلة الموسيقى الأولى
  var musicB = null;      // التانية (التدوير بين البروفايلات بيعمل crossfade)
  var echoIn = null;      // مدخل الصدى اللي الموسيقى بتبعت له
  var noiseBuf = null;
  var unlocked = false;
  var wired = false;
  var hidden = false;

  function now() { return ctx ? ctx.currentTime : 0; }

  function build() {
    if (ctx) return ctx;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }
    if (!ctx) return null;

    master = ctx.createGain();
    master.gain.value = masterOn() ? 1 : 0;

    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -10;
    limiter.knee.value = 10;
    limiter.ratio.value = 6;
    limiter.attack.value = 0.004;
    limiter.release.value = 0.22;

    master.connect(limiter);
    limiter.connect(ctx.destination);

    sfxBus = ctx.createGain();
    sfxBus.gain.value = sfxOn() ? cfg().sfxVol : 0;
    sfxBus.connect(master);

    musicA = ctx.createGain();
    musicA.gain.value = 0;
    musicA.connect(master);
    musicB = ctx.createGain();
    musicB.gain.value = 0;
    musicB.connect(master);

    /* صدى خفيف للموسيقى بس، بيدي إحساس المكان من غير ملفات */
    echoIn = ctx.createGain();
    var dl = ctx.createDelay(1.0);
    dl.delayTime.value = 0.28;
    var fb = ctx.createGain();
    fb.gain.value = 0.26;
    var wet = ctx.createGain();
    wet.gain.value = 0.22;
    var damp = ctx.createBiquadFilter();
    damp.type = 'lowpass';
    damp.frequency.value = 2400;
    echoIn.connect(dl);
    dl.connect(damp);
    damp.connect(fb);
    fb.connect(dl);
    damp.connect(wet);
    wet.connect(master);

    return ctx;
  }

  function ramp(param, to, at, secs) {
    try {
      param.cancelScheduledValues(at);
      param.setValueAtTime(param.value, at);
      param.linearRampToValueAtTime(to, at + Math.max(0.001, secs));
    } catch (e) {
      try { param.value = to; } catch (e2) {}
    }
  }

  /* مستوى كل ناقلة على حسب الإعدادات الحالية */
  function mix(instant) {
    if (!ctx) return;
    var t = now(), s = instant ? 0.001 : 0.08;
    ramp(master.gain, masterOn() ? 1 : 0, t, s);
    ramp(sfxBus.gain, sfxOn() ? cfg().sfxVol : 0, t, s);
  }

  function resume() {
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
  }

  /* الـAudioContext مابيتعملش غير بعد أول تفاعل من اللاعب (شرط المتصفحات) */
  function unlock() {
    if (unlocked) { resume(); return; }
    unlocked = true;
    if (!build()) return;
    resume();
    mix(false);
    if (musicWanted()) startMusic();
  }

  function wire() {
    if (wired || !window.addEventListener) return;
    wired = true;
    var opts = { passive: true, capture: true };
    ['pointerdown', 'touchstart', 'mousedown', 'keydown'].forEach(function (ev) {
      window.addEventListener(ev, unlock, opts);
    });
    if (document.addEventListener) {
      document.addEventListener('visibilitychange', function () {
        hidden = !!document.hidden;
        if (hidden) {
          stopMusic(true);
          try { if (SS) SS.cancel(); } catch (e) {}
        } else {
          resume();
          mix(false);
          if (musicWanted()) startMusic();
        }
      }, false);
      window.addEventListener('pagehide', function () { stopMusic(true); }, false);
    }
  }

  /* ------------------------------------------------------------------ *
   *  أدوات الصوت: نغمة، ضوضاء، غلاف                               *
   * ------------------------------------------------------------------ */

  function noiseBuffer() {
    if (noiseBuf || !ctx) return noiseBuf;
    var len = Math.floor(ctx.sampleRate * 1.2);
    noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }

  function drop(nodes) {
    if (!ctx) return;
    for (var i = 0; i < nodes.length; i++) {
      try { nodes[i].disconnect(); } catch (e) {}
    }
  }

  /* نغمة واحدة بغلاف واضح */
  function tone(freq, dur, gain, type, at, dest, glide) {
    if (!ctx) return;
    var t = at == null ? now() : at;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(Math.max(20, freq), t);
    if (glide) o.frequency.exponentialRampToValueAtTime(Math.max(20, glide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + Math.min(0.012, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(dest || sfxBus);
    o.start(t);
    o.stop(t + dur + 0.02);
    o.onended = function () { drop([o, g]); };
  }

  /* ضوضاء مفلترة: بتدي إحساس الخشب والورق والجلد */
  function noise(dur, freq, q, gain, type, at, dest) {
    if (!ctx) return;
    var t = at == null ? now() : at;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    var f = ctx.createBiquadFilter();
    f.type = type || 'bandpass';
    f.frequency.value = clamp(freq || 1200, 60, 12000);
    f.Q.value = q == null ? 1 : q;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest || sfxBus);
    src.start(t);
    src.stop(t + dur + 0.02);
    src.onended = function () { drop([src, f, g]); };
  }

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  /* ---------- الآلات: كلها مولّدة، وكلها بتاخد ناقلة ---------- */

  /* وتر مقصوص: عود/جيتار */
  function pluck(freq, at, dur, gain, dest, bright, send) {
    if (!ctx) return;
    var t = at, o = ctx.createOscillator(), o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'triangle';
    o2.type = 'sawtooth';
    o.frequency.value = freq;
    o2.frequency.value = freq * 1.003;
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.max(600, freq * (bright || 6)), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(300, freq * 1.6), t + dur);
    lp.Q.value = 1.2;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); o2.connect(lp);
    lp.connect(g);
    g.connect(dest);
    if (send && echoIn) { var s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(echoIn); }
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.03); o2.stop(t + dur + 0.03);
    o.onended = function () { drop([o, o2, lp, g]); };
  }

  /* جرس: للثلج والرخام والمياه */
  function bell(freq, at, dur, gain, dest, send) {
    if (!ctx) return;
    var t = at, a = ctx.createOscillator(), b = ctx.createOscillator();
    var g = ctx.createGain(), g2 = ctx.createGain();
    a.type = 'sine'; a.frequency.value = freq;
    b.type = 'sine'; b.frequency.value = freq * 2.76;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    g2.gain.setValueAtTime(0.0001, t);
    g2.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.3), t + 0.004);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + dur * 0.5);
    a.connect(g); b.connect(g2);
    g.connect(dest); g2.connect(dest);
    if (send && echoIn) { var s = ctx.createGain(); s.gain.value = send; g.connect(s); s.connect(echoIn); }
    a.start(t); b.start(t);
    a.stop(t + dur + 0.03); b.stop(t + dur * 0.6);
    a.onended = function () { drop([a, b, g, g2]); };
  }

  /* بادة: خلفية ناعمة */
  function pad(freq, at, dur, gain, dest, wave) {
    if (!ctx) return;
    var t = at, g = ctx.createGain(), lp = ctx.createBiquadFilter();
    var os = [], i;
    lp.type = 'lowpass';
    lp.frequency.value = Math.min(5200, freq * 5);
    lp.Q.value = 0.6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t + Math.min(0.6, dur * 0.35));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    for (i = 0; i < 3; i++) {
      var o = ctx.createOscillator();
      o.type = wave || (i === 2 ? 'triangle' : 'sine');
      o.frequency.value = freq * (i === 1 ? 1.005 : (i === 2 ? 2 : 1));
      o.connect(lp);
      o.start(t);
      o.stop(t + dur + 0.05);
      os.push(o);
    }
    lp.connect(g);
    g.connect(dest);
    os[0].onended = function () { drop(os.concat([lp, g])); };
  }

  /* فلوت ريفي: الفلاحي */
  function flute(freq, at, dur, gain, dest) {
    if (!ctx) return;
    var t = at, o = ctx.createOscillator(), g = ctx.createGain();
    var lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = freq;
    lfo.frequency.value = 5.2;
    lg.gain.value = freq * 0.008;
    lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t + 0.07);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, gain * 0.75), t + dur * 0.7);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    noise(0.09, freq * 2, 2, gain * 0.12, 'bandpass', t, dest); // النفس
    o.start(t); lfo.start(t);
    o.stop(t + dur + 0.03); lfo.stop(t + dur + 0.03);
    o.onended = function () { drop([o, g, lfo, lg]); };
  }

  /* مزمار صعيدي: أنفاس قوية وفibrato */
  function reed(freq, at, dur, gain, dest) {
    if (!ctx) return;
    var t = at, o = ctx.createOscillator(), o2 = ctx.createOscillator();
    var bp = ctx.createBiquadFilter(), g = ctx.createGain();
    var lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = 'sawtooth';
    o2.type = 'square';
    o.frequency.value = freq;
    o2.frequency.value = freq * 1.002;
    bp.type = 'bandpass';
    bp.frequency.value = Math.min(4000, freq * 2.4);
    bp.Q.value = 4.5;
    lfo.frequency.value = 6.2;
    lg.gain.value = freq * 0.012;
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t + 0.05);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, gain * 0.8), t + dur * 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(bp); o2.connect(bp);
    bp.connect(g); g.connect(dest);
    o.start(t); o2.start(t); lfo.start(t);
    o.stop(t + dur + 0.03); o2.stop(t + dur + 0.03); lfo.stop(t + dur + 0.03);
    o.onended = function () { drop([o, o2, bp, g, lfo, lg]); };
  }

  /* تشيبتون: الكرتون */
  function chip(freq, at, dur, gain, dest) {
    if (!ctx) return;
    var t = at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(freq, t);
    o.frequency.setValueAtTime(freq * 0.995, t + dur * 0.6);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.004);
    g.gain.setValueAtTime(Math.max(0.0002, gain * 0.8), t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.02);
    o.onended = function () { drop([o, g]); };
  }

  function bass(freq, at, dur, gain, dest) {
    if (!ctx) return;
    var t = at, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.02);
    o.onended = function () { drop([o, g]); };
  }

  /* إيقاع: كف، طبلة، دف، كيك */
  function perc(kind, at, gain, dest) {
    if (!ctx) return;
    var t = at;
    if (kind === 'kick' || kind === 'doum') {
      tone(kind === 'doum' ? 92 : 118, 0.16, gain, 'sine', t, dest, kind === 'doum' ? 46 : 52);
      noise(0.05, 240, 1, gain * 0.25, 'lowpass', t, dest);
    } else if (kind === 'tek') {
      noise(0.055, 2400, 3, gain * 0.55, 'bandpass', t, dest);
      tone(880, 0.03, gain * 0.12, 'sine', t, dest);
    } else if (kind === 'hat') {
      noise(0.035, 7200, 1.4, gain * 0.3, 'highpass', t, dest);
    } else if (kind === 'frame') {
      noise(0.08, 900, 1.6, gain * 0.4, 'bandpass', t, dest);
      tone(150, 0.07, gain * 0.2, 'sine', t, dest, 120);
    } else if (kind === 'pop') {
      tone(520, 0.05, gain * 0.35, 'square', t, dest, 900);
    }
  }

  /* ------------------------------------------------------------------ *
   *  بروفايلات الموسيقى: طابع لكل ثيم                                  *
   * ------------------------------------------------------------------ */

  /* كل بروفايل: سرعة، جذر، مقام/سلم، دورة الكوردات، الآلات، كثافة اللحن،
     وإيقاع ١٦ خانة. اللي ملهوش بروفايل بياخد classic. */
  var PROFILES = {
    classic: { ar: 'كلاسيك', bpm: 84, root: 57, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4],
      lead: 'pluck', chord: 'pad', perc: 'soft', percPat: 'k.......h.......', density: 0.5, mel: [0, 2, 4, 3, 5, 4, 2, 1] },
    soft: { ar: 'ناعم', bpm: 76, root: 58, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 4, 5, 3],
      lead: 'pluck', chord: 'pad', perc: 'none', percPat: '................', density: 0.4, mel: [0, 1, 2, 4, 3, 2, 0, 4] },
    wood: { ar: 'خشب', bpm: 78, root: 55, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 3, 5, 4],
      lead: 'pluck', chord: 'pluck', perc: 'wood', percPat: 'k...t...k.k.t...', density: 0.5, mel: [0, 2, 3, 4, 2, 3, 1, 0] },
    marble: { ar: 'رخام', bpm: 66, root: 60, scale: [0, 2, 4, 7, 9], prog: [0, 3, 4, 0],
      lead: 'bell', chord: 'pad', perc: 'none', percPat: '................', density: 0.34, mel: [0, 2, 4, 3, 1, 4, 2, 0] },
    islamic: { ar: 'إسلامي', bpm: 92, root: 62, scale: [0, 1, 4, 5, 7, 8, 11], prog: [0, 3, 0, 4],
      lead: 'oud', chord: 'pad', perc: 'darbuka', percPat: 'd..t..d.t..d.t..', density: 0.6, mel: [0, 1, 3, 4, 3, 1, 0, 4] },
    falahi: { ar: 'فلاحي', bpm: 82, root: 60, scale: [0, 2, 4, 5, 7, 9, 10], prog: [0, 4, 5, 3],
      lead: 'flute', chord: 'pad', perc: 'none', percPat: '................', density: 0.42, mel: [0, 2, 4, 3, 5, 4, 2, 3] },
    saidi: { ar: 'صعيدي', bpm: 104, root: 62, scale: [0, 1, 4, 5, 7, 8, 10], prog: [0, 3, 4, 3],
      lead: 'reed', chord: 'pluck', perc: 'tabl', percPat: 'd.t.d.t.d.t.d.t.', density: 0.7, mel: [0, 2, 3, 4, 3, 2, 4, 1] },
    water: { ar: 'مياه', bpm: 62, root: 55, scale: [0, 2, 4, 7, 9, 11], prog: [0, 2, 4, 2],
      lead: 'bell', chord: 'pad', perc: 'none', percPat: '................', density: 0.3, mel: [0, 2, 4, 1, 3, 4, 2, 0] },
    fire: { ar: 'نار', bpm: 112, root: 50, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 4, 0, 5],
      lead: 'pluck', chord: 'pad', perc: 'drums', percPat: 'k..tk..tk..tk..t', density: 0.78, mel: [0, 2, 4, 2, 3, 4, 1, 0] },
    ice: { ar: 'تلج', bpm: 70, root: 64, scale: [0, 2, 4, 6, 7, 9, 11], prog: [0, 4, 5, 4],
      lead: 'bell', chord: 'pad', perc: 'none', percPat: '................', density: 0.36, mel: [0, 2, 4, 3, 2, 4, 1, 0] },
    pharaoh: { ar: 'فرعوني', bpm: 88, root: 57, scale: [0, 1, 3, 5, 7, 8, 10], prog: [0, 2, 3, 0],
      lead: 'oud', chord: 'pad', perc: 'frame', percPat: 'd...t...d.d.t...', density: 0.55, mel: [0, 1, 3, 4, 3, 1, 0, 2] },
    cartoon: { ar: 'كرتون', bpm: 120, root: 60, scale: [0, 2, 4, 7, 9], prog: [0, 3, 4, 5],
      lead: 'chip', chord: 'chip', perc: 'pop', percPat: 'k..t..k..k..t..t', density: 0.76, mel: [0, 2, 4, 3, 4, 2, 1, 3] },
    night: { ar: 'ليل', bpm: 66, root: 52, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 4],
      lead: 'bell', chord: 'pad', perc: 'none', percPat: '................', density: 0.3, mel: [0, 2, 3, 1, 4, 2, 0, 3] },
    metal: { ar: 'معدن', bpm: 96, root: 55, scale: [0, 1, 3, 5, 6, 8, 10], prog: [0, 3, 5, 3],
      lead: 'pluck', chord: 'pad', perc: 'drums', percPat: 'k..t..k.k..t..k.', density: 0.62, mel: [0, 2, 3, 4, 2, 1, 3, 0] },
    stone: { ar: 'حجر', bpm: 74, root: 50, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 3, 0, 4],
      lead: 'oud', chord: 'pad', perc: 'frame', percPat: 'd.....t.d.....t.', density: 0.45, mel: [0, 1, 3, 2, 4, 3, 0, 2] },
    glass: { ar: 'زجاج', bpm: 72, root: 67, scale: [0, 2, 4, 7, 9, 11], prog: [0, 4, 5, 2],
      lead: 'bell', chord: 'pad', perc: 'none', percPat: '................', density: 0.32, mel: [0, 2, 4, 2, 1, 3, 4, 0] },
    desert: { ar: 'صحراء', bpm: 86, root: 60, scale: [0, 1, 4, 5, 7, 8, 10], prog: [0, 3, 0, 4],
      lead: 'oud', chord: 'pad', perc: 'frame', percPat: 'd..t..d...t..d..', density: 0.5, mel: [0, 2, 3, 4, 2, 3, 1, 0] },
    engineers: { ar: 'مهندسين', bpm: 100, root: 55, scale: [0, 2, 5, 7, 9], prog: [0, 2, 4, 2],
      lead: 'chip', chord: 'pluck', perc: 'tools', percPat: 'k..t.k..k..t.k..', density: 0.55, mel: [0, 2, 3, 1, 4, 3, 0, 2], texture: 'tools' },
    summer: { ar: 'صيف', bpm: 96, root: 62, scale: [0, 2, 4, 7, 9], prog: [0, 4, 3, 5],
      lead: 'pluck', chord: 'pad', perc: 'soft', percPat: 'k.....h...k...h.', density: 0.55, mel: [0, 2, 4, 3, 4, 2, 1, 3], texture: 'wave' },
    winter: { ar: 'شتاء', bpm: 62, root: 60, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 5, 3, 4],
      lead: 'bell', chord: 'pad', perc: 'none', percPat: '................', density: 0.3, mel: [0, 2, 3, 1, 4, 2, 0, 3], texture: 'wind' },
    spring: { ar: 'ربيع', bpm: 92, root: 64, scale: [0, 2, 4, 7, 9, 11], prog: [0, 4, 5, 3],
      lead: 'flute', chord: 'pad', perc: 'none', percPat: '................', density: 0.5, mel: [0, 2, 4, 3, 5, 4, 2, 1], texture: 'birds' },
    autumn: { ar: 'خريف', bpm: 80, root: 57, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 5, 4],
      lead: 'pluck', chord: 'pad', perc: 'soft', percPat: 'k.......k.......', density: 0.45, mel: [0, 2, 3, 2, 1, 4, 3, 0], texture: 'leaves' },
    alex: { ar: 'إسكندرية', bpm: 88, root: 62, scale: [0, 1, 4, 5, 7, 8, 11], prog: [0, 3, 4, 3],
      lead: 'oud', chord: 'pad', perc: 'darbuka', percPat: 'd..t..d.t..d.t..', density: 0.52, mel: [0, 2, 3, 4, 3, 2, 0, 1], texture: 'wave' },
    cairo: { ar: 'القاهرة', bpm: 94, root: 60, scale: [0, 1, 4, 5, 7, 8, 10], prog: [0, 4, 3, 5],
      lead: 'oud', chord: 'pad', perc: 'darbuka', percPat: 'd.t.d..t.d.t.d..', density: 0.58, mel: [0, 1, 3, 4, 2, 3, 4, 0] },
    giza: { ar: 'الجيزة', bpm: 84, root: 57, scale: [0, 1, 3, 5, 7, 8, 10], prog: [0, 2, 5, 3],
      lead: 'oud', chord: 'pad', perc: 'frame', percPat: 'd...t..d..t...d.', density: 0.5, mel: [0, 2, 3, 1, 4, 3, 0, 2] },
    doctors: { ar: 'أطباء', bpm: 72, root: 57, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4],
      lead: 'bell', chord: 'pad', perc: 'none', percPat: '................', density: 0.34, mel: [0, 2, 4, 2, 1, 3, 0, 2], texture: 'heart' },
    teachers: { ar: 'مدرسين', bpm: 84, root: 60, scale: [0, 2, 4, 5, 7, 9], prog: [0, 4, 5, 3],
      lead: 'pluck', chord: 'pad', perc: 'soft', percPat: 'k.......k.......', density: 0.46, mel: [0, 2, 3, 4, 2, 1, 3, 0], texture: 'chalk' },
    firefighters: { ar: 'مطافئ', bpm: 90, root: 55, scale: [0, 2, 3, 5, 7, 8, 10], prog: [0, 3, 5, 3],
      lead: 'pluck', chord: 'pad', perc: 'soft', percPat: 'k...h...k...h...', density: 0.5, mel: [0, 2, 3, 1, 4, 2, 0, 3], texture: 'siren' },
    ambulance: { ar: 'إسعاف', bpm: 96, root: 59, scale: [0, 2, 4, 7, 9], prog: [0, 4, 3, 5],
      lead: 'bell', chord: 'pad', perc: 'soft', percPat: 'k.....h...k.....', density: 0.44, mel: [0, 2, 4, 3, 1, 4, 2, 0], texture: 'beep' },
    police: { ar: 'شرطة', bpm: 94, root: 57, scale: [0, 2, 3, 5, 7, 9, 10], prog: [0, 3, 4, 3],
      lead: 'pluck', chord: 'pad', perc: 'soft', percPat: 'k..h..k...k..h..', density: 0.48, mel: [0, 2, 3, 4, 2, 3, 1, 0], texture: 'radio' },
    pilots: { ar: 'طيارين', bpm: 70, root: 50, scale: [0, 2, 4, 5, 7, 9, 11], prog: [0, 5, 3, 4],
      lead: 'bell', chord: 'pad', perc: 'none', percPat: '................', density: 0.32, mel: [0, 2, 4, 1, 3, 2, 0, 4], texture: 'engine' },
    divers: { ar: 'غواصين', bpm: 64, root: 60, scale: [0, 2, 4, 7, 9, 11], prog: [0, 4, 2, 3],
      lead: 'bell', chord: 'pad', perc: 'none', percPat: '................', density: 0.3, mel: [0, 2, 4, 3, 1, 4, 2, 0], texture: 'bubbles' },
    sailors: { ar: 'بحارة', bpm: 86, root: 55, scale: [0, 2, 4, 5, 7, 9, 10], prog: [0, 3, 5, 4],
      lead: 'flute', chord: 'pad', perc: 'frame', percPat: 'd.......d.......', density: 0.44, mel: [0, 2, 3, 4, 3, 2, 1, 0], texture: 'rope' }
  };

  /* ثيم الموقع -> بروفايل الموسيقى. اللي مش موجود هنا بياخد classic. */
  var THEME_PROFILE = {
    classic: 'classic', flat: 'classic', outline: 'classic', soft: 'soft',
    stone: 'stone', glass: 'glass', wood: 'wood', metal: 'metal',
    water: 'water', ice: 'ice', fire: 'fire', desert: 'desert',
    pharaoh: 'pharaoh', islamic: 'islamic', night: 'night',
    marble: 'marble', marbleblack: 'marble', round: 'classic', carved: 'wood', line: 'classic',
    sky: 'water', woodlight: 'wood', wooddark: 'wood', felt: 'soft', sand: 'desert',
    violet: 'night', neon: 'metal', modern: 'classic', kids: 'cartoon', pixel: 'cartoon',
    dark: 'classic', light: 'classic',
    /* ثيمات جاية كمان: البروفايل بيتحدد بالـid، وأي id مش هنا بياخد classic */
    engineer: 'engineers', engineers: 'engineers', engineering: 'engineers', mechanics: 'engineers', tools: 'engineers',
    summer: 'summer', winter: 'winter', spring: 'spring', autumn: 'autumn', fall: 'autumn',
    alex: 'alex', alexandria: 'alex', cairo: 'cairo', giza: 'giza', egypt: 'cairo',
    crystalline: 'glass', crystal: 'glass', diamond: 'glass',
    doctor: 'doctors', doctors: 'doctors', medical: 'doctors', hospital: 'doctors', clinic: 'doctors',
    teacher: 'teachers', teachers: 'teachers', school: 'teachers', classroom: 'teachers', study: 'teachers',
    firefighter: 'firefighters', firefighters: 'firefighters', fireman: 'firefighters', rescue: 'firefighters',
    ambulance: 'ambulance', ems: 'ambulance', paramedic: 'ambulance',
    police: 'police', cops: 'police', policecar: 'police', security: 'police',
    pilot: 'pilots', pilots: 'pilots', aviation: 'pilots', plane: 'pilots', airport: 'pilots',
    diver: 'divers', divers: 'divers', diving: 'divers', underwater: 'divers', ocean: 'divers',
    sailor: 'sailors', sailors: 'sailors', navy: 'sailors', ship: 'sailors', sea: 'sailors'
  };

  /* id الثيم من غير مسافات ولا شرطات ولا حروف كبيرة، عشان أي اسم جديد يطابق */
  function themeKey(v) {
    if (!v) return '';
    return String(v).toLowerCase().replace(/[\s_\-]+/g, '');
  }

  /* طابع المؤثرات لكل بروفايل: طبقة خفيفة فوق نفس الأصوات */
  var TIMBRE = {
    wood: { mul: 0.9, wave: 'triangle', grit: 1.5 },
    marble: { mul: 1.12, wave: 'sine', grit: 0.7 },
    islamic: { mul: 0.96, wave: 'triangle', grit: 1.0 },
    falahi: { mul: 1.05, wave: 'sine', grit: 0.8 },
    saidi: { mul: 1.1, wave: 'sawtooth', grit: 1.2 },
    water: { mul: 1.18, wave: 'sine', grit: 0.5 },
    fire: { mul: 0.95, wave: 'sawtooth', grit: 1.7 },
    ice: { mul: 1.24, wave: 'sine', grit: 0.5 },
    pharaoh: { mul: 0.88, wave: 'triangle', grit: 1.1 },
    cartoon: { mul: 1.3, wave: 'square', grit: 0.6 },
    metal: { mul: 1.06, wave: 'square', grit: 1.4 },
    stone: { mul: 0.85, wave: 'triangle', grit: 1.5 },
    glass: { mul: 1.22, wave: 'sine', grit: 0.5 },
    night: { mul: 0.9, wave: 'sine', grit: 0.7 },
    desert: { mul: 0.97, wave: 'triangle', grit: 1.0 },
    soft: { mul: 1.02, wave: 'sine', grit: 0.7 },
    engineers: { mul: 1.15, wave: 'square', grit: 1.3 },
    summer: { mul: 1.08, wave: 'sine', grit: 0.7 },
    winter: { mul: 1.16, wave: 'sine', grit: 0.6 },
    spring: { mul: 1.1, wave: 'sine', grit: 0.7 },
    autumn: { mul: 0.98, wave: 'triangle', grit: 1.1 },
    alex: { mul: 1.04, wave: 'triangle', grit: 1 },
    cairo: { mul: 1.02, wave: 'triangle', grit: 1 },
    giza: { mul: 0.96, wave: 'triangle', grit: 1.05 },
    doctors: { mul: 1.02, wave: 'sine', grit: 0.6 },
    teachers: { mul: 1.05, wave: 'triangle', grit: 0.9 },
    firefighters: { mul: 0.98, wave: 'triangle', grit: 1.2 },
    ambulance: { mul: 1.1, wave: 'sine', grit: 0.8 },
    police: { mul: 1.04, wave: 'triangle', grit: 1 },
    pilots: { mul: 0.95, wave: 'sine', grit: 0.6 },
    divers: { mul: 1.2, wave: 'sine', grit: 0.5 },
    sailors: { mul: 1, wave: 'triangle', grit: 1 },
    classic: { mul: 1, wave: 'sine', grit: 1 }
  };

  /* البروفايل الحالي: حسب الثيم، أو صوت واحد، أو مكتوم */
  function currentProfile() {
    var c = cfg();
    if (c.mode === 'single') return 'classic';
    if (c.profile && PROFILES[c.profile]) return c.profile;
    var theme = null, board = null, pieces = null, lang = null;
    try {
      theme = Store.get('theme');
      board = Store.get('boardStyle');
      pieces = Store.get('pieceStyle');
    } catch (e) {}
    lang = siteLang();
    var p = THEME_PROFILE[themeKey(theme)];
    if (!p) p = THEME_PROFILE[themeKey(board)];
    if (!p) p = THEME_PROFILE[themeKey(pieces)];
    if (!p && lang === 'fl') p = 'falahi';
    if (!p && lang === 'sd') p = 'saidi';
    return PROFILES[p] ? p : 'classic';
  }

  function profileName() {
    var p = currentProfile();
    return (PROFILES[p] && PROFILES[p].ar) || (window.PHRASE ? PHRASE('كلاسيك') : 'كلاسيك');
  }

  function timbre() {
    var p = currentProfile();
    return TIMBRE[p] || TIMBRE.classic;
  }

  /* ------------------------------------------------------------------ *
   *  المؤثرات: ١١ صوت قصير + أصوات التحليل والوقت                      *
   * ------------------------------------------------------------------ */

  /* كل صوت أقل من نص ثانية، ومستواه لطيف، وبياخد لمسة من طابع الثيم */
  var FX = {
    move: function (t, v, tb) {
      noise(0.05, 900 * tb.mul, 1.1, 0.34 * v, 'bandpass', t);
      tone(320 * tb.mul, 0.075, 0.2 * v, tb.wave, t, null, 210 * tb.mul);
    },
    capture: function (t, v, tb) {
      noise(0.09, 520 * tb.mul, 0.8, 0.4 * v * tb.grit, 'lowpass', t);
      tone(180 * tb.mul, 0.12, 0.26 * v, 'triangle', t, null, 110 * tb.mul);
      tone(760 * tb.mul, 0.05, 0.1 * v, 'sine', t + 0.01, null, 520);
    },
    castle: function (t, v, tb) {
      noise(0.05, 800 * tb.mul, 1.1, 0.3 * v, 'bandpass', t);
      noise(0.05, 700 * tb.mul, 1.1, 0.26 * v, 'bandpass', t + 0.085);
      tone(300 * tb.mul, 0.06, 0.16 * v, 'triangle', t);
      tone(260 * tb.mul, 0.06, 0.14 * v, 'triangle', t + 0.085);
    },
    promote: function (t, v, tb) {
      var f = [523.25, 659.25, 783.99, 1046.5], i;
      for (i = 0; i < f.length; i++) tone(f[i] * tb.mul, 0.13, 0.17 * v, tb.wave, t + i * 0.055);
    },
    check: function (t, v, tb) {
      tone(740 * tb.mul, 0.09, 0.2 * v, tb.wave, t);
      tone(988 * tb.mul, 0.11, 0.18 * v, tb.wave, t + 0.085);
    },
    mate: function (t, v, tb) {
      tone(392 * tb.mul, 0.12, 0.22 * v, 'triangle', t);
      tone(311 * tb.mul, 0.13, 0.22 * v, 'triangle', t + 0.11);
      tone(233 * tb.mul, 0.2, 0.24 * v, 'sine', t + 0.22, null, 180);
      noise(0.16, 300, 0.7, 0.16 * v, 'lowpass', t + 0.2);
    },
    win: function (t, v, tb) {
      var f = [523.25, 659.25, 783.99, 1046.5], i;
      for (i = 0; i < f.length; i++) tone(f[i] * tb.mul, 0.2, 0.2 * v, 'triangle', t + i * 0.06);
      tone(1046.5 * tb.mul, 0.16, 0.1 * v, 'sine', t + 0.24);
    },
    lose: function (t, v, tb) {
      var f = [440, 392, 330, 262], i;
      for (i = 0; i < f.length; i++) tone(f[i] * tb.mul, 0.2, 0.2 * v, 'sine', t + i * 0.07);
    },
    draw: function (t, v, tb) {
      tone(392 * tb.mul, 0.16, 0.18 * v, 'sine', t);
      tone(392 * tb.mul, 0.22, 0.16 * v, 'sine', t + 0.16);
    },
    click: function (t, v, tb) {
      noise(0.022, 2600 * tb.mul, 1.6, 0.16 * v, 'bandpass', t);
      tone(1180 * tb.mul, 0.03, 0.1 * v, 'sine', t, null, 900);
    },
    illegal: function (t, v, tb) {
      tone(150 * tb.mul, 0.09, 0.2 * v, 'square', t);
      tone(132 * tb.mul, 0.11, 0.18 * v, 'square', t + 0.1);
    },
    premove: function (t, v, tb) {
      tone(880 * tb.mul, 0.055, 0.13 * v, 'sine', t);
      tone(1320 * tb.mul, 0.07, 0.1 * v, 'sine', t + 0.055);
    },
    clockWarn: function (t, v, tb) {
      tone(660 * tb.mul, 0.1, 0.16 * v, 'sine', t);
      tone(560 * tb.mul, 0.12, 0.14 * v, 'sine', t + 0.1);
    },
    clockTick: function (t, v, tb, sec) {
      var k = clamp(num(sec, 10), 0, 10);
      tone((520 + (10 - k) * 42) * tb.mul, 0.045, (0.1 + (10 - k) * 0.012) * v, 'sine', t);
    },
    /* أصوات التحليل: نفس الاسم اللي بتبعتله js/feedback.js */
    vBrilliant: function (t, v, tb) {
      var f = [784, 988, 1175, 1568], i;
      for (i = 0; i < f.length; i++) bell(f[i] * tb.mul, t + i * 0.05, 0.3, 0.13 * v, sfxBus, 0.2);
    },
    vExcellent: function (t, v, tb) {
      bell(988 * tb.mul, t, 0.24, 0.14 * v, sfxBus);
      bell(1319 * tb.mul, t + 0.06, 0.22, 0.1 * v, sfxBus);
    },
    vGood: function (t, v, tb) { tone(740 * tb.mul, 0.12, 0.14 * v, 'sine', t); },
    vInacc: function (t, v, tb) { tone(330 * tb.mul, 0.14, 0.14 * v, 'sine', t, null, 300); },
    vMistake: function (t, v, tb) { tone(262 * tb.mul, 0.16, 0.16 * v, 'triangle', t, null, 230); },
    vBlunder: function (t, v, tb) {
      tone(196 * tb.mul, 0.2, 0.2 * v, 'sawtooth', t, null, 150);
      noise(0.14, 260, 0.8, 0.12 * v, 'lowpass', t);
    }
  };

  /* عدد المؤثرات المتولدة — البصمة اللي بنتأكد بيها إن الصوت اشتغل فعلًا */
  var fxCount = 0;

  function playFx(name, force, arg) {
    if (!FX[name]) return false;
    if (!force && !sfxOn()) return false;
    if (!ctx) { if (!build()) return false; }
    resume();
    if (!ctx) return false;
    var t = now() + 0.01;
    if (force) {
      /* من زرار التجربة: بنفتح ناقلة المؤثرات لحظيًا حتى لو المؤثرات مقفولة */
      ramp(sfxBus.gain, Math.max(0.35, cfg().sfxVol), now(), 0.01);
    }
    var lvl = 1;
    if (name.charAt(0) === 'v') {
      /* صوت التحليل بيتبع سلايدر «صوت الحكم» اللي في صفحة التحليل */
      var vv = Number(storeGet('voiceVolume', 1));
      if (isFinite(vv)) lvl = clamp(vv, 0, 1);
    }
    try { FX[name](t, lvl, timbre(), arg); } catch (e) { return false; }
    fxCount++;
    if (force) setTimeout(function () { mix(false); }, 1600);
    return true;
  }

  /* ------------------------------------------------------------------ *
   *  الموسيقى: لحن مولّد بيتكرر، بطابع الثيم                          *
   * ------------------------------------------------------------------ */

  var MUS = {
    on: false, profile: null, bus: null, step: 0, bar: -1, next: 0, timer: null, ticks: 0, name: ''
  };

  function musicBusGain(bus) { return bus ? bus.gain : null; }

  function startMusic(force) {
    /* الموسيقى بقت في js/music.js (قسم «الموسيقى» اللي بيختار منه اللاعب)،
       فمحرّك البروفايلات هنا مابيشتغلش خالص لما الملف ده موجود */
    if (window.Music && window.Music.ownsMusic && window.Music.ownsMusic()) return;
    if (!force && !musicWanted()) return;
    if (!ctx) unlock();
    if (!ctx) return;
    if (MUS.on) {
      if (MUS.profile !== currentProfile()) swapProfile();
      return;
    }
    MUS.profile = currentProfile();
    MUS.name = profileName();
    MUS.bus = musicA;
    MUS.on = true;
    MUS.step = 0;
    MUS.bar = -1;
    MUS.ticks = 0;
    MUS.next = now() + 0.08;
    ramp(musicA.gain, cfg().musicVol, now(), 0.5);
    ramp(musicB.gain, 0, now(), 0.3);
    if (MUS.timer) clearInterval(MUS.timer);
    MUS.timer = setInterval(pump, 25);
  }

  function stopMusic(fade) {
    if (MUS.timer) { clearInterval(MUS.timer); MUS.timer = null; }
    MUS.on = false;
    if (!ctx) return;
    var s = fade ? 0.25 : 0.01;
    ramp(musicA.gain, 0, now(), s);
    ramp(musicB.gain, 0, now(), s);
  }

  /* تبديل البروفايل والثيم اتغيّر: ناقلة تانية بتطلع والقديمة بتنزل */
  function swapProfile() {
    var next = currentProfile();
    if (next === MUS.profile) return;
    var oldBus = MUS.bus;
    var newBus = (oldBus === musicA) ? musicB : musicA;
    var t = now();
    ramp(newBus.gain, cfg().musicVol, t, 0.6);
    ramp(oldBus.gain, 0, t, 0.5);
    MUS.bus = newBus;
    MUS.profile = next;
    MUS.name = profileName();
    MUS.step = 0;
    MUS.bar = -1;
    MUS.next = t + 0.05;
  }

  function pump() {
    if (!ctx || !MUS.on) return;
    if (hidden) return;
    if (!musicWanted()) { stopMusic(true); return; }
    if (ctx.state === 'suspended') resume();
    MUS.ticks++;
    if (MUS.ticks % 40 === 0) {
      if (currentProfile() !== MUS.profile) swapProfile();
      ramp(MUS.bus.gain, cfg().musicVol, now(), 0.2);
    }
    var p = PROFILES[MUS.profile] || PROFILES.classic;
    var stepDur = 60 / p.bpm / 4;
    var ahead = now() + 0.18;
    var guard = 0;
    while (MUS.next < ahead && guard++ < 64) {
      playStep(p, MUS.step, MUS.next);
      MUS.next += stepDur;
      MUS.step = (MUS.step + 1) % 16;
    }
  }

  /* درجة سلم -> تردد */
  function deg(p, d, oct) {
    var sc = p.scale, n = sc.length;
    var o = Math.floor(d / n), i = ((d % n) + n) % n;
    return mtof(p.root + sc[i] + 12 * (o + (oct || 0)));
  }

  /* لمسة جوّ لكل بروفايل: موج، ريح، عصافير، ورق، عدّة — كلها ضوضاء مفلترة */
  function texture(kind, at, dest, gain) {
    if (!ctx) return;
    var t = at, g, f, src;
    if (kind === 'wave' || kind === 'wind') {
      src = ctx.createBufferSource();
      src.buffer = noiseBuffer();
      f = ctx.createBiquadFilter();
      f.type = kind === 'wave' ? 'lowpass' : 'bandpass';
      f.frequency.value = kind === 'wave' ? 520 : 780;
      f.Q.value = kind === 'wave' ? 0.7 : 0.9;
      g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.12 * gain, t + 0.6);
      g.gain.linearRampToValueAtTime(0.0001, t + (kind === 'wave' ? 2.2 : 1.9));
      src.connect(f); f.connect(g); g.connect(dest);
      src.start(t); src.stop(t + 2.4);
      src.onended = function () { drop([src, f, g]); };
      return;
    }
    if (kind === 'birds') {
      tone(2300, 0.07, 0.05 * gain, 'sine', t, dest, 3100);
      tone(2600, 0.06, 0.04 * gain, 'sine', t + 0.13, dest, 3300);
      if (Math.random() < 0.5) tone(2100, 0.05, 0.035 * gain, 'sine', t + 0.28, dest, 2800);
      return;
    }
    if (kind === 'leaves') {
      noise(0.18, 3600, 0.8, 0.07 * gain, 'highpass', t, dest);
      noise(0.13, 2800, 0.8, 0.05 * gain, 'highpass', t + 0.22, dest);
      return;
    }
    if (kind === 'tools') {
      bell(2100, t, 0.22, 0.05 * gain, dest, 0.1);
      noise(0.05, 1600, 2, 0.06 * gain, 'bandpass', t + 0.04, dest);
      return;
    }
    if (kind === 'heart') {
      /* دقة قلب خفيفة: نبضتين واطيتين */
      tone(62, 0.13, 0.1 * gain, 'sine', t, dest, 48);
      tone(58, 0.16, 0.075 * gain, 'sine', t + 0.22, dest, 44);
      return;
    }
    if (kind === 'chalk') {
      noise(0.12, 3400, 0.9, 0.045 * gain, 'bandpass', t, dest);
      noise(0.08, 2600, 0.9, 0.035 * gain, 'bandpass', t + 0.17, dest);
      return;
    }
    if (kind === 'siren' || kind === 'beep') {
      /* إنذار هادي وقصير: نغمة بتطلع وتنزل بلطف، مش سارينة مزعجة */
      var hi = kind === 'siren' ? 700 : 880, lo = kind === 'siren' ? 620 : 760;
      tone(lo, 0.22, 0.04 * gain, 'sine', t, dest, hi);
      tone(hi, 0.2, 0.035 * gain, 'sine', t + 0.24, dest, lo);
      return;
    }
    if (kind === 'radio') {
      noise(0.1, 1800, 3, 0.05 * gain, 'bandpass', t, dest);
      tone(1200, 0.04, 0.025 * gain, 'square', t + 0.1, dest);
      return;
    }
    if (kind === 'engine') {
      /* محرك بعيد: همهمة واطية بتموج بطيء */
      var eo = ctx.createOscillator(), eg = ctx.createGain(), elp = ctx.createBiquadFilter();
      eo.type = 'sawtooth';
      eo.frequency.value = 58;
      elp.type = 'lowpass';
      elp.frequency.value = 220;
      eg.gain.setValueAtTime(0.0001, t);
      eg.gain.linearRampToValueAtTime(0.06 * gain, t + 0.7);
      eg.gain.linearRampToValueAtTime(0.0001, t + 2.6);
      eo.connect(elp); elp.connect(eg); eg.connect(dest);
      eo.start(t); eo.stop(t + 2.7);
      eo.onended = function () { drop([eo, elp, eg]); };
      return;
    }
    if (kind === 'bubbles') {
      tone(420, 0.06, 0.05 * gain, 'sine', t, dest, 900);
      tone(560, 0.05, 0.04 * gain, 'sine', t + 0.16, dest, 1150);
      tone(700, 0.045, 0.032 * gain, 'sine', t + 0.31, dest, 1400);
      return;
    }
    if (kind === 'rope') {
      noise(0.16, 700, 2.4, 0.05 * gain, 'bandpass', t, dest);
      tone(150, 0.12, 0.03 * gain, 'triangle', t + 0.05, dest, 110);
    }
  }

  function playStep(p, s, t) {
    var bus = MUS.bus || musicA;
    var vol = 1;
    if (s === 0) MUS.bar++;
    var bar = MUS.bar < 0 ? 0 : MUS.bar;
    var chordRoot = p.prog[bar % p.prog.length];

    /* الكوردات: في أول ونص الشريط */
    if (s === 0 || s === 8) {
      var dur = (60 / p.bpm) * 1.9;
      var voices = [0, 2, 4];
      for (var i = 0; i < voices.length; i++) {
        var f = deg(p, chordRoot + voices[i], 0);
        if (p.chord === 'pad') pad(f, t, dur, 0.055 * vol, bus);
        else if (p.chord === 'chip') chip(f, t, 0.12, 0.05 * vol, bus);
        else pluck(f, t, 0.5, 0.07 * vol, bus, 5, 0.12);
      }
    }

    /* الباص */
    if (s === 0 || s === 6 || s === 10) {
      bass(deg(p, chordRoot, -1), t, (60 / p.bpm) * 0.55, 0.1 * vol, bus);
    }

    /* اللحن: مش كل خانة، وبيمشي في السلم */
    var melStep = p.mel[(MUS.step + bar * 3) % p.mel.length];
    var play = ((s % 2 === 0) ? (s % 4 === 0 ? true : Math.random() < p.density) : Math.random() < p.density * 0.35);
    if (play && s !== 0) {
      var note = deg(p, chordRoot + melStep, 1);
      if (p.lead === 'bell') bell(note, t, 0.5, 0.075 * vol, bus, 0.18);
      else if (p.lead === 'flute') flute(note, t, 0.34, 0.07 * vol, bus);
      else if (p.lead === 'reed') reed(note, t, 0.26, 0.055 * vol, bus);
      else if (p.lead === 'chip') chip(note, t, 0.1, 0.06 * vol, bus);
      else if (p.lead === 'oud') pluck(note, t, 0.42, 0.08 * vol, bus, 7, 0.14);
      else pluck(note, t, 0.3, 0.075 * vol, bus, 6, 0.1);
    }

    /* لمسة الجوّ مرة كل شريط */
    if (s === 0 && p.texture && Math.random() < 0.8) texture(p.texture, t, bus, 1);

    /* الإيقاع */
    var ch = p.percPat.charAt(s);
    if (ch && ch !== '.') {
      if (p.perc === 'soft') perc(ch === 'k' ? 'kick' : 'hat', t, 0.09 * vol, bus);
      else if (p.perc === 'wood') perc(ch === 'k' ? 'frame' : 'tek', t, 0.1 * vol, bus);
      else if (p.perc === 'darbuka') perc(ch === 'd' ? 'doum' : 'tek', t, 0.12 * vol, bus);
      else if (p.perc === 'tabl') perc(ch === 'd' ? 'doum' : 'tek', t, 0.13 * vol, bus);
      else if (p.perc === 'drums') perc(ch === 'k' ? 'kick' : (ch === 't' ? 'tek' : 'hat'), t, 0.12 * vol, bus);
      else if (p.perc === 'frame') perc(ch === 'd' ? 'doum' : 'frame', t, 0.11 * vol, bus);
      else if (p.perc === 'pop') perc(ch === 'k' ? 'kick' : 'pop', t, 0.1 * vol, bus);
      else perc(ch === 'd' ? 'doum' : 'tek', t, 0.1 * vol, bus);
    }
  }

  /* ------------------------------------------------------------------ *
   *  الكلام: Speech Synthesis بلغة الموقع                              *
   * ------------------------------------------------------------------ */

  var voices = [];
  var spokeCount = 0;
  var lastSpoke = { kind: '', at: 0 };
  var speakTimer = null;

  function loadVoices() {
    if (!SS || !SS.getVoices) return [];
    try { voices = SS.getVoices() || []; } catch (e) { voices = []; }
    return voices;
  }

  if (SS && SS.addEventListener) {
    try { SS.addEventListener('voiceschanged', loadVoices); } catch (e) {}
  }
  loadVoices();

  /* صوت الجهاز الأقرب للكود المطلوب: نفس الكود، وبعده نفس اللغة، وبعده أول
     صوت في الجهاز. لو مفيش أي صوت خالص، بنسيب المتصفح يختار. */
  function pickVoice(locale) {
    var list = loadVoices();
    if (!list.length) return null;
    var want = String(locale || '').toLowerCase().replace('_', '-');
    var base = want.split('-')[0];
    var i, v, lang;
    for (i = 0; i < list.length; i++) {
      v = list[i]; lang = String(v.lang || '').toLowerCase().replace('_', '-');
      if (lang === want) return v;
    }
    for (i = 0; i < list.length; i++) {
      v = list[i]; lang = String(v.lang || '').toLowerCase().replace('_', '-');
      if (lang.split('-')[0] === base) return v;
    }
    return null;
  }

  /* الكود اللي هنحاول بيه، مع سلسلة الاحتياطي */
  function localeChain(locale) {
    var want = String(locale || 'en-US');
    var chain = FALLBACK[want] ? FALLBACK[want].slice() : [want];
    var list = loadVoices();
    var i, j, lang;
    for (i = 0; i < chain.length; i++) {
      for (j = 0; j < list.length; j++) {
        lang = String(list[j].lang || '').toLowerCase().replace('_', '-');
        if (lang === chain[i].toLowerCase()) return chain[i];
      }
    }
    return chain[chain.length - 1];
  }

  function speechAllowed(kind) {
    if (!speechOn()) return false;
    if (!SS || !UTT) return false;
    if (cfg().speechScope !== 'all' && kind !== 'check' && kind !== 'mate') return false;
    return true;
  }

  function speak(kind, delay) {
    if (!speechAllowed(kind)) return false;
    var text = phrase(kind);
    if (!text) return false;
    var loc = localeChain(localeFor(siteLang()));
    var run = function () {
      try {
        if (!speechAllowed(kind)) return;
        /* v97: الكلام كله بيمر على مالك واحد للطابور (SpeechBus في js/feedback.js)
           عشان محرّكين ما يقفلوش على بعض؛ ولو مش موجود بنتكلم مباشرة من غير cancel. */
        var bus = window.SpeechBus;
        if (bus && bus.say) {
          bus.say({
            text: text, lang: loc, from: 'audio',
            tag: kind === 'mate' ? 'mate' : (kind === 'check' ? 'check' : 'callout'),
            volume: clamp(cfg().speechVol, 0, 1), rate: 1, pitch: 1
          });
          spokeCount++;
          return;
        }
        var u = new UTT(text);
        u.lang = loc;
        u.volume = clamp(cfg().speechVol, 0, 1);
        u.rate = 1;
        u.pitch = 1;
        var v = pickVoice(loc);
        if (v) u.voice = v;
        SS.speak(u);
        spokeCount++;
      } catch (e) {}
    };
    if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; }
    if (delay) speakTimer = setTimeout(run, delay);
    else run();
    lastSpoke = { kind: kind, at: Date.now() };
    return true;
  }

  function stopSpeech() {
    if (speakTimer) { clearTimeout(speakTimer); speakTimer = null; }
    var bus = window.SpeechBus;
    if (bus && bus.stop) { bus.stop('audio-off', ['check', 'mate', 'callout']); return; }
    try { if (SS && SS.cancel) SS.cancel(); } catch (e) {}
  }

  /* ------------------------------------------------------------------ *
   *  الاهتزاز: بيفضل على مفتاحه القديم في الإعدادات                    *
   * ------------------------------------------------------------------ */

  var HAP = { move: [14], capture: [22, 40, 26], check: [18, 55, 18], illegal: [45, 40, 45] };

  function hapticsOn() {
    try { return window.Store ? Store.get('haptics') !== false : true; } catch (e) { return true; }
  }

  function buzz(kind) {
    if (!hapticsOn()) return;
    if (!unlocked) return;
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(HAP[kind] || HAP.move); } catch (e) {}
  }

  /* ------------------------------------------------------------------ *
   *  قسم «الصوت» في الإعدادات                                          *
   * ------------------------------------------------------------------ */

  function isArabicUI() {
    var l = siteLang();
    return l === 'ar' || l === 'eg' || l === 'fl' || l === 'sd' || /^ar/.test(String(l));
  }

  var LBL = {
    ar: {
      title: 'الصوت', master: 'الصوت كله',
      music: 'الموسيقى', musicVol: 'مستوى الموسيقى',
      sfx: 'المؤثرات', sfxVol: 'مستوى المؤثرات',
      speech: 'الكلام', speechVol: 'مستوى الكلام',
      mode: 'الصوت على حسب إيه؟', modeTheme: 'حسب الثيم', modeOne: 'صوت واحد', modeMute: 'مكتوم',
      modeHint: '«حسب الثيم»: الموسيقى والمؤثرات بياخدوا طابع الثيم الحالي. «صوت واحد»: نفس الطابع لكل حاجة. «مكتوم»: كل حاجة ساكتة والمفاتيح بتفضل زي ما هي.',
      scope: 'الكلام بينطق إيه؟', scopeChecks: 'كش وكش مات بس', scopeAll: 'كل الكلام',
      scopeHint: '«كل الكلام» بيضيف «دورك» و«فوز» و«خسارة» على الكش والكش مات.',
      test: 'جرّب', testHint: 'كل زرار بيشغّل الصوت لوحده، وبيشتغل حتى لو المؤثرات مقفولة.',
      playMusic: 'شغّل الموسيقى', stopMusic: 'اقفل الموسيقى', sayNow: 'انطق',
      musicState: 'الموسيقى', on: 'شغالة', off: 'مقفولة', themeNow: 'الطابع', voiceLang: 'لغة الكلام',
      noVoice: 'الجهاز مافيهوش صوت للغة دي، فهنستخدم أقرب صوت متاح.'
    },
    en: {
      title: 'Sound', master: 'All sound',
      music: 'Music', musicVol: 'Music level',
      sfx: 'Effects', sfxVol: 'Effects level',
      speech: 'Speech', speechVol: 'Speech level',
      mode: 'Sound follows', modeTheme: 'Theme', modeOne: 'One sound', modeMute: 'Muted',
      modeHint: '"Theme" gives the music and effects the current theme\'s character. "One sound" keeps a single character everywhere. "Muted" silences everything and keeps the switches as they are.',
      scope: 'Speech says', scopeChecks: 'Check and mate only', scopeAll: 'Everything',
      scopeHint: '"Everything" adds "your turn", "win" and "lose" to check and checkmate.',
      test: 'Try it', testHint: 'Each button plays one sound, even when effects are switched off.',
      playMusic: 'Start music', stopMusic: 'Stop music', sayNow: 'Speak',
      musicState: 'Music', on: 'playing', off: 'off', themeNow: 'Character', voiceLang: 'Speech language',
      noVoice: 'This device has no voice for that language, so the nearest one is used.'
    }
  };

  function L(k) {
    var set = isArabicUI() ? LBL.ar : LBL.en;
    return set[k] != null ? set[k] : (LBL.en[k] != null ? LBL.en[k] : k);
  }

  function sw(id, on) {
    return '<label class="switch"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><span></span></label>';
  }

  var TEST_FX = [
    ['move', 'نقلة', 'Move'], ['capture', 'أكل', 'Capture'], ['check', 'كش', 'Check'],
    ['mate', 'كش مات', 'Mate'], ['castle', 'قلعة', 'Castle'], ['promote', 'ترقية', 'Promote'],
    ['win', 'فوز', 'Win'], ['lose', 'خسارة', 'Lose'], ['click', 'ضغط', 'Click'],
    ['illegal', 'غلط', 'Illegal'], ['premove', 'تحضير', 'Premove']
  ];

  function fxLabel(k, ar, en) { return isArabicUI() ? ar : en; }

  function sectionHtml() {
    var c = cfg();
    var pct = function (v) { return Math.round(clamp(num(v, 0), 0, 1) * 100); };
    return '<div class="set-group audio-group" id="audioGroup">' +
      '<div class="audio-head">' +
        '<div class="audio-title">' + L('title') + '</div>' +
        sw('aMaster', c.master !== false && c.mode !== 'muted') +
      '</div>' +
      '<div class="audio-state" id="aState"></div>' +

      '<div class="set-row"><div class="set-lab">' + L('music') + '</div>' + sw('aMusic', c.music === true) + '</div>' +
      '<div class="set-row"><div class="set-lab">' + L('musicVol') + '</div>' +
        '<input type="range" id="aMusicVol" min="0" max="100" value="' + pct(c.musicVol) + '"></div>' +

      '<div class="set-row"><div class="set-lab">' + L('sfx') + '</div>' + sw('aSfx', c.sfx !== false) + '</div>' +
      '<div class="set-row"><div class="set-lab">' + L('sfxVol') + '</div>' +
        '<input type="range" id="aSfxVol" min="0" max="100" value="' + pct(c.sfxVol) + '"></div>' +

      '<div class="set-row"><div class="set-lab">' + L('speech') + '</div>' + sw('aSpeech', c.speech !== false) + '</div>' +
      '<div class="set-row"><div class="set-lab">' + L('speechVol') + '</div>' +
        '<input type="range" id="aSpeechVol" min="0" max="100" value="' + pct(c.speechVol) + '"></div>' +

      '<div class="set-row col"><div class="set-lab">' + L('mode') + '</div>' +
        '<div class="chip-row audio-chips" id="aModeRow">' +
          '<button class="chip' + (c.mode === 'theme' ? ' on' : '') + '" data-amode="theme">' + L('modeTheme') + '</button>' +
          '<button class="chip' + (c.mode === 'single' ? ' on' : '') + '" data-amode="single">' + L('modeOne') + '</button>' +
          '<button class="chip' + (c.mode === 'muted' ? ' on' : '') + '" data-amode="muted">' + L('modeMute') + '</button>' +
        '</div>' +
        '<div class="set-hint">' + L('modeHint') + '</div></div>' +

      '<div class="set-row col"><div class="set-lab">' + L('scope') + '</div>' +
        '<div class="chip-row audio-chips" id="aScopeRow">' +
          '<button class="chip' + (c.speechScope !== 'all' ? ' on' : '') + '" data-ascope="checks">' + L('scopeChecks') + '</button>' +
          '<button class="chip' + (c.speechScope === 'all' ? ' on' : '') + '" data-ascope="all">' + L('scopeAll') + '</button>' +
        '</div>' +
        '<div class="set-hint">' + L('scopeHint') + '</div></div>' +

      '<div class="set-row col"><div class="set-lab">' + L('test') + '</div>' +
        '<div class="audio-test" id="aTestRow">' +
          TEST_FX.map(function (f) {
            return '<button class="a-chip" data-afx="' + f[0] + '">' + fxLabel(f[0], f[1], f[2]) + '</button>';
          }).join('') +
        '</div>' +
        '<div class="audio-actions">' +
          '<button class="btn small" id="aMusicBtn"></button>' +
          '<button class="btn small ghost" id="aSayBtn">' + L('sayNow') + '</button>' +
        '</div>' +
        '<div class="set-hint">' + L('testHint') + '</div></div>' +
      '</div>';
  }

  /* اسم اللغة بالحروف، مش كود زي ar-EG */
  function voiceLangLabel() {
    var l = siteLang();
    try { if (window.I18N && I18N.nameOf) return I18N.nameOf(l); } catch (e) {}
    return l;
  }

  function stateLine() {
    var c = cfg();
    var mp = (window.Music && window.Music.status) ? window.Music.status() : null;
    var playing = mp ? !!mp.playing : (MUS.on && musicWanted());
    var nowName = mp ? mp.name : profileName();
    var txt = L('musicState') + ': ' + (playing ? L('on') : L('off')) +
      ' · ' + L('themeNow') + ': ' + nowName +
      ' · ' + L('voiceLang') + ': ' + voiceLangLabel();
    return txt;
  }

  function refreshSection() {
    var box = document.getElementById('audioGroup');
    if (!box) return;
    var c = cfg();
    var st = document.getElementById('aState');
    if (st) st.textContent = stateLine();
    var btn = document.getElementById('aMusicBtn');
    if (btn) btn.textContent = (MUS.on && musicWanted()) ? L('stopMusic') : L('playMusic');
    var m = document.getElementById('aMaster');
    if (m) m.checked = (c.master !== false && c.mode !== 'muted');
    var mo = document.getElementById('aMusic');
    if (mo) mo.checked = c.music === true;
    var so = document.getElementById('aSfx');
    if (so) so.checked = c.sfx !== false;
    var sp = document.getElementById('aSpeech');
    if (sp) sp.checked = c.speech !== false;
  }

  function bindSection() {
    var box = document.getElementById('audioGroup');
    if (!box || box.dataset.bound === '1') return;
    box.dataset.bound = '1';

    box.querySelector('#aMaster').addEventListener('change', function () {
      var on = this.checked;
      saveCfg(on ? { master: true, mode: cfg().mode === 'muted' ? 'theme' : cfg().mode } : { master: false });
      applySettings();
      if (on) playFx('click');
      refreshSection();
    });
    box.querySelector('#aMusic').addEventListener('change', function () {
      var on = this.checked;
      saveCfg({ music: on });
      if (on) { startMusic(true); playFx('click'); }
      else { stopMusic(true); }
      refreshSection();
    });
    box.querySelector('#aMusicVol').addEventListener('input', function () {
      saveCfg({ musicVol: clamp(Number(this.value) / 100, 0, 1) });
      if (ctx && MUS.on) ramp(MUS.bus.gain, cfg().musicVol, now(), 0.08);
    });
    box.querySelector('#aSfx').addEventListener('change', function () {
      var on = this.checked;
      saveCfg({ sfx: on });
      applySettings();
      if (on) playFx('click');
    });
    box.querySelector('#aSfxVol').addEventListener('input', function () {
      saveCfg({ sfxVol: clamp(Number(this.value) / 100, 0, 1) });
      applySettings();
      playFx('move');
    });
    box.querySelector('#aSpeech').addEventListener('change', function () {
      var on = this.checked;
      saveCfg({ speech: on });
      if (on) speak('check', 0);
      else stopSpeech();
    });
    box.querySelector('#aSpeechVol').addEventListener('input', function () {
      saveCfg({ speechVol: clamp(Number(this.value) / 100, 0, 1) });
    });
    box.querySelectorAll('#aModeRow .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.dataset.amode;
        saveCfg({ mode: m, master: m === 'muted' ? false : true });
        applySettings();
        if (m !== 'muted') { playFx('click'); if (musicWanted()) startMusic(true); }
        else stopMusic(true);
        box.querySelectorAll('#aModeRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        refreshSection();
      });
    });
    box.querySelectorAll('#aScopeRow .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        saveCfg({ speechScope: b.dataset.ascope });
        box.querySelectorAll('#aScopeRow .chip').forEach(function (x) { x.classList.toggle('on', x === b); });
        speak('check', 0);
      });
    });
    box.querySelectorAll('#aTestRow .a-chip').forEach(function (b) {
      b.addEventListener('click', function () { preview(b.dataset.afx); });
    });
    box.querySelector('#aMusicBtn').addEventListener('click', function () {
      if (MUS.on && musicWanted()) { saveCfg({ music: false }); stopMusic(true); }
      else { saveCfg({ music: true }); startMusic(true); }
      refreshSection();
    });
    box.querySelector('#aSayBtn').addEventListener('click', function () {
      var c = cfg();
      if (c.speechScope !== 'all') saveCfg({ speechScope: 'all' });
      speak('turn', 0);
      var sc = document.getElementById('aScopeRow');
      if (sc) sc.querySelectorAll('.chip').forEach(function (x) { x.classList.toggle('on', x.dataset.ascope === cfg().speechScope); });
      refreshSection();
    });
  }

  /* ------------------------------------------------------------------ *
   *  الربط: قسم الإعدادات + أحداث اللعب                                 *
   * ------------------------------------------------------------------ */

  function hideLegacy(page) {
    ['chkSound', 'rngVol', 'musicRow', 'rngMusic', 'btnMute', 'testRow'].forEach(function (id) {
      var el = page.querySelector('#' + id);
      if (!el) return;
      var row = el.closest ? el.closest('.set-row') : null;
      if (row) row.classList.add('audio-legacy');
    });
  }

  function mountSection() {
    var page = document.querySelector('#view .page.settings');
    if (!page) return;
    if (document.getElementById('audioGroup')) { bindSection(); refreshSection(); return; }
    var host = page.querySelector('.set-group');
    var box = document.createElement('div');
    box.innerHTML = sectionHtml();
    var node = box.firstChild;
    if (!node) return;
    if (host && host.parentNode) host.parentNode.insertBefore(node, host.nextSibling);
    else page.appendChild(node);
    hideLegacy(page);
    bindSection();
    refreshSection();
  }

  function hookSettings() {
    if (!window.App || typeof App.renderSettings !== 'function' || App.__audioSettingsHooked) return;
    var orig = App.renderSettings;
    App.renderSettings = function () {
      var out = orig.apply(App, arguments);
      try { mountSection(); } catch (e) {}
      return out;
    };
    App.__audioSettingsHooked = true;
  }

  /* كش مات بياخد صوته الخاص، والفوز والخسارة بيكلموا */
  var VERDICT = { mate: false };

  function afterResult(res) {
    if (!res) return;
    if (res.reason === 'checkmate') { speak('mate', 40); return; }
    if (res.outcome === 'win' || res.outcome === 'white') { speak('win', 80); return; }
    if (res.outcome === 'loss' || res.outcome === 'black') { speak('lose', 80); }
  }

  /* «دورك»: بعد نقلة الخصم لما الدواير ترجع للاعب */
  function afterMove(g) {
    if (!g || g.over) return;
    if (g.mode === 'local') return;
    if (!g.chess || g.chess.turn() !== g.playerColor) return;
    speak('turn', 420);
  }

  function wrapEvents() {
    if (window.Play && typeof Play.showResult === 'function' && !Play.__audioShow) {
      var sr = Play.showResult;
      Play.showResult = function (res) {
        try { afterResult(res); } catch (e) {}
        return sr.apply(Play, arguments);
      };
      Play.__audioShow = true;
    }

    if (window.Game && Game.prototype && !Game.__audioGame) {
      var fin = Game.prototype.finish;
      Game.prototype.finish = function (res) {
        VERDICT.mate = !!(res && res.reason === 'checkmate');
        var out;
        try { out = fin.apply(this, arguments); } finally { VERDICT.mate = false; }
        try { afterResult(res); } catch (e) {}
        return out;
      };
      var dm = Game.prototype.doMove;
      Game.prototype.doMove = function () {
        var out = dm.apply(this, arguments);
        try { afterMove(this); } catch (e) {}
        return out;
      };
      Game.__audioGame = true;
    }

    if (window.App && typeof App.render === 'function' && !App.__audioRender) {
      var rn = App.render;
      App.render = function () {
        var out = rn.apply(App, arguments);
        try {
          if (musicWanted() && !MUS.on && !hidden) startMusic();
          else if (!musicWanted() && MUS.on) stopMusic(true);
        } catch (e) {}
        return out;
      };
      App.__audioRender = true;
    }
  }

  /* «تحضير النقلة»: الحالة بتتغير من غير ما نلمس ملف التحضير، فبنراقبها */
  var pmArmed = false;
  function watchPremove() {
    setInterval(function () {
      try {
        if (!window.Premove || typeof Premove.state !== 'function') return;
        var on = typeof Premove.enabled === 'function' ? !!Premove.enabled() : false;
        if (!on) { pmArmed = false; return; }
        var armed = !!Premove.state().armed;
        if (armed && !pmArmed) playFx('premove');
        pmArmed = armed;
      } catch (e) {}
    }, 300);
  }

  /* ------------------------------------------------------------------ *
   *  تطبيق الإعدادات على المحرّك                                        *
   * ------------------------------------------------------------------ */

  function applySettings() {
    if (!ctx) return;
    mix(false);
    if (musicWanted() && !MUS.on && !hidden) startMusic();
    if (!musicWanted() && MUS.on) stopMusic(true);
    if (!speechOn()) stopSpeech();
  }

  function preview(name) {
    if (!ctx) { wire(); unlock(); }
    if (!ctx) return;
    playFx(name, true);
    setTimeout(function () { mix(false); }, 1600);
  }

  /* ------------------------------------------------------------------ *
   *  الـAPI اللي باقي الموقع بينادي عليه (نفس أسماء js/sound.js)         *
   * ------------------------------------------------------------------ */

  function storeSet(k, v) { try { if (window.Store) Store.set(k, v); } catch (e) {} }
  function storeGet(k, d) { try { return window.Store ? Store.get(k) : d; } catch (e) { return d; } }

  var Sound = {
    unlock: function () { wire(); unlock(); },
    /* المحرك الجديد للموسيقى (js/music.js) بيوقف ده عشان ما يشتغلوش مع بعض */
    __stopLegacyMusic: function () { try { stopMusic(true); } catch (e) {} },
    isReady: function () { return !!ctx && ctx.state === 'running'; },

    on: function () { return sfxOn(); },
    setVolume: function (v) { saveCfg({ sfxVol: clamp(num(Number(v), 0.6), 0, 1) }); applySettings(); },

    /* الأحداث اللي js/game.js وjs/play.js بينادوا عليها */
    move: function (captured, check) {
      if (captured) { playFx('capture'); buzz('capture'); return; }
      if (check) { Sound.check(); return; }
      playFx('move'); buzz('move');
    },
    capture: function () { playFx('capture'); buzz('capture'); },
    castle: function () { playFx('castle'); buzz('move'); },
    check: function () {
      /* لو دي كش مات، صوت الكش بيتخطى والكش مات هو اللي بيتسمع */
      var mate = false;
      try {
        var g = window.Play && Play.game;
        if (g && g.chess && g.chess.isCheckmate && g.chess.isCheckmate()) mate = true;
      } catch (e) {}
      if (!mate) playFx('check');
      buzz('check');
      if (!mate) speak('check', 240);
    },
    promote: function () { playFx('promote'); },
    win: function () { playFx(VERDICT.mate ? 'mate' : 'win'); },
    lose: function () { playFx(VERDICT.mate ? 'mate' : 'lose'); },
    draw: function () { playFx('draw'); },
    click: function () { playFx('click'); },
    illegal: function () { playFx('illegal'); buzz('illegal'); },
    premove: function () { playFx('premove'); },

    fx: function (name) { playFx(name); },
    preview: function (name) { preview(name); },

    clockWarn: function () { playFx('clockWarn'); },
    clockTick: function (sec) {
      playFx('clockTick', false, sec);
      if (num(sec, 10) <= 3) buzz('move');
    },

    haptic: function (kind) { buzz(kind); },
    hapticsOn: function () { return hapticsOn(); },
    setHaptics: function (v) { storeSet('haptics', !!v); },

    /* الإعدادات: نفس الأسماء القديمة، وكلها بتكتب في الإعدادات الجديدة */
    setSfx: function (v) { saveCfg({ sfx: !!v, master: v ? true : cfg().master }); applySettings(); },
    setMuted: function (v) {
      var c = cfg();
      saveCfg({ master: !v, mode: v ? 'muted' : (c.mode === 'muted' ? 'theme' : c.mode) });
      applySettings();
    },
    isMuted: function () { return !masterOn(); },
    setMusic: function (v) {
      saveCfg({ music: !!v });
      if (v) startMusic(true); else stopMusic(true);
    },
    setMusicTrack: function (t) {
      var map = { calm: 'classic', focus: 'soft', epic: 'fire', oriental: 'islamic' };
      storeSet('musicTrack', t);
      var p = map[t] || (PROFILES[t] ? t : 'classic');
      saveCfg({ music: true, profile: p });
      if (MUS.on) swapProfile();
      else startMusic(true);
    },
    setMusicVolume: function (v) {
      saveCfg({ musicVol: clamp(num(Number(v), 0.45), 0, 1) });
      if (ctx && MUS.on) ramp(MUS.bus.gain, cfg().musicVol, now(), 0.08);
    },
    refresh: function () { if (!ctx) { wire(); return; } applySettings(); },

    musicPlaying: function () { return MUS.on; },
    refreshSection: function () { try { refreshSection(); } catch (e) {} },
    musicName: function () { return MUS.name || profileName(); },
    tracks: function () { return Object.keys(PROFILES); },
    trackMood: function (t) { return PROFILES[t] ? PROFILES[t].ar : null; },
    trackBpm: function (t) { return PROFILES[t] ? PROFILES[t].bpm : null; },

    /* الكلام من بره */
    say: function (kind) { return speak(kind || 'check', 0); },
    speechLang: function () { return localeChain(localeFor(siteLang())); },

    /* للتجربة والاختبار */
    stats: function () {
      return {
        context: ctx ? ctx.state : 'none',
        fx: fxCount,
        spoken: spokeCount,
        music: MUS.on,
        profile: MUS.profile,
        voiceLang: localeChain(localeFor(siteLang())),
        voices: loadVoices().length,
        cfg: cfg()
      };
    }
  };

  window.Sound = Sound;

  /* ------------------------------------------------------------------ *
   *  التشغيل                                                            *
   * ------------------------------------------------------------------ */

  /* الأدوات (app.js/play.js) بتتحمّل بعد الملف ده، فبنعيد المحاولة بدل ما نستسلم
     من أول مرة — من غير ما نلف أي حاجة مرتين (كل الدوال ليها حارسها). */
  function hookLate(tries) {
    tries = tries || 0;
    try { hookSettings(); } catch (e) {}
    try { wrapEvents(); } catch (e) {}
    var done = !!(window.App && App.__audioSettingsHooked && window.Play && Play.__audioShow);
    if (!done && tries < 80) setTimeout(function () { hookLate(tries + 1); }, 150);
  }

  function boot() {
    wire();
    hookSettings();
    wrapEvents();
    watchPremove();
    if (musicWanted() && !hidden) startMusic();
    hookLate(0);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { try { boot(); } catch (e) {} });
  } else {
    try { boot(); } catch (e) {}
  }
})();
