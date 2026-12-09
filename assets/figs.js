/* Small explanatory diagrams (SVG). Colours follow Mark's mark-ups:
   red = CLBs / strapping, blue = diagonals, green = bottom chord bracing, yellow = highlighter. */
(function (root) {
  'use strict';
  const T = (x, y, s, c = 'lb', a = 'middle', extra = '') => `<text x="${x}" y="${y}" class="${c}" text-anchor="${a}" ${extra}>${s}</text>`;
  const svg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${label}">${body}</svg>`;
  const F = {};

  F.dim = () => svg(560, 170, `
    ${T(280, 30, '11-9-7', 'big')}
    <rect x="60" y="52" width="130" height="54" rx="8" class="bx"/><rect x="215" y="52" width="130" height="54" rx="8" class="bx"/><rect x="370" y="52" width="130" height="54" rx="8" class="bx hi"/>
    ${T(125, 78, '11', 'mid')}${T(125, 98, 'feet', 'sm')}${T(280, 78, '9', 'mid')}${T(280, 98, 'inches', 'sm')}${T(435, 78, '7', 'mid')}${T(435, 98, 'sixteenths', 'sm')}
    ${T(280, 140, '11 × 12  +  9  +  7 ÷ 16', 'lb')}${T(280, 162, '= 132 + 9 + 0.4375 = 141.44"', 'lbb')}`, 'Truss dimension 11-9-7 means 11 feet, 9 inches, 7 sixteenths');

  F.truss = () => svg(600, 250, `
    <line x1="20" y1="196" x2="580" y2="196" class="dimln"/>
    <path d="M40 190 L300 60 L560 190" class="chord"/><line x1="70" y1="190" x2="530" y2="190" class="chord"/>
    <path d="M70 190 L170 140 L200 190 L300 60 L400 190 L430 140 L530 190" class="web"/><line x1="300" y1="60" x2="300" y2="190" class="web"/>
    <rect x="62" y="190" width="16" height="40" class="wall"/><rect x="522" y="190" width="16" height="40" class="wall"/>
    ${T(150, 104, 'top chord', 'sm', 'end')}${T(300, 182, 'bottom chord', 'sm')}${T(232, 150, 'webs', 'sm')}${T(22, 172, 'overhang', 'sm', 'start')}
    ${T(70, 244, 'bearing', 'sm')}${T(530, 244, 'bearing', 'sm')}
    <line x1="70" y1="236" x2="530" y2="236" class="dimln"/>${T(300, 232, 'span (out to out of walls)', 'sm')}
    <line x1="575" y1="60" x2="575" y2="190" class="dimln"/>${T(570, 52, 'height', 'sm', 'end')}
    <path d="M420 70 h48 v-28" class="pitch"/>${T(444, 88, '12', 'sm')}${T(474, 62, '7', 'sm', 'start')}`, 'Common truss parts');

  F.sheet = () => svg(600, 300, `
    <rect x="10" y="10" width="580" height="280" class="bx"/>
    <rect x="10" y="10" width="580" height="22" class="zone"/>${T(300, 26, 'Title block: TRUSS NAME · QUANTITY · PLY', 'sm')}
    <rect x="10" y="32" width="580" height="118" class="zone2"/>${T(300, 96, 'The picture: span, overhang, height, pitch, joints A, B, C…', 'lb')}
    <rect x="10" y="150" width="150" height="140" class="zone"/>${T(85, 176, 'LUMBER', 'sm')}${T(85, 204, 'girders:', 'sm')}${T(85, 222, 'nailing', 'sm')}${T(85, 240, '+ bolts', 'sm')}${T(85, 270, 'PLATES', 'sm')}
    <rect x="160" y="150" width="270" height="44" class="zone hi"/>${T(295, 170, 'BEARINGS', 'lbb')}${T(295, 188, 'reaction · INPUT · REQRD', 'sm')}
    <rect x="160" y="194" width="270" height="56" class="zone hi"/>${T(295, 214, 'BRACING', 'lbb')}${T(295, 236, 'purlins · BC · CLB / T / L', 'sm')}
    <rect x="160" y="250" width="270" height="40" class="zone"/>${T(295, 276, 'LOADING: member forces', 'sm')}
    <rect x="430" y="150" width="160" height="140" class="zone"/>${T(510, 176, 'DESIGN', 'sm')}${T(510, 194, 'CRITERIA', 'sm')}${T(510, 222, 'loads, spacing,', 'sm')}${T(510, 240, 'deflection,', 'sm')}${T(510, 258, 'setbacks', 'sm')}`, 'Where things are on a truss drawing');

  F.bearing = () => svg(600, 210, `
    ${T(150, 24, '2x4 wall', 'lbb')}${T(450, 24, '2x6 wall', 'lbb')}
    <rect x="98" y="110" width="104" height="70" class="wall"/><rect x="342" y="110" width="164" height="70" class="wall"/>
    ${T(150, 200, '3 1/2" = 0-3-8', 'lb')}${T(424, 200, '5 1/2" = 0-5-8', 'lb')}
    <rect x="98" y="72" width="134" height="22" class="bad"/>${T(165, 66, 'needs 4-9 = 4 9/16"', 'sm')}${T(150, 150, '✗ too narrow', 'badt')}
    ${T(165, 120, '', 'sm')}
    <rect x="342" y="72" width="78" height="22" class="good"/>${T(424, 66, 'needs 2-5 = 2 5/16"', 'sm')}${T(424, 150, '✓ fits', 'goodt')}`, 'Required bearing compared with wall width');

  F.buckle = () => svg(600, 260, (() => {
    let s = '';
    const col = (x, n, braces, lab, sub) => {
      let d = ''; for (let i = 0; i <= 30; i++) { const t = i / 30; d += (i ? 'L' : 'M') + (x + 16 * Math.sin(n * Math.PI * t)).toFixed(1) + ' ' + (40 + 170 * t).toFixed(1); }
      s += `<line x1="${x - 40}" y1="36" x2="${x + 40}" y2="36" class="chord"/><line x1="${x - 40}" y1="214" x2="${x + 40}" y2="214" class="chord"/><line x1="${x}" y1="40" x2="${x}" y2="210" class="ghost"/><path d="${d}" class="webb"/>`;
      braces.forEach(t => { const y = 40 + 170 * t; s += `<rect x="${x - 26}" y="${y - 5}" width="52" height="10" class="clb"/>`; });
      s += T(x, 238, lab, 'lbb') + T(x, 254, sub, 'sm');
    };
    col(100, 1, [], 'No brace', 'bows into a C');
    col(300, 2, [0.5], '1 CLB at middle', '4 × stronger');
    col(500, 3, [1 / 3, 2 / 3], '2 CLBs at ⅓ points', '9 × stronger');
    return s;
  })(), 'Compression web buckling with no brace, one brace and two braces');

  F.diagplan = () => svg(600, 230, (() => {
    let s = `${T(300, 20, 'Looking down on one CLB row across a run of trusses', 'sm')}`;
    for (let i = 0; i < 25; i++) { const x = 30 + i * 22.5; s += `<line x1="${x}" y1="40" x2="${x}" y2="190" class="trussln"/>`; }
    s += `<line x1="22" y1="115" x2="578" y2="115" class="clbln"/>`;
    [30, 255, 480].forEach(x => { s += `<line x1="${x}" y1="190" x2="${x + 90}" y2="40" class="diagln"/>`; });
    s += T(300, 108, 'CLB (red) nailed to the same web of every truss', 'smr');
    s += T(75, 212, 'start with one', 'smb') + T(300, 212, '20\'', 'smb') + T(525, 212, 'finish with one', 'smb');
    s += `<path d="M120 200 H 255 M345 200 H 480" class="dimln"/>`;
    return s;
  })(), 'A CLB row with diagonal braces every 20 feet');

  F.braces = () => svg(600, 180, `
    ${T(75, 24, 'CLB', 'lbb')}${T(225, 24, 'T-brace', 'lbb')}${T(375, 24, 'L-brace', 'lbb')}${T(525, 24, 'I-brace', 'lbb')}
    <rect x="30" y="70" width="14" height="40" class="woodr"/><rect x="68" y="70" width="14" height="40" class="woodr"/><rect x="106" y="70" width="14" height="40" class="woodr"/><rect x="20" y="58" width="110" height="12" class="clb"/>
    <rect x="218" y="70" width="14" height="60" class="woodr"/><rect x="200" y="58" width="50" height="12" class="clb"/>
    <rect x="368" y="70" width="14" height="60" class="woodr"/><rect x="368" y="58" width="50" height="12" class="clb"/>
    <rect x="518" y="70" width="14" height="60" class="woodr"/><rect x="500" y="58" width="50" height="12" class="clb"/><rect x="500" y="130" width="50" height="12" class="clb"/>
    ${T(75, 150, 'across 3+', 'sm')}${T(75, 170, 'trusses', 'sm')}${T(225, 150, 'narrow edge', 'sm')}${T(225, 170, 'of one web', 'sm')}${T(375, 150, 'flush with face', 'sm')}${T(375, 170, 'sheathing fits', 'sm')}${T(525, 166, 'both edges', 'sm')}`, 'Cross-sections of CLB, T, L and I braces');

  F.decide = () => svg(600, 250, `
    <rect x="160" y="6" width="280" height="50" rx="10" class="bx"/>${T(300, 26, 'Web needs a lateral brace.', 'sm')}${T(300, 48, 'Is it a gable end?', 'lbb')}
    <path d="M300 54 V 80 M300 80 H 120 V 100 M300 80 H 470 V 100" class="arrow"/>${T(205, 74, 'yes', 'smb')}${T(390, 74, 'no', 'smb')}
    <rect x="40" y="100" width="160" height="56" rx="10" class="good"/>${T(120, 124, 'L-brace', 'lbb')}${T(120, 144, 'sheathing must fit', 'sm')}
    <rect x="360" y="98" width="220" height="54" rx="10" class="bx"/>${T(470, 120, '3 or more identical', 'sm')}${T(470, 138, 'trusses in a row?', 'lbb')}
    <path d="M470 150 V 176 M470 176 H 380 V 196 M470 176 H 560 V 196" class="arrow"/>${T(414, 172, 'yes', 'smb')}${T(530, 172, 'no', 'smb')}
    <rect x="280" y="196" width="196" height="50" rx="10" class="good"/>${T(378, 218, 'CLB + diagonals', 'lbb')}${T(378, 238, 'diagonals @ 20\'', 'sm')}
    <rect x="484" y="196" width="112" height="50" rx="10" class="good"/>${T(540, 218, 'T or I', 'lbb')}${T(540, 238, '< 3 → T', 'sm')}`, 'Which brace to use');

  /* who is responsible: each player only answers for what they can see */
  F.roleswhy = () => {
    const rows = [
      ['the plans', 'Truss fabricator', 'Does: lays out trusses, picks loads', 'Why: software can\'t run without loads'],
      ['one truss', 'Truss engineer', 'Does: seals each truss, marks CLBs', 'Why: the math is one truss at a time'],
      ['whole building', 'Building designer', 'Does: verifies, diagonals, bearing', 'Why: only one who sees the whole roof'],
      ['the factory', 'Truss manufacturer', 'Does: ships trusses, drawings, hangers', 'Why: built them, so the papers ship too'],
      ['the site', 'Contractor (framer)', 'Does: buys + installs bracing lumber', 'Why: they frame it; bracing is just 2x4']];
    let b = '';
    rows.forEach(([sees, who, does, why], i) => {
      const y = 6 + i * 104, pw = Math.round((sees.length + 5) * 9.6 + 22);
      b += `<rect x="6" y="${y}" width="428" height="94" rx="10" class="bx"/>`;
      b += `<rect x="${426 - pw}" y="${y + 9}" width="${pw}" height="26" rx="13" class="good"/>${T(426 - pw / 2, y + 28, `sees ${sees}`, 'smb')}`;
      b += `${T(18, y + 29, `${i + 1}. ${who}`, 'lbb', 'start')}${T(18, y + 58, does, 'sm', 'start')}${T(18, y + 82, why, 'sm', 'start')}`;
      if (i < rows.length - 1) b += `<path d="M40 ${y + 94} V ${y + 104}" class="arrow"/>`;
    });
    return svg(440, 524, b, 'Who is responsible, and why: each one answers only for what they can see').replace('<svg ', '<svg class="tall" ');
  };

  F.plies = () => svg(600, 230, (() => {
    let s = ''; const x0 = 200, w = 40;
    for (let i = 0; i < 4; i++) s += `<rect x="${x0 + i * w}" y="40" width="${w - 2}" height="150" class="wood"/>`;
    for (let i = 1; i < 4; i++) for (let j = 0; j < 5; j++) s += `<circle cx="${x0 + i * w - 1}" cy="${58 + j * 30 + (i % 2 ? 14 : 0)}" r="3" class="nail"/>`;
    s += `<line x1="${x0 - 30}" y1="115" x2="${x0 + 4 * w + 30}" y2="115" class="bolt"/><rect x="${x0 - 14}" y="100" width="8" height="30" class="washer"/><rect x="${x0 + 4 * w + 4}" y="100" width="8" height="30" class="washer"/><rect x="${x0 + 4 * w + 14}" y="104" width="14" height="22" class="nut"/>`;
    s += T(300, 26, '4 plies × 1 1/2" = 6"', 'lbb');
    s += T(92, 104, '1/2" bolt', 'sm') + T(92, 124, '9/16" hole', 'sm');
    s += T(500, 100, 'washer + nut', 'sm') + T(500, 116, '+ 1"', 'smr');
    s += T(300, 214, 'bolt ≥ plies × 1.5" + 1"  (4 plies → 7" min)', 'lbb');
    return s;
  })(), 'Girder plies nailed and bolted');

  F.pig = () => svg(600, 250, `
    <line x1="10" y1="226" x2="590" y2="226" class="ground"/>
    <line x1="10" y1="92" x2="590" y2="92" class="limit"/>${T(586, 84, '12\' limit', 'smr', 'end')}${T(14, 84, 'shipping', 'smr', 'start')}
    <path d="M30 220 L170 108 L430 108 L570 220 Z" class="woodf"/>${T(300, 170, 'base truss with a flat top', 'lb')}
    <path d="M170 108 L300 30 L430 108 Z" class="pigf"/>${T(300, 86, 'piggyback', 'lbb')}
    ${[200, 230, 260, 290, 320, 350, 380, 410].map(x => `<rect x="${x - 4}" y="103" width="8" height="5" class="clb"/>`).join('')}
    ${T(300, 130, 'strapping on flat tops @ 24"', 'smr')}`, 'Base truss and piggyback');

  F.pigrows = (n = 9) => svg(600, 150, (() => {
    let s = `<line x1="40" y1="96" x2="560" y2="96" class="chord"/>${T(300, 26, 'Section across the flat top: one dot = one strapping row', 'sm')}`;
    for (let i = 0; i < n; i++) { const x = 40 + 520 * i / (n - 1); s += `<circle cx="${x}" cy="86" r="7" class="clbdot"/>`; }
    for (let i = 0; i < n - 1; i++) { const x = 40 + 520 * (i + 0.5) / (n - 1); s += T(x, 124, '2\'', 'sm'); }
    s += T(300, 146, `${n - 1} spaces → ${n} rows (spaces + 1)`, 'lbb');
    return s;
  })(), 'Strapping rows at 24 inch spacing');

  F.valley = () => svg(600, 330, (() => {
    let s = `<rect x="20" y="20" width="560" height="150" class="roofpl"/>${T(300, 40, 'Main roof (trusses run this way ↕)', 'sm')}`;
    s += `<rect x="190" y="170" width="220" height="140" class="roofpl2"/>${T(300, 300, 'Wing', 'sm')}`;
    s += `<path d="M190 170 L300 60 L410 170" class="valleyln"/><line x1="300" y1="60" x2="300" y2="310" class="ridgeln"/>`;
    for (let k = 1; k <= 4; k++) { const y = 170 - k * 22; const dx = 110 - k * 22; s += `<line x1="${300 - dx}" y1="${y}" x2="${300 + dx}" y2="${y}" class="strapln"/>`; }
    for (let k = 1; k <= 4; k++) { const x = 300 - k * 22; s += `<line x1="${x}" y1="${170 - (110 - k * 22) + 0}" x2="${x}" y2="${170 - (110 - k * 22) + 0}" />`; }
    s += T(312, 54, 'ridge = ½ wing span', 'smb', 'start');
    s += T(160, 120, 'valley', 'smb', 'end');
    s += T(424, 112, 'strapping @ 24"', 'smr', 'start') + T(424, 132, 'rows 4\' shorter', 'smr', 'start');
    s += `<line x1="190" y1="318" x2="410" y2="318" class="dimln"/>${T(300, 328, 'wing span', 'sm')}`;
    return s;
  })(), 'Conventional valley framing on an L-shaped building');

  F.tri = (rise = 7, base = 12) => svg(600, 230, (() => {
    const k = Math.min(380 / base, 150 / rise), w = base * k, h = rise * k, x0 = 110, y0 = 190, u = Math.hypot(base, rise);
    return `<path d="M${x0} ${y0} H${x0 + w} V${y0 - h} Z" class="trif"/><line x1="${x0}" y1="${y0}" x2="${x0 + w}" y2="${y0 - h}" class="hyp"/>
      ${T(x0 + w / 2, y0 + 22, base + '"' + (base === 17 ? ' (hip/valley run per foot)' : ' (1 foot of run)'), 'lb')}${T(x0 + w + 10, y0 - h / 2, rise + '" rise', 'lb', 'start')}
      ${T(x0 + w / 2 - 20, y0 - h / 2 - 14, '√(' + base + '² + ' + rise + '²) = ' + u.toFixed(2) + '"', 'lbb', 'end')}`;
  })(), 'Unit length triangle');

  F.hip = () => svg(600, 280, `
    <rect x="40" y="30" width="520" height="220" class="roofpl"/>
    <path d="M40 30 L150 140 L450 140 L560 30 M40 250 L150 140 M560 250 L450 140" class="valleyln"/>
    <line x1="150" y1="30" x2="150" y2="250" class="girdln"/>${T(158, 262, 'hip girder', 'smr', 'start')}
    ${[60, 80, 100, 120].map(y => `<line x1="40" y1="${y}" x2="${y + 10}" y2="${y}" class="jackln"/>`).join('')}
    ${[160, 180, 200, 220].map(y => `<line x1="40" y1="${y}" x2="${290 - y}" y2="${y}" class="jackln"/>`).join('')}
    <line x1="40" y1="140" x2="150" y2="140" class="jackln2"/>${T(95, 134, 'common jack', 'smb')}
    <line x1="40" y1="268" x2="150" y2="268" class="dimln"/>${T(95, 264, 'setback', 'sm')}
    ${T(300, 100, 'hip trusses / commons', 'sm')}${T(250, 196, 'hip', 'smb')}`, 'Hip end with girder setback and common jack');

  F.area = () => svg(600, 220, `
    <path d="M60 170 L200 70 L540 70 L400 170 Z" class="trif"/>${T(300, 124, 'sloped area = shadow × multiplier', 'lbb')}
    <path d="M60 200 L540 200" class="ground"/><rect x="60" y="186" width="340" height="10" class="shadow"/>${T(230, 216, 'shadow (plan) area', 'sm')}
    ${T(300, 40, 'multiplier = common unit length ÷ 12', 'sm')}`, 'Roof area from shadow area');

  F.bf = () => svg(600, 170, `
    <path d="M200 60 L360 60 L420 30 L260 30 Z" class="woodf"/><path d="M200 60 L200 140 L360 140 L360 60 Z" class="wood"/><path d="M360 60 L420 30 L420 110 L360 140 Z" class="woodf"/>
    ${T(280, 160, '12" wide', 'sm')}${T(440, 80, '12" long', 'sm', 'start')}${T(180, 104, '1" thick', 'sm', 'end')}
    ${T(300, 20, '1 board foot = 144 cubic inches (nominal sizes)', 'lbb')}`, 'One board foot');

  F.bfteacher = (t = 2, w = 3, len = 8) => {
    const cu = t * w * 12, bpf = cu / 144, k = Math.min(14, 80 / w), bx = 40, by = 150, fw = w * k, fh = t * k + 8, dx = 120, dy = -60;
    const f = (v, d = 3) => { const s = (+v).toFixed(d); return s.indexOf('.') >= 0 ? s.replace(/\.?0+$/, '') : s; };
    return svg(600, 230, `
    <path d="M${bx} ${by} L${bx + fw} ${by + 18} L${bx + fw} ${by + 18 - fh} L${bx} ${by - fh} Z" class="woodf"/>
    <path d="M${bx} ${by - fh} L${bx + dx} ${by - fh + dy} L${bx + dx + fw} ${by - fh + dy + 18} L${bx + fw} ${by + 18 - fh} Z" class="wood"/>
    <path d="M${bx + fw} ${by + 18} L${bx + fw + dx} ${by + 18 + dy} L${bx + fw + dx} ${by + 18 - fh + dy} L${bx + fw} ${by + 18 - fh} Z" class="woodf"/>
    ${T(bx - 10, by - fh / 2 + 4, t + '"', 'lbb', 'end')}${T(bx + fw / 2 - 6, by + 34, w + '"', 'lbb')}${T(bx + fw + dx / 2 + 14, by + 18 + dy / 2 + 22, '12"', 'lbb', 'start')}
    ${T(250, 50, `${t}" × ${w}" × 12" = ${cu} in³ / ft`, 'lb', 'start')}
    ${T(250, 92, `${cu} in³ ÷ 144 in³ = ${f(bpf)} BdFt / Ft`, 'lb', 'start')}
    ${len > 1 ? T(250, 134, `${f(bpf)} BdFt/Ft × ${len} Ft = ${f(bpf * len)} BdFt`, 'lbb', 'start') : ''}
    ${T(250, 190, '1 BdFt = 144 in³ (12" × 12" × 1")', 'sm', 'start')}`, 'Board feet worked out from one foot of the board');
  };

  F.bc = () => svg(600, 190, (() => {
    let s = `<line x1="40" y1="100" x2="560" y2="100" class="chord"/><rect x="32" y="100" width="16" height="50" class="wall"/><rect x="552" y="100" width="16" height="50" class="wall"/>`;
    for (let i = 1; i < 8; i++) { const x = 40 + i * 65; s += `<circle cx="${x}" cy="92" r="7" class="bcdot"/>`; }
    s += T(300, 30, 'Bottom chord, 50\' span, max unbraced 6.25\'', 'sm') + T(300, 174, '50 ÷ 6.25 = 8 spaces → 7 rows', 'lbb');
    for (let i = 0; i < 8; i++) s += T(72 + i * 65, 124, '6.25\'', 'sm');
    return s;
  })(), 'Bottom chord strapping rows');

  F.cant = () => svg(600, 190, `
    <path d="M40 120 L300 40 L560 120" class="chord"/><line x1="40" y1="120" x2="560" y2="120" class="chord"/>
    <rect x="200" y="120" width="16" height="50" class="wall"/><rect x="552" y="120" width="16" height="50" class="wall"/>
    <circle cx="40" cy="128" r="7" class="bcdot"/><circle cx="120" cy="128" r="7" class="bcdot"/>
    ${T(20, 158, 'cantilever: compression', 'smr', 'start')}${T(20, 178, '= stress reversal → brace', 'smr', 'start')}
    ${T(400, 108, 'ceiling here: no bracing', 'sm')}`, 'Cantilevered bottom chord stress reversal');

  F.clbrow = () => svg(600, 210, (() => {
    let s = `<rect x="30" y="30" width="540" height="150" class="roofpl"/>`;
    [70, 105, 140].forEach(y => { s += `<line x1="30" y1="${y}" x2="570" y2="${y}" class="clbln"/>`; });
    [30, 210, 390, 570].forEach(x => { s += `<line x1="${x}" y1="180" x2="${Math.min(x + 60, 570)}" y2="30" class="diagln"/>`; });
    s += T(300, 22, 'Plan: 3 CLB rows run the whole building, diagonals tie them all', 'sm') + T(300, 202, 'diagonals per row = length ÷ 20, round up, + 1', 'lbb');
    return s;
  })(), 'CLB rows and diagonals on a plan');

  root.FIGS = F;
})(typeof window !== 'undefined' ? window : globalThis);
