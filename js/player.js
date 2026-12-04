/* Guided visualisation player: one line at a time, slow and calm. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var el = MV.el;
  var active = [];

  MV.stopPlayers = function () {
    active.forEach(function (p) { p.stop(); });
    active = [];
  };

  /* lines: array of strings. opts: secs per line, onDone. */
  MV.player = function (lines, opts) {
    opts = opts || {};
    var secs = opts.secs || 9;
    var i = -1, timer = null, playing = false;

    var fig = el('div', { class: 'pfig', 'aria-hidden': 'true' }), svg = MV.warrior.make({ color: opts.color });
    fig.appendChild(svg);
    var nm = el('p', { class: 'wname', text: 'The Ancient Warrior' });
    var bub = el('p', { class: 'pbub', 'aria-hidden': 'true' });
    var line = el('p', { class: 'pline', 'aria-live': 'polite', text: 'Find a comfortable position. Press play when you are ready.' });
    var dots = el('div', { class: 'pdots', 'aria-hidden': 'true' });
    lines.forEach(function () { dots.appendChild(el('i')); });
    var bBack = el('button', { type: 'button', class: 'pbtn', 'aria-label': 'Previous line', text: 'Back' });
    var bPlay = el('button', { type: 'button', class: 'pbtn main', text: 'Begin' });
    var bNext = el('button', { type: 'button', class: 'pbtn', 'aria-label': 'Next line', text: 'Next' });
    var root = el('div', { class: 'player' }, [fig, nm, bub, line, dots, el('div', { class: 'pctl' }, [bBack, bPlay, bNext])]);

    function paint() {
      var kids = dots.children;
      for (var k = 0; k < kids.length; k++) kids[k].className = k < i ? 'seen' : k === i ? 'now' : '';
      root.classList.toggle('playing', playing);
      var say = i < 0 ? 'Welcome, traveller. Take a breath and begin when you are ready.' : i >= lines.length ? 'Well done. Carry this with you.' : '';
      bub.textContent = say; bub.classList.toggle('show', !!say);
      MV.warrior.setProgress(svg, i < 0 ? 0 : i >= lines.length ? 1 : (i + 1) / lines.length);
      bPlay.textContent = playing ? 'Pause' : (i < 0 ? 'Begin' : 'Play');
    }
    function show() {
      line.textContent = lines[i];
      line.classList.remove('fade');
      void line.offsetWidth;
      line.classList.add('fade');
      paint();
    }
    function finish() {
      stop();
      line.textContent = 'Take your time. Open your eyes when you are ready.';
      i = lines.length;
      paint();
      if (opts.onDone) opts.onDone();
    }
    function tick() {
      if (!root.isConnected) { stop(); return; }
      if (i >= lines.length - 1) { finish(); return; }
      i++; show();
    }
    function stop() {
      playing = false;
      clearInterval(timer);
      timer = null;
      paint();
    }
    function play() {
      if (i >= lines.length) i = -1;
      if (i < 0) { i = 0; show(); }
      playing = true;
      clearInterval(timer);
      timer = setInterval(tick, secs * 1000);
      paint();
    }
    bPlay.addEventListener('click', function () { playing ? stop() : play(); });
    bNext.addEventListener('click', function () {
      if (i >= lines.length - 1) { finish(); return; }
      i = Math.max(0, i + 1); show();
      if (playing) { clearInterval(timer); timer = setInterval(tick, secs * 1000); }
    });
    bBack.addEventListener('click', function () {
      if (i <= 0) return;
      i = Math.min(i, lines.length) - 1; show();
      if (playing) { clearInterval(timer); timer = setInterval(tick, secs * 1000); }
    });

    var api = { el: root, stop: stop };
    active.push(api);
    paint();
    return root;
  };
})(window.MV);
