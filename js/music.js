/* ============================================================================
   MUSIC (js/music.js) — قسم «الموسيقى» في الإعدادات ومحرّك التراكات.

   المشكلة اللي الملف ده بيحلها: الموسيقى كانت بتتبع الثيم، فمكانش فيه طريقة
   يختار بيها اللاعب اللحن اللي يعجبه. دلوقتي فيه قائمة تراكات واضحة، كل واحد
   بلحن مختلف فعلاً (مقام، سرعة، آلات، وإيقاع مختلفين)، وجنب كل واحد زرار
   «اسمع» بيشغّله فورًا من غير ما يتحفظ، والاختيار نفسه بيتحفظ في Store.

   كل الأصوات مولّدة بالـWeb Audio (مفيش أي ملف صوت ولا طلب نت)، والـ
   AudioContext مابيتفتحش غير بعد أول لمسة من اللاعب.

   الملف ده بيشتغل لوحده: بياخد على عاتقه تشغيل الموسيقى كلها، وبيوقف محرّك
   الموسيقى القديم اللي في js/audio.js (اللي كان بيتبع الثيم) من غير ما يلمس
   المؤثرات ولا الكلام ولا باقي الملفات.

   التراكات الجديدة (عشرة، بأسماء ووصف عربي) في data/music-tracks.js — الملف ده
   بيقراها وبيضيفها على السبعة اللي تحت، فزيادة تراك = سطر في ملف البيانات بس.
   كل تراك جديد بياخد نفس المسار: نفس الناقلة، نفس مفتاح الموسيقى، نفس «كتم
   الكل»، ونفس زرار «اسمع» (معاينة قصيرة بتقف لوحدها بعد لفة واحدة).
   ============================================================================ */
(function () {
  'use strict';

  var AC = window.AudioContext || window.webkitAudioContext;

  /* ------------------------------------------------------------------ *
   *  أدوات صغيرة                                                        *
   * ------------------------------------------------------------------ */

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function num(v, d) { return (typeof v === 'number' && isFinite(v)) ? v : d; }
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function storeGet(k, d) { try { return window.Store ? Store.get(k) : d; } catch (e) { return d; } }
  function storeSet(k, v) { try { if (window.Store) Store.set(k, v); } catch (e) {} }
  function T(k, params) {
    try { return window.I18N ? I18N.t(k, params) : k; } catch (e) { return k; }
  }

  /* إعدادات الصوت المشتركة (نفس المفتاح اللي js/audio.js بيقرا منه) */
  function audioCfg() {
    var raw = storeGet('audio', null);
    return (raw && typeof raw === 'object') ? raw : {};
  }

  /* ------------------------------------------------------------------ *
   *  المقامات والكوردات                                                 *
   * ------------------------------------------------------------------ */

  var SCALE = {
    major: [0, 2, 4, 5, 7, 9, 11],
    minor: [0, 2, 3, 5, 7, 8, 10],
    dorian: [0, 2, 3, 5, 7, 9, 10],
    hijaz: [0, 1, 4, 5, 7, 8, 10],
    penta: [0, 2, 4, 7, 9],
    bayati: [0, 1, 3, 5, 7, 8, 10],
    locrian: [0, 1, 3, 5, 6, 8, 10],
    whole: [0, 2, 4, 6, 8, 10]
  };

  /* فواصل الكورد من جذره */
  var QUAL = {
    maj: [0, 4, 7],
    min: [0, 3, 7],
    open: [0, 7, 12],
    sus: [0, 5, 7],
    maj7: [0, 4, 7, 11],
    min7: [0, 3, 7, 10],
    dom7: [0, 4, 7, 10]
  };

  /* ------------------------------------------------------------------ *
   *  التراكات: سبع تراكات، كل واحد بمقام وسرعة وآلات وإيقاع مختلفين      *
   *                                                                     *
   *  mel: خانة (٠..٦٣) -> [درجة في المقام نسبة لجذر الكورد، طول بالنوار] *
   *  arp: نمط أربيجيو بيتكرر على كل خانة ١٦                      *
   *  bass: ١٦ خانة -> [درجة، طول]                                       *
   *  drums: اسم الآلة -> ١٦ خانة ('x' = ضربة)                           *
   * ------------------------------------------------------------------ */

  var TRACKS = [
    {
      id: 'calm', name: 'music.calm', mood: 'music.m.calm',
      bpm: 66, root: 60, scale: SCALE.major, bars: 4,
      chords: [0, 5, 3, 4], quals: ['maj', 'min', 'maj', 'maj'],
      pad: { voice: 'warm', level: 0.075, oct: 0, voices: [0, 2, 4] },
      lead: { voice: 'piano', level: 0.16, oct: 0 },
      reverb: 0.34,
      mel: {
        0: [2, 3], 3: [4, 3], 6: [4, 2], 8: [7, 4], 12: [4, 2], 14: [2, 2],
        16: [4, 3], 19: [2, 3], 22: [0, 4], 26: [4, 2], 28: [2, 2],
        32: [2, 3], 35: [4, 3], 38: [7, 4], 42: [4, 2], 44: [2, 2],
        48: [4, 3], 51: [2, 3], 54: [7, 4], 58: [4, 4]
      },
      bass: { 0: [0, 6], 8: [4, 4] },
      drums: null
    },
    {
      id: 'focus', name: 'music.focus', mood: 'music.m.focus',
      bpm: 100, root: 57, scale: SCALE.dorian, bars: 4,
      chords: [0, 0, 3, 4], quals: ['min', 'min', 'maj', 'maj'],
      pad: { voice: 'warm', level: 0.05, oct: -1, voices: [0, 2, 4] },
      lead: { voice: 'bell', level: 0.1, oct: 0 },
      arp: { voice: 'pluck', level: 0.055, oct: 1, pattern: [0, 2, 4, 7, 4, 2] },
      reverb: 0.16,
      mel: {
        0: [7, 4], 6: [4, 2], 8: [7, 4], 16: [9, 6], 24: [7, 4],
        32: [4, 4], 40: [7, 4], 48: [9, 6], 56: [7, 8]
      },
      bass: { 0: [0, 4], 8: [0, 4] },
      drums: { kick: 'x.......x.......', hat: '..x...x...x...x.' }
    },
    {
      id: 'epic', name: 'music.epic', mood: 'music.m.epic',
      bpm: 88, root: 62, scale: SCALE.minor, bars: 4,
      chords: [0, 5, 3, 4], quals: ['min', 'maj', 'maj', 'maj'],
      pad: { voice: 'strings', level: 0.1, oct: -1, voices: [0, 2, 4] },
      lead: { voice: 'brass', level: 0.13, oct: 0 },
      reverb: 0.3,
      mel: {
        0: [0, 2], 2: [2, 2], 4: [4, 2], 6: [7, 4], 10: [4, 2], 12: [2, 2],
        16: [4, 4], 20: [2, 2], 22: [4, 2], 24: [7, 6],
        32: [4, 2], 34: [2, 2], 36: [0, 4], 40: [4, 4], 44: [2, 2],
        48: [2, 2], 50: [4, 2], 52: [7, 8]
      },
      bass: { 0: [0, 4], 6: [0, 2], 8: [0, 4], 12: [4, 2] },
      drums: { kick: 'x.....x.x.....x.', snare: '....x.......x...' }
    },
    {
      id: 'oriental', name: 'music.oriental', mood: 'music.m.oriental',
      bpm: 96, root: 62, scale: SCALE.hijaz, bars: 4,
      chords: [0, 0, 3, 0], quals: ['open', 'open', 'min', 'open'],
      pad: { voice: 'strings', level: 0.055, oct: -1, voices: [0, 1, 2] },
      lead: { voice: 'oud', level: 0.16, oct: 0, grace: 0.06 },
      reverb: 0.26,
      mel: {
        0: [0, 2], 2: [1, 1], 3: [2, 2], 6: [1, 1], 7: [0, 3], 10: [-1, 2], 12: [0, 4],
        16: [4, 2], 18: [3, 2], 20: [2, 2], 22: [1, 2], 24: [0, 6],
        32: [0, 2], 34: [2, 2], 36: [3, 2], 38: [4, 2], 40: [3, 2], 42: [2, 2], 44: [1, 4],
        48: [0, 2], 50: [1, 2], 52: [2, 2], 54: [0, 6]
      },
      bass: { 0: [0, 12] },
      drums: { doum: 'x.....x.x.....x.', tek: '...x..x..x..x..x' }
    },
    {
      id: 'deep', name: 'music.deep', mood: 'music.m.deep',
      bpm: 60, root: 57, scale: SCALE.minor, bars: 4,
      chords: [0, 3, 5, 4], quals: ['min', 'min', 'maj', 'maj'],
      pad: { voice: 'strings', level: 0.095, oct: -1, voices: [0, 2, 4] },
      lead: { voice: 'piano', level: 0.15, oct: 0 },
      reverb: 0.46,
      mel: {
        0: [4, 6], 8: [2, 4], 12: [0, 8],
        16: [4, 6], 24: [2, 6],
        32: [2, 4], 36: [4, 4], 40: [7, 8],
        48: [4, 4], 52: [2, 4], 56: [0, 10]
      },
      bass: { 0: [0, 12] },
      drums: null
    },
    {
      id: 'rush', name: 'music.rush', mood: 'music.m.rush',
      bpm: 136, root: 52, scale: SCALE.minor, bars: 4,
      chords: [0, 5, 3, 4], quals: ['min', 'maj', 'maj', 'maj'],
      pad: { voice: 'warm', level: 0.04, oct: 0, voices: [0, 2, 4] },
      lead: { voice: 'chip', level: 0.075, oct: 2 },
      arp: { voice: 'pluck', level: 0.05, oct: 1, pattern: [0, 4, 7, 4, 2, 4, 7, 4] },
      reverb: 0.1,
      mel: {
        0: [7, 1], 2: [7, 1], 3: [4, 1], 6: [7, 1], 8: [9, 1], 10: [7, 1], 11: [4, 1], 14: [2, 1],
        16: [7, 1], 18: [7, 1], 19: [4, 1], 22: [9, 1], 24: [7, 1], 26: [4, 1], 27: [2, 1], 30: [0, 1],
        32: [4, 1], 34: [4, 1], 35: [2, 1], 38: [4, 1], 40: [7, 1], 42: [4, 1], 43: [2, 1], 46: [4, 1],
        48: [2, 1], 50: [2, 1], 51: [0, 1], 54: [2, 1], 56: [7, 1], 58: [9, 1], 59: [7, 1], 62: [4, 1]
      },
      bass: { 0: [0, 2], 4: [0, 2], 8: [0, 2], 12: [0, 2] },
      drums: { kick: 'x..x....x..x....', snare: '....x.......x...', hat: '..x.x.x.x.x.x.x.' }
    },
    {
      id: 'night', name: 'music.night', mood: 'music.m.night',
      bpm: 76, root: 53, scale: SCALE.major, bars: 4,
      chords: [0, 5, 3, 4], quals: ['maj7', 'min7', 'maj7', 'dom7'],
      pad: { voice: 'warm', level: 0.06, oct: 0, voices: [0, 2, 4, 6] },
      lead: { voice: 'epiano', level: 0.13, oct: 0 },
      reverb: 0.32,
      mel: {
        0: [4, 2], 3: [2, 2], 6: [4, 2], 8: [7, 4], 12: [4, 2], 14: [2, 2],
        16: [4, 2], 19: [2, 2], 22: [0, 2], 24: [4, 4],
        32: [2, 2], 35: [4, 2], 38: [7, 2], 40: [4, 4],
        48: [4, 2], 51: [2, 2], 54: [7, 4], 58: [4, 4]
      },
      bass: { 0: [0, 3], 4: [2, 2], 8: [4, 3], 12: [2, 2] },
      drums: { kick: 'x.........x.....', rim: '....x.......x...', hat: '..x...x...x...x.' }
    }
  ];

  /* ------------------------------------------------------------------ *
   *  التراكات الجديدة: data/music-tracks.js                               *
   *                                                                     *
   *  الملف ده بيوصّل window.MUSIC_TRACKS_V2 = { tracks: [...] } بنفس شكل  *
   *  التراكات اللي فوق، بس المقام مكتوب بالاسم (scale: 'bayati') مش       *
   *  بالفواصل. أي تراك id بتاعه مكرر بيتخطى، فمفيش ازدواج.               *
   * ------------------------------------------------------------------ */

  function normTrack(src) {
    var tr = {}, k;
    for (k in src) {
      if (Object.prototype.hasOwnProperty.call(src, k)) tr[k] = src[k];
    }
    tr.scale = SCALE[src.scale] || SCALE.minor;
    if (!(tr.bpm > 0)) tr.bpm = 90;
    if (!(tr.bars > 0)) tr.bars = 4;
    return tr;
  }

  function addExtraTracks() {
    var pack = window.MUSIC_TRACKS_V2;
    var list = (pack && pack.tracks) || [];
    var have = {}, i;
    for (i = 0; i < TRACKS.length; i++) have[TRACKS[i].id] = 1;
    for (i = 0; i < list.length; i++) {
      var src = list[i];
      if (!src || !src.id || have[src.id]) continue;
      var tr = normTrack(src);
      have[tr.id] = 1;
      TRACKS.push(tr);
    }
  }
  addExtraTracks();

  var BY_ID = {};
  for (var ti = 0; ti < TRACKS.length; ti++) BY_ID[TRACKS[ti].id] = TRACKS[ti];
  var DEFAULT_ID = 'calm';

  /* اسم/وصف التراك: التراكات القديمة مفاتيح i18n، والجديدة {ar, en} */
  var AR_LANGS = { ar: 1, eg: 1, fl: 1, sd: 1, lb: 1, sy: 1, ma: 1, sa: 1, kw: 1, jo: 1 };
  function label(v) {
    if (v == null) return '';
    if (typeof v === 'string') return T(v);
    var l = 'ar';
    try { if (window.I18N && I18N.getLang) l = I18N.getLang() || 'ar'; } catch (e) {}
    var ar = AR_LANGS[l] === 1;
    return (ar ? (v.ar || v.en) : (v.en || v.ar)) || '';
  }

  /* ------------------------------------------------------------------ *
   *  الرسمة: context + ناقلة الموسيقى + صدى خفيف                        *
   * ------------------------------------------------------------------ */

  var ctx = null, bus = null, comp = null, verbIn = null, verbOut = null, verbNode = null;
  var live = 0;          /* كام صوت شغال دلوقتي — للاختبار */

  function impulse(seconds) {
    var rate = ctx.sampleRate, len = Math.max(1, Math.floor(rate * seconds));
    var buf = ctx.createBuffer(2, len, rate);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = 0; i < len; i++) {
        var k = i / len;
        d[i] = (Math.random() * 2 - 1) * Math.pow(1 - k, 2.6);
      }
    }
    return buf;
  }

  function build() {
    if (ctx || !AC) return ctx;
    try { ctx = new AC(); } catch (e) { return null; }
    comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 12;
    comp.ratio.value = 4;
    comp.attack.value = 0.006;
    comp.release.value = 0.25;
    comp.connect(ctx.destination);

    bus = ctx.createGain();
    bus.gain.value = 0;
    bus.connect(comp);

    /* صدى بسيط بيدي إحساس المكان، من غير أي ملف */
    verbNode = ctx.createConvolver();
    verbNode.buffer = impulse(2.2);
    verbOut = ctx.createGain();
    verbOut.gain.value = 0.9;
    verbIn = ctx.createGain();
    verbIn.gain.value = 0.2;
    verbIn.connect(verbNode);
    verbNode.connect(verbOut);
    verbOut.connect(comp);
    return ctx;
  }

  function resume() {
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try { var p = ctx.resume(); if (p && p.catch) p.catch(function () {}); } catch (e) {}
    }
  }

  /* تنظيف: أول ما آخر مصدر صوت يخلص، نفصل كل عقد الصوت ده من الرسمة */
  function at(nodes) {
    var src = null, i;
    for (i = nodes.length - 1; i >= 0; i--) {
      if (nodes[i] && typeof nodes[i].stop === 'function') { src = nodes[i]; break; }
    }
    if (!src) return;
    src.onended = function () {
      for (i = 0; i < nodes.length; i++) { try { nodes[i].disconnect(); } catch (e) {} }
      live = Math.max(0, live - 1);
    };
  }

  var noiseBuf = null;

  function noiseSrc() {
    if (!noiseBuf) {
      var len = Math.floor(ctx.sampleRate * 0.6);
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      var d = noiseBuf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    var s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    return s;
  }

  /* ------------------------------------------------------------------ *
   *  الآلات                                                             *
   * ------------------------------------------------------------------ */

  function piano(freq, t, dur, gain, dest) {
    var parts = [[1, 1], [2, 0.3], [3, 0.12], [4.02, 0.05]];
    var out = [], i;
    for (i = 0; i < parts.length; i++) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine';
      o.frequency.value = freq * parts[i][0];
      var peak = Math.max(0.0002, gain * parts[i][1]);
      var tail = Math.max(0.3, dur * 1.7) / (1 + i * 0.55);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + 0.007);
      g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + tail + 0.05);
      out.push(o, g);
    }
    live++; at(out);
  }

  function epiano(freq, t, dur, gain, dest) {
    var tail = Math.max(0.4, dur * 1.5);
    var g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = Math.min(5200, freq * 9);
    var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
    o1.type = 'sine'; o2.type = 'triangle';
    o1.frequency.value = freq; o2.frequency.value = freq * 2.001;
    var g2 = ctx.createGain(); g2.gain.value = 0.22;
    var lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 4.6; lg.gain.value = gain * 0.22;
    lfo.connect(lg); lg.connect(g.gain);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
    o1.connect(lp); o2.connect(g2); g2.connect(lp);
    lp.connect(g); g.connect(dest);
    o1.start(t); o2.start(t); lfo.start(t);
    o1.stop(t + tail + 0.05); o2.stop(t + tail + 0.05); lfo.stop(t + tail + 0.05);
    live++; at([o1, o2, lfo, g2, lp, g, lg]);
  }

  function bell(freq, t, dur, gain, dest) {
    var tail = Math.max(0.5, dur * 2.2);
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 2.76;
    g2.gain.value = 0.16;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
    o.start(t); o2.start(t);
    o.stop(t + tail + 0.05); o2.stop(t + tail + 0.05);
    live++; at([o, o2, g, g2]);
  }

  function pluck(freq, t, dur, gain, dest) {
    var tail = Math.max(0.16, dur * 0.9);
    var o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.value = freq;
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(Math.min(6000, freq * 7), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(300, freq * 1.6), t + tail);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
    o.connect(lp); lp.connect(g); g.connect(dest);
    o.start(t); o.stop(t + tail + 0.04);
    live++; at([o, lp, g]);
  }

  function oud(freq, t, dur, gain, dest) {
    var tail = Math.max(0.22, dur * 1.1);
    var o = ctx.createOscillator(), o2 = ctx.createOscillator();
    var bp = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = freq;
    o2.type = 'sawtooth'; o2.frequency.value = freq * 1.004;
    g2.gain.value = 0.5;
    bp.type = 'bandpass';
    bp.frequency.value = Math.min(4200, freq * 2.6);
    bp.Q.value = 2.4;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
    o.connect(bp); o2.connect(g2); g2.connect(bp);
    bp.connect(g); g.connect(dest);
    o.start(t); o2.start(t);
    o.stop(t + tail + 0.04); o2.stop(t + tail + 0.04);
    /* نقرة الريشة */
    var n = noiseSrc(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    nf.type = 'bandpass'; nf.frequency.value = Math.min(5000, freq * 4); nf.Q.value = 1.2;
    ng.gain.setValueAtTime(gain * 0.5, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    n.connect(nf); nf.connect(ng); ng.connect(dest);
    n.start(t); n.stop(t + 0.06);
    live++; at([o, o2, g2, bp, g, n, nf, ng]);
  }

  function chip(freq, t, dur, gain, dest) {
    var tail = Math.max(0.09, dur * 0.85);
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'square'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + tail + 0.03);
    live++; at([o, g]);
  }

  function warm(freq, t, dur, gain, dest) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 1.003;
    var g2 = ctx.createGain(); g2.gain.value = 0.7;
    var a = Math.min(0.35, dur * 0.3);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + a);
    g.gain.setValueAtTime(gain, t + Math.max(a + 0.02, dur * 0.7));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
    live++; at([o, o2, g2, g]);
  }

  function strings(freq, t, dur, gain, dest) {
    var det = [-0.005, 0, 0.0055], out = [];
    var lp = ctx.createBiquadFilter(), g = ctx.createGain();
    lp.type = 'lowpass';
    lp.frequency.value = Math.min(3000, freq * 5.5);
    lp.Q.value = 0.6;
    var a = Math.min(0.5, dur * 0.32);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + a);
    g.gain.setValueAtTime(gain, t + Math.max(a + 0.05, dur * 0.72));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lp.connect(g); g.connect(dest);
    for (var i = 0; i < det.length; i++) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = freq * (1 + det[i]);
      o.connect(lp);
      o.start(t); o.stop(t + dur + 0.05);
      out.push(o);
    }
    out.push(lp, g);
    live++; at(out);
  }

  function brass(freq, t, dur, gain, dest) {
    var o = ctx.createOscillator(), o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = freq;
    o2.type = 'sawtooth'; o2.frequency.value = freq * 1.006;
    var g2 = ctx.createGain(); g2.gain.value = 0.6;
    lp.type = 'lowpass'; lp.Q.value = 1.1;
    lp.frequency.setValueAtTime(Math.max(500, freq * 1.5), t);
    lp.frequency.linearRampToValueAtTime(Math.min(4200, freq * 6), t + Math.min(0.14, dur * 0.4));
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.05);
    g.gain.setValueAtTime(gain, t + Math.max(0.1, dur * 0.65));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    var lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 5.2; lg.gain.value = freq * 0.006;
    lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
    o.connect(lp); o2.connect(g2); g2.connect(lp);
    lp.connect(g); g.connect(dest);
    o.start(t); o2.start(t); lfo.start(t);
    o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05); lfo.stop(t + dur + 0.05);
    live++; at([o, o2, g2, lp, g, lfo, lg]);
  }

  function sub(freq, t, dur, gain, dest) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + 0.04);
    live++; at([o, g]);
  }

  /* طبول الجلد: نفس الفكرة (ساين بيهبط) بأرقام مختلفة لكل واحد */
  var MEMBRANE = {
    kick: { f0: 130, f1: 52, glide: 0.16, dec: 0.24, nz: 320, nzG: 0.4, nzDec: 0.06 },
    doum: { f0: 110, f1: 48, glide: 0.16, dec: 0.34, nz: 320, nzG: 0.4, nzDec: 0.06 },
    taiko: { f0: 96, f1: 42, glide: 0.3, dec: 0.6, nz: 220, nzG: 0.55, nzDec: 0.12 },
    tom: { f0: 178, f1: 96, glide: 0.18, dec: 0.3, nz: 480, nzG: 0.28, nzDec: 0.05 }
  };

  function hit(kind, t, gain, dest) {
    var n, f, g, o;
    var mem = MEMBRANE[kind];
    if (mem) {
      o = ctx.createOscillator(); g = ctx.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(mem.f0, t);
      o.frequency.exponentialRampToValueAtTime(mem.f1, t + mem.glide);
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + mem.dec);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + mem.dec + 0.06);
      n = noiseSrc(); f = ctx.createBiquadFilter(); var ng = ctx.createGain();
      f.type = 'lowpass'; f.frequency.value = mem.nz;
      ng.gain.setValueAtTime(gain * mem.nzG, t);
      ng.gain.exponentialRampToValueAtTime(0.0001, t + mem.nzDec);
      n.connect(f); f.connect(ng); ng.connect(dest);
      n.start(t); n.stop(t + mem.nzDec + 0.02);
      live++; at([o, g, n, f, ng]);
      return;
    }
    n = noiseSrc(); f = ctx.createBiquadFilter(); g = ctx.createGain();
    if (kind === 'snare') {
      f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.8;
      g.gain.setValueAtTime(gain * 0.85, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o = ctx.createOscillator(); var og = ctx.createGain();
      o.type = 'triangle'; o.frequency.value = 190;
      og.gain.setValueAtTime(gain * 0.5, t);
      og.gain.exponentialRampToValueAtTime(0.0001, t + 0.1);
      o.connect(og); og.connect(dest); o.start(t); o.stop(t + 0.12);
    } else if (kind === 'hat') {
      f.type = 'highpass'; f.frequency.value = 7200;
      g.gain.setValueAtTime(gain * 0.4, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    } else if (kind === 'rim') {
      f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 3;
      g.gain.setValueAtTime(gain * 0.6, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      o = ctx.createOscillator(); var og2 = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 420;
      og2.gain.setValueAtTime(gain * 0.25, t);
      og2.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
      o.connect(og2); og2.connect(dest); o.start(t); o.stop(t + 0.06);
    } else if (kind === 'clap') {
      f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = 1.1;
      g.gain.setValueAtTime(gain * 0.55, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
    } else { /* tek */
      f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 3.4;
      g.gain.setValueAtTime(gain * 0.7, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
    }
    n.connect(f); f.connect(g); g.connect(dest);
    n.start(t); n.stop(t + 0.2);
    live++; at([n, f, g]);
  }

  /* ------------------------------------------------------------------ *
   *  الحساب: درجة في المقام -> تردد، وكورد الشريط                       *
   * ------------------------------------------------------------------ */

  function degMidi(tr, d, oct) {
    var sc = tr.scale, n = sc.length;
    var o = Math.floor(d / n), i = ((d % n) + n) % n;
    return tr.root + sc[i] + 12 * (o + (oct || 0));
  }

  function chordMidi(tr, deg, iv, oct) {
    return degMidi(tr, deg, oct) + iv;
  }

  /* نَفَس: فلوت — ساين ناعم + هواء + فيبراتو خفيف */
  function flute(freq, t, dur, gain, dest) {
    var tail = Math.max(0.25, dur * 1.15);
    var o = ctx.createOscillator(), lp = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.value = freq;
    lp.type = 'lowpass'; lp.frequency.value = Math.min(6000, freq * 6); lp.Q.value = 0.5;
    var a = Math.min(0.12, tail * 0.25);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + a);
    g.gain.setValueAtTime(gain, t + Math.max(a + 0.02, tail * 0.6));
    g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
    var lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.type = 'sine'; lfo.frequency.value = 5.0; lg.gain.value = freq * 0.007;
    lfo.connect(lg); lg.connect(o.frequency);
    var n = noiseSrc(), nf = ctx.createBiquadFilter(), ng = ctx.createGain();
    nf.type = 'bandpass'; nf.frequency.value = Math.min(7000, freq * 3.2); nf.Q.value = 0.9;
    var nb = Math.min(0.3, tail * 0.5);
    ng.gain.setValueAtTime(gain * 0.14, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + nb);
    o.connect(lp); lp.connect(g); g.connect(dest);
    n.connect(nf); nf.connect(ng); ng.connect(dest);
    o.start(t); lfo.start(t); n.start(t);
    o.stop(t + tail + 0.05); lfo.stop(t + tail + 0.05); n.stop(t + nb + 0.02);
    live++; at([o, lp, g, lfo, lg, n, nf, ng]);
  }

  /* كورس: تلات مناشير مضبوطة بالعرض، هجوم بطيء ونَفَس واسع */
  function choir(freq, t, dur, gain, dest) {
    var det = [-0.006, 0, 0.007], out = [];
    var lp = ctx.createBiquadFilter(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    lp.type = 'lowpass'; lp.frequency.value = Math.min(2600, freq * 5); lp.Q.value = 0.7;
    bp.type = 'bandpass'; bp.frequency.value = 780; bp.Q.value = 0.8;
    var bpg = ctx.createGain(); bpg.gain.value = 0.35;
    var a = Math.min(0.55, dur * 0.35);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + a);
    g.gain.setValueAtTime(gain, t + Math.max(a + 0.05, dur * 0.72));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    lp.connect(g); bp.connect(bpg); bpg.connect(g); g.connect(dest);
    for (var i = 0; i < det.length; i++) {
      var o = ctx.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = freq * (1 + det[i]);
      o.connect(lp); o.connect(bp);
      o.start(t); o.stop(t + dur + 0.05);
      out.push(o);
    }
    out.push(lp, bp, bpg, g);
    live++; at(out);
  }

  /* ماريمبا: مثلث قصير + لمعة أوكتاف فوق، ديكاي سريع */
  function marimba(freq, t, dur, gain, dest) {
    var tail = Math.max(0.14, dur * 0.8);
    var o = ctx.createOscillator(), o2 = ctx.createOscillator();
    var g = ctx.createGain(), g2 = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = freq;
    o2.type = 'sine'; o2.frequency.value = freq * 4;
    g2.gain.value = 0.12;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
    g2.gain.setValueAtTime(gain * 0.12, t);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + tail * 0.4);
    o.connect(g); o2.connect(g2); g2.connect(g); g.connect(dest);
    o.start(t); o2.start(t);
    o.stop(t + tail + 0.04); o2.stop(t + tail + 0.04);
    live++; at([o, o2, g, g2]);
  }

  /* ليد إلكتروني: منشارين + فلتر برنين، الظرف بيفتح ويقفل */
  function synth(freq, t, dur, gain, dest) {
    var tail = Math.max(0.18, dur * 1.0);
    var o = ctx.createOscillator(), o2 = ctx.createOscillator();
    var lp = ctx.createBiquadFilter(), g = ctx.createGain(), g2 = ctx.createGain();
    o.type = 'sawtooth'; o.frequency.value = freq;
    o2.type = 'sawtooth'; o2.frequency.value = freq * 1.008;
    g2.gain.value = 0.5;
    lp.type = 'lowpass'; lp.Q.value = 6;
    lp.frequency.setValueAtTime(Math.min(7000, freq * 9), t);
    lp.frequency.exponentialRampToValueAtTime(Math.max(320, freq * 2.4), t + tail);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + tail);
    o.connect(lp); o2.connect(g2); g2.connect(lp);
    lp.connect(g); g.connect(dest);
    o.start(t); o2.start(t);
    o.stop(t + tail + 0.04); o2.stop(t + tail + 0.04);
    live++; at([o, o2, g2, lp, g]);
  }

  var VOICE = {
    piano: piano, epiano: epiano, bell: bell, pluck: pluck, oud: oud,
    chip: chip, warm: warm, strings: strings, brass: brass, sub: sub,
    flute: flute, choir: choir, marimba: marimba, synth: synth
  };

  function playVoice(name, midi, tm, dur, gain, dest) {
    var fn = VOICE[name] || pluck;
    if (midi < 20 || midi > 108) return;
    fn(mtof(midi), tm, dur, gain, dest);
  }

  /* ------------------------------------------------------------------ *
   *  التشغيل: خطوة خطوة (١٦ خانة في الشريط)                            *
   * ------------------------------------------------------------------ */

  var P = { id: null, preview: false, step: 0, next: 0, timer: null, ptimer: null };

  function selectedId() {
    var id = storeGet('musicTrack', DEFAULT_ID);
    return BY_ID[id] ? id : DEFAULT_ID;
  }
  function isOn() {
    var c = audioCfg();
    if (typeof c.music === 'boolean') return c.music;
    /* مفيش إعداد صوت محفوظ؟ نرجع للSwitch العام اللي صفحة الإعدادات بتكتبه،
       وإلا الموسيقى كانت بتفضل مقفولة لحد ما اللاعب يفتح الإعدادات ويشغلها بإيده. */
    return storeGet('music', true) !== false;
  }
  function volume() {
    var c = audioCfg();
    var v = (typeof c.musicVol === 'number') ? c.musicVol : num(storeGet('musicVolume', 0.4), 0.4);
    return clamp(v, 0, 1);
  }
  function isMuted() {
    try { return !!(window.Sound && Sound.isMuted && Sound.isMuted()); } catch (e) { return false; }
  }
  function targetGain() {
    if (isMuted()) return 0;
    return Math.pow(volume(), 0.85) * 0.95;
  }

  function rampTo(param, to, secs) {
    if (!ctx || !param) return;
    var tm = ctx.currentTime;
    try {
      param.cancelScheduledValues(tm);
      param.setValueAtTime(param.value, tm);
      param.linearRampToValueAtTime(to, tm + Math.max(0.02, secs));
    } catch (e) { try { param.value = to; } catch (e2) {} }
  }

  function scheduleStep(tr, s, tm, stepDur) {
    var bar = Math.floor(s / 16), local = s % 16;
    var ci = bar % tr.chords.length;
    var deg0 = tr.chords[ci];
    var qual = (tr.quals && tr.quals[ci]) || 'maj';
    var ivs = QUAL[qual] || QUAL.maj;
    var i, midi;

    /* الكورد الممتد في أول الشريط */
    if (local === 0 && tr.pad) {
      var padDur = 16 * stepDur * 0.96;
      for (i = 0; i < tr.pad.voices.length; i++) {
        var k = tr.pad.voices[i] % ivs.length;
        midi = chordMidi(tr, deg0, ivs[k], tr.pad.oct);
        playVoice(tr.pad.voice, midi, tm, padDur, tr.pad.level, bus);
      }
    }

    /* الأربيجيو */
    if (tr.arp) {
      var pat = tr.arp.pattern;
      midi = degMidi(tr, deg0 + pat[s % pat.length], tr.arp.oct);
      playVoice(tr.arp.voice, midi, tm, stepDur * 0.9, tr.arp.level, bus);
    }

    /* الباص */
    var b = tr.bass && tr.bass[local];
    if (b) {
      midi = degMidi(tr, deg0 + b[0], -1);
      sub(mtof(midi), tm, b[1] * stepDur * 0.95, 0.2, bus);
    }

    /* اللحن */
    var mel = tr.mel && tr.mel[s];
    if (mel) {
      var dur = mel[1] * stepDur * 1.08;
      midi = degMidi(tr, deg0 + mel[0], tr.lead.oct);
      if (tr.lead.grace) {
        var gm = degMidi(tr, deg0 + mel[0] - 1, tr.lead.oct);
        playVoice(tr.lead.voice, gm, Math.max(0.001, tm - tr.lead.grace), dur * 0.5, tr.lead.level * 0.45, bus);
      }
      playVoice(tr.lead.voice, midi, tm, dur, tr.lead.level, bus);
    }

    /* الإيقاع */
    if (tr.drums) {
      for (var name in tr.drums) {
        if (!Object.prototype.hasOwnProperty.call(tr.drums, name)) continue;
        if (tr.drums[name].charAt(local) !== 'x') continue;
        hit(name, tm, name === 'hat' ? 0.09 : 0.16, bus);
      }
    }
  }

  function tick() {
    if (!ctx || !P.id) return;
    var tr = BY_ID[P.id];
    if (!tr) return;
    var stepDur = 60 / tr.bpm / 4;
    var guard = 0;
    if (P.next < ctx.currentTime - 0.5) P.next = ctx.currentTime + 0.05;
    while (P.next < ctx.currentTime + 0.28 && guard++ < 96) {
      scheduleStep(tr, P.step, P.next, stepDur);
      P.next += stepDur;
      P.step = (P.step + 1) % (tr.bars * 16);
    }
    var g = targetGain();
    if (Math.abs(bus.gain.value - g) > 0.012) rampTo(bus.gain, g, 0.15);
  }

  function startEngine(id, preview) {
    if (!BY_ID[id]) return false;
    if (!build()) return false;
    resume();
    var tr = BY_ID[id];
    var switching = (P.id !== id);
    P.id = id;
    P.preview = !!preview;
    if (switching) {
      P.step = 0;
      P.next = ctx.currentTime + 0.09;
    }
    if (verbIn) {
      try { verbIn.gain.setTargetAtTime(clamp(tr.reverb || 0.2, 0, 0.9), ctx.currentTime, 0.35); } catch (e) { verbIn.gain.value = tr.reverb || 0.2; }
    }
    if (bus) {
      var g = targetGain();
      var tm = ctx.currentTime;
      try {
        bus.gain.cancelScheduledValues(tm);
        bus.gain.setValueAtTime(Math.min(bus.gain.value, g * 0.5), tm);
        bus.gain.linearRampToValueAtTime(g, tm + (switching ? 0.55 : 0.7));
      } catch (e) {}
    }
    if (!P.timer) P.timer = setInterval(tick, 40);
    /* معاينة قصيرة: بتقف لوحدها بعد لفة واحدة (٧–١٣ ثانية حسب السرعة) */
    if (P.ptimer) { clearTimeout(P.ptimer); P.ptimer = null; }
    if (P.preview) {
      var loop = tr.bars * 16 * (60 / tr.bpm / 4);
      P.ptimer = setTimeout(function () {
        P.ptimer = null;
        if (P.preview && P.id === id) endPreview();
      }, Math.round(clamp(loop * 1.1, 7, 13) * 1000));
    }
    refreshUI();
    return true;
  }

  function stopEngine(secs) {
    if (P.timer) { clearInterval(P.timer); P.timer = null; }
    if (P.ptimer) { clearTimeout(P.ptimer); P.ptimer = null; }
    P.id = null;
    P.step = 0;
    P.next = 0;
    if (ctx && bus) {
      var tm = ctx.currentTime;
      try {
        bus.gain.cancelScheduledValues(tm);
        bus.gain.setValueAtTime(bus.gain.value, tm);
        bus.gain.linearRampToValueAtTime(0, tm + (secs == null ? 0.35 : secs));
      } catch (e) {}
    }
    refreshUI();
  }

  /* ------------------------------------------------------------------ *
   *  الحالة اللي بتتقرأ من بره (onboard, إعدادات الصوت, ...)            *
   * ------------------------------------------------------------------ */

  var origSetMusic = null;

  function persistOn(v) {
    if (origSetMusic) { try { origSetMusic(!!v); } catch (e) {} }
    storeSet('music', !!v);
  }

  function setOn(v) {
    v = !!v;
    persistOn(v);
    if (v) { P.preview = false; if (!P.timer || P.id !== selectedId()) startEngine(selectedId(), false); }
    else { P.preview = false; stopEngine(); }
    refreshUI();
  }

  function endPreview() {
    P.preview = false;
    if (isOn()) startEngine(selectedId(), false);
    else stopEngine();
  }

  function selectTrack(id) {
    if (!BY_ID[id]) return;
    storeSet('musicTrack', id);
    P.preview = false;
    persistOn(true);
    if (P.id !== id || !P.timer) startEngine(id, false);
    refreshUI();
  }

  function togglePreview(id) {
    if (!BY_ID[id]) return;
    if (P.preview && P.id === id) { endPreview(); return; }
    if (!isOn()) { /* معاينة من غير ما نحفظ: مابنلمسش الاختيار */ }
    startEngine(id, true);
  }

  function setVolume(v) {
    v = clamp(num(Number(v), 0.4), 0, 1);
    storeSet('musicVolume', v);
    var c = audioCfg();
    c.musicVol = v;
    try { if (window.Store) Store.set('audio', c); } catch (e) {}
    if (bus) rampTo(bus.gain, targetGain(), 0.1);
    refreshUI();
  }

  function status() {
    var id = P.id || selectedId();
    return {
      playing: !!P.timer,
      preview: !!P.preview,
      on: isOn(),
      id: id,
      name: nameOf(id),
      volume: volume()
    };
  }
  function nameOf(id) { var tr = BY_ID[id]; return tr ? label(tr.name) : ''; }

  /* ------------------------------------------------------------------ *
   *  قسم الإعدادات                                                      *
   * ------------------------------------------------------------------ */

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function cardHtml(tr) {
    return '<div class="mg-card" data-track="' + tr.id + '">' +
      '<button class="mg-pick" type="button" data-pick="' + tr.id + '">' +
        '<span class="mg-dot" aria-hidden="true"></span>' +
        '<span class="mg-info">' +
          '<span class="mg-name">' + esc(label(tr.name)) + '</span>' +
          '<span class="mg-mood">' + esc(label(tr.mood)) + '</span>' +
        '</span>' +
      '</button>' +
      '<button class="mg-listen" type="button" data-listen="' + tr.id + '">' +
        '<span class="mg-ic" aria-hidden="true">▶</span>' +
        '<span class="mg-lt">' + esc(T('music.listen')) + '</span>' +
      '</button>' +
      '</div>';
  }

  function sectionHtml() {
    return '<div class="set-group mg-group" id="mgGroup">' +
      '<div class="mg-head">' +
        '<div class="mg-htext">' +
          '<div class="mg-title"><span class="mg-note" aria-hidden="true">♪</span>' + esc(T('music.title')) + '</div>' +
          '<div class="mg-sub">' + esc(T('music.hint')) + '</div>' +
        '</div>' +
        '<label class="switch mg-switch"><input type="checkbox" id="mgOn" aria-label="' + esc(T('music.title')) + '"><span></span></label>' +
      '</div>' +
      '<div class="mg-list" id="mgList">' + TRACKS.map(cardHtml).join('') + '</div>' +
      '<div class="mg-vol">' +
        '<div class="set-lab">' + esc(T('settings.musicVolume')) + '</div>' +
        '<input type="range" id="mgVol" min="0" max="100" step="1" aria-label="' + esc(T('settings.musicVolume')) + '">' +
      '</div>' +
      '<div class="mg-now" id="mgNow" role="status" aria-live="polite"></div>' +
      '</div>';
  }

  function refreshUI() {
    var box = document.getElementById('mgGroup');
    if (!box) return;
    var sel = selectedId();
    var on = isOn();
    var sw = box.querySelector('#mgOn');
    if (sw) sw.checked = on;
    box.classList.toggle('is-off', !on);
    var cards = box.querySelectorAll('.mg-card');
    for (var i = 0; i < cards.length; i++) {
      var id = cards[i].dataset.track;
      var listening = P.preview && P.id === id;
      cards[i].classList.toggle('on', id === sel);
      cards[i].classList.toggle('listening', listening);
      var b = cards[i].querySelector('.mg-listen');
      if (b) {
        b.setAttribute('aria-pressed', listening ? 'true' : 'false');
        var ic = b.querySelector('.mg-ic'), lt = b.querySelector('.mg-lt');
        if (ic) ic.textContent = listening ? '■' : '▶';
        if (lt) lt.textContent = listening ? T('music.stopListen') : T('music.listen');
      }
    }
    var vol = box.querySelector('#mgVol');
    if (vol) vol.value = String(Math.round(volume() * 100));
    var now = box.querySelector('#mgNow');
    if (now) {
      var txt;
      if (P.preview && P.id) txt = T('music.previewing', { name: nameOf(P.id) });
      else if (on) txt = T('music.nowPlaying', { name: nameOf(sel) });
      else txt = T('music.nowOff');
      now.textContent = txt;
    }
    try { if (window.Sound && Sound.refreshSection) Sound.refreshSection(); } catch (e) {}
  }

  function bind() {
    var box = document.getElementById('mgGroup');
    if (!box || box.dataset.bound === '1') return;
    box.dataset.bound = '1';

    var list = box.querySelector('#mgList');
    if (list) {
      list.addEventListener('click', function (ev) {
        var l = ev.target.closest ? ev.target.closest('[data-listen]') : null;
        if (l) {
          ev.preventDefault();
          togglePreview(l.dataset.listen);
          return;
        }
        var p = ev.target.closest ? ev.target.closest('[data-pick]') : null;
        if (p) {
          ev.preventDefault();
          try { if (window.Sound && Sound.click) Sound.click(); } catch (e) {}
          selectTrack(p.dataset.pick);
        }
      });
    }
    var sw = box.querySelector('#mgOn');
    if (sw) sw.addEventListener('change', function () { setOn(this.checked); });
    var vol = box.querySelector('#mgVol');
    if (vol) {
      vol.addEventListener('input', function () { setVolume(Number(this.value) / 100); });
      vol.addEventListener('change', function () { setVolume(Number(this.value) / 100); });
    }
  }

  /* إخفاء صفوف الموسيقى القديمة في قسم الصوت (بقى ليها قسم كامل هنا) */
  function hideDupes() {
    /* صف المفتاح وصف السلايدر: بنخفي الصف كله (مالوش حاجة تانية) */
    ['aMusic', 'aMusicVol'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || !el.closest) return;
      var row = el.closest('.set-row');
      if (row) row.classList.add('music-legacy');
    });
    /* زرار «شغّل الموسيقى»: بنخفي الزرار نفسه بس، عشان زرار «انطق»
       وأزرار تجربة المؤثرات اللي في نفس الصف يفضلوا زي ما هما */
    var btn = document.getElementById('aMusicBtn');
    if (btn) btn.classList.add('music-legacy');
  }

  function mount() {
    var page = document.querySelector('#view .page.settings');
    if (!page) return;
    var box = document.getElementById('mgGroup');
    if (!box) {
      var host = document.getElementById('audioGroup') || page.querySelector('.set-group');
      var wrap = document.createElement('div');
      wrap.innerHTML = sectionHtml();
      box = wrap.firstChild;
      if (!box) return;
      if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling);
      else page.appendChild(box);
    }
    hideDupes();
    bind();
    refreshUI();
  }

  /* ------------------------------------------------------------------ *
   *  الربط بالموقع                                                      *
   * ------------------------------------------------------------------ */

  function hookSettings() {
    if (!window.App || typeof App.renderSettings !== 'function' || App.__musicSettingsHooked) return;
    var orig = App.renderSettings;
    App.renderSettings = function () {
      var out = orig.apply(App, arguments);
      try { mount(); } catch (e) {}
      return out;
    };
    App.__musicSettingsHooked = true;
  }

  function hookRender() {
    if (!window.App || typeof App.render !== 'function' || App.__musicRenderHooked) return;
    var rn = App.render;
    App.render = function () {
      var out = rn.apply(App, arguments);
      try {
        if (!document.querySelector('#view .page.settings') && P.preview) endPreview();
      } catch (e) {}
      return out;
    };
    App.__musicRenderHooked = true;
  }

  function hookSound() {
    if (!window.Sound || Sound.__musicHooked) return;
    origSetMusic = Sound.setMusic || null;
    Sound.setMusic = function (v) { setOn(!!v); };
    Sound.setMusicTrack = function (id) { selectTrack(id); };
    Sound.setMusicVolume = function (v) { setVolume(v); };
    Sound.musicPlaying = function () { return !!P.timer; };
    Sound.musicName = function () { return nameOf(P.id || selectedId()); };
    Sound.musicTracks = function () { return TRACKS.map(function (x) { return x.id; }); };
    Sound.__musicHooked = true;
  }

  function wireGlobal() {
    var opts = { passive: true, capture: true };
    var evs = ['pointerdown', 'touchstart', 'keydown'];
    var first = function () {
      try { if (window.Sound && Sound.__stopLegacyMusic) Sound.__stopLegacyMusic(); } catch (e) {}
      resume();
      if (isOn() && !P.timer) startEngine(selectedId(), false);
      for (var i = 0; i < evs.length; i++) window.removeEventListener(evs[i], first, opts);
    };
    for (var i = 0; i < evs.length; i++) window.addEventListener(evs[i], first, opts);

    if (document.addEventListener) {
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) { P.preview = false; stopEngine(0.08); }
        else if (isOn()) startEngine(selectedId(), false);
      }, false);
      window.addEventListener('pagehide', function () { stopEngine(0.05); }, false);
    }
  }

  window.Music = {
    ownsMusic: function () { return true; },
    tracks: function () {
      return TRACKS.map(function (tr) {
        return { id: tr.id, name: label(tr.name), mood: label(tr.mood), bpm: tr.bpm };
      });
    },
    selected: selectedId,
    isOn: isOn,
    isPlaying: function () { return !!P.timer; },
    isPreview: function () { return !!P.preview; },
    setOn: setOn,
    select: selectTrack,
    preview: togglePreview,
    stopPreview: endPreview,
    setVolume: setVolume,
    volume: volume,
    status: status,
    refresh: refreshUI,
    stats: function () {
      return {
        ctx: ctx ? ctx.state : 'none',
        playing: !!P.timer,
        preview: !!P.preview,
        id: P.id,
        gain: bus ? Math.round(bus.gain.value * 1000) / 1000 : null,
        target: Math.round(targetGain() * 1000) / 1000,
        muted: isMuted(),
        live: live
      };
    }
  };

  /* إعدادات الصوت القديمة كانت بتخزّن music:false كافتراضي، والمفتاح العام
     music بيفضل true. لو الاتنين متخالفين، بنمشي ورا المفتاح العام مرة واحدة
     وبعدها كل تبديل بيكتب في الاتنين. */
  function migrateAudioFlag() {
    try {
      if (storeGet('musicMigrated', false)) return;
      var c = audioCfg();
      if (c && typeof c.music === 'boolean' && c.music === false && storeGet('music', true) !== false) {
        var merged = {}, k;
        for (k in c) { if (Object.prototype.hasOwnProperty.call(c, k)) merged[k] = c[k]; }
        merged.music = true;
        storeSet('audio', merged);
      }
      storeSet('musicMigrated', true);
    } catch (e) {}
  }

  function boot() {
    /* audio.js فيه محرك موسيقى قديم بيكوم لوحده أول ما الصفحة تحمّل،
       وده بيسابق الملف ده بـ١٠–٢٠ مللي ثانية. لو سِبناه شغال، بيبقى فيه
       موسيقيتين شغالين مع بعض. بنوقفه هنا وبعدها الموسيقى كلها بقت بإيد
       الملف ده لوحده. */
    try { if (window.Sound && Sound.__stopLegacyMusic) Sound.__stopLegacyMusic(); } catch (e) {}
    migrateAudioFlag();
    hookSound();
    hookSettings();
    hookRender();
    wireGlobal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { try { boot(); } catch (e) {} });
  } else {
    try { boot(); } catch (e) {}
  }
})();
