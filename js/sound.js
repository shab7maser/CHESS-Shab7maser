/* Sound effects and background music, all synthesised live with the Web Audio API.
   No audio files, no libraries. Nothing is created until the player touches the page,
   and nothing runs while the tab is hidden or the sound is muted. */
(function () {
  var AC = window.AudioContext || window.webkitAudioContext;

  var ctx = null;        // the audio context
  var master = null;     // final stage: carries the full mute
  var limiter = null;    // keeps overlapping sounds from clipping
  var sfxBus = null;     // effects level
  var musicBus = null;   // music level
  var delay = null, delayFb = null, delayWet = null;
  var noiseBuf = null;

  var unlocked = false;
  var hidden = false;
  var wired = false;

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
    if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
    try { navigator.vibrate(HAP[kind] || HAP.move); } catch (e) {}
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

    musicBus = ctx.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(master);

    /* a small echo so the music has some room; kept quiet so it never builds up */
    delay = ctx.createDelay(1.0);
    delay.delayTime.value = 0.31;
    delayFb = ctx.createGain();
    delayFb.gain.value = 0.24;
    delayWet = ctx.createGain();
    delayWet.gain.value = 0.3;
    var dlp = ctx.createBiquadFilter();
    dlp.type = 'lowpass';
    dlp.frequency.value = 2200;
    delay.connect(dlp);
    dlp.connect(delayFb);
    delayFb.connect(delay);
    delay.connect(delayWet);
    delayWet.connect(musicBus);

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
    var bus = muted0();
    var s = sfxOn() ? clamp(num(store('volume', 0.6), 0.6), 0, 1) : 0;
    var m = musicWanted() ? clamp(num(store('musicVolume', 0.4), 0.4), 0, 1) : 0;
    ramp(master.gain, bus ? 0 : 1, t, instant ? 0 : 0.08);
    ramp(sfxBus.gain, s, t, instant ? 0 : 0.05);
    ramp(musicBus.gain, m, t, instant ? 0 : 0.15);
    sync();
  }
  function muted0() { return isMuted(); }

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
  function noise(dur, freq, q, gain, type, when, rate) {
    if (!ctx) return;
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
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(sfxBus);
    try { src.start(t0, Math.random() * 0.4, dur + 0.03); } catch (e) { src.start(t0); }
    src.onended = function () { drop([src, f, g]); };
  }

  /* one shaped oscillator note */
  function tone(freq, dur, gain, type, when, opt) {
    if (!ctx) return;
    opt = opt || {};
    var t0 = when == null ? now() : when;
    var o = ctx.createOscillator();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(Math.max(20, opt.to), t0 + (opt.glide || dur));
    if (opt.detune) o.detune.value = opt.detune;
    var g = ctx.createGain();
    var atk = opt.attack == null ? 0.008 : opt.attack;
    var peak = Math.max(0.0002, gain);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + atk);
    if (opt.hold) g.gain.setValueAtTime(peak, t0 + atk + opt.hold);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    var out = o;
    var f = null;
    if (opt.filter) {
      f = ctx.createBiquadFilter();
      f.type = opt.filter;
      f.frequency.value = opt.filterFreq || 1200;
      f.Q.value = opt.q || 1;
      o.connect(f); out = f;
    }
    out.connect(g);
    g.connect(opt.bus || sfxBus);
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

  var FX = {
    move: function (t0) {
      noise(0.045, 1750 + Math.random() * 400, 1.5, 0.30, 'bandpass', t0);
      tone(205 + Math.random() * 25, 0.075, 0.10, 'triangle', t0, { to: 150, glide: 0.05 });
      tone(1350, 0.014, 0.045, 'square', t0, { filter: 'bandpass', filterFreq: 1800, q: 1.4 });
    },
    capture: function (t0) {
      noise(0.135, 820, 0.9, 0.42, 'lowpass', t0);
      noise(0.05, 2300, 1.3, 0.20, 'bandpass', t0 + 0.012);
      tone(155, 0.17, 0.17, 'sine', t0, { to: 68, glide: 0.13 });
      tone(300, 0.08, 0.09, 'sawtooth', t0, { filter: 'lowpass', filterFreq: 900, q: 0.8 });
    },
    castle: function (t0) {
      noise(0.045, 1800, 1.5, 0.26, 'bandpass', t0);
      tone(200, 0.075, 0.09, 'triangle', t0, { to: 148, glide: 0.05 });
      noise(0.05, 1450, 1.5, 0.24, 'bandpass', t0 + 0.115);
      tone(172, 0.085, 0.09, 'triangle', t0 + 0.115, { to: 126, glide: 0.05 });
    },
    check: function (t0) {
      tone(1046.5, 0.10, 0.12, 'sine', t0);
      tone(523.25, 0.22, 0.05, 'triangle', t0, { attack: 0.004 });
      tone(1568, 0.17, 0.10, 'sine', t0 + 0.088);
      noise(0.03, 3200, 1.6, 0.07, 'bandpass', t0 + 0.088);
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
      tone(880, 0.032, 0.05, 'sine', t0, { attack: 0.003 });
      noise(0.014, 4200, 2, 0.03, 'bandpass', t0);
    },
    illegal: function (t0) {
      tone(160, 0.10, 0.10, 'sawtooth', t0, { filter: 'lowpass', filterFreq: 700, q: 0.9 });
      tone(148, 0.10, 0.10, 'sawtooth', t0 + 0.13, { filter: 'lowpass', filterFreq: 700, q: 0.9 });
    }
  };

  function play(name, force) {
    if (!FX[name]) return;
    if (!force && !sfxOn()) return;
    if (!force && isMuted()) return;
    if (!guard()) return;
    FX[name](ctx.currentTime);
  }

  /* ---------- music ---------- */

  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }

  function pad(freqs, t, dur, gain) {
    if (!ctx) return;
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
        o.connect(lp); lp.connect(g); g.connect(musicBus);
        o.start(t); o.stop(t + dur + 0.05);
        o.onended = (function (nodes) { return function () { drop(nodes); }; })([o, lp, g]);
      }
    }
  }

  function pluck(freq, t, dur, gain, type, bright, sendAmt) {
    if (!ctx) return;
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
    lp.connect(g); g.connect(musicBus);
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
    tone(freq, dur, gain, 'triangle', t, { attack: 0.012, bus: musicBus, filter: 'lowpass', filterFreq: 420, q: 0.7 });
  }

  function drum(kind, t, gain) {
    if (kind === 'kick') {
      tone(120, 0.20, gain, 'sine', t, { to: 44, glide: 0.14, attack: 0.004, bus: musicBus });
      return;
    }
    if (kind === 'snare') {
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer();
      var f = ctx.createBiquadFilter();
      f.type = 'bandpass'; f.frequency.value = 1900; f.Q.value = 0.9;
      var g = ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.13);
      src.connect(f); f.connect(g); g.connect(musicBus);
      src.start(t, Math.random() * 0.4, 0.15);
      src.onended = function () { drop([src, f, g]); };
      return;
    }
    /* hat */
    var hs = ctx.createBufferSource();
    hs.buffer = noiseBuffer();
    var hf = ctx.createBiquadFilter();
    hf.type = 'highpass'; hf.frequency.value = 7000;
    var hg = ctx.createGain();
    hg.gain.setValueAtTime(gain, t);
    hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.045);
    hs.connect(hf); hf.connect(hg); hg.connect(musicBus);
    hs.start(t, Math.random() * 0.4, 0.06);
    hs.onended = function () { drop([hs, hf, hg]); };
  }

  /* --- the four tracks --- */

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

  var TRACKS = {
    /* slow, warm, no drums */
    calm: {
      bpm: 58,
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
      bpm: 76,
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
      bpm: 100,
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
              attack: 0.008, bus: musicBus, filter: 'lowpass', filterFreq: 2200, q: 1.2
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
      bpm: 92,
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
    }
  };

  var Music = (function () {
    var playing = false;
    var name = null;
    var timer = null;
    var nextTime = 0;
    var step = 0;
    var LOOK = 0.30;   /* seconds scheduled ahead */
    var TICK = 55;     /* ms between scheduler calls */

    function stepDur() { return 60 / TRACKS[name].bpm / 4; }

    function tick() {
      if (!playing || !ctx || !name) return;
      var horizon = ctx.currentTime + LOOK;
      if (nextTime < ctx.currentTime - 0.2) nextTime = ctx.currentTime + 0.05;  /* tab was asleep: catch up, don't burst */
      var guardCount = 0;
      while (nextTime < horizon && guardCount++ < 64) {
        TRACKS[name].play(step, nextTime, stepDur());
        nextTime += stepDur();
        step++;
      }
    }

    return {
      start: function (t) {
        if (!ctx || !TRACKS[t]) return;
        if (playing && name === t) return;
        Music.stop();
        name = t;
        playing = true;
        step = 0;
        nextTime = ctx.currentTime + 0.10;
        if (musicBus) {
          var target = clamp(num(store('musicVolume', 0.4), 0.4), 0, 1);
          ramp(musicBus.gain, target, ctx.currentTime, 1.6);
        }
        timer = setInterval(tick, TICK);
        tick();
      },
      stop: function () {
        if (timer) { clearInterval(timer); timer = null; }
        playing = false;
        name = null;
        step = 0;
      },
      isPlaying: function () { return playing; },
      track: function () { return name; }
    };
  })();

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

    /* thirty seconds left: a soft two-note warning */
    clockWarn: function () {
      if (!sfxOn() || isMuted()) return;
      if (!guard()) return;
      var t0 = ctx.currentTime;
      tone(740, 0.12, 0.09, 'triangle', t0, { attack: 0.004 });
      tone(560, 0.20, 0.09, 'triangle', t0 + 0.13, { attack: 0.004 });
      noise(0.05, 2600, 1.2, 0.05, 'bandpass', t0);
    },
    /* the last ten seconds: a tick that gets higher and louder as the clock runs out */
    clockTick: function (sec) {
      if (!sfxOn() || isMuted()) return;
      if (!guard()) return;
      var t0 = ctx.currentTime;
      var k = Math.max(0, Math.min(10, sec == null ? 10 : sec));
      var rise = 10 - k;
      var f = 520 + rise * 58;
      var g = 0.045 + rise * 0.008;
      tone(f, k <= 3 ? 0.10 : 0.065, g, 'square', t0, {
        attack: 0.002, filter: 'lowpass', filterFreq: 2400, q: 0.8
      });
      noise(0.02, 3200, 2, g * 0.55, 'bandpass', t0);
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
      Store.set('musicTrack', TRACKS[t] ? t : 'calm');
      Store.set('music', true);
      if (ctx) {
        /* fade the old track out first: its notes are scheduled seconds ahead,
           so stopping alone leaves the previous music ringing over the new one */
        try {
          var now = ctx.currentTime;
          if (musicBus) {
            musicBus.gain.cancelScheduledValues(now);
            musicBus.gain.setValueAtTime(musicBus.gain.value, now);
            musicBus.gain.linearRampToValueAtTime(0.0001, now + 0.12);
          }
        } catch (e) {}
        Music.stop();
        setTimeout(function () { mix(false); }, 150);
      }
    },
    setMusicVolume: function (v) {
      Store.set('musicVolume', clamp(num(v, 0.4), 0, 1));
      mix(false);
    },
    refresh: function () { if (!ctx) { wire(); return; } mix(false); },
    musicPlaying: function () { return Music.isPlaying(); },
    musicName: function () { return Music.track(); },
    tracks: function () { return Object.keys(TRACKS); },

    /* hear one effect from the settings page, even if effects are switched off */
    preview: function (name) {
      if (!guard()) return;
      var was = sfxBus.gain.value;
      var target = clamp(num(store('volume', 0.6), 0.6), 0, 1);
      try { sfxBus.gain.cancelScheduledValues(ctx.currentTime); sfxBus.gain.setValueAtTime(target, ctx.currentTime); } catch (e) {}
      play(name, true);
      setTimeout(function () { if (ctx) mix(false); }, 1400);
    }
  };

  wire();
  window.Sound = Sound;
  window.Music = Music;
})();
