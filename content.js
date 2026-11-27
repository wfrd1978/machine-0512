/*
 * ALLE TEKSTEN VAN DE SINT-MACHINE
 * --------------------------------
 * Hier kun je alles aanpassen: grapjes, vragen, nummers.
 * Let bij quizvragen op: "answer" is het nummer van het goede antwoord,
 * en we tellen vanaf 0 (dus 0 = eerste optie, 1 = tweede, enz.).
 */
(function (root) {
  var H = root.HOSEA = root.HOSEA || {};

  function beat(bass, a, b) { return [[bass, 1], [a, 1], [b, 1]]; }
  function spotify(q) { return 'https://open.spotify.com/search/' + encodeURIComponent(q); }

  H.content = {
    /* ---------- STATION 0: OPSTARTEN ---------- */
    boot: [
      '> H.O.S.E.A. v5.12 wordt opgestart…',
      '> Verbinding maken met de stoomboot… ✔',
      '> Pepernoot-database laden… 12.814 pepernoten gevonden',
      '> Gezichtsherkenning starten…',
      '> Gebruiker zoeken…',
      '> ⚠ GEZICHT NIET HERKEND',
      '> Reden: géén koptelefoon gedetecteerd. Dat klopt niet: Hosea heeft er altijd een op.',
      '> Is dit wel de echte Hosea?? 🤔',
      '> Extra identificatie nodig. Systeem gaat zekerheid verkrijgen…'
    ],
    acronym: [
      ['H', 'ulp-Sinterklaas'],
      ['O', 'p'],
      ['S', 'teroïden met'],
      ['E', 'xtreem'],
      ['A', 'rtificiële intelligentie']
    ],
    bootOutro: 'Hallo Hosea. Ik ben jouw persoonlijke Sint-AI. Jij bouwt al het hele jaar AI-dingen… nu heeft de AI eens iets voor JOU gebouwd. Maar ik geef dat niet zomaar aan iedereen…',

    /* ---------- STATION 1: DIAGNOSE-SCAN ---------- */
    scanIntro: 'Zonder koptelefoon herkende ik je net niet. Verdacht! Voordat ik iets vrijgeef, moet ik 100% zeker weten dat jij écht Hosea bent. En niet een verklede Piet. Of een oom met een pruik. Ga recht voor het scherm zitten: de identiteitsscanner gaat beginnen.',
    scanDone: 'IDENTITEIT BEVESTIGD: dit is écht Hosea ✔',
    /*
     * Elke meting is één scherm. Mogelijke onderdelen:
     *   intro: tekst bovenaan
     *   lines: regels die één voor één verschijnen. Een regel kan ook zijn:
     *          { meter: 'naam', level: 0-100, value: 'tekst' }  → meter die volloopt
     *          { text: '…', beep: 880 }                         → regel met piepje
     *          { text: '…', error: true }                       → rode knipperregel
     *          { text: '…', pause: 2000 }                       → extra wachttijd (ms) na de regel
     *   value: grote uitslag (bij 'ERROR' rood knipperend)
     *   level: meter zonder regels
     *   joke:  de grap die als laatste verschijnt
     *   type: 'stairs'  → de trap-opdracht met aftelklok (en een geheime seismograaf)
     *   type: 'hearing' → gehoortest waarbij Hosea zelf antwoordt
     *   type: 'pitch'   → Hosea vertelt 15 seconden over zijn app, H.O.S.E.A. 'luistert'
     */
    scan: [
      {
        label: 'Gezichtsscan',
        lines: [
          'We analyseren je gezicht…',
          'Gezichtskenmerken geanalyseerd ✔',
          { text: 'ERROR op massa haar', error: true },
          'Onbekende haarmassa op hoofd gedetecteerd',
          { meter: 'Haar-chaos-meter', level: 100, value: '100%' },
          'Identificatie Hosea compleet ✔'
        ],
        joke: 'Borstel in huis gedetecteerd. Nog nooit door Hosea gebruikt.'
      },
      {
        label: 'Kledingscan',
        intro: 'Hosea staat erom bekend dat zijn kleding vaak binnenstebuiten zit. Of andersom.',
        lines: [
          'Scannen…', 'Scannen…', 'Het labeltje zit weer aan de buitenkant.',
          'Label binnenstebuiten: dat is typisch Hosea. Het is dus zeer aannemelijk dat jij het echt bent ✔'
        ],
        value: 'BINNENSTEBUITEN ✔',
        joke: 'De mode-AI noemt het "een statement".'
      },
      {
        label: 'Trap-test',
        type: 'stairs',
        intro: 'Om vast te kunnen stellen of jij écht Hosea bent: loop naar de eerste verdieping en kom weer terug. Druk op de knop als je terug bent.',
        seconds: 30,
        result: ['Er is iets gemeten… 4,2 op de schaal van Richter!', 'Identiteit van Hosea bevestigd ✔'],
        joke: 'Aardbeving gedetecteerd! …O nee, het was gewoon Hosea op de trap.'
      },
      {
        label: 'Gehoortest',
        type: 'hearing',
        intro: 'Koptelefoon zoeken… NIET GEVONDEN 😮 Unieke kans: tijd voor een gehoortest. Jij antwoordt zelf.',
        steps: [
          { text: 'Toon 1: een hoge piep.', sound: 'high', ask: 'Hoorde je hem?', yes: 'Gehoord ✔ Uitstekend.', no: 'Niet gehoord? Zet je geluid eens harder.' },
          { text: 'Toon 2: een héél zachte piep.', sound: 'soft', ask: 'En deze?', yes: 'Gehoord ✔ Wat een oren!', no: 'Klopt, die was ook erg zacht.' },
          { text: 'Toon 3: er gaat een zakje chips open in de keuken.', sound: 'chips', ask: 'Gehoord?', yes: 'METEEN gehoord ✔✔✔ Zoals verwacht.', no: 'Ik geloof je niet. Niemand mist dit geluid.' },
          { text: 'Toon 4: "Hosea, wil je je kamer opruimen?"', blocked: true }
        ],
        blockedNote: 'Antwoordknoppen tijdelijk buiten werking…',
        result: { text: 'Geen reactie gedetecteerd', error: true },
        joke: 'Conclusie: Hosea\'s oren werken perfect. Ze hebben alleen een ingebouwd filter. Ook zonder koptelefoon.'
      },
      {
        label: 'AI-niveau',
        type: 'pitch',
        intro: 'Laatste meting. Vertel mij: welke app heb jij het laatst gebouwd? Je krijgt 15 seconden. Ik luister mee.',
        seconds: 15,
        listening: ['Spraak analyseren…', 'Innovatie meten…', 'Vergelijken met Silicon Valley…'],
        reaction: 'WAUW. Wat een app! Dat zijn er inmiddels al twee: eerst je toonsoort-app, en nu dit. Sinterklaas is diep onder de indruk en wil je aannemen als Hoofd-ICT-Piet.',
        value: 'LEGENDARISCH',
        joke: 'Arbeidsvoorwaarden: onbeperkt pepernoten en een eigen kantoor op de stoomboot.'
      }
    ],

    /* ---------- STATION 2: HET JAREN-80-RAD ---------- */
    wheelIntro: 'Mijn muziek-AI heeft een paar topnummers "samengevat". Het ging een béétje mis. Draai aan het rad en raad welk nummer het is!',
    wheelRounds: 3,
    wheelMust: function (song) { return /michael jackson/i.test(song.options[song.answer]); }, // altijd minstens één MJ-nummer
    songs: [
      {
        emoji: '🛣️ ➡️ 🔥 😈',
        badAiHint: 'Een man beschrijft enthousiast zijn route. De bestemming is warm. Héél warm. Geen afslag naar Spanje.',
        options: ['AC/DC – Highway to Hell', 'Toto – Hold the Line', 'Europe – The Final Countdown', 'Bon Jovi – Runaway'],
        answer: 0, spotifyUrl: spotify('AC/DC Highway to Hell')
      },
      {
        emoji: '⚡ 😵 ⚡',
        badAiHint: 'Iemand wordt geraakt door het weer en vindt dat helemaal niet erg. De gitarist speelt met één hand sneller dan Hosea fietst (soms).',
        options: ['Toto – Rosanna', 'AC/DC – Thunderstruck', 'a-ha – Take On Me', 'Michael Jackson – Bad'],
        answer: 1, spotifyUrl: spotify('AC/DC Thunderstruck')
      },
      {
        emoji: '🌍 🌧️ 🙏',
        badAiHint: 'Het regent ergens op een heel groot continent, en iemand is daar ontzettend dankbaar voor. Wordt op elk schoolkamp meegebruld.',
        options: ['Europe – Carrie', 'Bon Jovi – Always', 'Toto – Africa', 'AC/DC – Back in Black'],
        answer: 2, spotifyUrl: spotify('Toto Africa')
      },
      {
        emoji: '🕺 🙅‍♂️ 👶 ✨',
        badAiHint: 'Een man ontkent héél stellig dat een kind van hem is. Ondertussen lichten de stoeptegels op waar hij loopt.',
        options: ['Michael Jackson – Billie Jean', 'Michael Jackson – Thriller', 'a-ha – The Sun Always Shines on TV', 'Toto – Africa'],
        answer: 0, spotifyUrl: spotify('Michael Jackson Billie Jean')
      },
      {
        emoji: '🧟 🌕 💃 🧟',
        badAiHint: 'Een groep zombies doet een perfect gesynchroniseerde groepsdans. De afdeling Personeelszaken is niet ingelicht.',
        options: ['AC/DC – Hells Bells', 'Michael Jackson – Thriller', 'Europe – Rock the Night', 'Michael Jackson – Black or White'],
        answer: 1, spotifyUrl: spotify('Michael Jackson Thriller')
      },
      {
        emoji: '🥊 🚫 🏃‍♂️',
        badAiHint: 'Goed advies: loop weg bij ruzie. Ironisch genoeg met een van de stoerste gitaarsolo\'s ooit. (Tip voor stoeiende broers.)',
        options: ['Michael Jackson – Beat It', 'Bon Jovi – You Give Love a Bad Name', 'AC/DC – T.N.T.', 'Toto – Hold the Line'],
        answer: 0, spotifyUrl: spotify('Michael Jackson Beat It')
      },
      {
        emoji: '🕵️ 🕺 ↗️ 🎩',
        badAiHint: 'Dansers leunen 45 graden voorover en vallen níét om. Natuurkundigen in paniek. (Hosea valt ook weleens, maar dan zonder het leunen.)',
        options: ['a-ha – Take On Me', 'Michael Jackson – Smooth Criminal', 'Europe – Superstitious', 'AC/DC – Shoot to Thrill'],
        answer: 1, spotifyUrl: spotify('Michael Jackson Smooth Criminal')
      },
      {
        emoji: '🙏 💑 🏭 🎸',
        badAiHint: 'Tommy en Gina hebben het zwaar, maar ze zijn al halverwege. De hoge noot is zó hoog dat je er Hosea\'s toonsoort-app voor nodig hebt.',
        options: ['Toto – Rosanna', 'Europe – The Final Countdown', 'Bon Jovi – Livin\' on a Prayer', 'Michael Jackson – Bad'],
        answer: 2, spotifyUrl: spotify('Bon Jovi Livin on a Prayer')
      },
      {
        emoji: '🚀 ⏳ 🎹',
        badAiHint: 'Een synthesizer-riff die in elke sporthal en sportschool knalt. Gaat over een reisje naar Venus. Sint neemt liever de stoomboot.',
        options: ['Europe – The Final Countdown', 'a-ha – Take On Me', 'AC/DC – Highway to Hell', 'Toto – Africa'],
        answer: 0, spotifyUrl: spotify('Europe The Final Countdown')
      },
      {
        emoji: '✏️ 👫 📖',
        badAiHint: 'Een meisje wordt een stripverhaal in getrokken. De hoge noot aan het eind is alleen voor dappere zangers (en Hosea onder de douche).',
        options: ['Bon Jovi – Bed of Roses', 'Michael Jackson – Thriller', 'a-ha – Take On Me', 'AC/DC – Thunderstruck'],
        answer: 2, spotifyUrl: spotify('a-ha Take On Me')
      }
    ],
    wheelRight: ['GOED! 🎉 Jij bent sneller dan Shazam.', 'Correct! De muziek-AI is diep onder de indruk.', 'Ja! Hitster-kampioen van het jaar.'],
    wheelWrong: ['Helaas! Het was: ', 'Neuh. Het juiste antwoord: ', 'Koptelefoon even af? Het was: '],

    /* ---------- STATION 3: PIANO ---------- */
    piano: {
      intro: 'De Sint hoort je vaak piano spelen. Mijn muziekdetector probeert te ontdekken wát…',
      detectorLines: [
        '🎧 Muziekdetector actief…',
        'Muziek van de afgelopen weken analyseren…',
        'Uitslag: 50% Opwekking — 50% Chopin',
        'CONCLUSIE: nieuw muziekgenre ontdekt → "Chopwekking" 🎹🙏'
      ],
      outro: 'Hier is een stukje Chopin (Nocturne op. 9 nr. 2), geneuried door de Sint-AI (ik heb geen vingers). Iets minder mooi dan als jij het speelt. Probeer daarna zelf het klavier!',
      // Nocturne op. 9 nr. 2 (publiek domein), maat 1–4 zoals in de bladmuziek.
      // Duur in achtsten; 'r' = rust, 'G3+Eb4' = akkoord.
      chopin: {
        name: 'Chopin – Nocturne op. 9 nr. 2',
        eighth: 0.48,
        rh: [
          ['Bb4', 1],
          ['G5', 4], ['F5', 1], ['G5', 1], ['F5', 3], ['Eb5', 2], ['Bb4', 1],
          ['G5', 2], ['C5', 1], ['C6', 2], ['G5', 1], ['Bb5', 3], ['Ab5', 2], ['G5', 1],
          ['F5', 3], ['G5', 2], ['D5', 1], ['Eb5', 3], ['C5', 3],
          ['Bb4', 1], ['D6', 1], ['C6', 1], ['Bb5', 0.5], ['Ab5', 0.5], ['G5', 0.5], ['Ab5', 0.5], ['C5', 0.5], ['D5', 0.5], ['Eb5', 6]
        ],
        lh: [['r', 1]].concat(
          beat('Eb2', 'G3+Eb4', 'G3+Bb3+Eb4'), beat('Eb2', 'Ab3+D4', 'Ab3+Cb4+D4'), beat('Eb2', 'G3+Eb4', 'G3+Bb3+Eb4'), beat('D2', 'G3+Eb4', 'G3+Bb3+Eb4'),
          beat('C2', 'G3+E4', 'G3+Bb3+E4'), beat('C2', 'G3+E4', 'Bb3+C4+E4'), beat('F2', 'F3+Db4', 'Bb3+Db4+E4'), beat('F2', 'F3+C4', 'F3+Ab3+C4'),
          beat('Bb1', 'F3+D4', 'Ab3+Bb3+D4'), beat('B1', 'G3+F4', 'G3+D4+F4'), beat('C2', 'G3+Eb4', 'G3+C4+Eb4'), beat('A1', 'Gb3+Eb4', 'Gb3+C4+Eb4'),
          beat('Bb1', 'F3+Eb4', 'Ab3+Bb3+Eb4'), beat('Bb1', 'F3+D4', 'Ab3+Bb3+D4'), [['Eb2', 1], ['G3+Eb4', 1], ['G3+Bb3+Eb4', 4]]
        )
      },
      noSound: 'Hoor je niets? Zet je telefoon even niet op stil (en je koptelefoon… nee, laat maar).'
    },

    /* ---------- STATION 4: SPORTSCHOOL ---------- */
    gym: {
      intro: 'Noodgeval! De Sint heeft zijn rug verrekt bij het tillen van de zak pepernoten. Hosea, sportschoolheld: bewijs dat jij sterk genoeg bent om hem te helpen. Doe 10 push-ups!',
      howto: 'Leg je telefoon plat op de grond, onder je gezicht. Bij elke push-up tik je met je NEUS op de knop. Ik tel mee.',
      button: '👃 NEUS-KNOP',
      goal: 10,
      minGapMs: 700,
      count: ['Eén!', 'Twee!', 'Drie!', 'Vier!', 'Vijf! Halverwege!', 'Zes!', 'Zeven!', 'Acht! Bijna!', 'Negen!', 'TIEN!'],
      tooFast: 'Ho ho, te snel! Dat was geen echte push-up.',
      done: 'GELUKT! 10 push-ups, met je neus. De Sint is diep onder de indruk en zijn rug voelt al beter. Piet heeft het gefilmd voor TikTok.'
    },

    /* ---------- STATION 5: DUNDER MIFFLIN ---------- */
    office: {
      intro: 'Oeps. De Sint reed op zijn paard langs het kantoor van Dunder Mifflin in Scranton en heeft per ongeluk de bak met gevonden voorwerpen meegenomen. Hosea, jij bent de The Office-expert: van wie is wat?',
      items: [
        { emoji: '📎🟨', thing: 'Een nietmachine, keurig ingepakt in een blok gele gelatinepudding.', options: ['Jim', 'Dwight', 'Stanley', 'Kevin'], answer: 1, wrong: 'Jim heeft hem erin gestopt, ja. Maar van wie is die nietmachine?' },
        { emoji: '🫖💌', thing: 'Een theepot vol kleine herinneringen, met een briefje onderin.', options: ['Angela', 'Michael', 'Pam', 'Creed'], answer: 2, wrong: 'Denk aan een kerstcadeau van Jim…' },
        { emoji: '🎬🕵️', thing: 'Een zelfgemaakte actiefilm: "Threat Level Midnight", hoofdrol: Agent Michael Scarn.', options: ['Michael', 'Dwight', 'Jim', 'Toby'], answer: 0, wrong: 'Scarn… Scott… klinkt bekend?' },
        { emoji: '🍲💥', thing: 'Een grote pan chili. Nou ja, wat ervan over is. Het meeste ligt op de vloer.', options: ['Stanley', 'Kevin', 'Oscar', 'Andy'], answer: 1, wrong: 'Iemand heeft er het hele weekend aan gekookt…' },
        { emoji: '🐈🐈🐈', thing: 'Een fotoalbum met alleen maar katten. Heel veel katten.', options: ['Pam', 'Phyllis', 'Kelly', 'Angela'], answer: 3, wrong: 'Sprinkles, Bandit, Princess Lady… van wie zijn die?' },
        { emoji: '🥨📅', thing: 'Een kalender met één dag dik rood omcirkeld: Pretzel Day!', options: ['Stanley', 'Ryan', 'Dwight', 'Michael'], answer: 0, wrong: 'Wie wordt er vrolijk van precies één ding per jaar?' }
      ],
      right: ['Klopt! Teruggebracht ✔', 'Juist! Dwight noteert: competent.', 'Correct! Michael wil je een Dundie geven.', 'Ja! Je kent Scranton beter dan de Sint.'],
      done: 'Alles teruggebracht! Hosea krijgt de Dundie voor "Grootste The Office-kenner van 2026". Dwight is jaloers. FALSE: Dwight is héél jaloers.'
    },

    /* ---------- STATION 6: DE KLUIS-QUIZ ---------- */
    quizIntro: 'Laatste beveiliging! De kluis met jouw toestemming gaat pas open bij 5 goede antwoorden. Fout? Geen probleem, dan krijg je een nieuwe vraag. Succes, Hosea!',
    quiz: [
      { q: 'Wat roept papa als jij je bord weer eens óp de vaatwasser zet, in plaats van erin?', options: ['"Goed zo, jongen!"', '"IIIIIIN de VAATWASSER, IIIIIIN de VAATWASSER!!"', '"Laat maar, ik doe het wel."', '"Bord? Welk bord?"'], answer: 1, remarkWrong: 'Echt? Je hebt het toch vaak genoeg gehoord: IN de VAATWASSER!' },
      { q: 'Dwight noemt zichzelf graag "Assistant Regional Manager". Wat is volgens Michael Scott zijn échte functie bij Dunder Mifflin?', options: ['Regional Manager', 'Assistant to the Regional Manager', 'Hoofd Bietenafdeling', 'Stagiair'], answer: 1, remarkWrong: 'Michael zou zeggen: ASSISTANT TO THE Regional Manager!' },
      { type: 'talk', q: 'Leg in 15 seconden uit waarom jij iedereen in huis altijd laat schrikken. Zoals die keer dat je onder iemands bed lag…', seconds: 15, options: ['', ''], answer: 0,
        reply: 'Ik snap je antwoord, maar het is niet goed. Sterker nog: het is nooit goed om je familieleden zo te laten schrikken.' },
      { q: 'Hoeveel uur zit Hosea gemiddeld op een schooldag in de klas?', options: ['8 uur', '6 uur', 'Ongeveer 1: het 4e uur beginnen, het 5e uur weer thuis', '12 uur, hij is een echte nerd'], answer: 2 },
      { q: 'Je fietst achter Hosea. Wat is verstandig?', options: ['Gewoon volgen', 'Ruim afstand houden: hij gaat zomaar van 40 naar 3 km/u', 'Inhalen', 'Hem duwen'], answer: 1, remarkWrong: 'Au. Je bent net tegen zijn achterwiel gebotst.' },
      { q: 'Wat hoort het hele huis als Hosea de trap op gaat?', options: ['Niets, hij sluipt als een ninja', 'Een kudde olifanten', 'Zachte pianomuziek', 'Een fluistering'], answer: 1 },
      { q: 'Papa roept: "ETEN!" Wat doet Hosea?', options: ['Komt meteen naar beneden', 'Niets: hij heeft zijn koptelefoon op', 'Roept "ik kom!" en komt een uur later', 'Dekt alvast de tafel'], answer: 1, remarkWrong: 'Wat zei je? Sorry, de Sint had zijn koptelefoon op.' },
      { q: 'Hosea ligt ineens op de grond. Wat is er aan de hand?', options: ['Paniek! Bel 112!', 'Niets bijzonders, gewoon een dinsdag', 'Hij doet yoga', 'Hij zoekt een pepernoot'], answer: 1 },
      { q: 'Bij welk bedrijf werken Michael Scott en Dwight Schrute in The Office?', options: ['Dunder Mifflin', 'Pepernoot BV', 'Paper Planet', 'Sint & Co'], answer: 0 },
      { q: 'Wat verbouwt Dwight Schrute op zijn boerderij in The Office?', options: ['Tulpen', 'Bieten', 'Pepernoten', 'Avocado\'s'], answer: 1, remarkWrong: 'Fout. Dwight is teleurgesteld. FALSE.' },
      { q: 'Wat roept Michael Scott in The Office na bijna elke dubbelzinnige zin?', options: ['"Bears. Beets. Battlestar Galactica."', '"That\'s what she said!"', '"Sinterklaas kapoentje!"', '"I declare bankruptcy!"'], answer: 1 },
      { q: 'Hosea vraagt een AI om zijn kapsel te beschrijven. Wat antwoordt de AI?', options: ['"Strak en verzorgd."', '"ERROR: te veel chaos om te analyseren."', '"Kaal."', '"Precies zoals de Sint."'], answer: 1 },
      { q: 'Hitster-vraag! In welk jaar kwam "Billie Jean" van Michael Jackson uit?', options: ['1979', '1983', '1492, samen met Columbus', '2025'], answer: 1, remarkWrong: 'Au. Als Hitster-bouwer had je dit moeten weten: 1983!' },
      { q: 'Waar staat de A van H.O.S.E.A. voor?', options: ['Artificiële intelligentie', 'Appelflap', 'Amerigo', 'Aardbeving (de trap)'], answer: 0 },
      { q: 'Hosea staart al tien minuten uit het raam. Wat doet hij?', options: ['Nadenken over zijn volgende AI-app', 'Wachten op de stoomboot', 'Dromen', 'Alle drie tegelijk'], answer: 3 },
      { q: 'Welke danspas maakte Michael Jackson wereldberoemd?', options: ['De pepernotenshuffle', 'De moonwalk', 'De Sint-twist', 'De Hosea-val'], answer: 1 }
    ],
    wrongRemarks: [
      'Zelfs ChatGPT wist dit…',
      'Had je je koptelefoon op?',
      'Was je aan het dromen?',
      'Fout! Maar geen paniek: de Sint valt ook weleens van zijn paard. (Net als jij van je fiets.)',
      'H.O.S.E.A. is teleurgesteld. Een beetje. Héél even.',
      'Bijna! (Nee hoor, helemaal niet.)'
    ],
    rightRemarks: ['Correct! 🔓', 'Goed zo! Weer een slot open.', 'Ja! Je AI-brein werkt.', 'Klopt! De kluis kraakt al…', 'Raak! 🎯'],

    /* ---------- STATION 7: FINALE ---------- */
    finale: {
      thinking: 'H.O.S.E.A. denkt nog even na of jij dit jaar wel echt cadeautjes hebt verdiend…',
      tally: [
        ['Kleding binnenstebuiten', '-1'],
        ['Bord óp de vaatwasser', '-2'],
        ['Iedereen laten schrikken', '-5'],
        ['Twee apps gebouwd', '+50'],
        ['Chopin uit je hoofd', '+40'],
        ['10 push-ups met je neus', '+25']
      ],
      verdict: 'Uitslag: ruim voldoende. Cadeautjes verdiend ✔',
      medalIntro: 'Hosea, je hebt alle stations doorstaan. Daarom krijg je van de Sint en van mij…',
      medalName: 'De Gouden Mijter',
      medalText: 'voor Hosea · Sinterklaas 2026 · officieel goedgekeurd',
      medalSpoken: 'De Gouden Mijter. Voor de slimste, sterkste en meest muzikale Hosea van Nederland.',
      title: 'JE MAG JE PAKJE OPENMAKEN!',
      lines: [
        'De kluis is open. Het systeem heeft besloten:',
        'Hosea is officieel goedgekeurd door de Sint, door Piet én door de AI. ✅',
        'Geen koptelefoon, dus je hoort het goed: kijk om je heen…',
        '…en maak je cadeautje open! 🎁'
      ],
      signature: 'Sint & H.O.S.E.A.'
    },

    /* ---------- VASTE ZINNEN VAN DE MACHINE ---------- */
    ui: {
      bootStart: 'Er staat een geheimzinnige machine voor je klaar. Druk op de knop om hem op te starten.',
      iAm: 'Ik ben H.O.S.E.A.:',
      scanGo: 'Daar gaan we. Niet bewegen… en ook niet vallen.',
      stairsGo: 'Go go go! Naar boven en weer terug. Ik wacht hier.',
      stairsLate: 'De tijd is om… maar ik wacht nog even op je.',
      stairsBack: 'Welkom terug. Even de metingen bekijken…',
      scanConclusion: 'Conclusie: 100% Hosea. Geen verklede Piet, geen oom met een pruik. Toegang verleend.',
      wheelSpin: 'Draai aan het rad!',
      wheelNext: 'Op naar het volgende station!',
      pianoPlay: 'Hmm hmm… stemvorken gekalibreerd. Daar gaat ie.',
      officeAsk: 'Van wie is dit?',
      quizLast: 'Dit is het laatste slot. Concentreer je.',
      talkGo: 'Je mag beginnen. Ik luister…',
      pitchGo: 'Start! Vertel maar. Ik luister…',
      castFirstTitle: 'Eerst: zet je scherm op de tv!',
      castFirstIntro: 'Deze machine is te groot voor een telefoonschermpje. Iedereen moet kunnen meekijken. Zet je scherm daarom eerst op de tv:',
      castFirstDone: '📺 Het staat op de tv!',
      castFirstSkip: 'Geen tv in de buurt? Dan maar op de telefoon',
      castTitle: 'Op de tv kijken',
      castHow: [
        'Zet de tv met Chromecast aan en zorg dat telefoon en tv op dezelfde wifi zitten.',
        'Open op de Android-telefoon de Google Home-app.',
        'Tik op de tv en kies "Mijn scherm casten" (of veeg vanaf boven naar beneden en tik op "Scherm casten").',
        'Open daarna deze site op de telefoon. De tv laat alles zien en speelt het geluid af; Hosea bedient alles gewoon op zijn telefoon.'
      ]
    }
  };

  /* Alle zinnen die de stem uitspreekt (voor het opnemen met tools/maak-stem.py).
     Elke zin hoort bij een station; per station komt er één geluidsbestand. */
  H.narration = function () {
    var c = H.content, out = [];
    function add(st, text) { if (text) out.push({ station: st, text: text }); }
    c.boot.forEach(function (l) { add(0, l); });
    add(0, c.ui.iAm);
    c.acronym.forEach(function (p) { add(0, p[0] + p[1]); });
    add(0, c.bootOutro);
    add(1, c.scanIntro); add(1, c.ui.scanGo); add(1, c.ui.scanConclusion);
    add(1, c.ui.stairsGo); add(1, c.ui.pitchGo); add(1, c.ui.stairsLate); add(1, c.ui.stairsBack);
    c.scan.forEach(function (m) {
      add(1, m.intro);
      (m.lines || []).forEach(function (l) { add(1, typeof l === 'string' ? l : l.meter ? l.meter + ': ' + l.value : l.text); });
      add(1, m.value);
      [].concat(m.result || []).forEach(function (l) { add(1, typeof l === 'string' ? l : l.text); });
      (m.steps || []).forEach(function (st) { add(1, st.text); add(1, st.ask); add(1, st.yes); add(1, st.no); });
      add(1, m.blockedNote);
      (m.listening || []).forEach(function (l) { add(1, l); });
      add(1, m.reaction);
      add(1, m.joke);
    });
    add(2, c.wheelIntro); add(2, c.ui.wheelSpin); add(2, c.ui.wheelNext);
    c.wheelRight.forEach(function (l) { add(2, l); });
    c.songs.forEach(function (s) {
      add(2, s.badAiHint);
      c.wheelWrong.forEach(function (w) { add(2, w + s.options[s.answer]); });
    });
    add(3, c.piano.intro); c.piano.detectorLines.forEach(function (l) { add(3, l); }); add(3, c.piano.outro); add(3, c.ui.pianoPlay);
    add(4, c.gym.intro); add(4, c.gym.howto); c.gym.count.forEach(function (l) { add(4, l); }); add(4, c.gym.tooFast); add(4, c.gym.done);
    add(5, c.office.intro); add(5, c.ui.officeAsk); add(5, c.office.done);
    c.office.items.forEach(function (it) { add(5, it.thing); add(5, it.wrong); });
    c.office.right.forEach(function (l) { add(5, l); });
    add(6, c.quizIntro); add(6, c.ui.quizLast); add(6, c.ui.talkGo);
    c.quiz.forEach(function (q) { add(6, q.q); add(6, q.remarkWrong); add(6, q.reply); });
    c.wrongRemarks.forEach(function (l) { add(6, l); }); c.rightRemarks.forEach(function (l) { add(6, l); });
    add(7, c.finale.thinking);
    c.finale.tally.forEach(function (r) { add(7, r[0] + ': ' + r[1]); });
    add(7, c.finale.verdict); add(7, c.finale.medalIntro); add(7, c.finale.medalSpoken);
    add(7, c.finale.title); c.finale.lines.forEach(function (l) { add(7, l); });
    // dubbele zinnen maar één keer
    var seen = {};
    return out.filter(function (n) { if (seen[n.text]) return false; seen[n.text] = 1; return true; });
  };
})(typeof window !== 'undefined' ? window : globalThis);
