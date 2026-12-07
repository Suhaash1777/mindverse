/* Everything the person saves. Stored in this browser only. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var KD = 'mindverse-lit-v1';        /* lit stars (kept from the first version) */
  var KA = 'mindverse-doneat-v1';
  var KN = 'mindverse-ans-v1';
  var KY = 'mindverse-daily-v1';
  var KJ = 'mindverse-journal-v1';
  var KS = 'mindverse-studio-v1';
  var KP = 'mindverse-prog-v1';

  var done = {};
  (MV.store.get(KD, []) || []).forEach(function (k) { if (/^[0-7]-[0-5]$/.test(k)) done[k] = 1; });
  var doneAt = MV.store.get(KA, {}) || {};
  var ans = MV.store.get(KN, {}) || {};
  var daily = MV.store.get(KY, {}) || {};
  var journal = MV.store.get(KJ, []) || [];
  var studio = MV.store.get(KS, {}) || {};
  var prog = MV.store.get(KP, {}) || {};
  var KZ = 'mindverse-pauses-v1';
  var pauses = MV.store.get(KZ, []) || [];

  function itemDone(it, d, date) {
    if (it.k === 'tick' || it.k === 'player') return !!d.c[it.id];
    if (it.k === 'count') return (d.n[it.id] || 0) > 0;
    if (it.k === 'text') return !!(d.t[it.id] && d.t[it.id].trim());
    if (it.k === 'journal') return journal.some(function (e) { return e.date === date; });
    return false;
  }

  var D = MV.data = {
    isDone: function (ci, j) { return !!done[ci + '-' + j]; },
    setDone: function (ci, j, v) {
      var k = ci + '-' + j;
      if (v) { done[k] = 1; doneAt[k] = MV.today(); }
      else { delete done[k]; delete doneAt[k]; }
      MV.store.set(KD, Object.keys(done));
      MV.store.set(KA, doneAt);
      MV.emit('progress');
    },
    /* Unlight a star: clear everything saved for it, but keep any reflection by copying it into the journal first. Returns true if a reflection was kept. */
    unlight: function (ci, j) {
      var k = ci + '-' + j, a = ans[k], T = MV.TOPICS[ci] && MV.TOPICS[ci][j], kept = false;
      if (a && T) {
        var parts = [];
        if (a.r && a.r[0] && a.r[0].trim()) parts.push('What I learned: ' + a.r[0].trim());
        if (a.r && a.r[1] && a.r[1].trim()) parts.push('What I would do differently: ' + a.r[1].trim());
        if (parts.length) { D.addEntry(T.n, parts.join('\n\n')); kept = true; }
      }
      delete ans[k];
      MV.store.set(KN, ans);
      D.setDone(ci, j, false);
      return kept;
    },
    /* Unlight every star. Reflections are copied into the journal first, just like a single unlight. Returns how many reflections were kept. */
    unlightAll: function () {
      var keys = Object.keys(done).concat(Object.keys(ans)), seen = {}, kept = 0;
      keys.forEach(function (k) {
        if (seen[k]) return; seen[k] = 1;
        var p = k.split('-');
        if (D.unlight(+p[0], +p[1])) kept++;
      });
      return kept;
    },
    lit: function (ci) {
      var n = 0;
      for (var j = 0; j < 6; j++) if (done[ci + '-' + j]) n++;
      return n;
    },
    total: function () { return Object.keys(done).length; },

    ans: function (ci, j) {
      var k = ci + '-' + j;
      if (!ans[k]) ans[k] = { q: ['', '', ''], a: 0, an: '', r: ['', ''], ts: 0 };
      return ans[k];
    },
    saveAns: function () { MV.store.set(KN, ans); },
    allAns: function () { return ans; },

    day: function (date) {
      if (!daily[date]) daily[date] = { c: {}, n: {}, t: {} };
      return daily[date];
    },
    saveDaily: function () { MV.store.set(KY, daily); MV.emit('progress'); },
    itemDone: itemDone,
    dayDone: function (date) {
      var d = daily[date];
      var n = 0;
      MV.DAILY.forEach(function (p) {
        p.items.forEach(function (it) {
          if (it.k === 'journal') { if (itemDone(it, d || { c: {}, n: {}, t: {} }, date)) n++; }
          else if (d && itemDone(it, d, date)) n++;
        });
      });
      return n;
    },
    dayTotal: function () {
      var n = 0;
      MV.DAILY.forEach(function (p) { n += p.items.length; });
      return n;
    },

    entries: function () { return journal.slice(); },
    addEntry: function (prompt, text) {
      journal.push({ id: Date.now() + '-' + Math.floor(Math.random() * 1000), date: MV.today(), p: prompt, x: text, ts: Date.now() });
      MV.store.set(KJ, journal);
      MV.emit('progress');
    },
    removeEntry: function (id) {
      journal = journal.filter(function (e) { return e.id !== id; });
      MV.store.set(KJ, journal);
      MV.emit('progress');
    },

    studio: function (id) {
      if (!studio[id]) studio[id] = { q: ['', '', ''], r: '', log: [], ts: 0 };
      return studio[id];
    },
    saveStudio: function () { MV.store.set(KS, studio); },
    studioMark: function (id) {
      var s = D.studio(id), t = MV.today();
      if (s.log.indexOf(t) < 0) s.log.push(t);
      D.saveStudio();
      MV.emit('progress');
    },
    studioCount: function () {
      var n = 0;
      Object.keys(studio).forEach(function (k) { n += studio[k].log.length; });
      return n;
    },

    progDone: function (day) { return !!prog[day]; },
    toggleProg: function (day) {
      if (prog[day]) delete prog[day]; else prog[day] = MV.today();
      MV.store.set(KP, prog);
      MV.emit('progress');
    },
    progCount: function () { return Object.keys(prog).length; },
    currentStep: function () {
      for (var i = 1; i <= 30; i++) if (!prog[i]) return i;
      return 31;
    },

    addPause: function (feel, resp, note) {
      pauses.push({ ts: Date.now(), date: MV.today(), f: feel || '', r: resp || '', n: note || '' });
      MV.store.set(KZ, pauses);
      var d = D.day(MV.today());
      d.n.d4 = (d.n.d4 || 0) + 1;
      D.saveDaily();
    },
    pauses: function () { return pauses.slice().sort(function (a, b) { return b.ts - a.ts; }); },
    pauseCount: function () { return pauses.length; },

    practised: function () {
      var s = {};
      Object.keys(daily).forEach(function (date) { if (D.dayDone(date) > 0) s[date] = 1; });
      journal.forEach(function (e) { s[e.date] = 1; });
      Object.keys(studio).forEach(function (k) { studio[k].log.forEach(function (d) { s[d] = 1; }); });
      Object.keys(doneAt).forEach(function (k) { s[doneAt[k]] = 1; });
      Object.keys(prog).forEach(function (k) { s[prog[k]] = 1; });
      pauses.forEach(function (p) { s[p.date] = 1; });
      return s;
    },
    /* Rhythm rewards showing up. One missed day never breaks it. */
    rhythm: function () {
      var set = D.practised();
      var days = Object.keys(set).sort();
      var res = { current: 0, best: 0, total: days.length };
      if (!days.length) return res;
      var run = 0, prev = null;
      days.forEach(function (d) {
        if (prev && MV.diffDays(prev, d) <= 2) run++; else run = 1;
        if (run > res.best) res.best = run;
        prev = d;
      });
      if (MV.diffDays(prev, MV.today()) <= 2) res.current = run;
      return res;
    },

    /* Counts for one day, for the Progress calendar. */
    dayStats: function (date) {
      var stars = 0, so = 0;
      Object.keys(doneAt).forEach(function (k) { if (done[k]) { if (doneAt[k] === date) stars++; if (doneAt[k] <= date) so++; } });
      var st = 0;
      Object.keys(studio).forEach(function (k) { studio[k].log.forEach(function (x) { if (x === date) st++; }); });
      return {
        stars: stars, litSoFar: so,
        practices: D.dayDone(date), practicesTotal: D.dayTotal(),
        studio: st,
        pauses: pauses.filter(function (z) { return z.date === date; }).length,
        journal: journal.filter(function (e) { return e.date === date; }).length
      };
    },

    /* A plain list of what you did, by day: { 'YYYY-MM-DD': ['Ticked ...', 'Lit a star ...', ...] } */
    activity: function () {
      var out = {};
      function add(date, text) { if (!date) return; (out[date] = out[date] || []).push(text); }
      Object.keys(daily).forEach(function (date) {
        var d = daily[date];
        MV.DAILY.forEach(function (p) {
          p.items.forEach(function (it) {
            if ((it.k === 'tick' || it.k === 'player') && d.c[it.id]) add(date, it.t);
            else if (it.k === 'count' && (d.n[it.id] || 0) > 0) add(date, it.t + ' (' + d.n[it.id] + (d.n[it.id] === 1 ? ' time)' : ' times)'));
          });
        });
      });
      Object.keys(doneAt).forEach(function (k) {
        var p = k.split('-'), T = MV.TOPICS[+p[0]] && MV.TOPICS[+p[0]][+p[1]];
        if (T) add(doneAt[k], 'Lit a star: ' + T.n + ' (' + MV.CONS[+p[0]].name + ')');
      });
      MV.STUDIO.forEach(function (sc) {
        var s = studio[sc.id];
        if (s) s.log.forEach(function (date) { add(date, 'Practised in the Studio: ' + sc.t); });
      });
      var pc = {};
      pauses.forEach(function (z) { pc[z.date] = (pc[z.date] || 0) + 1; });
      Object.keys(pc).forEach(function (date) { add(date, 'Took ' + (pc[date] === 1 ? 'a pause' : pc[date] + ' pauses')); });
      var jc = {};
      journal.forEach(function (e) { jc[e.date] = (jc[e.date] || 0) + 1; });
      Object.keys(jc).forEach(function (date) { add(date, 'Wrote ' + (jc[date] === 1 ? 'a journal entry' : jc[date] + ' journal entries')); });
      return out;
    },

    reflections: function () {
      var out = [];
      journal.forEach(function (e) { out.push({ src: 'journal', id: e.id, date: e.date, ts: e.ts, title: e.p, text: e.x }); });
      Object.keys(ans).forEach(function (k) {
        var a = ans[k], p = k.split('-'), T = MV.TOPICS[+p[0]] && MV.TOPICS[+p[0]][+p[1]];
        if (!T) return;
        var parts = [];
        if (a.r[0] && a.r[0].trim()) parts.push('What I learned: ' + a.r[0].trim());
        if (a.r[1] && a.r[1].trim()) parts.push('What I would do differently: ' + a.r[1].trim());
        if (parts.length) out.push({ src: 'lesson', date: MV.dkey(new Date(a.ts || Date.now())), ts: a.ts || 0, title: T.n, text: parts.join('\n\n') });
      });
      MV.STUDIO.forEach(function (sc) {
        var s = studio[sc.id];
        if (s && s.r && s.r.trim()) out.push({ src: 'studio', date: MV.dkey(new Date(s.ts || Date.now())), ts: s.ts || 0, title: sc.t, text: s.r.trim() });
      });
      out.sort(function (a, b) { return b.ts - a.ts; });
      return out;
    }
  };
})(window.MV);
