/* Gedeelde testspecificaties: draaien in site/tests.html én headless via tests/run.js */
(function (root) {
  function seq(values) { var i = 0; return function () { var v = values[i % values.length]; i++; return v; }; }

  root.HOSEA_SPECS = function (H, assert) {
    var E = H.engine || {};

    // ---------- Task 1: engine ----------
    assert('shuffle behoudt elementen', (function () {
      if (!E.shuffle) return false;
      var a = [1, 2, 3, 4, 5], b = E.shuffle(a);
      return b.length === 5 && b.slice().sort().join() === '1,2,3,4,5' && a.join() === '1,2,3,4,5';
    })());

    function qs(n) {
      var out = [];
      for (var i = 0; i < n; i++) out.push({ q: 'v' + i, options: ['goed', 'fout'], answer: 0 });
      return out;
    }

    assert('quiz: 2 goed van target 2 → done', (function () {
      if (!E.createQuiz) return false;
      var quiz = E.createQuiz(qs(3), 2), r;
      r = quiz.answer(0); quiz.next();
      r = quiz.answer(0);
      return r.done === true && r.score === 2 && quiz.score === 2;
    })());

    assert('quiz: alleen fout → nooit lege vraag', (function () {
      if (!E.createQuiz) return false;
      var quiz = E.createQuiz(qs(2), 5);
      for (var i = 0; i < 20; i++) {
        if (!quiz.current() || !quiz.current().q) return false;
        quiz.answer(1); quiz.next();
      }
      return !!quiz.current() && quiz.score === 0;
    })());

    assert('quiz: dubbel antwoord telt 1×', (function () {
      if (!E.createQuiz) return false;
      var quiz = E.createQuiz(qs(5), 5);
      quiz.answer(0); var r = quiz.answer(0);
      return quiz.score === 1 && r.score === 1;
    })());

    assert('quiz: na done blijft score 5', (function () {
      if (!E.createQuiz) return false;
      var quiz = E.createQuiz(qs(6), 5);
      for (var i = 0; i < 5; i++) { quiz.answer(0); quiz.next(); }
      var r = quiz.answer(0); quiz.next(); quiz.answer(0);
      return quiz.score === 5 && r.done === true && r.score === 5;
    })());

    assert('rad: 4 unieke spins, 5e is null', (function () {
      if (!E.createWheel) return false;
      var wheel = E.createWheel(['a', 'b', 'c', 'd'], seq([0, 0.99, 0.5, 0.1, 0.3]));
      var seen = {};
      for (var i = 0; i < 4; i++) { var s = wheel.spin(); if (!s || seen[s.index]) return false; seen[s.index] = 1; }
      return wheel.spin() === null && wheel.remaining() === 0;
    })());

    assert('rad: binnen 3 rondes altijd een "must"-nummer', (function () {
      if (!E.createWheel) return false;
      var songs = ['a', 'b', 'c', 'MJ1', 'MJ2'];
      for (var trial = 0; trial < 5; trial++) {
        var w = E.createWheel(songs, seq([0, 0, 0, 0]), { rounds: 3, must: function (s) { return /MJ/.test(s); } });
        var got = [w.spin(), w.spin(), w.spin()];
        if (!got.some(function (r) { return r && /MJ/.test(r.song); })) return false;
      }
      return true;
    })());

    // ---------- Task 2: content ----------
    var C = H.content;
    if (C) {
      assert('content: ≥12 quizvragen met geldig antwoord', C.quiz.length >= 12 && C.quiz.every(function (q) {
        return q.q && q.options.length >= 2 && q.answer >= 0 && q.answer < q.options.length;
      }));
      assert('content: ≥7 nummers met 4 opties', C.songs.length >= 7 && C.songs.every(function (s) {
        return s.emoji && s.badAiHint && s.options.length === 4 && s.answer >= 0 && s.answer < 4 && /^https:\/\/open\.spotify\.com\//.test(s.spotifyUrl);
      }));
      assert('content: geen verboden woorden', !/queen|lily|modern family/i.test(JSON.stringify(C)));
      assert('content: Michael Jackson op het rad (verplicht nummer)', C.songs.some(function (s) { return /michael jackson/i.test(s.options[s.answer]); }));
      assert('content: koptelefoon-grap aanwezig', /koptelefoon/i.test(JSON.stringify(C)));
      assert('content: geen broertje-vraag in de kluis', !C.quiz.some(function (q) { return /broertje/i.test(q.q); }));
      assert('content: ≥2 The Office-vragen', C.quiz.filter(function (q) { return /the office|dwight|michael scott|dunder/i.test(q.q); }).length >= 2);
      assert('content: Chopin rechter- en linkerhand even lang', (function () {
        var c = C.piano && C.piano.chopin; if (!c || !c.rh || !c.lh || c.rh.length < 12) return false;
        function len(v) { return v.reduce(function (s, n) { return s + n[1]; }, 0); }
        return len(c.rh) === len(c.lh);
      })());
      assert('content: geen vraag over zijn eigen app', !C.quiz.some(function (q) { return /app heeft hosea/i.test(q.q); }));
      assert('content: geen pianovraag meer in de kluis', !C.quiz.some(function (q) { return /componist|chopin/i.test(q.q); }));
      assert('content: Office-station met ≥5 voorwerpen', !!C.office && C.office.items.length >= 5 && C.office.items.every(function (it) {
        return it.thing && it.options.length >= 2 && it.answer >= 0 && it.answer < it.options.length;
      }));
      assert('content: scan legt uit waarom (bewijzen dat hij het is)', !!C.scanIntro && /écht hosea/i.test(C.scanIntro));
      assert('content: scan zonder fiets, tand, valdetectie en broertje', !C.scan.some(function (m) { return /fiets|tand|val|broertje/i.test(m.label); }));
      assert('content: trap-opdracht met aftelklok en Richter-uitslag', C.scan.some(function (m) { return m.type === 'stairs' && m.seconds > 0 && /richter/i.test(m.result.join(' ')); }));
      assert('content: geen roosterregel bij opstarten', !C.boot.some(function (l) { return /rooster/i.test(l); }));
    } else {
      assert('content geladen', false);
    }

    assert('stem: elke zin is opgenomen (anders: python3 tools/maak-stem.py)', (function () {
      if (!H.narration || !H.voiceMap) return false;
      var missing = H.narration().filter(function (n) { return !H.voiceMap[n.text]; });
      return missing.length === 0;
    })());

    if (C) {
      assert('content: vaatwasser-vraag met IN de VAATWASSER', C.quiz.some(function (q) { return /vaatwasser/i.test(q.q) && /IN de VAATWASSER/.test(q.options[q.answer]); }));
      assert('content: 15-secondenvraag over schrikken zonder namen', C.quiz.some(function (q) { return q.type === 'talk' && /schrikken/.test(q.q) && /nooit goed/.test(q.reply); }));
      assert('content: gehoortest met geblokkeerde kamervraag', C.scan.some(function (m) { return m.type === 'hearing' && m.steps.some(function (st) { return st.blocked && /kamer/.test(st.text); }); }));
      assert('content: trap-intro verklapt geen seismograaf', C.scan.every(function (m) { return m.type !== 'stairs' || !/seismo/i.test(m.intro); }) && !/seismo/i.test(C.ui.stairsGo));
      assert('content: push-up-uitdaging van 10', C.gym.goal === 10 && C.gym.count.length === 10);
      assert('content: eerst scherm op de tv', !!C.ui.castFirstTitle && C.ui.castHow.length >= 3);
      assert('content: medaille in de finale', !!C.finale.medalName && C.finale.tally.length > 0);
    }

    // ---------- Task 3: sfx ----------
    var S = H.sfx;
    assert('sfx: A4 = 440', !!S && S.noteFreq('A4') === 440);
    assert('sfx: C4 ≈ 261.63', !!S && Math.abs(S.noteFreq('C4') - 261.63) < 0.1);
    assert('sfx: Eb5 ≈ 622.25', !!S && Math.abs(S.noteFreq('Eb5') - 622.25) < 0.1);

    assert('sfx: spraakfunctie aanwezig', !!S && typeof S.say === 'function' && typeof S.hush === 'function');

    assert('sfx: unlock hervat ook na "interrupted" (iOS na Spotify)', (function () {
      if (!S || !S._reset) return false;
      var G = typeof window !== 'undefined' ? window : globalThis;
      var saved = G.AudioContext, resumes = 0, made = null;
      G.AudioContext = function () { made = this; this.state = 'suspended'; this.resume = function () { resumes++; this.state = 'running'; }; };
      try {
        S._reset();
        S.unlock();                 // suspended → resume (1)
        made.state = 'interrupted';
        S.unlock();                 // interrupted → resume (2)
        S.unlock();                 // running → niets
        return resumes === 2;
      } finally { G.AudioContext = saved; S._reset(); }
    })());
  };
})(typeof window !== 'undefined' ? window : globalThis);
