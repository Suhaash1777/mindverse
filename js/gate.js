/* First-visit gate: the warrior speaks, then the screen fades into the map. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var KEY = 'mv.gate.seen';
  var LINES = [
    'Hello, traveller. I have walked a long road to reach this place.',
    'Everything here bends toward one thing: a steadier, stronger mind. Walk it with me.'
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
    gate.classList.add('leaving');
    if (startJourney) later(after, 500);
    later(function () { finish(); }, reduced() ? 300 : 950);
  }

  /* the warrior's stars light up one by one, head first */
  function light() {
    var host = document.getElementById('gate-fig');
    if (!host || !MV.warrior) return;
    host.textContent = '';
    var svg = MV.warrior.make({ lit: 0 }); host.appendChild(svg);
    if (reduced()) { MV.warrior.setProgress(svg, 1); return; }
    var p = 0, t = setInterval(function () { p += 0.05; MV.warrior.setProgress(svg, p); if (p >= 1 || !svg.isConnected) clearInterval(t); }, 110);
    timers.push(t);
  }

  MV.gate = {
    isOpen: function () { return !!gate && !gate.hidden; },
    skip: function () { if (MV.gate.isOpen()) leave(false); },
    replay: function () {
      timers.forEach(clearTimeout); timers = [];
      busy = false; typed = false;
      gate.classList.remove('leaving', 'talked');
      document.getElementById('gate-type').textContent = '';
      gate.hidden = false;
      light(); type();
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
      light(); type();
    }
  };
})(window.MV);
