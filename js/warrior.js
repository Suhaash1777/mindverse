/* The warrior: one simple SVG figure, with stars joined by lines (a constellation) over his body. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';

  /* joint positions (viewBox 400 x 540) and the star-to-star lines */
  var J = {
    helmetTop: [200, 66], head: [200, 150], eyeL: [167, 194], eyeR: [233, 194], neck: [200, 278],
    shoulderL: [150, 303], shoulderR: [250, 303], elbowL: [150, 340], elbowR: [250, 340],
    handL: [192, 352], handR: [208, 352], chest: [200, 325], waist: [200, 385],
    hipL: [180, 400], hipR: [220, 400], kneeL: [174, 440], kneeR: [226, 440],
    footL: [170, 490], footR: [230, 490], swordGuard: [200, 373], swordTip: [200, 512]
  };
  var E = [
    ['helmetTop', 'head'], ['head', 'eyeL'], ['head', 'eyeR'], ['eyeL', 'eyeR'], ['eyeL', 'neck'], ['eyeR', 'neck'],
    ['neck', 'shoulderL'], ['neck', 'shoulderR'], ['shoulderL', 'elbowL'], ['elbowL', 'handL'], ['shoulderR', 'elbowR'],
    ['elbowR', 'handR'], ['handL', 'handR'], ['neck', 'chest'], ['chest', 'waist'], ['waist', 'hipL'], ['waist', 'hipR'],
    ['hipL', 'kneeL'], ['kneeL', 'footL'], ['hipR', 'kneeR'], ['kneeR', 'footR'], ['shoulderL', 'chest'], ['shoulderR', 'chest'],
    ['shoulderL', 'shoulderR'], ['hipL', 'hipR'], ['handL', 'waist'], ['handR', 'waist'], ['swordGuard', 'swordTip'],
    ['handL', 'swordGuard'], ['handR', 'swordGuard'], ['head', 'shoulderL'], ['head', 'shoulderR'], ['elbowL', 'hipL'],
    ['elbowR', 'hipR'], ['footL', 'swordTip'], ['footR', 'swordTip']
  ];
  /* extra stars floating around him, each joined to one joint */
  var FREE = [[118, 28, 'helmetTop'], [286, 26, 'helmetTop'], [52, 96, 'shoulderL'], [350, 92, 'shoulderR'], [30, 270, 'elbowL'], [372, 268, 'elbowR'], [66, 430, 'footL'], [338, 436, 'footR']];

  /* top to bottom, so the figure lights up from the head down */
  var ORDER = E.map(function (e, i) { return i; }).sort(function (a, b) {
    var ya = (J[E[a][0]][1] + J[E[a][1]][1]) / 2, yb = (J[E[b][0]][1] + J[E[b][1]][1]) / 2;
    return ya - yb;
  });

  function mix(a, b, t) {
    function p(h) { h = h.replace('#', ''); return [0, 2, 4].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
    var x = p(a), y = p(b);
    return '#' + x.map(function (v, i) { var n = Math.round(v + (y[i] - v) * t); return (n < 16 ? '0' : '') + n.toString(16); }).join('');
  }
  var K = '#0c0a22';   /* outline */
  var G = '#e2c586';
  function st(x, y, r) { return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + r * 0.28) + ' ' + (y - r * 0.28) + ' L' + (x + r) + ' ' + y + ' L' + (x + r * 0.28) + ' ' + (y + r * 0.28) + ' L' + x + ' ' + (y + r) + ' L' + (x - r * 0.28) + ' ' + (y + r * 0.28) + ' L' + (x - r) + ' ' + y + ' L' + (x - r * 0.28) + ' ' + (y - r * 0.28) + ' Z" fill="#fff6d8"/>'; }
  function body(col) {
    var P = '#4b4a9a', PL = '#7370d6', PD = '#2d2b66', C1 = '#1c1844', C2 = '#2f2a6a', GL = '#8fe3ff';
    if (col) {
      var D = '#0a0a1e';
      P = mix(col, '#10102a', 0.5); PL = mix(col, '#10102a', 0.15); PD = mix(col, D, 0.72);
      C1 = mix(col, D, 0.82); C2 = mix(col, D, 0.66); GL = mix(col, '#ffffff', 0.55);
    }
    return     '<ellipse cx="200" cy="514" rx="86" ry="9" fill="#000" opacity=".3"/>' +
    /* starry cape */
    '<path d="M126 288 Q200 264 274 288 L318 494 Q200 516 82 494 Z" fill="' + C1 + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M158 300 L118 484 M242 300 L282 484" stroke="' + C2 + '" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="112" cy="440" r="2" fill="#fff6d8"/><circle cx="292" cy="420" r="2" fill="#fff6d8"/><circle cx="130" cy="380" r="1.6" fill="#8fe3ff"/><circle cx="276" cy="470" r="1.6" fill="#8fe3ff"/><circle cx="98" cy="486" r="1.6" fill="#fff6d8"/>' +
    /* legs: thighs, knee guards, shins, boots */
    '<g stroke-linecap="round" stroke-linejoin="round" fill="none">' +
    '<path d="M178 394 L172 440 L168 488 M222 394 L228 440 L232 488" stroke="' + K + '" stroke-width="38"/>' +
    '<path d="M178 394 L172 440 L168 488 M222 394 L228 440 L232 488" stroke="' + P + '" stroke-width="31"/></g>' +
    '<g fill="' + PL + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round">' +
    '<path d="M160 448 L158 484 L182 484 L184 448 Z M240 448 L242 484 L218 484 L216 448 Z"/>' +
    '<path d="M172 424 L158 440 L172 456 L186 440 Z M228 424 L214 440 L228 456 L242 440 Z" fill="' + G + '"/></g>' +
    '<path d="M164 456 L178 456 M164 466 L178 466 M222 456 L236 456 M222 466 L236 466" stroke="' + PD + '" stroke-width="2" stroke-linecap="round"/>' +
    '<g fill="' + PD + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round">' +
    '<path d="M138 492 L148 474 Q168 470 196 478 L198 498 Q196 510 168 510 Q140 510 138 492 Z M262 492 L252 474 Q232 470 204 478 L202 498 Q204 510 232 510 Q260 510 262 492 Z"/></g>' +
    '<path d="M150 486 L186 490 M250 486 L214 490" stroke="' + GL + '" stroke-width="2" stroke-linecap="round"/>' +
    /* torso */
    '<g stroke-linejoin="round">' +
    '<rect x="140" y="284" width="120" height="112" rx="20" fill="' + P + '" stroke="' + K + '" stroke-width="3.5"/>' +
    '<path d="M156 296 L244 296 L232 358 L200 372 L168 358 Z" fill="' + PL + '" stroke="' + K + '" stroke-width="3"/>' +
    st(200, 330, 20) +
    '<circle cx="200" cy="330" r="26" fill="none" stroke="' + G + '" stroke-width="2.5"/>' +
    '<rect x="140" y="376" width="120" height="16" fill="' + PD + '" stroke="' + K + '" stroke-width="3"/>' +
    '<rect x="190" y="373" width="20" height="22" rx="3" fill="' + G + '" stroke="' + K + '" stroke-width="2.5"/>' +
    '<path d="M146 396 L174 396 L170 424 L150 420 Z M254 396 L226 396 L230 424 L250 420 Z" fill="' + PL + '" stroke="' + K + '" stroke-width="3"/>' +
    '<path d="M166 306 L180 340 M234 306 L220 340" stroke="' + GL + '" stroke-width="2" stroke-linecap="round" fill="none"/></g>' +
    /* neck guard */
    '<rect x="184" y="236" width="32" height="56" fill="' + PD + '" stroke="' + K + '" stroke-width="3"/>' +
    '<path d="M162 284 Q200 304 238 284 L232 302 Q200 316 168 302 Z" fill="' + G + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' +
    /* arms (full armour) and gauntlets */
    '<g stroke-linecap="round" stroke-linejoin="round" fill="none">' +
    '<path d="M150 303 L150 340 L192 352 M250 303 L250 340 L208 352" stroke="' + K + '" stroke-width="34"/>' +
    '<path d="M150 303 L150 340 L192 352 M250 303 L250 340 L208 352" stroke="' + P + '" stroke-width="27"/></g>' +
    '<circle cx="150" cy="340" r="13" fill="' + G + '" stroke="' + K + '" stroke-width="3"/><circle cx="250" cy="340" r="13" fill="' + G + '" stroke="' + K + '" stroke-width="3"/>' +
    /* sword */
    '<g stroke-linejoin="round">' +
    '<path d="M192 378 L208 378 L208 496 L200 512 L192 496 Z" fill="#dff3ff" stroke="#3b4a66" stroke-width="2.5"/>' +
    '<path d="M200 380 L200 504" stroke="' + GL + '" stroke-width="2"/>' +
    '<rect x="195" y="340" width="10" height="32" rx="3" fill="' + PD + '" stroke="' + K + '" stroke-width="2"/>' +
    '<path d="M166 372 L176 366 L224 366 L234 372 L224 380 L176 380 Z" fill="' + G + '" stroke="' + K + '" stroke-width="2.5"/>' +
    '<circle cx="200" cy="338" r="7.5" fill="' + GL + '" stroke="' + K + '" stroke-width="2.5"/></g>' +
    '<circle cx="192" cy="352" r="12" fill="' + PL + '" stroke="' + K + '" stroke-width="2.5"/><circle cx="208" cy="352" r="12" fill="' + PL + '" stroke="' + K + '" stroke-width="2.5"/>' +
    /* pauldrons */
    '<g stroke-linejoin="round"><circle cx="150" cy="303" r="27" fill="' + PL + '" stroke="' + K + '" stroke-width="3.5"/><circle cx="250" cy="303" r="27" fill="' + PL + '" stroke="' + K + '" stroke-width="3.5"/>' +
    '<circle cx="150" cy="303" r="16" fill="none" stroke="' + G + '" stroke-width="2.5"/><circle cx="250" cy="303" r="16" fill="none" stroke="' + G + '" stroke-width="2.5"/></g>' + st(150, 303, 8) + st(250, 303, 8) +
    /* full helmet: no skin shows */
    '<g stroke-linejoin="round">' +
    '<path d="M112 160 Q104 62 200 58 Q296 62 288 160 L286 214 Q272 238 240 244 L160 244 Q128 238 114 214 Z" fill="' + P + '" stroke="' + K + '" stroke-width="3.5"/>' +
    '<path d="M200 60 L200 130" stroke="' + PL + '" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M136 150 Q200 128 264 150 L270 196 Q200 214 130 196 Z" fill="#0a0820" stroke="' + K + '" stroke-width="3.5"/>' +
    '<path d="M146 168 L186 176 M254 168 L214 176" stroke="' + GL + '" stroke-width="9" stroke-linecap="round"/>' +
    '<path d="M146 168 L186 176 M254 168 L214 176" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' +
    '<path d="M152 214 L248 214 M160 226 L240 226" stroke="' + PD + '" stroke-width="3" stroke-linecap="round" fill="none"/>' +
    '<path d="M112 150 Q200 118 288 150 L286 164 Q200 134 114 164 Z" fill="' + G + '" stroke="' + K + '" stroke-width="3"/>' +
    '<path d="M104 176 L122 182 L120 214 L106 204 Z M296 176 L278 182 L280 214 L294 204 Z" fill="' + PL + '" stroke="' + K + '" stroke-width="3"/></g>' +
    st(200, 106, 13) + '<circle cx="160" cy="100" r="2" fill="#fff6d8"/><circle cx="244" cy="92" r="2" fill="#8fe3ff"/>';
  }

  function make(o) {
    o = o || {};
    var stars = false, lit = o.lit === undefined ? 1 : o.lit;
    var s = '<svg class="wr' + (o.bust ? ' bust' : '') + '" viewBox="' + (o.bust ? '100 40 200 300' : '0 0 400 540') + '" role="img" aria-label="A warrior in full space armour" focusable="false">' +
      '<g class="wr-body">' + body(o.color) + '</g>';
    if (stars) {
      s += '<g class="wr-net">';
      FREE.forEach(function (f) { var j = J[f[2]]; s += '<line class="wl free on" x1="' + f[0] + '" y1="' + f[1] + '" x2="' + j[0] + '" y2="' + j[1] + '"/>'; });
      E.forEach(function (e, i) { var a = J[e[0]], b = J[e[1]]; s += '<line class="wl" data-a="' + e[0] + '" data-b="' + e[1] + '" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; });
      Object.keys(J).forEach(function (k, i) { s += '<g class="wn" data-j="' + k + '" style="--d:' + ((i * 0.37) % 3).toFixed(2) + 's"><circle class="wh" cx="' + J[k][0] + '" cy="' + J[k][1] + '" r="9"/><circle class="wc" cx="' + J[k][0] + '" cy="' + J[k][1] + '" r="4"/></g>'; });
      FREE.forEach(function (f, i) { s += '<g class="wn on free" style="--d:' + ((i * 0.51) % 3).toFixed(2) + 's"><circle class="wh" cx="' + f[0] + '" cy="' + f[1] + '" r="8"/><circle class="wc" cx="' + f[0] + '" cy="' + f[1] + '" r="3.2"/></g>'; });
      s += '</g>';
    }
    s += '</svg>';
    var d = document.createElement('div'); d.innerHTML = s;
    var svg = d.firstChild;
    if (stars) setProgress(svg, lit);
    return svg;
  }

  /* p from 0 to 1: how many of the star-lines are lit, head first */
  function setProgress(svg, p) {
    var lines = svg.querySelectorAll('.wl:not(.free)');
    if (!lines.length) return;
    var n = Math.round(Math.max(0, Math.min(1, p)) * lines.length), on = {}, i;
    for (i = 0; i < lines.length; i++) lines[ORDER[i]].classList.toggle('on', i < n);
    for (i = 0; i < n; i++) { var l = lines[ORDER[i]]; on[l.getAttribute('data-a')] = 1; on[l.getAttribute('data-b')] = 1; }
    if (p > 0) on.head = 1;
    Array.prototype.forEach.call(svg.querySelectorAll('.wn:not(.free)'), function (g) { g.classList.toggle('on', !!on[g.getAttribute('data-j')]); });
  }

  MV.warrior = { make: make, setProgress: setProgress, joints: J, edges: E };
})(window.MV);
