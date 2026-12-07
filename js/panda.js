/* The Friendly Giant Panda Warrior: a big, gentle space panda in full purple metal armour and helmet, glowing eyes, a big bamboo-style sword on his back. Early design. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var K = '#0c0a22', F = '#f1ecff', P = '#7a5cdf', PD = '#4a33a6', PL = '#a98ff7', G = '#e2c586';
  var LN = 'stroke="' + K + '" stroke-width="5.5" stroke-linejoin="round" stroke-linecap="round"';
  var LN3 = 'stroke="' + K + '" stroke-width="4.2" stroke-linejoin="round" stroke-linecap="round"';
  var EDGE = '#1a1243';

  /* a thick steel plate: a dark underside for depth, the face, a shadow rim bottom right and a bright rim top left */
  function plateE(cx, cy, rx, ry, rot, o) {
    o = o || {};
    var t = rot ? ' transform="rotate(' + rot + ' ' + (o.rcx != null ? o.rcx : cx) + ' ' + (o.rcy != null ? o.rcy : cy) + ')"' : '';
    var e = function (dy, grow) { return '<ellipse cx="' + cx + '" cy="' + (cy + dy) + '" rx="' + (rx - grow) + '" ry="' + (ry - grow) + '"' + t; };
    var out = '';
    if (o.depth) out += e(o.depth, 0) + ' fill="' + EDGE + '" ' + LN + '/>';
    out += e(0, 0) + ' fill="' + (o.fill || 'url(#pndV)') + '" ' + (o.stroke || LN) + '/>';
    out += e(0, 4) + ' pathLength="100" fill="none" stroke="#08051f" stroke-width="5" opacity=".5" stroke-dasharray="30 70" stroke-dashoffset="0"/>';
    out += e(0, 4.5) + ' pathLength="100" fill="none" stroke="#f1ecff" stroke-width="3.6" opacity=".9" stroke-linecap="round" stroke-dasharray="26 74" stroke-dashoffset="-50"/>';
    return out;
  }
  function hi(d, w, op) { return '<path d="' + d + '" fill="none" stroke="#f1ecff" stroke-width="' + (w || 3.5) + '" stroke-linecap="round" stroke-linejoin="round" opacity="' + (op || 0.85) + '"/>'; }
  function rivet(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="4.2" fill="url(#pndG)" stroke="' + K + '" stroke-width="2"/><circle cx="' + (x - 1) + '" cy="' + (y - 1.2) + '" r="1.3" fill="#fff"/>'; }

  function star(x, y, r, fill) {
    var q = r * 0.28;
    return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + q) + ' ' + (y - q) + ' L' + (x + r) + ' ' + y + ' L' + (x + q) + ' ' + (y + q) + ' L' + x + ' ' + (y + r) + ' L' + (x - q) + ' ' + (y + q) + ' L' + (x - r) + ' ' + y + ' L' + (x - q) + ' ' + (y - q) + ' Z" fill="' + (fill || '#fff6d8') + '"/>';
  }
  /* a curved armour lame: dark seam with a light edge just under it, so it reads as flexible metal */
  function lame(x1, x2, y, sag) {
    var d = 'M' + x1 + ' ' + y + ' Q' + ((x1 + x2) / 2) + ' ' + (y + sag) + ' ' + x2 + ' ' + y;
    var d2 = 'M' + x1 + ' ' + (y + 4.5) + ' Q' + ((x1 + x2) / 2) + ' ' + (y + sag + 4.5) + ' ' + x2 + ' ' + (y + 4.5);
    var d3 = 'M' + x1 + ' ' + (y - 5) + ' Q' + ((x1 + x2) / 2) + ' ' + (y + sag - 5) + ' ' + x2 + ' ' + (y - 5);
    return '<path d="' + d3 + '" fill="none" stroke="#08051f" stroke-width="6" stroke-linecap="round" opacity=".35"/><path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="5" stroke-linecap="round"/><path d="' + d2 + '" fill="none" stroke="#f1ecff" stroke-width="3" stroke-linecap="round" opacity=".6"/>';
  }

  function defs() {
    return '<defs>' +
      '<linearGradient id="pndV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a99cf0"/><stop offset=".16" stop-color="#6c5acb"/><stop offset=".55" stop-color="#34277f"/><stop offset="1" stop-color="#171044"/></linearGradient>' +
      '<linearGradient id="pndH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#150e3c"/><stop offset=".2" stop-color="#4a3aa8"/><stop offset=".34" stop-color="#cfc6ff"/><stop offset=".45" stop-color="#6a5ac8"/><stop offset=".72" stop-color="#2a1e72"/><stop offset="1" stop-color="#120b34"/></linearGradient>' +
      '<linearGradient id="pndG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c9"/><stop offset=".45" stop-color="#e2c586"/><stop offset="1" stop-color="#a98650"/></linearGradient>' +
      '<linearGradient id="pndB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d86ab"/><stop offset=".45" stop-color="#f5f7ff"/><stop offset="1" stop-color="#9aa3c6"/></linearGradient>' +
      '<linearGradient id="pndBam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#4d8a33"/><stop offset=".42" stop-color="#c6ea8f"/><stop offset=".62" stop-color="#8cc45c"/><stop offset="1" stop-color="#4a8231"/></linearGradient>' +
      '<radialGradient id="pndFace" cx=".5" cy=".42" r=".62"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f1ecff"/><stop offset="1" stop-color="#d6cbf7"/></radialGradient>' +
      '<clipPath id="pndTorso"><ellipse cx="200" cy="316" rx="106" ry="112"/></clipPath>' +
      '<clipPath id="pndLegs"><ellipse cx="146" cy="428" rx="48" ry="36"/><ellipse cx="254" cy="428" rx="48" ry="36"/></clipPath>' +
      '</defs>';
  }

  /* one big bamboo-style sword, drawn upright around the origin: handle on top, guard, a blade shaped like a bamboo stalk */
  function sword() {
    var s = '';
    var blade = 'M-17 -124 L-17 146 L-3 204 L0 210 L3 204 L17 146 L17 -124 Z';
    s += '<path d="' + blade + '" fill="url(#pndBam)" ' + LN + '/>';
    [-80, -22, 38, 98, 152].forEach(function (y) {
      s += '<rect x="-17" y="' + (y - 4) + '" width="34" height="9" fill="#3d6b2a" stroke="' + K + '" stroke-width="3"/>';
      s += '<path d="M-14 ' + (y - 1) + ' H14" stroke="#c9ee98" stroke-width="2" opacity=".7"/>';
    });
    s += '<path d="M9 -118 L9 140" stroke="#eaffc9" stroke-width="3" stroke-linecap="round" opacity=".55"/>';
    s += '<path d="M0 160 L0 200" stroke="#2f5a21" stroke-width="2.5" stroke-linecap="round" opacity=".6"/>';
    /* leaf-shaped guard */
    s += '<path d="M-46 -124 Q-40 -150 -14 -134 L14 -134 Q40 -150 46 -124 Q28 -112 0 -116 Q-28 -112 -46 -124 Z" fill="url(#pndG)" ' + LN + '/>';
    s += '<circle cx="0" cy="-126" r="7" fill="#ff5d93" stroke="' + K + '" stroke-width="3"/>';
    /* handle wrapped in cord */
    s += '<rect x="-9" y="-212" width="18" height="84" rx="7" fill="#3a2788" ' + LN3 + '/>';
    [-200, -184, -168, -152, -136].forEach(function (y) { s += '<path d="M-9 ' + y + ' L9 ' + (y + 9) + '" stroke="url(#pndG)" stroke-width="3.5" stroke-linecap="round"/>'; });
    s += '<ellipse cx="0" cy="-216" rx="13" ry="9" fill="url(#pndG)" ' + LN3 + '/>';
    return s;
  }

  function art() {
    var s = defs();
    s += star(40, 90, 8) + star(360, 70, 10) + star(26, 300, 6) + star(376, 280, 7) + star(60, 450, 6) + star(346, 452, 8);
    /* cape */
    s += '<path d="M116 236 C68 304 60 404 82 458 L318 458 C340 404 332 304 284 236 Z" fill="#1d1a5c" ' + LN + '/>';
    s += star(100, 360, 4) + star(300, 390, 4) + star(128, 436, 3) + star(274, 330, 3);
    /* big sword on his back: hilt over the right shoulder, tip by the left foot */
    s += '<g transform="translate(236 322) rotate(52) scale(1.15)">' + sword() + '</g>';
    /* legs: greaves with sabatons */
    [146, 254].forEach(function (cx) {
      s += plateE(cx, 428, 48, 36, 0, { fill: 'url(#pndH)', depth: 4 });
      s += '<g clip-path="url(#pndLegs)">' + lame(cx - 50, cx + 50, 414, 10) + lame(cx - 50, cx + 50, 432, 10) + '</g>';
      s += '<path d="M' + (cx - 48) + ' 446 Q' + cx + ' 474 ' + (cx + 48) + ' 446 L' + (cx + 44) + ' 456 Q' + cx + ' 482 ' + (cx - 44) + ' 456 Z" fill="url(#pndG)" ' + LN + '/>';
      s += '<circle cx="' + cx + '" cy="410" r="12" fill="url(#pndG)" ' + LN3 + '/>' + star(cx, 410, 7, '#7a5cdf');
    });
    /* torso */
    s += plateE(200, 316, 106, 112, 0, { depth: 5 });
    s += '<g clip-path="url(#pndTorso)">' + lame(90, 310, 336, 18) + lame(90, 310, 358, 18) + lame(90, 310, 380, 16) + '</g>';
    s += '<path d="M120 262 Q200 232 280 262 L270 326 Q200 350 130 326 Z" fill="url(#pndV)" ' + LN + '/>';
    s += hi('M128 274 Q200 250 272 274', 4, 0.8) + '<path d="M134 330 Q200 354 266 330" fill="none" stroke="#08051f" stroke-width="6" stroke-linecap="round" opacity=".5"/>';
    s += rivet(142, 296) + rivet(258, 296) + rivet(150, 318) + rivet(250, 318);
    s += '<path d="M120 262 Q200 232 280 262" fill="none" stroke="url(#pndG)" stroke-width="7" stroke-linecap="round"/>';
    s += '<circle cx="200" cy="294" r="26" fill="url(#pndG)" ' + LN3 + '/><circle cx="200" cy="294" r="18" fill="' + PD + '"/>' + star(200, 294, 15);
    /* sword strap across the chest */
    s += '<path d="M122 244 L296 388" fill="none" stroke="' + K + '" stroke-width="18" stroke-linecap="round"/>';
    s += '<path d="M122 244 L296 388" fill="none" stroke="#3a2788" stroke-width="12" stroke-linecap="round"/>';
    s += '<path d="M122 244 L296 388" fill="none" stroke="url(#pndG)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 7"/>';
    /* belt */
    s += '<path d="M96 384 Q200 406 304 384 L300 400 Q200 422 100 400 Z" fill="url(#pndG)" ' + LN + '/>';
    /* tassets */
    [118, 282, 158, 242, 200].forEach(function (x) {
      s += '<path d="M' + (x - 24) + ' 396 L' + (x + 24) + ' 396 L' + (x + 21) + ' 436 Q' + x + ' 448 ' + (x - 21) + ' 436 Z" fill="url(#pndV)" ' + LN + '/>';
      s += hi('M' + (x - 21) + ' 399 L' + (x + 20) + ' 399 M' + (x - 22) + ' 401 L' + (x - 19) + ' 434', 3.2, 0.8) + rivet(x, 408);
      s += '<path d="M' + (x - 20) + ' 436 Q' + x + ' 446 ' + (x + 20) + ' 436" fill="none" stroke="' + G + '" stroke-width="5" stroke-linecap="round"/>';
    });
    /* arms (armoured) */
    s += plateE(88, 306, 33, 58, 10, { fill: 'url(#pndH)', depth: 3 });
    s += plateE(312, 306, 33, 58, -10, { fill: 'url(#pndH)', depth: 3 });
    s += lame(62, 112, 296, 8) + lame(60, 112, 316, 8) + lame(288, 338, 296, 8) + lame(288, 340, 316, 8);
    /* pauldrons: stacked lames */
    [[112, 262, -18, 1], [288, 262, 18, -1]].forEach(function (p) {
      s += plateE(p[0] - p[3] * 6, p[1] + 28, 42, 22, p[2], { depth: 4, rcx: p[0], rcy: p[1] });
      s += plateE(p[0] - p[3] * 4, p[1] + 16, 42, 24, p[2], { depth: 4, rcx: p[0], rcy: p[1] });
      s += plateE(p[0] - p[3] * 2, p[1] + 4, 41, 25, p[2], { depth: 4, rcx: p[0], rcy: p[1] });
      s += plateE(p[0], p[1] - 8, 39, 26, p[2], { depth: 5, rcx: p[0], rcy: p[1], stroke: 'stroke="' + G + '" stroke-width="6.5"' }) + star(p[0], p[1] - 8, 9);
      s += rivet(p[0] - 20, p[1] - 6) + rivet(p[0] + 20, p[1] - 6);
    });
    /* gorget (neck armour), head sits on top */
    s += '<path d="M138 232 Q200 262 262 232 L258 250 Q200 280 142 250 Z" fill="url(#pndG)" ' + LN + '/>';
    /* ears: armoured plates */
    [122, 278].forEach(function (cx) {
      s += plateE(cx, 62, 34, 34, 0, { depth: 4 }) + '<circle cx="' + cx + '" cy="62" r="24" fill="none" stroke="' + G + '" stroke-width="5"/><circle cx="' + cx + '" cy="64" r="13" fill="#0f0a30" stroke="' + K + '" stroke-width="3"/>';
    });
    /* full helmet */
    s += plateE(200, 142, 100, 90, 0, { depth: 5 });
    s += hi('M120 82 Q200 44 280 82', 4, 0.55);
    s += '<path d="M104 108 Q200 66 296 108 L292 124 Q200 84 108 124 Z" fill="url(#pndG)" ' + LN + '/>';
    s += '<circle cx="200" cy="92" r="14" fill="' + PD + '" stroke="' + K + '" stroke-width="3"/>' + star(200, 92, 10);
    /* battle scratches across the forehead plate */
    s += '<path d="M150 70 L136 100 M160 66 L148 90" stroke="#efe8ff" stroke-width="2.5" stroke-linecap="round" opacity=".55"/>';
    /* visor: panda eye patches in dark glass, with glowing eyes */
    s += '<path d="M126 132 Q160 116 188 148 Q190 182 160 190 Q126 190 120 160 Q118 144 126 132 Z" fill="#120b3a" stroke="url(#pndG)" stroke-width="3.5" stroke-linejoin="round"/>';
    s += '<path d="M274 132 Q240 116 212 148 Q210 182 240 190 Q274 190 280 160 Q282 144 274 132 Z" fill="#120b3a" stroke="url(#pndG)" stroke-width="3.5" stroke-linejoin="round"/>';
    [[160, 158], [240, 158]].forEach(function (e) {
      s += '<g class="pnd-eye"><ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="22" ry="19" fill="#7ff0ff" opacity=".2"/><ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="15" ry="13" fill="#7ff0ff" opacity=".4"/><ellipse cx="' + e[0] + '" cy="' + e[1] + '" rx="10" ry="8.5" fill="#d9fbff"/><ellipse cx="' + (e[0] + 2) + '" cy="' + (e[1] - 2) + '" rx="4" ry="3" fill="#fff"/></g>';
    });
    /* brow ridge */
    s += '<path d="M126 124 Q156 106 186 122 M214 122 Q244 106 274 124" fill="none" stroke="' + K + '" stroke-width="6" stroke-linecap="round"/>';
    /* muzzle plate, nose, engraved smile */
    s += plateE(200, 198, 50, 34, 0, { depth: 3, stroke: 'stroke="' + K + '" stroke-width="4.5"' });
    s += '<path d="M184 180 Q200 170 216 180 Q214 194 200 198 Q186 194 184 180 Z" fill="#0f0a30" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M192 179 Q200 175 208 179" fill="none" stroke="#a698f0" stroke-width="3" stroke-linecap="round"/>';
    s += '<path d="M200 198 L200 206 M200 206 Q187 219 170 207 M200 206 Q213 219 230 207" fill="none" stroke="' + K + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    /* rivets */
    s += '<circle cx="118" cy="198" r="4" fill="url(#pndG)" stroke="' + K + '" stroke-width="2"/><circle cx="282" cy="198" r="4" fill="url(#pndG)" stroke="' + K + '" stroke-width="2"/>';
    /* armoured fists at his sides */
    [[78, 346], [322, 346]].forEach(function (h) {
      s += '<rect x="' + (h[0] - 23) + '" y="' + (h[1] - 12) + '" width="46" height="40" rx="15" fill="' + EDGE + '" ' + LN + '/>';
      s += '<rect x="' + (h[0] - 23) + '" y="' + (h[1] - 17) + '" width="46" height="38" rx="15" fill="url(#pndH)" ' + LN + '/>';
      s += hi('M' + (h[0] - 16) + ' ' + (h[1] - 11) + ' H' + (h[0] + 14), 3.5, 0.85);
      s += '<path d="M' + (h[0] - 21) + ' ' + (h[1] - 1) + ' H' + (h[0] + 21) + '" stroke="' + G + '" stroke-width="5" stroke-linecap="round"/>';
    });
    return s;
  }

  MV.panda = {
    make: function () {
      var d = document.createElement('div');
      /* each copy gets its own gradient ids, so a copy inside a hidden container never breaks another */
      var n = (MV.panda._n = (MV.panda._n || 0) + 1);
      var uid = function (str) { return str.replace(/(url\(#|id=")(pnd[A-Za-z]+)/g, function (m, a, b) { return a + b + n; }); };
      d.innerHTML = uid( '<svg class="pnd" viewBox="-40 0 480 490" role="img" aria-label="The Friendly Giant Panda Warrior, a purple space panda in full armour and helmet with glowing eyes and a big bamboo sword on his back">' + art() + '</svg>');
      return d.firstChild;
    }
  };
})(window.MV);
