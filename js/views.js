/* Full-screen views: Today, Studio, Journal, Progress. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var D = MV.data, el = MV.el;
  var root, todayRefresh = null;

  function head(title, subtitle) {
    return el('header', { class: 'vhead' }, [
      el('h2', { text: title }),
      subtitle ? el('p', { text: subtitle }) : null
    ]);
  }
  function textField(id, val, on, ph, rows) {
    var ta = el('textarea', { class: 'field', id: id, rows: rows || 2, placeholder: ph || '' });
    ta.value = val || '';
    ta.addEventListener('input', function () { on(ta.value); });
    return ta;
  }
  var ICON = {
    sunrise: '<svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><path d="M6 22h20M10 22a6 6 0 0 1 12 0M16 8v4M7.5 13.5l2.2 2.2M24.5 13.5l-2.2 2.2M3 18h3M26 18h3"/></svg>',
    sun: '<svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"><circle cx="16" cy="16" r="5"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l2.8 2.8M21.7 21.7l2.8 2.8M24.5 7.5l-2.8 2.8M10.3 21.7l-2.8 2.8"/></svg>',
    moon: '<svg viewBox="0 0 32 32" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"><path d="M24 20.5A10 10 0 0 1 11.5 8a10 10 0 1 0 12.5 12.5z"/><path d="M23 6v4M21 8h4"/></svg>'
  };

  /* ================= TODAY ================= */
  function renderToday(w) {
    var date = MV.today(), d = D.day(date), total = D.dayTotal();
    w.appendChild(head('Today', MV.fmt(date)));

    var ringWrap = el('div', { class: 'ringwrap' });
    var msg = el('p', { class: 'ringmsg' });
    var step = D.currentStep();
    var stepBox = el('div', { class: 'stepbox' });
    if (step <= 30) {
      var P = MV.PROGRAM[step - 1];
      stepBox.appendChild(el('span', { class: 'conn-l', text: 'Your 30-day programme: day ' + step }));
      stepBox.appendChild(el('strong', { text: P.title }));
      stepBox.appendChild(el('span', { class: 'stepbtns' }, [
        P.r ? el('button', { type: 'button', class: 'btn small', text: 'Open lesson', onclick: function () { MV.go.openTopic(P.r[0], P.r[1]); } }) : null,
        el('button', { type: 'button', class: 'btn small', text: 'See programme', onclick: function () { MV.go.view('progress'); } })
      ]));
    } else {
      stepBox.appendChild(el('strong', { text: 'You have completed the 30-day programme.' }));
    }
    w.appendChild(el('blockquote', { class: 'mq' }, [el('p', { text: 'Show me how good it gets.' }), el('cite', { text: 'Maya Raichoora' })]));
    w.appendChild(el('div', { class: 'todaytop' }, [ringWrap, el('div', { class: 'todaymsg' }, [msg, stepBox])]));

    var rows = [], nums = {};
    function upd() {
      var n = D.dayDone(date);
      var C = 2 * Math.PI * 34;
      ringWrap.innerHTML = '<svg viewBox="0 0 84 84" width="96" height="96" role="img" aria-label="' + n + ' of ' + total + ' practices done today"><circle cx="42" cy="42" r="34" fill="none" stroke="rgba(190,175,240,.2)" stroke-width="4"/><circle cx="42" cy="42" r="34" fill="none" stroke="#f1deae" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - n / total)).toFixed(1) + '" transform="rotate(-90 42 42)" style="filter:drop-shadow(0 0 5px rgba(241,222,174,.6))"/><text x="42" y="46" text-anchor="middle" fill="#eeebff" font-size="18" font-family="Cormorant Garamond, Georgia, serif" font-weight="600">' + n + '/' + total + '</text></svg>';
      msg.textContent = n === 0 ? 'Begin anywhere. One small practice counts.' : n < total * 0.5 ? 'A good start. Anything you do today counts.' : n < total ? 'Lovely rhythm. The sky is brighter for it.' : 'A full sky today. Rest well.';
      rows.forEach(function (r) { r.node.classList.toggle('done', D.itemDone(r.it, d, date)); });
    }

    todayRefresh = function () {
      Object.keys(nums).forEach(function (k) { nums[k].textContent = String(d.n[k] || 0); });
      upd();
    };
    var periods = el('div', { class: 'periods' });
    MV.DAILY.forEach(function (p) {
      var ic = el('span', { class: 'picon' }); ic.innerHTML = ICON[p.icon];
      var col = el('section', { class: 'period' }, [
        el('header', { class: 'phead' }, [ic, el('div', null, [el('h3', { text: p.t }), el('p', { text: p.sub })])])
      ]);
      p.items.forEach(function (it) {
        var node = el('div', { class: 'item' });
        var title = el('div', { class: 'ititle' }, [el('strong', { text: it.t }), el('span', { class: 'ih', text: it.h })]);
        var mark = el('span', { class: 'imark', 'aria-hidden': 'true' });
        function save() { D.saveDaily(); upd(); }

        if (it.k === 'tick') {
          var b = el('button', { type: 'button', class: 'chk', 'aria-pressed': d.c[it.id] ? 'true' : 'false', 'aria-label': 'Done: ' + it.t });
          b.addEventListener('click', function () { d.c[it.id] = d.c[it.id] ? 0 : 1; b.setAttribute('aria-pressed', d.c[it.id] ? 'true' : 'false'); save(); });
          node.appendChild(el('div', { class: 'irow' }, [b, title]));
        } else if (it.k === 'player') {
          var cb = el('button', { type: 'button', class: 'chk', 'aria-pressed': d.c[it.id] ? 'true' : 'false', 'aria-label': 'Done: ' + it.t });
          cb.addEventListener('click', function () { d.c[it.id] = d.c[it.id] ? 0 : 1; cb.setAttribute('aria-pressed', d.c[it.id] ? 'true' : 'false'); save(); });
          var holder = el('div', { class: 'pholder' });
          var mins = 3;
          var chips = el('div', { class: 'durs' }, [el('span', { text: 'Length' })]);
          [3, 4, 5].forEach(function (m) {
            var c = el('button', { type: 'button', class: 'chip' + (m === 3 ? ' on' : ''), text: m + ' min' });
            c.addEventListener('click', function () { mins = m; Array.prototype.forEach.call(chips.querySelectorAll('.chip'), function (x) { x.classList.remove('on'); }); c.classList.add('on'); });
            chips.appendChild(c);
          });
          var go = el('button', { type: 'button', class: 'btn small', text: 'Begin visualisation' });
          go.addEventListener('click', function () {
            holder.textContent = '';
            holder.appendChild(MV.player(MV.MORNING, { secs: mins * 60 / MV.MORNING.length, onDone: function () { d.c[it.id] = 1; cb.setAttribute('aria-pressed', 'true'); save(); MV.toast('Beautiful. Visualisation done.'); } }));
          });
          node.appendChild(el('div', { class: 'irow' }, [cb, title]));
          node.appendChild(el('div', { class: 'iextra' }, [chips, go]));
          node.appendChild(holder);
        } else if (it.k === 'text') {
          node.appendChild(el('div', { class: 'irow' }, [mark, title]));
          var sv = MV.debounce(function () { D.saveDaily(); upd(); }, 350);
          node.appendChild(textField('t-' + it.id, d.t[it.id], function (v) { d.t[it.id] = v; sv(); }, it.ph, 2));
        } else if (it.k === 'count') {
          var num = el('span', { class: 'num', text: String(d.n[it.id] || 0) });
          nums[it.id] = num;
          var plus = el('button', { type: 'button', class: 'tap', 'aria-label': 'Add one: ' + it.t, text: '+1' });
          var minus = el('button', { type: 'button', class: 'tapm', 'aria-label': 'Remove one: ' + it.t, text: '\u2212' });
          function set(v) { d.n[it.id] = Math.max(0, v); num.textContent = String(d.n[it.id]); save(); }
          plus.addEventListener('click', function () { set((d.n[it.id] || 0) + 1); });
          minus.addEventListener('click', function () { set((d.n[it.id] || 0) - 1); });
          node.appendChild(el('div', { class: 'irow' }, [mark, title, el('span', { class: 'counter' }, [minus, num, plus])]));
          if (it.id === 'd4') node.appendChild(el('div', { class: 'iextra' }, [el('button', { type: 'button', class: 'btn small solid', text: 'Take a pause now', onclick: function () { MV.pause.open(); } })]));
        } else if (it.k === 'journal') {
          node.appendChild(el('div', { class: 'irow' }, [mark, title]));
          node.appendChild(el('div', { class: 'iextra' }, [el('button', { type: 'button', class: 'btn small', text: 'Open journal', onclick: function () { MV.go.view('journal'); } })]));
        }
        rows.push({ it: it, node: node });
        col.appendChild(node);
      });
      periods.appendChild(col);
    });
    w.appendChild(periods);
    w.appendChild(el('p', { class: 'fine', text: 'Your counts and journal entries save automatically and stay in this browser. A day counts as practised when you do any one thing here.' }));
    upd();
  }

  /* ================= STUDIO ================= */
  function renderStudio(w) {
    w.appendChild(head('Visualisation Studio', 'Pick a scene and rehearse it slowly. A guided script, a few questions, and room to write.'));
    var grid = el('div', { class: 'sgrid' });
    w.appendChild(grid);
    var sess = el('div', { class: 'session' });
    sess.hidden = true;
    w.appendChild(sess);

    var cc = el('button', { type: 'button', class: 'scard' }, [
      el('span', { class: 'sfig sfig-pnd', 'aria-hidden': 'true' }, [MV.panda.make()]),
      el('span', { class: 'st', text: 'Mental crash out' }),
      el('span', { class: 'sc', text: 'With the Friendly Giant Panda Warrior' })
    ]);
    cc.style.setProperty('--c', '#8b6ff0');
    cc.addEventListener('click', function () {
      MV.stopPlayers();
      grid.hidden = true; sess.hidden = false; sess.textContent = '';
      sess.style.setProperty('--c', '#8b6ff0');
      sess.appendChild(el('button', { type: 'button', class: 'btn small back', text: 'All scenes', onclick: function () { sess.hidden = true; grid.hidden = false; MV.views.open('studio'); } }));
      sess.appendChild(el('h3', { class: 'sh', text: 'Mental crash out' }));
      sess.appendChild(el('p', { class: 'sintro', text: 'A space for the hard moments. The content is still to come, this is the first look.' }));
      sess.appendChild(crashScene());
      root.scrollTop = 0;
    });
    grid.appendChild(cc);

    MV.STUDIO.forEach(function (sc, idx) {
      var s = D.studio(sc.id);
      var b = el('button', { type: 'button', class: 'scard' }, [
        el('span', { class: 'sfig', 'aria-hidden': 'true' }, [MV.warrior.make({ color: sc.c })]),
        el('span', { class: 'st', text: sc.t }),
        el('span', { class: 'sc', text: s.log.length ? 'Practised ' + s.log.length + (s.log.length === 1 ? ' time' : ' times') : 'Not yet practised' })
      ]);
      b.style.setProperty('--c', sc.c);
      b.addEventListener('click', function () { open(sc); });
      grid.appendChild(b);
    });

    function open(sc) {
      MV.stopPlayers();
      var s = D.studio(sc.id);
      grid.hidden = true; sess.hidden = false; sess.textContent = '';
      sess.style.setProperty('--c', sc.c);
      var save = MV.debounce(function () { D.saveStudio(); }, 350);
      sess.appendChild(el('button', { type: 'button', class: 'btn small back', text: 'All scenes', onclick: function () { MV.stopPlayers(); sess.hidden = true; grid.hidden = false; MV.views.open('studio'); } }));
      sess.appendChild(el('h3', { class: 'sh', text: sc.t }));
      sess.appendChild(el('p', { class: 'sintro', text: sc.intro }));
      var lines = ['Settle into a comfortable position. Let your breathing slow.'].concat(sc.s, ['Take one slow breath, and carry this feeling into your day.']);
      var marked = false;
      sess.appendChild(MV.player(lines, { secs: 11, color: sc.c, onDone: function () { if (!marked) { marked = true; D.studioMark(sc.id); MV.toast('Scene practised. Lovely.'); } } }));
      sess.appendChild(el('h4', { class: 'sq', text: 'Questions' }));
      sc.q.forEach(function (q, i) {
        var id = 'sq-' + sc.id + '-' + i;
        sess.appendChild(el('label', { class: 'qlabel', for: id, text: q }));
        sess.appendChild(textField(id, s.q[i], function (v) { s.q[i] = v; s.ts = Date.now(); save(); }, 'Your answer...', 3));
      });
      sess.appendChild(el('h4', { class: 'sq', text: 'Record a reflection' }));
      sess.appendChild(textField('sr-' + sc.id, s.r, function (v) { s.r = v; s.ts = Date.now(); save(); }, 'How did that feel? What stood out?', 4));
      sess.appendChild(el('div', { class: 'srow2' }, [
        el('button', { type: 'button', class: 'btn solid', text: 'Mark as practised', onclick: function () { D.studioMark(sc.id); marked = true; MV.toast('Scene practised. Lovely.'); } }),
        el('span', { class: 'fine', text: 'Saved as you type.' })
      ]));
      root.scrollTop = 0;
    }
  }

  /* ================= JOURNAL ================= */
  function renderJournal(w) {
    w.appendChild(head('Journal', 'A quiet place to think. Everything here stays private to this browser.'));
    var tabs = el('div', { class: 'jtabs', role: 'tablist' });
    var body = el('div', { class: 'jbody' });
    var tw = el('button', { type: 'button', class: 'jt on', role: 'tab', text: 'Write' });
    var tr = el('button', { type: 'button', class: 'jt', role: 'tab', text: 'Review' });
    tabs.appendChild(tw); tabs.appendChild(tr);
    w.appendChild(tabs); w.appendChild(body);
    tw.addEventListener('click', function () { tw.classList.add('on'); tr.classList.remove('on'); write(); });
    tr.addEventListener('click', function () { tr.classList.add('on'); tw.classList.remove('on'); review('all'); });

    var di = Math.floor(MV.parse(MV.today()).getTime() / 86400000);
    var pi = ((di % MV.PROMPTS.length) + MV.PROMPTS.length) % MV.PROMPTS.length;

    function write() {
      body.textContent = '';
      var chips = el('div', { class: 'pchips' });
      var title = el('p', { class: 'jprompt' });
      var ta = el('textarea', { class: 'field journal', id: 'j-text', rows: 9, placeholder: 'Start writing...' });
      function setP(i) {
        pi = i;
        title.textContent = MV.PROMPTS[i];
        Array.prototype.forEach.call(chips.children, function (c, k) { c.classList.toggle('on', k === i); });
      }
      MV.PROMPTS.forEach(function (p, i) {
        var c = el('button', { type: 'button', class: 'chip', text: p });
        c.addEventListener('click', function () { setP(i); ta.focus(); });
        chips.appendChild(c);
      });
      var save = el('button', { type: 'button', class: 'btn solid', text: 'Save entry' });
      save.addEventListener('click', function () {
        var v = ta.value.trim();
        if (!v) { MV.toast('Write a few words first.'); return; }
        D.addEntry(MV.PROMPTS[pi], v);
        ta.value = '';
        MV.toast('Saved to your journal.');
        todays();
      });
      var shuffle = el('button', { type: 'button', class: 'btn small', text: 'Another prompt', onclick: function () { setP((pi + 1) % MV.PROMPTS.length); } });
      body.appendChild(el('p', { class: 'conn-l', text: 'Prompt for today' }));
      body.appendChild(title);
      body.appendChild(el('div', { class: 'jtools' }, [shuffle]));
      body.appendChild(ta);
      body.appendChild(el('div', { class: 'srow2' }, [save, el('span', { class: 'fine', text: 'Or choose any prompt below.' })]));
      body.appendChild(chips);
      var list = el('div', { class: 'jtoday' });
      body.appendChild(list);
      setP(pi);
      function todays() {
        list.textContent = '';
        var t = D.entries().filter(function (e) { return e.date === MV.today(); }).sort(function (a, b) { return b.ts - a.ts; });
        if (!t.length) return;
        list.appendChild(el('h4', { class: 'sq', text: 'Written today' }));
        t.forEach(function (e) { list.appendChild(entry({ src: 'journal', id: e.id, ts: e.ts, title: e.p, text: e.x }, todays)); });
      }
      todays();
    }

    function entry(r, after) {
      var node = el('article', { class: 'entry ' + r.src }, [
        el('div', { class: 'emeta' }, [
          el('span', { class: 'etag', text: r.src === 'journal' ? 'Journal' : r.src === 'lesson' ? 'Lesson' : 'Studio' }),
          el('span', { text: new Date(r.ts || Date.now()).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) })
        ]),
        el('h4', { text: r.title }),
        el('p', { text: r.text })
      ]);
      if (r.src === 'journal') {
        node.appendChild(el('button', { type: 'button', class: 'del', text: 'Delete', onclick: function () { D.removeEntry(r.id); after(); } }));
      }
      return node;
    }

    function review(filter) {
      body.textContent = '';
      var all = D.reflections();
      var fl = el('div', { class: 'pchips' });
      [['all', 'All'], ['journal', 'Journal'], ['lesson', 'Lessons'], ['studio', 'Studio']].forEach(function (f) {
        var c = el('button', { type: 'button', class: 'chip' + (f[0] === filter ? ' on' : ''), text: f[1] });
        c.addEventListener('click', function () { review(f[0]); });
        fl.appendChild(c);
      });
      body.appendChild(fl);
      var items = all.filter(function (r) { return filter === 'all' || r.src === filter; });
      if (!items.length) {
        body.appendChild(el('p', { class: 'empty', text: 'Nothing here yet. Your journal entries, lesson reflections and studio reflections will gather in this place.' }));
        return;
      }
      var last = '';
      items.forEach(function (r) {
        if (r.date !== last) { body.appendChild(el('h4', { class: 'dayhead', text: MV.fmt(r.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) })); last = r.date; }
        body.appendChild(entry(r, function () { review(filter); }));
      });
    }
    write();
  }

  /* ================= PROGRESS ================= */
  function renderProgress(w) {
    w.appendChild(head('Progress', 'Consistency matters more than perfection. Every practice lights the sky a little more.'));
    var R = D.rhythm();
    var stats = el('div', { class: 'stats' });
    [[D.total() + ' / 48', 'stars lit'], [String(D.pauseCount()), 'pauses taken'], [String(R.total), 'days practised'], [String(R.current), 'day rhythm'], [String(R.best), 'best rhythm']].forEach(function (s) {
      stats.appendChild(el('div', { class: 'stat' }, [el('strong', { text: s[0] }), el('span', { text: s[1] })]));
    });
    w.appendChild(stats);
    w.appendChild(el('p', { class: 'fine', text: 'Your rhythm keeps going if you miss a single day. Rest days are part of it. Start again whenever you like.' }));

    /* last 14 days */
    var set = D.practised(), today = MV.today();
    var strip = el('div', { class: 'strip' });
    for (var i = 13; i >= 0; i--) {
      var k = MV.addDays(today, -i), n = D.dayDone(k);
      var lvl = n >= 10 ? 3 : n >= 5 ? 2 : set[k] ? 1 : 0;
      var cell = el('div', { class: 'day l' + lvl + (k === today ? ' today' : ''), title: MV.fmt(k) + (set[k] ? ': practised' : '') }, [
        el('i'), el('span', { text: MV.parse(k).toLocaleDateString('en-GB', { weekday: 'narrow' }) })
      ]);
      strip.appendChild(cell);
    }
    w.appendChild(el('h3', { class: 'psub', text: 'The last 14 days' }));
    w.appendChild(strip);

    /* pauses */
    var pz = D.pauses();
    w.appendChild(el('h3', { class: 'psub', text: 'Your pauses' }));
    if (!pz.length) {
      w.appendChild(el('p', { class: 'empty', text: 'The pause is the most important skill here. Tap the Pause button any time you feel yourself about to react.' }));
    } else {
      var pl = el('ul', { class: 'plist' });
      pz.slice(0, 5).forEach(function (p) {
        var bits = [];
        if (p.f) bits.push('Felt ' + p.f.toLowerCase());
        if (p.r) bits.push('chose to ' + p.r.charAt(0).toLowerCase() + p.r.slice(1));
        pl.appendChild(el('li', null, [el('span', { class: 'pdate', text: MV.fmt(p.date, { day: 'numeric', month: 'short' }) }), el('span', { text: bits.length ? bits.join(', ') + '.' : 'A pause, taken.' })]));
      });
      w.appendChild(pl);
    }

    /* constellations */
    w.appendChild(el('h3', { class: 'psub', text: 'Your stars' }));
    var cl = el('div', { class: 'crows' });
    MV.CONS.forEach(function (C, ci) {
      var gl = el('span', { class: 'glyphs' });
      for (var j = 0; j < 6; j++) {
        var g = el('i', { class: 'g' + (D.isDone(ci, j) ? ' lit' : ''), title: MV.TOPICS[ci][j].n });
        gl.appendChild(g);
      }
      var b = el('button', { type: 'button', class: 'crow' }, [el('span', { class: 'cn', text: C.name }), gl, el('span', { class: 'cc', text: D.lit(ci) + '/6' })]);
      b.style.setProperty('--c', C.color);
      b.addEventListener('click', function () { MV.go.view('map'); MV.go.openCon(ci); });
      cl.appendChild(b);
    });
    w.appendChild(cl);

    /* programme */
    w.appendChild(el('h3', { class: 'psub', text: '30-day mental fitness programme' }));
    w.appendChild(el('p', { class: 'fine', text: MV.data.progCount() + ' of 30 days complete. Take them in your own time. Missing a day never loses your place.' }));
    var cur = D.currentStep(), pick = cur <= 30 ? cur : 30;
    var detail = el('div', { class: 'pdetail' });
    var grid = el('div', { class: 'pgrid' });
    function paintDetail() {
      detail.textContent = '';
      var P = MV.PROGRAM[pick - 1];
      var week = MV.WEEKS.filter(function (x) { return pick >= x.from && pick <= x.to; })[0];
      detail.appendChild(el('span', { class: 'conn-l', text: 'Day ' + pick + ' \u00B7 ' + week.t }));
      detail.appendChild(el('h4', { text: P.title }));
      detail.appendChild(el('p', { text: P.task }));
      detail.appendChild(el('div', { class: 'stepbtns' }, [
        P.r ? el('button', { type: 'button', class: 'btn small', text: 'Open lesson', onclick: function () { MV.go.openTopic(P.r[0], P.r[1]); } }) : el('button', { type: 'button', class: 'btn small', text: 'Open journal', onclick: function () { MV.go.view('journal'); } }),
        el('button', { type: 'button', class: 'btn small solid', text: D.progDone(pick) ? 'Completed. Tap to undo' : 'Mark day complete', onclick: function () { D.toggleProg(pick); if (D.progDone(pick)) MV.toast('Day ' + pick + ' complete. Well done.'); MV.views.open('progress'); } })
      ]));
    }
    MV.WEEKS.forEach(function (wk) {
      grid.appendChild(el('p', { class: 'wk', text: 'Week ' + (MV.WEEKS.indexOf(wk) + 1) + ': ' + wk.t }));
      var row = el('div', { class: 'prow' });
      for (var d = wk.from; d <= wk.to; d++) {
        (function (day) {
          var b = el('button', { type: 'button', class: 'pd' + (D.progDone(day) ? ' done' : '') + (day === cur ? ' now' : '') + (day === pick ? ' sel' : ''), text: String(day), 'aria-label': 'Day ' + day + (D.progDone(day) ? ', complete' : '') });
          b.addEventListener('click', function () {
            pick = day;
            Array.prototype.forEach.call(grid.querySelectorAll('.pd'), function (x) { x.classList.toggle('sel', x === b); });
            paintDetail();
          });
          row.appendChild(b);
        })(d);
      }
      grid.appendChild(row);
    });
    w.appendChild(grid);
    w.appendChild(detail);
    paintDetail();

    /* reflections */
    var refl = D.reflections();
    w.appendChild(el('h3', { class: 'psub', text: 'Personal reflections' }));
    if (!refl.length) {
      w.appendChild(el('p', { class: 'empty', text: 'Your reflections will appear here as you write them.' }));
    } else {
      w.appendChild(el('p', { class: 'fine', text: refl.length + (refl.length === 1 ? ' reflection' : ' reflections') + ' so far. Here are the latest.' }));
      refl.slice(0, 3).forEach(function (r) {
        w.appendChild(el('article', { class: 'entry ' + r.src }, [
          el('div', { class: 'emeta' }, [el('span', { class: 'etag', text: r.src === 'journal' ? 'Journal' : r.src === 'lesson' ? 'Lesson' : 'Studio' }), el('span', { text: MV.fmt(r.date) })]),
          el('h4', { text: r.title }),
          el('p', { text: r.text.length > 220 ? r.text.slice(0, 220) + '...' : r.text })
        ]));
      });
      w.appendChild(el('button', { type: 'button', class: 'btn small', text: 'Read all in your journal', onclick: function () { MV.go.view('journal'); } }));
    }
  }

  MV.on('paused', function () {
    if (MV.S.view === 'today' && todayRefresh) todayRefresh();
    else if (MV.S.view === 'progress') MV.views.open('progress');
  });

  /* ================= MENTAL CRASH OUT (lives in the Studio, early design, content to come) ================= */
  function crashScene() {
    return el('div', { class: 'crash' }, [
      el('div', { class: 'crash-art' }, [MV.panda.make()]),
      el('div', { class: 'crash-txt' }, [
        el('p', { class: 'wname', text: 'The Friendly Giant Panda Warrior' }),
        el('p', { class: 'crash-say', text: 'Rough day? Come and sit with me. We will figure out the rest later.' }),
        el('p', { class: 'fine', text: 'Early design. Tell me what this page needs to do.' })
      ])
    ]);
  }

  var R = { today: renderToday, studio: renderStudio, journal: renderJournal, progress: renderProgress, code: function (w) { MV.learn.render(w); } };

  MV.views = {
    init: function () { root = document.getElementById('view'); },
    open: function (name) {
      MV.stopPlayers();
      root.className = 'view open v-' + name;
      root.textContent = '';
      var wrap = el('div', { class: 'vwrap' });
      root.appendChild(wrap);
      R[name](wrap);
      root.scrollTop = 0;
    },
    close: function () {
      MV.stopPlayers();
      root.className = 'view';
      root.textContent = '';
    }
  };
})(window.MV);
