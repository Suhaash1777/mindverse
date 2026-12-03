/* The constellation map: layout, drawing, camera, zoom, pan, hover and taps. */
window.MV = window.MV || {};
(function (MV) {
  'use strict';
  var S = MV.S, CONS = MV.CONS, TOP = MV.TOPICS, D = MV.data, TAU = Math.PI * 2;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var stage, canvas, ctx, labelsEl, meBtn, panel, navEl;
  var W = 0, H = 0, dpr = 1, mobile = false, t = 0;
  var L = { cx: 0, cy: 0, rx: 0, ry: 0, s: 40, labelH: 40, labelHalfW: 70 };
  var me = { r: 21 }, meHov = 0;
  var cons = [], bg = [], clusters = [], orbs = [], dust = [], labels = [], links = [];
  var cam = { k: 1, fx: 0, fy: 0, ax: 0, ay: 0 };
  var camT = { k: 1, fx: 0, fy: 0, ax: 0, ay: 0 };
  var px = 0, py = 0, tpx = 0, tpy = 0, burstFx = null;
  var meGlow, SPR, conGlow = [];
  var MINK = 0.55, MAXK = 4.2;

  function mulberry(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var x = Math.imul(seed ^ seed >>> 15, 1 | seed);
      x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
      return ((x ^ x >>> 14) >>> 0) / 4294967296;
    };
  }
  function hexRgb(h) {
    var n = parseInt(h.slice(1), 16);
    return (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255);
  }
  function makeGlow(rgb) {
    var c = document.createElement('canvas');
    c.width = c.height = 128;
    var g = c.getContext('2d');
    var gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(' + rgb + ',0.7)');
    gr.addColorStop(0.18, 'rgba(' + rgb + ',0.3)');
    gr.addColorStop(0.45, 'rgba(' + rgb + ',0.08)');
    gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    return c;
  }
  function sparkle(x, y, Lg, fill) {
    var m = Lg * 0.14;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x, y - Lg);
    ctx.quadraticCurveTo(x + m, y - m, x + Lg, y);
    ctx.quadraticCurveTo(x + m, y + m, x, y + Lg);
    ctx.quadraticCurveTo(x - m, y + m, x - Lg, y);
    ctx.quadraticCurveTo(x - m, y - m, x, y - Lg);
    ctx.closePath();
    ctx.fill();
  }

  /* ---------- camera ---------- */
  function toScreen(x, y) { return [(x - cam.fx) * cam.k + cam.ax, (y - cam.fy) * cam.k + cam.ay]; }
  function toWorld(x, y) { return [(x - cam.ax) / cam.k + cam.fx, (y - cam.ay) / cam.k + cam.fy]; }
  function syncT() { camT.k = cam.k; camT.fx = cam.fx; camT.fy = cam.fy; camT.ax = cam.ax; camT.ay = cam.ay; }
  function snap() { cam.k = camT.k; cam.fx = camT.fx; cam.fy = camT.fy; cam.ax = camT.ax; cam.ay = camT.ay; }
  function zoomAt(sx, sy, nk) {
    nk = Math.max(MINK, Math.min(MAXK, nk));
    var w = toWorld(sx, sy);
    cam.k = nk;
    cam.fx = w[0] - (sx - cam.ax) / nk;
    cam.fy = w[1] - (sy - cam.ay) / nk;
    syncT();
  }

  function focus() {
    if (S.sel === null) {
      camT = { k: 1, fx: L.cx, fy: L.cy, ax: L.cx, ay: L.cy };
      if (reduce) snap();
      return;
    }
    var x0 = 0, x1 = W, y0 = mobile ? 62 : 72, y1 = H;
    var open = panel && panel.classList.contains('open');
    if (open) {
      if (mobile) y1 = H - Math.min(panel.offsetHeight, H * 0.6) - (navEl ? navEl.offsetHeight : 58);
      else x1 = W - panel.offsetWidth;
    }
    var fw = Math.max(120, x1 - x0), fh = Math.max(120, y1 - y0);
    var ax = (x0 + x1) / 2, ay = (y0 + y1) / 2;
    if (S.sel === 'me') {
      var kx = (fw - 12) / (2 * (L.rx + Math.max(L.s, L.labelHalfW)));
      var ky = (fh - 12) / (2 * (L.ry + L.s) + L.labelH);
      camT = { k: Math.min(1, kx, ky), fx: L.cx, fy: L.cy + L.labelH / 2, ax: ax, ay: ay };
    } else {
      var c = cons[S.sel];
      var k = Math.max(1, Math.min(2.6, Math.min(fw, fh) * (mobile ? 0.3 : 0.25) / c.s));
      camT = { k: k, fx: c.cx, fy: c.cy + 8, ax: ax, ay: ay };
    }
    if (reduce) snap();
  }

  /* ---------- layout ---------- */
  function layout() {
    var r = stage.getBoundingClientRect();
    W = r.width; H = r.height;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    mobile = W < 720;

    var top = mobile ? 78 : 88;
    var bottom = mobile ? 118 : 118;
    var labelH = mobile ? 48 : 40;
    var labelHalfW = mobile ? 52 : 80;
    var availW = W / 2 - 10;
    var availH = (H - top - bottom - labelH) / 2;
    var f = mobile ? 0.22 : 0.27;
    var s = Math.max(24, Math.min(Math.min(availW, availH + labelH / 2) * f, 96));
    var rx = Math.max(availW - Math.max(s, labelHalfW) - 6, s * 1.5);
    var ry = Math.max(availH - s, s * 1.4);
    var cx = W / 2;
    var cy = top + ry + s;
    L = { cx: cx, cy: cy, rx: rx, ry: ry, s: s, labelH: labelH, labelHalfW: labelHalfW };
    me.r = mobile ? 18 : 21;

    var old = cons;
    cons = CONS.map(function (c, i) {
      var th = -Math.PI / 2 + i * Math.PI / 4;
      var ccx = cx + rx * Math.cos(th), ccy = cy + ry * Math.sin(th);
      var rnd = mulberry(1000 + i * 37);
      var stars = c.pts.map(function (p) {
        return {
          x: ccx + (p[0] + (rnd() - 0.5) * 0.06) * s,
          y: ccy + (p[1] + (rnd() - 0.5) * 0.06) * s,
          r: (1.6 + rnd() * 1.7) * Math.max(0.85, Math.min(1.35, s / 62)),
          ph: rnd() * TAU, sp: 0.45 + rnd() * 0.8
        };
      });
      var hub = 0, bd = 1e9;
      stars.forEach(function (st, j) {
        var d = Math.hypot(st.x - cx, st.y - cy);
        if (d < bd) { bd = d; hub = j; }
      });
      var motes = [];
      for (var m = 0; m < 6; m++) {
        motes.push({ a: rnd() * TAU, rad: s * (0.95 + rnd() * 0.65), sp: (0.05 + rnd() * 0.07) * (rnd() < 0.5 ? -1 : 1), ph: rnd() * TAU, R: 5 + rnd() * 6 });
      }
      return {
        i: i, name: c.name, color: c.color, rgb: c.rgb, glow: conGlow[i], edges: c.edges,
        cx: ccx, cy: ccy, s: s, stars: stars, hub: hub, motes: motes, n: 0, frac: 0,
        hov: old[i] ? old[i].hov : 0, vis: old[i] ? old[i].vis : 1
      };
    });
    refresh();

    links = MV.LINKS.map(function (l) {
      return { a: cons[l.a[0]].stars[l.a[1]], b: cons[l.b[0]].stars[l.b[1]], ca: cons[l.a[0]], cb: cons[l.b[0]], la: l.a, lb: l.b };
    });

    var rb = mulberry(77);
    var tints = ['rgb(245,235,215)', 'rgb(214,222,240)', 'rgb(245,235,215)', 'rgb(187,168,232)', 'rgb(217,197,154)'];
    var n = Math.max(120, Math.min(360, Math.round(W * H / 4800)));
    bg = [];
    for (var q = 0; q < n; q++) {
      var spark = rb() < 0.09;
      var o = {
        x: rb(), y: rb(), r: 0.35 + rb() * rb() * 1.2, d: 0.2 + rb() * 0.8,
        a: 0.22 + rb() * 0.5, ph: rb() * TAU, sp: 0.35 + rb() * 1.1,
        col: tints[Math.floor(rb() * tints.length)], spark: spark, L: 2.4 + rb() * 2.6
      };
      if (spark) o.a = 0.35 + rb() * 0.4;
      bg.push(o);
    }
    var cpos = [[0.07, 0.2], [0.92, 0.34], [0.1, 0.7], [0.88, 0.76], [0.3, 0.08], [0.7, 0.9]];
    clusters = cpos.map(function (p) {
      var pts = [[0, 0]], x = 0, y = 0;
      var cnt = 4 + Math.floor(rb() * 2);
      for (var u = 1; u < cnt; u++) { x += 14 + rb() * 18; y += (rb() - 0.5) * 34; pts.push([x, y]); }
      return { x: p[0], y: p[1], pts: pts, ph: rb() * TAU };
    });
    orbs = [];
    var mn = Math.min(W, H);
    for (var o2 = 0; o2 < 6; o2++) {
      orbs.push({ x: rb(), y: rb(), R: mn * (0.1 + rb() * 0.14), c: Math.floor(rb() * SPR.length), a: 0.07 + rb() * 0.07, ph: rb() * TAU, sp: 0.04 + rb() * 0.05, ax: 20 + rb() * 40, ay: 15 + rb() * 30 });
    }
    var dn = Math.max(28, Math.min(70, Math.round(W * H / 16000)));
    dust = [];
    for (var m2 = 0; m2 < dn; m2++) {
      dust.push({ x: rb(), y: rb(), vx: (rb() - 0.5) * 0.004, vy: -(0.004 + rb() * 0.008), z: 0.3 + rb() * 0.7, r: 0.6 + rb() * 1.4, a: 0.25 + rb() * 0.35, ph: rb() * TAU, sp: 0.5 + rb() * 1.0, c: Math.floor(rb() * SPR.length) });
    }
  }

  function refresh() {
    cons.forEach(function (c) {
      c.n = D.lit(c.i);
      c.frac = c.n / c.stars.length;
    });
  }

  /* ---------- drawing ---------- */
  function sameStar(s, ci, j) { return s && s.ci === ci && s.j === j; }

  function draw() {
    var i, j, c, st;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';

    for (i = 0; i < bg.length; i++) {
      var b = bg[i];
      var tw = reduce ? 1 : 0.6 + 0.4 * Math.sin(t * b.sp + b.ph);
      var bx = b.x * W - px * b.d * 12, by = b.y * H - py * b.d * 12;
      ctx.globalAlpha = tw * b.a;
      if (b.spark) sparkle(bx, by, b.L, b.col);
      else { ctx.fillStyle = b.col; ctx.beginPath(); ctx.arc(bx, by, b.r, 0, TAU); ctx.fill(); }
    }
    ctx.globalAlpha = 1;

    var cs = Math.max(0.7, Math.min(1.3, Math.min(W, H) / 800));
    ctx.lineWidth = 1;
    for (i = 0; i < clusters.length; i++) {
      var cl = clusters[i], ox = cl.x * W - px * 10, oy = cl.y * H - py * 10;
      ctx.strokeStyle = 'rgba(187,168,232,0.13)';
      ctx.beginPath();
      for (j = 0; j < cl.pts.length; j++) {
        var qx = ox + cl.pts[j][0] * cs, qy = oy + cl.pts[j][1] * cs;
        if (j) ctx.lineTo(qx, qy); else ctx.moveTo(qx, qy);
      }
      ctx.stroke();
      ctx.fillStyle = 'rgb(187,168,232)';
      for (j = 0; j < cl.pts.length; j++) {
        var tq = reduce ? 1 : 0.55 + 0.45 * Math.sin(t * 0.9 + cl.ph + j);
        ctx.globalAlpha = 0.5 * tq;
        ctx.beginPath(); ctx.arc(ox + cl.pts[j][0] * cs, oy + cl.pts[j][1] * cs, 1.3, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < orbs.length; i++) {
      var o = orbs[i];
      var ox2 = o.x * W + Math.sin(t * o.sp + o.ph) * o.ax - px * 18;
      var oy2 = o.y * H + Math.cos(t * o.sp * 0.8 + o.ph) * o.ay - py * 18;
      ctx.globalAlpha = o.a * (reduce ? 1 : 0.85 + 0.15 * Math.sin(t * 0.3 + o.ph));
      ctx.drawImage(SPR[o.c], ox2 - o.R, oy2 - o.R, 2 * o.R, 2 * o.R);
    }
    for (i = 0; i < dust.length; i++) {
      var d = dust[i];
      var dx = (((d.x + t * d.vx) % 1) + 1) % 1 * W - px * d.z * 22;
      var dy = (((d.y + t * d.vy) % 1) + 1) % 1 * H - py * d.z * 22;
      var twd = reduce ? 1 : 0.55 + 0.45 * Math.sin(t * d.sp + d.ph);
      var DR = d.r * 5;
      ctx.globalAlpha = d.a * twd;
      ctx.drawImage(SPR[d.c], dx - DR, dy - DR, 2 * DR, 2 * DR);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    /* world space */
    var k = cam.k, lw = 1 / k;
    ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * (cam.ax - cam.fx * k), dpr * (cam.ay - cam.fy * k));

    ctx.lineWidth = lw;
    ctx.setLineDash([2 * lw, 8 * lw]);
    ctx.strokeStyle = 'rgba(217,197,154,0.17)';
    ctx.beginPath(); ctx.ellipse(L.cx, L.cy, L.rx, L.ry, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(187,168,232,0.14)';
    ctx.beginPath(); ctx.ellipse(L.cx, L.cy, L.rx * 0.38, L.ry * 0.38, 0, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);

    var a1 = t * 0.07 + 0.6, a2 = -t * 0.025 + 2.4;
    var m1x = L.cx + L.rx * 0.38 * Math.cos(a1), m1y = L.cy + L.ry * 0.38 * Math.sin(a1);
    var m2x = L.cx + L.rx * Math.cos(a2), m2y = L.cy + L.ry * Math.sin(a2);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.7; ctx.drawImage(meGlow, m1x - 11, m1y - 11, 22, 22);
    ctx.globalAlpha = 0.5; ctx.drawImage(SPR[0], m2x - 10, m2y - 10, 20, 20);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#F5EBD7'; ctx.beginPath(); ctx.arc(m1x, m1y, 2.2, 0, TAU); ctx.fill();
    ctx.fillStyle = '#BBA8E8'; ctx.beginPath(); ctx.arc(m2x, m2y, 1.8, 0, TAU); ctx.fill();

    /* spokes from ME */
    var meAll = S.sel === 'me';
    for (i = 0; i < cons.length; i++) {
      c = cons[i];
      var h = c.stars[c.hub];
      var a = (meAll ? 0.55 : 0.2 + 0.55 * c.hov) * c.vis;
      var g = ctx.createLinearGradient(L.cx, L.cy, h.x, h.y);
      g.addColorStop(0, 'rgba(217,197,154,' + (a * 0.75) + ')');
      g.addColorStop(1, 'rgba(' + c.rgb + ',' + a + ')');
      ctx.strokeStyle = g;
      ctx.lineWidth = (1 + 0.6 * c.hov) * lw;
      ctx.beginPath(); ctx.moveTo(L.cx, L.cy); ctx.lineTo(h.x, h.y); ctx.stroke();
    }

    /* links between related topics */
    var hs = S.hoverStar, ss = S.star;
    for (i = 0; i < links.length; i++) {
      var lk = links[i];
      var inv = sameStar(hs, lk.la[0], lk.la[1]) || sameStar(hs, lk.lb[0], lk.lb[1]) || sameStar(ss, lk.la[0], lk.la[1]) || sameStar(ss, lk.lb[0], lk.lb[1]);
      var near = S.sel === lk.la[0] || S.sel === lk.lb[0];
      var va = (inv || near) ? 1 : Math.min(lk.ca.vis, lk.cb.vis);
      var al = (inv ? 0.85 : near ? 0.34 : 0.12) * va;
      var mx = (lk.a.x + lk.b.x) / 2, my = (lk.a.y + lk.b.y) / 2;
      var qxc = mx + (L.cx - mx) * 0.38, qyc = my + (L.cy - my) * 0.38;
      var gg = ctx.createLinearGradient(lk.a.x, lk.a.y, lk.b.x, lk.b.y);
      gg.addColorStop(0, 'rgba(' + lk.ca.rgb + ',' + al + ')');
      gg.addColorStop(1, 'rgba(' + lk.cb.rgb + ',' + al + ')');
      ctx.strokeStyle = gg;
      ctx.lineWidth = (inv ? 1.9 : 1) * lw;
      if (!inv) ctx.setLineDash([3 * lw, 5 * lw]);
      ctx.beginPath(); ctx.moveTo(lk.a.x, lk.a.y); ctx.quadraticCurveTo(qxc, qyc, lk.b.x, lk.b.y); ctx.stroke();
      ctx.setLineDash([]);
      if (inv && !reduce) {
        var p = (t * 0.35) % 1, u = 1 - p;
        var sx = u * u * lk.a.x + 2 * u * p * qxc + p * p * lk.b.x;
        var sy = u * u * lk.a.y + 2 * u * p * qyc + p * p * lk.b.y;
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.9 * Math.sin(p * Math.PI);
        ctx.drawImage(meGlow, sx - 9, sy - 9, 18, 18);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
      }
    }

    if (!reduce) {
      ctx.globalCompositeOperation = 'lighter';
      for (i = 0; i < cons.length; i++) {
        c = cons[i];
        var on = meAll ? 0.6 : c.hov;
        if (on < 0.05) continue;
        var hh = c.stars[c.hub];
        var pp = (t * 0.28 + c.i * 0.13) % 1;
        ctx.globalAlpha = on * 0.9 * Math.sin(pp * Math.PI);
        ctx.drawImage(c.glow, L.cx + (hh.x - L.cx) * pp - 10, L.cy + (hh.y - L.cy) * pp - 10, 20, 20);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    }

    /* constellations */
    for (i = 0; i < cons.length; i++) {
      c = cons[i];
      var v = c.vis, hv = c.hov;
      var hi = hs && hs.ci === c.i ? hs.j : (ss && ss.ci === c.i ? ss.j : -1);

      if (c.frac >= 1) {
        ctx.strokeStyle = 'rgba(217,197,154,' + (0.32 * v) + ')';
        ctx.lineWidth = lw;
        ctx.setLineDash([2 * lw, 6 * lw]);
        ctx.beginPath(); ctx.arc(c.cx, c.cy, c.s * 1.22, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.strokeStyle = 'rgba(' + c.rgb + ',' + ((0.5 + 0.4 * hv + 0.12 * c.frac) * v) + ')';
      ctx.lineWidth = (1.2 + 0.8 * hv) * lw;
      ctx.beginPath();
      c.edges.forEach(function (e) {
        var A = c.stars[e[0]], B = c.stars[e[1]];
        ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
      });
      ctx.stroke();

      if (hi >= 0) {
        for (var pass = 0; pass < 2; pass++) {
          ctx.strokeStyle = pass ? 'rgba(245,235,215,' + (0.85 * v) + ')' : 'rgba(' + c.rgb + ',' + (0.9 * v) + ')';
          ctx.lineWidth = (pass ? 1.8 : 4.2) * lw;
          ctx.globalAlpha = pass ? 1 : 0.35;
          ctx.beginPath();
          c.edges.forEach(function (e) {
            if (e[0] === hi || e[1] === hi) {
              var A = c.stars[e[0]], B = c.stars[e[1]];
              ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y);
            }
          });
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }

      ctx.globalCompositeOperation = 'lighter';
      for (j = 0; j < c.stars.length; j++) {
        st = c.stars[j];
        var tws = reduce ? 1 : 0.78 + 0.22 * Math.sin(t * st.sp + st.ph);
        var sh = hi === j ? 1 : 0;
        var R = st.r * (9 + 5 * hv + 5 * sh);
        ctx.globalAlpha = (0.7 + 0.25 * hv) * tws * v;
        ctx.drawImage(c.glow, st.x - R, st.y - R, 2 * R, 2 * R);
        var R2 = st.r * 20;
        ctx.globalAlpha = (0.18 + 0.12 * hv) * tws * v;
        ctx.drawImage(c.glow, st.x - R2, st.y - R2, 2 * R2, 2 * R2);
        if (D.isDone(c.i, j)) {
          var RD = st.r * (15 + (reduce ? 0 : 2 * Math.sin(t * 1.1 + st.ph)));
          ctx.globalAlpha = 0.55 * v;
          ctx.drawImage(meGlow, st.x - RD, st.y - RD, 2 * RD, 2 * RD);
        }
      }
      for (j = 0; j < c.motes.length; j++) {
        var mo = c.motes[j];
        var mx2 = c.cx + Math.cos(mo.a + t * mo.sp) * mo.rad, my2 = c.cy + Math.sin(mo.a + t * mo.sp * 0.8) * mo.rad * 0.85;
        var tm = reduce ? 1 : 0.5 + 0.5 * Math.sin(t * 0.8 + mo.ph);
        ctx.globalAlpha = (0.2 + 0.3 * tm + 0.2 * hv) * v;
        ctx.drawImage(c.glow, mx2 - mo.R, my2 - mo.R, 2 * mo.R, 2 * mo.R);
      }
      ctx.globalCompositeOperation = 'source-over';

      for (j = 0; j < c.stars.length; j++) {
        st = c.stars[j];
        var dn = D.isDone(c.i, j);
        ctx.globalAlpha = 0.95 * v;
        ctx.fillStyle = dn ? '#D9C59A' : '#F5EBD7';
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r * (1.1 + 0.3 * hv + (dn ? 0.25 : 0)), 0, TAU); ctx.fill();
        ctx.globalAlpha = (dn ? 0.8 : 0.45) * v; ctx.strokeStyle = '#D9C59A'; ctx.lineWidth = 0.9 * lw;
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r * (1.9 + 0.3 * hv), 0, TAU); ctx.stroke();
        if (dn) { ctx.globalAlpha = 0.85 * v; sparkle(st.x, st.y, st.r * 3.4, 'rgba(217,197,154,1)'); }
      }
      ctx.globalAlpha = 1;

      var SL = Math.max(7, c.s * 0.2) * (1 + 0.3 * hv + 0.35 * c.frac) * (reduce ? 1 : 1 + 0.06 * Math.sin(t * 1.6 + c.i));
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (0.4 + 0.25 * hv + 0.2 * c.frac) * v;
      ctx.drawImage(c.glow, c.cx - SL * 3.4, c.cy - SL * 3.4, SL * 6.8, SL * 6.8);
      ctx.globalCompositeOperation = 'source-over';
      sparkle(c.cx, c.cy, SL, 'rgba(' + c.rgb + ',' + (0.95 * v) + ')');
      sparkle(c.cx, c.cy, SL * 0.5, 'rgba(217,197,154,' + (0.95 * v) + ')');
      ctx.globalAlpha = 1;

      if (hi >= 0 && c.stars[hi]) {
        st = c.stars[hi];
        var pr = reduce ? 0 : Math.sin(t * 2.4) * 0.5 + 0.5;
        ctx.strokeStyle = 'rgba(217,197,154,0.95)';
        ctx.lineWidth = 1.3 * lw;
        ctx.beginPath(); ctx.arc(st.x, st.y, st.r * 3.6 + pr * 2, 0, TAU); ctx.stroke();
      }
    }

    if (burstFx) {
      var bp = (t - burstFx.t0) / 1.8;
      if (bp >= 1 || reduce) burstFx = null;
      else {
        var bs = cons[burstFx.ci].stars[burstFx.j];
        ctx.strokeStyle = 'rgba(217,197,154,' + (0.7 * (1 - bp)) + ')';
        ctx.lineWidth = 1.4 * lw;
        ctx.beginPath(); ctx.arc(bs.x, bs.y, bs.r * (3 + 16 * bp), 0, TAU); ctx.stroke();
      }
    }

    /* ME */
    var mh = meHov;
    var tf = D.total() / (cons.length * 6);
    var pulse = reduce ? 0 : Math.sin(t * 1.1);
    var MR = me.r * (6 + mh * 1.4 + pulse * 0.5 + tf * 1.6);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.9;
    ctx.drawImage(meGlow, L.cx - MR, L.cy - MR, 2 * MR, 2 * MR);
    ctx.globalAlpha = 0.5 + 0.25 * mh;
    ctx.save();
    ctx.translate(L.cx, L.cy);
    ctx.rotate(reduce ? 0 : t * 0.03);
    for (var q = 0; q < 2; q++) {
      if (q) ctx.rotate(Math.PI / 2);
      var Lg = me.r * (3.4 + mh * 0.6), w = me.r * 0.16;
      ctx.fillStyle = 'rgba(217,197,154,0.55)';
      ctx.beginPath(); ctx.moveTo(0, -Lg); ctx.lineTo(w, 0); ctx.lineTo(0, Lg); ctx.lineTo(-w, 0); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(217,197,154,0.3)';
    ctx.lineWidth = lw;
    ctx.setLineDash([3 * lw, 6 * lw]);
    ctx.lineDashOffset = reduce ? 0 : -t * 4 * lw;
    ctx.beginPath(); ctx.arc(L.cx, L.cy, me.r * 2.3, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    var dg = ctx.createRadialGradient(L.cx - me.r * 0.3, L.cy - me.r * 0.3, 0, L.cx, L.cy, me.r);
    dg.addColorStop(0, '#F5EBD7'); dg.addColorStop(0.6, '#D9C59A'); dg.addColorStop(1, '#D9C59A');
    ctx.fillStyle = dg;
    ctx.beginPath(); ctx.arc(L.cx, L.cy, me.r, 0, TAU); ctx.fill();
  }

  function placeUI() {
    var ms = toScreen(L.cx, L.cy);
    var d = me.r * 2 * cam.k;
    meBtn.style.transform = 'translate(' + ms[0].toFixed(1) + 'px,' + ms[1].toFixed(1) + 'px) translate(-50%,-50%)';
    meBtn.style.width = meBtn.style.height = d.toFixed(1) + 'px';
    meBtn.style.fontSize = (me.r * cam.k * 0.85).toFixed(1) + 'px';
    var vis = ms[0] > -d && ms[0] < W + d && ms[1] > -d && ms[1] < H + d;
    meBtn.style.visibility = vis ? 'visible' : 'hidden';
    for (var i = 0; i < labels.length; i++) {
      var c = cons[i], p = toScreen(c.cx, c.cy);
      labels[i].style.transform = 'translate(' + p[0].toFixed(1) + 'px,' + (p[1] + c.s * cam.k + 6).toFixed(1) + 'px) translate(-50%,0)';
    }
    if (S.hoverStar) {
      var sp = toScreen(cons[S.hoverStar.ci].stars[S.hoverStar.j].x, cons[S.hoverStar.ci].stars[S.hoverStar.j].y);
      MV.tip.move(sp[0], sp[1]);
    }
  }

  /* ---------- input ---------- */
  function localPt(e) {
    var r = canvas.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }
  function hitStar(sx, sy, rad) {
    var best = null, bd = rad;
    cons.forEach(function (c) {
      if (c.vis < 0.5) return;
      c.stars.forEach(function (st, j) {
        var p = toScreen(st.x, st.y), d = Math.hypot(sx - p[0], sy - p[1]);
        if (d < bd) { bd = d; best = { ci: c.i, j: j, sx: p[0], sy: p[1] }; }
      });
    });
    return best;
  }
  function hitAny(sx, sy, touch) {
    var s = hitStar(sx, sy, touch ? 24 : 15);
    if (s) return { type: 'star', s: s };
    var ms = toScreen(L.cx, L.cy);
    if (Math.hypot(sx - ms[0], sy - ms[1]) < me.r * cam.k + 14) return { type: 'me' };
    var w = toWorld(sx, sy), best = null, bd = 1e9;
    cons.forEach(function (c) {
      var d = Math.hypot(w[0] - c.cx, w[1] - c.cy);
      if (d < c.s * 1.2 && d < bd) { bd = d; best = c.i; }
    });
    return best !== null ? { type: 'con', i: best } : null;
  }

  function setHover(h, star) {
    S.hover = h;
    var prev = S.hoverStar;
    S.hoverStar = star ? { ci: star.ci, j: star.j } : null;
    if (S.hoverStar) MV.tip.show(S.hoverStar.ci, S.hoverStar.j, star.sx, star.sy);
    else if (prev) MV.tip.hide();
    canvas.style.cursor = (h !== null || star) ? 'pointer' : '';
    MV.go.sync();
  }

  var pts = {}, ptCount = 0, drag = null, pinch = null;

  function onDown(e) {
    var p = localPt(e);
    pts[e.pointerId] = p; ptCount++;
    try { canvas.setPointerCapture(e.pointerId); } catch (x) {}
    if (ptCount === 1) drag = { sx: p[0], sy: p[1], lx: p[0], ly: p[1], moved: false, touch: e.pointerType === 'touch' };
    else if (ptCount === 2) {
      var ks = Object.keys(pts);
      var a = pts[ks[0]], b = pts[ks[1]];
      pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, k: cam.k };
      if (drag) drag.moved = true;
    }
  }
  function onMove(e) {
    var p = localPt(e);
    if (pts[e.pointerId]) pts[e.pointerId] = p;
    if (!reduce) { tpx = (p[0] / W - 0.5) * 2; tpy = (p[1] / H - 0.5) * 2; }
    if (ptCount >= 2 && pinch) {
      var ks = Object.keys(pts);
      var a = pts[ks[0]], b = pts[ks[1]];
      var d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      zoomAt((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, pinch.k * d / pinch.d);
      MV.tip.hide();
      return;
    }
    if (ptCount === 1 && drag) {
      if (!drag.moved && Math.hypot(p[0] - drag.sx, p[1] - drag.sy) > 6) { drag.moved = true; canvas.classList.add('grabbing'); setHover(null, null); }
      if (drag.moved) {
        var dx = p[0] - drag.lx, dy = p[1] - drag.ly;
        cam.fx -= dx / cam.k; cam.fy -= dy / cam.k; syncT();
      }
      drag.lx = p[0]; drag.ly = p[1];
      return;
    }
    if (e.pointerType === 'mouse' && ptCount === 0) {
      var h = hitAny(p[0], p[1], false);
      if (!h) setHover(null, null);
      else if (h.type === 'star') setHover(h.s.ci, h.s);
      else if (h.type === 'con') setHover(h.i, null);
      else setHover('me', null);
    }
  }
  function onUp(e) {
    var p = localPt(e);
    var wasDrag = drag;
    if (pts[e.pointerId]) { delete pts[e.pointerId]; ptCount = Math.max(0, ptCount - 1); }
    try { canvas.releasePointerCapture(e.pointerId); } catch (x) {}
    if (ptCount < 2) pinch = null;
    canvas.classList.remove('grabbing');
    if (ptCount === 0) {
      drag = null;
      if (wasDrag && !wasDrag.moved && e.type === 'pointerup') {
        var h = hitAny(p[0], p[1], wasDrag.touch);
        if (h && h.type === 'star') MV.go.openTopic(h.s.ci, h.s.j);
        else if (h && h.type === 'con') MV.go.openCon(h.i);
        else if (h && h.type === 'me') MV.go.openMe();
        else if (S.sel !== null) MV.go.closePanel();
      }
    }
  }

  /* ---------- loop ---------- */
  var last = performance.now();
  function frame(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000);
    last = ts;
    if (!reduce) t += dt;
    var a = reduce ? 1 : 1 - Math.exp(-dt * 5.5);
    cam.k += (camT.k - cam.k) * a;
    cam.fx += (camT.fx - cam.fx) * a;
    cam.fy += (camT.fy - cam.fy) * a;
    cam.ax += (camT.ax - cam.ax) * a;
    cam.ay += (camT.ay - cam.ay) * a;
    var pa = reduce ? 0 : Math.min(1, dt * 3);
    px += (tpx - px) * pa; py += (tpy - py) * pa;
    var b = reduce ? 1 : 1 - Math.exp(-dt * 8);
    var linked = {};
    if (S.star) MV.linksFor(S.star.ci, S.star.j).forEach(function (l) { linked[l.to[0]] = 1; });
    for (var i = 0; i < cons.length; i++) {
      var c = cons[i];
      c.hov += (((S.hover === c.i || S.sel === c.i) ? 1 : 0) - c.hov) * b;
      var tv = (S.sel === null || S.sel === 'me' || S.sel === c.i) ? 1 : (linked[c.i] ? 0.55 : 0.18);
      c.vis += (tv - c.vis) * b;
    }
    meHov += (((S.hover === 'me' || S.sel === 'me') ? 1 : 0) - meHov) * b;
    draw();
    placeUI();
    requestAnimationFrame(frame);
  }

  MV.sky = {
    init: function () {
      stage = document.getElementById('stage');
      canvas = document.getElementById('sky');
      ctx = canvas.getContext('2d');
      labelsEl = document.getElementById('labels');
      meBtn = document.getElementById('me-btn');
      panel = document.getElementById('panel');
      navEl = document.getElementById('nav');

      CONS.forEach(function (c, i) {
        c.rgb = hexRgb(c.color);
        conGlow[i] = makeGlow(c.rgb);
      });
      meGlow = makeGlow('217,197,154');
      SPR = [makeGlow('187,168,232'), makeGlow('187,168,232'), makeGlow('214,222,240'), makeGlow('217,197,154'), makeGlow('117,100,181')];

      CONS.forEach(function (c, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'label';
        b.style.setProperty('--c', c.color);
        b.textContent = c.name;
        b.setAttribute('aria-label', 'Open ' + c.name);
        b.addEventListener('mouseenter', function () { setHover(i, null); });
        b.addEventListener('mouseleave', function () { setHover(null, null); });
        b.addEventListener('focus', function () { setHover(i, null); });
        b.addEventListener('blur', function () { setHover(null, null); });
        b.addEventListener('click', function () { MV.go.openCon(i); });
        labelsEl.appendChild(b);
        labels.push(b);
      });
      meBtn.addEventListener('mouseenter', function () { setHover('me', null); });
      meBtn.addEventListener('mouseleave', function () { setHover(null, null); });
      meBtn.addEventListener('focus', function () { setHover('me', null); });
      meBtn.addEventListener('blur', function () { setHover(null, null); });
      meBtn.addEventListener('click', function () { MV.go.openMe(); });

      canvas.addEventListener('pointerdown', onDown);
      canvas.addEventListener('pointermove', onMove);
      canvas.addEventListener('pointerup', onUp);
      canvas.addEventListener('pointercancel', onUp);
      canvas.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse' && ptCount === 0) { tpx = 0; tpy = 0; setHover(null, null); } });
      canvas.addEventListener('wheel', function (e) {
        e.preventDefault();
        var p = localPt(e);
        zoomAt(p[0], p[1], cam.k * Math.exp(-e.deltaY * 0.0016));
        MV.tip.hide();
      }, { passive: false });

      layout();
      focus();
      snap();
      requestAnimationFrame(frame);

      var rt = null;
      new ResizeObserver(function () {
        clearTimeout(rt);
        rt = setTimeout(function () { layout(); focus(); snap(); }, 60);
      }).observe(stage);
    },
    focus: focus,
    refresh: refresh,
    zoomBy: function (f) {
      zoomAt(camT.ax, camT.ay, cam.k * f);
    },
    burst: function (ci, j) { if (!reduce) burstFx = { ci: ci, j: j, t0: t }; },
    isMobile: function () { return mobile; }
  };
})(window.MV);
