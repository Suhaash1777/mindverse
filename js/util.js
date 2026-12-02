/* Shared helpers: storage, dates, DOM builder, moon icons, toast. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';

  var mem = {};
  MV.store = {
    get: function (k, d) {
      try {
        var v = localStorage.getItem(k);
        if (v !== null) return JSON.parse(v);
      } catch (e) {}
      return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : d;
    },
    set: function (k, v) {
      mem[k] = v;
      try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  var listeners = {};
  MV.on = function (n, f) { (listeners[n] = listeners[n] || []).push(f); };
  MV.emit = function (n, a) { (listeners[n] || []).forEach(function (f) { f(a); }); };

  MV.debounce = function (fn, ms) {
    var h = null;
    return function () {
      var a = arguments, c = this;
      clearTimeout(h);
      h = setTimeout(function () { fn.apply(c, a); }, ms);
    };
  };

  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  MV.dkey = function (d) {
    d = d || new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  };
  MV.today = function () { return MV.dkey(new Date()); };
  MV.parse = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  MV.addDays = function (k, n) { var d = MV.parse(k); d.setDate(d.getDate() + n); return MV.dkey(d); };
  MV.diffDays = function (a, b) { return Math.round((MV.parse(b) - MV.parse(a)) / 86400000); };
  MV.fmt = function (k, opt) {
    return MV.parse(k).toLocaleDateString('en-GB', opt || { weekday: 'long', day: 'numeric', month: 'long' });
  };

  /* el('div', {class:'x', text:'hi', onclick:fn}, [child, 'text']) */
  MV.el = function (tag, attrs, kids) {
    var e = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        var v = attrs[k];
        if (v === null || v === undefined || v === false) return;
        if (k === 'class') e.className = v;
        else if (k === 'text') e.textContent = v;
        else if (k === 'style') e.style.cssText = v;
        else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v);
        else e.setAttribute(k, v === true ? '' : v);
      });
    }
    (kids || []).forEach(function (c) {
      if (c === null || c === undefined || c === false) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  };

  /* Moon phase icon, i = 0..7 (new to waning crescent). Static SVG string. */
  MV.moon = function (i, size) {
    var TAU = Math.PI * 2, f = i / 8, d = '';
    var rx = Math.max(0.01, 8.5 * Math.abs(Math.cos(TAU * f)));
    if (i === 4) {
      d = 'M12 3.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17z';
    } else if (i > 0 && f < 0.5) {
      d = 'M12 3.5A8.5 8.5 0 0 1 12 20.5A' + rx.toFixed(2) + ' 8.5 0 0 ' + (f < 0.25 ? 0 : 1) + ' 12 3.5Z';
    } else if (i > 4) {
      d = 'M12 20.5A8.5 8.5 0 0 1 12 3.5A' + rx.toFixed(2) + ' 8.5 0 0 ' + (f < 0.75 ? 1 : 0) + ' 12 20.5Z';
    }
    return '<svg viewBox="0 0 24 24" width="' + size + '" height="' + size + '" aria-hidden="true" focusable="false">' +
      '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-opacity=".55" stroke-width="1"/>' +
      (d ? '<path d="' + d + '" fill="currentColor"/>' : '') + '</svg>';
  };

  var toastTimer = null;
  MV.toast = function (msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 3600);
  };

  /* Shared UI state for the map and the panel. */
  MV.S = { sel: null, star: null, hover: null, hoverStar: null, view: 'map' };
})(window.MV);
