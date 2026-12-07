/* Wiring: navigation, tooltip, map controls and keyboard. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var S = MV.S, D = MV.data, el = MV.el;
  var stage, nav, tipEl;

  var NAV = [
    ['map', 'Map', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="17" r="1.4"/><circle cx="10" cy="8" r="1.4"/><circle cx="17" cy="13" r="1.4"/><circle cx="19" cy="5" r="1.4"/><path d="M5 17l5-9 7 5 2-8"/></svg>'],
    ['links', 'Links', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="5.5" cy="6" r="2.4"/><circle cx="18.5" cy="8" r="2.4"/><circle cx="9" cy="18.5" r="2.4"/><path d="M7.7 7l8.5.7M6.6 8.2l1.7 8M16.9 10l-6.2 6.9"/></svg>'],
    ['today', 'Today', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8"/></svg>'],
    ['studio', 'Studio', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10z"/></svg>'],
    ['journal', 'Journal', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M9 9h6M9 13h4"/></svg>'],
    ['code', 'Code', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14"/></svg>'],
    ['progress', 'Progress', '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="M12 3l2.3 5.2 5.7.5-4.3 3.8 1.3 5.5L12 15l-5 3 1.3-5.5L4 8.7l5.7-.5z"/></svg>']
  ];

  /* ---------- tooltip ---------- */
  MV.tip = {
    show: function (ci, j, x, y) {
      var C = MV.CONS[ci], T = MV.TOPICS[ci][j];
      tipEl.textContent = '';
      tipEl.style.setProperty('--c', C.color);
      tipEl.appendChild(el('span', { class: 'te', text: C.name }));
      tipEl.appendChild(el('strong', { class: 'tn', text: T.n }));
      tipEl.appendChild(el('span', { class: 'td', text: T.d }));
      tipEl.appendChild(el('span', { class: 'ts', text: D.isDone(ci, j) ? 'Lit. Click to revisit' : 'Click to open the lesson' }));
      tipEl.classList.add('show');
      MV.tip.move(x, y);
    },
    move: function (x, y) {
      var W = stage.clientWidth, w = tipEl.offsetWidth || 230, h = tipEl.offsetHeight || 100;
      var left = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, x));
      var above = y - h - 22 > 70;
      tipEl.style.left = left + 'px';
      tipEl.style.top = (above ? y - h - 18 : y + 22) + 'px';
    },
    hide: function () { tipEl.classList.remove('show'); }
  };

  /* ---------- navigation ---------- */
  MV.go = {
    sync: function () {
      stage.classList.toggle('open', S.sel !== null);
      stage.classList.toggle('focus', typeof S.sel === 'number');
      stage.classList.toggle('inview', S.view !== 'map');
      Array.prototype.forEach.call(document.querySelectorAll('.label'), function (b, i) {
        b.classList.toggle('hot', S.hover === i || S.sel === i);
        b.classList.toggle('on', S.sel === i);
      });
      Array.prototype.forEach.call(nav.children, function (b) {
        var on = b.getAttribute('data-v') === S.view;
        b.classList.toggle('on', on);
        if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
      });
    },
    view: function (name) {
      if (name === S.view && name === 'map') return;
      MV.tip.hide();
      S.hoverStar = null; S.hover = null;
      if (S.sel !== null) { S.sel = null; S.star = null; MV.panel.close(); }
      S.view = name;
      if (name === 'map') MV.views.close(); else MV.views.open(name);
      MV.go.sync();
      MV.sky.focus();
    },
    openCon: function (ci) {
      if (S.view !== 'map') MV.go.view('map');
      MV.tip.hide();
      S.sel = ci; S.star = null;
      MV.panel.showCon(ci);
    },
    openMe: function () {
      if (S.view !== 'map') MV.go.view('map');
      MV.tip.hide();
      S.sel = 'me'; S.star = null;
      MV.panel.showMe();
    },
    openTopic: function (ci, j) {
      if (S.view !== 'map') MV.go.view('map');
      MV.tip.hide();
      S.sel = ci; S.star = { ci: ci, j: j };
      MV.panel.showTopic(ci, j);
    },
    closePanel: function () {
      S.sel = null; S.star = null; S.hoverStar = null;
      MV.panel.close();
      MV.go.sync();
      MV.sky.focus();
    }
  };

  function boot() {
    stage = document.getElementById('stage');
    nav = document.getElementById('nav');
    tipEl = document.getElementById('tip');

    NAV.forEach(function (n) {
      var b = el('button', { type: 'button', 'data-v': n[0] });
      b.innerHTML = n[2] + '<span>' + n[1] + '</span>';
      b.addEventListener('click', function () { MV.go.view(n[0]); });
      nav.appendChild(b);
    });

    document.getElementById('z-in').addEventListener('click', function () { MV.sky.zoomBy(1.35); });
    document.getElementById('z-out').addEventListener('click', function () { MV.sky.zoomBy(1 / 1.35); });
    document.getElementById('z-home').addEventListener('click', function () { MV.go.view('map'); MV.go.closePanel(); });

    MV.panel.init();
    MV.views.init();
    MV.sky.init();
    MV.pause.init();
    var pb = document.getElementById('pbust'); if (pb && MV.warrior) pb.appendChild(MV.warrior.make({ bust: true }));

    var intro = document.getElementById('intro'), holeBtn = document.getElementById('hole');
    var cards = Array.prototype.slice.call(document.querySelectorAll('#icards .icard')), idots = document.getElementById('idots'), ci = 0;
    var bBack = document.getElementById('intro-back'), bNext = document.getElementById('intro-next');
    cards.forEach(function (c, k) {
      idots.appendChild(document.createElement('i'));
      var pl = el('div', { class: 'ipl p' + (k + 1), 'aria-hidden': 'true' }, [el('i', { class: 'ipl-ring' }), el('i', { class: 'ipl-body' }), el('i', { class: 'ipl-moon' })]);
      c.insertBefore(pl, c.firstChild);
    });
    function showCard(n) {
      ci = Math.max(0, Math.min(cards.length - 1, n));
      var shell = intro.querySelector('.intro-card'); if (shell) shell.setAttribute('data-p', ci + 1);
      cards.forEach(function (c, k) { c.classList.toggle('on', k === ci); c.classList.toggle('out', k < ci); });
      Array.prototype.forEach.call(idots.children, function (d, k) { d.classList.toggle('on', k === ci); });
      bBack.disabled = ci === 0;
      bNext.textContent = ci === cards.length - 1 ? 'Begin' : 'Next';
    }
    function introOpen() { showCard(0); intro.hidden = false; document.getElementById('intro-h').focus({ preventScroll: true }); }
    function introClose() { intro.hidden = true; holeBtn.focus({ preventScroll: true }); }
    MV.intro = { open: introOpen, isOpen: function () { return !intro.hidden; }, close: introClose, step: function (d) { showCard(ci + d); } };
    holeBtn.addEventListener('click', introOpen);
    document.getElementById('intro-x').addEventListener('click', introClose);
    bBack.addEventListener('click', function () { showCard(ci - 1); });
    bNext.addEventListener('click', function () { if (ci === cards.length - 1) introClose(); else showCard(ci + 1); });
    document.getElementById('intro-replay').addEventListener('click', function () { intro.hidden = true; MV.gate.replay(); });
    intro.addEventListener('click', function (e) { if (e.target === intro) introClose(); });
    showCard(0);
    var mq = document.getElementById('moonq'), mqBtn = document.getElementById('moon'), mqSl = [document.getElementById('moonq-1'), document.getElementById('moonq-2')], mqDots = document.getElementById('moonq-dots'), mqBack = document.getElementById('moonq-back'), mqNext = document.getElementById('moonq-next'), mqi = 0;
    function mqShow(n) {
      mqi = Math.max(0, Math.min(1, n));
      mqSl.forEach(function (x, k) { x.hidden = k !== mqi; });
      Array.prototype.forEach.call(mqDots.children, function (d, k) { d.classList.toggle('on', k === mqi); });
      mqBack.disabled = mqi === 0;
      mqNext.textContent = mqi === 1 ? 'Done' : 'Next';
    }
    function mqClose() { mq.hidden = true; mqBtn.focus({ preventScroll: true }); }
    MV.moonq = { open: function () { mqShow(0); mq.hidden = false; mqNext.focus({ preventScroll: true }); }, close: mqClose, isOpen: function () { return !mq.hidden; }, step: function (d) { mqShow(mqi + d); } };
    mqBtn.addEventListener('click', MV.moonq.open);
    document.getElementById('moonq-x').addEventListener('click', mqClose);
    mqBack.addEventListener('click', function () { mqShow(mqi - 1); });
    mqNext.addEventListener('click', function () { if (mqi === 1) mqClose(); else mqShow(1); });
    mq.addEventListener('click', function (e) { if (e.target === mq) mqClose(); });
    mqShow(0);
    var hw = document.getElementById('howto'), hwBtn = document.getElementById('helpbtn');
    function hwClose() { hw.hidden = true; hwBtn.focus({ preventScroll: true }); }
    MV.howto = { open: function () { hw.hidden = false; document.getElementById('howto-h').focus({ preventScroll: true }); }, close: hwClose, isOpen: function () { return !hw.hidden; } };
    hwBtn.addEventListener('click', MV.howto.open);
    document.getElementById('howto-x').addEventListener('click', hwClose);
    document.getElementById('howto-done').addEventListener('click', hwClose);
    document.getElementById('howto-links').addEventListener('click', function () { hw.hidden = true; MV.go.view('links'); });
    hw.addEventListener('click', function (e) { if (e.target === hw) hwClose(); });
    MV.go.sync();
    MV.gate.init();

    window.addEventListener('keydown', function (e) {
      var tag = (e.target && e.target.tagName) || '';
      if (MV.gate.isOpen()) { if (e.key === 'Escape') MV.gate.skip(); return; }
      if (MV.moonq.isOpen() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { MV.moonq.step(e.key === 'ArrowRight' ? 1 : -1); return; }
      if (MV.intro.isOpen() && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { MV.intro.step(e.key === 'ArrowRight' ? 1 : -1); return; }
      if (e.key === 'Escape') {
        if (MV.howto.isOpen()) MV.howto.close();
        else if (MV.moonq.isOpen()) MV.moonq.close();
        else if (MV.intro.isOpen()) MV.intro.close();
        else if (MV.pause.isOpen()) MV.pause.close();
        else if (S.view !== 'map') MV.go.view('map');
        else MV.go.closePanel();
      } else if ((e.key === 'p' || e.key === 'P') && tag !== 'TEXTAREA' && tag !== 'INPUT' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        MV.pause.open();
      } else if (tag !== 'TEXTAREA' && tag !== 'INPUT' && S.view === 'map' && typeof S.sel === 'number' && !S.star) {
        if (e.key === 'ArrowRight') MV.go.openCon((S.sel + 1) % 8);
        else if (e.key === 'ArrowLeft') MV.go.openCon((S.sel + 7) % 8);
      }
    });
  }
  boot();
})(window.MV);
