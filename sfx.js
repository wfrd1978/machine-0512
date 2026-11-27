/* Geluid via Web Audio. Alles faalt stil als audio niet beschikbaar is. */
(function (root) {
  var H = root.HOSEA = root.HOSEA || {};
  var ctx = null;
  var SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

  function noteFreq(name) {
    var m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
    if (!m) return 0;
    var n = SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    var midi = (parseInt(m[3], 10) + 1) * 12 + n;
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function unlock() {
    try {
      var AC = root.AudioContext || root.webkitAudioContext;
      if (!AC) return false;
      if (!ctx) ctx = new AC();
      if (ctx.state !== 'running' && ctx.resume) ctx.resume();
      return true;
    } catch (e) { return false; }
  }

  function tone(freq, start, dur, type, vol) {
    if (!ctx || !freq) return;
    try {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'square';
      o.frequency.value = freq;
      var t = ctx.currentTime + start;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(t); o.stop(t + dur + 0.02);
    } catch (e) { /* stil falen */ }
  }

  // Gehoortest: hoge piep, zachte piep, zakje chips (ritselende ruisjes).
  function testSound(kind) {
    if (!ctx) return;
    if (kind === 'high') return tone(3000, 0, 0.6, 'sine', 0.12);
    if (kind === 'soft') return tone(800, 0, 0.8, 'sine', 0.012);
    if (kind === 'chips') {
      try {
        var len = 1.4, buf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * len), ctx.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < d.length; i++) {
          var tt = i / ctx.sampleRate, crackle = Math.random() < 0.02 ? 1 : 0.15;
          d[i] = (Math.random() * 2 - 1) * crackle * (0.6 + 0.4 * Math.sin(tt * 37)) * Math.min(1, (len - tt) * 3);
        }
        var src = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
        src.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 2500; g.gain.value = 0.5;
        src.connect(hp); hp.connect(g); g.connect(out());
        src.start();
      } catch (e) { /* stil */ }
    }
  }
  function beep(freq, ms) { tone(freq, 0, (ms || 120) / 1000, 'square', 0.08); }
  function tick() { tone(1400, 0, 0.03, 'square', 0.05); }
  function wrong() { tone(220, 0, 0.18, 'sawtooth', 0.1); tone(150, 0.18, 0.3, 'sawtooth', 0.1); }
  function right() { tone(660, 0, 0.1, 'square', 0.08); tone(990, 0.1, 0.18, 'square', 0.08); }
  function fanfare() {
    [['C5', 0, 0.15], ['E5', 0.15, 0.15], ['G5', 0.3, 0.15], ['C6', 0.45, 0.6], ['G5', 0.75, 0.15], ['C6', 0.9, 0.8]]
      .forEach(function (n) { tone(noteFreq(n[0]), n[1], n[2], 'square', 0.1); });
  }
  /* Piano: een paar boventonen met snelle aanslag en uitklinken, via één
     master-volume zodat we het stuk kunnen afbreken (stop). */
  var master = null;
  function out() {
    if (!master) {
      var comp = ctx.createDynamicsCompressor();
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(comp); comp.connect(ctx.destination);
    }
    return master;
  }
  var PARTIALS = [[1, 1], [2, 0.5], [3, 0.22], [4, 0.12], [5, 0.06], [6, 0.03]];
  function piano(freq, start, dur, vol) {
    if (!ctx || !freq) return;
    try {
      var t = ctx.currentTime + start, v = vol || 0.2;
      var ring = Math.max(0.4, dur);
      var env = ctx.createGain(), lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(Math.min(9000, freq * 10), t);
      lp.frequency.exponentialRampToValueAtTime(Math.max(500, freq * 2.5), t + ring);
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(v, t + 0.006);
      env.gain.exponentialRampToValueAtTime(v * 0.3, t + 0.35);
      env.gain.exponentialRampToValueAtTime(0.0001, t + ring);
      env.connect(lp); lp.connect(out());
      PARTIALS.forEach(function (p, k) {
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine';
        o.frequency.value = freq * p[0] * (1 + k * 0.0004); // klein beetje 'snaar'-onzuiverheid
        g.gain.value = p[1];
        o.connect(g); g.connect(env);
        o.start(t); o.stop(t + ring + 0.05);
      });
    } catch (e) { /* stil falen */ }
  }
  // Speelt meerdere stemmen tegelijk. Elke stem: [['G5', 2], ['G3+Eb4', 1], ['r', 1]], duur in achtsten.
  function playScore(voices, eighth) {
    if (!ctx) return 0;
    var e = eighth || 0.5, total = 0;
    voices.forEach(function (voice) {
      var t = 0.05;
      voice.notes.forEach(function (n) {
        if (n[0] !== 'r') {
          n[0].split('+').forEach(function (name, k) {
            piano(noteFreq(name), t, Math.max(voice.ring || 0, n[1] * e * 1.4), voice.vol * (k ? 0.8 : 1));
          });
        }
        t += n[1] * e;
      });
      total = Math.max(total, t);
    });
    return total;
  }
  function playNotes(notes, bpm) { return playScore([{ notes: notes, vol: 0.22 }], 60 / (bpm || 100)); }
  function playNote(name) { piano(noteFreq(name), 0, 1.2, 0.25); }
  /* Spraak (Web Speech API): robotstem in het Nederlands.
     Moet vanuit een tik/klik gestart worden (iOS). Geeft false als het niet kan. */
  function nlVoice(ss) {
    try {
      var vs = ss.getVoices() || [];
      return vs.filter(function (v) { return /^nl[-_]NL/i.test(v.lang); })[0] ||
             vs.filter(function (v) { return /^nl/i.test(v.lang); })[0] || null;
    } catch (e) { return null; }
  }
  var spoken = []; // houd uitingen vast, anders ruimt de browser ze soms op en blijft het stil
  function say(lines, onStart, onEnd) {
    var ss = root.speechSynthesis, U = root.SpeechSynthesisUtterance;
    if (!ss || !U) return false;
    try {
      // Alleen afbreken als er echt iets loopt: cancel() vlak voor speak() maakt Chrome stil.
      if (ss.speaking || ss.pending) ss.cancel();
      var voice = nlVoice(ss);
      spoken = [];
      lines.forEach(function (text, i) {
        var u = new U(text);
        u.lang = 'nl-NL';
        if (voice) u.voice = voice;
        u.pitch = 0.6;   // lage robotstem
        u.rate = 0.95;
        u.volume = 1;
        u.onstart = function () { if (onStart) onStart(i); };
        if (i === lines.length - 1) u.onend = u.onerror = function () { if (onEnd) onEnd(); };
        spoken.push(u);
        ss.speak(u);
      });
      if (ss.paused && ss.resume) ss.resume();
      return true;
    } catch (e) { return false; }
  }
  function speaking() { try { return !!(root.speechSynthesis && (root.speechSynthesis.speaking || root.speechSynthesis.pending)); } catch (e) { return false; } }
  function hush() { try { if (root.speechSynthesis) root.speechSynthesis.cancel(); } catch (e) { /* stil */ } }

  /* ---------- De stem van H.O.S.E.A. ----------
     Opgenomen zinnen (voice/s<station>.mp4 + voice/manifest.js) via Web Audio.
     speak(text, node) → Promise die klaar is als de zin is uitgesproken.
     Zonder geluid (of met stem uit) wacht hij ongeveer de leestijd. */
  var VOICE_RATE = 0.92;               // iets lager = robotachtiger
  var sprites = {}, voiceId = 0, voiceSrc = null, liveSrcs = [], voiceTimer = 0, voiceDone = null, analyser = null, levelBuf = null;
  var muted = false;
  try { muted = root.localStorage && root.localStorage.getItem('hosea-stem') === 'uit'; } catch (e) { /* privé-modus */ }

  function voiceOut() {
    if (!analyser) {
      analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      levelBuf = new Uint8Array(analyser.fftSize);
      var g = ctx.createGain();
      g.gain.value = 1.6;
      g.connect(analyser);
      analyser.connect(ctx.destination);
      analyser._in = g;
    }
    return analyser._in;
  }
  function loadSprite(k) {
    if (!sprites[k]) {
      sprites[k] = fetch('voice/s' + k + '.mp4').then(function (r) {
        if (!r.ok) throw new Error('geen stem');
        return r.arrayBuffer();
      }).then(function (buf) {
        return new Promise(function (ok, fail) { ctx.decodeAudioData(buf, ok, fail); });
      });
      sprites[k].catch(function () { delete sprites[k]; });
    }
    return sprites[k];
  }
  function preloadVoice(k) {
    if (!ctx || !root.fetch) return;
    try { loadSprite(k).catch(function () {}); } catch (e) { /* stil */ }
  }
  function readTime(text) { return Math.min(5000, 700 + String(text).length * 45); }
  function hushVoice() {
    voiceId++;
    clearTimeout(voiceTimer);
    // Alle nog lopende stukjes stem stoppen (Safari speelt anders soms door).
    liveSrcs.forEach(function (x) { try { x.stop(); } catch (e) { /* al gestopt */ } });
    liveSrcs = []; voiceSrc = null;
    if (voiceDone) { var d = voiceDone; voiceDone = null; d(); }
  }
  function speak(text, node) {
    hushVoice();
    var my = voiceId;
    return new Promise(function (resolve) {
      var finished = false;
      function finish() {
        if (finished) return; finished = true;
        if (node && node.classList) node.classList.remove('speaking');
        if (voiceDone === finish) voiceDone = null;
        resolve();
      }
      voiceDone = finish;
      var map = root.HOSEA && root.HOSEA.voiceMap, m = map && map[text];
      if (muted || !ctx || !m || !root.fetch) { voiceTimer = setTimeout(finish, muted ? readTime(text) : 400); return; }
      if (node && node.classList) node.classList.add('speaking');
      loadSprite(m[0]).then(function (buf) {
        if (my !== voiceId) return;
        var src = ctx.createBufferSource();
        src.buffer = buf;
        src.playbackRate.value = VOICE_RATE;
        src.connect(voiceOut());
        var from = Math.max(0, m[1] - 0.06), len = m[2] + 0.14;
        var now = ctx.currentTime;
        src.start(now, from, len);
        src.stop(now + len / VOICE_RATE + 0.02);   // expliciet stoppen: Safari negeert soms de duur
        src.onended = function () { liveSrcs = liveSrcs.filter(function (x) { return x !== src; }); };
        liveSrcs.push(src);
        voiceSrc = src;
        voiceTimer = setTimeout(function () { if (my === voiceId) voiceSrc = null; finish(); }, len / VOICE_RATE * 1000);
      }).catch(function () { if (my === voiceId) voiceTimer = setTimeout(finish, readTime(text)); });
    });
  }
  /* Neuriën: één robot-'hmmm'-stem die legato de melodie volgt (een octaaf lager),
     via dezelfde uitgang als de stem zodat de mond meebeweegt. Geeft de duur terug. */
  var humUntil = 0, humNodes = [];
  function hum(notes, eighth) {
    if (!ctx) return 0;
    try {
      var e = eighth || 0.5, t0 = ctx.currentTime + 0.05, t = 0;
      var o = ctx.createOscillator(), lfo = ctx.createOscillator(), lfoG = ctx.createGain();
      var lp = ctx.createBiquadFilter(), nasal = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth';
      lfo.frequency.value = 5.2; lfoG.gain.value = 3;          // vibrato
      lfo.connect(lfoG); lfoG.connect(o.frequency);
      lp.type = 'lowpass'; lp.frequency.value = 850; lp.Q.value = 0.7;   // gesloten mond: "mmm"
      nasal.type = 'peaking'; nasal.frequency.value = 280; nasal.Q.value = 1.4; nasal.gain.value = 9;
      o.connect(lp); lp.connect(nasal); nasal.connect(g); g.connect(voiceOut());
      g.gain.setValueAtTime(0.0001, t0);
      var first = notes.filter(function (n) { return n[0] !== 'r'; })[0];
      if (first) o.frequency.setValueAtTime(noteFreq(first[0]) / 2, t0);
      notes.forEach(function (n) {
        var at = t0 + t, len = n[1] * e;
        if (n[0] === 'r') { g.gain.setTargetAtTime(0.0001, at, 0.04); }
        else {
          o.frequency.setTargetAtTime(noteFreq(n[0]) / 2, at, 0.025);   // glijdend, zoals een stem
          g.gain.setTargetAtTime(0.2, at, 0.03);
          g.gain.setTargetAtTime(0.12, at + Math.max(0.05, len - 0.08), 0.03); // klein adempauzetje
        }
        t += len;
      });
      g.gain.setTargetAtTime(0.0001, t0 + t, 0.2);
      o.start(t0); lfo.start(t0); o.stop(t0 + t + 1.2); lfo.stop(t0 + t + 1.2);
      humNodes = [o, lfo];
      humUntil = t0 + t + 0.4;
      return t + 0.6;
    } catch (err) { return 0; }
  }
  function stopHum() {
    humNodes.forEach(function (n) { try { n.stop(); } catch (e) { /* al gestopt */ } });
    humNodes = []; humUntil = 0;
  }

  // Hoe hard de stem nu klinkt (0–1), voor de mond van de robot.
  function voiceLevel() {
    if (!analyser || (!voiceSrc && !(ctx && ctx.currentTime < humUntil))) return 0;
    analyser.getByteTimeDomainData(levelBuf);
    var sum = 0;
    for (var i = 0; i < levelBuf.length; i++) { var v = (levelBuf[i] - 128) / 128; sum += v * v; }
    return Math.min(1, Math.sqrt(sum / levelBuf.length) * 2.2);
  }
  function setMuted(on) {
    muted = !!on;
    try { root.localStorage.setItem('hosea-stem', muted ? 'uit' : 'aan'); } catch (e) { /* stil */ }
    if (muted) hushVoice();
  }

  function stop() {
    hush();
    hushVoice();
    stopHum();
    if (!ctx || !master) return;
    try { master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.05); } catch (e) { /* stil */ }
    master = null; // volgende noten krijgen een nieuw, vol master-volume
  }

  H.sfx = {
    noteFreq: noteFreq, unlock: unlock, beep: beep, tick: tick, wrong: wrong, right: right,
    fanfare: fanfare, playNotes: playNotes, playScore: playScore, playNote: playNote, stop: stop, say: say, speak: speak, hum: hum, testSound: testSound, hushVoice: hushVoice, preloadVoice: preloadVoice, voiceLevel: voiceLevel,
    setMuted: setMuted, isMuted: function () { return muted; }, hush: hush, speaking: speaking,
    available: function () { return !!ctx; },
    _reset: function () { ctx = null; master = null; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
