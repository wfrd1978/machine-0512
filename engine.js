/* Pure logica zonder DOM: quiz en rad. */
(function (root) {
  var H = root.HOSEA = root.HOSEA || {};

  function shuffle(arr, rng) {
    rng = rng || Math.random;
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function createQuiz(questions, target, rng) {
    target = target || 5;
    rng = rng || Math.random;
    var pool = shuffle(questions, rng), idx = 0, wrong = [], answered = false, last = null;
    var quiz = { score: 0, target: target };

    quiz.current = function () { return pool[idx]; };

    quiz.answer = function (i) {
      if (quiz.score >= target) return last || { correct: true, done: true, score: quiz.score };
      if (answered) return last;
      answered = true;
      var q = pool[idx], correct = i === q.answer;
      if (correct) quiz.score++; else wrong.push(q);
      last = { correct: correct, done: quiz.score >= target, score: quiz.score };
      return last;
    };

    quiz.next = function () {
      if (quiz.score >= target) return;
      answered = false;
      idx++;
      if (idx >= pool.length) {
        // Pool op: fout beantwoorde vragen opnieuw, anders alles opnieuw.
        pool = shuffle(wrong.length ? wrong : questions, rng);
        wrong = [];
        idx = 0;
      }
    };

    return quiz;
  }

  // opts.must(song): minstens één zo'n nummer binnen opts.rounds keer draaien (bv. Michael Jackson).
  function createWheel(songs, rng, opts) {
    rng = rng || Math.random;
    opts = opts || {};
    var left = songs.map(function (_, i) { return i; }), spun = 0, hadMust = false;
    return {
      spin: function () {
        if (!left.length) return null;
        var pool = left;
        if (opts.must && opts.rounds && !hadMust && spun === opts.rounds - 1) {
          var musts = left.filter(function (i) { return opts.must(songs[i]); });
          if (musts.length) pool = musts;
        }
        var index = pool[Math.floor(rng() * pool.length)];
        left.splice(left.indexOf(index), 1);
        spun++;
        if (opts.must && opts.must(songs[index])) hadMust = true;
        return { index: index, song: songs[index] };
      },
      remaining: function () { return left.length; }
    };
  }

  H.engine = { shuffle: shuffle, createQuiz: createQuiz, createWheel: createWheel };
})(typeof window !== 'undefined' ? window : globalThis);
