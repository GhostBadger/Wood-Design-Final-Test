/* "Show me the steps": step layers drawn on top of the same Mark-style drawing.
   STEPS.build(plan) → [{ cap, svg }] where svg is drawn in the drawing's own coordinates. */
(function (root) {
  'use strict';
  const TG = root.TG, D = root.DRAW;
  const P = n => Math.round(n * 10) / 10;
  const f = (v, d = 2) => TG.fmt(v, d);
  const uc = r => TG.unitCommon(r), uh = r => TG.unitHip(r), up = TG.up;
  // drawing helpers for step layers
  const L = (x1, y1, x2, y2, c = 'sl') => `<line x1="${P(x1)}" y1="${P(y1)}" x2="${P(x2)}" y2="${P(y2)}" class="${c} anim" pathLength="1"/>`;
  const T = (x, y, s, c = 'stx', a = 'middle', rot = 0) => `<text x="${P(x)}" y="${P(y)}" class="${c} pop" text-anchor="${a}"${rot ? ` transform="rotate(${P(rot)} ${P(x)} ${P(y)})"` : ''}>${s}</text>`;
  const BOX = (x, y, w, h, c = 'sbox') => `<rect x="${P(x)}" y="${P(y)}" width="${P(w)}" height="${P(h)}" class="${c} pop"/>`;
  const DOT = (x, y, c = 'sdot', r = 4) => `<circle cx="${P(x)}" cy="${P(y)}" r="${r}" class="${c} pop"/>`;
  const PG = (pts, c = 'sbox') => `<polygon points="${pts.map(p => P(p[0]) + ',' + P(p[1])).join(' ')}" class="${c} pop"/>`;
  function DIM(x1, y1, x2, y2, label, c = 'sl') { // red dimension with end ticks and label
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, vert = Math.abs(x1 - x2) < 1;
    return L(x1, y1, x2, y2, c + ' thin') + L(x1 - 4, y1 + 4, x1 + 4, y1 - 4, c + ' thin') + L(x2 - 4, y2 + 4, x2 + 4, y2 - 4, c + ' thin') + (vert ? T(mx + 8, my + 5, label, 'stx', 'start') : T(mx, my - 7, label));
  }
  function INSET(x, y, base, rise, label) { // small unit triangle in a framed box
    const w = 96, k = Math.min(70 / base, 46 / rise), bx = x + 12, by = y + 64, tw = base * k, th = rise * k;
    return BOX(x, y, w + 30, 92, 'sinset') + `<polygon points="${P(bx)},${P(by)} ${P(bx + tw)},${P(by)} ${P(bx + tw)},${P(by - th)}" class="stri pop"/>` + L(bx, by, bx + tw, by - th) +
      T(bx + tw / 2, by + 14, base + '"', 'sts') + T(bx + tw + 4, by - th / 2 + 4, rise + '"', 'sts', 'start') + T(x + (w + 30) / 2, y + 13, label, 'sts');
  }
  const ST = {};

  /* ---------- L-shaped building (Quiz 2 style) ---------- */
  ST.bldg = (p, g) => {
    const { main, len, wing, wl, r } = p, s = g.s, half = wing / 2, ins = (lab, b) => INSET(g.x1 - 140, g.y0 + 8, b, r, lab);
    const valley = (inches) => [
      { cap: `Valley run = <b>½ the wing span</b> = ${wing} ÷ 2 = <b>${f(half)}'</b>`, svg: DIM(g.wx0, g.yb - 6, g.wxm, g.yb - 6, `${f(half)}'`) },
      { cap: `Valley unit length (${r}/12) = √(17² + ${r}²) = <b>${f(uh(r), 3)}"</b>`, svg: ins(`VALLEY ${r}/12: ${f(uh(r), 3)}"`, 17) },
      { cap: `${f(half)} × ${f(uh(r), 3)} = <b>${f(half * uh(r), 1)}"</b>${inches ? '' : ` ÷ 12 = <b>${f(half * uh(r) / 12)}'</b>`}`, svg: L(g.wx0, g.yb, g.wxm, g.vTop, 'sl b') + T((g.wx0 + g.wxm) / 2 - 10, (g.yb + g.vTop) / 2, inches ? `${f(half * uh(r), 1)}"` : `${f(half * uh(r) / 12)}'`, 'stx', 'end') }
    ];
    const hx0 = g.x0 + main / 2 * s;
    if (p.ask === 'valley') return valley(false);
    if (p.ask === 'valleyIn') return valley(true);
    if (p.ask === 'ridge') return [
      { cap: 'Same pitch both roofs → the valleys run at <b>45°</b> on plan.', svg: L(g.wx0, g.yb, g.wxm, g.vTop, 'sl b') + L(g.wx1, g.yb, g.wxm, g.vTop, 'sl b') + T(g.wx0 + 26, g.yb - 6, '45°', 'stx', 'start') },
      { cap: `So the wing ridge runs into the main roof <b>½ the wing span</b>: ${wing} ÷ 2 = <b>${f(half)}'</b>`, svg: L(g.wxm, g.yb, g.wxm, g.vTop) + T(g.wxm + 8, (g.yb + g.vTop) / 2, `${f(half)}'`, 'stx', 'start') }
    ];
    if (p.ask === 'jack') {
      let jacks = ''; for (let k = 1; 2 * k < half; k++) { const y = g.yb - 2 * k * s, w = (half - 2 * k) * s; jacks += L(g.wxm - w, y, g.wxm + w, y, 'sl b thin'); }
      const y1 = g.yb - 2 * s, w1 = (half - 2) * s;
      return [
        { cap: 'Valley jacks run from the wing ridge out to the valley, <b>every 24"</b>.', svg: jacks },
        { cap: `The longest starts 24" in: run = ${f(half)}' − 2' = <b>${f(half - 2)}'</b>`, svg: L(g.wxm, y1, g.wxm + w1, y1) + T(g.wxm + w1 / 2, y1 - 6, `${f(half - 2)}'`) },
        { cap: `Common unit length (${r}/12) = √(12² + ${r}²) = <b>${f(uc(r), 3)}"</b>`, svg: ins(`COMMON ${r}/12: ${f(uc(r), 3)}"`, 12) },
        { cap: `${f(half - 2)} × ${f(uc(r), 3)} = <b>${f((half - 2) * uc(r))}"</b>`, svg: T(g.wxm + w1 / 2, y1 + 16, `${f((half - 2) * uc(r))}"`) }
      ];
    }
    if (p.ask === 'hip') return [
      { cap: `Hip run = <b>½ the main span</b> = ${main} ÷ 2 = <b>${f(main / 2)}'</b>`, svg: DIM(g.x0 + 8, g.y0, g.x0 + 8, g.yr, `${f(main / 2)}'`) },
      { cap: `Hip unit length (${r}/12) = √(17² + ${r}²) = <b>${f(uh(r), 3)}"</b>`, svg: ins(`HIP ${r}/12: ${f(uh(r), 3)}"`, 17) },
      { cap: `${f(main / 2)} × ${f(uh(r), 3)} = ${f(main / 2 * uh(r), 1)}" ÷ 12 = <b>${f(main / 2 * uh(r) / 12)}'</b>`, svg: L(g.x0, g.y0, hx0, g.yr, 'sl b') + T(hx0 + 6, g.yr - 8, `${f(main / 2 * uh(r) / 12)}'`, 'stx', 'start') }
    ];
    if (p.ask === 'cjack') { const sb = p.sb || 6, gx = g.x0 + sb * s; return [
      { cap: 'A <b>common jack</b> runs from the end wall to the <b>hip girder</b>.', svg: L(gx, g.y0, gx, g.yb) + L(g.x0, g.yr, gx, g.yr, 'sl b') },
      { cap: `Its run = <b>the setback</b> = <b>${f(sb)}'</b>`, svg: DIM(g.x0, g.yb + 30, gx, g.yb + 30, `${f(sb)}'`) },
      { cap: `Common unit length (${r}/12) = <b>${f(uc(r), 3)}"</b>`, svg: ins(`COMMON ${r}/12: ${f(uc(r), 3)}"`, 12) },
      { cap: `${f(sb)} × ${f(uc(r), 3)} = <b>${f(sb * uc(r))}"</b>`, svg: T((g.x0 + gx) / 2, g.yr - 8, `${f(sb * uc(r))}"`) }
    ]; }
    const A1 = main * len, A2 = wing * wl, A = A1 + A2, m = TG.mult(r), sheets = up(A * m / 32);
    const area = [
      { cap: `Shadow area: ${main} × ${len} = ${A1} + ${wing} × ${wl} = ${A2} → <b>${A} sq ft</b>`, svg: BOX(g.x0, g.y0, len * s, main * s) + BOX(g.wx0, g.yb, wing * s, wl * s) + T((g.x0 + g.x1) / 2, g.y0 + 22, `${A1} sq ft`) + T(g.wxm, g.wy1 - 6, `${A2}`) },
      { cap: `Multiplier (${r}/12) = ${f(uc(r), 3)} ÷ 12 = <b>${f(m, 4)}</b>`, svg: ins(`× ${f(m, 4)}`, 12) },
      { cap: `${A} × ${f(m, 4)} = <b>${f(A * m, 1)} sq ft</b> of sloped roof`, svg: T((g.x0 + g.x1) / 2, g.yr + 20, `${f(A * m, 1)} sq ft`) },
      { cap: `÷ 32 sq ft per sheet = ${f(A * m / 32, 2)} → round <b>up</b> = <b>${sheets} sheets</b>`, svg: T((g.x0 + g.x1) / 2, g.yr + 40, `${sheets} SHEETS`) }
    ];
    if (p.ask === 'sheets') return area;
    if (p.ask === 'clips') return area.concat([{ cap: `H-clips: ${sheets} × 4 = ${sheets * 4} ÷ 250 = ${f(sheets * 4 / 250, 2)} → <b>${up(sheets * 4 / 250)} bags</b>`, svg: T((g.x0 + g.x1) / 2, g.yr + 60, `${up(sheets * 4 / 250)} BAGS`) }]);
    return null;
  };

  /* ---------- hip roof plan ---------- */
  ST.hipend = (p, g) => {
    const { span, r } = p, sb = p.sb || 6, ins = (lab, b) => INSET(g.x1 - 140, g.y0 + 8, b, r, lab);
    if (p.ask === 'cjack') return ST.bldg(Object.assign({}, p, { main: span, ask: 'cjack', sb }), Object.assign({}, g));
    return [
      { cap: `Hip run = <b>½ the span</b> = ${span} ÷ 2 = <b>${f(span / 2)}'</b>`, svg: DIM(g.x0 + 8, g.y0, g.x0 + 8, g.yr, `${f(span / 2)}'`) },
      { cap: `Hip unit length (${r}/12) = √(17² + ${r}²) = <b>${f(uh(r), 3)}"</b>`, svg: ins(`HIP ${r}/12: ${f(uh(r), 3)}"`, 17) },
      { cap: `${f(span / 2)} × ${f(uh(r), 3)} = ${f(span / 2 * uh(r), 1)}" ÷ 12 = <b>${f(span / 2 * uh(r) / 12)}'</b>`, svg: L(g.x0, g.y0, g.hx0, g.yr, 'sl b') + T(g.hx0 + 6, g.yr - 8, `${f(span / 2 * uh(r) / 12)}'`, 'stx', 'start') }
    ];
  };

  /* ---------- unit triangle ---------- */
  ST.tri = (p, g) => {
    const { r } = p, b = p.b || 12, u = Math.hypot(b, r);
    const out = [];
    if (b === 17) out.push({ cap: 'On plan a hip or valley crosses a 12" × 12" square on the diagonal: √(12² + 12²) = 16.97" ≈ <b>17"</b>.', svg: L(392, 92, 454, 30, 'sl b') });
    out.push({ cap: `Run: <b>${b}"</b> ${b === 17 ? '(17" of hip run for each foot of common run)' : '(one foot)'}`, svg: L(g.x0, g.y0, g.xr, g.y0) });
    out.push({ cap: `Rise: <b>${r}"</b> (the pitch is ${r}/12)`, svg: L(g.xr, g.y0, g.xr, g.yt) });
    out.push({ cap: `Unit length = √(${b}² + ${r}²) = √${b * b + r * r} = <b>${f(u)}"</b>`, svg: L(g.x0, g.y0, g.xr, g.yt, 'sl b') + T((g.x0 + g.xr) / 2 + 10, (g.y0 + g.yt) / 2 + 16, `${f(u)}"`, 'stx', 'start') });
    if (p.ask === 'mult') out.push({ cap: `Multiplier = ${f(u, 3)} ÷ 12 = <b>${f(u / 12, 4)}</b>`, svg: T(330, 60, `÷ 12 = ${f(u / 12, 4)}`) });
    if (p.run) { const inch = p.run * u, ft = inch / 12, stock = [8, 10, 12, 14, 16, 18, 20].find(x => x >= ft - 1e-9);
      out.push({ cap: `× run ${p.run}' = ${f(inch, 1)}" ÷ 12 = <b>${f(ft)}'</b>`, svg: T(330, 60, `${f(ft)}'`) });
      if (stock) out.push({ cap: `Next stock length up: <b>${stock}'</b>`, svg: T(330, 82, `ORDER ${stock}'`) }); }
    return out;
  };

  /* ---------- shadow area ---------- */
  ST.area = (p, g) => {
    const { A, r } = p, m = TG.mult(r), s0 = A * m / 32, sheets = up(s0);
    const out = [
      { cap: `Shadow (plan) area = <b>${A.toLocaleString()} sq ft</b>. Gable or hip doesn't matter.`, svg: BOX(g.x0, g.y0, g.w, g.h) },
      { cap: `Multiplier (${r}/12) = √(144 + ${r * r}) ÷ 12 = <b>${f(m, 4)}</b>`, svg: L(g.sx, g.sy, g.sx + g.sw, g.sy - g.sh, 'sl b') + L(g.sx, g.sy, g.sx + g.sw, g.sy) },
      { cap: `${A} × ${f(m, 4)} = <b>${f(A * m, 1)} sq ft</b> of sloped roof`, svg: T(g.x0 + g.w / 2, g.y0 - 6, `${f(A * m, 1)} sq ft sloped`) },
      { cap: `÷ 32 = ${f(s0, 2)} → round <b>up</b> = <b>${sheets} sheets</b>`, svg: T(g.x0 + g.w + 12, g.y0 + g.h / 2, `${sheets}`, 'stx big', 'start') }
    ];
    if (p.waste) out.push({ cap: `+ 5% waste: ${sheets} × 1.05 = ${f(sheets * 1.05, 2)} → <b>${up(sheets * 1.05)}</b>`, svg: T(g.x0 + g.w + 12, g.y0 + g.h / 2 + 24, `→ ${up(sheets * 1.05)}`, 'stx', 'start') });
    return out;
  };

  /* ---------- piggyback rows ---------- */
  ST.pig = (p, g) => {
    const Lft = TG.dimToFt(p.d), sp = up(Lft / 2), rows = sp + 1, k = (g.xb - g.xa) / Lft;
    let ticks = ''; for (let i = 0; i <= Math.floor(Lft / 2); i++) { const x = g.xa + i * 2 * k; ticks += L(x, g.yF - 7, x, g.yF + 7, 'sl thin'); }
    let dots = ''; for (let i = 0; i < rows; i++) dots += DOT(g.xa + (g.xb - g.xa) * i / sp, g.yF - 3, 'sdot', 5);
    return [
      { cap: `${p.d} = ${TG.dimWords(p.d)} = <b>${f(Lft)}'</b>`, svg: L(g.xa, g.yF, g.xb, g.yF) },
      { cap: `Strapping every <b>2'</b>: ${f(Lft)} ÷ 2 = ${f(Lft / 2)} → round up = <b>${sp} spaces</b>`, svg: ticks },
      { cap: `Rows = spaces + 1 = <b>${rows} rows</b> (one at each end)`, svg: dots + T(g.xm, g.yP - 24, `${rows} ROWS`) }
    ];
  };

  /* ---------- CLB / strapping rows ---------- */
  ST.rows = (p, g) => {
    const len = p.len, s = g.s, lenTxt = p.dim || f(len) + "'";
    const stations = (sp) => { const n = up(len / sp); let t = ''; for (let i = 0; i <= n; i++) { const x = g.x0 + Math.min(i * sp, len) * s; t += L(x, g.y0 - 6, x, g.y0 + 6, 'sl b thin') + (i < n ? T(g.x0 + (i * sp + Math.min((i + 1) * sp, len)) / 2 * s, g.y0 + 13, `${Math.min(sp, len - i * sp) === sp ? sp : f(len - i * sp, 1)}'`, 'sts') : ''); } return t; };
    const diags = (sp, y1, y2) => { const n = up(len / sp); let t = ''; for (let i = 0; i <= n; i++) { const x = g.x0 + Math.min(i * sp, len) * s, dx = Math.min(14, (y2 - y1) * 0.8); t += L(Math.max(g.x0, x - dx / 2), y2, Math.min(g.x1, x + dx / 2), y1, 'sl b'); } return t; };
    if (p.mode === 'pig') {
      const w = p.w || 10, per = up(len / 10), mult = Math.max(1, Math.round(w / 10)), y1 = g.ys[0], y2 = g.ys[g.ys.length - 1];
      const out = [
        { cap: 'Under piggybacks the diagonals go every <b>10\'</b> (not 20\').', svg: stations(10) },
        { cap: `${f(len)} ÷ 10 = ${f(len / 10, 1)} → round up = <b>${per}</b> diagonals`, svg: diags(10, y1, y2) }
      ];
      if (mult > 1) out.push({ cap: `A ~${w}' piggyback needs ${mult} diagonals across its width: ${per} × ${mult} = <b>${per * mult}</b>`, svg: T((g.x0 + g.x1) / 2, y2 + 18, `${per} × ${mult} = ${per * mult}`) });
      return out;
    }
    const rows = p.rows, lf = rows * len, y1 = g.ys[0], y2 = g.ys[g.ys.length - 1];
    if (p.mode === 'stock') { const st = p.st || 16, pcs = up(lf / st); let seg = ''; for (let x = 0; x < len - 1e-9; x += st) seg += L(g.x0 + x * s + 1, y1, g.x0 + Math.min(x + st, len) * s - 1, y1, 'sl thick'); return [
      { cap: `Lineal feet: ${rows} rows × ${f(len)}' = <b>${f(lf)} lf</b>`, svg: g.ys.map(y => L(g.x0, y, g.x1, y)).join('') },
      { cap: `In ${st}' pieces: ${f(lf)} ÷ ${st} = ${f(lf / st, 2)} → round up = <b>${pcs} pcs</b>`, svg: seg + T((g.x0 + g.x1) / 2, y1 - 6, `${st}' PIECES`) }
    ]; }
    const per = TG.clbDiagPerRow(len);
    const out = [];
    if (p.mode === 'clb' && p.dim) { const pcs = up(lf / 16); out.push({ cap: `CLBs: ${rows} rows × ${f(len, 3)}' = ${f(lf, 2)} lf ÷ 16 = ${f(lf / 16, 2)} → <b>${pcs}</b> pieces`, svg: g.ys.map(y => L(g.x0, y, g.x1, y)).join('') }); }
    out.push({ cap: `Diagonals go every <b>20'</b> along each CLB row (length ${lenTxt}).`, svg: stations(20) });
    out.push({ cap: `${f(len)} ÷ 20 = ${f(len / 20, 2)} → round up = ${up(len / 20)} spaces, <b>+ 1</b> (start with one, finish with one) = <b>${per} per row</b>`, svg: diags(20, y1, y2) });
    out.push({ cap: `${per} × ${rows} rows = <b>${per * rows} diagonals</b>`, svg: T((g.x0 + g.x1) / 2, g.yb + 32, `${per} × ${rows} = ${per * rows}`) });
    if (p.mode === 'clb' && p.dim) out.push({ cap: `Total 2x4 × 16': ${up(lf / 16)} + ${per * rows} = <b>${up(lf / 16) + per * rows}</b>`, svg: T((g.x0 + g.x1) / 2, g.yb + 52, `TOTAL ${up(lf / 16) + per * rows}`) });
    return out;
  };

  /* ---------- girder bolts ---------- */
  ST.girder = (p, g) => {
    const n = p.top + p.bot, len = p.plies * 1.5 + 1;
    let tl = '', bl = '';
    for (let i = 0; i < g.topPts.length - 1; i++) { const a = g.topPts[i], c = g.topPts[i + 1], mx = (a[0] + c[0]) / 2, my = (a[1] + c[1]) / 2; tl += DOT(mx, my, 'sbolt', 5) + T(mx - 8, my - 8, i + 1, 'sts'); }
    for (let i = 0; i < g.botPts.length - 1; i++) { const a = g.botPts[i], c = g.botPts[i + 1], mx = (a[0] + c[0]) / 2; bl += DOT(mx, a[1], 'sbolt', 5) + T(mx, a[1] + 18, i + 1, 'sts'); }
    const first = { cap: `${p.plies} plies → <b>4 or more</b>, so it's nailed <b>and bolted</b>: one bolt in each chord panel.`, svg: BOX(g.sx - 3, 77, g.sw + 6, 116) };
    const lenSteps = [
      { cap: `Bolt length: ${p.plies} plies × 1 1/2" = <b>${f(p.plies * 1.5)}"</b>`, svg: T(g.sx + g.sw / 2, 232, `${f(p.plies * 1.5)}"`) },
      { cap: `+ 1" for a washer on each side and the nut = <b>${f(len)}" minimum</b>`, svg: L(g.sx - 14, 135, g.sx + g.sw + 14, 135, 'sl thick') + T(g.sx + g.sw / 2, 248, `+ 1" = ${f(len)}"`) }];
    if (p.ask === 'len') return [first].concat(lenSteps);
    if (p.ask === 'both') return [first,
      { cap: `Top chord: <b>${p.top} panels</b> → ${p.top} bolts`, svg: tl },
      { cap: `Bottom chord: <b>${p.bot} panels</b> → ${p.bot} bolts`, svg: bl },
      { cap: `${p.top} + ${p.bot} = <b>${n} bolts</b>`, svg: T(190, 40, `${n} BOLTS`) }].concat(lenSteps);
    if (p.ask === 'len-old') return [first,
      { cap: `Thickness: ${p.plies} plies × 1 1/2" = <b>${f(p.plies * 1.5)}"</b>`, svg: T(g.sx + g.sw / 2, 232, `${f(p.plies * 1.5)}"`) },
      { cap: `+ 1" for a washer on each side and the nut = <b>${f(len)}" minimum</b>`, svg: L(g.sx - 14, 135, g.sx + g.sw + 14, 135, 'sl thick') + T(g.sx + g.sw / 2, 248, `+ 1" = ${f(len)}"`) }];
    const out = [first,
      { cap: `Top chord: <b>${p.top} panels</b> → ${p.top} bolts`, svg: tl },
      { cap: `Bottom chord: <b>${p.bot} panels</b> → ${p.bot} bolts`, svg: bl },
      { cap: `${p.top} + ${p.bot} = <b>${n} bolts</b>`, svg: T(190, 40, `${n} BOLTS`) }];
    if (p.ask === 'washers') out.push({ cap: `Washers both sides: ${n} × 2 = <b>${2 * n} washers</b> (and ${n} nuts)`, svg: T(190, 60, `${2 * n} WASHERS`) });
    return out;
  };

  /* ---------- lumber $ ---------- */
  ST.lumber = (p) => {
    const t = 2, w = +p.size.split('x')[1], cu = t * w * 12, bpf = cu / 144, perPc = bpf * p.len, tot = perPc * p.n, perBf = (p.price || 0) / 1000, pre = tot * perBf, ft = 300 / p.len;
    const out = [
      { cap: `One foot of ${p.size}: ${t}" × ${w}" × 12" = <b>${cu} in³</b>`, svg: BOX(40, 108, Math.max(ft, 14), 40) + T(40 + Math.max(ft, 14) / 2, 100, '1 FT') },
      { cap: `${cu} in³ ÷ 144 in³ = <b>${f(bpf, 3)} BdFt/Ft</b>`, svg: T(200, 54, `${cu} in³ ÷ 144 = ${f(bpf, 3)} BdFt/Ft`) },
      { cap: `${f(bpf, 3)} BdFt/Ft × ${p.len} Ft = <b>${f(perPc, 3)} BdFt</b> per piece`, svg: BOX(40, 108, 322, 40) + T(200, 76, `${f(perPc, 3)} BdFt PER PIECE`) },
      { cap: `${p.n} pcs × ${f(perPc, 3)} BdFt = <b>${f(tot, 2)} BdFt</b>`, svg: T(200, 196, `${f(tot, 2)} BdFt`) }
    ];
    if (p.price) { out.push({ cap: `Price = $${p.price} / M BdFt → ${p.price} ÷ 1000 = <b>$${f(perBf, 3)} / BdFt</b>`, svg: T(200, 214, `$${f(perBf, 3)} / BdFt`) });
      out.push({ cap: `${f(tot, 2)} BdFt × $${f(perBf, 3)} = <b>$${f(pre, 3)}</b>`, svg: T(200, 232, `$${f(pre, 3)}`) });
      if (p.hst) out.push({ cap: `+ HST × 1.13 = <b>${TG.money(pre * 1.13)}</b>`, svg: T(330, 232, `+ HST = ${TG.money(pre * 1.13)}`, 'stx', 'start') }); }
    return out;
  };

  /* ---------- plywood sheet ---------- */
  ST.sheet = (p, g) => {
    const k = g.k;
    if (p.mode === 'clips') { let c = ''; for (let i = 0; i < 4; i++) { const x = g.x0 + (1 + 2 * i) * k; c += BOX(x - 6, g.y0 - 7, 12, 14, 'sclip') + T(x, g.y0 - 12, 'H', 'sts'); }
      return [{ cap: '<b>4 H-clips per sheet</b>: one between each pair of trusses on the long edge.', svg: c },
        { cap: `× ${p.n} sheets = <b>${p.n * 4} clips</b>`, svg: T(g.x0 + 4 * k, g.y0 + 2 * k + 30, `${p.n} × 4 = ${p.n * 4}`) },
        { cap: `÷ 250 per bag = ${f(p.n * 4 / 250, 2)} → round up = <b>${up(p.n * 4 / 250)} bags</b>`, svg: T(g.x0 + 4 * k, g.y0 + 2 * k + 52, `${up(p.n * 4 / 250)} BAGS`) }]; }
    return [{ cap: 'One sheet = 4\' × 8\' = <b>32 sq ft</b>', svg: BOX(g.x0, g.y0, 8 * k, 4 * k) },
      { cap: `${p.n} × 32 = <b>${p.n * 32} sq ft</b>`, svg: T(g.x0 + 4 * k, g.y0 + 2 * k + 30, `${p.n * 32} sq ft`) },
      { cap: `Price = $${p.price} / M Sq Ft → ÷ 1000 = $${f(p.price / 1000, 3)} / sq ft × ${p.n * 32} = <b>${TG.money(p.n * 32 * p.price / 1000)}</b>`, svg: T(g.x0 + 4 * k, g.y0 + 2 * k + 52, TG.money(p.n * 32 * p.price / 1000)) }];
  };

  /* ---------- gable end rake ---------- */
  ST.gableEl = (p, g) => {
    const run = p.span / 2 + (p.oh || 0) / 12, u = uc(p.r), len = run * u / 12;
    return [
      { cap: `Rake run = ½ span + overhang = ${p.span / 2}' + ${p.oh}" = <b>${f(run, 3)}'</b>`, svg: DIM(g.eL[0], g.yR - 14, g.x0c, g.yR - 14, `${f(run, 2)}'`) },
      { cap: `Common unit (${p.r}/12) = <b>${f(u, 3)}"</b>`, svg: INSET(360, 30, 12, p.r, `${p.r}/12: ${f(u, 2)}"`) },
      { cap: `${f(run, 3)} × ${f(u, 3)} = ${f(run * u, 1)}" ÷ 12 = <b>${f(len)}'</b>`, svg: L(g.eL[0], g.eL[1], g.x0c, g.yR, 'sl b') + T((g.eL[0] + g.x0c) / 2 - 8, (g.eL[1] + g.yR) / 2, `${f(len)}'`, 'stx', 'end') }
    ];
  };

  /* ---------- dimension reading ---------- */
  ST.dimread = (p) => {
    const [ft, inch, six] = p.d.split('-').map(Number), tot = ft * 12 + inch + six / 16;
    return [
      { cap: `${p.d} = <b>${ft}</b> feet · <b>${inch}</b> inches · <b>${six}</b> sixteenths`, svg: T(300, 120, `${ft}' ${inch} ${six}/16"`, 'stx big') },
      { cap: `Feet to inches: ${ft} × 12 = <b>${ft * 12}"</b>`, svg: T(300, 146, `${ft * 12}"`) },
      { cap: `+ ${inch}" + ${six}/16" (${f(six / 16, 4)}) = <b>${f(tot)}"</b> (= ${f(tot / 12)}')`, svg: T(300, 170, `= ${f(tot)}"`) }
    ];
  };

  /* ---------- bearing ---------- */
  ST.heel = (p, g) => {
    const wIn = g.wIn, wTxt = p.wall === '2x6' ? '5 1/2" = 0-5-8' : '3 1/2" = 0-3-8';
    if (!p.req) return [{ cap: `A ${p.wall} is actually <b>${p.wall === '2x6' ? '5 1/2"' : '3 1/2"'}</b> wide.`, svg: BOX(g.x0, g.yP, wIn * g.k, 36) },
      { cap: `Drawing notation (feet-inches-sixteenths): 0 ft · ${p.wall === '2x6' ? 5 : 3} in · 8/16 → <b>${p.wall === '2x6' ? '0-5-8' : '0-3-8'}</b>`, svg: T(g.x0 + wIn * g.k / 2, g.yP + 112, p.wall === '2x6' ? '0-5-8' : '0-3-8') }];
    const [a, b] = p.req.split('-').map(Number), ri = a + b / 16, ok = ri <= wIn;
    return [
      { cap: `Wall: ${p.wall} = <b>${wTxt}</b>`, svg: BOX(g.x0, g.yP, wIn * g.k, 36) },
      { cap: `Required: ${p.req} = 0-${a}-${b} = <b>${TG.dimWords(p.req)}</b>`, svg: BOX(g.x0, g.yP - 5, ri * g.k, 10, 'sbad') },
      { cap: ok ? `${TG.dimWords(p.req)} ≤ ${p.wall === '2x6' ? '5 1/2"' : '3 1/2"'} → <b>OK</b>` : `${TG.dimWords(p.req)} > ${p.wall === '2x6' ? '5 1/2"' : '3 1/2"'} → <b>NOT OK</b>: bearing undersized (building designer fixes it)`, svg: T(g.x0 + wIn * g.k / 2, g.yP + 74, ok ? 'OK ✓' : 'NOT OK ✗', 'stx big') }
    ];
  };

  /* ---------- bottom chord rows ---------- */
  ST.bcspan = (p, g) => {
    const sp = up(p.span / p.mx), rows = sp - 1, k = (g.x1 - g.x0) / p.span;
    let t = ''; for (let i = 0; i <= sp; i++) { const x = g.x0 + Math.min(i * p.mx, p.span) * k; t += L(x, g.yB - 8, x, g.yB + 8, 'sl thin'); }
    let d = ''; for (let i = 1; i < sp; i++) d += DOT(g.x0 + (g.x1 - g.x0) * i / sp, g.yB - 5, 'sgreen', 6);
    return [
      { cap: `${p.span} ÷ ${p.mx} = ${f(p.span / p.mx, 2)} → round up = <b>${sp} spaces</b>`, svg: t },
      { cap: `The walls hold both ends, so rows = ${sp} − 1 = <b>${rows}</b>`, svg: d + T((g.x0 + g.x1) / 2, g.yB + 26, `${rows} ROWS`) }
    ];
  };

  /* ---------- gable triangle area ---------- */
  ST.gableTri = (p, g) => {
    const half = p.H * 12 / p.r, area = half * p.H;
    return [
      { cap: `Half the base = height × 12 ÷ rise = ${f(p.H)} × 12 ÷ ${p.r} = <b>${f(half)}'</b>`, svg: DIM(g.xm, g.yB - 10, g.xm + g.half * g.s, g.yB - 10, `${f(half)}'`) },
      { cap: `Area = base × height ÷ 2 = half base × height = ${f(half)} × ${f(p.H)} = <b>${f(area, 1)} sq ft</b>`, svg: PG([[g.xm - g.half * g.s, g.yB], [g.xm, g.yT], [g.xm + g.half * g.s, g.yB]]) + T(g.xm, g.yB - 30, `${f(area, 1)} sq ft`) }
    ];
  };

  /* ---------- valley strapping ---------- */
  ST.vstrap = (p, g) => {
    const rows = []; for (let k = 1; p.S - 4 * k > 0; k++) rows.push(p.S - 4 * k);
    let lines = ''; rows.forEach((lr, i) => { const y = g.yg - (i + 1) * 2 * g.s, w = lr / 2 * g.s; lines += L(250 - w, y, 250 + w, y) + T(250 + w + 4, y + 4, `${lr}'`, 'sts', 'start'); });
    return [
      { cap: 'Strapping rows every <b>24"</b> on the truss tops under the valley. Valleys at 45° → each row loses 2\' at each end = <b>4\' shorter</b>.', svg: lines },
      { cap: `${rows.join(' + ')} = <b>${rows.reduce((a, b) => a + b, 0)} lf</b>`, svg: T(250, g.yv - 10, `${rows.reduce((a, b) => a + b, 0)} lf`) }
    ];
  };

  /* ---------- fascia ---------- */
  ST.fasc = (p, g) => {
    const oh = p.oh / 12, tot = p.len + 2 * oh;
    return [
      { cap: 'The eave fascia runs past the walls by the overhang at <b>both</b> gable ends.', svg: L(g.x0 - oh * g.s, g.y0 - 8, g.x1 + oh * g.s, g.y0 - 8) },
      { cap: `${p.len}' + ${p.oh}" + ${p.oh}" = <b>${f(tot)}'</b>`, svg: T((g.x0 + g.x1) / 2, g.y0 - 30, `${f(tot)}'`) }
    ];
  };

  /* ---------- tally line ---------- */
  ST.tally = (p, g) => {
    const w = +p.size.split('x')[1], per = 2 * w / 12, keys = Object.keys(p.cnt), lf = keys.reduce((a, l) => a + l * p.cnt[l], 0), bf = lf * per;
    return [
      { cap: `Lineal feet: ${keys.map(l => `${p.cnt[l]} × ${l}`).join(' + ')} = <b>${lf} Ft</b>`, svg: BOX(g.x0 + 60, g.y0 + 24, 7 * g.cw, 30) },
      { cap: `One foot of ${p.size}: 2" × ${w}" × 12" = ${2 * w * 12} in³ ÷ 144 = <b>${f(per, 3)} BdFt/Ft</b> → ${lf} × ${f(per, 3)} = <b>${f(bf, 1)} BdFt</b>`, svg: T(g.x0 + 260, g.y0 + 104, `${f(bf, 1)} BdFt`) },
      { cap: `$${p.price} / M BdFt → $${f(p.price / 1000, 3)} / BdFt × ${f(bf, 1)} = <b>${TG.money(bf * p.price / 1000)}</b>`, svg: T(g.x0 + 400, g.y0 + 84, TG.money(bf * p.price / 1000), 'stx', 'start') }
    ];
  };

  /* ---------- T / L brace length ---------- */
  ST.web = (p, g) => {
    const Lft = TG.dimToFt(p.d), need = 0.9 * Lft, stock = [8, 10, 12, 14, 16].find(x => x >= need - 1e-9) || 16, h = (g.yB - g.yT) * 0.9, y0 = g.yT + (g.yB - g.yT) * 0.05;
    return [
      { cap: `Web: ${p.d} = <b>${f(Lft)}'</b>`, svg: BOX(g.xw - 6, g.yT, 12, g.yB - g.yT) },
      { cap: `The brace must cover <b>90%</b>: 0.9 × ${f(Lft)} = <b>${f(need)}'</b>`, svg: BOX(g.xw - 16, y0, 10, h, 'sbrace') + T(g.xw - 22, y0 + h / 2, `${f(need)}'`, 'stx', 'end') },
      { cap: `Shortest stock that covers it: <b>${stock}'</b>`, svg: T(g.xw - 22, y0 + h / 2 + 22, `ORDER ${stock}'`, 'stx', 'end') }
    ];
  };

  function build(plan) {
    if (!plan || !ST[plan.k]) return null;
    const d = D.render(plan); if (!d) return null;
    let steps = null; try { steps = ST[plan.k](plan, d.g); } catch (e) { console.warn('steps', plan.k, e); }
    if (!steps || !steps.length) return null;
    return { svg: d.svg, steps };
  }
  root.STEPS = { build, has: plan => !!(plan && ST[plan.k] && build(plan)) };
})(typeof window !== 'undefined' ? window : globalThis);
