/* De Sint-machine: rendert de stations één voor één. H.O.S.E.A. praat je erdoorheen. */
(function () {
  var H = window.HOSEA, C = H.content, E = H.engine, S = H.sfx, U = C.ui;
  var stage = document.getElementById('stage');
  var progress = document.getElementById('progress');
  var stationName = document.getElementById('stationName');
  var token = 0;
  var STATIONS = [renderBoot, renderScan, renderWheel, renderPiano, renderGym, renderOffice, renderQuiz, renderFinale];
  var NAMES = ['Opstarten', 'Identiteitscontrole', 'Jaren-80-Rad', 'Piano', 'Sportschool', 'Dunder Mifflin', 'De Kluis', 'Finale'];

  /* ---------- helpers ---------- */
  function el(tag, cls, html) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (html != null) n.innerHTML = html;
    return n;
  }
  function txt(tag, cls, text) { var n = el(tag, cls); n.textContent = text; return n; }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function button(label, cls, onClick) {
    var b = txt('button', 'btn ' + (cls || ''), label);
    b.type = 'button';
    b.addEventListener('click', onClick);
    return b;
  }
  function title(sec, small, big) {
    sec.appendChild(el('h2', 'station-title', '<small>' + small + '</small><span>' + big + '</span>'));
  }
  function scrollTo(n) { try { n.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); } catch (e) { /* oud */ } }
  function busy(on) { document.body.classList.toggle('machine-busy', !!on); }

  // H.O.S.E.A. spreekt een tekst uit; het bijbehorende element licht op zolang hij praat.
  function say(text, node) { return S.speak(text, node); }

  async function typeInto(node, text, t, speed) {
    for (var i = 0; i < text.length; i++) {
      if (t !== token) return false;
      node.textContent += text[i];
      if (i % 4 === 0) S.tick();
      await wait(speed || 22);
    }
    return t === token;
  }

  // Twee of meer antwoordknoppen; geeft de index van de gekozen knop terug.
  function choose(parent, labels) {
    return new Promise(function (resolve) {
      var row = el('div', 'choice-row');
      labels.forEach(function (l, k) {
        row.appendChild(button(l, k ? 'secondary' : '', function () {
          Array.prototype.forEach.call(row.children, function (b) { b.disabled = true; });
          row.children[k].classList.add('chosen');
          S.unlock();
          resolve(k);
        }));
      });
      parent.appendChild(row);
      scrollTo(row);
    });
  }
  // Nep-microfoon: bewegende balkjes + aftelklok. Klaar na 'seconds' of na de knop "Klaar".
  function listen(parent, seconds, t) {
    return new Promise(function (resolve) {
      var box = el('div', 'mic');
      var bars = el('div', 'mic-bars');
      for (var k = 0; k < 16; k++) bars.appendChild(el('i'));
      var clock = txt('div', 'mic-clock', '0:' + (seconds < 10 ? '0' : '') + seconds);
      box.appendChild(txt('div', 'mic-label', '🎙️ H.O.S.E.A. luistert…'));
      box.appendChild(bars);
      box.appendChild(clock);
      parent.appendChild(box);
      var stopBtn = button('✋ Klaar met vertellen', 'secondary', finish);
      stopBtn.disabled = true;
      parent.appendChild(stopBtn);
      setTimeout(function () { stopBtn.disabled = false; }, 4000);
      scrollTo(stopBtn);
      var left = seconds, ended = false;
      var anim = setInterval(function () {
        Array.prototype.forEach.call(bars.children, function (b) { b.style.height = (15 + Math.random() * 85) + '%'; });
      }, 120);
      var tick = setInterval(function () {
        if (t !== token) return finish();
        left--;
        clock.textContent = '0:' + (left < 10 ? '0' : '') + Math.max(0, left);
        if (left <= 3 && left > 0) S.beep(700, 60);
        if (left <= 0) finish();
      }, 1000);
      function finish() {
        if (ended) return; ended = true;
        clearInterval(anim); clearInterval(tick);
        box.classList.add('done');
        box.querySelector('.mic-label').textContent = '🎙️ Opname gestopt';
        stopBtn.remove();
        resolve();
      }
    });
  }

  /* ---------- de robot-Sint ---------- */
  function avatar(cls) {
    return '<svg class="avatar ' + (cls || '') + '" viewBox="0 0 100 124" aria-hidden="true">' +
      '<path class="mitre" fill="url(#gMitre)" d="M24 44 C22 26 36 10 50 3 C64 10 78 26 76 44Z"/>' +
      '<path fill="url(#gGold)" d="M47 14h6v8h8v6h-8v12h-6V28h-8v-6h8z"/>' +
      '<rect x="22" y="40" width="56" height="8" rx="4" fill="url(#gGold)"/>' +
      '<rect x="16" y="46" width="68" height="50" rx="16" fill="url(#gHead)"/>' +
      '<circle cx="14" cy="70" r="5" fill="url(#gGold)"/><circle cx="86" cy="70" r="5" fill="url(#gGold)"/>' +
      '<g class="eyes"><circle cx="37" cy="64" r="7" fill="url(#gEye)"/><circle cx="63" cy="64" r="7" fill="url(#gEye)"/></g>' +
      '<path class="beard" fill="#fffaf0" d="M16 78 C16 92 24 104 32 110 C36 120 46 122 50 118 C54 122 64 120 68 110 C76 104 84 92 84 78 C76 84 66 86 50 86 C34 86 24 84 16 78Z"/>' +
      '<rect class="mouth" x="40" y="88" width="20" height="10" rx="5" fill="#3a0a14"/>' +
      '</svg>';
  }
  document.getElementById('avatarTop').innerHTML = avatar('small');

  // Mond beweegt mee met de stem.
  (function mouthLoop() {
    var lvl = S.voiceLevel ? S.voiceLevel() : 0;
    document.documentElement.style.setProperty('--mouth', (0.18 + lvl * 0.82).toFixed(2));
    document.body.classList.toggle('talking', lvl > 0.02);
    requestAnimationFrame(mouthLoop);
  })();

  var muteBtn = document.getElementById('mute');
  function syncMute() {
    var m = S.isMuted();
    muteBtn.classList.toggle('off', m);
    muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
  }
  muteBtn.addEventListener('click', function () { S.unlock(); S.setMuted(!S.isMuted()); syncMute(); });
  syncMute();

  /* ---------- navigatie ---------- */
  function updateProgress(i) {
    progress.innerHTML = '';
    for (var k = 0; k < STATIONS.length; k++) {
      progress.appendChild(el('li', k < i ? 'done' : k === i ? 'now' : ''));
    }
    stationName.textContent = (i + 1) + '/' + STATIONS.length + ' · ' + NAMES[i];
  }
  function go(i) {
    if (i > 0) { S.unlock(); fullscreen(); } // hervat geluid, bv. na terugkomst uit Spotify
    if (S.stop) S.stop(); // muziek en stem stoppen als je doorgaat
    token++;
    busy(false);
    stage.innerHTML = '';
    window.scrollTo(0, 0);
    updateProgress(i);
    S.preloadVoice(i); if (i + 1 < STATIONS.length) S.preloadVoice(i + 1);
    var sec = el('section', 'station');
    stage.appendChild(sec);
    STATIONS[i](sec, function () { go(i + 1); }, token);
  }

  /* ---------- confetti ---------- */
  var canvas = document.getElementById('confetti'), cx = canvas.getContext('2d'), parts = [], raf = 0;
  function confetti(n) {
    canvas.width = innerWidth; canvas.height = innerHeight;
    var colors = ['#f5c542', '#ff4a5e', '#fff4dd', '#46ffa0', '#ffe7a0', '#d6213a'];
    for (var i = 0; i < n; i++) {
      parts.push({
        x: Math.random() * canvas.width, y: -20 - Math.random() * canvas.height * 0.5,
        vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 4,
        r: 4 + Math.random() * 6, a: Math.random() * 6, va: (Math.random() - 0.5) * 0.3,
        c: colors[i % colors.length]
      });
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function frame() {
    cx.clearRect(0, 0, canvas.width, canvas.height);
    parts = parts.filter(function (p) { return p.y < canvas.height + 30; });
    parts.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.a += p.va; p.vy += 0.03;
      cx.save(); cx.translate(p.x, p.y); cx.rotate(p.a);
      cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2);
      cx.restore();
    });
    raf = parts.length ? requestAnimationFrame(frame) : 0;
  }

  /* ---------- STATION 0: opstarten ---------- */
  // Volledig scherm: de adresbalk verdwijnt (werkt op Android/Chrome; iPhone ondersteunt dit niet).
  function fullscreen() {
    try {
      var d = document.documentElement, f = d.requestFullscreen || d.webkitRequestFullscreen;
      if (f && !(document.fullscreenElement || document.webkitFullscreenElement)) {
        var r = f.call(d, { navigationUI: 'hide' });
        if (r && r.catch) r.catch(function () { /* niet toegestaan: gewoon doorgaan */ });
      }
    } catch (e) { /* stil */ }
  }

  // Allereerst: scherm op de tv. Pas daarna verschijnt de startknop.
  var castDone = false;
  function renderBoot(sec, done, t) {
    if (!castDone) return castFirst(sec, function () { castDone = true; sec.innerHTML = ''; renderBoot(sec, done, t); });
    title(sec, 'Station 0 · Opstarten', 'Hallo Hosea 👋');
    var card = el('div', 'card');
    card.appendChild(txt('p', 'lead', U.bootStart));
    var start = button('▶ START DE MACHINE', 'huge pulse', async function () {
      fullscreen(); S.unlock(); S.beep(880, 120);
      S.preloadVoice(0); S.preloadVoice(1);
      start.remove(); hint.remove();
      busy(true);
      var term = el('div', 'terminal cursor');
      card.appendChild(term);
      for (var i = 0; i < C.boot.length; i++) {
        var typed = typeInto(term, (i ? '\n' : '') + C.boot[i], t);
        await Promise.all([typed, say(C.boot[i])]);
        if (t !== token) return;
        await wait(180);
      }
      busy(false);
      term.classList.remove('cursor');
      await wait(300);
      if (t !== token) return;
      var who = button('Wie ben jij eigenlijk? ▶', '', showAcronym);
      card.appendChild(who);
      scrollTo(who);
    });

    // Nieuw scherm: "Ik ben H.O.S.E.A."
    async function showAcronym() {
      if (t !== token) return;
      S.unlock(); S.beep(660, 90);
      sec.innerHTML = '';
      window.scrollTo(0, 0);
      title(sec, 'Station 0 · Opstarten', 'Even voorstellen…');
      var acr = el('div', 'card acronym-card');
      acr.appendChild(el('div', 'hero-avatar', avatar('big')));
      var iam = txt('p', 'iam', U.iAm);
      acr.appendChild(iam);
      var grid = el('div', 'acronym');
      var rows = C.acronym.map(function (pair) {
        var row = el('div', 'wait');
        row.appendChild(txt('b', '', pair[0]));
        row.appendChild(txt('span', '', pair[1]));
        grid.appendChild(row);
        return row;
      });
      acr.appendChild(grid);
      var outro = txt('p', 'outro hidden', C.bootOutro);
      acr.appendChild(outro);
      sec.appendChild(acr);

      async function introduce(reveal) {
        await say(U.iAm, iam);
        for (var k = 0; k < rows.length; k++) {
          if (t !== token) return;
          if (reveal) rows[k].classList.remove('wait');
          await say(C.acronym[k][0] + C.acronym[k][1], rows[k]);
        }
        if (t !== token) return;
        outro.classList.remove('hidden');
        await say(C.bootOutro, outro);
      }
      await introduce(true);
      if (t !== token) return;
      var next = button('🔍 Door naar de identiteitsscan', '', done);
      acr.appendChild(next);
      acr.appendChild(button('🔊 Nog een keer horen', 'secondary', function () { introduce(false); }));
      scrollTo(next);
    }
    var hint = txt('p', 'start-hint', '🔊 Zet je geluid aan');
    card.appendChild(hint);
    card.appendChild(start);
    sec.appendChild(card);
  }

  function castFirst(sec, next) {
    title(sec, 'Voor we beginnen', U.castFirstTitle);
    var card = el('div', 'card cast-first');
    card.appendChild(el('div', 'tv-icon', '<div class="tv-screen">' + avatar('big') + '</div><div class="tv-foot"></div>'));
    card.appendChild(txt('p', 'lead', U.castFirstIntro));
    var ol = el('ol', 'cast-steps');
    U.castHow.forEach(function (x) { ol.appendChild(txt('li', '', x)); });
    card.appendChild(ol);
    card.appendChild(button(U.castFirstDone, 'huge', function () { fullscreen(); S.unlock(); S.beep(880, 120); next(); }));
    var skip = txt('button', 'link-btn', U.castFirstSkip);
    skip.type = 'button';
    skip.addEventListener('click', function () { fullscreen(); S.unlock(); next(); });
    card.appendChild(skip);
    sec.appendChild(card);
  }

  /* ---------- STATION 1: identiteitsscan ---------- */
  async function renderScan(sec, done, t) {
    title(sec, 'Station 1 · Identiteitscontrole', 'Ben jij écht Hosea?');
    var scanner = el('div', 'scanner',
      '<div class="scanner-face">🧑‍🦱</div><div class="scanner-laser"></div>' +
      '<span class="sc tl"></span><span class="sc tr"></span><span class="sc bl"></span><span class="sc br"></span>');
    var status = txt('p', 'scanner-status', 'SCANNER GEREED');
    var intro = el('div', 'card');
    var introText = txt('p', 'lead', C.scanIntro);
    intro.appendChild(introText);
    sec.appendChild(scanner);
    sec.appendChild(status);
    sec.appendChild(intro);
    var counter = txt('p', 'scan-count', '');
    var slot = el('div', 'scan-slot');
    var nav = el('div', 'scan-nav');
    var i = 0;

    await say(C.scanIntro, introText);
    if (t !== token) return;
    intro.appendChild(button('🔍 Start de scan', '', async function () {
      intro.remove();
      sec.appendChild(counter); sec.appendChild(slot); sec.appendChild(nav);
      scanner.classList.add('small');
      await say(U.scanGo);
      show();
    }));

    function meterBlock(label, value, level) {
      var box = el('div', 'scan-meter');
      var h = el('div', 'scan-head');
      h.appendChild(txt('span', '', label));
      h.appendChild(txt('span', '', value || ''));
      box.appendChild(h);
      var m = el('div', 'meter', '<i></i>');
      box.appendChild(m);
      setTimeout(function () { m.firstChild.style.width = level + '%'; }, 60);
      return box;
    }

    // Eén meting per scherm; H.O.S.E.A. leest alles voor, Hosea klikt zelf door.
    async function show() {
      if (t !== token) return;
      var s = C.scan[i];
      counter.textContent = 'Meting ' + (i + 1) + ' van ' + C.scan.length;
      status.textContent = 'SCANNEN: ' + s.label.toUpperCase() + '…';
      scanner.classList.add('on');
      slot.innerHTML = '';
      nav.innerHTML = '';
      var item = el('div', 'card scan-item big');
      item.appendChild(txt('div', 'scan-label', s.label));
      slot.appendChild(item);
      S.beep(520 + i * 40, 90);
      if (s.intro) {
        var ip = txt('p', 'scan-intro', s.intro);
        item.appendChild(ip);
        await say(s.intro, ip);
        if (t !== token) return;
      }

      if (s.type === 'stairs') return stairs(s, item);
      if (s.type === 'hearing') return hearing(s, item);
      if (s.type === 'pitch') return pitch(s, item);

      if (s.lines) {
        var log = el('div', 'scan-log');
        item.appendChild(log);
        for (var k = 0; k < s.lines.length; k++) {
          await wait(250);
          if (t !== token) return;
          var ln = s.lines[k];
          if (ln && ln.meter) {
            var mb = meterBlock(ln.meter, ln.value, ln.level);
            log.appendChild(mb);
            S.tick();
            await say(ln.meter + ': ' + ln.value, mb);
            continue;
          }
          var text = typeof ln === 'string' ? ln : ln.text;
          var row = txt('div', 'scan-line' + (ln.error ? ' error-text' : ''), '> ' + text);
          log.appendChild(row);
          if (ln.beep) { S.beep(ln.beep, 220); await wait(450); }
          else if (ln.error) S.beep(180, 160);
          else S.tick();
          await say(text, row);
          if (ln.pause) await wait(ln.pause);
        }
      } else if (s.level != null) {
        item.appendChild(meterBlock('', '', s.level));
        await wait(1200);
      }
      if (t !== token) return;
      if (s.value) {
        await wait(300);
        var val = txt('div', 'scan-value' + (s.value === 'ERROR' ? ' error-text' : ''), s.value);
        item.appendChild(val);
        S.beep(s.value === 'ERROR' ? 180 : 880, 120);
        await say(s.value, val);
      }
      if (t !== token) return;
      measured(s, item);
    }

    // grap voorlezen, daarna pas de knop
    async function measured(s, item) {
      var joke = txt('p', 'scan-joke', s.joke);
      item.appendChild(joke);
      scanner.classList.remove('on');
      status.textContent = s.label.toUpperCase() + ': GEMETEN ✔';
      S.tick();
      await say(s.joke, joke);
      await wait(300);
      if (t !== token) return;
      var last = i === C.scan.length - 1;
      nav.appendChild(button(last ? '✅ Scan afronden' : 'Volgende meting ▶', '', function () {
        if (last) return finish();
        i++; show();
      }));
    }

    // Gehoortest: Hosea antwoordt zelf. Bij de kamer-vraag werken de knoppen 'toevallig' niet.
    async function hearing(s, item) {
      scanner.classList.remove('on');
      var log = el('div', 'scan-log');
      item.appendChild(log);
      for (var k = 0; k < s.steps.length; k++) {
        if (t !== token) return;
        var st = s.steps[k];
        await wait(500);
        var row = txt('div', 'scan-line', '> ' + st.text);
        log.appendChild(row);
        scrollTo(row);
        await say(st.text, row);
        if (t !== token) return;
        if (st.blocked) {
          var row2 = el('div', 'choice-row blocked');
          row2.appendChild(txt('button', 'btn', '🙋 Ja, ik ga het doen!'));
          row2.appendChild(txt('button', 'btn secondary', '🤷 Wat zei je?'));
          Array.prototype.forEach.call(row2.children, function (b) { b.disabled = true; b.type = 'button'; });
          log.appendChild(row2);
          scrollTo(row2);
          await wait(4000);   // knoppen staan er, maar doen niets
          continue;
        }
        if (st.sound) { await wait(400); S.testSound(st.sound); await wait(1500); }
        var ask = txt('div', 'scan-ask', st.ask);
        log.appendChild(ask);
        say(st.ask, ask);
        var pickd = await choose(log, ['👂 Ja, gehoord!', '🙉 Nee…']);
        if (t !== token) return;
        S.hushVoice();
        var answer = pickd === 0 ? st.yes : st.no;
        var ans = txt('div', 'scan-line', '> ' + answer);
        log.appendChild(ans);
        S.tick();
        await say(answer, ans);
      }
      if (t !== token) return;
      await wait(600);
      var res = txt('div', 'scan-line error-text', '> ' + s.result.text);
      log.appendChild(res);
      S.beep(180, 160);
      await say(s.result.text, res);
      if (t !== token) return;
      measured(s, item);
    }

    // AI-niveau: Hosea vertelt 15 seconden over zijn laatste app; H.O.S.E.A. 'luistert' en is enthousiast.
    function pitch(s, item) {
      scanner.classList.remove('on');
      status.textContent = 'MICROFOON GEREED';
      nav.appendChild(button('🎙️ Start (' + s.seconds + ' seconden)', '', async function () {
        nav.innerHTML = '';
        await say(U.pitchGo);
        if (t !== token) return;
        status.textContent = 'LUISTEREN…';
        await listen(item, s.seconds, t);
        if (t !== token) return;
        scanner.classList.add('on');
        status.textContent = 'ANALYSEREN…';
        var log = el('div', 'scan-log');
        item.appendChild(log);
        for (var k = 0; k < s.listening.length; k++) {
          var row = txt('div', 'scan-line', '> ' + s.listening[k]);
          log.appendChild(row);
          S.tick();
          await say(s.listening[k], row);
          if (t !== token) return;
          await wait(400);
        }
        scanner.classList.remove('on');
        var react = txt('p', 'scan-reaction', s.reaction);
        item.appendChild(react);
        S.fanfare(); confetti(70);
        scrollTo(react);
        await say(s.reaction, react);
        if (t !== token) return;
        var val = txt('div', 'scan-value', s.value);
        item.appendChild(val);
        S.beep(880, 120);
        await say(s.value, val);
        if (t !== token) return;
        measured(s, item);
      }));
    }

    // Trap-opdracht: aftelklok + geheime seismograaf + "Ik ben terug!"
    function stairs(s, item) {
      scanner.classList.remove('on');
      status.textContent = 'TRAP-TEST: KLAAR VOOR DE START';
      nav.appendChild(button('🏃 Start! (ga naar boven)', '', function () {
        nav.innerHTML = '';
        run();
      }));

      function run() {
        if (t !== token) return;
        scanner.classList.add('on');
        status.textContent = 'WACHTEN OP HOSEA…';
        say(U.stairsGo);
        var left = s.seconds;
        var clock = txt('div', 'stairs-clock', fmt(left));
        // De seismograaf meet stiekem mee, maar verschijnt pas als Hosea terug is.
        var graph = el('div', 'stairs-graph secret', '<svg viewBox="0 0 300 80" preserveAspectRatio="none"><path/></svg>');
        var reading = txt('div', 'stairs-reading secret', '0,0 Richter');
        item.appendChild(clock);
        item.appendChild(graph);
        item.appendChild(reading);
        var path = graph.querySelector('path');
        var pts = [], started = Date.now(), finished = false;
        for (var n = 0; n < 60; n++) pts.push(40);

        var tickIv = setInterval(function () {
          if (t !== token || finished) return clearInterval(tickIv);
          left--;
          if (left > 0) { clock.textContent = fmt(left); if (left <= 5) S.beep(700, 60); }
          else {
            clock.textContent = '0:00'; clock.classList.add('over');
            status.textContent = 'TIJD OM… WE WACHTEN NOG EVEN OP JE 😄';
            clearInterval(tickIv);
            say(U.stairsLate);
          }
        }, 1000);

        var drawIv = setInterval(function () {
          if (t !== token || finished) return clearInterval(drawIv);
          var secs = (Date.now() - started) / 1000;
          // Eerste 5 seconden: Hosea loopt nog naar de trap → bijna vlak. Daarna: gestamp.
          var quiet = secs < 5;
          var big = !quiet && Math.random() < Math.min(0.45, 0.15 + (secs - 5) / 40);
          var amp = quiet ? 0.5 + Math.random() * 1.2 : big ? 18 + Math.random() * 20 : 2 + Math.random() * 4;
          pts.shift(); pts.push(40 + (Math.random() < 0.5 ? -1 : 1) * amp);
          path.setAttribute('d', 'M' + pts.map(function (y, x) { return (x * 5) + ' ' + y.toFixed(1); }).join(' L'));
          if (big) reading.textContent = (1 + Math.random() * 3.1).toFixed(1).replace('.', ',') + ' Richter';
        }, 90);

        var back = button('✋ Ik ben terug!', 'huge', async function () {
          if (finished) return;
          finished = true;
          clearInterval(tickIv); clearInterval(drawIv);
          back.remove();
          scanner.classList.remove('on');
          await say(U.stairsBack);
          graph.classList.remove('secret'); reading.classList.remove('secret');
          scrollTo(reading);
          if (t !== token) return;
          reading.textContent = '4,2 Richter';
          reading.classList.add('final');
          S.right();
          for (var r = 0; r < s.result.length; r++) {
            await wait(400);
            if (t !== token) return;
            var rv = txt('div', 'scan-value', s.result[r]);
            item.appendChild(rv);
            S.beep(880, 120);
            await say(s.result[r], rv);
          }
          if (t !== token) return;
          measured(s, item);
        });
        back.disabled = true; // pas na een paar seconden: eerst echt de trap op
        nav.appendChild(back);
        setTimeout(function () { back.disabled = false; }, 5000);
      }
      function fmt(sec) { return '0:' + (sec < 10 ? '0' : '') + sec; }
    }

    async function finish() {
      if (t !== token) return;
      counter.textContent = 'Scan voltooid';
      status.textContent = C.scanDone;
      scanner.classList.add('ok');
      slot.innerHTML = '';
      nav.innerHTML = '';
      var end = el('div', 'card scan-item big');
      var concl = txt('p', 'lead', '✅ ' + U.scanConclusion);
      end.appendChild(concl);
      slot.appendChild(end);
      S.right();
      await say(U.scanConclusion, concl);
      if (t !== token) return;
      end.appendChild(button('🎡 Op naar het Jaren-80-Rad', '', done));
    }
  }

  /* ---------- STATION 2: jaren-80-rad ---------- */
  function wheelSvg(n) {
    var r = 186, seg = 360 / n, out = '';
    var fills = ['#d6213a', '#f5c542', '#1d1847', '#fff4dd', '#8c1530'];
    var inks = ['#fff4dd', '#2a1300', '#f5c542', '#d6213a', '#ffe7a0'];
    function p(a, rr) { var rad = a * Math.PI / 180; rr = rr || r; return (200 + rr * Math.sin(rad)).toFixed(2) + ',' + (200 - rr * Math.cos(rad)).toFixed(2); }
    for (var i = 0; i < n; i++) {
      var a0 = i * seg, a1 = (i + 1) * seg, c = (a0 + a1) / 2, k = i % fills.length;
      out += '<path d="M200,200 L' + p(a0) + ' A' + r + ',' + r + ' 0 0 1 ' + p(a1) + ' Z" fill="' + fills[k] + '" stroke="rgba(0,0,0,.35)" stroke-width="2"/>';
      out += '<text x="200" y="70" text-anchor="middle" fill="' + inks[k] + '" transform="rotate(' + c + ' 200 200)">' + (i % 2 ? '🎸' : '🎵') + '</text>';
    }
    out += '<circle cx="200" cy="200" r="190" fill="none" stroke="url(#gGold)" stroke-width="16"/>';
    for (var b = 0; b < 24; b++) {
      var xy = p(b * 15, 190).split(',');
      out += '<circle class="bulb' + (b % 2 ? ' alt' : '') + '" cx="' + xy[0] + '" cy="' + xy[1] + '" r="4.5"/>';
    }
    return '<svg class="wheel" viewBox="0 0 400 400">' + out + '</svg>';
  }

  async function renderWheel(sec, done, t) {
    title(sec, 'Station 2 · Muziek', 'Het Jaren-80-Rad 🎡');
    var introCard = el('div', 'card');
    var introText = txt('p', 'lead', C.wheelIntro);
    introCard.appendChild(introText);
    sec.appendChild(introCard);
    var wheel = E.createWheel(C.songs, Math.random, { rounds: C.wheelRounds, must: C.wheelMust });
    var rounds = C.wheelRounds, round = 0, rot = 0, spinning = false, ready = false;
    var wrap = el('div', 'wheel-wrap', '<div class="pointer"></div>' + wheelSvg(C.songs.length) + '<div class="hub">🎅</div>');
    sec.appendChild(wrap);
    var svg = wrap.querySelector('svg.wheel');
    var hintLine = txt('p', 'wheel-hint', '👆 Geef het rad een flinke zwiep met je vinger!');
    var spinBtn = button('🎰 Of druk hier om te draaien', 'secondary', function () { spin(1); });
    var qArea = el('div');
    sec.appendChild(qArea);
    await say(C.wheelIntro, introText);
    if (t !== token) return;
    enable();

    function enable() {
      ready = true;
      wrap.classList.add('ready');
      sec.insertBefore(hintLine, qArea);
      sec.insertBefore(spinBtn, qArea);
      spinBtn.disabled = false;
      scrollTo(wrap);
    }

    /* Zelf draaien: het rad volgt je vinger; loslaten met vaart = draaien. */
    var drag = null;
    function angleOf(e) {
      var r = wrap.getBoundingClientRect();
      return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
    }
    wrap.addEventListener('pointerdown', function (e) {
      if (!ready || spinning) return;
      S.unlock();
      wrap.setPointerCapture && wrap.setPointerCapture(e.pointerId);
      svg.style.transition = 'none';
      drag = { last: angleOf(e), base: rot, moved: 0, samples: [{ a: rot, t: performance.now() }] };
    });
    wrap.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var a = angleOf(e), d = a - drag.last;
      if (d > 180) d -= 360; if (d < -180) d += 360;
      drag.last = a; rot += d; drag.moved += Math.abs(d);
      svg.style.transform = 'rotate(' + rot + 'deg)';
      var now = performance.now();
      drag.samples.push({ a: rot, t: now });
      drag.samples = drag.samples.filter(function (x) { return now - x.t < 120; });
    });
    function release() {
      if (!drag) return;
      var sm = drag.samples, first = sm[0], last = sm[sm.length - 1];
      var v = (last.a - first.a) / Math.max(16, last.t - first.t); // graden per ms
      var total = rot - drag.base, moved = drag.moved;
      drag = null;
      void svg.getBoundingClientRect();
      svg.style.transition = '';
      // Elke echte zwaai laat het rad doordraaien; alleen een klein tikje niet.
      if (moved < 12) { hintLine.textContent = '👆 Pak het rad vast en geef het een zwaai!'; return; }
      var dir = Math.abs(v) > 0.05 ? (v > 0 ? 1 : -1) : (total >= 0 ? 1 : -1);
      spin(dir, Math.max(0.6, Math.abs(v)));
    }
    wrap.addEventListener('pointerup', release);
    wrap.addEventListener('pointercancel', release);

    async function spin(dir, speed) {
      if (spinning || !ready) return;
      var res = wheel.spin();
      if (!res) return;
      spinning = true; ready = false; spinBtn.disabled = true;
      wrap.classList.remove('ready');
      S.unlock(); busy(true); S.hushVoice();
      wrap.classList.add('spinning');
      hintLine.remove(); spinBtn.remove();
      qArea.innerHTML = '';
      var seg = 360 / C.songs.length, center = (res.index + 0.5) * seg;
      var jitter = (Math.random() - 0.5) * seg * 0.6;
      var target = (((360 - center - jitter) % 360) + 360) % 360;
      var turns = Math.max(4, Math.min(9, Math.round((speed || 1.2) * 3)));
      var cur = ((rot % 360) + 360) % 360;
      if (dir >= 0) rot += turns * 360 + ((target - cur + 360) % 360);
      else rot -= turns * 360 + ((cur - target + 360) % 360);
      svg.style.transform = 'rotate(' + rot + 'deg)';
      var gaps = [60, 60, 60, 70, 70, 80, 90, 100, 110, 130, 150, 180, 210, 250, 300, 360, 430];
      for (var g = 0; g < gaps.length; g++) { if (t !== token) return; S.tick(); await wait(gaps[g]); }
      await wait(4300 - 2810);
      busy(false);
      wrap.classList.remove('spinning');
      if (t !== token) return;
      round++;
      showQuestion(res.song);
    }

    function showQuestion(song) {
      var card = el('div', 'card');
      card.appendChild(txt('div', 'round-label', 'NUMMER ' + round + ' VAN ' + rounds));
      card.appendChild(txt('div', 'emoji-clue', song.emoji));
      var hint = el('p', 'ai-hint');
      hint.appendChild(txt('span', 'ai-tag', '🤖 AI-samenvatting'));
      hint.appendChild(txt('span', '', song.badAiHint));
      card.appendChild(hint);
      var opts = el('div', 'options cooldown');
      setTimeout(function () { opts.classList.remove('cooldown'); }, 350);
      var fb = el('p', 'feedback');
      var answered = false;
      song.options.forEach(function (o, i) {
        var b = txt('button', 'opt', o);
        b.type = 'button';
        b.addEventListener('click', async function () {
          S.unlock();
          if (answered) return;
          answered = true;
          Array.prototype.forEach.call(opts.children, function (x, k) {
            x.disabled = true;
            if (k === song.answer) x.classList.add('right');
          });
          var line;
          if (i === song.answer) {
            S.right(); confetti(60);
            line = pick(C.wheelRight);
            fb.className = 'feedback good';
          } else {
            S.wrong(); b.classList.add('wrong');
            line = pick(C.wheelWrong) + song.options[song.answer];
            fb.className = 'feedback bad';
          }
          fb.textContent = line;
          var sp = el('a', 'btn spotify', '🎧 Luister op Spotify');
          sp.href = song.spotifyUrl; sp.target = '_blank'; sp.rel = 'noopener';
          card.appendChild(sp);
          await say(line, fb);
          if (t !== token) return;
          var next = round < rounds
            ? button('🎰 Nog een keer draaien', '', function () { next.remove(); spinning = false; enable(); })
            : button('🎹 Door naar het piano-station', '', done);
          card.appendChild(next);
          scrollTo(next);
        });
        opts.appendChild(b);
      });
      card.appendChild(opts);
      card.appendChild(fb);
      qArea.appendChild(card);
      scrollTo(card);
      say(song.badAiHint, hint);
    }
  }

  /* ---------- STATION 3: piano ---------- */
  async function renderPiano(sec, done, t) {
    var P = C.piano;
    title(sec, 'Station 3 · Muziek', 'Het Piano-station 🎹');
    var card = el('div', 'card');
    var intro = txt('p', 'lead', P.intro);
    card.appendChild(intro);
    var term = el('div', 'terminal cursor');
    card.appendChild(term);
    sec.appendChild(card);
    await say(P.intro, intro);
    busy(true);
    for (var i = 0; i < P.detectorLines.length; i++) {
      var typed = typeInto(term, (i ? '\n' : '') + P.detectorLines[i], t, 18);
      await Promise.all([typed, say(P.detectorLines[i])]);
      if (t !== token) return;
      await wait(200);
    }
    busy(false);
    term.classList.remove('cursor');

    var play = el('div', 'card');
    var outro = txt('p', '', P.outro);
    play.appendChild(outro);
    var fly = el('div', 'notes-fly');
    var playing = false;
    // H.O.S.E.A. neuriet de melodie, de piano speelt zachtjes de linkerhand.
    var playBtn = button('🎤 Laat H.O.S.E.A. Chopin neuriën', 'secondary', async function () {
      if (playing) return;
      S.unlock();
      if (!S.available()) { fly.textContent = P.noSound; return; }
      playing = true; playBtn.disabled = true;
      await say(U.pianoPlay);
      if (t !== token) return;
      var dur = Math.max(
        S.hum(P.chopin.rh, P.chopin.eighth),
        S.playScore([{ notes: P.chopin.lh, vol: 0.07, ring: 1.6 }], P.chopin.eighth)
      );
      var end = Date.now() + dur * 1000;
      while (Date.now() < end && t === token) { fly.textContent = pick(['🎵', '🎶', '🎵🎶', '🎹']); await wait(300); }
      fly.textContent = '';
      playing = false; playBtn.disabled = false;
    });
    sec.appendChild(play);
    await say(P.outro, outro);
    if (t !== token) return;
    play.appendChild(playBtn);
    play.appendChild(fly);

    var whites = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5'];
    var blacks = [['C#4', 1], ['D#4', 2], ['F#4', 4], ['G#4', 5], ['A#4', 6]];
    var keys = el('div', 'keys');
    function press(k, note) {
      S.unlock(); S.playNote(note);
      k.classList.add('on'); setTimeout(function () { k.classList.remove('on'); }, 180);
    }
    whites.forEach(function (n) {
      var k = el('div', 'key-w');
      k.addEventListener('pointerdown', function (e) { e.preventDefault(); press(k, n); });
      keys.appendChild(k);
    });
    blacks.forEach(function (b) {
      var k = el('div', 'key-b');
      k.style.left = (b[1] * 12.5 - 4) + '%';
      k.addEventListener('pointerdown', function (e) { e.preventDefault(); press(k, b[0]); });
      keys.appendChild(k);
    });
    play.appendChild(keys);
    play.appendChild(button('🏋️ Door naar de sportschool', '', done));
    scrollTo(playBtn);
  }

  /* ---------- STATION 4: sportschool ---------- */
  async function renderGym(sec, done, t) {
    var G = C.gym, reps = 0, last = 0, finished = false;
    title(sec, 'Station 4 · Sportschool', 'Push-ups voor de Sint 💪');
    var card = el('div', 'card');
    var intro = txt('p', 'lead', G.intro);
    card.appendChild(intro);
    var sack = txt('div', 'sack', '🎅');
    var counter = el('div', 'rep-counter', '<b>0</b><span>/ ' + G.goal + '</span>');
    var bar = el('div', 'lift-bar', '<i></i>');
    var line = el('p', 'gym-line');
    var tap = button(G.button, 'huge nose', function () {
      if (finished) return;
      S.unlock();
      var now = Date.now();
      if (now - last < G.minGapMs) { line.textContent = G.tooFast; say(G.tooFast, line); return; }
      last = now;
      reps++;
      counter.firstChild.textContent = reps;
      counter.classList.remove('bump'); void counter.offsetWidth; counter.classList.add('bump');
      bar.firstChild.style.width = (reps / G.goal * 100) + '%';
      sack.style.transform = 'translateY(' + (-reps * 2) + 'px) rotate(' + (reps % 2 ? -6 : 6) + 'deg)';
      S.beep(300 + reps * 40, 80);
      var c = G.count[reps - 1];
      line.textContent = c;
      say(c, line);
      if (reps >= G.goal) win();
    });
    async function win() {
      finished = true; tap.disabled = true;
      S.fanfare(); confetti(120);
      await wait(900);
      var w = txt('p', 'lead', G.done);
      card.appendChild(w);
      scrollTo(w);
      await say(G.done, w);
      if (t !== token) return;
      var next = button('📎 Door naar Dunder Mifflin', '', done);
      card.appendChild(next);
      scrollTo(next);
    }
    sec.appendChild(card);
    await say(G.intro, intro);
    if (t !== token) return;
    var how = txt('p', 'howto', G.howto);
    card.appendChild(how);
    card.appendChild(sack); card.appendChild(counter); card.appendChild(bar); card.appendChild(line);
    scrollTo(how);
    await say(G.howto, how);
    if (t !== token) return;
    card.appendChild(tap);
    scrollTo(tap);
  }

  /* ---------- STATION 5: Dunder Mifflin, gevonden voorwerpen ---------- */
  async function renderOffice(sec, done, t) {
    var O = C.office, i = 0;
    title(sec, 'Station 5 · Kantoor', 'Gevonden voorwerpen 📎');
    var intro = el('div', 'card');
    var introText = txt('p', 'lead', O.intro);
    intro.appendChild(introText);
    sec.appendChild(intro);
    var count = txt('p', 'scan-count', '');
    var area = el('div');
    sec.appendChild(count);
    sec.appendChild(area);

    async function show() {
      if (t !== token) return;
      var it = O.items[i];
      count.textContent = 'Voorwerp ' + (i + 1) + ' van ' + O.items.length;
      area.innerHTML = '';
      var card = el('div', 'card office-card');
      card.appendChild(txt('div', 'office-emoji', it.emoji));
      var thing = txt('p', 'lead', it.thing);
      card.appendChild(thing);
      var ask = txt('p', 'office-ask', U.officeAsk);
      card.appendChild(ask);
      var opts = el('div', 'options cooldown'), fb = el('p', 'feedback'), solved = false, answeredOnce = false;
      setTimeout(function () { opts.classList.remove('cooldown'); }, 350);
      it.options.forEach(function (name, k) {
        var b = txt('button', 'opt', name);
        b.type = 'button';
        b.addEventListener('click', async function () {
          if (solved || b.disabled) return;
          S.unlock();
          answeredOnce = true;
          if (k === it.answer) {
            solved = true;
            b.classList.add('right'); S.right();
            var line = pick(O.right);
            fb.className = 'feedback good'; fb.textContent = line;
            await say(line, fb);
            if (t !== token) return;
            var last = i === O.items.length - 1;
            card.appendChild(button(last ? '🏆 Klaar!' : 'Volgend voorwerp ▶', '', function () {
              if (last) return finish();
              i++; show();
            }));
          } else {
            b.classList.add('wrong'); b.disabled = true; S.wrong();
            fb.className = 'feedback bad'; fb.textContent = it.wrong;
            say(it.wrong, fb);
          }
        });
        opts.appendChild(b);
      });
      card.appendChild(opts);
      card.appendChild(fb);
      area.appendChild(card);
      await say(it.thing, thing);
      if (t !== token || answeredOnce) return;
      say(U.officeAsk, ask);
    }

    async function finish() {
      if (t !== token) return;
      count.textContent = 'Alles teruggebracht';
      area.innerHTML = '';
      S.fanfare(); confetti(80);
      var card = el('div', 'card');
      card.appendChild(txt('div', 'office-emoji trophy', '🏆'));
      var d = txt('p', 'lead', O.done);
      card.appendChild(d);
      area.appendChild(card);
      await say(O.done, d);
      if (t !== token) return;
      card.appendChild(button('🔐 Naar de kluis (laatste station!)', '', done));
    }

    await say(O.intro, introText);
    if (t !== token) return;
    intro.appendChild(button('📦 Open de doos', '', function () {
      intro.remove();
      show();
    }));
  }

  /* ---------- STATION 6: kluis-quiz ---------- */
  async function renderQuiz(sec, done, t) {
    title(sec, 'Station 6 · Eindbaas', 'De Kluis 🔐');
    var introCard = el('div', 'card');
    var introText = txt('p', 'lead', C.quizIntro);
    introCard.appendChild(introText);
    sec.appendChild(introCard);
    var quiz = E.createQuiz(C.quiz, 5);
    var vault = el('div', 'vault', '<div class="vault-inside">🎁</div><div class="vault-door"><i class="bolt b1"></i><i class="bolt b2"></i><i class="bolt b3"></i><i class="bolt b4"></i><div class="dial"></div></div>');
    var dial = vault.querySelector('.dial');
    var locks = el('div', 'locks');
    for (var i = 0; i < quiz.target; i++) locks.appendChild(el('i', '', '🔒'));
    sec.appendChild(vault); sec.appendChild(locks);
    var area = el('div');
    sec.appendChild(area);

    async function show() {
      var q = quiz.current();
      area.innerHTML = '';
      var card = el('div', 'card');
      var label = txt('div', 'round-label', 'SCORE ' + quiz.score + ' / ' + quiz.target);
      card.appendChild(label);
      var qp = txt('p', 'lead', q.q);
      card.appendChild(qp);
      if (q.type === 'talk') return talk(q, card, qp, label);
      var opts = el('div', 'options'), fb = el('p', 'feedback'), locked = false;
      q.options.forEach(function (o, i) {
        var b = txt('button', 'opt', o);
        b.type = 'button';
        b.addEventListener('click', async function () {
          S.unlock();
          if (locked) return;
          locked = true;
          var r = quiz.answer(i);
          label.textContent = 'SCORE ' + r.score + ' / ' + quiz.target;
          Array.prototype.forEach.call(opts.children, function (x, k) {
            x.disabled = true;
            if (k === q.answer) x.classList.add('right');
          });
          var line;
          if (r.correct) {
            S.right();
            line = pick(C.rightRemarks);
            fb.className = 'feedback good';
            var lk = locks.children[r.score - 1];
            lk.className = 'on'; lk.textContent = '🔓';
            dial.style.transform = 'rotate(' + (r.score * 137) + 'deg)';
          } else {
            S.wrong(); b.classList.add('wrong');
            line = q.remarkWrong || pick(C.wrongRemarks);
            fb.className = 'feedback bad';
          }
          fb.textContent = line;
          await say(line, fb);
          if (t !== token) return;
          if (r.done) { openVault(); return; }
          var next = button('➡ Volgende vraag', '', function () { quiz.next(); show(); });
          card.appendChild(next);
          scrollTo(next);
        });
        opts.appendChild(b);
      });
      card.appendChild(opts); card.appendChild(fb);
      area.appendChild(card);
      // Voorkom dat een doorgeschoten tik van "Volgende vraag" meteen een antwoord kiest.
      opts.classList.add('cooldown');
      setTimeout(function () { opts.classList.remove('cooldown'); }, 350);
      scrollTo(card);
      if (quiz.score === quiz.target - 1) { await say(U.quizLast); if (t !== token || locked) return; }
      say(q.q, qp);
    }

    // Open vraag: Hosea praat 15 seconden, H.O.S.E.A. 'luistert'. Telt nooit als goed. 😉
    async function talk(q, card, qp, label) {
      area.appendChild(card);
      scrollTo(card);
      await say(q.q, qp);
      if (t !== token) return;
      card.appendChild(button('🎙️ Ik ben er klaar voor (' + q.seconds + ' sec)', '', async function () {
        this.remove();
        await say(U.talkGo);
        if (t !== token) return;
        await listen(card, q.seconds, t);
        if (t !== token) return;
        var r = quiz.answer(1);
        label.textContent = 'SCORE ' + r.score + ' / ' + quiz.target;
        S.wrong();
        var fb = txt('p', 'feedback bad', q.reply);
        card.appendChild(fb);
        scrollTo(fb);
        await say(q.reply, fb);
        if (t !== token) return;
        var next = button('➡ Volgende vraag', '', function () { quiz.next(); show(); });
        card.appendChild(next);
        scrollTo(next);
      }));
    }

    async function openVault() {
      if (t !== token) return;
      area.innerHTML = '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
      busy(true);
      dial.style.transform = 'rotate(1440deg)';
      await wait(700);
      vault.classList.add('open');
      S.fanfare(); confetti(150);
      await wait(1800);
      busy(false);
      if (t === token) done();
    }
    await say(C.quizIntro, introText);
    if (t !== token) return;
    show();
  }

  /* ---------- STATION 7: finale ---------- */
  function medalSvg() {
    return '<svg class="medal" viewBox="0 0 200 250" aria-hidden="true">' +
      '<path d="M62 0h34l-14 92H48z" fill="#d6213a"/><path d="M104 0h34l14 92h-34z" fill="#d6213a"/>' +
      '<path d="M72 0h10l-12 92h-10z" fill="#fff4dd" opacity=".85"/><path d="M118 0h10l12 92h-10z" fill="#fff4dd" opacity=".85"/>' +
      '<circle cx="100" cy="160" r="78" fill="url(#gGold)"/>' +
      '<circle cx="100" cy="160" r="66" fill="none" stroke="#9c6a0a" stroke-width="3" stroke-dasharray="2 5"/>' +
      '<circle cx="100" cy="160" r="58" fill="url(#gGold)" stroke="#fff1b8" stroke-width="2"/>' +
      '<g transform="translate(100 162) scale(.9)">' +
      '<path d="M-26 22 C-28 2 -14 -18 0 -28 C14 -18 28 2 26 22Z" fill="#d6213a"/>' +
      '<path d="M-3 -16h6v8h8v6h-8v14h-6V-2h-8v-6h8z" fill="#ffe7a0"/>' +
      '<rect x="-28" y="18" width="56" height="8" rx="4" fill="#9c6a0a"/></g>' +
      '<clipPath id="medalClip"><circle cx="100" cy="160" r="78"/></clipPath>' +
      '<g clip-path="url(#medalClip)"><path class="medal-shine" d="M40 120 L70 100 L150 220 L120 240Z" fill="#fff" opacity="0"/></g>' +
      '</svg>';
  }

  async function renderFinale(sec, done, t) {
    var F = C.finale;

    // 1. H.O.S.E.A. denkt na: verdien je wel cadeautjes?
    title(sec, 'Station 7 · Finale', 'Even rekenen…');
    var think = el('div', 'card thinking');
    think.appendChild(el('div', 'hero-avatar small-hero', avatar('big')));
    var tp = txt('p', 'lead', F.thinking);
    think.appendChild(tp);
    var tally = el('div', 'tally');
    think.appendChild(tally);
    sec.appendChild(think);
    busy(true);
    await say(F.thinking, tp);
    var total = 0;
    for (var k = 0; k < F.tally.length; k++) {
      if (t !== token) return;
      var r = F.tally[k], n = parseInt(r[1], 10);
      total += n;
      var row = el('div', 'tally-row ' + (n < 0 ? 'minus' : 'plus'));
      row.appendChild(txt('span', '', r[0]));
      row.appendChild(txt('b', '', r[1]));
      tally.appendChild(row);
      S.beep(n < 0 ? 300 : 900, 90);
      scrollTo(row);
      await say(r[0] + ': ' + r[1], row);
      await wait(250);
    }
    if (t !== token) return;
    var sum = el('div', 'tally-row total', '<span>Totaal</span><b>+' + total + '</b>');
    tally.appendChild(sum);
    var verdict = txt('p', 'verdict', F.verdict);
    think.appendChild(verdict);
    busy(false);
    S.right();
    await say(F.verdict, verdict);
    if (t !== token) return;
    await wait(500);

    // 2. Medaille-uitreiking
    sec.innerHTML = '';
    window.scrollTo(0, 0);
    title(sec, 'Station 7 · Finale', 'De uitreiking 🏅');
    var stagep = el('div', 'card ceremony');
    var mi = txt('p', 'lead', F.medalIntro);
    stagep.appendChild(mi);
    sec.appendChild(stagep);
    await say(F.medalIntro, mi);
    if (t !== token) return;
    var medal = el('div', 'medal-wrap', '<div class="rays"></div>' + medalSvg());
    stagep.appendChild(medal);
    var name = txt('div', 'medal-name', F.medalName);
    var sub = txt('div', 'medal-text', F.medalText);
    stagep.appendChild(name); stagep.appendChild(sub);
    S.fanfare(); confetti(200);
    scrollTo(sub);
    await say(F.medalSpoken, name);
    if (t !== token) return;
    await wait(600);

    // 3. Pakje!
    var again = setInterval(function () { if (t !== token) return clearInterval(again); confetti(40); }, 1500);
    var ttl = txt('div', 'finale-title', F.title);
    sec.appendChild(ttl);
    sec.appendChild(el('div', 'gift-wrap', '<div class="rays"></div><div class="gift">🎁</div>'));
    var card = el('div', 'card');
    sec.appendChild(card);
    S.fanfare(); confetti(150);
    scrollTo(ttl);
    await say(F.title, ttl);
    for (var i = 0; i < F.lines.length; i++) {
      if (t !== token) return;
      var p = txt('p', 'lead scan-item', F.lines[i]);
      card.appendChild(p);
      scrollTo(p);
      await say(F.lines[i], p);
      await wait(250);
    }
    if (t !== token) return;
    card.appendChild(txt('p', 'signature', '— ' + F.signature));
    setTimeout(function () { clearInterval(again); }, 12000);
    var restart = button('🔁 Nog een keer door de machine', 'secondary', function () { go(0); });
    sec.appendChild(restart);
  }

  /* ---------- Op de tv kijken (scherm casten met Android) ---------- */
  var castBtn = document.getElementById('cast');
  castBtn.addEventListener('click', function () {
    if (document.querySelector('.modal')) return;
    var m = el('div', 'modal');
    var box = el('div', 'card modal-box');
    box.appendChild(txt('h3', 'modal-title', '📺 ' + U.castTitle));
    var ol = el('ol', 'cast-steps');
    U.castHow.forEach(function (x) { ol.appendChild(txt('li', '', x)); });
    box.appendChild(ol);
    box.appendChild(button('Begrepen', '', function () { m.remove(); }));
    m.appendChild(box);
    m.addEventListener('click', function (e) { if (e.target === m) m.remove(); });
    document.body.appendChild(m);
  });

  H.app = { go: go };
  go(0);
})();
