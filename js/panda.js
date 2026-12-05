/* The Friendly Giant Ancient Warrior: a big, gentle space panda in full purple metal armour (bare head), twin chained cleaver swords. Early design. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var K = '#0c0a22', F = '#f1ecff', P = '#7a5cdf', PD = '#4a33a6', PL = '#a98ff7', G = '#e2c586';
  var LN = 'stroke="' + K + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  var LN3 = 'stroke="' + K + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"';

  function star(x, y, r, fill) {
    var q = r * 0.28;
    return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + q) + ' ' + (y - q) + ' L' + (x + r) + ' ' + y + ' L' + (x + q) + ' ' + (y + q) + ' L' + x + ' ' + (y + r) + ' L' + (x - q) + ' ' + (y + q) + ' L' + (x - r) + ' ' + y + ' L' + (x - q) + ' ' + (y - q) + ' Z" fill="' + (fill || '#fff6d8') + '"/>';
  }
  /* a curved armour lame: dark seam with a light edge just under it, so it reads as flexible metal */
  function lame(x1, x2, y, sag) {
    var d = 'M' + x1 + ' ' + y + ' Q' + ((x1 + x2) / 2) + ' ' + (y + sag) + ' ' + x2 + ' ' + y;
    var d2 = 'M' + x1 + ' ' + (y + 3.5) + ' Q' + ((x1 + x2) / 2) + ' ' + (y + sag + 3.5) + ' ' + x2 + ' ' + (y + 3.5);
    return '<path d="' + d + '" fill="none" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/><path d="' + d2 + '" fill="none" stroke="#e9e0ff" stroke-width="2" stroke-linecap="round" opacity=".38"/>';
  }

  function defs() {
    return '<defs>' +
      '<linearGradient id="pndV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d3c4ff"/><stop offset=".3" stop-color="#9276f2"/><stop offset=".68" stop-color="#5636bd"/><stop offset="1" stop-color="#2f1f82"/></linearGradient>' +
      '<linearGradient id="pndH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3b2793"/><stop offset=".38" stop-color="#b09af8"/><stop offset=".55" stop-color="#8062ea"/><stop offset="1" stop-color="#3b2793"/></linearGradient>' +
      '<linearGradient id="pndG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff2c9"/><stop offset=".45" stop-color="#e2c586"/><stop offset="1" stop-color="#a98650"/></linearGradient>' +
      '<linearGradient id="pndB" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7d86ab"/><stop offset=".45" stop-color="#f5f7ff"/><stop offset="1" stop-color="#9aa3c6"/></linearGradient>' +
      '<clipPath id="pndTorso"><ellipse cx="200" cy="316" rx="106" ry="112"/></clipPath>' +
      '<clipPath id="pndLegs"><ellipse cx="146" cy="428" rx="48" ry="36"/><ellipse cx="254" cy="428" rx="48" ry="36"/></clipPath>' +
      '</defs>';
  }

  /* one cleaver sword, hilt centre at the origin, blade pointing up, chain ring below the pommel */
  function sword() {
    var s = '';
    s += '<rect x="-7" y="-4" width="14" height="52" rx="6" fill="#3a2788" ' + LN3 + '/>';
    s += '<path d="M-7 8 H7 M-7 20 H7 M-7 32 H7" stroke="url(#pndG)" stroke-width="4"/>';
    s += '<circle cx="0" cy="58" r="10" fill="none" stroke="' + K + '" stroke-width="8"/><circle cx="0" cy="58" r="10" fill="none" stroke="url(#pndG)" stroke-width="4.5"/>';
    /* broad cleaver blade */
    s += '<path d="M-14 -24 L-17 -130 Q-14 -170 10 -188 Q38 -162 40 -118 Q42 -58 18 -24 Z" fill="url(#pndB)" ' + LN + '/>';
    s += '<path d="M-4 -34 L-7 -130 Q-4 -160 9 -174" fill="none" stroke="#6b739a" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
    s += '<path d="M28 -44 Q32 -96 30 -128" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>';
    /* ornate guard with a gem */
    s += '<path d="M-34 -20 Q-34 -34 -20 -30 L20 -30 Q34 -34 34 -20 Q34 -10 20 -14 L-20 -14 Q-34 -10 -34 -20 Z" fill="url(#pndG)" ' + LN + '/>';
    s += '<circle cx="0" cy="-22" r="8" fill="#ff5d93" stroke="' + K + '" stroke-width="3"/><circle cx="-2.5" cy="-24.5" r="2.4" fill="#ffd1e2"/>';
    s += '<circle cx="-22" cy="-22" r="3.2" fill="#ff5d93"/><circle cx="22" cy="-22" r="3.2" fill="#ff5d93"/>';
    return s;
  }

  function art() {
    var s = defs();
    s += star(40, 90, 8) + star(360, 70, 10) + star(26, 300, 6) + star(376, 280, 7) + star(60, 450, 6) + star(346, 452, 8);
    /* cape */
    s += '<path d="M116 236 C68 304 60 404 82 458 L318 458 C340 404 332 304 284 236 Z" fill="#1d1a5c" ' + LN + '/>';
    s += star(100, 360, 4) + star(300, 390, 4) + star(128, 436, 3) + star(274, 330, 3);
    /* legs: greaves with sabatons */
    [146, 254].forEach(function (cx) {
      s += '<ellipse cx="' + cx + '" cy="428" rx="48" ry="36" fill="url(#pndH)" ' + LN + '/>';
      s += '<g clip-path="url(#pndLegs)">' + lame(cx - 50, cx + 50, 414, 10) + lame(cx - 50, cx + 50, 432, 10) + '</g>';
      s += '<path d="M' + (cx - 48) + ' 446 Q' + cx + ' 474 ' + (cx + 48) + ' 446 L' + (cx + 44) + ' 456 Q' + cx + ' 482 ' + (cx - 44) + ' 456 Z" fill="url(#pndG)" ' + LN + '/>';
      s += '<circle cx="' + cx + '" cy="410" r="12" fill="url(#pndG)" ' + LN3 + '/>' + star(cx, 410, 7, '#7a5cdf');
    });
    /* torso */
    s += '<ellipse cx="200" cy="316" rx="106" ry="112" fill="url(#pndV)" ' + LN + '/>';
    s += '<g clip-path="url(#pndTorso)">' + lame(90, 310, 336, 18) + lame(90, 310, 358, 18) + lame(90, 310, 380, 16) + '</g>';
    s += '<path d="M120 262 Q200 232 280 262 L270 326 Q200 350 130 326 Z" fill="url(#pndV)" ' + LN + '/>';
    s += '<path d="M126 276 Q200 252 274 276" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".35"/>';
    s += '<path d="M120 262 Q200 232 280 262" fill="none" stroke="url(#pndG)" stroke-width="7" stroke-linecap="round"/>';
    s += '<circle cx="200" cy="294" r="26" fill="url(#pndG)" ' + LN3 + '/><circle cx="200" cy="294" r="18" fill="' + PD + '"/>' + star(200, 294, 15);
    /* belt */
    s += '<path d="M96 384 Q200 406 304 384 L300 400 Q200 422 100 400 Z" fill="url(#pndG)" ' + LN + '/>';
    /* tassets */
    [118, 282, 158, 242, 200].forEach(function (x) {
      s += '<path d="M' + (x - 24) + ' 396 L' + (x + 24) + ' 396 L' + (x + 21) + ' 436 Q' + x + ' 448 ' + (x - 21) + ' 436 Z" fill="url(#pndV)" ' + LN3 + '/>';
      s += '<path d="M' + (x - 20) + ' 436 Q' + x + ' 446 ' + (x + 20) + ' 436" fill="none" stroke="' + G + '" stroke-width="3.5" stroke-linecap="round"/>';
    });
    /* arms (armoured) */
    s += '<ellipse cx="88" cy="306" rx="30" ry="58" transform="rotate(10 88 306)" fill="url(#pndH)" ' + LN + '/>';
    s += '<ellipse cx="312" cy="306" rx="30" ry="58" transform="rotate(-10 312 306)" fill="url(#pndH)" ' + LN + '/>';
    s += lame(62, 112, 296, 8) + lame(60, 112, 316, 8) + lame(288, 338, 296, 8) + lame(288, 340, 316, 8);
    /* pauldrons: stacked lames */
    [[112, 262, -18, 1], [288, 262, 18, -1]].forEach(function (p) {
      s += '<ellipse cx="' + (p[0] - p[3] * 4) + '" cy="' + (p[1] + 18) + '" rx="40" ry="22" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')" fill="url(#pndV)" ' + LN3 + '/>';
      s += '<ellipse cx="' + (p[0] - p[3] * 2) + '" cy="' + (p[1] + 8) + '" rx="40" ry="24" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')" fill="url(#pndV)" ' + LN3 + '/>';
      s += '<ellipse cx="' + p[0] + '" cy="' + (p[1] - 4) + '" rx="38" ry="25" transform="rotate(' + p[2] + ' ' + p[0] + ' ' + p[1] + ')" fill="url(#pndV)" stroke="' + G + '" stroke-width="5"/>' + star(p[0], p[1] - 4, 8);
    });
    /* gorget (neck armour), head sits on top */
    s += '<path d="M138 232 Q200 262 262 232 L258 250 Q200 280 142 250 Z" fill="url(#pndG)" ' + LN + '/>';
    /* ears */
    s += '<circle cx="122" cy="62" r="34" fill="' + P + '" ' + LN + '/><circle cx="122" cy="64" r="16" fill="' + PL + '" opacity=".6"/>';
    s += '<circle cx="278" cy="62" r="34" fill="' + P + '" ' + LN + '/><circle cx="278" cy="64" r="16" fill="' + PL + '" opacity=".6"/>';
    /* bare head */
    s += '<ellipse cx="200" cy="142" rx="100" ry="90" fill="' + F + '" ' + LN + '/>';
    s += '<ellipse cx="156" cy="152" rx="25" ry="31" transform="rotate(24 156 152)" fill="' + P + '"/><ellipse cx="244" cy="152" rx="25" ry="31" transform="rotate(-24 244 152)" fill="' + P + '"/>';
    s += '<circle cx="158" cy="150" r="11" fill="#fff"/><circle cx="242" cy="150" r="11" fill="#fff"/>';
    s += '<circle cx="160" cy="151" r="6.5" fill="' + K + '"/><circle cx="240" cy="151" r="6.5" fill="' + K + '"/><circle cx="162" cy="148" r="2.4" fill="#fff"/><circle cx="242" cy="148" r="2.4" fill="#fff"/>';
    /* kind brows */
    s += '<path d="M138 120 Q156 110 174 118 M226 118 Q244 110 262 120" fill="none" stroke="' + K + '" stroke-width="4" stroke-linecap="round"/>';
    /* scars: one long down the left of the face past the eye, a small one on the right cheek */
    s += '<path d="M138 92 L126 134 L120 176" fill="none" stroke="#7a2f66" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<path d="M138 92 L126 134 L120 176" fill="none" stroke="#ffb3cf" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<path d="M131 108 L145 112 M126 136 L140 138 M122 160 L135 158" stroke="#7a2f66" stroke-width="3" stroke-linecap="round"/>';
    s += '<path d="M252 178 L270 196" fill="none" stroke="#7a2f66" stroke-width="5.5" stroke-linecap="round"/><path d="M252 178 L270 196" fill="none" stroke="#ffb3cf" stroke-width="2.6" stroke-linecap="round"/>';
    /* nose, smile, cheeks */
    s += '<path d="M188 178 Q200 170 212 178 Q210 190 200 192 Q190 190 188 178 Z" fill="' + PD + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M200 192 L200 200 M200 200 Q187 213 172 202 M200 200 Q213 213 228 202" fill="none" stroke="' + K + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<ellipse cx="136" cy="196" rx="12" ry="7" fill="#ff9ec4" opacity=".5"/><ellipse cx="266" cy="206" rx="10" ry="6" fill="#ff9ec4" opacity=".45"/>';
    /* chain between the pommels */
    s += '<path d="M96 380 Q200 468 304 380" fill="none" stroke="' + K + '" stroke-width="9" stroke-linecap="round"/>';
    s += '<path d="M96 380 Q200 468 304 380" fill="none" stroke="url(#pndG)" stroke-width="5" stroke-linecap="round" stroke-dasharray="9 4"/>';
    /* twin swords */
    s += '<g transform="translate(74 336) rotate(-18) scale(.82)">' + sword() + '</g>';
    s += '<g transform="translate(326 336) rotate(18) scale(.82)">' + sword() + '</g>';
    /* armoured fists over the hilts */
    [[76, 340], [324, 340]].forEach(function (h) {
      s += '<rect x="' + (h[0] - 21) + '" y="' + (h[1] - 15) + '" width="42" height="32" rx="14" fill="url(#pndH)" ' + LN + '/>';
      s += '<path d="M' + (h[0] - 19) + ' ' + (h[1] - 3) + ' H' + (h[0] + 19) + '" stroke="' + G + '" stroke-width="4" stroke-linecap="round"/>';
    });
    return s;
  }

  MV.panda = {
    make: function () {
      var d = document.createElement('div');
      d.innerHTML = '<svg class="pnd" viewBox="0 0 400 490" role="img" aria-label="The Friendly Giant Ancient Warrior, a purple space panda in armour with two swords">' + art() + '</svg>';
      return d.firstChild;
    }
  };
})(window.MV);
