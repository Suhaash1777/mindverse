/* First-visit gate: a message from the black hole, then a slow shatter into the map. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var KEY = 'mv.gate.seen';
  var LINES = [
    'Hello, traveller. I am the quiet at the centre of this place.',
    'Everything here bends toward one thing: a steadier, stronger mind. Come and see.'
  ];
  var gate, typed = false, busy = false, timers = [];

  function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
  function reduced() { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; }

  function type() {
    var out = document.getElementById('gate-type'), text = LINES.join(' '), i = 0;
    function done() { typed = true; out.textContent = text; gate.classList.add('talked'); var h = document.getElementById('gate-h'); if (h && !busy) h.focus({ preventScroll: true }); }
    if (reduced()) { done(); return; }
    function tick() {
      if (typed) return;
      i++; out.textContent = text.slice(0, i);
      if (i >= text.length) { later(done, 250); return; }
      var ch = text.charAt(i - 1);
      later(tick, ch === '.' || ch === ',' ? 200 : 20);
    }
    later(tick, 900);
  }

  /* jittered triangle mesh, each triangle a full-size layer clipped by polygon */
  function build(host) {
    var cols = 8, rows = 6, pts = [], r, c;
    for (r = 0; r <= rows; r++) { pts[r] = []; for (c = 0; c <= cols; c++) {
      var x = c / cols * 100, y = r / rows * 100;
      if (c > 0 && c < cols) x += (Math.random() - 0.5) * 9;
      if (r > 0 && r < rows) y += (Math.random() - 0.5) * 11;
      pts[r][c] = [x, y];
    } }
    var W = host.clientWidth, H = host.clientHeight;
    function tri(a, b, d) {
      /* each shard is only as big as its own triangle (a full-screen layer per shard crashes phones) */
      var minX = Math.min(a[0], b[0], d[0]), maxX = Math.max(a[0], b[0], d[0]);
      var minY = Math.min(a[1], b[1], d[1]), maxY = Math.max(a[1], b[1], d[1]);
      var bw = Math.max(0.01, maxX - minX), bh = Math.max(0.01, maxY - minY);
      var s = document.createElement('div'); s.className = 'shard';
      s.style.inset = 'auto';
      s.style.left = minX.toFixed(2) + '%'; s.style.top = minY.toFixed(2) + '%';
      s.style.width = bw.toFixed(2) + '%'; s.style.height = bh.toFixed(2) + '%';
      s.style.backgroundSize = W + 'px ' + H + 'px';
      s.style.backgroundPosition = (-minX / 100 * W).toFixed(1) + 'px ' + (-minY / 100 * H).toFixed(1) + 'px';
      s.style.clipPath = s.style.webkitClipPath = 'polygon(' + [a, b, d].map(function (p) { return ((p[0] - minX) / bw * 100).toFixed(2) + '% ' + ((p[1] - minY) / bh * 100).toFixed(2) + '%'; }).join(',') + ')';
      var cx = (a[0] + b[0] + d[0]) / 3, cy = (a[1] + b[1] + d[1]) / 3;
      var dx = cx - 50, dy = cy - 38, dist = Math.sqrt(dx * dx + dy * dy) || 1;
      var k = 1.1 + Math.random() * 0.7;
      s.style.setProperty('--x', (dx / dist * W * 0.55 * k + (Math.random() - 0.5) * 120).toFixed(0) + 'px');
      s.style.setProperty('--y', (dy / dist * H * 0.55 * k + 160 + Math.random() * 220).toFixed(0) + 'px');
      s.style.setProperty('--r', ((Math.random() - 0.5) * 70).toFixed(0) + 'deg');
      s.style.setProperty('--w', (dist / 70 * 0.9 + Math.random() * 0.5).toFixed(2) + 's');
      s.style.setProperty('--d', (2.4 + Math.random() * 1.2).toFixed(2) + 's');
      s.style.setProperty('--a', Math.floor(Math.random() * 360) + 'deg');
      s.style.setProperty('--g', (0.03 + Math.random() * 0.09).toFixed(3));
      host.appendChild(s);
    }
    for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
      var p00 = pts[r][c], p10 = pts[r][c + 1], p01 = pts[r + 1][c], p11 = pts[r + 1][c + 1];
      if ((r + c) % 2) { tri(p00, p10, p11); tri(p00, p11, p01); } else { tri(p00, p10, p01); tri(p10, p11, p01); }
    }
  }

  function finish(then) {
    gate.hidden = true;
    gate.scrollLeft = gate.scrollTop = 0;
    var st = document.getElementById('stage'); if (st) st.scrollLeft = st.scrollTop = 0;
    MV.store.set(KEY, 1);
    if (typeof then === 'function') then();
  }

  function leave(startJourney) {
    if (busy) return; busy = true; typed = true;
    timers.forEach(clearTimeout);
    document.getElementById('gate-type').textContent = LINES.join(' ');
    var after = function () { if (!startJourney) return; var P = MV.PROGRAM[0]; if (P && P.r) MV.go.openTopic(P.r[0], P.r[1]); else MV.go.view('progress'); };
    if (reduced()) { gate.style.transition = 'opacity .4s'; gate.style.opacity = 0; later(function () { gate.style.opacity = ''; gate.style.transition = ''; finish(after); }, 450); return; }
    var host = document.getElementById('gate-shards');
    build(host);
    gate.classList.add('shatter');
    void host.offsetWidth;
    Array.prototype.forEach.call(host.children, function (s) { s.classList.add('fly'); });
    /* shards are slow; the map is already visible beneath as they clear */
    later(function () { finish(after); }, 4300);
    if (startJourney) later(after, 2300);
  }

  MV.gate = {
    isOpen: function () { return !!gate && !gate.hidden; },
    skip: function () { if (MV.gate.isOpen()) leave(false); },
    replay: function () {
      timers.forEach(clearTimeout); timers = [];
      busy = false; typed = false;
      gate.classList.remove('shatter', 'talked');
      gate.style.opacity = ''; gate.style.transition = '';
      document.getElementById('gate-shards').textContent = '';
      document.getElementById('gate-type').textContent = '';
      gate.hidden = false;
      type();
    },
    init: function () {
      gate = document.getElementById('gate');
      if (!gate) return;
      var force = /[?&]intro\b/.test(location.search);
      document.getElementById('gate-start').addEventListener('click', function () { leave(true); });
      document.getElementById('gate-explore').addEventListener('click', function () { leave(false); });
      gate.addEventListener('click', function (e) { if (!typed && !busy && !e.target.closest('button')) { typed = true; timers.forEach(clearTimeout); document.getElementById('gate-type').textContent = LINES.join(' '); gate.classList.add('talked'); } });
      if (!force && MV.store.get(KEY, 0)) { gate.hidden = true; return; }
      gate.hidden = false;
      type();
    }
  };
})(window.MV);
