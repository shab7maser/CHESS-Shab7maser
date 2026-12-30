/* Sound effects and background music, all synthesised live with the Web Audio API.
   No audio files, no libraries. Nothing is created until the player touches the page,
   and nothing runs while the tab is hidden or the sound is muted.

   Every level is kept apart and saved apart:
     volume       effects level        (settings: effects volume)
     musicVolume  music level          (settings: music volume)
     voiceVolume  verdict voice level  (settings: verdict volume, read by js/feedback.js)
     muted        everything off
     sfxMix       one level per single effect, saved with the rest
   Music changes cross-fade: the new track starts on a second bus while the old one
   fades out underneath it, so no track ever cuts the previous one off. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;

  var ctx = null;        // the audio context
  var master = null;     // final stage: carries the full mute
  var limiter = null;    // keeps overlapping sounds from clipping
  var sfxBus = null;     // effects level
  var busA = null;       // music bus 1
  var busB = null;       // music bus 2 (the cross-fade uses both)
  var wetLevel = null;   // the echo return, follows the music level
  var delay = null, delayFb = null, delayWet = null;
  var noiseBuf = null;

  var unlocked = false;
  var hidden = false;
  var wired = false;

  var MUL = 1;           // level of the single effect being played right now
  var TICK_SEC = null;   // which second of the last ten the clock tick is playing
  var musicOut = null;   // the bus the notes of the current track go to

  /* ---------- settings helpers ---------- */

  function store(k, d) {
    try {
      var v = window.Store ? Store.get(k) : null;
      return v == null ? d : v;
    } catch (e) { return d; }
  }
  function num(v, d) { return (typeof v === 'number' && isFinite(v)) ? v : d; }
  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function sfxOn() { return store('sound', true) !== false; }
  function musicWanted() { return store('music', true) !== false; }
  function isMuted() { return store('muted', false) === true; }
  function hapticsOn() { return store('haptics', true) !== false; }

  /* vibration patterns, in milliseconds; phones only, a no-op everywhere else */
  var HAP = {
    move: [14],
    capture: [22, 40, 26],
    check: [18, 55, 18],
    illegal: [45, 40, 45]
  };

  function buzz(kind) {
    if (!hapticsOn()) return;
    if (!unlocked) return;   /* the phone refuses a vibration before the first tap, and says so in the console */
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(HAP[kind] || HAP.move); } catch (e) {}
  }

  /* one saved level per effect, so a single sound can be turned down without
     touching the others. Anything missing falls back to 1 (full level). */
  var FX_MIX = {
    move: 1, capture: 1, castle: 1, check: 1, promote: 1,
    win: 1, lose: 1, draw: 1, click: 1, illegal: 1,
    clockWarn: 1, clockTick: 1,
    vBrilliant: 1, vExcellent: 1, vGood: 1, vInacc: 1, vMistake: 1, vBlunder: 1
  };

  function fxMix() {
    var raw = store('sfxMix', null), out = {}, k;
    for (k in FX_MIX) if (Object.prototype.hasOwnProperty.call(FX_MIX, k)) out[k] = FX_MIX[k];
    if (raw && typeof raw === 'object') {
      for (k in raw) {
        if (!Object.prototype.hasOwnProperty.call(raw, k)) continue;
        var v = Number(raw[k]);
        if (isFinite(v)) out[k] = clamp(v, 0, 1.5);
      }
    }
    return out;
  }
  function fxLevel(name) {
    var m = fxMix();
    return m[name] == null ? 1 : m[name];
  }

  function trackName() {
    var t = store('musicTrack', 'calm');
    return TRACKS[t] ? t : 'calm';
  }

  /* ---------- audio graph ---------- */

  function build() {
    if (ctx) return ctx;
    if (!AC) return null;
    try { ctx = new AC(); } catch (e) { return null; }

    master = ctx.createGain();
    master.gain.value = 1;
    limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -8;
    limiter.knee.value = 8;
    limiter.ratio.value = 8;
    limiter.attack.value = 0.003;
    limiter.release.value = 0.2;
    master.connect(limiter);
    limiter.connect(ctx.destination);

    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0;
    sfxBus.connect(master);

    busA = ctx.createGain();
    busA.gain.value = 0;
    busA.connect(master);

    busB = ctx.createGain();
    busB.gain.value = 0;
    busB.connect(master);

    /* a small echo so the music has some room; kept quiet so it never builds up */
    delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.31;
    delayFb = ctx.createGain();
    delayFb.gain.value = 0.24;
    delayWet = ctx.createGain();
    delayWet.gain.value = 0.3;
    wetLevel = ctx.createGain();
    wetLevel.gain.value = 0;
    var dlp = ctx.createBiquadFilter();
    dlp.type = 'lowpass';
    dlp.frequency.value = 2200;
    delay.connect(dlp);
    dlp.connect(delayFb);
    delayFb.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(wetLevel);
    wetLevel.connect(master);

    mix(true);
    return ctx;
  }

  function ramp(param, to, t, secs) {
    try {
      param.cancelScheduledValues(t);
      if (secs <= 0) { param.setValueAtTime(to, t); return; }
      param.setValueAtTime(param.value, t);
      param.linearRampToValueAtTime(to, t + secs);
    } catch (e) { param.value = to; }
  }

  /* recompute every level from the saved settings, then start or stop the music */
  function mix(instant) {
    if (!ctx) return;
    var t = ctx.currentTime;
    var s = sfxOn() ? clamp(num(store('volume', 0.6), 0.6), 0, 1) : 0;
    var m = musicWanted() ? clamp(num(store('musicVolume', 0.4), 0.4), 0, 1) : 0;
    ramp(master.gain, isMuted() ? 0 : 1, t, instant ? 0 : 0.08);
    ramp(sfxBus.gain, s, t, instant ? 0 : 0.05);
    ramp(wetLevel.gain, m * 0.6, t, instant ? 0 : 0.15);
    Music.level(m, instant);
    sync();
  }

  function sync() {
    var shouldPlay = !!ctx && unlocked && !hidden && !isMuted() && musicWanted() &&
      num(store('musicVolume', 0.4), 0.4) > 0.001 && ctx.state !== 'closed';
    if (shouldPlay) Music.start(trackName());
    else Music.stop();
  }

  /* ---------- unlocking on the first touch ---------- */

  function resume() {
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      try {
        var p = ctx.resume();
        if (p && p.catch) p.catch(function () {});
      } catch (e) {}
    }
  }

  function unlock() {
    if (unlocked) { resume(); return; }
    unlocked = true;
    if (!build()) return;
    resume();
    mix(false);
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
        if (hidden) Music.stop();
        else { if (ctx) mix(false); }
      }, false);
      window.addEventListener('pagehide', function () { Music.stop(); }, false);
    }
  }

  /* ---------- building blocks ---------- */

  function now() { return ctx ? ctx.currentTime : 0; }

  /* the bus a music note goes to: whichever music bus is live right now */
  function mout() { return musicOut || busA || master; }

  function noiseBuffer() {
    if (noiseBuf) return noiseBuf;
    var n = Math.floor(ctx.sampleRate * 1.0);
    noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1);
    return noiseBuf;
  }

  function drop(nodes) {
    for (var i = 0; i < nodes.length; i++) {
      try { nodes[i].disconnect(); } catch (e) {}
    }
  }

  /* a short filtered noise burst: the "wood" of a piece landing */
  function noise(dur, freq, q, gain, type, when, rate, bus) {
    if (!ctx) return;
    var out = bus || sfxBus;
    var lvl = (out === sfxBus) ? MUL : 1;
    if (lvl <= 0.001) return;
    var t0 = when == null ? now() : when;
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    src.playbackRate.value = rate || 1;
    var f = ctx.createBiquadFilter();
    f.type = type || 'bandpass';
    f.frequency.value = freq;
    f.Q.value = q == null ? 1 : q;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * lvl), t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(out);
    try { src.start(t0, Math.random() * 0.4, dur + 0.03); } catch (e) { src.start(t0); }
    src.onended = function () { drop([src, f, g]); };
  }

  /* a long, quiet noise wash: rain, air, room tone */
  function wash(t, dur, gain, freq, bus) {
    if (!ctx) return;
    var out = bus || mout();
    var src = ctx.createBufferSource();
    src.buffer = noiseBuffer();
    src.loop = true;
    src.playbackRate.value = 0.7 + Math.random() * 0.2;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = freq || 1500;
    f.Q.value = 0.4;
    var g = ctx.createGain();
    var a = Math.min(1.2, dur * 0.3), r = Math.min(1.6, dur * 0.45);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(gain, t + a);
    g.gain.setValueAtTime(gain, t + Math.max(a + 0.01, dur - r));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(out);
    try { src.start(t, Math.random() * 0.5); } catch (e) { src.start(t); }
    src.stop(t + dur + 0.05);
    src.onended = function () { drop([src, f, g]); };
  }

  /* one shaped oscillator note */
  function tone(freq, dur, gain, type, when, opt) {
    if (!ctx) return;
    opt = opt || {};
    var out = opt.bus || sfxBus;
    var lvl = (out === sfxBus) ? MUL : 1;
    if (lvl <= 0.001) return;
    var t0 = when == null ? now() : when;
    var o = ctx.createOscillator();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t0 + (opt.glide || dur));
    if (opt.detune) o.detune.value = opt.detune;
    var g = ctx.createGain();
    var atk = opt.attack == null ? 0.008 : opt.attack;
    var peak = Math.max(0.0002, gain * lvl);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + atk);
    if (opt.hold) g.gain.setValueAtTime(peak, t0 + atk + opt.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var node = o;
    var f = null;
    if (opt.filter) {
      f = ctx.createBiquadFilter();
      f.type = opt.filter;
      f.frequency.value = opt.filterFreq || 1200;
      f.Q.value = opt.q || 1;
      o.connect(f); node = f;
    }
    node.connect(g);
    g.connect(out);
    o.start(t0);
    o.stop(t0 + dur + 0.04);
    o.onended = function () { drop(f ? [o, f, g] : [o, g]); };
  }

  function guard() {
    if (!unlocked) { wire(); return false; }
    if (!ctx) return false;
    if (ctx.state === 'suspended') resume();
    return true;
  }

  /* ---------- the effects ---------- */

  /* every effect gets a little variation each time it plays, so a long game never
     sounds like one looped sample: the wood of the piece, its body and the small
     click of the finger all move slightly from move to move */
  var FX = {
    move: function (t0) {
      var j = Math.random();
      noise(0.045 + j * 0.012, 1700 + j * 520, 1.5, 0.30, 'bandpass', t0);
      tone(198 + j * 40, 0.085, 0.105, 'triangle', t0, { to: 140 + j * 18, glide: 0.055 });
      tone(1300 + j * 260, 0.013, 0.042, 'square', t0, { filter: 'bandpass', filterFreq: 1800, q: 1.4 });
      noise(0.02, 520, 1.1, 0.06, 'lowpass', t0 + 0.004);
    },
    capture: function (t0) {
      var j = Math.random();
      noise(0.135, 780 + j * 120, 0.9, 0.44, 'lowpass', t0);
      noise(0.05, 2200 + j * 400, 1.3, 0.20, 'bandpass', t0 + 0.012);
      tone(158, 0.18, 0.18, 'sine', t0, { to: 62, glide: 0.14 });
      tone(300, 0.085, 0.10, 'sawtooth', t0, { filter: 'lowpass', filterFreq: 900, q: 0.8 });
      tone(420, 0.06, 0.045, 'triangle', t0 + 0.03, { to: 300, glide: 0.05 });
    },
    castle: function (t0) {
      var j = Math.random();
      noise(0.045, 1750 + j * 200, 1.5, 0.27, 'bandpass', t0);
      tone(200, 0.08, 0.095, 'triangle', t0, { to: 145, glide: 0.055 });
      noise(0.055, 1400 + j * 220, 1.5, 0.25, 'bandpass', t0 + 0.118);
      tone(170, 0.09, 0.095, 'triangle', t0 + 0.118, { to: 122, glide: 0.055 });
    },
    check: function (t0) {
      tone(1046.5, 0.10, 0.115, 'sine', t0);
      tone(523.25, 0.24, 0.05, 'triangle', t0, { attack: 0.004 });
      tone(1568, 0.18, 0.10, 'sine', t0 + 0.088);
      noise(0.03, 3200, 1.6, 0.07, 'bandpass', t0 + 0.088);
      tone(2093, 0.10, 0.035, 'sine', t0 + 0.15);
    },
    promote: function (t0) {
      var seq = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < seq.length; i++) {
        tone(seq[i], 0.36, 0.10, 'sine', t0 + i * 0.075, { attack: 0.005 });
        tone(seq[i] * 2.01, 0.20, 0.032, 'sine', t0 + i * 0.075, { attack: 0.004 });
      }
      noise(0.22, 5200, 0.9, 0.03, 'highpass', t0 + 0.24);
    },
    win: function (t0) {
      var lead = [523.25, 659.25, 783.99];
      for (var i = 0; i < lead.length; i++) {
        tone(lead[i], 0.24, 0.12, 'triangle', t0 + i * 0.11, { attack: 0.006 });
      }
      var chord = [523.25, 659.25, 783.99, 1046.5];
      for (var j = 0; j < chord.length; j++) {
        tone(chord[j], 0.95, 0.07, 'sine', t0 + 0.36, { attack: 0.03 });
      }
      tone(261.63, 0.9, 0.05, 'triangle', t0 + 0.36, { attack: 0.04 });
      noise(0.4, 5000, 0.8, 0.03, 'highpass', t0 + 0.36);
    },
    lose: function (t0) {
      var seq = [392, 311.13, 233.08];
      for (var i = 0; i < seq.length; i++) {
        tone(seq[i], 0.44, 0.11, 'triangle', t0 + i * 0.17, { attack: 0.02 });
      }
      tone(116.54, 1.0, 0.09, 'sine', t0 + 0.34, { attack: 0.05, to: 98, glide: 0.7 });
    },
    draw: function (t0) {
      tone(440, 0.30, 0.09, 'sine', t0);
      tone(554.37, 0.34, 0.08, 'sine', t0 + 0.18);
      tone(440, 0.5, 0.05, 'triangle', t0 + 0.18, { attack: 0.02 });
    },
    click: function (t0) {
      tone(880, 0.03, 0.045, 'sine', t0, { attack: 0.003 });
      noise(0.012, 4200, 2, 0.026, 'bandpass', t0);
    },
    illegal: function (t0) {
      tone(160, 0.10, 0.10, 'sawtooth', t0, { filter: 'lowpass', filterFreq: 700, q: 0.9 });
      tone(148, 0.10, 0.10, 'sawtooth', t0 + 0.13, { filter: 'lowpass', filterFreq: 700, q: 0.9 });
    },

    /* thirty seconds left: a soft two-note warning */
    clockWarn: function (t0) {
      tone(740, 0.12, 0.09, 'triangle', t0, { attack: 0.004 });
      tone(560, 0.20, 0.09, 'triangle', t0 + 0.13, { attack: 0.004 });
      noise(0.05, 2600, 1.2, 0.05, 'bandpass', t0);
    },
    /* the last ten seconds: a tick that gets higher and louder as the clock runs out */
    clockTick: function (t0) {
      var k = Math.max(0, Math.min(10, TICK_SEC == null ? 10 : TICK_SEC));
      var rise = 10 - k;
      var f = 520 + rise * 58;
      var g = 0.045 + rise * 0.008;
      tone(f, k <= 3 ? 0.10 : 0.065, g, 'square', t0, {
        attack: 0.002, filter: 'lowpass', filterFreq: 2400, q: 0.8
      });
      noise(0.02, 3200, 2, g * 0.55, 'bandpass', t0);
    },

    /* the little chime that goes with the move verdict on screen
       (js/feedback.js plays these instead of opening its own audio context) */
    vBrilliant: function (t0) {
      tone(880, 0.10, 0.05, 'triangle', t0);
      tone(1320, 0.16, 0.045, 'sine', t0 + 0.08);
      tone(1760, 0.20, 0.030, 'sine', t0 + 0.16);
    },
    vExcellent: function (t0) {
      tone(1046, 0.12, 0.05, 'triangle', t0);
      tone(1568, 0.14, 0.028, 'sine', t0 + 0.07);
    },
    vGood: function (t0) {
      tone(784, 0.10, 0.035, 'sine', t0);
    },
    vInacc: function (t0) {
      tone(330, 0.11, 0.032, 'triangle', t0, { to: 300, glide: 0.08 });
    },
    vMistake: function (t0) {
      tone(196, 0.14, 0.045, 'triangle', t0, { to: 165, glide: 0.10 });
      noise(0.05, 500, 1.0, 0.05, 'lowpass', t0);
    },
    vBlunder: function (t0) {
      noise(0.16, 620, 0.9, 0.16, 'lowpass', t0);
      tone(110, 0.18, 0.055, 'sawtooth', t0 + 0.01, { filter: 'lowpass', filterFreq: 640, q: 0.9 });
    }
  };

  function play(name, force) {
    if (!FX[name]) return;
    if (!force && !sfxOn()) return;
    if (!force && isMuted()) return;
    if (!guard()) return;
    MUL = fxLevel(name);
    try { FX[name](ctx.currentTime); } catch (e) {} finally { MUL = 1; }
  }

  /* ---------- music building blocks ---------- */

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function pad(freqs, t, dur, gain) {
    if (!ctx) return;
    var out = mout();
    for (var i = 0; i < freqs.length; i++) {
      for (var d = -1; d <= 1; d += 2) {
        var o = ctx.createOscillator();
        o.type = 'triangle';
        o.frequency.value = freqs[i];
        o.detune.value = d * 7;
        var lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 1500;
        lp.Q.value = 0.5;
        var g = ctx.createGain();
        var a = Math.min(1.5, dur * 0.4), r = Math.min(1.9, dur * 0.5);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain, t + a);
        g.gain.setValueAtTime(gain, t + Math.max(a + 0.01, dur - r));
        g.gain.linearRampToValueAtTime(0.0001, t + dur);
        o.connect(lp); lp.connect(g); g.connect(out);
        o.start(t); o.stop(t + dur + 0.05);
        o.onended = (function (nodes) { return function () { drop(nodes); }; })([o, lp, g]);
      }
    }
  }

  function pluck(freq, t, dur, gain, type, bright, sendAmt) {
    if (!ctx) return;
    var out = mout();
    var o = ctx.createOscillator();
    o.type = type || 'triangle';
    o.frequency.value = freq;
    var o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.value = freq * 2.004;
    var g2 = ctx.createGain();
    g2.gain.value = 0.22;
    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(bright || 3000, t);
    lp.frequency.exponentialRampToValueAtTime(650, t + dur);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.007);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(lp); o2.connect(g2); g2.connect(lp);
    lp.connect(g); g.connect(out);
    var s = ctx.createGain();
    s.gain.value = sendAmt == null ? 0.16 : sendAmt;
    g.connect(s); s.connect(delay);
    o.start(t); o2.start(t);
    o.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
    o.onended = (function (nodes) { return function () { drop(nodes); }; })([o, o2, g2, lp, g, s]);
  }

  function bell(freq, t, dur, gain) {
    pluck(freq, t, dur, gain, 'sine', 5200, 0.3);
  }

  function bass(freq, t, dur, gain) {
    tone(freq, dur, gain, 'triangle', t, {
      attack: 0.012, bus: mout(), filter: 'lowpass', filterFreq: 420, q: 0.7
    });
  }

  function drum(kind, t, gain) {
    if (!ctx) return;
    var out = mout();
    if (kind === 'kick') {
      tone(120, 0.20, gain, 'sine', t, { to: 44, glide: 0.14, attack: 0.004, bus: out });
      return;
    }
    if (kind === 'doum') {
      tone(104, 0.26, gain, 'sine', t, { to: 42, glide: 0.17, attack: 0.005, bus: out });
      noise(0.05, 260, 0.8, gain * 0.4, 'lowpass', t, 1, out);
      return;
    }
    if (kind === 'tek') {
      noise(0.035, 1900, 1.6, gain, 'bandpass', t, 1, out);
      tone(760, 0.03, gain * 0.35, 'triangle', t, { attack: 0.002, bus: out });
      return;
    }
    if (kind === 'rim') {
      noise(0.03, 2400, 2.2, gain, 'bandpass', t, 1, out);
      tone(1180, 0.045, gain * 0.3, 'square', t, { attack: 0.002, bus: out });
      return;
    }
    if (kind === 'snare') {
      noise(0.13, 1900, 0.9, gain, 'bandpass', t, 1, out);
      tone(190, 0.09, gain * 0.35, 'triangle', t, { to: 150, glide: 0.07, bus: out });
      return;
    }
    noise(0.045, 7000, 0.9, gain, 'highpass', t, 1, out);
  }

  /* a ney or a rebab: one soft pair of oscillators, a slow vibrato on the pitch,
     a breath of noise on the attack and a little echo. A handful of nodes per note,
     so a long held line stays cheap for the browser. */
  function reed(freq, t, dur, gain, opt) {
    if (!ctx) return;
    opt = opt || {};
    var out = mout();
    var o = ctx.createOscillator();
    o.type = opt.type || 'sine';
    if (opt.from) {
      o.frequency.setValueAtTime(freq * opt.from, t);
      o.frequency.exponentialRampToValueAtTime(freq, t + (opt.glide || 0.2));
    } else {
      o.frequency.setValueAtTime(freq, t);
    }
    var o2 = ctx.createOscillator();
    o2.type = 'sine';
    o2.frequency.setValueAtTime(freq * 2, t);
    var g2 = ctx.createGain();
    g2.gain.value = opt.rich == null ? 0.14 : opt.rich;

    /* the lean on the note: a slow wave on the pitch, deeper as the note is held */
    var lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = opt.vibRate || 4.6;
    var lg = ctx.createGain();
    lg.gain.setValueAtTime(0.0001, t);
    lg.gain.linearRampToValueAtTime(freq * (opt.vib == null ? 0.007 : opt.vib), t + Math.min(dur * 0.7, 0.7));
    lfo.connect(lg);
    lg.connect(o.frequency);
    lg.connect(o2.frequency);

    var lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = opt.bright || 2200;
    lp.Q.value = 0.7;
    var g = ctx.createGain();
    var a = opt.attack == null ? 0.16 : opt.attack;
    var peak = Math.max(0.0002, gain);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + a);
    g.gain.setValueAtTime(peak, t + Math.max(a + 0.01, dur * 0.7));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);

    o.connect(lp); o2.connect(g2); g2.connect(lp);
    lp.connect(g); g.connect(out);
    var s = ctx.createGain();
    s.gain.value = opt.send == null ? 0.3 : opt.send;
    g.connect(s); s.connect(delay);

    /* the breath of the player, only at the start of the note */
    if (opt.breath) noise(0.08, freq * 2.1, 1.0, peak * 0.45, 'bandpass', t, 1, out);

    o.start(t); o2.start(t); lfo.start(t);
    o.stop(t + dur + 0.06); o2.stop(t + dur + 0.06); lfo.stop(t + dur + 0.06);
    o.onended = function () { drop([o, o2, g2, lfo, lg, lp, g, s]); };
  }

  /* ---------- the scales and chords the tracks are built from ---------- */

  var AM = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]];       /* Am F C G */
  var CALM_LEAD = [
    [[4, 2], [10, 1]],
    [[4, 3], [12, 2]],
    [[6, 4], [12, 3]],
    [[4, 2], [14, 0]]
  ];
  var CALM_PENTA = [69, 72, 74, 76, 79];

  var DM = [[50, 53, 57], [46, 50, 53], [53, 57, 60], [48, 52, 55]];       /* Dm Bb F C */

  var CM = [[48, 51, 55], [44, 48, 51], [51, 55, 58], [46, 50, 53]];       /* Cm Ab Eb Bb */
  var CM_BASS = [36, 36, 48, 36, 39, 39, 51, 39];
  var CM_LEAD = [[0, 3, 4, 3], [7, 4, 3, 2], [0, 3, 7, 4], [3, 2, 0, -1]];

  var HIJAZ = [0, 1, 4, 5, 7, 8, 10];                                      /* D Eb F# G A Bb C */
  var ORI_MEL = [0, 1, 2, 1, 0, -1, 3, 2, 4, 3, 2, 1, 0, -1, -1, -1];
  var ORI_MEL2 = [4, 3, 2, 3, 4, 5, 4, 3, 2, 1, 0, -1, 1, 2, 1, -1];

  var BAYATI = [0, 1, 3, 5, 7, 8, 10];                                     /* D Eb F G A Bb C */
  var FALLAHI_MEL = [
    [0, 1, 2, 1, 0, 1, 2, 3],
    [2, 1, 0, -1, 0, 1, 2, 1],
    [4, 3, 2, 3, 4, 5, 4, 3],
    [2, 1, 0, -1, 0, -1, 0, -1]
  ];

  var SABA = [0, 1, 3, 4, 6, 8, 10];                                       /* D Eb F Gb Ab Bb C */
  /* step, degree, length in steps: two or three long notes to the bar */
  var SAHRAWI_LINE = [
    [[0, 4, 6], [6, 3, 5], [11, 2, 5]],
    [[0, 1, 6], [7, 0, 9]],
    [[0, 4, 5], [5, 5, 4], [9, 4, 7]],
    [[0, 3, 6], [6, 2, 5], [11, 1, 5]]
  ];

  /* ---------- the tracks ----------
     mood 'calm'   : no drums or a very light pulse, for thinking
     mood 'energy' : a beat and a bass line, for the tense part of a game
     every track is 16 steps to the bar, four bars to the loop */

  var TRACKS = {
    /* slow, warm, no drums */
    calm: {
      bpm: 58, mood: 'calm',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var chord = AM[bar % 4];
        var barDur = sd * 16;
        if (s === 0) pad(chord.map(mtof), t, barDur * 1.02, 0.042);
        if (s % 2 === 0) {
          var k = [0, 1, 2, 1, 0, 2, 1, 2][(s / 2) % 8];
          bell(mtof(chord[k] + 12), t, 1.0, 0.024);
        }
        var lead = CALM_LEAD[bar % 4];
        for (var i = 0; i < lead.length; i++) {
          if (lead[i][0] === s) {
            pluck(mtof(CALM_PENTA[lead[i][1]]), t, 1.7, 0.035, 'sine', 2600, 0.34);
          }
        }
      }
    },

    /* steady pulse, soft, good for thinking */
    focus: {
      bpm: 76, mood: 'calm',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var chord = DM[bar % 4];
        var barDur = sd * 16;
        if (s === 0) {
          pad(chord.map(mtof), t, barDur, 0.028);
          bass(mtof(chord[0] - 12), t, sd * 5, 0.055);
        }
        if (s === 8) bass(mtof(chord[0] - 12), t, sd * 4, 0.045);
        if (s % 2 === 0) {
          var k = [0, 1, 2, 1, 0, 2, 1, 2][(s / 2) % 8];
          pluck(mtof(chord[k] + 12), t, 0.42, 0.032, 'triangle', 3800, 0.2);
        }
        if (s === 4 || s === 12) drum('hat', t, 0.02);
        if (s === 14 && bar % 2 === 1) pluck(mtof(chord[2] + 24), t, 0.9, 0.022, 'sine', 4000, 0.45);
      }
    },

    /* driving, for the tense part of a game */
    epic: {
      bpm: 100, mood: 'energy',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var chord = CM[bar % 4];
        var barDur = sd * 16;
        if (s === 0) { drum('kick', t, 0.16); pad(chord.map(mtof), t, barDur, 0.026); }
        if (s === 6 || s === 11) drum('kick', t, 0.09);
        if (s === 4 || s === 12) drum('snare', t, 0.055);
        if (s % 2 === 1) drum('hat', t, 0.012);
        if (s % 2 === 0) bass(mtof(CM_BASS[(s / 2) % 8] + 12), t, sd * 1.6, 0.06);
        if (s === 0 || s === 10) {
          for (var i = 0; i < chord.length; i++) {
            tone(mtof(chord[i] + 12), 0.20, 0.022, 'sawtooth', t, {
              attack: 0.008, bus: mout(), filter: 'lowpass', filterFreq: 2200, q: 1.2
            });
          }
        }
        if (bar % 4 >= 2) {
          var lead = CM_LEAD[bar % 4];
          var idx = Math.floor(s / 4);
          if (s % 4 === 0 && lead[idx] >= 0) {
            pluck(mtof(48 + lead[idx] + 24), t, 0.5, 0.03, 'sawtooth', 3000, 0.18);
          }
        }
      }
    },

    /* oriental scale with hand-drum pattern */
    oriental: {
      bpm: 92, mood: 'energy',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var barDur = sd * 16;
        if (s === 0) {
          bass(mtof(38), t, barDur, 0.055);
          bass(mtof(45), t, barDur, 0.028);
        }
        if (s === 0 || s === 8 || s === 11) drum('kick', t, s === 0 ? 0.11 : 0.07);
        if (s === 4 || s === 6 || s === 12 || s === 14) drum('hat', t, 0.022);
        if (s === 3 || s === 13) drum('snare', t, 0.03);
        if (s % 2 === 0) {
          var mel = (bar % 4 < 2) ? ORI_MEL : ORI_MEL2;
          var d = mel[(s / 2) % 16];
          if (d >= 0) {
            var note = 62 + HIJAZ[Math.min(HIJAZ.length - 1, d)];
            pluck(mtof(note + 12), t, 0.55, 0.036, 'triangle', 5200, 0.26);
          }
        }
        if (s === 15 && bar % 4 === 3) {
          for (var i = 0; i < HIJAZ.length; i += 2) {
            pluck(mtof(62 + HIJAZ[i] + 12), t + i * 0.03, 0.5, 0.02, 'triangle', 4800, 0.3);
          }
        }
      }
    },

    /* a late, quiet evening: warm sevenths, one bell at a time */
    night: {
      bpm: 52, mood: 'calm',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var prog = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]];
        var ch = prog[bar % 4];
        if (s === 0) {
          pad(ch.map(mtof), t, sd * 16.2, 0.036);
          bell(mtof(ch[2] + 12), t, 1.7, 0.022);
        }
        if (s === 10) bell(mtof(ch[3] + 12), t, 1.4, 0.018);
        if (s % 4 === 2) pluck(mtof(ch[(s / 4) % 4] + 24), t, 1.2, 0.012, 'sine', 2400, 0.5);
        if (s === 8 && bar % 2 === 1) bass(mtof(ch[0] - 12), t, sd * 7, 0.04);
      }
    },

    /* rain on the window: a soft wash and a few far-away notes */
    rain: {
      bpm: 64, mood: 'calm',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var prog = [[50, 53, 57, 60], [46, 50, 53, 57], [53, 57, 60, 64], [48, 52, 55, 59]];
        var ch = prog[bar % 4];
        if (s === 0) {
          pad(ch.map(mtof), t, sd * 16.2, 0.03);
          wash(t, sd * 16.2, 0.022, 1300 + (bar % 2) * 300);
        }
        var pent = [62, 65, 67, 69, 72, 74];
        if (s === 4 || s === 11) {
          pluck(mtof(pent[(bar * 3 + s) % pent.length] + 12), t, 1.5, 0.026, 'sine', 2600, 0.42);
        }
        if (s === 7) bell(mtof(ch[1] + 24), t, 1.1, 0.014);
      }
    },

    /* a walk through the city: light hand drum, walking bass, a short melody */
    cairo: {
      bpm: 84, mood: 'calm',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var roots = [45, 43, 41, 43];
        var chs = [[57, 60, 64], [55, 59, 62], [53, 57, 60], [55, 59, 62]];
        if (s === 0) pad(chs[bar % 4].map(mtof), t, sd * 16, 0.026);
        if (s % 4 === 0) bass(mtof(roots[bar % 4] + (s === 8 ? 12 : 0)), t, sd * 2.6, 0.05);
        if (s === 0 || s === 8) drum('kick', t, 0.05);
        if (s === 6 || s === 14) drum('rim', t, 0.03);
        if (s % 2 === 1) drum('hat', t, 0.008);
        var mel = [0, 1, 4, 5, 4, 1, 0, -1];
        if (s % 4 === 2) {
          var d = mel[(bar * 2 + s / 4) % mel.length];
          if (d >= 0) pluck(mtof(57 + HIJAZ[d] + 12), t, 0.6, 0.024, 'triangle', 4200, 0.24);
        }
      }
    },

    /* dabke: doum and tek under a hijaz line */
    darb: {
      bpm: 108, mood: 'energy',
      play: function (step, t, sd) {
        var s = step % 16;
        if (s === 0 || s === 6 || s === 10) drum('doum', t, 0.115);
        if (s === 4 || s === 12 || s === 14) drum('tek', t, 0.055);
        if (s % 2 === 1) drum('hat', t, 0.010);
        if (s === 0) bass(mtof(41), t, sd * 4, 0.05);
        if (s === 8) bass(mtof(44), t, sd * 4, 0.045);
        var mel = [0, 1, 2, 3, 2, 1, 0, -1, 4, 3, 2, 1, 0, -1, -1, -1];
        if (s % 2 === 0) {
          var d = mel[(s / 2) % 16];
          if (d >= 0) pluck(mtof(65 + HIJAZ[Math.min(HIJAZ.length - 1, d)]), t, 0.4, 0.03, 'sawtooth', 3400, 0.2);
        }
      }
    },

    /* Egyptian country wedding: maqsum on the tabla, a duff underneath, and a short
       mizmar line over an arghul drone. Nothing electronic: no hats, no stabs. */
    fallahi: {
      bpm: 100, mood: 'energy',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var barDur = sd * 16;
        /* maqsum: doum on one and three, tek between them */
        if (s === 0 || s === 8) drum('doum', t, 0.105);
        if (s === 12 && bar % 2 === 1) drum('doum', t, 0.06);
        if (s === 2 || s === 6 || s === 12) drum('tek', t, 0.042);
        if (s === 14 && bar % 4 === 3) drum('tek', t, 0.028);
        /* the duff: a soft frame-drum skin on the back half of every beat */
        if (s % 4 === 2) drum('rim', t, 0.022);
        /* the arghul holds the tonic under the whole bar */
        if (s === 0) {
          bass(mtof(38), t, barDur * 1.01, 0.05);
          bass(mtof(45), t, barDur * 1.01, 0.02);
        }
        /* the mizmar: short repeated phrases, one note every other step */
        var mel = FALLAHI_MEL[bar % 4];
        if (s % 2 === 0) {
          var d = mel[s / 2];
          if (d >= 0) {
            reed(mtof(62 + BAYATI[d]), t, sd * 1.9, 0.04, {
              type: 'sawtooth', bright: 2500, vib: 0.009, attack: 0.02, breath: true, send: 0.2
            });
          }
        }
        if (s === 15 && bar % 4 === 3) drum('doum', t, 0.07);
      }
    },

    /* the desert at night: a slow doum, a wide drone and wind, and a long ney line
       with a light echo; the last bar answers an octave down, far away */
    sahrawi: {
      bpm: 54, mood: 'calm',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var barDur = sd * 16;
        if (s === 0) {
          pad([mtof(50), mtof(57)], t, barDur * 1.02, 0.03);
          bass(mtof(38), t, barDur, 0.042);
          wash(t, barDur * 1.02, 0.015, 820 + (bar % 2) * 240);
          drum('doum', t, 0.08);
        }
        if (s === 11 && bar % 2 === 1) drum('doum', t, 0.048);
        if (s === 8 && bar % 4 === 2) drum('tek', t, 0.02);
        var line = SAHRAWI_LINE[bar % 4];
        for (var i = 0; i < line.length; i++) {
          if (line[i][0] === s) {
            reed(mtof(62 + SABA[line[i][1]]), t, line[i][2] * sd, 0.048, {
              vib: 0.009, vibRate: 4.2, attack: 0.18, bright: 2000, breath: true, send: 0.36
            });
          }
        }
        if (bar % 4 === 3 && s === 4) {
          reed(mtof(50), t, sd * 10, 0.03, {
            vib: 0.007, vibRate: 3.6, attack: 0.3, bright: 1300, send: 0.42
          });
        }
      }
    },

    /* a hard game: ostinato bass, snare on the back beat, tense stabs */
    duel: {
      bpm: 112, mood: 'energy',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var root = [40, 40, 41, 38][bar % 4];
        if (s % 2 === 0) bass(mtof(root + (s % 4 === 2 ? 7 : 0)), t, sd * 1.5, 0.055);
        if (s === 0 || s === 3 || s === 8 || s === 11) drum('kick', t, 0.13);
        if (s === 4 || s === 12) drum('snare', t, 0.06);
        if (s % 2 === 1) drum('hat', t, 0.011);
        if (s === 0 || s === 10) {
          var stab = [52, 55, 59];
          for (var i = 0; i < stab.length; i++) {
            tone(mtof(stab[i]), 0.18, 0.018, 'sawtooth', t, {
              attack: 0.006, bus: mout(), filter: 'lowpass', filterFreq: 1800, q: 1.1
            });
          }
        }
        if (bar % 2 === 1 && s % 4 === 0) {
          pluck(mtof(76 + (s === 8 ? 3 : 0)), t, 0.3, 0.022, 'square', 2600, 0.14);
        }
      }
    },

    /* celebration: bright chords, a fanfare, a clap on the back beat */
    victory: {
      bpm: 104, mood: 'energy',
      play: function (step, t, sd) {
        var bar = Math.floor(step / 16), s = step % 16;
        var prog = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]];
        var ch = prog[bar % 4];
        if (s === 0) { pad(ch.map(mtof), t, sd * 16, 0.028); drum('kick', t, 0.12); }
        if (s === 8) drum('snare', t, 0.06);
        if (s % 2 === 1) drum('hat', t, 0.012);
        if (s % 2 === 0) bass(mtof(ch[0] - 12), t, sd * 1.6, 0.05);
        if (s === 0 || s === 6) {
          var fan = [0, 4, 7, 12];
          for (var i = 0; i < fan.length; i++) {
            tone(mtof(ch[0] + fan[i]), 0.30, 0.020, 'triangle', t + i * 0.022, {
              attack: 0.005, bus: mout()
            });
          }
        }
        if (s === 14 && bar % 2 === 1) bell(mtof(ch[2] + 12), t, 0.9, 0.03);
      }
    }
  };

  /* ---------- the music engine: two buses, so a change can cross-fade ---------- */

  var Music = (function () {
    var playing = null;   // { name, bus, step, nextTime, timer }
    var LOOK = 0.30;      // seconds scheduled ahead
    var TICK = 55;        // ms between scheduler calls
    var XFADE = 0.9;      // seconds of overlap between two tracks

    function stepDur(name) { return 60 / TRACKS[name].bpm / 4; }

    function tick(job) {
      if (!job || !ctx || !job.name || playing !== job) return;
      var sd = stepDur(job.name);
      var horizon = ctx.currentTime + LOOK;
      if (job.nextTime < ctx.currentTime - 0.2) job.nextTime = ctx.currentTime + 0.05;  /* tab was asleep: catch up, don't burst */
      var guardCount = 0;
      musicOut = job.bus;
      while (job.nextTime < horizon && guardCount++ < 64) {
        try { TRACKS[job.name].play(job.step, job.nextTime, sd); } catch (e) {}
        job.nextTime += sd;
        job.step++;
      }
      musicOut = null;
    }

    function kill(job) {
      if (job && job.timer) { clearInterval(job.timer); job.timer = null; }
    }

    return {
      /* the level the live music bus should sit at right now */
      level: function (m, instant) {
        if (!ctx) return;
        var secs = instant ? 0 : 0.2;
        if (playing) ramp(playing.bus.gain, m, ctx.currentTime, secs);
      },

      start: function (name) {
        if (!ctx || !TRACKS[name]) return;
        if (playing && playing.name === name) return;
        var m = clamp(num(store('musicVolume', 0.4), 0.4), 0, 1);
        var t = ctx.currentTime;
        /* the bus that is not in use: the old track keeps ringing there while it
           fades, so nothing is cut off in the middle of a note */
        var bus = (playing && playing.bus === busA) ? busB : busA;
        var other = bus === busA ? busB : busA;
        kill(playing);
        playing = null;
        ramp(other.gain, 0, t, XFADE);

        try {
          bus.gain.cancelScheduledValues(t);
          bus.gain.setValueAtTime(0, t);
        } catch (e) { bus.gain.value = 0; }
        var job = { name: name, bus: bus, step: 0, nextTime: t + 0.08, timer: null };
        playing = job;
        ramp(bus.gain, m, t, XFADE);
        job.timer = setInterval(function () { tick(job); }, TICK);
        tick(job);
      },

      stop: function () {
        if (!ctx) { playing = null; return; }
        var t = ctx.currentTime;
        kill(playing);
        playing = null;
        ramp(busA.gain, 0, t, 0.18);
        ramp(busB.gain, 0, t, 0.18);
        musicOut = null;
      },

      isPlaying: function () { return !!playing; },
      track: function () { return playing ? playing.name : null; }
    };
  })();

  /* ---------- the extra music and effect chips in settings ----------
     js/app.js builds the music row from its own four tracks; the new tracks and the
     few extra effect previews are added here, so nothing outside this file has to
     change when a track is added. */

  var NEW_TRACKS = ['night', 'rain', 'cairo', 'darb', 'duel', 'victory', 'fallahi', 'sahrawi'];
  var EXTRA_FX = ['draw', 'illegal', 'clockTick', 'clockWarn'];

  var NAMES = {
    ar: {
      night: 'سهرة هادية', rain: 'مطر على إسكندرية', cairo: 'مشوار القاهرة',
      darb: 'دربكة', duel: 'مباراة حامية', victory: 'احتفال',
      fallahi: 'فلاحي', sahrawi: 'صحراوي',
      draw: 'تعادل', illegal: 'نقلة ممنوعة', clockTick: 'تكة الساعة', clockWarn: 'تحذير الوقت',
      moreMusic: 'موسيقى إضافية', moreSfx: 'أصوات إضافية'
    },
    eg: {
      night: 'سهرة هادية', rain: 'مطر إسكندرية', cairo: 'مشوار القاهرة',
      darb: 'دربكة', duel: 'ماتش حامي', victory: 'احتفال',
      fallahi: 'فلاحي', sahrawi: 'صحراوي',
      draw: 'تعادل', illegal: 'نقلة ممنوعة', clockTick: 'تكة الساعة', clockWarn: 'تحذير الوقت',
      moreMusic: 'موسيقى زيادة', moreSfx: 'أصوات زيادة'
    },
    'en-US': {
      night: 'Late night', rain: 'Rainy window', cairo: 'City walk',
      darb: 'Dabke', duel: 'Hard game', victory: 'Celebration',
      fallahi: 'Fellahi', sahrawi: 'Desert',
      draw: 'Draw', illegal: 'Illegal move', clockTick: 'Clock tick', clockWarn: 'Time warning',
      moreMusic: 'More music', moreSfx: 'More effects'
    },
    'en-GB': {
      night: 'Late night', rain: 'Rainy window', cairo: 'City walk',
      darb: 'Dabke', duel: 'Hard game', victory: 'Celebration',
      fallahi: 'Fellahi', sahrawi: 'Desert',
      draw: 'Draw', illegal: 'Illegal move', clockTick: 'Clock tick', clockWarn: 'Time warning',
      moreMusic: 'More music', moreSfx: 'More effects'
    }
  };

  function uiLang() {
    var l = null;
    try { if (window.I18N && I18N.getLang) l = I18N.getLang(); } catch (e) {}
    if (l === 'en') l = 'en-US';
    return NAMES[l] ? l : 'en-US';
  }
  function nm(k) { return NAMES[uiLang()][k] || NAMES['en-US'][k]; }

  function clearOn(row, keep) {
    var all = row.querySelectorAll('.chip');
    for (var i = 0; i < all.length; i++) {
      if (all[i] !== keep) all[i].classList.remove('on');
    }
  }

  function injectExtras() {
    var page = document.querySelector('#view .page.settings') || document.querySelector('.page.settings');
    if (!page) return;

    var row = page.querySelector('#musicRow');
    if (row && !row.querySelector('[data-music="night"]')) {
      var trackOn = store('musicTrack', 'calm');
      var musicOn = store('music', true) !== false;
      NEW_TRACKS.forEach(function (k) {
        var b = document.createElement('button');
        b.className = 'chip' + (musicOn && k === trackOn ? ' on' : '');
        b.dataset.music = k;
        b.textContent = nm(k);
        b.addEventListener('click', function () {
          try { Sound.setMusicTrack(k); Sound.refresh(); } catch (e) {}
          clearOn(row, b);
          b.classList.add('on');
        });
        row.appendChild(b);
      });
      /* js/app.js only knows its own chips: keep the row honest whichever one is pressed */
      if (!row.__sndHooked) {
        row.__sndHooked = true;
        row.addEventListener('click', function (ev) {
          var chip = ev.target && ev.target.closest ? ev.target.closest('.chip') : null;
          if (chip && chip.dataset.music) setTimeout(function () { clearOn(row, chip); chip.classList.add('on'); }, 0);
        }, true);
      }
    }

    var test = page.querySelector('#testRow');
    if (test && !test.querySelector('[data-fx="clockTick"]')) {
      EXTRA_FX.forEach(function (k) {
        var b = document.createElement('button');
        b.className = 'chip';
        b.dataset.fx = k;
        b.textContent = nm(k);
        b.addEventListener('click', function () {
          try { Sound.preview(k); } catch (e) {}
        });
        test.appendChild(b);
      });
    }
  }

  function hookSettings() {
    if (!window.App || App.__sndSettingsHooked) return;
    var orig = App.renderSettings;
    if (typeof orig !== 'function') return;
    App.renderSettings = function () {
      var out = orig.apply(App, arguments);
      try { injectExtras(); } catch (e) {}
      return out;
    };
    App.__sndSettingsHooked = true;
  }

  /* ---------- public API ---------- */

  var Sound = {
    unlock: function () { wire(); unlock(); },
    isReady: function () { return !!ctx && ctx.state === 'running'; },

    /* existing calls from the game */
    on: function () { return sfxOn(); },
    setVolume: function (v) {
      Store.set('volume', clamp(num(v, 0.6), 0, 1));
      mix(false);
    },

    move: function () { play('move'); buzz('move'); },
    capture: function () { play('capture'); buzz('capture'); },
    castle: function () { play('castle'); buzz('move'); },
    check: function () { play('check'); buzz('check'); },
    promote: function () { play('promote'); },
    win: function () { play('win'); },
    lose: function () { play('lose'); },
    draw: function () { play('draw'); },
    click: function () { play('click'); },
    illegal: function () { play('illegal'); buzz('illegal'); },

    /* one effect by name, obeying the switches and that effect's own level */
    fx: function (name) { play(name); },

    /* thirty seconds left: a soft two-note warning */
    clockWarn: function () { play('clockWarn'); },
    /* the last ten seconds: a tick that gets higher and louder as the clock runs out */
    clockTick: function (sec) {
      var k = Math.max(0, Math.min(10, sec == null ? 10 : sec));
      TICK_SEC = k;
      try { play('clockTick'); } finally { TICK_SEC = null; }
      if (k <= 3) buzz('move');
    },
    haptic: function (kind) { buzz(kind); },
    hapticsOn: function () { return hapticsOn(); },
    setHaptics: function (v) { Store.set('haptics', !!v); },

    /* settings */
    setSfx: function (v) { Store.set('sound', !!v); mix(false); },
    setMuted: function (v) { Store.set('muted', !!v); mix(false); },
    isMuted: function () { return isMuted(); },
    setMusic: function (v) { Store.set('music', !!v); mix(false); },
    setMusicTrack: function (t) {
      if (!TRACKS[t]) t = 'calm';
      Store.set('musicTrack', t);
      Store.set('music', true);
      if (!ctx) { wire(); return; }
      mix(false);
      sync();
    },
    setMusicVolume: function (v) {
      Store.set('musicVolume', clamp(num(v, 0.4), 0, 1));
      mix(false);
    },
    refresh: function () { if (!ctx) { wire(); return; } mix(false); },
    musicPlaying: function () { return Music.isPlaying(); },
    musicName: function () { return Music.track(); },
    tracks: function () { return Object.keys(TRACKS); },
    trackMood: function (t) { return TRACKS[t] ? TRACKS[t].mood : null; },
    trackBpm: function (t) { return TRACKS[t] ? TRACKS[t].bpm : null; },

    /* the per-effect levels, saved under their own key */
    fxLevels: function () { return fxMix(); },
    setFxLevel: function (name, v) {
      if (!Object.prototype.hasOwnProperty.call(FX_MIX, name)) return fxMix();
      var m = fxMix();
      m[name] = clamp(num(Number(v), 1), 0, 1.5);
      Store.set('sfxMix', m);
      return m;
    },

    /* hear one effect from the settings page, even if effects are switched off */
    preview: function (name) {
      if (!guard()) return;
      var target = clamp(num(store('volume', 0.6), 0.6), 0, 1);
      try {
        sfxBus.gain.cancelScheduledValues(ctx.currentTime);
        sfxBus.gain.setValueAtTime(target, ctx.currentTime);
      } catch (e) {}
      play(name, true);
      setTimeout(function () { if (ctx) mix(false); }, 1400);
    }
  };

  wire();
  window.Sound = Sound;
  window.Music = Music;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { try { hookSettings(); } catch (e) {} });
  else { try { hookSettings(); } catch (e) {} }
})();
