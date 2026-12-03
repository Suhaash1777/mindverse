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

  var K = '#14121c';   /* outline */
  var BODY =
    '<ellipse cx="200" cy="514" rx="86" ry="9" fill="#000" opacity=".3"/>' +
    /* torn cloak */
    '<path d="M126 288 Q200 264 274 288 L322 492 L304 482 L296 500 L276 484 L266 504 L246 486 L232 506 L214 488 L200 508 L184 488 L168 506 L152 486 L134 504 L124 484 L104 500 L96 482 L78 492 Z" fill="#2a2336" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M158 300 L122 474 M242 300 L278 474 M200 300 L200 346" stroke="#3d3450" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    /* legs */
    '<g stroke-linecap="round" stroke-linejoin="round" fill="none">' +
    '<path d="M178 394 L172 440 L168 488 M222 394 L228 440 L232 488" stroke="' + K + '" stroke-width="38"/>' +
    '<path d="M178 394 L172 440 L168 488 M222 394 L228 440 L232 488" stroke="#4a4458" stroke-width="31"/></g>' +
    '<g fill="#8a93a6" stroke="' + K + '" stroke-width="3" stroke-linejoin="round">' +
    '<path d="M160 448 L158 484 L182 484 L184 448 Z M240 448 L242 484 L218 484 L216 448 Z"/>' +
    '<path d="M172 424 L158 440 L172 456 L186 440 Z M228 424 L214 440 L228 456 L242 440 Z"/></g>' +
    '<g fill="#2e2430" stroke="' + K + '" stroke-width="3" stroke-linejoin="round">' +
    '<path d="M138 492 L148 474 Q168 470 196 478 L198 498 Q196 510 168 510 Q140 510 138 492 Z M262 492 L252 474 Q232 470 204 478 L202 498 Q204 510 232 510 Q260 510 262 492 Z"/></g>' +
    /* torso */
    '<g stroke-linejoin="round">' +
    '<rect x="140" y="284" width="120" height="112" rx="20" fill="#7a8397" stroke="' + K + '" stroke-width="3.5"/>' +
    '<path d="M156 296 L244 296 L232 358 L200 372 L168 358 Z" fill="#9aa3b5" stroke="' + K + '" stroke-width="3"/>' +
    '<path d="M200 304 L207 322 L226 324 L212 336 L216 354 L200 344 L184 354 L188 336 L174 324 L193 322 Z" fill="#c9a24a" stroke="' + K + '" stroke-width="2"/>' +
    '<rect x="140" y="376" width="120" height="16" fill="#4a3426" stroke="' + K + '" stroke-width="3"/>' +
    '<rect x="190" y="373" width="20" height="22" rx="3" fill="#c9a24a" stroke="' + K + '" stroke-width="2.5"/>' +
    '<path d="M146 396 L174 396 L170 424 L150 420 Z M254 396 L226 396 L230 424 L250 420 Z" fill="#7a8397" stroke="' + K + '" stroke-width="3"/>' +
    '<path d="M162 306 L184 330 M168 302 L178 314 M230 344 L216 358" stroke="#3a3f4e" stroke-width="2" stroke-linecap="round" fill="none"/>' +
    '<ellipse cx="228" cy="316" rx="11" ry="7" fill="#9a5a2e" opacity=".45"/>' +
    '<path d="M168 342 Q178 349 188 344" stroke="#c4cbd8" stroke-width="2" fill="none" stroke-linecap="round"/></g>' +
    /* neck and gorget */
    '<rect x="184" y="236" width="32" height="56" fill="#c9a784" stroke="' + K + '" stroke-width="3"/>' +
    '<path d="M162 284 Q200 304 238 284 L232 302 Q200 316 168 302 Z" fill="#7a8397" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>' +
    /* arms and pauldrons */
    '<g stroke-linecap="round" stroke-linejoin="round" fill="none">' +
    '<path d="M150 303 L150 340 L192 352 M250 303 L250 340 L208 352" stroke="' + K + '" stroke-width="34"/>' +
    '<path d="M150 303 L150 340 L192 352 M250 303 L250 340 L208 352" stroke="#7a8397" stroke-width="27"/></g>' +
    '<circle cx="150" cy="340" r="13" fill="#9aa3b5" stroke="' + K + '" stroke-width="3"/><circle cx="250" cy="340" r="13" fill="#9aa3b5" stroke="' + K + '" stroke-width="3"/>' +
    /* sword, point down */
    '<g stroke-linejoin="round">' +
    '<path d="M192 378 L208 378 L208 496 L200 512 L192 496 Z" fill="#c8d0dc" stroke="#444c57" stroke-width="2.5"/>' +
    '<path d="M200 380 L200 504" stroke="#7d8896" stroke-width="1.5"/>' +
    '<path d="M208 420 L203 424 L208 428 M192 452 L197 456 L192 460" fill="' + K + '" stroke="' + K + '" stroke-width="1"/>' +
    '<rect x="195" y="340" width="10" height="32" rx="3" fill="#3a271a" stroke="' + K + '" stroke-width="2"/>' +
    '<path d="M166 372 L176 366 L224 366 L234 372 L224 380 L176 380 Z" fill="#c9a24a" stroke="' + K + '" stroke-width="2.5"/>' +
    '<circle cx="200" cy="338" r="7.5" fill="#c9a24a" stroke="' + K + '" stroke-width="2.5"/></g>' +
    '<circle cx="192" cy="352" r="12" fill="#4a3426" stroke="' + K + '" stroke-width="2.5"/><circle cx="208" cy="352" r="12" fill="#4a3426" stroke="' + K + '" stroke-width="2.5"/>' +
    '<g stroke-linejoin="round"><circle cx="150" cy="303" r="27" fill="#9aa3b5" stroke="' + K + '" stroke-width="3.5"/><circle cx="250" cy="303" r="27" fill="#9aa3b5" stroke="' + K + '" stroke-width="3.5"/>' +
    '<path d="M137 289 L146 302 L139 313 M262 284 L254 294 L265 298" stroke="#3a3f4e" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<circle cx="138" cy="304" r="3" fill="#c9a24a"/><circle cx="162" cy="304" r="3" fill="#c9a24a"/><circle cx="238" cy="304" r="3" fill="#c9a24a"/><circle cx="262" cy="304" r="3" fill="#c9a24a"/></g>' +
    /* head */
    '<ellipse cx="200" cy="172" rx="80" ry="72" fill="#d8b497" stroke="' + K + '" stroke-width="3.5"/>' +
    '<ellipse cx="168" cy="188" rx="8" ry="9" fill="#2a1d12"/><ellipse cx="232" cy="188" rx="8" ry="9" fill="#2a1d12"/>' +
    '<ellipse cx="168" cy="188" rx="8" ry="9" fill="none" stroke="#e8c96a" stroke-width="2"/><ellipse cx="232" cy="188" rx="8" ry="9" fill="none" stroke="#e8c96a" stroke-width="2"/>' +
    '<circle cx="165" cy="185" r="2.5" fill="#fff"/><circle cx="229" cy="185" r="2.5" fill="#fff"/>' +
    '<path d="M148 176 L184 184 M252 176 L216 184" stroke="' + K + '" stroke-width="5" stroke-linecap="round"/>' +
    '<path d="M200 192 Q195 204 203 206" stroke="#a37e5c" stroke-width="2.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M184 222 Q200 217 216 223" stroke="#6b3f33" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
    '<path d="M234 166 L252 214 M238 178 L246 175 M241 189 L249 186 M245 201 L253 198" stroke="#a5534a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    /* cap */
    '<g stroke-linejoin="round">' +
    '<path d="M114 166 L112 214 Q126 224 142 208 L138 170 Z M286 166 L288 214 Q274 224 258 208 L262 170 Z" fill="#7a8397" stroke="' + K + '" stroke-width="3"/>' +
    '<path d="M116 152 Q108 66 200 62 Q292 66 284 152 Q248 140 200 142 Q152 140 116 152 Z" fill="#7a8397" stroke="' + K + '" stroke-width="3.5"/>' +
    '<path d="M200 66 L200 140" stroke="#9aa3b5" stroke-width="4" stroke-linecap="round"/>' +
    '<path d="M112 150 Q200 130 288 150 L286 168 Q200 150 114 168 Z" fill="#4a4458" stroke="' + K + '" stroke-width="3"/>' +
    '<path d="M236 88 Q250 98 252 114 M164 80 L172 100 L166 118" stroke="#3a3f4e" stroke-width="3" fill="none" stroke-linecap="round"/>' +
    '<circle cx="140" cy="160" r="3" fill="#c9a24a"/><circle cx="170" cy="154" r="3" fill="#c9a24a"/><circle cx="200" cy="152" r="3" fill="#c9a24a"/><circle cx="230" cy="154" r="3" fill="#c9a24a"/><circle cx="260" cy="160" r="3" fill="#c9a24a"/></g>';

  function make(o) {
    o = o || {};
    var stars = o.stars !== false, lit = o.lit === undefined ? 1 : o.lit;
    var s = '<svg class="wr' + (o.bust ? ' bust' : '') + '" viewBox="' + (o.bust ? '100 40 200 300' : '0 0 400 540') + '" role="img" aria-label="An armoured, battle-worn warrior with stars joined by lines across his body" focusable="false">' +
      '<g class="wr-body">' + BODY + '</g>';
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
