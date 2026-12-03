/* Practice: active-recall games on the code. Quiz, tech spotting, fill-in, put-in-order, explain. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var el = MV.el, KEY = 'mindverse-practice-v1';

  function L() { return MV.learn; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function first(t) { var m = /^.*?[.!?](?=\s|$)/.exec(t); return m ? m[0] : t; }
  function norm(s) { return String(s).toLowerCase().replace(/[\s'"`();,]/g, '').replace(/-/g, ''); }

  /* ---------- saved results ---------- */
  function rec() { return MV.store.get(KEY, {}) || {}; }
  function mark(id, ok) {
    var r = rec(), o = r[id] || { r: 0, w: 0, l: 0 };
    if (ok) o.r++; else o.w++;
    o.l = ok ? 1 : 0; r[id] = o; MV.store.set(KEY, r);
  }
  function mastered(id, r) { var o = (r || rec())[id]; return !!(o && o.l === 1 && o.r > 0); }
  function priority(id, r) { var o = r[id]; if (!o) return 2; if (o.l === 0) return 3; return 1; }

  /* ---------- hand-written questions ---------- */
  var FILL = [
    { id: 'f-util-get', mod: 'util', lines: ['try {', '  var v = localStorage.___(k);', '  if (v !== null) return JSON.parse(v);', '} catch (e) {}'], ans: ['getItem'], hint: 'The opposite of setItem.', why: 'getItem reads a saved string by its key. It returns null if nothing was saved under that key.' },
    { id: 'f-util-catch', mod: 'util', lines: ['try {', '  localStorage.setItem(k, JSON.stringify(v));', '} ___ (e) {}'], ans: ['catch'], hint: 'try is always paired with this word.', why: 'If storage is blocked (private window, full disk) setItem throws. catch swallows the error so the site keeps working.' },
    { id: 'f-util-json', mod: 'util', lines: ['localStorage.setItem(k, JSON.___(v));'], ans: ['stringify'], hint: 'Turns an object into text.', why: 'localStorage only stores strings. JSON.stringify converts objects and arrays into text, and JSON.parse converts back.' },
    { id: 'f-util-text', mod: 'util', lines: ["else if (k === 'text') e.___ = attrs[k];"], ans: ['textContent'], hint: 'Not innerHTML. It inserts plain text only.', why: 'textContent shows what was typed as plain text, so a journal entry containing <script> can never run.' },
    { id: 'f-util-iife', mod: 'util', lines: ['window.MV = window.MV || {};', '(function (MV) {', '  MV.hello = function () { return 1; };', '})(window.___);'], ans: ['MV'], hint: 'The shared namespace object.', why: 'The shared MV object is passed into the function so every file adds to the same namespace.' },
    { id: 'f-css-bd', mod: 'css', lines: ['.nav {', '  background: var(--glass);', '  ___-filter: blur(14px);', '}'], ans: ['backdrop'], hint: 'It blurs what is behind the element.', why: 'backdrop-filter blurs whatever is behind an element, which gives the frosted glass look.' },
    { id: 'f-css-var', mod: 'css', lines: ["label.style.setProperty('--___', constellation.color);"], ans: ['c'], hint: 'One letter. The CSS reads var(--?).', why: 'JavaScript sets --c on each element and the CSS reads var(--c), so one stylesheet gives every constellation its own colour.' },
    { id: 'f-css-kf', mod: 'css', lines: ['@___ shardfly {', '  100% { transform: translate3d(var(--x), var(--y), 0); opacity: 0; }', '}'], ans: ['keyframes'], hint: 'It defines the steps of an animation.', why: '@keyframes describes what an animation looks like at each point. The animation property then plays it.' },
    { id: 'f-sky-add', mod: 'sky', lines: ["ctx.globalCompositeOperation = '___';", 'ctx.drawImage(glow, x, y);'], ans: ['lighter'], hint: 'It adds colours together, like light.', why: '"lighter" is additive blending. Where two glows overlap they get brighter instead of one covering the other.' },
    { id: 'f-sky-raf', mod: 'sky', lines: ['function frame(ts) {', '  draw();', '  requestAnimationFrame(___);', '}'], ans: ['frame'], hint: 'The function calls itself by name.', why: 'Passing the function back to requestAnimationFrame schedules the next frame. That self-scheduling is the loop.' },
    { id: 'f-sky-exp', mod: 'sky', lines: ['var a = 1 - Math.___(-dt * 5.5);'], ans: ['exp'], hint: 'e to the power of something.', why: 'This formula gives a smoothing amount that stays the same on slow and fast screens, because it uses the time since the last frame.' },
    { id: 'f-sky-lerp', mod: 'sky', lines: ['cam.k += (camT.k - cam.k) * ___;'], ans: ['a'], hint: 'The smoothing amount from the line above.', why: 'Each frame the camera moves a fraction (a) of the remaining distance. It slows as it gets close, which feels smooth.' },
    { id: 'f-gate-clip', mod: 'gate', lines: ["shard.style.___ = 'polygon(10% 0%, 50% 40%, 0% 30%)';"], ans: ['clipPath', 'clip-path'], hint: 'It cuts an element into a shape.', why: 'clip-path hides everything outside the polygon, so a full-screen div becomes a triangle shard.' },
    { id: 'f-gate-add', mod: 'gate', lines: ["shards.forEach(function (s) { s.classList.___('fly'); });"], ans: ['add'], hint: 'The opposite of remove.', why: 'Adding the class "fly" is the trigger. The CSS animation rule that targets .fly then plays.' },
    { id: 'f-views-r', mod: 'views', lines: ['var R = { today: renderToday, code: renderCode };', 'open: function (name) {', '  R[___](wrap);', '}'], ans: ['name'], hint: 'The parameter of open().', why: 'R[name] looks up the right builder function and the (wrap) calls it. That is the whole router.' },
    { id: 'f-app-esc', mod: 'app', lines: ["window.addEventListener('keydown', function (e) {", "  if (e.key === '___') MV.go.closePanel();", '});'], ans: ['Escape'], hint: 'The key on the top-left of the keyboard.', why: 'e.key gives the key name as text. "Escape" is how the browser names the Esc key.' },
    { id: 'f-state-emit', mod: 'state', lines: ['MV.store.set(KD, Object.keys(done));', "MV.___('progress');"], ans: ['emit'], hint: 'Announce an event to anyone listening.', why: 'emit tells every listener (the sky, the Progress tab) that progress changed, without state.js knowing who they are.' },
    { id: 'f-html-inert', mod: 'html', lines: ['<aside class="panel" id="panel" ___></aside>'], ans: ['inert'], hint: 'It makes an element unreachable by keyboard.', why: 'While the panel is closed, inert stops Tab and screen readers from entering it. Opening the panel sets panel.inert = false.' }
  ];

  var ORDER = [
    { id: 'o-util-get', mod: 'util', title: 'Reading a saved value safely', lines: ['try {', '  var v = localStorage.getItem(k);', '  if (v !== null) return JSON.parse(v);', '} catch (e) {}', 'return mem.hasOwnProperty(k) ? mem[k] : d;'], why: 'Try the real storage first. If it fails or is empty, fall back to the memory copy, then the default.' },
    { id: 'o-sky-loop', mod: 'sky', title: 'One frame of the animation loop', lines: ['var dt = (ts - last) / 1000;', 'var a = 1 - Math.exp(-dt * 5.5);', 'cam.k += (camT.k - cam.k) * a;', 'draw();', 'requestAnimationFrame(frame);'], why: 'Measure time, work out the smoothing, move the camera, paint, then ask for the next frame.' },
    { id: 'o-sky-glow', mod: 'sky', title: 'Making a glow sprite', lines: ["var c = document.createElement('canvas');", "var g = c.getContext('2d');", 'var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);', "gr.addColorStop(0, 'rgba(255,255,255,1)');", 'g.fillStyle = gr;', 'g.fillRect(0, 0, 128, 128);', 'return c;'], why: 'Create a canvas, get its drawing tool, build a gradient, add colour stops, paint it, then return it for reuse.' },
    { id: 'o-gate-shard', mod: 'gate', title: 'Creating one shard', lines: ["var s = document.createElement('div');", "s.className = 'shard';", "s.style.clipPath = 'polygon(' + pts + ')';", "s.style.setProperty('--x', dx + 'px');", 'host.appendChild(s);', "s.classList.add('fly');"], why: 'Create it, shape it, give it its own numbers, put it on the page, and only then start the animation.' },
    { id: 'o-util-mod', mod: 'util', title: 'The module pattern', lines: ['window.MV = window.MV || {};', '(function (MV) {', "  'use strict';", '  MV.hello = function () { return 1; };', '})(window.MV);'], why: 'Make sure the namespace exists, open a private scope, add to the namespace, then close and call the scope with it.' },
    { id: 'o-panel-open', mod: 'panel', title: 'Opening the side panel', lines: ['panel.inert = false;', "panel.classList.add('open');", 'panel.scrollTop = 0;', 'MV.go.sync();', 'requestAnimationFrame(function () { h.focus(); });'], why: 'Make it reachable, start the slide, reset scroll, sync the map, then move focus after the next paint.' }
  ];

  var EXPLAIN = [
    { id: 'e-store', mod: 'util', q: 'MV.store wraps localStorage in try/catch and also keeps a copy in memory. Why?', model: 'Storage can be blocked or throw an error (private windows, full disk, blocked site data). The try/catch stops the site crashing, and the memory copy means it still works for that visit, just without saving.', keys: [['it can fail / be blocked / throws an error', /block|throw|fail|error|crash|private|disabled|unavailable/i], ['a fallback copy in memory', /memory|mem\b|fallback|backup|copy/i]] },
    { id: 'e-text', mod: 'util', q: 'Why does el() use textContent instead of innerHTML for text?', model: 'textContent inserts plain text, so anything a person types (even HTML or a script tag) is shown as text and never runs. innerHTML would parse it as real HTML, which allows code injection.', keys: [['it is plain text / not parsed as HTML', /plain|text only|not (parsed|html)|literal|as text/i], ['prevents injection / scripts running', /inject|script|xss|run|execut|attack|safe|secur/i]] },
    { id: 'e-css', mod: 'css', q: 'One @keyframes rule makes about a hundred shards fly in different directions. How?', model: 'The keyframes read CSS custom properties (--x, --y, --r). JavaScript sets different values of those on each shard, so the same animation produces a different path for each one.', keys: [['keyframes use custom properties / variables', /variable|custom propert|--x|var\(/i], ['JavaScript sets different values per shard', /javascript|js|each (shard|one|piece)|per (shard|piece)|different (value|number)|random/i]] },
    { id: 'e-glow', mod: 'sky', q: 'Why does the sky make a glow sprite once and stamp it, instead of building a gradient for every star every frame?', model: 'Creating gradients is comparatively expensive. Preparing one sprite and copying it with drawImage is much faster, which keeps the animation smooth at about 60 frames a second.', keys: [['building it each frame is slow / expensive', /slow|expensive|performance|cost|heavy|lag|fast|efficien/i], ['reuse / stamp / drawImage once made', /reuse|once|stamp|copy|drawimage|sprite|cache|prepare/i]] },
    { id: 'e-lerp', mod: 'sky', q: 'What does a = 1 - Math.exp(-dt * k) do, and why not just use a fixed 0.1 every frame?', model: 'It gives a smoothing amount based on the time since the last frame, so the camera eases at the same speed on slow and fast screens. A fixed 0.1 per frame would move faster on a 144 Hz display than a 60 Hz one.', keys: [['depends on time between frames (dt)', /\bdt\b|time|delta|elapsed|since/i], ['same on any screen / frame rate', /frame ?rate|refresh|hz|any screen|every screen|consistent|same speed|device|fps/i]] },
    { id: 'e-iife', mod: 'util', q: 'What is the point of wrapping each file in a function and attaching things to window.MV?', model: 'The function keeps variables private so files do not clash or leak onto the global page. Only what is attached to MV is shared, so MV acts as one namespace all files use.', keys: [['private scope / avoids clashes or globals', /private|scope|leak|clash|global|conflict|pollut|hidden/i], ['one shared namespace object', /namespace|shared|share|\bMV\b|one object|public/i]] },
    { id: 'e-regex', mod: 'state', q: 'state.js checks saved keys with the regex /^[0-7]-[0-5]$/ when loading. Why not trust what is in storage?', model: 'Stored data can be corrupted, out of date or edited by hand. Validating its shape means bad entries are ignored instead of breaking the app.', keys: [['data may be corrupted / edited / old', /corrupt|edit|old|bad|wrong|invalid|tamper|unexpected|changed/i], ['ignore bad entries so it does not break', /ignore|break|crash|skip|safe|valid|filter|reject/i]] },
    { id: 'e-gate', mod: 'gate', q: 'In the shatter, why does each shard get a delay based on its distance from the centre?', model: 'So the break ripples outwards from the middle instead of everything moving at once. It makes the effect look like a crack spreading through glass.', keys: [['ripple / spreads outward from the centre', /ripple|spread|outward|centre|center|wave|radiat|middle/i], ['not all at once / looks natural', /once|same time|natural|realistic|glass|crack|effect|stagger/i]] }
  ];

  var TECHQ = [
    { id: 't-draw', mod: 'sky', line: 'ctx.drawImage(sprite, x, y, w, h);', tok: 'drawImage', tech: 'canvas', why: 'drawImage stamps an image onto the canvas. It is part of the Canvas 2D API.' },
    { id: 't-ls', mod: 'util', line: "localStorage.setItem('mindverse-journal-v1', text);", tok: 'localStorage', tech: 'ls', why: 'localStorage saves small key-value data in the browser, which is how your progress is kept.' },
    { id: 't-raf', mod: 'sky', line: 'requestAnimationFrame(frame);', tok: 'requestAnimationFrame', tech: 'raf', why: 'It asks the browser to call frame() before the next repaint, which creates the animation loop.' },
    { id: 't-bd', mod: 'css', line: 'backdrop-filter: blur(14px);', tok: 'backdrop-filter', tech: 'css', why: 'A CSS property that blurs what is behind an element, used for the glass panels.' },
    { id: 't-dom', mod: 'util', line: "var e = document.createElement('button');", tok: 'createElement', tech: 'dom', why: 'The DOM API lets JavaScript create and change page elements.' },
    { id: 't-svg', mod: 'html', line: '<svg viewBox="0 0 24 24"><path d="M5 4h11"/></svg>', tok: '<svg', tech: 'svg', why: 'Inline SVG is vector graphics written as markup. The nav icons and moon use it.' },
    { id: 't-aria', mod: 'html', line: '<div role="dialog" aria-modal="true" hidden>', tok: 'aria-modal', tech: 'aria', why: 'ARIA attributes tell assistive technology what an element is and how it behaves.' },
    { id: 't-git', mod: 'app', line: 'git push origin main', tok: 'push', tech: 'git', why: 'Git sends your commits to GitHub. Every change in this project was pushed this way.' },
    { id: 't-pw', mod: 'app', line: "await page.screenshot({ path: 'check.png' });", tok: 'screenshot', tech: 'pw', why: 'Playwright drives a real headless browser from a script, including taking screenshots to check the result.' },
    { id: 't-pages', mod: 'app', line: 'Settings > Pages > Deploy from branch: main / (root)', tok: 'Pages', tech: 'pages', why: 'GitHub Pages serves the files in your repository as a live website.' },
    { id: 't-fonts', mod: 'html', line: '<link href="https://fonts.googleapis.com/css2?family=Manrope" rel="stylesheet">', tok: 'fonts.googleapis.com', tech: 'fonts', why: 'Google Fonts serves free web fonts through a link tag like this.' },
    { id: 't-ctx', mod: 'sky', line: "var g = canvas.getContext('2d');", tok: 'getContext', tech: 'canvas', why: 'getContext gives you the drawing tool for a canvas. The 2D version is the Canvas 2D API.' }
  ];

  /* ---------- the bank ---------- */
  var BANK = null;
  function bank() {
    if (BANK) return BANK;
    BANK = [];
    var mods = L().MODS, pool = [];
    mods.forEach(function (m) { m.snips.forEach(function (sn, si) { sn.steps.forEach(function (st, i) { pool.push({ mod: m.id, sn: si, text: first(st[1]) }); }); }); });
    mods.forEach(function (m) {
      m.snips.forEach(function (sn, si) {
        sn.steps.forEach(function (st, i) {
          BANK.push({ id: 'mc-' + m.id + '-' + si + '-' + (i + 1), type: 'mc', mod: m.id, snip: sn, snipIdx: si, step: i + 1, title: st[0], desc: st[1], correct: first(st[1]), pool: pool, label: m.file + ': ' + st[0] });
        });
      });
    });
    FILL.forEach(function (q) { BANK.push({ id: q.id, type: 'fill', mod: q.mod, q: q, label: 'Fill in: ' + q.ans[0] }); });
    ORDER.forEach(function (q) { BANK.push({ id: q.id, type: 'order', mod: q.mod, q: q, label: 'Order: ' + q.title }); });
    EXPLAIN.forEach(function (q) { BANK.push({ id: q.id, type: 'explain', mod: q.mod, q: q, label: 'Explain: ' + q.q.slice(0, 48) + '...' }); });
    TECHQ.forEach(function (q) { BANK.push({ id: q.id, type: 'tech', mod: q.mod, q: q, label: 'Tech: ' + q.tok }); });
    return BANK;
  }

  var TYPE_NAME = { mc: 'What does it do?', tech: 'Spot the tech', fill: 'Fill the blank', order: 'Put in order', explain: 'Explain it' };
  var MODES = [['mixed', 'Mixed'], ['mc', 'What does it do?'], ['tech', 'Spot the tech'], ['fill', 'Fill the blank'], ['order', 'Put in order'], ['explain', 'Explain it'], ['weak', 'Weak spots']];

  /* ---------- shared bits ---------- */
  function codeEl(snip, step) {
    var pre = el('pre', { class: 'lrn-code pq-code', 'aria-label': 'Code excerpt' });
    snip.code.forEach(function (l, i) {
      var cls = 'cl' + (step ? (l.s === step ? ' on' : ' off') : '');
      var ln = el('span', { class: cls }, [el('span', { class: 'ln', text: String(i + 1), 'aria-hidden': 'true' })]);
      var cc = el('span', { class: 'cc' });
      var nodes = L().highlight(l.t, snip.lang, function () {});
      if (!nodes.length) nodes = [document.createTextNode(' ')];
      nodes.forEach(function (n) { cc.appendChild(n); });
      ln.appendChild(cc); pre.appendChild(ln);
    });
    return pre;
  }
  function plainLines(lines, lang, blankIdx, blankNode) {
    var pre = el('pre', { class: 'lrn-code pq-code', 'aria-label': 'Code excerpt' });
    lines.forEach(function (t, i) {
      var ln = el('span', { class: 'cl' + (blankIdx === i ? ' on' : '') }, [el('span', { class: 'ln', text: String(i + 1), 'aria-hidden': 'true' })]);
      var cc = el('span', { class: 'cc' });
      if (blankIdx === i && blankNode) {
        var parts = t.split('___');
        L().highlight(parts[0], lang, function () {}).forEach(function (n) { cc.appendChild(n); });
        cc.appendChild(blankNode);
        L().highlight(parts[1] || '', lang, function () {}).forEach(function (n) { cc.appendChild(n); });
      } else {
        var nodes = L().highlight(t, lang, function () {});
        if (!nodes.length) nodes = [document.createTextNode(' ')];
        nodes.forEach(function (n) { cc.appendChild(n); });
      }
      ln.appendChild(cc); pre.appendChild(ln);
    });
    return pre;
  }
  function btn(text, on, cls) { return el('button', { type: 'button', class: 'btn small ' + (cls || ''), text: text, onclick: on }); }
  function ask(text) { return el('p', { class: 'pq-ask', text: text }); }

  /* ---------- question types ---------- */
  var TYPES = {
    mc: function (b, q, done) {
      b.appendChild(ask('What does the highlighted part do?'));
      b.appendChild(codeEl(q.snip, q.step));
      var same = q.pool.filter(function (p) { return p.mod === q.mod && p.text !== q.correct; });
      var other = q.pool.filter(function (p) { return p.mod !== q.mod && p.text !== q.correct; });
      var seen = {}; seen[q.correct] = 1;
      var ds = [];
      shuffle(same).concat(shuffle(other)).forEach(function (p) { if (ds.length < 3 && !seen[p.text]) { seen[p.text] = 1; ds.push(p.text); } });
      var opts = shuffle([q.correct].concat(ds)), list = el('div', { class: 'pq-opts', role: 'group', 'aria-label': 'Answers' }), bs = [];
      opts.forEach(function (t, i) {
        var o = el('button', { type: 'button', class: 'pq-opt' }, [el('span', { class: 'pq-k', text: 'ABCD'.charAt(i) }), el('span', { class: 'pq-t', text: t })]);
        o.addEventListener('click', function () {
          bs.forEach(function (x, j) {
            x.disabled = true;
            if (opts[j] === q.correct) { x.classList.add('right'); x.querySelector('.pq-k').textContent = '✓'; }
            else if (x === o) { x.classList.add('wrong'); x.querySelector('.pq-k').textContent = '✗'; }
          });
          done(t === q.correct, q.title + '. ' + q.desc);
        });
        list.appendChild(o); bs.push(o);
      });
      b.appendChild(list);
    },

    tech: function (b, q, done) {
      var Q = q.q, TB = L().TBY;
      b.appendChild(ask('Which technology does the highlighted part belong to?'));
      var i = Q.line.indexOf(Q.tok), pre = el('pre', { class: 'lrn-code pq-code' });
      var ln = el('span', { class: 'cl on' }, [el('span', { class: 'ln', text: '1', 'aria-hidden': 'true' }), el('span', { class: 'cc' }, [document.createTextNode(Q.line.slice(0, i)), el('span', { class: 'pq-tok', text: Q.tok }), document.createTextNode(Q.line.slice(i + Q.tok.length))])]);
      pre.appendChild(ln); b.appendChild(pre);
      var ids = shuffle(L().TECH.filter(function (t) { return t.id !== Q.tech; })).slice(0, 3).map(function (t) { return t.id; });
      var opts = shuffle([Q.tech].concat(ids)), list = el('div', { class: 'pq-opts two', role: 'group' }), bs = [];
      opts.forEach(function (id, k) {
        var o = el('button', { type: 'button', class: 'pq-opt' }, [el('span', { class: 'pq-k', text: 'ABCD'.charAt(k) }), el('span', { class: 'pq-t', text: TB[id].n })]);
        o.addEventListener('click', function () {
          bs.forEach(function (x, j) { x.disabled = true; if (opts[j] === Q.tech) { x.classList.add('right'); x.querySelector('.pq-k').textContent = '✓'; } else if (x === o) { x.classList.add('wrong'); x.querySelector('.pq-k').textContent = '✗'; } });
          done(id === Q.tech, TB[Q.tech].n + '. ' + Q.why);
        });
        list.appendChild(o); bs.push(o);
      });
      b.appendChild(list);
    },

    fill: function (b, q, done) {
      var Q = q.q, bi = 0, hinted = false, finished = false;
      Q.lines.forEach(function (t, i) { if (t.indexOf('___') >= 0) bi = i; });
      b.appendChild(ask('Type the missing piece of code.'));
      var input = el('input', { type: 'text', class: 'pq-in', 'aria-label': 'Your answer', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', size: Math.max(5, Q.ans[0].length + 2) });
      b.appendChild(plainLines(Q.lines, 'js', bi, input));
      var msg = el('p', { class: 'pq-hint', 'aria-live': 'polite' });
      function check(giveUp) {
        if (finished) return;
        var v = norm(input.value);
        if (!giveUp && !v) { msg.textContent = 'Type something first. A guess is fine, that is how you learn it.'; input.focus(); return; }
        finished = true; input.disabled = true; row.hidden = true;
        var ok = !giveUp && Q.ans.some(function (a) { return norm(a) === v; });
        input.classList.add(ok ? 'right' : 'wrong');
        var tail = Q.why + (ok ? '' : ' The answer was: ' + Q.ans[0]);
        if (ok && hinted) { mark(q.id, false); done(true, 'Correct, with a hint. It will come back for another go. ' + tail, true); }
        else done(ok, tail);
      }
      var row = el('div', { class: 'ld-row' }, [
        btn('Check', function () { check(false); }, 'solid'),
        btn('Hint', function () { hinted = true; msg.textContent = 'Hint: ' + Q.hint + ' It has ' + Q.ans[0].length + ' letters and starts with "' + Q.ans[0].charAt(0) + '".'; }),
        btn('I give up', function () { check(true); })
      ]);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') check(false); e.stopPropagation(); });
      b.appendChild(row); b.appendChild(msg);
      setTimeout(function () { input.focus(); }, 30);
    },

    order: function (b, q, done) {
      var Q = q.q, items = [], k;
      do { items = shuffle(Q.lines.map(function (t, i) { return { t: t, i: i }; })); k = items.every(function (x, j) { return x.i === j; }); } while (k);
      var picked = [], finished = false;
      b.appendChild(ask('Put these lines in the order they should run: ' + Q.title + '.'));
      var pool = el('div', { class: 'pq-pool', role: 'group', 'aria-label': 'Lines to place' }), seq = el('ol', { class: 'pq-seq', 'aria-label': 'Your order' }), msg = el('p', { class: 'pq-hint', 'aria-live': 'polite' });
      var pb = items.map(function (it) {
        var o = el('button', { type: 'button', class: 'pq-line', text: it.t });
        o.addEventListener('click', function () { if (finished || o.disabled) return; picked.push(it); o.disabled = true; paint(); });
        pool.appendChild(o); return o;
      });
      function paint() {
        seq.textContent = '';
        picked.forEach(function (it, n) { seq.appendChild(el('li', { class: 'pq-sl' }, [el('code', { text: it.t })])); });
        for (var n = picked.length; n < Q.lines.length; n++) seq.appendChild(el('li', { class: 'pq-sl empty', text: 'Step ' + (n + 1) }));
        checkBtn.disabled = picked.length !== Q.lines.length; undo.disabled = !picked.length;
      }
      var checkBtn = btn('Check order', function () {
        finished = true; row.hidden = true;
        var okAll = picked.every(function (it, n) { return it.i === n; });
        seq.textContent = '';
        picked.forEach(function (it, n) { var good = it.i === n; seq.appendChild(el('li', { class: 'pq-sl ' + (good ? 'right' : 'wrong') }, [el('span', { class: 'pq-m', text: good ? '✓' : '✗' }), el('code', { text: it.t })])); });
        var fix = '';
        if (!okAll) fix = ' Correct order: ' + Q.lines.map(function (t, n) { return (n + 1) + ') ' + t.trim(); }).join('   ');
        done(okAll, Q.why + fix);
      }, 'solid');
      var undo = btn('Undo', function () { var it = picked.pop(); if (!it) return; pb[items.indexOf(it)].disabled = false; paint(); });
      var reset = btn('Reset', function () { picked = []; pb.forEach(function (o) { o.disabled = false; }); paint(); });
      var row = el('div', { class: 'ld-row' }, [checkBtn, undo, reset]);
      b.appendChild(el('p', { class: 'pq-sub', text: 'Tap the lines in order, first to last.' }));
      b.appendChild(pool); b.appendChild(el('p', { class: 'pq-sub', text: 'Your order' })); b.appendChild(seq); b.appendChild(row); b.appendChild(msg);
      paint();
    },

    explain: function (b, q, done) {
      var Q = q.q, finished = false;
      b.appendChild(ask('In your own words:'));
      b.appendChild(el('p', { class: 'pq-q', text: Q.q }));
      var ta = el('textarea', { class: 'field', rows: 4, placeholder: 'Write what you remember. Do not look it up, even a messy attempt helps you learn it.', 'aria-label': 'Your explanation' });
      ta.addEventListener('keydown', function (e) { e.stopPropagation(); });
      var msg = el('p', { class: 'pq-hint', 'aria-live': 'polite' }), reveal = el('div', { class: 'pq-reveal', hidden: true });
      var go = btn('Reveal the answer', function () {
        if (ta.value.trim().length < 12) { msg.textContent = 'Write something first. Even a guess counts, that is the point.'; ta.focus(); return; }
        ta.disabled = true; go.hidden = true; msg.textContent = '';
        reveal.hidden = false;
        reveal.appendChild(el('p', { class: 'pq-sub', text: 'Model answer' }));
        reveal.appendChild(el('p', { class: 'pq-model', text: Q.model }));
        reveal.appendChild(el('p', { class: 'pq-sub', text: 'Did your answer include these ideas?' }));
        var ul = el('ul', { class: 'pq-keys' });
        Q.keys.forEach(function (k) { var hit = k[1].test(ta.value); ul.appendChild(el('li', { class: hit ? 'right' : 'miss' }, [el('span', { class: 'pq-m', text: hit ? '✓' : '○' }), document.createTextNode(k[0] + (hit ? '' : ' (not spotted)'))])); });
        reveal.appendChild(ul);
        reveal.appendChild(el('p', { class: 'pq-sub', text: 'Be honest. How did you do?' }));
        reveal.appendChild(el('div', { class: 'ld-row' }, [
          btn('I got it', function () { if (finished) return; finished = true; reveal.querySelector('.ld-row').hidden = true; done(true, 'Nice. Explaining it yourself is the strongest kind of recall.'); }, 'solid'),
          btn('Not yet', function () { if (finished) return; finished = true; reveal.querySelector('.ld-row').hidden = true; done(false, 'No problem. This one will come back. Read the model answer again, then try to say it without looking.'); })
        ]));
      }, 'solid');
      b.appendChild(ta); b.appendChild(el('div', { class: 'ld-row' }, [go])); b.appendChild(msg); b.appendChild(reveal);
      setTimeout(function () { ta.focus(); }, 30);
    }
  };

  /* ---------- session ---------- */
  function pickQuestions(scope, mode, n) {
    var r = rec(), all = bank().filter(function (q) { return scope === 'all' || q.mod === scope; });
    if (mode !== 'mixed' && mode !== 'weak') all = all.filter(function (q) { return q.type === mode; });
    if (mode === 'weak') all = all.filter(function (q) { var o = r[q.id]; return !o || o.l === 0; });
    function ranked(list) { return shuffle(list).sort(function (a, b) { return priority(b.id, r) - priority(a.id, r); }); }
    if (mode !== 'mixed') return ranked(all).slice(0, n);
    var groups = {}; ['mc', 'fill', 'order', 'explain', 'tech'].forEach(function (t) { groups[t] = ranked(all.filter(function (q) { return q.type === t; })); });
    var out = [], order = ['mc', 'fill', 'tech', 'order', 'explain'], guard = 0;
    while (out.length < n && guard++ < 100) {
      var any = false;
      order.forEach(function (t) { if (out.length < n && groups[t].length) { out.push(groups[t].shift()); any = true; } });
      if (!any) break;
    }
    return shuffle(out);
  }

  function session(area, qs, ctl) {
    var i = 0, score = 0, results = [], streak = 0, best = 0;
    var shell = el('div', { class: 'pq' }), top = el('div', { class: 'pq-top' }), bar = el('div', { class: 'pq-bar' }, [el('i')]), count = el('span', { class: 'pq-count' }), sc = el('span', { class: 'pq-score' });
    var quit = btn('Quit', function () { ctl.menu(); });
    top.appendChild(quit); top.appendChild(count); top.appendChild(sc);
    var badge = el('p', { class: 'pq-badge' }), body = el('div', { class: 'pq-body', 'aria-live': 'off' });
    shell.appendChild(top); shell.appendChild(bar); shell.appendChild(badge); shell.appendChild(body);
    area.textContent = ''; area.appendChild(shell);

    function head() { count.textContent = 'Question ' + Math.min(i + 1, qs.length) + ' of ' + qs.length; sc.textContent = 'Score ' + score + (streak > 1 ? '   Streak ' + streak : ''); bar.firstChild.style.width = (i / qs.length * 100) + '%'; }
    function show() {
      if (i >= qs.length) return summary();
      var q = qs[i]; head(); body.textContent = '';
      badge.textContent = TYPE_NAME[q.type] + '  ·  ' + (L().MODS.filter(function (m) { return m.id === q.mod; })[0] || {}).file;
      TYPES[q.type](body, q, function (ok, why, alreadyMarked) {
        if (!alreadyMarked) mark(q.id, ok);
        if (ok) { score++; streak++; best = Math.max(best, streak); } else streak = 0;
        results.push({ q: q, ok: ok });
        var fb = el('div', { class: 'pq-fb ' + (ok ? 'right' : 'wrong'), role: 'status' }, [
          el('strong', { text: (ok ? '✓ Correct' : '✗ Not quite') }),
          el('p', { text: why })
        ]);
        var nx = btn(i + 1 >= qs.length ? 'See results' : 'Next question', function () { i++; show(); }, 'solid');
        var row = el('div', { class: 'ld-row' }, [nx, btn('Show in Learn tab', function () { ctl.learn(q.mod); })]);
        fb.appendChild(row); body.appendChild(fb); head();
        setTimeout(function () { nx.focus({ preventScroll: true }); fb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 40);
      });
    }
    function summary() {
      bar.firstChild.style.width = '100%'; count.textContent = 'Finished'; sc.textContent = '';
      badge.textContent = ''; body.textContent = '';
      var pct = Math.round(score / qs.length * 100);
      var msg = pct === 100 ? 'Perfect. You really know this section.' : pct >= 70 ? 'Strong. A little more on the ones you missed.' : pct >= 40 ? 'Getting there. Missed ones come back sooner, so just keep going.' : 'A good start. The first pass is just meeting the ideas. Do another round tomorrow.';
      body.appendChild(el('div', { class: 'pq-sum' }, [el('p', { class: 'pq-big', text: score + ' / ' + qs.length }), el('p', { text: msg }), best > 1 ? el('p', { class: 'pq-sub', text: 'Best streak: ' + best }) : null]));
      var ul = el('ul', { class: 'pq-res' });
      results.forEach(function (r) { ul.appendChild(el('li', { class: r.ok ? 'right' : 'wrong' }, [el('span', { class: 'pq-m', text: r.ok ? '✓' : '✗' }), el('span', { text: r.q.label }), r.ok ? null : el('button', { type: 'button', class: 'lt-file', text: 'Review', onclick: function () { ctl.learn(r.q.mod); } })])); });
      body.appendChild(ul);
      var missed = results.filter(function (r) { return !r.ok; }).map(function (r) { return r.q; });
      var row = el('div', { class: 'ld-row' }, [btn('Play again', function () { ctl.again(); }, 'solid')]);
      if (missed.length) row.appendChild(btn('Retry the ones I missed', function () { session(area, shuffle(missed), ctl); }));
      row.appendChild(btn('Back to menu', function () { ctl.menu(); }));
      body.appendChild(row);
    }
    show();
  }

  /* ---------- menu ---------- */
  function render(area, nav) {
    var cfg = { scope: 'all', mode: 'mixed', n: 8 };
    function menu() {
      area.textContent = '';
      var r = rec(), B = bank(), mods = L().MODS;
      var total = B.length, got = B.filter(function (q) { return mastered(q.id, r); }).length, tried = B.filter(function (q) { return r[q.id]; }).length;
      area.appendChild(el('h3', { class: 'psub', text: 'Practice' }));
      area.appendChild(el('p', { class: 'fine', text: 'Pulling an answer out of your head is what makes it stick. Reading again feels easy but teaches less. Questions you miss come back sooner. Your progress is saved in this browser.' }));
      var stats = el('div', { class: 'pq-stats' }, [
        el('div', null, [el('strong', { text: String(got) }), el('span', { text: 'of ' + total + ' mastered' })]),
        el('div', null, [el('strong', { text: String(tried) }), el('span', { text: 'attempted' })]),
        el('div', null, [el('strong', { text: String(B.filter(function (q) { return r[q.id] && r[q.id].l === 0; }).length) }), el('span', { text: 'weak spots' })])
      ]);
      area.appendChild(stats);

      function chips(title, items, key, fmt) {
        area.appendChild(el('p', { class: 'pq-sub', text: title }));
        var wrap = el('div', { class: 'pq-chips', role: 'group', 'aria-label': title });
        items.forEach(function (it) {
          var b = el('button', { type: 'button', class: 'pq-chip' + (cfg[key] === it[0] ? ' on' : ''), text: it[1], 'aria-pressed': cfg[key] === it[0] ? 'true' : 'false' });
          b.addEventListener('click', function () { cfg[key] = it[0]; menu(); });
          wrap.appendChild(b);
        });
        area.appendChild(wrap);
      }
      chips('Which file?', [['all', 'Everything']].concat(mods.map(function (m) { return [m.id, m.file.replace('js/', '').replace('css/', '')]; })), 'scope');
      chips('Which game?', MODES, 'mode');
      chips('How many questions?', [[5, '5'], [8, '8'], [12, '12']], 'n');

      var avail = pickQuestions(cfg.scope, cfg.mode, 999).length;
      var go = btn('Start', function () { run(); }, 'solid');
      go.disabled = !avail;
      area.appendChild(el('div', { class: 'ld-row pq-start' }, [go, el('span', { class: 'pq-sub', text: avail ? avail + ' question' + (avail === 1 ? '' : 's') + ' available' + (cfg.mode === 'weak' ? '' : '. Unseen and missed ones come first.') : (cfg.mode === 'weak' ? 'No weak spots here yet. Nice. Try Mixed.' : 'No questions of that kind for this file yet. Try Mixed or Everything.') })]));

      area.appendChild(el('p', { class: 'pq-sub', text: 'Mastery by file' }));
      var ml = el('ul', { class: 'pq-mastery' });
      mods.forEach(function (m) {
        var qs = B.filter(function (q) { return q.mod === m.id; }), g = qs.filter(function (q) { return mastered(q.id, r); }).length;
        ml.appendChild(el('li', null, [el('span', { class: 'pq-mf', text: m.file }), el('span', { class: 'pq-mb', role: 'img', 'aria-label': g + ' of ' + qs.length + ' mastered' }, [el('i', { style: 'width:' + (qs.length ? g / qs.length * 100 : 0) + '%' })]), el('span', { class: 'pq-mn', text: g + '/' + qs.length })]));
      });
      area.appendChild(ml);

      var reset = btn('Reset my practice progress', function () {
        if (reset.getAttribute('data-sure')) { MV.store.set(KEY, {}); menu(); }
        else { reset.setAttribute('data-sure', '1'); reset.textContent = 'Tap again to confirm'; }
      });
      area.appendChild(el('div', { class: 'ld-row' }, [reset]));
    }
    function run() {
      var qs = pickQuestions(cfg.scope, cfg.mode, cfg.n);
      if (!qs.length) return menu();
      session(area, qs, { menu: menu, learn: nav.learn, again: run });
    }
    menu();
  }

  MV.practice = { render: render, bank: bank };
})(window.MV);
