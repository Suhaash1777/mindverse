/* The Friendly Giant Ancient Warrior: a big, gentle space panda in purple armour. Early design. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var K = '#0c0a22', P = '#7a5cdf', PD = '#4a33a6', PL = '#a98ff7', F = '#f1ecff', G = '#e2c586', GD = '#b8975a';

  function star(x, y, r, fill) {
    var q = r * 0.28;
    return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + q) + ' ' + (y - q) + ' L' + (x + r) + ' ' + y + ' L' + (x + q) + ' ' + (y + q) + ' L' + x + ' ' + (y + r) + ' L' + (x - q) + ' ' + (y + q) + ' L' + (x - r) + ' ' + y + ' L' + (x - q) + ' ' + (y - q) + ' Z" fill="' + (fill || '#fff6d8') + '"/>';
  }

  function art() {
    var s = '';
    var line = 'stroke="' + K + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
    /* floating stars */
    s += star(52, 70, 9) + star(352, 56, 11) + star(34, 250, 6) + star(372, 240, 7) + star(70, 420, 6) + star(340, 430, 8);
    /* cape */
    s += '<path d="M118 232 C70 300 62 400 84 452 L316 452 C338 400 330 300 282 232 Z" fill="#1d1a5c" ' + line + '/>';
    s += star(104, 340, 4) + star(296, 372, 4) + star(130, 420, 3) + star(272, 318, 3);
    /* legs */
    s += '<ellipse cx="146" cy="420" rx="50" ry="36" fill="' + P + '" ' + line + '/>';
    s += '<ellipse cx="254" cy="420" rx="50" ry="36" fill="' + P + '" ' + line + '/>';
    s += '<path d="M104 436 Q146 462 190 436 L190 446 Q146 474 104 446 Z" fill="' + G + '" ' + line + '/>';
    s += '<path d="M210 436 Q254 462 296 436 L296 446 Q254 474 210 446 Z" fill="' + G + '" ' + line + '/>';
    s += '<ellipse cx="146" cy="432" rx="22" ry="12" fill="' + PL + '" opacity=".55"/><ellipse cx="254" cy="432" rx="22" ry="12" fill="' + PL + '" opacity=".55"/>';
    /* arms */
    s += '<ellipse cx="88" cy="318" rx="34" ry="62" transform="rotate(14 88 318)" fill="' + P + '" ' + line + '/>';
    s += '<ellipse cx="312" cy="318" rx="34" ry="62" transform="rotate(-14 312 318)" fill="' + P + '" ' + line + '/>';
    s += '<path d="M62 344 Q92 360 120 344 L116 366 Q90 380 66 366 Z" fill="' + G + '" ' + line + '/>';
    s += '<path d="M280 344 Q308 360 338 344 L334 366 Q310 380 284 366 Z" fill="' + G + '" ' + line + '/>';
    /* belly and chest armour */
    s += '<ellipse cx="200" cy="318" rx="112" ry="118" fill="' + F + '" ' + line + '/>';
    s += '<path d="M132 262 Q200 236 268 262 L258 352 Q200 388 142 352 Z" fill="' + P + '" ' + line + '/>';
    s += '<path d="M132 262 Q200 236 268 262" fill="none" stroke="' + G + '" stroke-width="7" stroke-linecap="round"/>';
    s += '<path d="M142 352 Q200 388 258 352" fill="none" stroke="' + G + '" stroke-width="7" stroke-linecap="round"/>';
    s += '<circle cx="200" cy="312" r="30" fill="' + PD + '" stroke="' + G + '" stroke-width="5"/>' + star(200, 312, 19);
    s += '<path d="M150 276 Q200 262 250 276" fill="none" stroke="' + PL + '" stroke-width="4" stroke-linecap="round" opacity=".7"/>';
    /* shoulder plates */
    s += '<ellipse cx="120" cy="262" rx="36" ry="26" transform="rotate(-18 120 262)" fill="' + PD + '" stroke="' + G + '" stroke-width="5"/>' + star(118, 262, 8);
    s += '<ellipse cx="280" cy="262" rx="36" ry="26" transform="rotate(18 280 262)" fill="' + PD + '" stroke="' + G + '" stroke-width="5"/>' + star(282, 262, 8);
    /* ears */
    s += '<circle cx="122" cy="62" r="34" fill="' + P + '" ' + line + '/><circle cx="122" cy="64" r="16" fill="' + PL + '" opacity=".6"/>';
    s += '<circle cx="278" cy="62" r="34" fill="' + P + '" ' + line + '/><circle cx="278" cy="64" r="16" fill="' + PL + '" opacity=".6"/>';
    /* head */
    s += '<ellipse cx="200" cy="144" rx="100" ry="88" fill="' + F + '" ' + line + '/>';
    /* circlet */
    s += '<path d="M104 112 Q200 70 296 112 L292 132 Q200 92 108 132 Z" fill="' + G + '" ' + line + '/>';
    s += '<circle cx="200" cy="96" r="14" fill="' + PD + '" stroke="' + K + '" stroke-width="3"/>' + star(200, 96, 10);
    /* eye patches */
    s += '<ellipse cx="156" cy="156" rx="25" ry="31" transform="rotate(24 156 156)" fill="' + P + '"/>';
    s += '<ellipse cx="244" cy="156" rx="25" ry="31" transform="rotate(-24 244 156)" fill="' + P + '"/>';
    s += '<circle cx="158" cy="154" r="11" fill="#fff"/><circle cx="242" cy="154" r="11" fill="#fff"/>';
    s += '<circle cx="160" cy="155" r="6.5" fill="' + K + '"/><circle cx="240" cy="155" r="6.5" fill="' + K + '"/>';
    s += '<circle cx="162" cy="152" r="2.4" fill="#fff"/><circle cx="242" cy="152" r="2.4" fill="#fff"/>';
    /* nose, smile, cheeks */
    s += '<path d="M188 180 Q200 172 212 180 Q210 192 200 194 Q190 192 188 180 Z" fill="' + PD + '" ' + 'stroke="' + K + '" stroke-width="3" stroke-linejoin="round"/>';
    s += '<path d="M200 194 L200 202 M200 202 Q188 214 174 204 M200 202 Q212 214 226 204" fill="none" stroke="' + K + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>';
    s += '<ellipse cx="136" cy="190" rx="14" ry="8" fill="#ff9ec4" opacity=".5"/><ellipse cx="264" cy="190" rx="14" ry="8" fill="#ff9ec4" opacity=".5"/>';
    /* paws holding a star */
    s += '<ellipse cx="170" cy="368" rx="24" ry="20" fill="' + P + '" ' + line + '/><ellipse cx="230" cy="368" rx="24" ry="20" fill="' + P + '" ' + line + '/>';
    s += star(200, 356, 22, G).replace('fill="' + G + '"', 'fill="' + G + '" stroke="' + K + '" stroke-width="3" stroke-linejoin="round"');
    return s;
  }

  MV.panda = {
    make: function () {
      var d = document.createElement('div');
      d.innerHTML = '<svg class="pnd" viewBox="0 0 400 480" role="img" aria-label="The Friendly Giant Ancient Warrior, a purple space panda">' + art() + '</svg>';
      return d.firstChild;
    }
  };
})(window.MV);
