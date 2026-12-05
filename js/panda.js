/* The Friendly Giant Ancient Warrior: a big, gentle space panda in full purple metal armour (bare head), a big bamboo-style sword on his back. Early design. */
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
    /* sword strap across the chest */
    s += '<path d="M122 244 L296 388" fill="none" stroke="' + K + '" stroke-width="18" stroke-linecap="round"/>';
    s += '<path d="M122 244 L296 388" fill="none" stroke="#3a2788" stroke-width="12" stroke-linecap="round"/>';
    s += '<path d="M122 244 L296 388" fill="none" stroke="url(#pndG)" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 7"/>';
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
    /* bare head, more defined */
    s += '<ellipse cx="200" cy="142" rx="100" ry="90" fill="url(#pndFace)" ' + LN + '/>';
    s += '<path d="M114 172 Q110 184 118 196 M286 172 Q290 184 282 196" fill="none" stroke="#c9bdf0" stroke-width="3" stroke-linecap="round"/>';
    /* eye patches: sharp teardrops */
    s += '<path d="M126 128 Q160 112 188 146 Q190 182 160 190 Q126 190 120 158 Q118 140 126 128 Z" fill="' + P + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M274 128 Q240 112 212 146 Q210 182 240 190 Q274 190 280 158 Q282 140 274 128 Z" fill="' + P + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
    /* eyes with lids */
    s += '<ellipse cx="158" cy="154" rx="14" ry="12.5" fill="#fff" stroke="' + K + '" stroke-width="2.5"/><ellipse cx="242" cy="154" rx="14" ry="12.5" fill="#fff" stroke="' + K + '" stroke-width="2.5"/>';
    s += '<circle cx="160" cy="155" r="8.5" fill="' + PD + '"/><circle cx="240" cy="155" r="8.5" fill="' + PD + '"/>';
    s += '<circle cx="160" cy="155" r="5" fill="' + K + '"/><circle cx="240" cy="155" r="5" fill="' + K + '"/>';
    s += '<circle cx="163" cy="151.5" r="2.6" fill="#fff"/><circle cx="243" cy="151.5" r="2.6" fill="#fff"/>';
    s += '<path d="M143 150 Q158 138 173 148 M227 148 Q242 138 257 150" fill="none" stroke="' + K + '" stroke-width="3.5" stroke-linecap="round"/>';
    /* strong, kind brows */
    s += '<path d="M132 124 Q154 108 182 120 M218 120 Q246 108 268 124" fill="none" stroke="' + K + '" stroke-width="6.5" stroke-linecap="round"/>';
    /* muzzle */
    s += '<ellipse cx="200" cy="192" rx="46" ry="34" fill="#ffffff" stroke="#cbbff0" stroke-width="2.5"/>';
    /* nose */
    s += '<path d="M184 176 Q200 166 216 176 Q214 192 200 196 Q186 192 184 176 Z" fill="' + PD + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M192 175 Q200 171 208 175" fill="none" stroke="#c9b8ff" stroke-width="3" stroke-linecap="round"/>';
    /* smile with cheek creases */
    s += '<path d="M200 196 L200 204 M200 204 Q186 218 168 205 M200 204 Q214 218 232 205" fill="none" stroke="' + K + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<path d="M164 203 Q160 207 162 211 M236 203 Q240 207 238 211" fill="none" stroke="' + K + '" stroke-width="2.5" stroke-linecap="round"/>';
    s += '<ellipse cx="132" cy="198" rx="12" ry="7" fill="#ff9ec4" opacity=".5"/><ellipse cx="268" cy="198" rx="12" ry="7" fill="#ff9ec4" opacity=".5"/>';
    /* scars: one long down the left of the face past the eye, a small one on the right cheek */
    s += '<path d="M134 88 L120 132 L114 178" fill="none" stroke="#7a2f66" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<path d="M134 88 L120 132 L114 178" fill="none" stroke="#ffb3cf" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<path d="M126 104 L141 108 M120 134 L135 136 M116 160 L130 158" stroke="#7a2f66" stroke-width="3" stroke-linecap="round"/>';
    s += '<path d="M262 170 L282 190" fill="none" stroke="#7a2f66" stroke-width="5.5" stroke-linecap="round"/><path d="M262 170 L282 190" fill="none" stroke="#ffb3cf" stroke-width="2.6" stroke-linecap="round"/>';
    /* armoured fists at his sides */
    [[78, 346], [322, 346]].forEach(function (h) {
      s += '<rect x="' + (h[0] - 22) + '" y="' + (h[1] - 16) + '" width="44" height="36" rx="15" fill="url(#pndH)" ' + LN + '/>';
      s += '<path d="M' + (h[0] - 20) + ' ' + (h[1] - 4) + ' H' + (h[0] + 20) + '" stroke="' + G + '" stroke-width="4" stroke-linecap="round"/>';
    });
    return s;
  }

  MV.panda = {
    make: function () {
      var d = document.createElement('div');
      d.innerHTML = '<svg class="pnd" viewBox="-40 0 480 490" role="img" aria-label="The Friendly Giant Ancient Warrior, a purple space panda in armour with a big bamboo sword on his back">' + art() + '</svg>';
      return d.firstChild;
    }
  };
})(window.MV);
