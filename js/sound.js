/* Small synthesised sound effects - no audio files needed. */
(function () {
  var ctx = null;
  var master = null;

  function ensure() {
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = (Store.get('volume') || 0.6);
      master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }

  function noise(dur, freq, gain, type) {
    var c = ensure(); if (!c) return;
    var n = Math.floor(c.sampleRate * dur);
    var buf = c.createBuffer(1, n, c.sampleRate);
    var d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    var src = c.createBufferSource(); src.buffer = buf;
    var f = c.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.value = freq;
    var g = c.createGain(); g.gain.value = gain;
    src.connect(f); f.connect(g); g.connect(master);
    src.start();
  }

  function tone(freq, dur, gain, type, delay) {
    var c = ensure(); if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var o = c.createOscillator(); o.type = type || 'sine'; o.frequency.value = freq;
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  var Sound = {
    on: function () { return !!Store.get('sound'); },
    setVolume: function (v) { Store.set('volume', v); if (master) master.gain.value = v; },
    move: function () { if (!Sound.on()) return; noise(0.055, 1100, 0.22); tone(190, 0.05, 0.06, 'triangle'); },
    capture: function () { if (!Sound.on()) return; noise(0.11, 700, 0.34); tone(120, 0.09, 0.1, 'square'); },
    castle: function () { if (!Sound.on()) return; noise(0.06, 900, 0.2); setTimeout(function () { noise(0.06, 800, 0.2); }, 90); },
    check: function () { if (!Sound.on()) return; tone(880, 0.1, 0.13, 'sine'); tone(1180, 0.12, 0.11, 'sine', 0.09); },
    promote: function () { if (!Sound.on()) return; tone(520, 0.1, 0.11); tone(660, 0.1, 0.11, 'sine', 0.08); tone(880, 0.16, 0.12, 'sine', 0.16); },
    illegal: function () { if (!Sound.on()) return; tone(150, 0.09, 0.12, 'sawtooth'); },
    win: function () { if (!Sound.on()) return; tone(523, 0.16, 0.12); tone(659, 0.16, 0.12, 'sine', 0.13); tone(784, 0.16, 0.12, 'sine', 0.26); tone(1046, 0.32, 0.13, 'sine', 0.39); },
    lose: function () { if (!Sound.on()) return; tone(392, 0.2, 0.11); tone(311, 0.22, 0.11, 'sine', 0.17); tone(233, 0.4, 0.11, 'sine', 0.36); },
    draw: function () { if (!Sound.on()) return; tone(440, 0.18, 0.1); tone(440, 0.24, 0.1, 'sine', 0.2); },
    click: function () { if (!Sound.on()) return; tone(660, 0.04, 0.06, 'sine'); },
    unlock: function () { ensure(); }
  };

  window.Sound = Sound;
})();
