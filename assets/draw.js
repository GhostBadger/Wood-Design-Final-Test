/* Mark-style dimensioned drawings, built from each question's own numbers.
   Thin black lines, dimension strings with ticks, feet-inches-sixteenths (36-0-0) like the MiTek layouts.
   Every drawing kind returns an SVG string. Step layers (for "show me the steps") are added in steps.js. */
(function (root) {
  'use strict';
  const W = 500;
  const P = n => Math.round(n * 10) / 10;
  function fi(ft) { let s16 = Math.round(Math.abs(ft) * 192); const f = Math.floor(s16 / 192); s16 -= f * 192; const i = Math.floor(s16 / 16); return `${f}-${i}-${s16 - i * 16}`; }
  const L = (x1, y1, x2, y2, c = 'ln') => `<line x1="${P(x1)}" y1="${P(y1)}" x2="${P(x2)}" y2="${P(y2)}" class="${c}"/>`;
  const T = (x, y, s, c = 'dt', a = 'middle', rot = 0) => `<text x="${P(x)}" y="${P(y)}" class="${c}" text-anchor="${a}"${rot ? ` transform="rotate(${P(rot)} ${P(x)} ${P(y)})"` : ''}>${s}</text>`;
  const R = (x, y, w, h, c = 'ln') => `<rect x="${P(x)}" y="${P(y)}" width="${P(w)}" height="${P(h)}" class="${c}"/>`;
  const PG = (pts, c) => `<polygon points="${pts.map(p => P(p[0]) + ',' + P(p[1])).join(' ')}" class="${c}"/>`;
  const PL = (pts, c) => `<polyline points="${pts.map(p => P(p[0]) + ',' + P(p[1])).join(' ')}" class="${c}"/>`;
  const C = (x, y, r, c) => `<circle cx="${P(x)}" cy="${P(y)}" r="${r}" class="${c}"/>`;
  const tick = (x, y) => L(x - 4, y + 4, x + 4, y - 4, 'tick');
  function dimH(x1, x2, y, label, ey1, ey2, c = '') {
    let s = '';
    if (ey1 != null) s += L(x1, ey1 + (ey1 < y ? 3 : -3), x1, y + (ey1 < y ? 5 : -5), 'ext');
    if (ey2 != null) s += L(x2, ey2 + (ey2 < y ? 3 : -3), x2, y + (ey2 < y ? 5 : -5), 'ext');
    const narrow = Math.abs(x2 - x1) < 40;
    return s + L(x1, y, x2, y, 'dim') + tick(x1, y) + tick(x2, y) + T((x1 + x2) / 2, narrow ? y + 14 : y - 4, label, 'dt ' + c);
  }
  function fink(x0, x1, yB, yT) { const xm = (x0 + x1) / 2, a = [x0 + (xm - x0) / 2, (yB + yT) / 2], c = [xm + (x1 - xm) / 2, (yB + yT) / 2], b1 = x0 + (x1 - x0) / 3, b2 = x0 + 2 * (x1 - x0) / 3; return L(a[0], a[1], b1, yB, 'ln2') + L(b1, yB, xm, yT, 'ln2') + L(xm, yT, b2, yB, 'ln2') + L(b2, yB, c[0], c[1], 'ln2'); }
  function dimV(y1, y2, x, label, ex1, ex2, c = '', right = false) {
    let s = '';
    if (ex1 != null) s += L(ex1 + (ex1 < x ? 3 : -3), y1, x + (ex1 < x ? 5 : -5), y1, 'ext');
    if (ex2 != null) s += L(ex2 + (ex2 < x ? 3 : -3), y2, x + (ex2 < x ? 5 : -5), y2, 'ext');
    const tx = right ? x + 13 : x - 4, ty = (y1 + y2) / 2;
    return s + L(x, y1, x, y2, 'dim') + tick(x, y1) + tick(x, y2) + T(tx, ty, label, 'dt ' + c, 'middle', -90);
  }
  function pitchSym(x, y, r) { const w = 22, h = 22 * r / 12; return L(x, y, x + w, y, 'ln2') + L(x + w, y, x + w, y - h, 'ln2') + L(x, y, x + w, y - h, 'ln2') + T(x + w / 2, y + 11, '12', 'ds') + T(x + w + 3, y - h / 2 + 4, String(r), 'ds', 'start'); }
  const DEFS = '<defs><pattern id="cadhatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="5" class="hatchln"/></pattern></defs>';
  const svg = (h, body, label) => `<svg class="cadsvg" viewBox="0 0 ${W} ${P(h)}" role="img" aria-label="${label}">${DEFS}<rect width="${W}" height="${P(h)}" class="paper"/>${body}</svg>`;
  const ACT = { '2x3': 2.5, '2x4': 3.5, '2x6': 5.5, '2x8': 7.25, '2x10': 9.25, '2x12': 11.25 };
  const frac = x => { const w = Math.floor(x), f = Math.round((x - w) * 16); if (!f) return `${w}"`; let a = f, b = 16; while (a % 2 === 0) { a /= 2; b /= 2; } return `${w ? w + ' ' : ''}${a}/${b}"`; };

  const K = {};

  /* L-shaped building: main roof + wing (Quiz 2 style). p: main, len, wing, wl, r, roof ('gable'|'hip'), sb */
  K.bldg = p => {
    const { main, len, wing, wl, r } = p, hip = p.roof === 'hip';
    const x0 = 52, y0 = 50, s = Math.min((W - x0 - 34) / len, 240 / (main + wl));
    const x1 = x0 + len * s, yb = y0 + main * s;
    const wx0 = x0 + (len - wing) / 2 * s, wx1 = wx0 + wing * s, wxm = (wx0 + wx1) / 2, wy1 = yb + wl * s, vTop = yb - wing / 2 * s;
    const H = wy1 + 50;
    let b = '';
    for (let f = 2; f < len - 0.01; f += 2) b += L(x0 + f * s, y0, x0 + f * s, yb, 'thin');
    for (let f = 2; f < wl - 0.01; f += 2) b += L(wx0, yb + f * s, wx1, yb + f * s, 'thin');
    b += PG([[wx0, yb], [wxm, vTop], [wx1, yb]], 'hatch');
    b += R(x0, y0, len * s, main * s) + `<path d="M${P(wx0)} ${P(yb)} V${P(wy1)} H${P(wx1)} V${P(yb)}" class="ln"/>`;
    b += L(wx0, yb, wxm, vTop, 'ln2') + L(wx1, yb, wxm, vTop, 'ln2') + L(wxm, vTop, wxm, wy1, 'ridge');
    const yr = y0 + main / 2 * s;
    if (hip) {
      const hx0 = x0 + main / 2 * s, hx1 = x1 - main / 2 * s;
      b += L(x0, y0, hx0, yr, 'ln2') + L(x0, yb, hx0, yr, 'ln2') + L(x1, y0, hx1, yr, 'ln2') + L(x1, yb, hx1, yr, 'ln2') + L(hx0, yr, hx1, yr, 'ridge');
      if (p.sb) b += L(x0 + p.sb * s, y0, x0 + p.sb * s, yb, 'gird') + L(x1 - p.sb * s, y0, x1 - p.sb * s, yb, 'gird');
    } else b += L(x0, yr, x1, yr, 'ridge');
    b += dimH(x0, x1, y0 - 16, fi(len), y0, y0);
    b += dimV(y0, yb, x0 - 18, fi(main), x0, x0);
    b += dimH(wx0, wx1, wy1 + 18, fi(wing), wy1, wy1);
    b += dimV(yb, wy1, wx1 + 16, fi(wl), wx1, wx1, '', true);
    b += T(x0 - 30, 16, `ROOF LAYOUT · ${r}/12 PITCH · TRUSSES @ 24" O.C. · NO OVERHANGS`, 'note', 'start');
    b += pitchSym(x1 - 34, H - 18, r);
    return { svg: svg(H, b + (p.extra ? p.extra({ x0, y0, s, x1, yb, wx0, wx1, wxm, wy1, vTop, yr }) : ''), 'Roof layout with main roof and wing'), g: { x0, y0, s, x1, yb, wx0, wx1, wxm, wy1, vTop, yr, H } };
  };

  /* Hip roof plan with hip girders at the setback. p: span, r, sb, len */
  K.hipend = p => {
    const { span, r } = p, len = p.len || Math.max(span * 2.2, 40), sb = p.sb || 6;
    const x0 = 52, y0 = 50, s = Math.min((W - x0 - 30) / len, 220 / span), x1 = x0 + len * s, yb = y0 + span * s, yr = y0 + span / 2 * s;
    const hx0 = x0 + span / 2 * s, hx1 = x1 - span / 2 * s, gx0 = x0 + sb * s, gx1 = x1 - sb * s, H = yb + 56;
    let b = '';
    for (let f = sb + 2; f < len - sb - 0.01; f += 2) b += L(x0 + f * s, y0, x0 + f * s, yb, 'thin');
    for (let f = sb; f <= span - sb + 0.01; f += 2) { b += L(x0, y0 + f * s, gx0, y0 + f * s, 'thin2'); b += L(gx1, y0 + f * s, x1, y0 + f * s, 'thin2'); }
    b += R(x0, y0, len * s, span * s);
    b += L(x0, y0, hx0, yr, 'ln2') + L(x0, yb, hx0, yr, 'ln2') + L(x1, y0, hx1, yr, 'ln2') + L(x1, yb, hx1, yr, 'ln2') + L(hx0, yr, hx1, yr, 'ridge');
    b += L(gx0, y0, gx0, yb, 'gird') + L(gx1, y0, gx1, yb, 'gird');
    b += dimH(x0, x1, y0 - 16, fi(len), y0, y0) + dimV(y0, yb, x0 - 18, fi(span), x0, x0);
    b += dimH(x0, gx0, yb + 18, fi(sb), yb, yb);
    b += T(gx0 + 6, yb + 40, 'HIP GIRDER', 'note', 'start') + L(gx0 + 4, yb + 34, gx0, yb + 2, 'ln2');
    b += T(x0 - 30, 16, `HIP ROOF · ${r}/12 PITCH · NO OVERHANGS · SETBACK ${fi(sb)}`, 'note', 'start');
    b += pitchSym(x1 - 34, H - 12, r);
    return { svg: svg(H, b, 'Hip roof plan'), g: { x0, y0, s, x1, yb, yr, hx0, hx1, gx0, gx1, H } };
  };

  /* Unit length triangle. p: r, b (12 or 17), run (optional) */
  K.tri = p => {
    const { r } = p, base = p.b || 12, k = Math.min(300 / base, 150 / r), x0 = 70, y0 = 206, xr = x0 + base * k, yt = y0 - r * k, H = 250;
    const ang = -Math.atan2(r * k, base * k) * 180 / Math.PI;
    let b = PG([[x0, y0], [xr, y0], [xr, yt]], 'woodf') + L(x0, y0, xr, yt, 'ln') + L(x0, y0, xr, y0, 'ln') + L(xr, y0, xr, yt, 'ln');
    b += R(xr - 10, y0 - 10, 10, 10, 'ln2');
    b += dimH(x0, xr, y0 + 22, `${base}"`, y0, y0) + dimV(yt, y0, xr + 22, `${r}"`, xr, xr, '', true);
    const hl = Math.hypot(base * k, r * k), nx = -r * k / hl, ny = -base * k / hl;
    b += T((x0 + xr) / 2 + nx * 16, (y0 + yt) / 2 + ny * 16, '?', 'q', 'middle', ang);
    b += T(14, 18, base === 17 ? `HIP / VALLEY · ${r}/12 PITCH` : `COMMON RAFTER · ${r}/12 PITCH`, 'note', 'start');
    if (p.run) b += T(14, 34, `RUN = ${fi(p.run)}`, 'note', 'start');
    if (base === 17) { // plan inset: 12 x 12 square with its diagonal
      const ix = 392, iy = 30, q = 62;
      b += R(ix, iy, q, q, 'ln2') + L(ix, iy + q, ix + q, iy, 'ln') + T(ix + q / 2, iy + q + 13, '12"', 'ds') + T(ix + q + 4, iy + q / 2 + 4, '12"', 'ds', 'start') + T(ix + q / 2 - 6, iy + q / 2 - 4, '17"', 'ds', 'middle', -45) + T(ix + q / 2, iy - 6, 'PLAN: 45°', 'ds');
    }
    return { svg: svg(H, b, 'Unit length triangle'), g: { x0, y0, xr, yt, k } };
  };

  /* Shadow area → sloped area. p: A, r, roof */
  K.area = p => {
    const { A, r } = p, hip = p.roof === 'hip', x0 = 60, y0 = 34, w = 300, h = 120, H = 300;
    let b = R(x0, y0, w, h);
    if (hip) b += L(x0, y0, x0 + h / 2, y0 + h / 2, 'ln2') + L(x0, y0 + h, x0 + h / 2, y0 + h / 2, 'ln2') + L(x0 + w, y0, x0 + w - h / 2, y0 + h / 2, 'ln2') + L(x0 + w, y0 + h, x0 + w - h / 2, y0 + h / 2, 'ln2') + L(x0 + h / 2, y0 + h / 2, x0 + w - h / 2, y0 + h / 2, 'ridge');
    else b += L(x0, y0 + h / 2, x0 + w, y0 + h / 2, 'ridge');
    b += T(x0 + w / 2, y0 + h / 2 - 8, 'SHADOW AREA', 'note') + T(x0 + w / 2, y0 + h / 2 + 12, `${A.toLocaleString()} SQ FT`, 'dt');
    b += T(14, 18, `${hip ? 'HIP' : 'GABLE'} ROOF · PLAN · ${r}/12 PITCH`, 'note', 'start');
    // section: slope vs shadow
    const sx = x0, sy = 260, sw = 160, sh = sw * r / 12;
    b += PL([[sx, sy], [sx + sw, sy - sh], [sx + 2 * sw, sy]], 'ln') + L(sx, sy, sx + 2 * sw, sy, 'ln2');
    b += T(sx + sw / 2 - 10, sy - sh / 2 - 8, 'SLOPED', 'ds', 'middle', -Math.atan2(sh, sw) * 180 / Math.PI) + T(sx + sw, sy + 14, 'HORIZONTAL (SHADOW)', 'ds');
    b += pitchSym(sx + 2 * sw + 30, sy - 4, r) + T(sx + 2 * sw + 26, sy - 40, 'SECTION', 'note', 'start');
    return { svg: svg(H, b, 'Roof shadow area and section'), g: { x0, y0, w, h, sx, sy, sw, sh } };
  };

  /* Base truss with flat top + piggyback. p: d (piggyback bottom chord, ft-in-16) */
  K.pig = p => {
    const x0 = 30, x1 = 470, yB = 232, yF = 128, xa = 160, xb = 340, xm = 250, yP = 70, H = 262;
    let b = PG([[x0, yB], [xa, yF], [xb, yF], [x1, yB]], 'woodl') + PG([[xa, yF], [xm, yP], [xb, yF]], 'pigl');
    b += PL([[x0, yB], [xa, yF], [xb, yF], [x1, yB], [x0, yB]], 'ln') + PL([[xa, yF], [xm, yP], [xb, yF]], 'ln');
    [[95, yB, xa, yF], [205, yB, xa, yF], [205, yB, 250, yF], [295, yB, 250, yF], [295, yB, xb, yF], [405, yB, xb, yF]].forEach(([a, c, d, e]) => { b += L(a, c, d, e, 'ln2'); });
    [205, 250, 295].forEach(x => { const yt = yF - (x < xm ? (x - xa) : (xb - x)) * (yF - yP) / (xm - xa); b += L(x, yF, x, yt, 'ln2'); });
    b += dimH(xa, xb, yF + 24, p.d, yF, yF, 'hi');
    b += T(xm, yP - 10, 'PIGGYBACK', 'note') + T(xm, yB - 14, 'BASE TRUSS (FLAT TOP)', 'note');
    b += T(14, 18, 'PIGGYBACK ON A BASE TRUSS · STRAPPING ON THE FLAT TOP', 'note', 'start');
    return { svg: svg(H, b, 'Piggyback truss on a base truss'), g: { xa, xb, yF, yP, xm } };
  };

  /* Building plan with rows (CLBs / strapping). p: mode 'clb'|'pig'|'stock', rows, len, span, w, dim */
  K.rows = p => {
    const len = p.len, D = p.span || 36, x0 = 40, y0 = 50, s = Math.min((W - x0 - 40) / len, 150 / D), x1 = x0 + len * s, yb = y0 + D * s, H = yb + 44;
    let b = '';
    for (let f = 2; f < len - 0.01; f += 2) b += L(x0 + f * s, y0, x0 + f * s, yb, 'thin');
    b += R(x0, y0, len * s, D * s);
    const ys = [];
    if (p.mode === 'pig') {
      const w = p.w || 10, yt = y0 + (D - w) / 2 * s, yw = w * s;
      b += R(x0, yt, len * s, yw, 'band');
      const n = Math.ceil(w / 2) + 1;
      for (let i = 0; i < n; i++) { const y = yt + Math.min(i * 2, w) * s; ys.push(y); b += L(x0, y, x1, y, 'redl'); }
      b += dimV(yt, yt + yw, x1 + 16, fi(w), x1, x1, '', true);
      b += T(x0 + 6, yt - 5, `PIGGYBACK STRAPPING @ 24" (PIGGYBACK BC ${fi(w)})`, 'ds', 'start');
    } else {
      const n = p.rows;
      for (let i = 1; i <= n; i++) { const y = y0 + D * s * i / (n + 1); ys.push(y); b += L(x0, y, x1, y, 'redl'); }
      b += T(x0, yb + 16, p.mode === 'stock' ? `${n} ROWS` : `${n} ROWS OF CLBs (RED)`, 'ds hi', 'start');
    }
    b += dimH(x0, x1, y0 - 16, p.dim || fi(len), y0, y0);
    b += T(14, 18, p.mode === 'pig' ? 'ROOF PLAN · TRUSSES @ 24" O.C.' : 'ROOF PLAN · CLB ROWS (RED) RUN THE LENGTH OF THE BUILDING', 'note', 'start');
    return { svg: svg(H, b, 'Roof plan with bracing rows'), g: { x0, y0, s, x1, yb, ys, D } };
  };

  /* One piece of lumber with its section. p: size, len, n */
  K.lumber = p => {
    const t = 1.5, wv = ACT[p.size] || 3.5, x0 = 40, y0 = 120, Lp = 300, hh = 26, dx = 22, dy = -12, H = 220;
    let b = PG([[x0, y0], [x0 + Lp, y0], [x0 + Lp + dx, y0 + dy], [x0 + dx, y0 + dy]], 'woodl') + R(x0, y0, Lp, hh, 'wood') + PG([[x0 + Lp, y0], [x0 + Lp + dx, y0 + dy], [x0 + Lp + dx, y0 + dy + hh], [x0 + Lp, y0 + hh]], 'woodf');
    b += dimH(x0, x0 + Lp, y0 + hh + 22, fi(p.len), y0 + hh, y0 + hh) + T(x0 + Lp / 2, y0 - 26, `× ${p.n} PCS`, 'dt');
    const k = 9, sx = 400, sy = 60;
    b += R(sx, sy, t * k, wv * k, 'wood') + dimH(sx, sx + t * k, sy - 10, '1 1/2"', sy, sy) + dimV(sy, sy + wv * k, sx + t * k + 18, frac(wv), sx + t * k, sx + t * k, '', true);
    b += T(sx + 8, sy + wv * k + 18, `${p.size}`, 'dt') + T(sx + 8, sy + wv * k + 32, 'SECTION', 'ds');
    b += T(14, 18, `${p.size} SPF No.2 · NOMINAL SIZE IS USED FOR BOARD FEET`, 'note', 'start');
    return { svg: svg(H, b, 'Lumber piece and section'), g: {} };
  };

  /* 4x8 sheet on trusses @ 24". p: mode, n */
  K.sheet = p => {
    const x0 = 80, y0 = 50, k = 40, H = 270;
    let b = '';
    for (let f = 0; f <= 8; f += 2) b += L(x0 + f * k, y0 - 18, x0 + f * k, y0 + 4 * k + 18, 'trussl');
    b += R(x0, y0, 8 * k, 4 * k, 'plyf');
    b += dimH(x0, x0 + 8 * k, y0 + 4 * k + 36, '8-0-0', y0 + 4 * k, y0 + 4 * k) + dimV(y0, y0 + 4 * k, x0 - 22, '4-0-0', x0, x0);
    b += T(x0 + 4 * k, y0 + 2 * k + 5, p.mode === 'clips' ? '1/2" PLYWOOD' : `4' × 8' × 1/2" PLYWOOD`, 'dt');
    b += T(14, 18, `TRUSSES @ 24" O.C. · × ${p.n} SHEETS`, 'note', 'start');
    return { svg: svg(H, b, 'Plywood sheet on trusses'), g: { x0, y0, k } };
  };

  /* Gable end elevation with overhangs. p: span, r, oh (inches) */
  K.gableEl = p => {
    const { span, r } = p, oh = (p.oh || 0) / 12, x0c = 250, half = span / 2 + oh;
    const s = Math.min(200 / half, 130 / (half * r / 12)), yW = 190, xL = x0c - span / 2 * s, xR = x0c + span / 2 * s;
    const yR = yW - span / 2 * s * r / 12, eL = [x0c - half * s, yW + oh * s * r / 12], eR = [x0c + half * s, yW + oh * s * r / 12], H = 282;
    let b = R(xL - 6, yW, 6, 40, 'wall') + R(xR, yW, 6, 40, 'wall') + L(xL, yW, xR, yW, 'ln');
    b += PL([eL, [x0c, yR], eR], 'ln');
    b += dimH(xL, xR, yW + 74, fi(span), yW + 40, yW + 40);
    if (oh) b += dimH(eL[0], xL, yW + 40, fi(oh), eL[1], yW);
    b += pitchSym(xR + 46, yW - 30, r);
    b += T(14, 18, `GABLE END ELEVATION · ${r}/12 PITCH${oh ? ` · ${p.oh}" OVERHANG` : ''}`, 'note', 'start');
    return { svg: svg(H, b, 'Gable end elevation'), g: { xL, xR, yW, yR, eL, eR, x0c, s } };
  };

  /* Common truss elevation with a height dimension to read. p: d */
  K.dimread = p => {
    const x0 = 70, x1 = 450, yB = 210, yT = 70, xm = (x0 + x1) / 2, H = 240;
    let b = PL([[x0 - 20, yB + 10], [xm, yT], [x1 + 20, yB + 10]], 'ln') + L(x0, yB, x1, yB, 'ln');
    b += fink(x0, x1, yB, yT);
    b += dimV(yT, yB, 34, p.d, xm - 4, x0, 'hi');
    b += T(14, 18, 'TRUSS ELEVATION · OVERALL HEIGHT', 'note', 'start');
    return { svg: svg(H, b, 'Truss elevation with height dimension'), g: {} };
  };

  /* Heel bearing detail. p: wall ('2x4'|'2x6'), req ('4-9' or null) */
  K.heel = p => {
    const k = 30, wIn = p.wall === '2x6' ? 5.5 : 3.5, x0 = 170, yP = 150, H = 270;
    let b = R(x0, yP, wIn * k, 18, 'wood') + R(x0, yP + 18, wIn * k, 18, 'wood') + R(x0, yP + 36, wIn * k, 60, 'woodl');
    b += R(x0 - 120, yP - 26, 120 + wIn * k + 60, 26, 'wood');
    b += L(x0 - 40, yP - 26, x0 + wIn * k + 60, yP - 26 - (wIn * k + 100) * 0.45, 'ln');
    b += dimH(x0, x0 + wIn * k, yP + 120, p.ask === 'notation' ? '?' : `0-${p.wall === '2x6' ? 5 : 3}-8`, yP + 96, yP + 96, p.ask === 'notation' ? 'q' : '');
    if (p.req) { const rq = p.req.split('-').map(Number), ri = rq[0] + rq[1] / 16; b += R(x0, yP - 5, ri * k, 10, 'reqbar') + L(x0 + ri * k / 2, yP - 6, x0 + ri * k / 2 + 30, yP - 60, 'ln2') + T(x0 + ri * k / 2 + 32, yP - 64, `REQRD BRG ${p.req}`, 'dt hi', 'start'); }
    b += T(x0 + wIn * k / 2, yP + 140, `${p.wall} WALL (TOP PLATES)`, 'note');
    b += T(14, 18, 'HEEL DETAIL · TRUSS BEARING ON THE WALL', 'note', 'start');
    return { svg: svg(H, b, 'Truss heel bearing detail'), g: { x0, yP, k, wIn } };
  };

  /* Girder elevation with chord panels + ply section. p: plies, top, bot */
  K.girder = p => {
    const x0 = 30, x1 = 350, yB = 210, yT = 80, xm = (x0 + x1) / 2, H = 250;
    const topPts = [], half = Math.hypot(xm - x0, yB - yT), tot = 2 * half;
    for (let i = 0; i <= p.top; i++) { const d = tot * i / p.top; topPts.push(d <= half ? [x0 + (xm - x0) * d / half, yB - (yB - yT) * d / half] : [xm + (x1 - xm) * (d - half) / half, yT + (yB - yT) * (d - half) / half]); }
    const botPts = []; for (let i = 0; i <= p.bot; i++) botPts.push([x0 + (x1 - x0) * i / p.bot, yB]);
    let b = PL([[x0, yB], [xm, yT], [x1, yB]], 'chordl') + L(x0, yB, x1, yB, 'chordl');
    const all = topPts.slice(1, -1).map(q => ['t', q]).concat(botPts.slice(1, -1).map(q => ['b', q])).sort((a, c) => a[1][0] - c[1][0]);
    let prev = [x0, yB]; all.forEach(([, q]) => { b += L(prev[0], prev[1], q[0], q[1], 'ln2'); prev = q; }); b += L(prev[0], prev[1], x1, yB, 'ln2');
    topPts.forEach(q => { b += C(q[0], q[1], 2.6, 'pt'); }); botPts.forEach(q => { b += C(q[0], q[1], 2.6, 'pt'); });
    const sx = 400, k = 12, sw = p.plies * 1.5 * k;
    for (let i = 0; i < p.plies; i++) b += R(sx + i * 1.5 * k, 80, 1.5 * k, 110, 'wood');
    b += dimH(sx, sx + sw, 70, `${p.plies} × 1 1/2"`, 80, 80) + T(sx + sw / 2, 210, 'SECTION', 'ds');
    b += T(14, 18, `GIRDER · ${p.plies} PLY · ${p.top}/${p.bot} CONFIGURATION (TOP / BOTTOM CHORD PANELS)`, 'note', 'start');
    return { svg: svg(H, b, 'Girder truss elevation and ply section'), g: { topPts, botPts, sx, sw } };
  };

  /* Truss span for bottom chord bracing. p: span, mx */
  K.bcspan = p => {
    const x0 = 40, x1 = 460, yB = 180, yT = 70, xm = 250, H = 250;
    let b = PL([[x0, yB], [xm, yT], [x1, yB]], 'ln') + L(x0, yB, x1, yB, 'chordl') + R(x0 - 8, yB, 8, 34, 'wall') + R(x1, yB, 8, 34, 'wall');
    b += fink(x0, x1, yB, yT);
    b += dimH(x0, x1, yB + 52, fi(p.span), yB + 34, yB + 34);
    b += R(70, 24, 360, 22, 'notebox') + T(250, 39, `MAX. UNBRACED BOTTOM CHORD LENGTH = ${p.mx.toFixed(2)} FT`, 'ds');
    b += T(250, yB - 10, 'NO RIGID CEILING', 'note');
    return { svg: svg(H, b, 'Truss with bottom chord span'), g: { x0, x1, yB } };
  };

  /* Gable end triangle. p: H (ft), r */
  K.gableTri = p => {
    const half = p.H * 12 / p.r, s = Math.min(180 / half, 170 / p.H), xm = 230, yB = 220, yT = yB - p.H * s, H = 262;
    let b = PG([[xm - half * s, yB], [xm, yT], [xm + half * s, yB]], 'woodl') + PL([[xm - half * s, yB], [xm, yT], [xm + half * s, yB], [xm - half * s, yB]], 'ln');
    for (let x = xm - half * s + 18; x < xm + half * s - 4; x += 18) { const yt = yB - (half * s - Math.abs(x - xm)) * (yB - yT) / (half * s); b += L(x, yB, x, yt, 'thin2'); }
    b += dimV(yT, yB, xm + half * s + 22, fi(p.H), xm, xm + half * s, 'hi', true);
    b += dimH(xm - half * s, xm + half * s, yB + 24, '?', yB, yB, 'q');
    b += pitchSym(24, yB - 10, p.r);
    b += T(14, 18, `GABLE END · ${p.r}/12 PITCH`, 'note', 'start');
    return { svg: svg(H, b, 'Gable end triangle'), g: { xm, yB, yT, half, s } };
  };

  /* Valley strapping plan. p: S (wing girder length) */
  K.vstrap = p => {
    const S = p.S, s = Math.min(320 / S, 150 / (S / 2)), xa = 250 - S / 2 * s, xb = 250 + S / 2 * s, yg = 200, yv = yg - S / 2 * s, H = 280;
    let b = R(30, 30, 440, yg - 30, 'roofl') + R(xa, yg, S * s, 50, 'roofl2');
    b += PG([[xa, yg], [250, yv], [xb, yg]], 'hatch') + L(xa, yg, 250, yv, 'ln2') + L(xb, yg, 250, yv, 'ln2') + L(250, yv, 250, yg + 50, 'ridge');
    b += L(xa, yg, xb, yg, 'gird') + dimH(xa, xb, yg + 70, fi(S), yg + 50, yg + 50);
    b += T(40, 46, 'MAIN ROOF TRUSSES (TOPS NOT SHEATHED UNDER THE VALLEY)', 'ds', 'start') + T(250, yg + 36, 'WING', 'note');
    b += T(14, 18, 'VALLEY FRAMING · STRAPPING @ 24" ON THE TRUSS TOPS', 'note', 'start');
    return { svg: svg(H, b, 'Valley strapping plan'), g: { xa, xb, yg, yv, s } };
  };

  /* Gable building plan with overhangs at the gable ends. p: len, oh (in), span */
  K.fasc = p => {
    const oh = p.oh / 12, D = p.span || 30, tot = p.len + 2 * oh, s = Math.min(400 / tot, 140 / D), x0 = 50 + oh * s, x1 = x0 + p.len * s, y0 = 60, yb = y0 + D * s, H = yb + 70;
    let b = R(x0, y0, p.len * s, D * s, 'walld') + R(x0 - oh * s, y0 - 8, tot * s, D * s + 16, 'ln') + L(x0 - oh * s, (y0 + yb) / 2, x1 + oh * s, (y0 + yb) / 2, 'ridge');
    b += dimH(x0, x1, yb + 30, fi(p.len), yb, yb) + dimH(x0 - oh * s, x0, yb + 54, fi(oh), yb + 8, yb) + dimH(x1, x1 + oh * s, yb + 54, fi(oh), yb, yb + 8);
    b += T(x0 + p.len * s / 2, y0 - 14, 'EAVE FASCIA = ?', 'q');
    b += T(14, 18, 'PLAN · WALLS DASHED · ROOF OUTLINE SOLID', 'note', 'start');
    return { svg: svg(H, b, 'Plan with gable overhangs'), g: { x0, x1, y0, oh, s } };
  };

  /* Summary sheet line. p: size, cnt {len: count}, price */
  K.tally = p => {
    const cols = [8, 10, 12, 14, 16, 18, 20], x0 = 20, cw = 56, y0 = 50, H = 150;
    let b = T(x0, y0 - 14, p.size, 'dt', 'start') + T(x0 + 70, y0 - 14, 'LUMBER AND SHEET GOODS ESTIMATE SUMMARY SHEET', 'ds', 'start');
    cols.forEach((c, i) => { const x = x0 + 60 + i * cw; b += R(x, y0, cw, 24, 'cell') + T(x + cw / 2, y0 + 16, c, 'dt') + R(x, y0 + 24, cw, 30, 'cell') + T(x + cw / 2, y0 + 45, p.cnt[c] || '', 'dt hi'); });
    b += T(x0 + 54, y0 + 16, 'Length', 'ds', 'end') + T(x0 + 54, y0 + 45, 'Pieces', 'ds', 'end');
    b += T(x0 + 60, y0 + 84, `$ / M Bd Ft = ${p.price}`, 'dt', 'start') + T(x0 + 330, y0 + 84, 'Extension = ?', 'q', 'start');
    return { svg: svg(H, b, 'Summary sheet line'), g: { x0, y0, cw } };
  };

  /* A web that needs a T or L brace. p: d, kind */
  K.web = p => {
    const xw = 250, yT = 50, yB = 230, H = 262;
    let b = L(40, yB, 460, yB, 'chordl') + L(40, 170, xw, yT, 'chordl') + L(xw, yT, 460, 170, 'chordl');
    b += R(xw - 6, yT, 12, yB - yT, 'wood');
    b += dimV(yT, yB, xw + 40, p.d, xw + 6, xw + 6, 'hi', true);
    b += T(14, 18, `WEB NEEDING A${p.kind === 'L-brace' ? 'N' : ''} ${p.kind.toUpperCase()}`, 'note', 'start');
    return { svg: svg(H, b, 'Truss web with length dimension'), g: { xw, yT, yB } };
  };

  root.DRAW = { K, fi, frac, render: plan => { try { return K[plan.k] ? K[plan.k](plan) : null; } catch (e) { console.warn('draw', plan.k, e); return null; } } };
})(typeof window !== 'undefined' ? window : globalThis);
