/* The Code tab: an interactive tour of how this site is built. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var el = MV.el;

  /* ---------- tech stack ---------- */
  var TECH = [
    { id: 'html', n: 'HTML5', c: '#ff9fb2', what: 'The skeleton of the page. Every button, panel and dialog starts life as an HTML element.', here: 'One <main> holds every layer. Real <button>s and <dialog>-style roles make it usable by keyboard and screen reader.' },
    { id: 'css', n: 'CSS3', c: '#7aa8ff', what: 'Styling and animation. Custom properties (variables), gradients, clip-path, backdrop-filter and @keyframes do the visual work.', here: 'The glass panels, the colour of each constellation (one variable, --c) and the shatter animation are all CSS.' },
    { id: 'js', n: 'Vanilla JavaScript', c: '#f6dc94', what: 'The programming language of the browser. "Vanilla" means no framework (no React, no jQuery), just the language itself.', here: 'Each file is a small module on a shared object called window.MV. Plain ES5 style so it runs everywhere.' },
    { id: 'dom', n: 'DOM API', c: '#86e4d6', what: 'The set of browser functions that let JavaScript create, change and listen to page elements.', here: 'createElement, addEventListener, classList and textContent build the panels, lessons and tabs on the fly.' },
    { id: 'canvas', n: 'Canvas 2D API', c: '#b79dff', what: 'A blank pixel surface you draw on with code: lines, circles, gradients, images.', here: 'The whole constellation map, the glowing stars and the twinkling background are drawn on one <canvas>.' },
    { id: 'raf', n: 'requestAnimationFrame', c: '#f2a6d4', what: 'Asks the browser to call your function right before the next screen repaint, about 60 times a second.', here: 'It runs the sky loop: ease the camera, redraw every star, repeat.' },
    { id: 'ls', n: 'localStorage', c: '#b9e6ff', what: 'A small key-value store inside the browser. Survives refreshes and closing the tab.', here: 'Your lit stars, journal, pauses and 30-day progress are saved here. No server and no account, so it stays on your device.' },
    { id: 'svg', n: 'Inline SVG', c: '#c9bff5', what: 'Vector graphics written as markup. Sharp at any size and styleable with CSS.', here: 'The nav icons, crescent moon and the daily progress ring are SVG.' },
    { id: 'aria', n: 'ARIA and accessibility', c: '#9be7b0', what: 'Attributes (role, aria-label, inert) and habits (focus management, reduced motion) that make the site work for everyone.', here: 'Dialogs trap focus, the panel is inert while closed, and animations calm down if your system asks for less motion.' },
    { id: 'fonts', n: 'Google Fonts', c: '#ffc79a', what: 'Free web fonts loaded by a link tag.', here: 'Cormorant Garamond for headings, Manrope for reading, IBM Plex Mono for small labels.' },
    { id: 'git', n: 'Git and GitHub', c: '#ff9f8a', what: 'Git records every version of your files. GitHub stores the repository online.', here: 'Every change here is a commit pushed to the mindverse repository, so you can roll back any step.' },
    { id: 'pages', n: 'GitHub Pages', c: '#a5f0d0', what: 'Free static hosting straight from a repository.', here: 'index.html at the repo root is a single-file bundle, so Pages can serve the site with no build step.' },
    { id: 'pw', n: 'Playwright', c: '#8fd3ff', what: 'A tool that drives a real headless browser from a script: click, wait, take screenshots, read errors.', here: 'After each change a script opens the site, clicks through it and checks for errors before anything is pushed.' },
    { id: 'ai', n: 'Claude Code', c: '#e6b8ff', what: 'An AI coding assistant that reads and edits files, runs commands and tests, working from plain-English requests.', here: 'This whole site was vibe coded: you described it, Claude wrote and tested the code.' }
  ];
  var TBY = {}; TECH.forEach(function (t) { TBY[t.id] = t; });

  /* identifier -> tech, so real API names inside code get highlighted */
  var API = [
    ['canvas', /^(ctx|getContext|createRadialGradient|addColorStop|drawImage|globalCompositeOperation|fillRect|fillStyle|beginPath|quadraticCurveTo|arc|moveTo|lineTo|globalAlpha)$/],
    ['raf', /^requestAnimationFrame$/],
    ['ls', /^(localStorage|getItem|setItem)$/],
    ['dom', /^(document|addEventListener|querySelector|querySelectorAll|getElementById|createElement|appendChild|classList|setAttribute|textContent|setProperty|className|focus)$/],
    ['aria', /^(aria-[\w-]+|role|inert|hidden)$/],
    ['css', /^(@keyframes|@media|clip-path|clipPath|backdrop-filter|--[\w-]+|color-mix|conic-gradient|radial-gradient|linear-gradient|translate3d|animation|transition)$/],
    ['svg', /^svg$/]
  ];
  function apiFor(txt) {
    var t = txt.replace(/^<\/?/, '');
    for (var i = 0; i < API.length; i++) if (API[i][1].test(t)) return API[i][0];
    return null;
  }

  /* ---------- tiny syntax highlighter ---------- */
  var RE = {
    js: { re: /(\/\*[\s\S]*?\*\/|\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*")|\b(var|function|return|if|else|for|new|true|false|null|this|typeof|in)\b|(\b\d+\.?\d*\b)|([A-Za-z_$][\w$]*)/g, cls: ['c', 's', 'k', 'n', 'i'] },
    css: { re: /(\/\*[\s\S]*?\*\/)|('(?:[^'\\]|\\.)*')|(@[\w-]+)|(--[\w-]+|[a-z-]+(?=\s*:))|(#[0-9a-fA-F]{3,8}\b|\b\d+\.?\d*(?:px|vw|vh|ms|s|deg|%)?)|([\w-]+(?=\())/g, cls: ['c', 's', 'k', 'p', 'n', 'f'] },
    html: { re: /(<!--[\s\S]*?-->)|("[^"]*")|(<\/?[\w-]+)|([\w-]+)(?==)|(\/?>)/g, cls: ['c', 's', 'k', 'p', 'k'] }
  };
  function highlight(line, lang, onTech) {
    var spec = RE[lang], re = new RegExp(spec.re.source, 'g'), out = [], last = 0, m, g;
    function plain(t) { if (t) out.push(document.createTextNode(t)); }
    while ((m = re.exec(line)) !== null) {
      if (m[0] === '') { re.lastIndex++; continue; }
      plain(line.slice(last, m.index));
      for (g = 1; g <= spec.cls.length; g++) if (m[g] !== undefined) break;
      var cls = spec.cls[g - 1], tech = cls === 'c' || cls === 's' || cls === 'n' ? null : apiFor(m[0]);
      if (lang === 'js' && cls === 'i' && !tech) cls = '';
      var sp = el('span', { class: (cls ? 't-' + cls : '') + (tech ? ' api' : '') }, [document.createTextNode(m[0])]);
      if (tech) {
        sp.style.setProperty('--tc', TBY[tech].c);
        sp.setAttribute('title', TBY[tech].n + '. Click to learn more.');
        sp.addEventListener('click', function (ev) { ev.stopPropagation(); onTech(this.getAttribute('data-t')); });
        sp.setAttribute('data-t', tech);
      }
      out.push(sp);
      last = m.index + m[0].length;
    }
    plain(line.slice(last));
    return out;
  }

  /* "3|code" -> {s:3, t:'code'}; "|code" has no step */
  function parse(src) {
    return src.split('\n').map(function (l) {
      var i = l.indexOf('|');
      return { s: i > 0 ? +l.slice(0, i) : 0, t: l.slice(i + 1) };
    });
  }

  /* ---------- the modules ---------- */
  var MODS = [
    {
      id: 'html', file: 'mindverse.html', title: 'The page structure', tech: ['html', 'aria', 'svg', 'fonts', 'dom'],
      intro: 'HTML is only the empty stage. Almost everything you see is built by JavaScript after the page loads, which keeps the file small and easy to read.',
      snips: [{
        lang: 'html', cap: 'The main layers, simplified',
        code: parse([
          '1|<main class="stage" id="stage">',
          '2|  <canvas id="sky" aria-hidden="true"></canvas>',
          '3|  <button class="hole" id="hole" type="button">',
          '3|    <span class="hole-txt">Click here</span>',
          '3|  </button>',
          '4|  <section class="view" id="view" aria-live="polite"></section>',
          '4|  <aside class="panel" id="panel" inert></aside>',
          '5|  <nav class="nav" id="nav" aria-label="Sections"></nav>',
          '6|  <div class="gate" id="gate" role="dialog" aria-modal="true" hidden>',
          '6|    ...',
          '6|  </div>',
          '|</main>',
          '7|<script src="js/util.js"><\/script>',
          '7|<script src="js/gate.js"><\/script>',
          '7|<script src="js/app.js"><\/script>'
        ].join('\n')),
        steps: [
          ['One stage', 'Everything lives inside a single positioned container. Layers (sky, labels, panel, nav, intro) stack on top of each other using CSS position and z-index.'],
          ['The canvas', 'The constellation map is not HTML at all. It is a <canvas>, a blank surface JavaScript paints on. aria-hidden tells screen readers to skip it because the stars also exist as real buttons.'],
          ['The black hole is a button', 'Using a real <button> instead of a clickable div gives you keyboard focus, Enter and Space for free, which is the accessible choice.'],
          ['Empty containers', 'The view and the side panel start empty. JavaScript fills them when you open a tab or a lesson. "inert" makes the closed panel unreachable by keyboard until it opens.'],
          ['Nav built by JS', 'The tab bar is an empty <nav>. app.js loops over a list of tabs and creates the buttons, so adding a tab (like this Code one) means adding one line of data.'],
          ['The landing gate', 'The first-visit screen is a dialog that starts with the hidden attribute. gate.js removes hidden on a first visit and the CSS handles the rest.'],
          ['Scripts load in order', 'No bundler or framework here. Each script adds to window.MV, so a file can only use what was loaded above it. That is why util.js is first and app.js (which starts everything) is last.']
        ]
      }]
    },
    {
      id: 'css', file: 'css/styles.css', title: 'Styling and animation', tech: ['css', 'fonts', 'aria'],
      intro: 'CSS variables act as design tokens. Change one value and the whole site updates. JavaScript can also set variables on a single element, which is how each constellation gets its own colour.',
      demo: 'cssvar',
      snips: [{
        lang: 'css', cap: 'Tokens, glass and the shatter animation',
        code: parse([
          '1|:root {',
          '1|  --gold: #f1deae;',
          '1|  --ink: #eeebff;',
          "1|  --font-display: 'Cormorant Garamond', Georgia, serif;",
          '|}',
          '2|.label { color: color-mix(in srgb, var(--c) 55%, #fff); }',
          '3|.nav {',
          '3|  background: var(--glass);',
          '3|  backdrop-filter: blur(14px);',
          '|}',
          '4|.shard.fly { animation: shardfly 2.8s cubic-bezier(0.45, 0, 0.7, 1) forwards; }',
          '5|@keyframes shardfly {',
          '5|  0%   { transform: none; opacity: 1; }',
          '5|  100% { transform: translate3d(var(--x), var(--y), 0) rotate(var(--r)); opacity: 0; }',
          '5|}',
          '6|@media (prefers-reduced-motion: reduce) {',
          '6|  .gate-hole { animation: none; }',
          '6|}'
        ].join('\n')),
        steps: [
          ['Design tokens', 'Custom properties start with two dashes. Define the gold once on :root and use var(--gold) everywhere. A palette change is then a one-line edit.'],
          ['A variable per element', '--c is not defined in the stylesheet. JavaScript sets it on each constellation label and the panel (element.style.setProperty). color-mix then lightens it so text stays readable.'],
          ['Frosted glass', 'backdrop-filter blurs whatever is behind an element, so the nav and panels feel like glass over the sky.'],
          ['Hooking up the animation', 'Adding the class "fly" to a shard in JavaScript is the only trigger. The CSS decides how long and what easing.'],
          ['Keyframes read variables', 'Every shard gets its own --x, --y and --r from JavaScript, so one @keyframes rule produces a hundred different flight paths.'],
          ['Respecting the user', 'Some people get motion sick. prefers-reduced-motion is a setting in their system, and this media query turns the movement off for them.']
        ]
      }]
    },
    {
      id: 'util', file: 'js/util.js', title: 'Shared helpers and saving', tech: ['js', 'dom', 'ls'],
      intro: 'The foundation. It creates the shared MV object, a safe wrapper around localStorage and a small helper for building page elements.',
      demo: 'store',
      snips: [{
        lang: 'js', cap: 'The module pattern',
        code: parse([
          '1|window.MV = window.MV || {};',
          '2|(function (MV) {',
          "2|  'use strict';",
          "3|  MV.hello = function () { return 'hi'; };",
          '4|})(window.MV);'
        ].join('\n')),
        steps: [
          ['One shared object', 'window.MV is the namespace. "|| {}" means: use it if it exists, otherwise create it. Every file does this so load order never breaks.'],
          ['A private room', 'Wrapping code in a function that runs immediately (an IIFE) keeps variables private. Nothing leaks onto the global page unless you attach it to MV.'],
          ['Publishing a function', 'Attaching to MV makes it public. Other files can now call MV.hello().'],
          ['Pass the namespace in', 'The (window.MV) at the end hands the shared object into the function as MV.']
        ]
      }, {
        lang: 'js', cap: 'Saving safely',
        code: parse([
          '1|var mem = {};',
          '2|MV.store = {',
          '2|  get: function (k, d) {',
          '3|    try {',
          '3|      var v = localStorage.getItem(k);',
          '3|      if (v !== null) return JSON.parse(v);',
          '3|    } catch (e) {}',
          '4|    return mem.hasOwnProperty(k) ? mem[k] : d;',
          '|  },',
          '5|  set: function (k, v) {',
          '5|    mem[k] = v;',
          '5|    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}',
          '|  }',
          '|};'
        ].join('\n')),
        steps: [
          ['A backup in memory', 'mem is a plain object that holds values for as long as the page is open. It is the safety net.'],
          ['One door for saving', 'The rest of the app never touches localStorage directly. It calls MV.store.get and MV.store.set, so the messy parts live in one place.'],
          ['try / catch', 'In private windows or with blocked storage, localStorage throws an error. Wrapping it means the site keeps working instead of crashing.'],
          ['Fallback and default', 'If nothing was saved, use the in-memory copy, or the default value d. This is why a brand new visitor still sees a working site.'],
          ['Saving', 'localStorage only stores text, so JSON.stringify turns objects and arrays into a string. The memory copy is updated first so it always works.']
        ]
      }, {
        lang: 'js', cap: 'Building elements',
        code: parse([
          '1|MV.el = function (tag, attrs, kids) {',
          '1|  var e = document.createElement(tag);',
          '2|  Object.keys(attrs).forEach(function (k) {',
          "2|    if (k === 'class') e.className = attrs[k];",
          "3|    else if (k === 'text') e.textContent = attrs[k];",
          "4|    else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attrs[k]);",
          '|    else e.setAttribute(k, attrs[k]);',
          '|  });',
          '5|  (kids || []).forEach(function (c) { e.appendChild(c); });',
          '|  return e;',
          '|};'
        ].join('\n')),
        steps: [
          ['Create the element', 'createElement makes an empty tag in memory. It is not on the page yet.'],
          ['Loop over attributes', 'Pass { class: "btn", text: "Go" } and each key is applied to the element.'],
          ['textContent, not innerHTML', 'Text is inserted as plain text. If someone types <script> in their journal, it shows as text and never runs. That protects against injection.'],
          ['on... means an event', 'A key like onclick becomes addEventListener("click", fn). One helper builds buttons, inputs and cards across the whole app.'],
          ['Add children', 'Nested elements are appended, so you can describe a whole card as one expression.']
        ]
      }]
    },
    {
      id: 'content', file: 'js/content.js', title: 'The content as data', tech: ['js'],
      intro: 'The 8 constellations and 48 lessons are not drawn by hand. They are data: lists of points and links. The map reads the data and draws it, so adding a lesson never needs new drawing code.',
      demo: 'cons',
      snips: [{
        lang: 'js', cap: 'One constellation',
        code: parse([
          '1|MV.CONS = [',
          "1|  { name: 'Confidence', color: '#ff9fb2',",
          '2|    pts: [[-.9,.5],[-.5,-.5],[0,.1],[.5,-.7],[.9,.4],[.1,.85]],',
          '3|    edges: [[0,1],[1,2],[2,3],[3,4],[2,5]] },',
          '|  ...',
          '|];'
        ].join('\n')),
        steps: [
          ['An array of objects', 'Each constellation has a name and a colour. The colour is the one hex code that tints its stars, lines, label and the side panel.'],
          ['Points', 'Each pair is an x and y from -1 to 1, relative to the constellation centre. Scaling them to any screen size is simple multiplication, so one dataset fits a phone and a monitor.'],
          ['Edges', 'Each pair means "draw a line between point A and point B". The numbers are positions in the pts list. Try dragging a star in the demo below.']
        ]
      }]
    },
    {
      id: 'state', file: 'js/state.js', title: 'Remembering your progress', tech: ['js', 'ls'],
      intro: 'Which stars you have lit, your journal, your 30-day days. All of it lives in this one module, which loads from storage once and saves on every change.',
      demo: 'stars',
      snips: [{
        lang: 'js', cap: 'Load, validate, save, announce (simplified)',
        code: parse([
          "1|var KD = 'mindverse-lit-v1';",
          '2|var done = {};',
          '2|(MV.store.get(KD, []) || []).forEach(function (k) {',
          '3|  if (/^[0-7]-[0-5]$/.test(k)) done[k] = 1;',
          '2|});',
          '|',
          '4|setDone: function (ci, j, v) {',
          "4|  if (v) done[ci + '-' + j] = 1; else delete done[ci + '-' + j];",
          '5|  MV.store.set(KD, Object.keys(done));',
          "6|  MV.emit('progress');",
          '4|},'
        ].join('\n')),
        steps: [
          ['A versioned key', 'The "-v1" at the end means if the data shape ever changes, a v2 key can be added without breaking anyone\'s saved progress.'],
          ['Load on startup', 'Read the saved list once and turn it into an object for fast lookups. "done[\'3-2\']" is true if star 2 of constellation 3 is lit.'],
          ['Never trust stored data', 'The regular expression only accepts keys shaped like "0-5" to "7-0". Anything corrupted or edited by hand is ignored.'],
          ['Change it', 'A star is identified as constellation-dash-star. Setting or deleting that key lights or dims the star.'],
          ['Save immediately', 'Object.keys turns the object into a simple array for storage. Saving on every change means nothing is lost if you close the tab.'],
          ['Tell everyone', 'emit is a tiny publish/subscribe system. The sky and the Progress tab listen for "progress" and redraw, without state.js knowing they exist.']
        ]
      }]
    },
    {
      id: 'sky', file: 'js/sky.js', title: 'The constellation map', tech: ['canvas', 'raf', 'js', 'dom'],
      intro: 'The most technical file. It draws thousands of shapes per second on a canvas, eases the camera smoothly, and handles zoom, drag and pinch.',
      demo: 'glow',
      snips: [{
        lang: 'js', cap: 'Pre-drawing a glow once',
        code: parse([
          '1|function makeGlow(rgb) {',
          "1|  var c = document.createElement('canvas');",
          '1|  c.width = c.height = 128;',
          "2|  var g = c.getContext('2d');",
          '2|  var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);',
          "3|  gr.addColorStop(0,    'rgba(' + rgb + ',0.95)');",
          "3|  gr.addColorStop(0.45, 'rgba(' + rgb + ',0.12)');",
          "3|  gr.addColorStop(1,    'rgba(' + rgb + ',0)');",
          '4|  g.fillStyle = gr;',
          '4|  g.fillRect(0, 0, 128, 128);',
          '5|  return c;',
          '|}'
        ].join('\n')),
        steps: [
          ['An offscreen canvas', 'A second, invisible canvas is created in memory. It is only used to prepare one soft glowing dot.'],
          ['A radial gradient', 'A gradient that starts at the centre and spreads to a radius of 64 pixels. This is the shape of the glow.'],
          ['Colour stops', 'Bright and almost opaque in the middle, then fading to fully transparent at the edge. That falloff is what makes it look like light.'],
          ['Fill it', 'Paint the gradient over the whole small canvas.'],
          ['Reuse it', 'Return the canvas. The sky stamps it many times with drawImage, which is far faster than building a gradient for every star on every frame.']
        ]
      }, {
        lang: 'js', cap: 'Light adds up',
        code: parse([
          "1|ctx.globalCompositeOperation = 'lighter';",
          '2|ctx.globalAlpha = 0.85;',
          '3|ctx.drawImage(SPR[o.c], x - o.R, y - o.R, 2 * o.R, 2 * o.R);',
          "4|ctx.globalCompositeOperation = 'source-over';"
        ].join('\n')),
        steps: [
          ['Additive blending', '"lighter" adds colours together instead of covering them, exactly like overlapping lights. Where two glows meet, they get brighter.'],
          ['Transparency', 'globalAlpha fades a stamp. The nebula orbs gently pulse by changing this number over time.'],
          ['Stamp the sprite', 'drawImage copies the prepared glow to x, y at any size. The minus o.R centres it.'],
          ['Put it back', 'Switch to the normal mode so the lines and text drawn next are not additive too.']
        ]
      }, {
        lang: 'js', cap: 'The animation loop',
        code: parse([
          '1|function frame(ts) {',
          '1|  var dt = Math.min(0.05, (ts - last) / 1000);',
          '2|  var a = 1 - Math.exp(-dt * 5.5);',
          '3|  cam.k  += (camT.k  - cam.k)  * a;',
          '3|  cam.fx += (camT.fx - cam.fx) * a;',
          '4|  draw();',
          '5|  requestAnimationFrame(frame);',
          '|}'
        ].join('\n')),
        steps: [
          ['Time since last frame', 'The browser passes a timestamp. dt is the seconds that passed, capped at 0.05 so a background tab does not cause a giant jump.'],
          ['Smoothing factor', '1 - exp(-dt * k) gives a smoothing amount that behaves the same on a 60 Hz and a 144 Hz screen. Bigger k means snappier.'],
          ['Ease toward the target', 'Each frame, the camera moves a fraction of the remaining distance to where it should be (camT). It slows as it arrives, which feels natural. This is called lerping.'],
          ['Redraw everything', 'draw() clears the canvas and paints the stars, lines and glows for this instant.'],
          ['Ask for the next frame', 'The function schedules itself again. That is the loop, and it pauses automatically when the tab is hidden.']
        ],
        demo2: 'lerp'
      }]
    },
    {
      id: 'panel', file: 'js/panel.js', title: 'The side panel', tech: ['dom', 'aria', 'raf', 'js'],
      intro: 'Opens when you click a constellation or star. It builds the 7-section lesson (Understand it, Why it matters and so on) from the content data.',
      snips: [{
        lang: 'js', cap: 'Opening the panel properly',
        code: parse([
          '1|function finish(h) {',
          '1|  panel.inert = false;',
          "2|  panel.classList.add('open');",
          '3|  panel.scrollTop = 0;',
          '4|  MV.go.sync();',
          '5|  if (h) requestAnimationFrame(function () {',
          '5|    h.focus({ preventScroll: true });',
          '5|  });',
          '|}'
        ].join('\n')),
        steps: [
          ['Make it reachable', 'While closed the panel is inert, so Tab skips it. Opening removes that.'],
          ['Trigger the slide', 'Adding the class "open" makes the CSS transition slide the panel in. JavaScript only flips a class, CSS does the animation.'],
          ['Start at the top', 'If you read a long lesson before, the new one should not appear half scrolled.'],
          ['Sync the map', 'go.sync updates which constellation is highlighted and dims the others, so the map and panel agree.'],
          ['Move focus', 'After the next paint the heading is focused, so keyboard and screen reader users land at the start of the new content.']
        ]
      }]
    },
    {
      id: 'views', file: 'js/views.js', title: 'Tabs and views', tech: ['js', 'dom'],
      intro: 'Today, Studio, Journal, Progress and this Code tab are all "views". A tiny router chooses which function builds the page.',
      demo: 'router',
      snips: [{
        lang: 'js', cap: 'A router in four lines',
        code: parse([
          '1|var R = { today: renderToday, studio: renderStudio,',
          '1|  journal: renderJournal, progress: renderProgress, code: renderCode };',
          '2|open: function (name) {',
          "3|  root.className = 'view open v-' + name;",
          "3|  root.textContent = '';",
          "4|  var wrap = el('div', { class: 'vwrap' });",
          '5|  R[name](wrap);',
          '|}'
        ].join('\n')),
        steps: [
          ['A lookup table', 'The object R maps a tab name to the function that builds that page. Functions are values in JavaScript, so they can be stored like any other data.'],
          ['One entry point', 'Every tab click ends up in open(name). Adding a new view is one entry in R plus one entry in the nav list.'],
          ['Reset the container', 'Set the class so CSS shows it, then clear whatever the previous view left behind.'],
          ['A fresh wrapper', 'A new empty div for the page to fill.'],
          ['Call the right builder', 'R[name] finds the function, and the (wrap) calls it. This very Code tab is built by one of them.']
        ]
      }]
    },
    {
      id: 'gate', file: 'js/gate.js', title: 'The black hole intro', tech: ['js', 'dom', 'css', 'aria'],
      intro: 'The landing screen: a typed message from the black hole, then a slow shatter. JavaScript builds the pieces and sets numbers, CSS animates them.',
      demo: 'type',
      snips: [{
        lang: 'js', cap: 'The typewriter',
        code: parse([
          "1|var text = LINES.join(' '), i = 0;",
          '2|function tick() {',
          '2|  i++;',
          '2|  out.textContent = text.slice(0, i);',
          '3|  var ch = text.charAt(i - 1);',
          "3|  later(tick, ch === '.' || ch === ',' ? 200 : 20);",
          '|}',
          '4|later(tick, 900);'
        ].join('\n')),
        steps: [
          ['The message', 'The lines are joined into one string. i counts how many letters are visible so far.'],
          ['One letter at a time', 'Each tick shows one more letter by slicing the string from the start up to i.'],
          ['Human rhythm', 'After a full stop or comma, wait 200 ms instead of 20 ms. Those tiny pauses are what make it feel like speech.'],
          ['Start after a beat', 'The first tick waits 900 ms so the black hole has time to appear. later() is a setTimeout that also remembers the timer so it can be cancelled when you skip.']
        ]
      }, {
        lang: 'js', cap: 'The shatter',
        code: parse([
          '1|pts[r][c] = [c / cols * 100 + jitter(), r / rows * 100 + jitter()];',
          '|',
          '2|function tri(a, b, d) {',
          "2|  var s = document.createElement('div');",
          "2|  s.className = 'shard';",
          "3|  s.style.clipPath = 'polygon(' + pct(a) + ',' + pct(b) + ',' + pct(d) + ')';",
          "4|  s.style.setProperty('--x', dx / dist * W * 0.55 + 'px');",
          "4|  s.style.setProperty('--w', dist / 70 + 's');",
          '5|  host.appendChild(s);',
          '|}',
          "6|shards.forEach(function (s) { s.classList.add('fly'); });"
        ].join('\n')),
        steps: [
          ['A wobbly grid', 'Lay a grid of points across the screen, then nudge each by a random amount. Irregular points make irregular, glass-like pieces.'],
          ['Triangles from points', 'Every grid square is split into two triangles. Each triangle becomes a full-screen div.'],
          ['clip-path cuts the shape', 'The div covers the whole screen but clip-path polygon() hides everything outside its triangle. All the pieces together look like one unbroken screen until they move.'],
          ['Per-piece numbers', 'Each shard gets a direction away from the centre (--x, --y), a spin (--r) and a delay (--w) based on its distance from the centre, so the break ripples outwards.'],
          ['Add to the page', 'Appending the pieces draws them on top, ready to go.'],
          ['Pull the trigger', 'Adding the class "fly" starts the CSS keyframes you saw earlier. JavaScript prepared everything, CSS performs it.']
        ],
        demo2: 'shatter'
      }]
    },
    {
      id: 'app', file: 'js/app.js', title: 'Wiring it all together', tech: ['js', 'dom', 'aria'],
      intro: 'The last file to load. It builds the nav, starts every module and listens for the keyboard.',
      snips: [{
        lang: 'js', cap: 'One keyboard listener, layered Escape',
        code: parse([
          "1|window.addEventListener('keydown', function (e) {",
          "2|  if (MV.gate.isOpen()) { if (e.key === 'Escape') MV.gate.skip(); return; }",
          "3|  if (e.key === 'Escape') {",
          '3|    if (MV.intro.isOpen()) MV.intro.close();',
          '3|    else if (MV.pause.isOpen()) MV.pause.close();',
          "3|    else if (S.view !== 'map') MV.go.view('map');",
          '3|    else MV.go.closePanel();',
          '|  }',
          '|});'
        ].join('\n')),
        steps: [
          ['Listen once, globally', 'A single listener on the window sees every key press, so shortcuts work no matter what is focused.'],
          ['The gate wins', 'While the landing screen is open it owns the keyboard. Escape skips it, and everything else is ignored.'],
          ['Escape peels layers', 'Escape closes the top-most thing first: welcome card, then the pause, then any tab, then the side panel. It always does the most natural "back" step.']
        ]
      }]
    }
  ];

  var FLOW = [
    ['You describe it', 'You write what you want in plain English, like "put the black hole at the top and make it say click here".'],
    ['Claude Code writes the files', 'It edits the HTML, CSS and JavaScript files in a private workspace, one small module at a time.'],
    ['Playwright tests it', 'A script opens the site in a real headless browser, clicks through it, takes screenshots and checks for errors.'],
    ['Git saves a version', 'The change is committed and pushed to GitHub, so every version stays in history and nothing is ever lost.'],
    ['It goes live', 'The same files are published as the artifact you open here, and index.html works on GitHub Pages too.']
  ];

  /* ---------- small demo helpers ---------- */
  function row(kids) { return el('div', { class: 'ld-row' }, kids); }
  function lab(text, input) { return el('label', { class: 'ld-lab' }, [el('span', { text: text }), input]); }
  function range(min, max, val, step, on) {
    var r = el('input', { type: 'range', min: min, max: max, value: val, step: step || 1 });
    r.addEventListener('input', function () { on(+r.value); });
    return r;
  }
  function btn(text, on, cls) { return el('button', { type: 'button', class: 'btn small ' + (cls || ''), text: text, onclick: on }); }
  function out(text) { return el('p', { class: 'ld-out', text: text || '' }); }

  var DEMOS = {
    cssvar: function (h) {
      var chip = el('div', { class: 'ld-chip', text: 'Self-awareness' });
      var code = el('pre', { class: 'ld-pre' });
      function set(col) {
        chip.style.setProperty('--c', col);
        code.textContent = '.ld-chip { --c: ' + col + '; }\n/* border and text read var(--c) */';
      }
      var sw = el('div', { class: 'ld-sw' });
      MV.CONS.forEach(function (c) {
        var b = el('button', { type: 'button', class: 'ld-dot', 'aria-label': c.name, title: c.name });
        b.style.background = c.color;
        b.addEventListener('click', function () { set(c.color); });
        sw.appendChild(b);
      });
      set(MV.CONS[0].color);
      h.appendChild(el('p', { class: 'ld-note', text: 'Pick a colour. JavaScript changes one variable on one element and the CSS does the rest.' }));
      h.appendChild(sw); h.appendChild(chip); h.appendChild(code);
    },

    store: function (h) {
      var KEY = 'mv.demo.note';
      var input = el('input', { type: 'text', class: 'field', placeholder: 'Type anything, then save', maxlength: 60 });
      var say = out('Saved value: ' + (MV.store.get(KEY, '') || '(nothing yet)'));
      var raw = out();
      function show() {
        var r = null;
        try { r = localStorage.getItem(KEY); } catch (e) { r = '(storage blocked, using memory fallback)'; }
        raw.textContent = 'localStorage[' + JSON.stringify(KEY) + '] = ' + (r === null ? 'null' : r);
        say.textContent = 'MV.store.get says: ' + JSON.stringify(MV.store.get(KEY, '(nothing yet)'));
      }
      h.appendChild(el('p', { class: 'ld-note', text: 'Save a value, then refresh the whole page. It is still there, because it lives in your browser.' }));
      h.appendChild(row([input, btn('Save', function () { MV.store.set(KEY, input.value); show(); }, 'solid'), btn('Clear', function () { MV.store.set(KEY, ''); try { localStorage.removeItem(KEY); } catch (e) {} input.value = ''; show(); })]));
      h.appendChild(say); h.appendChild(raw); show();
    },

    stars: function (h) {
      var KEY = 'mv.demo.stars', done = {};
      (MV.store.get(KEY, []) || []).forEach(function (k) { if (/^0-[0-5]$/.test(k)) done[k] = 1; });
      var line = el('div', { class: 'ld-stars' }), json = el('pre', { class: 'ld-pre' });
      function paint() {
        json.textContent = 'done = ' + JSON.stringify(done) + '\nMV.store.set("' + KEY + '", ' + JSON.stringify(Object.keys(done)) + ')';
        Array.prototype.forEach.call(line.children, function (b, i) { b.classList.toggle('lit', !!done['0-' + i]); b.setAttribute('aria-pressed', done['0-' + i] ? 'true' : 'false'); });
      }
      for (var i = 0; i < 6; i++) (function (i) {
        var b = el('button', { type: 'button', class: 'ld-star', 'aria-label': 'Star ' + (i + 1), text: '✦' });
        b.addEventListener('click', function () {
          if (done['0-' + i]) delete done['0-' + i]; else done['0-' + i] = 1;
          MV.store.set(KEY, Object.keys(done)); paint();
        });
        line.appendChild(b);
      })(i);
      h.appendChild(el('p', { class: 'ld-note', text: 'Light some stars. The object and the saved array update on every click. Refresh the page and they stay lit.' }));
      h.appendChild(line); h.appendChild(json); paint();
    },

    cons: function (h) {
      var sel = el('select', { class: 'field ld-sel' });
      MV.CONS.forEach(function (c, i) { sel.appendChild(el('option', { value: i, text: c.name })); });
      var cv = el('canvas', { class: 'ld-cv', width: 440, height: 300, role: 'img', 'aria-label': 'A constellation drawn from data. Drag the stars.' });
      var json = el('pre', { class: 'ld-pre' });
      var pts, drag = -1, c0, ctx = cv.getContext('2d');
      function load() { c0 = MV.CONS[+sel.value]; pts = c0.pts.map(function (p) { return [p[0], p[1]]; }); draw(); }
      function pos(p) { return [220 + p[0] * 150, 150 + p[1] * 110]; }
      function draw() {
        ctx.clearRect(0, 0, 440, 300);
        ctx.strokeStyle = c0.color; ctx.lineWidth = 2; ctx.globalAlpha = 0.8;
        c0.edges.forEach(function (e) { var a = pos(pts[e[0]]), b = pos(pts[e[1]]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
        ctx.globalAlpha = 1;
        pts.forEach(function (p, i) {
          var q = pos(p);
          var g = ctx.createRadialGradient(q[0], q[1], 0, q[0], q[1], 20);
          g.addColorStop(0, c0.color); g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.globalAlpha = 0.45; ctx.fillStyle = g; ctx.fillRect(q[0] - 20, q[1] - 20, 40, 40);
          ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(q[0], q[1], 5, 0, 6.2832); ctx.fill();
          ctx.fillStyle = '#cfc8f0'; ctx.font = '11px monospace'; ctx.fillText(i, q[0] + 9, q[1] - 8);
        });
        json.textContent = 'pts: ' + JSON.stringify(pts.map(function (p) { return [Math.round(p[0] * 100) / 100, Math.round(p[1] * 100) / 100]; })) + '\nedges: ' + JSON.stringify(c0.edges);
      }
      function at(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 440 / r.width, (e.clientY - r.top) * 300 / r.height]; }
      cv.addEventListener('pointerdown', function (e) {
        var m = at(e); drag = -1;
        pts.forEach(function (p, i) { var q = pos(p); if (Math.hypot(q[0] - m[0], q[1] - m[1]) < 18) drag = i; });
        if (drag >= 0) { cv.setPointerCapture(e.pointerId); }
      });
      cv.addEventListener('pointermove', function (e) {
        if (drag < 0) return; var m = at(e);
        pts[drag] = [Math.max(-1, Math.min(1, (m[0] - 220) / 150)), Math.max(-1, Math.min(1, (m[1] - 150) / 110))]; draw();
      });
      cv.addEventListener('pointerup', function () { drag = -1; });
      sel.addEventListener('change', load);
      h.appendChild(el('p', { class: 'ld-note', text: 'This canvas reads pts and edges from the real data. Drag a star and watch the numbers change.' }));
      h.appendChild(row([sel, btn('Reset', load)]));
      h.appendChild(cv); h.appendChild(json); load();
    },

    glow: function (h) {
      var cv = el('canvas', { class: 'ld-cv', width: 440, height: 220, role: 'img', 'aria-label': 'Move the pointer to paint glowing dots' });
      var ctx = cv.getContext('2d'), rad = 40, col = MV.CONS[1].color, add = true, sprite = null;
      function rgb(hx) { var n = parseInt(hx.slice(1), 16); return (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255); }
      function mk() {
        var c = document.createElement('canvas'); c.width = c.height = 128; var g = c.getContext('2d'), r = rgb(col);
        var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
        gr.addColorStop(0, 'rgba(' + r + ',0.95)'); gr.addColorStop(0.45, 'rgba(' + r + ',0.12)'); gr.addColorStop(1, 'rgba(' + r + ',0)');
        g.fillStyle = gr; g.fillRect(0, 0, 128, 128); sprite = c;
      }
      mk();
      function stamp(e) {
        var r = cv.getBoundingClientRect(), x = (e.clientX - r.left) * 440 / r.width, y = (e.clientY - r.top) * 220 / r.height;
        ctx.globalCompositeOperation = add ? 'lighter' : 'source-over';
        ctx.drawImage(sprite, x - rad, y - rad, rad * 2, rad * 2);
        ctx.globalCompositeOperation = 'source-over';
      }
      cv.addEventListener('pointermove', stamp); cv.addEventListener('pointerdown', stamp);
      (function fade() { if (!cv.isConnected) return; ctx.fillStyle = 'rgba(8,8,30,0.06)'; ctx.fillRect(0, 0, 440, 220); requestAnimationFrame(fade); })();
      var pick = el('div', { class: 'ld-sw' });
      MV.CONS.forEach(function (c) { var b = el('button', { type: 'button', class: 'ld-dot', 'aria-label': c.name, title: c.name }); b.style.background = c.color; b.addEventListener('click', function () { col = c.color; mk(); }); pick.appendChild(b); });
      var cb = el('input', { type: 'checkbox', checked: true }); cb.addEventListener('change', function () { add = cb.checked; });
      h.appendChild(el('p', { class: 'ld-note', text: 'Move over the canvas to stamp the glow sprite. Overlaps get brighter only with additive blending on.' }));
      h.appendChild(cv);
      h.appendChild(row([pick, lab('Size', range(15, 90, 40, 1, function (v) { rad = v; })), lab('Additive (lighter)', cb)]));
    },

    lerp: function (h) {
      var cv = el('canvas', { class: 'ld-cv', width: 440, height: 160, role: 'img', 'aria-label': 'Click to move the target; the dot eases toward it' });
      var ctx = cv.getContext('2d'), p = [60, 80], tgt = [380, 80], k = 5.5, last = performance.now(), say = out();
      function at(e) { var r = cv.getBoundingClientRect(); tgt = [(e.clientX - r.left) * 440 / r.width, (e.clientY - r.top) * 160 / r.height]; }
      cv.addEventListener('pointerdown', at);
      (function loop(ts) {
        if (!cv.isConnected) return;
        var dt = Math.min(0.05, (ts - last) / 1000); last = ts;
        var a = 1 - Math.exp(-dt * k);
        p[0] += (tgt[0] - p[0]) * a; p[1] += (tgt[1] - p[1]) * a;
        ctx.clearRect(0, 0, 440, 160);
        ctx.strokeStyle = 'rgba(241,222,174,.5)'; ctx.beginPath(); ctx.arc(tgt[0], tgt[1], 12, 0, 6.2832); ctx.stroke();
        ctx.fillStyle = '#f1deae'; ctx.beginPath(); ctx.arc(p[0], p[1], 7, 0, 6.2832); ctx.fill();
        say.textContent = 'dt = ' + dt.toFixed(3) + 's   a = 1 - exp(-dt * ' + k + ') = ' + a.toFixed(3);
        requestAnimationFrame(loop);
      })(performance.now());
      h.appendChild(el('p', { class: 'ld-note', text: 'Click anywhere. The dot closes a fraction of the gap each frame, so it slows as it arrives.' }));
      h.appendChild(cv); h.appendChild(row([lab('Smoothing k', range(1, 20, 5.5, 0.5, function (v) { k = v; }))])); h.appendChild(say);
    },

    router: function (h) {
      var names = ['today', 'studio', 'journal', 'progress', 'code'];
      var screen = el('div', { class: 'ld-screen' }), call = out();
      var R = {};
      names.forEach(function (n) { R[n] = function (w) { w.appendChild(el('strong', { text: n.charAt(0).toUpperCase() + n.slice(1) + ' page' })); w.appendChild(el('span', { text: 'built by render' + n.charAt(0).toUpperCase() + n.slice(1) + '()' })); }; });
      function open(n) { screen.textContent = ''; var w = el('div', { class: 'ld-wrap' }); screen.appendChild(w); R[n](w); call.textContent = 'open("' + n + '")  ->  R["' + n + '"](wrap)'; }
      var bar = el('div', { class: 'ld-row' });
      names.forEach(function (n) { bar.appendChild(btn(n, function () { open(n); })); });
      h.appendChild(el('p', { class: 'ld-note', text: 'A pretend router. Each button looks up a function in R and runs it.' }));
      h.appendChild(bar); h.appendChild(call); h.appendChild(screen); open('today');
    },

    type: function (h) {
      var text = 'Hello, traveller. I am the quiet at the centre of this place.';
      var box = el('p', { class: 'ld-type' }), speed = 20, pause = true, timers = [];
      function run() {
        timers.forEach(clearTimeout); timers = []; box.textContent = '';
        var i = 0;
        (function tick() {
          i++; box.textContent = text.slice(0, i);
          if (i >= text.length) return;
          var ch = text.charAt(i - 1);
          timers.push(setTimeout(tick, pause && (ch === '.' || ch === ',') ? 200 : speed));
        })();
      }
      var cb = el('input', { type: 'checkbox', checked: true }); cb.addEventListener('change', function () { pause = cb.checked; });
      h.appendChild(el('p', { class: 'ld-note', text: 'Change the speed, turn the pauses off and replay. Notice how the pauses change how it feels.' }));
      h.appendChild(box);
      h.appendChild(row([btn('Replay', run, 'solid'), lab('Delay per letter (ms)', range(5, 120, 20, 1, function (v) { speed = v; })), lab('Pause on punctuation', cb)]));
      run();
    },

    shatter: function (h) {
      var box = el('div', { class: 'ld-shatter' }), cols = 8, rows = 5, dur = 2.8;
      var lbl = el('span', { class: 'ld-shl', text: 'The Mindverse' });
      box.appendChild(lbl);
      var host = el('div', { class: 'ld-shards' }); box.appendChild(host);
      function build() {
        host.textContent = ''; lbl.style.opacity = 1;
        var pts = [], r, c, W = box.clientWidth || 440, H = box.clientHeight || 180;
        for (r = 0; r <= rows; r++) { pts[r] = []; for (c = 0; c <= cols; c++) pts[r][c] = [c / cols * 100 + (c % cols ? (Math.random() - 0.5) * 7 : 0), r / rows * 100 + (r % rows ? (Math.random() - 0.5) * 9 : 0)]; }
        function tri(a, b, d) {
          var s = el('div', { class: 'shard' });
          s.style.clipPath = s.style.webkitClipPath = 'polygon(' + [a, b, d].map(function (p) { return p[0] + '% ' + p[1] + '%'; }).join(',') + ')';
          var cx = (a[0] + b[0] + d[0]) / 3 - 50, cy = (a[1] + b[1] + d[1]) / 3 - 40, dist = Math.hypot(cx, cy) || 1;
          s.style.setProperty('--x', (cx / dist * W * 0.5 + (Math.random() - 0.5) * 60) + 'px');
          s.style.setProperty('--y', (cy / dist * H * 0.5 + 80 + Math.random() * 100) + 'px');
          s.style.setProperty('--r', (Math.random() - 0.5) * 70 + 'deg');
          s.style.setProperty('--w', (dist / 70 * 0.6 + Math.random() * 0.3) + 's');
          s.style.setProperty('--d', dur + 's');
          host.appendChild(s);
        }
        for (r = 0; r < rows; r++) for (c = 0; c < cols; c++) {
          var a = pts[r][c], b = pts[r][c + 1], d = pts[r + 1][c], e = pts[r + 1][c + 1];
          if ((r + c) % 2) { tri(a, b, e); tri(a, e, d); } else { tri(a, b, d); tri(b, e, d); }
        }
      }
      function go() { lbl.style.opacity = 0; Array.prototype.forEach.call(host.children, function (s) { s.classList.add('fly'); }); }
      h.appendChild(el('p', { class: 'ld-note', text: 'Same technique as the real intro, smaller. Pick a grid size, reset, then shatter.' }));
      h.appendChild(box);
      h.appendChild(row([btn('Shatter', go, 'solid'), btn('Reset', build), lab('Grid columns', range(3, 12, 8, 1, function (v) { cols = v; rows = Math.max(2, Math.round(v * 0.62)); build(); })), lab('Slowness (s)', range(1, 6, 2.8, 0.2, function (v) { dur = v; build(); }))]));
      setTimeout(build, 0);
    }
  };

  /* ---------- rendering ---------- */
  var techSel = null, techBox, chips = {}, cards = [], tagEls = [];

  function selectTech(id, scroll, keep) {
    techSel = (techSel === id && !keep) ? null : id;
    Object.keys(chips).forEach(function (k) { chips[k].setAttribute('aria-pressed', k === techSel ? 'true' : 'false'); chips[k].classList.toggle('on', k === techSel); });
    cards.forEach(function (c) { c.el.classList.toggle('dim', !!techSel && c.mod.tech.indexOf(techSel) < 0); });
    techBox.textContent = '';
    if (!techSel) { techBox.hidden = true; return; }
    var t = TBY[techSel];
    var used = MODS.filter(function (m) { return m.tech.indexOf(t.id) >= 0; });
    techBox.hidden = false; techBox.style.setProperty('--tc', t.c);
    techBox.appendChild(el('h3', { text: t.n }));
    techBox.appendChild(el('p', { text: t.what }));
    techBox.appendChild(el('p', { class: 'lt-here' }, [el('strong', { text: 'In The Mindverse: ' }), document.createTextNode(t.here)]));
    var u = el('p', { class: 'lt-used' }, [el('span', { text: 'Used in ' })]);
    used.forEach(function (m) { u.appendChild(el('button', { type: 'button', class: 'lt-file', text: m.file, onclick: function () { openCard(m.id, true); } })); });
    if (!used.length) u.appendChild(el('span', { text: 'the way the project is built and shipped (see the workflow at the bottom).' }));
    techBox.appendChild(u);
    if (scroll) techBox.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function viewer(snip) {
    var cur = 0, wrap = el('div', { class: 'lrn-snip' });
    var pre = el('pre', { class: 'lrn-code', tabindex: 0, 'aria-label': 'Code excerpt: ' + snip.cap });
    var lines = [];
    snip.code.forEach(function (l, i) {
      var ln = el('span', { class: 'cl' + (l.s ? ' hs' : ''), 'data-s': l.s });
      ln.appendChild(el('span', { class: 'ln', text: String(i + 1), 'aria-hidden': 'true' }));
      var code = el('span', { class: 'cc' });
      var nodes = highlight(l.t, snip.lang, function (id) { selectTech(id, true, true); });
      if (!nodes.length) nodes = [document.createTextNode(' ')];
      nodes.forEach(function (n) { code.appendChild(n); });
      ln.appendChild(code);
      if (l.s) ln.addEventListener('click', function () { set(l.s); });
      pre.appendChild(ln); lines.push(ln);
    });
    var title = el('h4', { class: 'ls-t' }), body = el('p', { class: 'ls-d' }), count = el('span', { class: 'ls-n' });
    var prev = btn('Back', function () { set(cur - 1); }), next = btn('Next', function () { set(cur + 1); }, 'solid');
    var list = el('div', { class: 'ls-list', role: 'group', 'aria-label': 'Steps' }), sbtns = [];
    snip.steps.forEach(function (s, i) {
      var b = el('button', { type: 'button', class: 'ls-b', text: String(i + 1), 'aria-label': 'Step ' + (i + 1) + ': ' + s[0] });
      b.addEventListener('click', function () { set(i + 1); });
      list.appendChild(b); sbtns.push(b);
    });
    function set(n) {
      cur = Math.max(1, Math.min(snip.steps.length, n));
      lines.forEach(function (l) { var s = +l.getAttribute('data-s'); l.classList.toggle('on', s === cur); l.classList.toggle('off', s !== cur); });
      sbtns.forEach(function (b, i) { b.classList.toggle('on', i + 1 === cur); b.setAttribute('aria-pressed', i + 1 === cur ? 'true' : 'false'); });
      title.textContent = snip.steps[cur - 1][0]; body.textContent = snip.steps[cur - 1][1];
      count.textContent = 'Step ' + cur + ' of ' + snip.steps.length;
      prev.disabled = cur === 1; next.disabled = cur === snip.steps.length;
    }
    wrap.appendChild(el('p', { class: 'ls-cap', text: snip.cap }));
    wrap.appendChild(el('div', { class: 'ls-grid' }, [
      pre,
      el('div', { class: 'ls-side', 'aria-live': 'polite' }, [count, title, body, list, el('div', { class: 'ls-nav' }, [prev, next])])
    ]));
    set(1);
    return wrap;
  }

  function fillCard(c) {
    var m = c.mod, b = c.body;
    b.appendChild(el('p', { class: 'lc-intro', text: m.intro }));
    var demoHost = null;
    m.snips.forEach(function (s) {
      b.appendChild(viewer(s));
      if (s.demo2) { var d = el('div', { class: 'ld' }, [el('h4', { text: 'Try it' })]); b.appendChild(d); DEMOS[s.demo2](d); }
    });
    if (m.demo) { demoHost = el('div', { class: 'ld' }, [el('h4', { text: 'Try it' })]); b.appendChild(demoHost); DEMOS[m.demo](demoHost); }
  }

  function openCard(id, scroll) {
    cards.forEach(function (c) {
      if (c.mod.id !== id) return;
      if (!c.built) { fillCard(c); c.built = true; }
      c.el.classList.add('open'); c.head.setAttribute('aria-expanded', 'true'); c.body.hidden = false;
      if (scroll) c.el.scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
  }

  var tab = 'learn';
  function render(w) {
    w.classList.add('lrn');
    w.appendChild(el('header', { class: 'vhead' }, [
      el('h2', { text: 'Code' }),
      el('p', { text: 'How The Mindverse is built, piece by piece. Learn it step by step, then test yourself with the practice games.' })
    ]));
    var tabs = el('div', { class: 'lrn-tabs', role: 'group', 'aria-label': 'Code sections' }), area = el('div', { class: 'lrn-area' }), tb = {};
    [['learn', 'Learn'], ['practice', 'Practice']].forEach(function (t) {
      var b = el('button', { type: 'button', class: 'lrn-tab', text: t[1], onclick: function () { show(t[0]); } });
      tb[t[0]] = b; tabs.appendChild(b);
    });
    w.appendChild(tabs); w.appendChild(area);
    function show(name, modId) {
      tab = name;
      Object.keys(tb).forEach(function (k) { tb[k].classList.toggle('on', k === name); tb[k].setAttribute('aria-pressed', k === name ? 'true' : 'false'); });
      area.textContent = '';
      var v = document.getElementById('view'); if (v) v.scrollTop = 0;
      if (name === 'practice' && MV.practice) MV.practice.render(area, { learn: function (id) { show('learn', id); } });
      else { buildLearn(area); if (modId) openCard(modId, true); }
    }
    show(tab);
  }

  function buildLearn(w) {
    techSel = null; chips = {}; cards = []; tagEls = [];
    /* tech stack */
    w.appendChild(el('h3', { class: 'psub', text: 'The tech stack' }));
    w.appendChild(el('p', { class: 'fine', text: 'Tap a tag to see what it is and which files use it. Coloured underlines inside the code match these tags.' }));
    var grid = el('div', { class: 'lt-grid' });
    TECH.forEach(function (t) {
      var b = el('button', { type: 'button', class: 'lt-chip', 'aria-pressed': 'false' }, [el('i'), document.createTextNode(t.n)]);
      b.style.setProperty('--tc', t.c);
      b.addEventListener('click', function () { selectTech(t.id, false); });
      grid.appendChild(b); chips[t.id] = b;
    });
    w.appendChild(grid);
    techBox = el('div', { class: 'lt-box', hidden: true, 'aria-live': 'polite' });
    w.appendChild(techBox);

    /* how files fit together */
    w.appendChild(el('h3', { class: 'psub', text: 'How the files fit together' }));
    w.appendChild(el('p', { class: 'fine', text: 'No framework, so the order matters. Each file adds to the shared MV object and can use whatever loaded before it. Tap a file to open its explanation.' }));
    var order = el('ol', { class: 'lt-order' });
    [['util.js', 'util', 'Helpers and saving'], ['content.js', 'content', 'The lessons as data'], ['extras.js', null, 'Extra data (30-day plan, Studio scenes)'], ['state.js', 'state', 'Your progress'], ['player.js', null, 'Guided audio-style players'], ['sky.js', 'sky', 'The canvas map'], ['panel.js', 'panel', 'Side panel'], ['views.js', 'views', 'Tabs'], ['pause.js', null, 'The pause tool'], ['gate.js', 'gate', 'Intro and shatter'], ['app.js', 'app', 'Starts everything']].forEach(function (f) {
      var li = el('li');
      if (f[1]) li.appendChild(el('button', { type: 'button', class: 'lt-file', text: f[0], onclick: function () { openCard(f[1], true); } }));
      else li.appendChild(el('span', { class: 'lt-file plain', text: f[0] }));
      li.appendChild(el('span', { text: f[2] }));
      order.appendChild(li);
    });
    w.appendChild(order);

    /* modules */
    w.appendChild(el('h3', { class: 'psub', text: 'The code, file by file' }));
    MODS.forEach(function (m, i) {
      var card = el('article', { class: 'lc', id: 'lc-' + m.id });
      var tags = el('span', { class: 'lc-tags' });
      m.tech.forEach(function (t) { var s = el('span', { class: 'lc-tag', text: TBY[t].n }); s.style.setProperty('--tc', TBY[t].c); tags.appendChild(s); });
      var head = el('button', { type: 'button', class: 'lc-head', 'aria-expanded': 'false' }, [
        el('span', { class: 'lc-file', text: m.file }), el('span', { class: 'lc-title', text: m.title }), tags, el('span', { class: 'lc-chev', 'aria-hidden': 'true', text: '+' })
      ]);
      var body = el('div', { class: 'lc-body', hidden: true });
      var c = { mod: m, el: card, head: head, body: body, built: false };
      head.addEventListener('click', function () {
        var open = card.classList.toggle('open');
        head.setAttribute('aria-expanded', open ? 'true' : 'false'); body.hidden = !open;
        if (open && !c.built) { fillCard(c); c.built = true; }
      });
      card.appendChild(head); card.appendChild(body); w.appendChild(card); cards.push(c);
    });
    openCard('util', false);

    /* workflow */
    w.appendChild(el('h3', { class: 'psub', text: 'How it was made, from idea to live site' }));
    var flow = el('ol', { class: 'lf' });
    FLOW.forEach(function (f, i) {
      flow.appendChild(el('li', null, [el('span', { class: 'lf-n', text: String(i + 1) }), el('div', null, [el('strong', { text: f[0] }), el('p', { text: f[1] })])]));
    });
    w.appendChild(flow);
    var tools = el('p', { class: 'fine', text: 'Tools in the workflow: ' });
    ['ai', 'pw', 'git', 'pages'].forEach(function (id) { var b = el('button', { type: 'button', class: 'lt-file', text: TBY[id].n, onclick: function () { selectTech(id, false); window.scrollTo(0, 0); var v = document.getElementById('view'); if (v) v.scrollTop = 0; } }); tools.appendChild(b); tools.appendChild(document.createTextNode(' ')); });
    w.appendChild(tools);
  }

  MV.learn = { render: render, MODS: MODS, TECH: TECH, TBY: TBY, highlight: highlight };
})(window.MV);
