/* The Black Knight: a tall, still knight in black steel with a glowing visor, resting both hands on a planted sword. Early design. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var n = 0, K = '#05040f', LN = 'stroke="' + K + '" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"';
  MV.knight = {
    make: function () {
      var u = 'knt' + (++n) + '_';
      function g(id) { return 'url(#' + u + id + ')'; }
      var s = '<svg class="knt" viewBox="0 0 300 420" role="img" aria-label="The Black Knight, a tall knight in black steel armour with a glowing amber visor, resting both hands on a planted sword" xmlns="http://www.w3.org/2000/svg">';
      s += '<defs>' +
        '<linearGradient id="' + u + 'v" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a6f8c"/><stop offset=".18" stop-color="#2b2e45"/><stop offset=".6" stop-color="#14152a"/><stop offset="1" stop-color="#090913"/></linearGradient>' +
        '<linearGradient id="' + u + 'h" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a0a16"/><stop offset=".22" stop-color="#3a3e5c"/><stop offset=".36" stop-color="#b9bfe0"/><stop offset=".48" stop-color="#2c2f4a"/><stop offset="1" stop-color="#07070f"/></linearGradient>' +
        '<linearGradient id="' + u + 'c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a0d1c"/><stop offset="1" stop-color="#0c0310"/></linearGradient>' +
        '<linearGradient id="' + u + 'b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6b7194"/><stop offset=".5" stop-color="#f1f3ff"/><stop offset="1" stop-color="#7b81a6"/></linearGradient>' +
        '<linearGradient id="' + u + 'o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0b8"/><stop offset=".5" stop-color="#e2b25a"/><stop offset="1" stop-color="#8f6a2a"/></linearGradient>' +
        '<radialGradient id="' + u + 'e" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#ffb23c" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a1c" stop-opacity="0"/></radialGradient>' +
        '</defs>';
      /* cape */
      s += '<path d="M72 118 Q38 270 48 408 L252 408 Q262 270 228 118 Z" fill="' + g('c') + '" ' + LN + '/>';
      s += '<path d="M96 150 Q84 280 88 404 M204 150 Q216 280 212 404 M150 170 L150 404" fill="none" stroke="#6a1a30" stroke-width="2.5" opacity=".55"/>';
      /* legs and boots */
      s += '<path d="M104 282 L146 282 L144 380 L98 380 Z" fill="' + g('h') + '" ' + LN + '/>';
      s += '<path d="M154 282 L196 282 L202 380 L156 380 Z" fill="' + g('h') + '" ' + LN + '/>';
      s += '<path d="M92 378 L146 378 L150 402 L80 402 Q80 384 92 378 Z" fill="' + g('v') + '" ' + LN + '/>';
      s += '<path d="M154 378 L208 378 Q220 384 220 402 L150 402 Z" fill="' + g('v') + '" ' + LN + '/>';
      s += '<ellipse cx="125" cy="318" rx="18" ry="11" fill="' + g('v') + '" ' + LN + '/><ellipse cx="175" cy="318" rx="18" ry="11" fill="' + g('v') + '" ' + LN + '/>';
      /* planted sword, point down between the feet */
      s += '<path d="M139 296 L161 296 L161 372 L150 410 L139 372 Z" fill="' + g('b') + '" ' + LN + '/>';
      s += '<path d="M150 300 V398" stroke="#4a4f72" stroke-width="2" opacity=".7"/>';
      s += '<rect x="102" y="284" width="96" height="13" rx="6" fill="' + g('o') + '" ' + LN + '/><circle cx="102" cy="290" r="7" fill="' + g('o') + '" ' + LN + '/><circle cx="198" cy="290" r="7" fill="' + g('o') + '" ' + LN + '/>';
      s += '<rect x="144" y="246" width="12" height="40" rx="4" fill="#1b1230" ' + LN + '/>';
      s += '<path d="M144 256 L156 252 M144 264 L156 260 M144 272 L156 268" stroke="#6a5aa8" stroke-width="2"/>';
      s += '<circle cx="150" cy="240" r="10" fill="' + g('o') + '" ' + LN + '/><circle cx="147" cy="237" r="2.6" fill="#fff"/>';
      /* torso */
      s += '<path d="M92 128 Q150 108 208 128 L202 262 Q150 284 98 262 Z" fill="' + g('h') + '" ' + LN + '/>';
      s += '<path d="M150 124 L150 270" stroke="#05040f" stroke-width="4"/><path d="M146 130 Q112 150 112 200" fill="none" stroke="#e6e9ff" stroke-width="3" opacity=".7" stroke-linecap="round"/>';
      [200, 222, 244].forEach(function (y, i) { s += '<path d="M99 ' + y + ' Q150 ' + (y + 16) + ' 201 ' + y + '" fill="none" stroke="' + K + '" stroke-width="4.5" stroke-linecap="round"/><path d="M101 ' + (y + 4) + ' Q150 ' + (y + 20) + ' 199 ' + (y + 4) + '" fill="none" stroke="#9aa0c8" stroke-width="2" opacity=".5" stroke-linecap="round"/>'; });
      s += '<path d="M104 262 Q150 284 196 262 L194 276 Q150 296 106 276 Z" fill="' + g('o') + '" ' + LN + '/>';
      s += '<circle cx="150" cy="190" r="9" fill="' + g('o') + '" ' + LN + '/><circle cx="147" cy="187" r="2.4" fill="#fff"/>';
      /* arms down to the pommel */
      s += '<path d="M86 150 L106 226 L146 254" fill="none" stroke="' + K + '" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<path d="M86 150 L106 226 L146 254" fill="none" stroke="#2a2d47" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<path d="M80 152 L100 224 L140 250" fill="none" stroke="#c4c9ea" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".7"/>';
      s += '<path d="M214 150 L194 226 L154 254" fill="none" stroke="' + K + '" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<path d="M214 150 L194 226 L154 254" fill="none" stroke="#1d1f35" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>';
      s += '<circle cx="106" cy="226" r="11" fill="' + g('o') + '" ' + LN + '/><circle cx="194" cy="226" r="11" fill="' + g('o') + '" ' + LN + '/>';
      s += '<rect x="136" y="244" width="28" height="20" rx="8" fill="' + g('v') + '" ' + LN + '/><path d="M142 250 H158" stroke="#c4c9ea" stroke-width="2.5" opacity=".7"/>';
      /* pauldrons */
      s += '<ellipse cx="82" cy="136" rx="34" ry="25" transform="rotate(-18 82 136)" fill="' + g('v') + '" ' + LN + '/><path d="M58 128 Q80 112 104 124" fill="none" stroke="#e6e9ff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/><path d="M62 146 Q84 156 104 142" fill="none" stroke="' + K + '" stroke-width="3.5"/><path d="M60 136 L52 118 L74 124 Z" fill="' + g('o') + '" ' + LN + '/>';
      s += '<ellipse cx="218" cy="136" rx="34" ry="25" transform="rotate(18 218 136)" fill="' + g('v') + '" ' + LN + '/><path d="M196 124 Q220 112 242 128" fill="none" stroke="#e6e9ff" stroke-width="3.5" stroke-linecap="round" opacity=".8"/><path d="M196 142 Q216 156 238 146" fill="none" stroke="' + K + '" stroke-width="3.5"/><path d="M240 136 L248 118 L226 124 Z" fill="' + g('o') + '" ' + LN + '/>';
      /* gorget and great helm */
      s += '<path d="M118 100 Q150 118 182 100 L186 124 Q150 140 114 124 Z" fill="' + g('v') + '" ' + LN + '/>';
      s += '<path d="M150 14 Q196 -6 232 26 Q204 22 172 30 Z" fill="' + g('c') + '" ' + LN + '/><path d="M150 14 Q178 8 208 14" fill="none" stroke="#a02848" stroke-width="2.5" opacity=".7"/>';
      s += '<path d="M110 52 Q110 16 150 14 Q190 16 190 52 L192 102 Q150 124 108 102 Z" fill="' + g('h') + '" ' + LN + '/>';
      s += '<path d="M150 16 V120" stroke="' + K + '" stroke-width="4"/>';
      s += '<ellipse cx="150" cy="63" rx="46" ry="16" fill="' + g('e') + '" class="knt-glow"/>';
      s += '<path d="M116 58 L184 58 L180 71 L120 71 Z" fill="#06050f" ' + LN + '/>';
      s += '<path d="M122 62 H178 V67 H122 Z" fill="#ffc24d" class="knt-eye"/><path d="M126 63 H174" stroke="#fff6cf" stroke-width="2" class="knt-eye"/>';
      s += '<path d="M120 84 H128 M120 92 H128 M172 84 H180 M172 92 H180" stroke="' + K + '" stroke-width="3" stroke-linecap="round"/>';
      s += '<path d="M118 34 Q130 20 146 18" fill="none" stroke="#e6e9ff" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>';
      s += '</svg>';
      var d = document.createElement('div'); d.innerHTML = s; return d.firstChild;
    }
  };
})(window.MV);
