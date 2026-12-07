/* Side panel (bottom sheet on phones): constellation list and the topic module. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var S = MV.S, D = MV.data, el = MV.el;
  var panel, body;
  var SECS = ['Understand it', 'Why it matters', 'Learn the technique', 'Question yourself', 'Visualise it', 'Take action', 'Reflect'];
  var secEl = null, tabsEl = null, prevBtn = null, nextBtn = null, sec = 0, cur = null;

  var ORN = '<svg class="orn" viewBox="0 0 220 14" aria-hidden="true" focusable="false"><defs><linearGradient id="og" gradientUnits="userSpaceOnUse" x1="0" x2="220" y1="0" y2="0"><stop offset="0" stop-color="#f1deae" stop-opacity="0"/><stop offset=".5" stop-color="#f1deae" stop-opacity=".75"/><stop offset="1" stop-color="#f1deae" stop-opacity="0"/></linearGradient></defs><path d="M0 7H92M128 7H220" stroke="url(#og)" stroke-width="1" fill="none"/><path d="M110 0Q111.5 5.5 117 7Q111.5 8.5 110 14Q108.5 8.5 103 7Q108.5 5.5 110 0Z" fill="#f1deae"/></svg>';

  function ornament() { var d = el('div'); d.innerHTML = ORN; return d.firstChild; }

  function head(color, phase, eyebrow, title) {
    panel.style.setProperty('--c', color);
    body.textContent = '';
    var ph = el('span', { class: 'ph' }); ph.innerHTML = MV.moon(phase, 16);
    body.appendChild(el('div', { class: 'p-eyebrow' }, [ph, el('span', { text: eyebrow })]));
    var h = el('h2', { id: 'p-title', tabindex: '-1', text: title });
    body.appendChild(h);
    body.appendChild(ornament());
    return h;
  }

function unMsg(kept) { MV.toast(kept ? 'Star unlit. Everything was cleared and only your reflection is saved in your journal.' : 'Star unlit. Everything saved for it was cleared.'); }
  function back(label, fn) {
    var b = el('button', { type: 'button', class: 'p-back', 'aria-label': 'Back to ' + label }, [el('span', { 'aria-hidden': 'true', text: '\u2190' }), el('span', { text: label })]);
    b.addEventListener('click', fn);
    body.insertBefore(b, body.firstChild);
  }

  function sub(text, right) {
    return el('h3', { class: 'sub' }, [el('span', { text: text }), right ? el('span', { class: 'cnt', text: right }) : null]);
  }

  function finish(h) {
    panel.inert = false;
    panel.classList.add('open');
    panel.scrollTop = 0;
    MV.go.sync();
    MV.sky.focus();
    if (h) requestAnimationFrame(function () { h.focus({ preventScroll: true }); });
  }

  function field(val, on, ph, rows) {
    var ta = el('textarea', { class: 'field', rows: rows || 3, placeholder: ph || '' });
    ta.value = val || '';
    ta.addEventListener('input', function () { on(ta.value); });
    return ta;
  }

  var P = MV.panel = {
    init: function () {
      panel = document.getElementById('panel');
      body = document.getElementById('p-body');
      document.getElementById('p-close').addEventListener('click', function () { MV.go.closePanel(); });
    },
    close: function () {
      MV.stopPlayers();
      panel.classList.remove('open');
      panel.inert = true;
      cur = null;
    },

    showCon: function (ci) {
      MV.stopPlayers();
      cur = null;
      var C = MV.CONS[ci];
      var h = head(C.color, ci, 'Constellation ' + (ci + 1) + ' of 8', C.name);
      back('ME', function () { MV.go.openMe(); });
      body.appendChild(el('p', { class: 'blurb', text: C.blurb }));
      var cnt = sub('Stars in this constellation', D.lit(ci) + ' of 6 lit');
      body.appendChild(cnt);
      var ul = el('ul', { class: 'stars' });
      MV.TOPICS[ci].forEach(function (T, j) {
        var b = el('button', { type: 'button', class: 'srow' + (D.isDone(ci, j) ? ' lit' : '') }, [
          el('i', { class: 'dot' }), el('span', { class: 'sn', text: T.n }), el('span', { class: 'prog', text: D.isDone(ci, j) ? 'lit' : '' })
        ]);
        b.addEventListener('click', function () { MV.go.openTopic(ci, j); });
        b.addEventListener('mouseenter', function () { S.hoverStar = { ci: ci, j: j }; });
        b.addEventListener('mouseleave', function () { S.hoverStar = null; });
        var li = el('li', { class: 'srli' }, [b]);
        if (D.isDone(ci, j)) {
          var un = el('button', { type: 'button', class: 'unlit', 'aria-label': 'Unlight ' + T.n, text: 'Unlight' });
          un.addEventListener('click', function () {
            var kept = D.unlight(ci, j);
            MV.sky.refresh();
            b.classList.remove('lit'); b.querySelector('.prog').textContent = ''; un.remove();
            cnt.querySelector('.cnt').textContent = D.lit(ci) + ' of 6 lit';
            unMsg(kept);
          });
          li.appendChild(un);
        }
        ul.appendChild(li);
      });
      body.appendChild(ul);
      body.appendChild(el('div', { class: 'p-nav' }, [
        el('button', { type: 'button', class: 'btn', text: 'Previous', onclick: function () { MV.go.openCon((ci + 7) % 8); } }),
        el('button', { type: 'button', class: 'btn', text: 'Next', onclick: function () { MV.go.openCon((ci + 1) % 8); } })
      ]));
      finish(h);
    },

    showMe: function () {
      MV.stopPlayers();
      cur = null;
      var h = head('#f3dfae', 4, 'The centre', 'ME');
      body.appendChild(el('p', { class: 'blurb', text: 'Every constellation feeds the person you are becoming. Click a constellation to dig deeper, either below or any one you see around you on the map.' }));
      body.appendChild(sub('The eight constellations', D.total() + ' of 48 lit'));
      var ul = el('ul', { class: 'stars' });
      MV.CONS.forEach(function (C, j) {
        var dot = el('i', { class: 'dot' }); dot.style.setProperty('--dc', C.color);
        var b = el('button', { type: 'button', class: 'srow pick' }, [dot, el('span', { class: 'sn', text: C.name }), el('span', { class: 'prog', text: D.lit(j) + '/6' })]);
        b.addEventListener('click', function () { MV.go.openCon(j); });
        ul.appendChild(el('li', null, [b]));
      });
      body.appendChild(ul);
      finish(h);
    },

    showTopic: function (ci, j) {
      MV.stopPlayers();
      var C = MV.CONS[ci], T = MV.TOPICS[ci][j], key = ci + '-' + j;
      cur = { ci: ci, j: j };
      var h = head(C.color, ci, C.name + ' \u00B7 star ' + (j + 1) + ' of 6', T.n);
      back(C.name, function () { MV.go.openCon(ci); });
      body.appendChild(el('p', { class: 'blurb', text: T.d }));
      if (D.isDone(ci, j)) {
        body.appendChild(el('button', { type: 'button', class: 'btn small unlit-top', text: 'Unlight this star', onclick: function () {
          var kept = D.unlight(ci, j); MV.sky.refresh(); unMsg(kept); MV.panel.showTopic(ci, j);
        } }));
      }
      if (ci === 3 && j === 1) {
        body.appendChild(el('button', { type: 'button', class: 'btn solid small pausenow', text: 'Take a pause now', onclick: function () { MV.pause.open(); } }));
      }

      var links = MV.linksFor(ci, j);
      if (links.length) {
        var row = el('div', { class: 'conn' }, [el('span', { class: 'conn-l', text: 'Connects to' })]);
        links.forEach(function (l) {
          var cc = MV.CONS[l.to[0]], tt = MV.TOPICS[l.to[0]][l.to[1]];
          var chip = el('button', { type: 'button', class: 'chip', title: l.t }, [el('i', { class: 'dot' }), tt.n]);
          chip.style.setProperty('--dc', cc.color);
          chip.addEventListener('click', function () { MV.go.openTopic(l.to[0], l.to[1]); });
          row.appendChild(chip);
        });
        body.appendChild(row);
        body.appendChild(el('p', { class: 'conn-t', text: links[0].t }));
      }

      tabsEl = el('div', { class: 'tabs', role: 'tablist' });
      SECS.forEach(function (name, i) {
        var b = el('button', { type: 'button', class: 'tab', role: 'tab', 'aria-label': name, title: name, text: 'ABCDEFG'.charAt(i) });
        b.addEventListener('click', function () { show(i); });
        tabsEl.appendChild(b);
      });
      body.appendChild(tabsEl);
      secEl = el('div', { class: 'sec' });
      body.appendChild(secEl);
      prevBtn = el('button', { type: 'button', class: 'btn', text: 'Back' });
      nextBtn = el('button', { type: 'button', class: 'btn solid', text: 'Next' });
      prevBtn.addEventListener('click', function () { show(sec - 1); });
      nextBtn.addEventListener('click', function () { show(sec + 1); });
      body.appendChild(el('div', { class: 'p-nav' }, [prevBtn, nextBtn]));

      sec = 0;
      render(ci, j, T, key);
      finish(h);
    }
  };

  function tabState(ci, j) {
    var a = D.ans(ci, j);
    var has = [false, false, false, a.q.some(function (x) { return x.trim(); }), false, !!a.a || !!a.an.trim(), a.r.some(function (x) { return x.trim(); })];
    Array.prototype.forEach.call(tabsEl.children, function (b, i) {
      b.classList.toggle('on', i === sec);
      b.classList.toggle('has', has[i] && i !== sec);
      b.setAttribute('aria-selected', i === sec ? 'true' : 'false');
    });
  }

  function show(i) {
    if (!cur || i < 0 || i > 6) return;
    sec = i;
    render(cur.ci, cur.j, MV.TOPICS[cur.ci][cur.j], cur.ci + '-' + cur.j);
  }

  function render(ci, j, T, key) {
    MV.stopPlayers();
    var a = D.ans(ci, j);
    var save = MV.debounce(function () { D.saveAns(); tabState(ci, j); }, 350);
    var touch = function () { a.ts = Date.now(); save(); };
    secEl.textContent = '';
    secEl.appendChild(el('h3', { class: 'stitle' }, [el('span', { class: 'let', text: 'ABCDEFG'.charAt(sec) }), SECS[sec]]));

    if (sec === 0) secEl.appendChild(el('p', { text: T.u }));
    if (sec === 1) secEl.appendChild(el('p', { text: T.w }));
    if (sec === 2) {
      var ol = el('ol', { class: 'steps' });
      T.t.forEach(function (s) {
        var ex = s.indexOf('Example:') === 0;
        ol.appendChild(el('li', { class: ex ? 'ex' : '' }, [ex ? el('b', { text: 'Example ' }) : null, ex ? s.replace(/^Example:\s*/, '') : s]));
      });
      secEl.appendChild(ol);
    }
    if (sec === 3) {
      secEl.appendChild(el('p', { class: 'hintp', text: 'Write freely. Your answers save as you type and stay in this browser.' }));
      T.q.forEach(function (q, i) {
        var id = 'q-' + key + '-' + i;
        secEl.appendChild(el('label', { class: 'qlabel', for: id, text: q }));
        var ta = field(a.q[i], function (v) { a.q[i] = v; touch(); }, 'Your answer...', 3);
        ta.id = id;
        secEl.appendChild(ta);
      });
    }
    if (sec === 4) {
      secEl.appendChild(el('p', { text: 'A short guided rehearsal, about a minute. Find a comfortable position and take your time.' }));
      var lines = ['Settle in and let your breathing slow.'].concat(T.v, ['Take one slow breath, and carry this feeling into your day.']);
      secEl.appendChild(MV.player(lines, { secs: 11 }));
    }
    if (sec === 5) {
      secEl.appendChild(el('p', { class: 'challenge', text: T.a }));
      var ck = el('button', { type: 'button', class: 'check' + (a.a ? ' on' : ''), 'aria-pressed': a.a ? 'true' : 'false' }, [el('i', { class: 'box' }), 'I did it']);
      ck.addEventListener('click', function () {
        a.a = a.a ? 0 : 1; touch();
        ck.classList.toggle('on', !!a.a); ck.setAttribute('aria-pressed', a.a ? 'true' : 'false');
        if (a.a) MV.toast('Well done. Small actions are how change happens.');
      });
      secEl.appendChild(ck);
      var id = 'an-' + key;
      secEl.appendChild(el('label', { class: 'qlabel', for: id, text: 'How did it go?' }));
      var ta = field(a.an, function (v) { a.an = v; touch(); }, 'What happened, and how did it feel?', 3);
      ta.id = id;
      secEl.appendChild(ta);
    }
    if (sec === 6) {
      var rq = ['What did I learn?', 'What would I do differently?'];
      rq.forEach(function (q, i) {
        var id = 'r-' + key + '-' + i;
        secEl.appendChild(el('label', { class: 'qlabel', for: id, text: q }));
        var ta = field(a.r[i], function (v) { a.r[i] = v; touch(); }, 'Your thoughts...', 3);
        ta.id = id;
        secEl.appendChild(ta);
      });
      var btn = el('button', { type: 'button', class: 'btn solid wide' });
      var note = el('p', { class: 'hintp' });
      function paint() {
        var d = D.isDone(ci, j);
        btn.textContent = d ? 'Lit. Tap to undo' : 'Mark as complete and light this star';
        btn.classList.toggle('lit', d);
        note.textContent = d ? 'You can come back to this lesson any time.' : 'Complete does not mean perfect. Mark it when you have given it a real go.';
      }
      btn.addEventListener('click', function () {
        var v = !D.isDone(ci, j);
        if (!v) { var kept = D.unlight(ci, j); MV.sky.refresh(); unMsg(kept); MV.panel.showTopic(ci, j); return; }
        a.ts = Date.now(); D.saveAns();
        D.setDone(ci, j, v);
        MV.sky.refresh();
        if (v) {
          MV.sky.burst(ci, j);
          MV.toast(D.lit(ci) === 6 ? 'Constellation complete: ' + MV.CONS[ci].name + '. Beautiful.' : 'A star lit. Small steps count.');
        }
        paint();
      });
      paint();
      secEl.appendChild(btn);
      secEl.appendChild(note);
    }

    prevBtn.disabled = sec === 0;
    nextBtn.hidden = sec === 6;
    nextBtn.textContent = SECS[Math.min(sec + 1, 6)];
    tabState(ci, j);
  }
})(window.MV);
