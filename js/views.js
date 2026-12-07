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
    w.appendChild(el('blockquote', { class: 'mq' }, [el('p', { text: 'Show me how good it gets.' }), el('cite', { text: 'Maya Raichoora' })]));
    var rst = el('button', { type: 'button', class: 'btn small rst', text: 'Reset today' });
    var rstT = null;
    rst.addEventListener('click', function () {
      if (!rst.classList.contains('armed')) {
        rst.classList.add('armed'); rst.textContent = 'Press again to clear today';
        rstT = setTimeout(function () { rst.classList.remove('armed'); rst.textContent = 'Reset today'; }, 4000);
        return;
      }
      clearTimeout(rstT); rst.classList.remove('armed'); rst.textContent = 'Reset today';
      MV.stopPlayers();
      d.c = {}; d.n = {};
      D.saveDaily();
      Array.prototype.forEach.call(w.querySelectorAll('.chk'), function (b) { b.setAttribute('aria-pressed', 'false'); });
      Array.prototype.forEach.call(w.querySelectorAll('.pholder'), function (h) { h.textContent = ''; });
      if (todayRefresh) todayRefresh();
      MV.toast('Today is reset. Fresh start.');
    });
    w.appendChild(el('div', { class: 'todaytop' }, [ringWrap, el('div', { class: 'todaymsg' }, [msg, rst])]));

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
      el('span', { class: 'st', text: 'Mental crash out???' }),
      el('span', { class: 'sc', text: 'With the Friendly Giant Panda Warrior' })
    ]);
    cc.style.setProperty('--c', '#8b6ff0');
    cc.addEventListener('click', function () {
      MV.stopPlayers();
      grid.hidden = true; sess.hidden = false; sess.textContent = '';
      sess.style.setProperty('--c', '#8b6ff0');
      sess.appendChild(el('button', { type: 'button', class: 'btn small back', text: 'All scenes', onclick: function () { sess.hidden = true; grid.hidden = false; MV.views.open('studio'); } }));
      sess.appendChild(el('h3', { class: 'sh', text: 'Mental crash out???' }));
      sess.appendChild(el('p', { class: 'sintro', text: 'A space for the hard moments.' }));
      sess.appendChild(crashScene());
      root.scrollTop = 0;
    });

    MV.STUDIO.forEach(function (sc, idx) {
      var s = D.studio(sc.id);
      var b = el('button', { type: 'button', class: 'scard' }, [
        el('span', { class: 'sfig' + (sc.fig === 'knight' ? ' sfig-knt' : ''), 'aria-hidden': 'true' }, [MV.warrior.make({ color: sc.fig === 'knight' ? '#15151f' : sc.c })]),
        el('span', { class: 'st', text: sc.t }),
        el('span', { class: 'sc', text: s.log.length ? 'Practised ' + s.log.length + (s.log.length === 1 ? ' time' : ' times') : 'Not yet practised' })
      ]);
      b.style.setProperty('--c', sc.c);
      b.addEventListener('click', function () { open(sc); });
      grid.appendChild(b);
    });
    grid.appendChild(cc);

    function open(sc) {
      MV.stopPlayers();
      var s = D.studio(sc.id);
      grid.hidden = true; sess.hidden = false; sess.textContent = '';
      sess.style.setProperty('--c', sc.c);
      var save = MV.debounce(function () { D.saveStudio(); }, 350);
      sess.appendChild(el('button', { type: 'button', class: 'btn small back', text: 'All scenes', onclick: function () { MV.stopPlayers(); sess.hidden = true; grid.hidden = false; MV.views.open('studio'); } }));
      sess.appendChild(el('h3', { class: 'sh', text: sc.t }));
      sess.appendChild(el('p', { class: 'sintro', text: sc.intro }));
      if (sc.talk) {
        var tk = el('div', { class: 'talk' }, [el('div', { class: 'talk-art' }, [MV.warrior.make({ color: '#15151f' })])]);
        sc.talk.forEach(function (t) { tk.appendChild(el('h4', { class: 'talk-h', text: t.h })); tk.appendChild(el('p', { class: 'talk-p', text: t.p })); });
        sess.appendChild(tk);
      }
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
        el('button', { type: 'button', class: 'btn solid', text: 'Mark as practised', onclick: function (ev) {
          var btn = ev.currentTarget; if (btn.disabled) return;
          D.studioMark(sc.id); marked = true;
          var parts = [];
          sc.q.forEach(function (q, i) { if (s.q[i] && s.q[i].trim()) parts.push(q + '\n' + s.q[i].trim()); });
          if (s.r && s.r.trim()) parts.push('Reflection\n' + s.r.trim());
          if (parts.length) D.addEntry(sc.t, parts.join('\n\n'));
          s.q = ['', '', '']; s.r = ''; s.ts = 0; D.saveStudio();
          MV.toast(parts.length ? 'Scene practised. Your answers are saved in your journal.' : 'Scene practised. Lovely.');
          btn.disabled = true; btn.textContent = 'Practised \u2713';
          setTimeout(function () { MV.stopPlayers(); sess.hidden = true; grid.hidden = false; MV.views.open('studio'); }, 1100);
        } }),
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
    var tb = el('button', { type: 'button', class: 'jt', role: 'tab', text: 'Backup' });
    tabs.appendChild(tw); tabs.appendChild(tr); tabs.appendChild(tb);
    w.appendChild(tabs); w.appendChild(body);
    function setTab(b) { [tw, tr, tb].forEach(function (x) { x.classList.toggle('on', x === b); }); }
    tw.addEventListener('click', function () { setTab(tw); write(); });
    tr.addEventListener('click', function () { setTab(tr); review('all'); });
    tb.addEventListener('click', function () { setTab(tb); backup(); });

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

    /* Backup: copy every reflection as plain text, grouped by date, each tagged with the section it came from. */
    function backupText() {
      var all = D.reflections(), out = ['THE MINDVERSE BACKUP', 'Saved ' + MV.fmt(MV.today(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), ''];
      var last = '';
      all.forEach(function (r) {
        if (r.date !== last) { last = r.date; out.push(MV.fmt(r.date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }), ''); }
        out.push('[' + (r.src === 'journal' ? 'Journal' : r.src === 'lesson' ? 'Lesson' : 'Studio') + '] ' + r.title, r.text, '');
      });
      if (!all.length) out.push('Nothing written yet.');
      return out.join('\n');
    }
    function backup() {
      body.textContent = '';
      body.appendChild(el('p', { class: 'sintro', text: 'Your journal entries, lesson reflections and studio reflections are saved only in this browser. If you clear your browser data or switch device, they can be lost. Copy a backup now and then and keep it somewhere safe, like a note or an email to yourself.' }));
      var msg = el('p', { class: 'fine', role: 'status', 'aria-live': 'polite' });
      var box = el('textarea', { class: 'field journal', rows: 10, readonly: 'readonly', 'aria-label': 'Your backup text' });
      box.hidden = true;
      var cp = el('button', { type: 'button', class: 'btn solid', text: 'Copy backup' });
      cp.addEventListener('click', function () {
        var t = backupText();
        function fallback() { box.value = t; box.hidden = false; box.focus(); box.select(); msg.textContent = 'Copy the text above and keep it somewhere safe.'; }
        try { navigator.clipboard.writeText(t).then(function () { msg.textContent = 'Copied. Paste it into a note or an email to yourself.'; }, fallback); } catch (e) { fallback(); }
      });
      body.appendChild(el('div', { class: 'srow2' }, [cp]));
      body.appendChild(msg);
      body.appendChild(box);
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
    var ra = el('button', { type: 'button', class: 'btn small rst', text: 'Reset all stars' }), raT = null;
    ra.disabled = D.total() === 0 && !Object.keys(D.allAns ? D.allAns() : {}).length;
    ra.addEventListener('click', function () {
      if (!ra.classList.contains('armed')) {
        ra.classList.add('armed'); ra.textContent = 'Press again to unlight all stars';
        raT = setTimeout(function () { ra.classList.remove('armed'); ra.textContent = 'Reset all stars'; }, 4000);
        return;
      }
      clearTimeout(raT);
      var kept = D.unlightAll();
      if (MV.sky && MV.sky.refresh) MV.sky.refresh();
      MV.toast(kept ? 'All stars unlit. Everything was cleared and only your reflections are saved in your journal.' : 'All stars unlit. Everything saved for them was cleared.');
      MV.go.view('progress');
    });
    w.appendChild(ra);

    /* what you did each day: pick 7 days or a month, then a day */
    w.appendChild(el('h3', { class: 'psub', text: 'What you did each day' }));
    var act = D.activity(), sel = MV.today(), mode = 'week', off = 0;
    var modeRow = el('div', { class: 'pchips' });
    var navRow = el('div', { class: 'cal-nav' });
    var calBox = el('div', { class: 'cal' });
    var dayBox = el('div', { class: 'cal-day' });
    var mWeek = el('button', { type: 'button', class: 'chip on', text: '7 days' });
    var mMonth = el('button', { type: 'button', class: 'chip', text: 'Month' });
    modeRow.appendChild(mWeek); modeRow.appendChild(mMonth);
    mWeek.addEventListener('click', function () { mode = 'week'; off = 0; mWeek.classList.add('on'); mMonth.classList.remove('on'); paintCal(); });
    mMonth.addEventListener('click', function () { mode = 'month'; off = 0; mMonth.classList.add('on'); mWeek.classList.remove('on'); paintCal(); });
    var prev = el('button', { type: 'button', class: 'btn small', 'aria-label': 'Earlier', text: '\u2190' });
    var nextB = el('button', { type: 'button', class: 'btn small', 'aria-label': 'Later', text: '\u2192' });
    var navLabel = el('span', { class: 'cal-label', 'aria-live': 'polite' });
    navRow.appendChild(prev); navRow.appendChild(navLabel); navRow.appendChild(nextB);
    prev.addEventListener('click', function () { off--; paintCal(); });
    nextB.addEventListener('click', function () { off++; paintCal(); });

    function calCell(k) {
      var n = (act[k] || []).length, today = MV.today();
      var lvl = n >= 6 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;
      var b = el('button', { type: 'button', class: 'cal-cell l' + lvl + (k === today ? ' today' : '') + (k === sel ? ' sel' : ''), 'aria-pressed': k === sel ? 'true' : 'false', 'aria-label': MV.fmt(k, { weekday: 'long', day: 'numeric', month: 'long' }) + (n ? ', ' + n + ' things' : ', nothing recorded') }, [
        el('span', { class: 'cal-wd', text: MV.parse(k).toLocaleDateString('en-GB', { weekday: 'short' }) }),
        el('span', { class: 'cal-n', text: String(MV.parse(k).getDate()) })
      ]);
      if (k > today) b.disabled = true;
      b.addEventListener('click', function () { sel = k; paintCal(); });
      return b;
    }
    function paintCal() {
      var today = MV.today();
      calBox.textContent = '';
      if (mode === 'week') {
        var end = MV.addDays(today, off * 7), start = MV.addDays(end, -6);
        navLabel.textContent = MV.fmt(start, { day: 'numeric', month: 'short' }) + ' to ' + MV.fmt(end, { day: 'numeric', month: 'short' });
        nextB.disabled = off >= 0;
        var row = el('div', { class: 'cal-week' });
        for (var i = 0; i < 7; i++) row.appendChild(calCell(MV.addDays(start, i)));
        calBox.appendChild(row);
      } else {
        var t = MV.parse(today), m = new Date(t.getFullYear(), t.getMonth() + off, 1);
        navLabel.textContent = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
        nextB.disabled = off >= 0;
        var g = el('div', { class: 'cal-grid' });
        ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (x) { g.appendChild(el('span', { class: 'cal-h', text: x })); });
        var lead = (m.getDay() + 6) % 7, dim = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
        for (var e = 0; e < lead; e++) g.appendChild(el('span'));
        for (var d = 1; d <= dim; d++) g.appendChild(calCell(MV.dkey(new Date(m.getFullYear(), m.getMonth(), d))));
        calBox.appendChild(g);
      }
      paintDay();
    }
    function paintDay() {
      dayBox.textContent = '';
      var S = D.dayStats(sel), items = act[sel] || [];
      dayBox.appendChild(el('h4', { class: 'dayhead', text: sel === MV.today() ? 'Today' : MV.fmt(sel, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) }));
      var st = el('div', { class: 'stats' });
      [[String(S.stars), 'stars lit'], [String(S.litSoFar), 'lit in total by then'], [S.practices + ' / ' + S.practicesTotal, 'daily practices'], [String(S.studio), 'studio scenes'], [String(S.pauses), 'pauses'], [String(S.journal), 'journal entries']].forEach(function (x) {
        st.appendChild(el('div', { class: 'stat' }, [el('strong', { text: x[0] }), el('span', { text: x[1] })]));
      });
      dayBox.appendChild(st);
      if (!items.length) { dayBox.appendChild(el('p', { class: 'empty', text: 'Nothing recorded for this day.' })); return; }
      var ul = el('ul', { class: 'dl-list' });
      items.forEach(function (t) { ul.appendChild(el('li', { text: t })); });
      dayBox.appendChild(ul);
    }
    w.appendChild(modeRow); w.appendChild(navRow); w.appendChild(calBox); w.appendChild(dayBox);
    paintCal();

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
    var SL = [
      { h: 'Welcome to the Positivity Laboratory! \u2728', p: ['Life can sometimes feel overwhelming. Perhaps you\u2019ve had a difficult day, your mind is full of thoughts, or you simply need a little time away from everything.', 'Whatever brings you here, this is your space to pause, unwind and enjoy a little something for yourself.'] },
      { h: 'No pressure, no rules', p: ['There are no expectations, no pressure and certainly no rules. You don\u2019t have to do anything you don\u2019t feel like doing.', 'Instead, why not try something different?'] },
      { h: '\uD83C\uDFB5 Listen to your favourite music', p: ['Put on a song you love, discover something new or simply lose yourself in the music.'] },
      { h: '\uD83C\uDFAE Play a game', p: ['Enjoy a few puzzles, challenges or fun little games to give your mind something different to focus on.'] },
      { h: '\uD83D\uDE02 Have a little laugh', p: ['Discover funny moments, amusing surprises and things that might bring a smile to your face.'] },
      { h: '\uD83C\uDF0D Explore something fascinating', p: ['Discover incredible facts, curious places, amazing animals and wonderful things about our world.'] },
      { h: '\uD83C\uDFA8 Get creative', p: ['Draw, paint, create or let your imagination take you somewhere new.'] },
      { h: '\uD83C\uDF3F Take a moment to relax', p: ['Enjoy calming sounds, peaceful surroundings or a little breathing space.'] },
      { h: '\uD83D\uDCAC Have a chat', p: ['Talk about your day, share your thoughts or simply enjoy a friendly conversation.'] },
      { h: 'Remember', p: ['You don\u2019t have to change your mood, solve your problems or have everything figured out.', 'Sometimes it\u2019s enough to take a little time for yourself, discover something enjoyable and remember that there are still plenty of little things in life worth smiling about.'] },
      { h: 'So, make yourself comfortable.', p: ['Your time. Your space. Your Mindverse. \u2764\uFE0F'] }
    ], i = 0;
    var slide = el('div', { class: 'crash-slide', 'aria-live': 'polite' });
    var dots = el('div', { class: 'crash-dots', 'aria-hidden': 'true' });
    SL.forEach(function () { dots.appendChild(el('i')); });
    var back = el('button', { type: 'button', class: 'crash-arrow', 'aria-label': 'Previous', text: '\u2190' });
    var next = el('button', { type: 'button', class: 'crash-arrow solid', 'aria-label': 'Next', text: '\u2192' });
    function show(n) {
      i = Math.max(0, Math.min(SL.length - 1, n));
      slide.textContent = '';
      slide.appendChild(el('p', { class: 'crash-say', text: SL[i].h }));
      SL[i].p.forEach(function (t) { slide.appendChild(el('p', { class: 'crash-p', text: t })); });
      Array.prototype.forEach.call(dots.children, function (d, k) { d.classList.toggle('on', k === i); });
      back.disabled = i === 0;
      next.disabled = i === SL.length - 1;
    }
    back.addEventListener('click', function () { show(i - 1); });
    next.addEventListener('click', function () { show(i + 1); });
    show(0);
    return el('div', { class: 'crash' }, [
      el('div', { class: 'crash-art' }, [MV.panda.make()]),
      el('div', { class: 'crash-txt' }, [
        el('p', { class: 'wname', text: 'The Friendly Giant Panda Warrior' }),
        slide,
        el('div', { class: 'crash-nav' }, [back, dots, next])
      ])
    ]);
  }

  /* ================= LINKS: how the constellations intertwine ================= */
  function renderLinks(w) {
    w.appendChild(head('Links', 'No skill stands alone. Here is how the eight constellations lean on each other. Tap a constellation or a line to see why they connect.'));
    var CONS = MV.CONS, n = CONS.length, NS = 'http://www.w3.org/2000/svg';
    var pairs = {}, within = {}, cnt = CONS.map(function () { return 0; });
    MV.LINKS.forEach(function (l) {
      var a = l.a[0], b = l.b[0];
      if (a === b) { (within[a] = within[a] || []).push(l); cnt[a]++; return; }
      var lo = Math.min(a, b), hi = Math.max(a, b), k = lo + '-' + hi;
      (pairs[k] = pairs[k] || { a: lo, b: hi, key: k, items: [] }).items.push(l);
      cnt[a]++; cnt[b]++;
    });
    var plist = Object.keys(pairs).map(function (k) { return pairs[k]; });
    var hub = 0; cnt.forEach(function (c, i) { if (c > cnt[hub]) hub = i; });

    var CX = 300, CY = 290, R = 205, NR = 32;
    var pos = CONS.map(function (c, i) { var an = -Math.PI / 2 + i * 2 * Math.PI / n; return { x: CX + R * Math.cos(an), y: CY + R * Math.sin(an) }; });
    function sh(name) { return name === 'Self-Awareness and Metacognition' ? 'Self-Awareness' : name === 'Mental Resilience and Pressure' ? 'Resilience' : name === 'Happiness and Gratitude' ? 'Happiness' : name; }

    var svg = '<svg class="lk-svg" viewBox="0 0 600 600" role="group" aria-label="Map of how the constellations link together"><defs>';
    plist.forEach(function (p, i) {
      svg += '<linearGradient id="lkg' + i + '" gradientUnits="userSpaceOnUse" x1="' + pos[p.a].x + '" y1="' + pos[p.a].y + '" x2="' + pos[p.b].x + '" y2="' + pos[p.b].y + '"><stop offset="0" stop-color="' + CONS[p.a].color + '"/><stop offset="1" stop-color="' + CONS[p.b].color + '"/></linearGradient>';
    });
    svg += '</defs>';
    plist.forEach(function (p, i) {
      var A = pos[p.a], B = pos[p.b];
      var mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
      var cx = CX + (mx - CX) * 0.35, cy = CY + (my - CY) * 0.35;
      var d = 'M' + A.x.toFixed(1) + ' ' + A.y.toFixed(1) + ' Q' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + B.x.toFixed(1) + ' ' + B.y.toFixed(1);
      svg += '<g class="lk-edge" data-k="' + p.key + '"><path d="' + d + '" fill="none" stroke="url(#lkg' + i + ')" stroke-width="' + (2.5 + p.items.length * 2.2) + '" stroke-linecap="round" class="lk-line"/><path d="' + d + '" fill="none" stroke="transparent" stroke-width="22" class="lk-hit" tabindex="0" role="button" aria-label="' + sh(CONS[p.a].name) + ' and ' + sh(CONS[p.b].name) + ': ' + p.items.length + (p.items.length === 1 ? ' link' : ' links') + '"/></g>';
    });
    CONS.forEach(function (c, i) {
      var P = pos[i], words = sh(c.name).split(' '), lab = '';
      words.forEach(function (wd, k) { lab += '<text x="' + P.x.toFixed(1) + '" y="' + (P.y + NR + 20 + k * 15).toFixed(1) + '" text-anchor="middle" class="lk-lab">' + wd + '</text>'; });
      svg += '<g class="lk-node" data-i="' + i + '" tabindex="0" role="button" aria-label="' + c.name + ': ' + cnt[i] + ' links">' +
        '<circle cx="' + P.x.toFixed(1) + '" cy="' + P.y.toFixed(1) + '" r="' + (NR + 12) + '" fill="' + c.color + '" opacity=".14" class="lk-halo"/>' +
        '<circle cx="' + P.x.toFixed(1) + '" cy="' + P.y.toFixed(1) + '" r="' + NR + '" fill="#0d0d33" stroke="' + c.color + '" stroke-width="3.5"/>' +
        '<circle cx="' + P.x.toFixed(1) + '" cy="' + P.y.toFixed(1) + '" r="' + (NR - 11) + '" fill="' + c.color + '" opacity=".85"/>' +
        '<text x="' + P.x.toFixed(1) + '" y="' + (P.y + 5).toFixed(1) + '" text-anchor="middle" class="lk-num">' + cnt[i] + '</text>' + lab + '</g>';
    });
    svg += '</svg>';

    var mapBox = el('div', { class: 'lk-map' });
    mapBox.innerHTML = svg;
    var detail = el('div', { class: 'lk-detail', 'aria-live': 'polite' });
    w.appendChild(el('div', { class: 'lk' }, [mapBox, detail]));
    w.appendChild(el('p', { class: 'fine', text: 'The number in each circle is how many links that constellation has. Thicker lines mean more links between the same two.' }));

    var sel = null;
    function topicBtn(ci, j) {
      var b = el('button', { type: 'button', class: 'lk-topic', text: MV.TOPICS[ci][j].n, onclick: function () { MV.go.openTopic(ci, j); } });
      b.style.setProperty('--c', CONS[ci].color);
      return b;
    }
    function linkItem(l) {
      return el('div', { class: 'lk-item' }, [
        el('p', { class: 'lk-t' }, [topicBtn(l.a[0], l.a[1]), el('span', { class: 'lk-arrow', text: '↔', 'aria-hidden': 'true' }), topicBtn(l.b[0], l.b[1])]),
        el('p', { class: 'lk-why', text: l.t })
      ]);
    }
    function pairBlock(p, from) {
      var o = from === p.a ? p.b : p.a;
      var h = el('h4', { class: 'lk-h' }, [
        el('span', { class: 'lk-dot' }), document.createTextNode(from == null ? sh(CONS[p.a].name) + ' and ' + sh(CONS[p.b].name) : 'With ' + sh(CONS[o].name)),
        el('span', { class: 'lk-ct', text: p.items.length + (p.items.length === 1 ? ' link' : ' links') })
      ]);
      h.firstChild.style.background = 'linear-gradient(90deg,' + CONS[p.a].color + ',' + CONS[p.b].color + ')';
      var box = el('div', { class: 'lk-pair' }, [h]);
      p.items.forEach(function (l) { box.appendChild(linkItem(l)); });
      return box;
    }
    function paint() {
      Array.prototype.forEach.call(mapBox.querySelectorAll('.lk-edge'), function (e) {
        var k = e.getAttribute('data-k'), p = pairs[k], on = !sel || (sel.t === 'pair' && sel.k === k) || (sel.t === 'node' && (p.a === sel.i || p.b === sel.i));
        e.classList.toggle('on', !!sel && on); e.classList.toggle('dim', !!sel && !on);
      });
      Array.prototype.forEach.call(mapBox.querySelectorAll('.lk-node'), function (g) {
        var i = +g.getAttribute('data-i'), on = !sel || (sel.t === 'node' && (sel.i === i || (pairs[Math.min(sel.i, i) + '-' + Math.max(sel.i, i)]))) || (sel.t === 'pair' && (pairs[sel.k].a === i || pairs[sel.k].b === i));
        g.classList.toggle('dim', !!sel && !on); g.classList.toggle('sel', !!sel && sel.t === 'node' && sel.i === i);
      });
      detail.textContent = '';
      if (!sel) {
        detail.appendChild(el('h3', { class: 'lk-title', text: 'How it all fits' }));
        detail.appendChild(el('p', { class: 'lk-lead', text: MV.LINKS.length + ' links tie the eight constellations together. ' + CONS[hub].name + ' is the busiest, with ' + cnt[hub] + ' links, because staying steady under pressure leans on almost every other skill.' }));
        detail.appendChild(el('p', { class: 'lk-lead', text: 'Pick any constellation to see what it borrows from the others, or a line to see the reasons two of them connect.' }));
        var strong = plist.slice().sort(function (a, b) { return b.items.length - a.items.length; }).slice(0, 4);
        detail.appendChild(el('h4', { class: 'lk-sub', text: 'Strongest bonds' }));
        var chips = el('div', { class: 'lk-chips' });
        strong.forEach(function (p) {
          var b = el('button', { type: 'button', class: 'lk-chip', text: sh(CONS[p.a].name) + ' + ' + sh(CONS[p.b].name) + ' (' + p.items.length + ')', onclick: function () { sel = { t: 'pair', k: p.key }; paint(); } });
          chips.appendChild(b);
        });
        detail.appendChild(chips);
      } else if (sel.t === 'node') {
        var c = CONS[sel.i];
        var top = el('div', { class: 'lk-top' }, [el('h3', { class: 'lk-title', text: c.name }), el('button', { type: 'button', class: 'btn small', text: 'Show all', onclick: function () { sel = null; paint(); } })]);
        top.firstChild.style.color = c.color;
        detail.appendChild(top);
        detail.appendChild(el('p', { class: 'lk-lead', text: c.blurb }));
        var mine = plist.filter(function (p) { return p.a === sel.i || p.b === sel.i; }).sort(function (a, b) { return b.items.length - a.items.length; });
        mine.forEach(function (p) { detail.appendChild(pairBlock(p, sel.i)); });
        if (within[sel.i]) {
          var wb = el('div', { class: 'lk-pair' }, [el('h4', { class: 'lk-h' }, [document.createTextNode('Inside itself'), el('span', { class: 'lk-ct', text: within[sel.i].length + (within[sel.i].length === 1 ? ' link' : ' links') })])]);
          within[sel.i].forEach(function (l) { wb.appendChild(linkItem(l)); });
          detail.appendChild(wb);
        }
      } else {
        var p = pairs[sel.k];
        detail.appendChild(el('div', { class: 'lk-top' }, [el('h3', { class: 'lk-title', text: sh(CONS[p.a].name) + ' and ' + sh(CONS[p.b].name) }), el('button', { type: 'button', class: 'btn small', text: 'Show all', onclick: function () { sel = null; paint(); } })]));
        detail.appendChild(pairBlock(p, null));
      }
    }
    function pick(target) {
      var nd = target.closest('.lk-node'), ed = target.closest('.lk-edge');
      if (nd) sel = { t: 'node', i: +nd.getAttribute('data-i') };
      else if (ed) sel = { t: 'pair', k: ed.getAttribute('data-k') };
      else return;
      paint();
      if (window.innerWidth < 720) detail.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
    mapBox.addEventListener('click', function (e) { pick(e.target); });
    mapBox.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e.target); } });
    paint();
  }

  var R = { links: renderLinks, today: renderToday, studio: renderStudio, journal: renderJournal, progress: renderProgress, code: function (w) { MV.learn.render(w); } };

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
