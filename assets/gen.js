/* Truss test drill: math helpers + random question generators.
   Every rule here was checked against Mark's answer keys (Truss Quiz F25 A/B, Quiz 2 F26, Quiz 3 F26,
   Building 1 F25 solution, Building 2 F26 answers). See tests in tools/check.js. */
(function (root) {
  'use strict';
  const r2 = x => Math.round(x * 100 + 1e-9) / 100;
  const r4 = x => Math.round(x * 10000 + 1e-9) / 10000;
  const up = x => Math.ceil(x - 1e-9);
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const fmt = (v, d = 2) => { const s = (+v).toFixed(d); return s.indexOf('.') >= 0 ? s.replace(/\.?0+$/, '') : s; };
  const money = v => '$' + (+v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  /* ---------- truss dimensions: feet-inches-sixteenths ---------- */
  function dimToIn(s) { // "11-9-7" -> 141.4375 ; "4-9" -> 4.5625
    const p = String(s).trim().split('-').map(Number);
    if (p.length === 3) return p[0] * 12 + p[1] + p[2] / 16;
    if (p.length === 2) return p[0] + p[1] / 16;
    return NaN;
  }
  const dimToFt = s => dimToIn(s) / 12;
  function inToDim(inches) { // 141.4375 -> "11-9-7"
    let s16 = Math.round(inches * 16);
    const ft = Math.floor(s16 / 192); s16 -= ft * 192;
    const inch = Math.floor(s16 / 16); const six = s16 - inch * 16;
    return `${ft}-${inch}-${six}`;
  }
  function frac16(n) { if (!n) return ''; let a = n, b = 16; while (a % 2 === 0) { a /= 2; b /= 2; } return `${a}/${b}`; }
  function dimWords(s) {
    const p = String(s).split('-').map(Number);
    if (p.length === 2) return `${p[0]}${p[1] ? ' ' + frac16(p[1]) : ''}"`;
    return `${p[0]}' ${p[1]}${p[2] ? ' ' + frac16(p[2]) : ''}"`;
  }

  /* ---------- geometry ---------- */
  const unitCommon = rise => Math.sqrt(144 + rise * rise);   // inches of rafter per foot of run
  const unitHip = rise => Math.sqrt(289 + rise * rise);      // hip / valley: 17" diagonal run per foot of common run
  const mult = rise => unitCommon(rise) / 12;                // slope multiplier for areas & rakes

  /* ---------- bracing counts (the professor's quiz rules) ---------- */
  const pigRows = bcFt => up(bcFt / 2) + 1;                   // strapping @ 24" o.c. on base-truss flat tops
  const clbDiagPerRow = lenFt => up(lenFt / 20) + 1;          // start with one, every 20', finish with one
  const pigDiag = (lenFt, pigBcFt) => up(lenFt / 10) * Math.max(1, Math.round(pigBcFt / 10)); // @ 10' o.c.
  const bcRows = (spanFt, maxFt) => Math.max(0, up(spanFt / maxFt) - 1); // walls brace the two ends
  const bfPerLf = (t, w) => t * w / 12;

  const LUM = { '2x3': [2, 3], '2x4': [2, 4], '2x6': [2, 6], '2x8': [2, 8], '2x10': [2, 10], '2x12': [2, 12] };

  /* ---------- generators: each returns a question object ---------- */
  const steps = a => '<ol class="steps">' + a.map(s => `<li>${s}</li>`).join('') + '</ol>';
  const G = {};

  G.unitCommon = () => {
    const r = ri(3, 12), u = r2(unitCommon(r));
    return { topic: 'geo', type: 'num', ans: u, tol: 0.011, unit: 'in',
      plan: { k: 'tri', r, b: 12 }, q: `What is the <b>unit length for a common rafter</b> if the pitch is <b>${r}/12</b>? (inches, 2 decimals)`,
      why: steps([`Common rafter triangle: run <b>12"</b>, rise <b>${r}"</b>.`, `√(12² + ${r}²) = √(${144} + ${r * r}) = √${144 + r * r}`, `= <b>${fmt(u)}"</b> of rafter for every foot of run.`]), fig: ['tri', r, 12] };
  };
  G.unitHip = () => {
    const r = ri(3, 12), u = r2(unitHip(r)), kind = pick(['valley', 'hip']);
    return { topic: 'geo', type: 'num', ans: u, tol: 0.011, unit: 'in',
      plan: { k: 'tri', r, b: 17 }, q: `What is the <b>unit length for a ${kind} rafter</b> if the pitch of the roof is <b>${r}/12</b>? (inches, 2 decimals)`,
      why: steps([`Hips and valleys run at 45°, so for every 12" of common run they travel <b>17"</b> (16.97" rounded) on plan.`, `√(17² + ${r}²) = √(289 + ${r * r}) = √${289 + r * r}`, `= <b>${fmt(u)}"</b>`]), fig: ['tri', r, 17] };
  };
  G.mult = () => {
    const r = ri(3, 12), m = r4(mult(r));
    return { topic: 'area', type: 'num', ans: m, tol: 0.002, unit: '',
      plan: { k: 'tri', r, b: 12, ask: 'mult' }, q: `What is the <b>slope multiplier</b> (sloped length ÷ horizontal length) for a <b>${r}/12</b> roof? (4 decimals)`,
      why: steps([`Common unit length = √(12² + ${r}²) = ${fmt(unitCommon(r), 3)}"`, `Multiplier = ${fmt(unitCommon(r), 3)} ÷ 12 = <b>${fmt(m, 4)}</b>`, `Use it for roof area (shadow area × multiplier) and rake lengths.`]) };
  };
  G.sheets = () => {
    const r = ri(4, 12), kind = pick(['gable', 'hip']), A = pick([800, 1000, 1200, 1500, 1800, 2000, 2400, 2800, 3200, 3600]);
    const m = mult(r), area = A * m, ans = up(area / 32);
    return { topic: 'area', type: 'num', ans, tol: 0, unit: 'sheets',
      plan: { k: 'area', A, r, roof: kind }, q: `The horizontal area (shadow on the ground) of a <b>${kind}</b> roof is <b>${A.toLocaleString()} sq ft</b> and the roof is <b>${r}/12</b>. How many full sheets of plywood sheathing are required with <b>no waste</b>?`,
      why: steps([`Multiplier for ${r}/12 = √(144 + ${r * r}) ÷ 12 = ${fmt(m, 4)}`, `Sloped area = ${A} × ${fmt(m, 4)} = ${fmt(area, 1)} sq ft (gable or hip doesn't matter)`, `${fmt(area, 1)} ÷ 32 sq ft per sheet = ${fmt(area / 32, 2)} → round <b>up</b> = <b>${ans} sheets</b>`]) };
  };
  G.sheetsWaste = () => {
    const r = pick([6, 7, 8, 9, 10, 12]), A = pick([1200, 1600, 2000, 2500, 3000]);
    const m = mult(r), s0 = A * m / 32, ans = up(up(s0) * 1.05);
    return { topic: 'area', type: 'num', ans, tol: 0, unit: 'sheets',
      plan: { k: 'area', A, r, roof: 'gable', waste: true }, q: `Shadow area <b>${A.toLocaleString()} sq ft</b>, pitch <b>${r}/12</b>. Like Building 1, <b>add 5% waste</b>. How many 4'×8' sheets do you order?`,
      why: steps([`Sloped area = ${A} × ${fmt(m, 4)} = ${fmt(A * m, 1)} sq ft`, `÷ 32 = ${fmt(s0, 2)} → ${up(s0)} sheets`, `× 1.05 = ${fmt(up(s0) * 1.05, 2)} → round up = <b>${ans}</b>`, `Only add waste when the question (or assignment) says so. The quizzes say "no waste".`]) };
  };
  G.hclips = () => {
    const s = ri(60, 260), clips = s * 4, bags = up(clips / 250);
    return { topic: 'area', type: 'num', ans: bags, tol: 0, unit: 'bags',
      plan: { k: 'sheet', mode: 'clips', n: s }, q: `The roof takes <b>${s} sheets</b> of 1/2" plywood on trusses at 24" o.c. H-clips come <b>250 per bag</b>. How many <b>bags</b>?`,
      why: steps([`4 H-clips per sheet: ${s} × 4 = ${clips} clips`, `${clips} ÷ 250 = ${fmt(clips / 250, 2)} → round up = <b>${bags} bags</b>`]) };
  };
  G.pigRows = () => {
    const ft = ri(9, 23), inch = ri(0, 11), six = ri(0, 15), d = `${ft}-${inch}-${six}`, L = dimToFt(d), ans = pigRows(L);
    return { topic: 'pig', type: 'num', ans, tol: 0, unit: 'rows',
      plan: { k: 'pig', d }, q: `The bottom chord of a piggyback truss measures <b>${d}</b>. How many rows of strapping are required?`,
      why: steps([`${d} = ${dimWords(d)} = ${fmt(L, 2)} ft`, `Strapping goes at <b>24" (2 ft) o.c.</b> on the flat tops: ${fmt(L, 2)} ÷ 2 = ${fmt(L / 2, 2)} → round up = ${up(L / 2)} spaces`, `Rows = spaces + 1 = <b>${ans}</b>`]), fig: ['pig', ans] };
  };
  G.clbDiag = () => {
    const rows = ri(2, 12), ft = ri(30, 170), inch = ri(0, 11), L = ft + inch / 12, per = clbDiagPerRow(L), ans = per * rows;
    const len = inch ? `${ft}'-${inch}"` : `${ft}'`;
    return { topic: 'diag', type: 'num', ans, tol: 0, unit: 'diagonals',
      plan: { k: 'rows', mode: 'clb', rows, len: L }, q: `The trusses require <b>${rows} rows</b> of continuous lateral web bracing (CLBs). The building is <b>${len}</b> long. How many <b>diagonal braces</b> are required? (standard spacing)`,
      why: steps([`Diagonals on CLBs go at <b>20' o.c.</b>`, `${fmt(L, 2)} ÷ 20 = ${fmt(L / 20, 2)} → round up = ${up(L / 20)}`, `+ 1 (start with one, finish with one) = ${per} per row`, `${per} × ${rows} rows = <b>${ans}</b>`]), fig: ['diag', per] };
  };
  G.pigDiag = () => {
    const L = ri(40, 140), w = pick([10, 10, 20]), ans = pigDiag(L, w);
    return { topic: 'pig', type: 'num', ans, tol: 0, unit: 'diagonals',
      plan: { k: 'rows', mode: 'pig', len: L, w }, q: `The building is <b>${L}'</b> long and the piggyback bottom chord is <b>${w}'</b>. How many diagonals are required for the piggyback strapping?`,
      why: steps([`Under piggybacks the diagonals go at <b>10' o.c.</b> (not 20')`, `${L} ÷ 10 = ${fmt(L / 10, 2)} → round up = ${up(L / 10)}`, w === 10 ? `A 10' piggyback needs one diagonal across its width: <b>${ans}</b> (Quiz 2: 95' → 10)` : `A ~20' piggyback needs two diagonals across its width (a V): ${up(L / 10)} × 2 = <b>${ans}</b> (Building 1: 70' → 7 × 2 = 14)`]) };
  };
  G.total16 = () => {
    let rows, L, ft, inch, six;
    for (;;) { rows = ri(4, 12); ft = ri(60, 170); inch = ri(0, 11); six = ri(0, 15); L = dimToFt(`${ft}-${inch}-${six}`); if (up(L / 16) * rows === up(rows * L / 16)) break; }
    const clbPcs = up(rows * L / 16), dPer = clbDiagPerRow(L), ans = clbPcs + dPer * rows;
    return { topic: 'diag', type: 'num', ans, tol: 0, unit: 'pieces',
      plan: { k: 'rows', mode: 'clb', rows, len: L, dim: `${ft}-${inch}-${six}` }, q: `A common truss requires <b>${rows} rows</b> of continuous lateral web bracing. The building is <b>${ft}-${inch}-${six}</b> long. How many <b>16 foot 2x4s</b> should you include in your quote for <b>all</b> required bracing (CLBs + diagonals)?`,
      why: steps([`${ft}-${inch}-${six} = ${fmt(L, 3)} ft`, `CLBs: ${rows} rows × ${fmt(L, 2)}' = ${fmt(rows * L, 1)} lf ÷ 16 = ${fmt(rows * L / 16, 2)} → <b>${clbPcs}</b> pieces`, `Diagonals: ${fmt(L, 2)} ÷ 20 → ${up(L / 20)}, + 1 = ${dPer} per row × ${rows} = <b>${dPer * rows}</b> (one 2x4x16 each)`, `Total = ${clbPcs} + ${dPer * rows} = <b>${ans}</b>`]) };
  };
  G.bfCost = () => {
    const size = pick(['2x3', '2x4', '2x4', '2x6', '2x8', '2x10', '2x12']), len = pick([8, 10, 12, 14, 16, 18, 20]), n = ri(20, 400), price = ri(950, 1450);
    const [t, w] = LUM[size], bf = n * len * bfPerLf(t, w), pre = bf * price / 1000, ans = r2(pre * 1.13);
    return { topic: 'price', type: 'num', ans, tol: Math.max(0.02, ans * 0.0006), unit: '$',
      plan: { k: 'lumber', size, len, n, price, hst: true }, q: `What is the cost of <b>${n} pieces of ${size} × ${len} feet</b> long, at <b>$${price}/M BdFt</b>, <b>including HST</b>?`,
      fig: ['bfteacher', t, w, len], why: steps([`One foot of ${size}: ${t}" × ${w}" × 12" = <b>${t * w * 12} in³</b>`, `${t * w * 12} in³ ÷ 144 in³ = <b>${fmt(t * w / 12, 3)} BdFt/Ft</b>`, `${fmt(t * w / 12, 3)} BdFt/Ft × ${len} Ft = <b>${fmt(t * w / 12 * len, 3)} BdFt</b> per piece`, `${n} pcs × ${fmt(t * w / 12 * len, 3)} BdFt = <b>${fmt(bf, 2)} BdFt</b>`, `Price: $${price} / M BdFt → ${price} ÷ 1000 = <b>$${fmt(price / 1000, 3)} / BdFt</b>`, `${fmt(bf, 2)} BdFt × $${fmt(price / 1000, 3)} = $${fmt(pre, 3)}`, `+ HST: × 1.13 = <b>${money(ans)}</b>`]) };
  };
  /* board feet in small steps, Mark's way (nominal sizes: a 2x4 is 2" × 4") */
  const bfTol = v => Math.max(0.02, Math.abs(v) * 0.0006);           // rounding 0.667 vs 2/3 is fine
  const bfWhy = (size, t, w) => [`One foot of ${size}: ${t}" × ${w}" × 12" = <b>${t * w * 12} in³</b>`, `One board foot is 144 in³ (12" × 12" × 1"): ${t * w * 12} ÷ 144 = <b>${fmt(t * w / 12, 3)} BdFt/Ft</b>`];
  G.bfPerFt = () => {
    const size = pick(['2x3', '2x4', '2x6', '2x8', '2x10', '2x12']), [t, w] = LUM[size];
    return { topic: 'price', type: 'num', ans: r4(t * w / 12), tol: 0.004, unit: 'BdFt/Ft', fig: ['bfteacher', t, w, 8],
      q: `How many <b>board feet</b> are in <b>one lineal foot</b> of <b>${size}</b>?`, why: steps(bfWhy(size, t, w)) };
  };
  G.bfPiece = () => {
    const size = pick(['2x4', '2x6', '2x8', '2x10', '2x12']), len = pick([8, 10, 12, 14, 16, 18, 20]), [t, w] = LUM[size], ans = r2(t * w / 12 * len);
    return { topic: 'price', type: 'num', ans, tol: Math.max(0.02, len * 0.0005), unit: 'BdFt', fig: ['bfteacher', t, w, len],
      q: `How many <b>board feet</b> are in <b>one ${size} × ${len}'</b>?`, why: steps([...bfWhy(size, t, w), `× ${len} Ft = <b>${fmt(ans, 2)} BdFt</b> in one piece`]) };
  };
  G.bfTotal = () => {
    const size = pick(['2x4', '2x4', '2x6', '2x8', '2x10']), len = pick([10, 12, 14, 16, 18, 20]), n = ri(12, 320), [t, w] = LUM[size], per = t * w / 12 * len, ans = r2(n * per);
    return { topic: 'price', type: 'num', ans, tol: Math.max(0.02, n * len * 0.0004), unit: 'BdFt', fig: ['bfteacher', t, w, len],
      q: `How many <b>board feet</b> in <b>${n} pieces of ${size} × ${len}'</b>?`, why: steps([...bfWhy(size, t, w), `× ${len} Ft = <b>${fmt(per, 3)} BdFt</b> per piece`, `${n} pcs × ${fmt(per, 3)} = <b>${fmt(ans, 2)} BdFt</b>`]) };
  };
  G.bfPricePer = () => {
    const price = ri(900, 1500), ans = price / 1000;
    return { topic: 'price', type: 'num', ans, tol: 0.0006, unit: '$/BdFt',
      q: `Lumber is priced at <b>$${price} / M BdFt</b>. What is that <b>per board foot</b>?`, why: steps([`M = 1000 board feet`, `$${price} ÷ 1000 = <b>$${fmt(ans, 3)} per BdFt</b>`]) };
  };
  G.bfCostPre = () => {
    const size = pick(['2x4', '2x6', '2x8', '2x10', '2x12']), len = pick([8, 10, 12, 14, 16]), n = ri(10, 240), price = ri(950, 1450), [t, w] = LUM[size];
    const per = t * w / 12 * len, bf = n * per, ans = r2(bf * price / 1000);
    return { topic: 'price', type: 'num', ans, tol: bfTol(ans), unit: '$', fig: ['bfteacher', t, w, len],
      q: `What is the cost of <b>${n} pieces of ${size} × ${len}'</b> at <b>$${price} / M BdFt</b>, <b>before HST</b>?`,
      why: steps([...bfWhy(size, t, w), `× ${len} Ft = <b>${fmt(per, 3)} BdFt</b> per piece → × ${n} pcs = <b>${fmt(bf, 2)} BdFt</b>`, `$${price} / M → ÷ 1000 = <b>$${fmt(price / 1000, 3)} / BdFt</b>`, `${fmt(bf, 2)} × $${fmt(price / 1000, 3)} = <b>${money(ans)}</b>`]) };
  };
  G.plyCost = () => {
    const s = ri(40, 220), p = ri(700, 1250), pre = s * 32 * p / 1000, ans = r2(pre);
    return { topic: 'price', type: 'num', ans, tol: 0.02, unit: '$',
      plan: { k: 'sheet', mode: 'ply', n: s, price: p }, q: `What is the cost of <b>${s} sheets</b> of 4'×8'×1/2" plywood at <b>$${p}/M Sq Ft</b>, <b>before HST</b>?`,
      why: steps([`One sheet = 4' × 8' = 32 sq ft → ${s} × 32 = <b>${s * 32} sq ft</b>`, `Price: $${p} / M Sq Ft → ${p} ÷ 1000 = <b>$${fmt(p / 1000, 3)} / sq ft</b>`, `${s * 32} sq ft × $${fmt(p / 1000, 3)} = <b>${money(ans)}</b>`]) };
  };
  G.hip = () => {
    const r = ri(4, 12), span = pick([24, 26, 28, 30, 32, 34, 36, 38, 40, 42]), run = span / 2, inches = run * unitHip(r), ans = r2(inches / 12);
    return { topic: 'geo', type: 'num', ans, tol: 0.011, unit: 'ft',
      plan: { k: 'hipend', span, r, len: span * 2 }, q: `A hip roof spans <b>${span}'</b> at <b>${r}/12</b>, no overhangs. How long is <b>one hip</b>? (feet, 2 decimals)`,
      why: steps([`Run = half the span = ${run}'`, `Hip unit length = √(17² + ${r}²) = ${fmt(unitHip(r), 3)}"`, `${run} × ${fmt(unitHip(r), 3)} = ${fmt(inches, 2)}" ÷ 12 = <b>${fmt(ans)} ft</b>`]) };
  };
  G.valley = () => {
    const r = ri(4, 12), wing = pick([16, 18, 20, 22, 24, 26, 28, 30]), run = wing / 2, inches = run * unitHip(r), inIn = pick([true, false]);
    const ans = inIn ? Math.round(inches * 10) / 10 : r2(inches / 12);
    return { topic: 'geo', type: 'num', ans, tol: inIn ? 0.06 : 0.011, unit: inIn ? 'in' : 'ft',
      plan: { k: 'bldg', main: wing + 12, len: 2 * wing + 36, wing, wl: 10, r, roof: 'gable', ask: inIn ? 'valleyIn' : 'valley' }, q: `A wing with trusses spanning <b>${wing}'</b> meets a bigger roof. Both are <b>${r}/12</b>, no overhangs. How long is <b>one valley</b>? (${inIn ? 'inches, 1 decimal' : 'feet, 2 decimals'})`,
      why: steps([`The valley's run = half the <b>smaller</b> span = ${run}'`, `Valley unit length = √(17² + ${r}²) = ${fmt(unitHip(r), 3)}"`, `${run} × ${fmt(unitHip(r), 3)} = ${fmt(inches, 2)}"` + (inIn ? ` = <b>${fmt(ans, 1)}"</b>` : ` ÷ 12 = <b>${fmt(ans)} ft</b>`)]) };
  };
  G.ridge = () => {
    const wing = pick([16, 20, 22, 24, 26, 28, 30, 32]);
    return { topic: 'geo', type: 'num', ans: wing / 2, tol: 0.01, unit: 'ft',
      plan: { k: 'bldg', main: wing + 12, len: 2 * wing + 36, wing, wl: 10, r: 8, roof: 'gable', ask: 'ridge' }, q: `A ${wing}'-span wing meets the main roof (same pitch, both gables). The valley is framed conventionally. What is the length of the <b>ridge board for the valley</b>? (feet)`,
      why: steps([`Same pitch → valleys run at 45° on plan.`, `The wing ridge reaches the main roof slope ${wing / 2}' in from the main wall (half the wing span), so the ridge board = <b>${wing / 2}'</b> (horizontal).`, `Quiz 2: 24' wing → 12'. Building 1: 30' wing → 15' (ordered 1 pc 2x10x16).`]) };
  };
  G.jack = () => {
    const r = ri(4, 12), wing = pick([16, 20, 24, 28, 30, 32]), run = wing / 2 - 2, ans = r2(run * unitCommon(r));
    return { topic: 'geo', type: 'num', ans, tol: 0.011, unit: 'in',
      plan: { k: 'bldg', main: wing + 12, len: 2 * wing + 36, wing, wl: 10, r, roof: 'gable', ask: 'jack' }, q: `Both roofs are gables at <b>${r}/12</b>. The wing spans <b>${wing}'</b>. The conventional framing in the valley is <b>24" o.c.</b> What is the length of the <b>longest valley jack rafter</b>? (inches)`,
      why: steps([`Valley jacks start 24" in from where the wing meets the main wall, so the longest run = ${wing / 2}' − 2' = ${run}'`, `Common unit length = √(12² + ${r}²) = ${fmt(unitCommon(r), 3)}"`, `${run} × ${fmt(unitCommon(r), 3)} = <b>${fmt(ans)}"</b>`]) };
  };
  G.cjack = () => {
    const r = ri(4, 12), sb = pick([4, 5, 6, 7, 8]), ans = r2(sb * unitCommon(r));
    return { topic: 'geo', type: 'num', ans, tol: 0.011, unit: 'in',
      plan: { k: 'hipend', span: 30, r, sb, len: 60, ask: 'cjack' }, q: `The hip girder setback is <b>${sb}-0-0</b>, the pitch is <b>${r}/12</b> and there are no overhangs. Calculate the length of the <b>top chord for a common jack</b>. (inches)`,
      why: steps([`A common jack runs from the end wall to the hip girder: its run = the setback = ${sb}'`, `Common unit length = √(12² + ${r}²) = ${fmt(unitCommon(r), 3)}"`, `${sb} × ${fmt(unitCommon(r), 3)} = <b>${fmt(ans)}"</b>`]) };
  };
  G.rake = () => {
    const r = pick([4, 5, 6, 7, 8, 9, 10, 12]), span = pick([24, 28, 30, 32, 36, 40, 50]), oh = pick([12, 16, 18, 24]), run = span / 2 + oh / 12, ans = r2(run * unitCommon(r) / 12);
    return { topic: 'fascia', type: 'num', ans, tol: 0.011, unit: 'ft',
      plan: { k: 'gableEl', span, r, oh }, q: `A gable roof spans <b>${span}'</b> at <b>${r}/12</b> with a <b>${oh}"</b> overhang. How long is <b>one rake</b> (fascia up the gable)? (feet)`,
      why: steps([`Run includes the overhang: ${span / 2}' + ${oh}" = ${fmt(run, 3)}'`, `Common unit = ${fmt(unitCommon(r), 3)}"`, `${fmt(run, 3)} × ${fmt(unitCommon(r), 3)} = ${fmt(run * unitCommon(r), 1)}" ÷ 12 = <b>${fmt(ans)} ft</b>`, `Building 1: 26.33' × 14.42" = 380" = 31.7' per rake.`]) };
  };
  G.dim = () => {
    const ft = ri(0, 18), inch = ri(0, 11), six = ri(1, 15), d = `${ft}-${inch}-${six}`, inches = dimToIn(d), asFt = pick([true, false]);
    const ans = asFt ? r2(inches / 12) : r2(inches);
    return { topic: 'read', type: 'num', ans, tol: 0.011, unit: asFt ? 'ft' : 'in',
      plan: { k: 'dimread', d }, q: `A truss drawing shows <b>${d}</b>. What is that in <b>${asFt ? 'decimal feet' : 'decimal inches'}</b>?`,
      why: steps([`Truss drawings print feet-inches-sixteenths: ${ft} ft, ${inch} in, ${six}/16 in`, `Inches: ${ft} × 12 + ${inch} + ${six}/16 = ${fmt(inches, 4)}"`].concat(asFt ? [`÷ 12 = <b>${fmt(ans)} ft</b>`] : [`= <b>${fmt(ans)}"</b>`])) };
  };
  G.bearing = () => {
    const wall = pick(['2x4', '2x6']), wIn = wall === '2x4' ? 3.5 : 5.5, ins = ri(1, wall === '2x4' ? 5 : 7), six = ri(0, 15);
    const req = ins + six / 16; if (Math.abs(req - wIn) < 1e-9) return G.bearing();
    const ok = req <= wIn, d = `${ins}-${six}`;
    return { topic: 'bear', type: 'mc', ans: ok ? 0 : 1, choices: ['OK: the wall is wide enough', 'Not OK: the wall is too narrow'],
      plan: { k: 'heel', wall, req: d }, q: `On site, the truss drawing shows a <b>required bearing of ${d}</b>. The truss sits on a <b>${wall}</b> wall. Is that OK?`,
      why: steps([`Required bearing ${d} = 0-${ins}-${six} = ${dimWords(d)}`, `A ${wall} wall is ${wall === '2x4' ? '3 1/2" = 0-3-8' : '5 1/2" = 0-5-8'}`, ok ? `${dimWords(d)} ≤ ${wall === '2x4' ? '3 1/2"' : '5 1/2"'} → <b>OK</b>` : `${dimWords(d)} > ${wall === '2x4' ? '3 1/2"' : '5 1/2"'} → <b>Not OK</b>: bearing undersized. The building designer must fix it.`]) };
  };
  G.bolts = () => {
    const plies = pick([4, 5]), top = ri(3, 7), bot = ri(2, 6), n = top + bot, len = plies * 1.5 + 1;
    const which = pick(['n', 'len', 'washers']);
    const plan = { k: 'girder', plies, top, bot, ask: which };
    const q = `A <b>${plies}-ply</b> girder has <b>${top} top chord panels</b> and <b>${bot} bottom chord panels</b> (a ${top}/${bot} configuration).`;
    if (which === 'n') return { plan, topic: 'girder', type: 'num', ans: n, tol: 0, unit: 'bolts', q: q + ' How many bolts are required?', why: steps([`4 or more plies → bolts, <b>one per chord panel</b> (top and bottom).`, `${top} + ${bot} = <b>${n} bolts</b>`, `Quiz 2: 4/4 → 8 bolts.`]) };
    if (which === 'len') return { plan, topic: 'girder', type: 'num', ans: len, tol: 0.01, unit: 'in', q: q + ' What is the <b>minimum bolt length</b> to order? (inches)', why: steps([`Each ply is 1 1/2" thick: ${plies} × 1.5 = ${plies * 1.5}"`, `+ 1" for a washer each side and the nut = <b>${fmt(len)}"</b> minimum`, `Quiz 2: 5 plies → 8.5" min. Building 1 (4 plies) ordered 1/2" × 8" bolts.`]) };
    return { plan, topic: 'girder', type: 'num', ans: 2 * n, tol: 0, unit: 'washers', q: q + ' How many <b>washers</b> do you order?', why: steps([`Bolts = ${top} + ${bot} = ${n} (one per chord panel)`, `Washers both sides → 2 per bolt = <b>${2 * n}</b>`, `Nuts = 1 per bolt = ${n}. (Building 1: 12 bolts, 12 nuts, 24 washers.)`]) };
  };
  G.bcRows = () => {
    const span = pick([24, 26, 28, 30, 32, 36, 40, 44, 50]), mx = pick([6.25, 6.25, 10]), len = ri(30, 120), rows = bcRows(span, mx);
    return { topic: 'bc', type: 'num', ans: rows, tol: 0, unit: 'rows',
      plan: { k: 'bcspan', span, mx }, q: `Trusses span <b>${span}'</b>. The drawing says <b>MAX. UNBRACED BOTTOM CHORD LENGTH = ${mx.toFixed(2)} FT</b> and there is no rigid ceiling. How many rows of bottom chord strapping?`,
      why: steps([`${span} ÷ ${mx} = ${fmt(span / mx, 2)} → round up = ${up(span / mx)} spaces`, `The walls hold both ends, so rows = spaces − 1 = <b>${rows}</b>`, `Building 1: 50' ÷ 6.25 = 8 → 7 rows; 30' ÷ 6.25 = 4.8 → 5 → 4 rows. Then rows × building length = lf (e.g. ${rows} × ${len}' = ${rows * len} lf).`]) };
  };
  G.gable = () => {
    const r = pick([4, 5, 6, 7, 8, 9, 10, 12]), H = ri(6, 18) + ri(0, 11) / 12, half = H * 12 / r, area = half * H;
    return { topic: 'area', type: 'num', ans: Math.round(area), tol: 1.01, unit: 'sq ft',
      plan: { k: 'gableTri', H, r }, q: `A gable end triangle is <b>${fmt(H, 2)}'</b> high at <b>${r}/12</b>. What is its area? (sq ft, whole number)`,
      why: steps([`Half the base: ${fmt(H, 2)} × 12 ÷ ${r} = ${fmt(half, 2)}'`, `Area = base × height ÷ 2 = (2 × ${fmt(half, 2)}) × ${fmt(H, 2)} ÷ 2 = <b>${fmt(area, 1)} sq ft</b>`, `Building 1: 17.24' high at 8/12 → 25.86' half base → 445.8 sq ft per gable.`]) };
  };
  G.valleyStrap = () => {
    const S = pick([16, 18, 20, 22, 24, 26, 28, 30, 32]), rows = []; for (let k = 1; S - 4 * k > 0; k++) rows.push(S - 4 * k);
    const tot = rows.reduce((a, b) => a + b, 0);
    return { topic: 'pig', type: 'num', ans: tot, tol: 0, unit: 'lf',
      plan: { k: 'vstrap', S }, q: `The truss tops under a conventionally framed valley are not sheathed. The wing girder is <b>${S}'</b> long and strapping goes at <b>24" o.c.</b> (valleys at 45°). Total lineal feet of strapping?`,
      why: steps([`Each row is 4' shorter than the one before (2' off each end at 45°).`, `${rows.join(' + ')} = <b>${tot} lf</b>`, `Building 1: 30' girder → 26 + 22 + 18 + 14 + 10 + 6 + 2 = 98 lf = 10 pcs 2x4x10.`]) };
  };
  G.fascia = () => {
    const L = ri(40, 120), oh = pick([12, 16, 18, 24]), ans = r2(L + 2 * oh / 12);
    return { topic: 'fascia', type: 'num', ans, tol: 0.011, unit: 'ft',
      plan: { k: 'fasc', len: L, oh }, q: `A gable building is <b>${L}'</b> long with a <b>${oh}"</b> overhang at each gable end. How long is the horizontal fascia along <b>one eave</b>? (feet)`,
      why: steps([`Add the overhang at both ends: ${L}' + ${oh}" + ${oh}" = <b>${fmt(ans)} ft</b>`, `Building 1: 70' + 16" + 16" = 72.67'.`]) };
  };
  /* fascia: lookouts, eave pieces, hip-roof eaves (Mark's Building 1 / 2 method) */
  G.lookout = () => {
    const oh = pick([12, 16, 18, 20, 24]), ans = oh - 1.5;
    return { topic: 'fascia', type: 'num', ans, tol: 0.01, unit: 'in',
      q: `The overhang is <b>${oh}"</b>. How long is each <b>lookout</b>? (inches)`,
      why: steps([`Lookout = overhang − 1 1/2" (the fascia thickness)`, `${oh}" − 1 1/2" = <b>${oh - 2} 1/2"</b>`, `Lookouts go at 24" o.c. Building 1: 16" → 14 1/2".`]) };
  };
  G.fasciaPcs = () => {
    let L, oh, one, tot;
    for (;;) { L = ri(36, 110); oh = pick([12, 16, 18, 24]); one = L + 2 * oh / 12; tot = 2 * one; if (Math.abs(tot / 16 - Math.round(tot / 16)) > 0.01) break; }
    const ans = up(tot / 16);
    return { topic: 'fascia', type: 'num', ans, tol: 0, unit: 'pieces',
      q: `A gable building is <b>${L}'</b> long with a <b>${oh}"</b> overhang. The eave fascia is 2x8. How many <b>2x8 × 16'</b> for the fascia along <b>both eaves</b>?`,
      why: steps([`One eave: ${L}' + ${oh}" + ${oh}" = <b>${fmt(one, 2)}'</b>`, `Both eaves: 2 × ${fmt(one, 2)} = <b>${fmt(tot, 2)}'</b>`, `${fmt(tot, 2)} ÷ 16 = ${fmt(tot / 16, 2)} → round up = <b>${ans} pcs 2x8 × 16'</b>`, `Building 1: 144.66' of eaves → 10 pcs 2x8 × 16'.`]) };
  };
  G.fasciaHip = () => {
    const L = ri(40, 100), W = pick([24, 26, 28, 30, 32, 36, 40]), oh = pick([12, 16, 18, 24]), a = L + 2 * oh / 12, b = W + 2 * oh / 12, ans = r2(2 * a + 2 * b);
    return { topic: 'fascia', type: 'num', ans, tol: 0.03, unit: 'ft',
      q: `A <b>hip roof</b> covers a building <b>${L}' × ${W}'</b> with a <b>${oh}"</b> overhang all around. How many <b>lineal feet of fascia</b>?`,
      why: steps([`A hip roof has eaves on <b>all four sides</b> (no rakes)`, `Long sides: ${L}' + ${oh}" + ${oh}" = ${fmt(a, 2)}' × 2 = ${fmt(2 * a, 2)}'`, `Ends: ${W}' + ${oh}" + ${oh}" = ${fmt(b, 2)}' × 2 = ${fmt(2 * b, 2)}'`, `Total = <b>${fmt(ans, 2)}'</b> → ÷ 16 = ${up(ans / 16)} pcs 2x8 × 16' (Building 2: 230' → 15 @ 16')`]) };
  };
  /* bottom chord strapping takeoff, and the rigid-ceiling exception */
  G.bcTakeoff = () => {
    let span, mx, rows, L, st;
    for (;;) { span = pick([24, 26, 28, 30, 32, 36, 40, 44, 50]); mx = pick([6.25, 6.25, 10]); rows = bcRows(span, mx); L = pick([16, 24, 28, 30, 32, 40, 42, 45, 48, 56, 60, 64, 70, 80, 84, 90, 96, 112]); st = pick([14, 16]); if (rows > 0 && up(rows * L / st) === rows * up(L / st)) break; }
    const lf = rows * L, ans = up(lf / st);
    return { topic: 'bc', type: 'num', ans, tol: 0, unit: 'pieces',
      q: `Trusses span <b>${span}'</b>; the drawing says <b>MAX. UNBRACED BOTTOM CHORD LENGTH = ${mx.toFixed(2)} FT</b>; no ceiling. The run of trusses is <b>${L}'</b> long. How many <b>2x4 × ${st}'</b> for the bottom chord strapping?`,
      why: steps([`Rows: ${span} ÷ ${mx} = ${fmt(span / mx, 2)} → ${up(span / mx)} spaces − 1 = <b>${rows} rows</b>`, `${rows} rows × ${L}' = <b>${lf}'</b>`, `${lf} ÷ ${st} = ${fmt(lf / st, 2)} → round up = <b>${ans} pcs 2x4 × ${st}'</b>`, `Building 1: 50' → 7 rows × 70' = 490' → 35 pcs 2x4 × 14'.`]) };
  };
  G.bcCeil = () => {
    const span = pick([24, 28, 30, 32, 36, 40]), mx = pick([6.25, 10]), ceil = Math.random() < 0.5, rows = bcRows(span, mx), ans = ceil ? 0 : rows;
    return { topic: 'bc', type: 'num', ans, tol: 0, unit: 'rows',
      q: `Trusses span <b>${span}'</b>. The drawing says <b>MAX. UNBRACED BOTTOM CHORD LENGTH = ${mx.toFixed(2)} FT OR RIGID CEILING DIRECTLY APPLIED</b>. ${ceil ? 'Drywall will be <b>screwed directly to the bottom chords</b>.' : 'It is an <b>unheated storage building with no ceiling</b>.'} How many rows of bottom chord strapping?`,
      why: steps(ceil ? [`Drywall screwed right to the bottom chords = a <b>rigid ceiling directly applied</b>`, `The ceiling braces the bottom chords → <b>0 rows</b> of strapping`, `No ceiling would mean ${span} ÷ ${mx} → ${up(span / mx)} − 1 = ${rows} rows.`] : [`No ceiling → strap the bottom chords`, `${span} ÷ ${mx} = ${fmt(span / mx, 2)} → round up = ${up(span / mx)} spaces`, `Rows = spaces − 1 = <b>${rows}</b> (the walls hold both ends)`]) };
  };
  G.wallInches = () => {
    const wall = pick(['2x4', '2x6']);
    return { topic: 'bear', type: 'mc', ans: wall === '2x4' ? 0 : 1, choices: ['0-3-8', '0-5-8', '0-4-0', '0-6-0'],
      plan: { k: 'heel', wall, req: null, ask: 'notation' }, q: `How would a truss drawing write the width of a <b>${wall}</b> wall?`,
      why: steps([`A ${wall} is ${wall === '2x4' ? '3 1/2"' : '5 1/2"'} wide.`, `In inches-sixteenths: ${wall === '2x4' ? '3 in + 8/16 = 0-3-8' : '5 in + 8/16 = 0-5-8'}. That's the INPUT BRG column.`]) };
  };

  G.stock = () => {
    let rows, L, st;
    for (;;) { rows = ri(2, 12); L = pick([16, 24, 28, 30, 32, 40, 42, 45, 48, 56, 60, 64, 70, 80, 84, 90, 96, 112]); st = pick([12, 14, 16]); if (up(rows * L / st) === rows * up(L / st)) break; }
    const lf = rows * L, ans = up(lf / st), what = pick(['top chord strapping', 'bottom chord strapping', 'CLBs']);
    return { topic: 'diag', type: 'num', ans, tol: 0, unit: 'pieces',
      plan: { k: 'rows', mode: 'stock', rows, len: L, st }, q: `Takeoff: <b>${rows} rows</b> of ${what}, each <b>${L}'</b> long. How many <b>2x4 × ${st}'</b> do you order?`,
      why: steps([`${rows} × ${L}' = ${lf} lf`, `${lf} ÷ ${st} = ${fmt(lf / st, 2)} → round up = <b>${ans} pcs 2x4 × ${st}'</b>`, `Building 1: 10 rows × 70' = 700' → 50 pcs 2x4 × 14'.`]) };
  };
  G.tally = () => {
    const size = pick(['2x4', '2x6', '2x8']), lens = [8, 10, 12, 14, 16, 18, 20], cnt = {};
    const k = ri(2, 4); shuffleIn(lens).slice(0, k).forEach(l => { cnt[l] = ri(2, size === '2x4' ? 60 : 16); });
    const [t, w] = LUM[size], lf = Object.keys(cnt).reduce((a, l) => a + l * cnt[l], 0), bf = lf * bfPerLf(t, w), price = pick([1257, 1349, 1189, 1050]);
    const dollars = r2(bf * price / 1000);
    return { topic: 'price', type: 'num', ans: dollars, tol: Math.max(0.02, dollars * 0.0006), unit: '$',
      plan: { k: 'tally', size, cnt, price }, q: `Summary sheet line for <b>${size}</b>: ${Object.keys(cnt).map(l => `<b>${cnt[l]} @ ${l}'</b>`).join(', ')}. Price <b>$${price}/M BdFt</b>. What is the extension (before HST)?`,
      why: steps([`Lineal feet: ${Object.keys(cnt).map(l => `${cnt[l]} × ${l}`).join(' + ')} = <b>${lf} Ft</b>`, `One foot of ${size}: ${t}" × ${w}" × 12" = ${t * w * 12} in³ ÷ 144 = <b>${fmt(t * w / 12, 3)} BdFt/Ft</b>`, `${lf} Ft × ${fmt(t * w / 12, 3)} = <b>${fmt(bf, 1)} BdFt</b>`, `$${price} / M BdFt → $${fmt(price / 1000, 3)} / BdFt × ${fmt(bf, 1)} = <b>${money(dollars)}</b>`, `Building 2: 2350 Ft of 2x4 × 0.667 = 1566.7 BdFt × $1.257 = $1,969.30.`]) };
  };
  G.order = () => {
    const r = ri(4, 12), run = pick([5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]), kind = pick(['common', 'jack', 'hip']);
    const u = kind === 'hip' ? unitHip(r) : unitCommon(r), inches = run * u, ft = inches / 12, stock = [8, 10, 12, 14, 16, 18, 20].find(x => x >= ft - 1e-9);
    if (!stock) return G.order();
    return { topic: 'geo', type: 'num', ans: stock, tol: 0, unit: 'ft',
      plan: { k: 'tri', r, b: kind === 'hip' ? 17 : 12, run }, q: `A ${kind === 'hip' ? 'hip' : kind === 'jack' ? 'valley jack' : 'common rafter'} has a run of <b>${run}'</b> at <b>${r}/12</b>. What <b>length do you order</b>? (stock: 8, 10, 12, 14, 16, 18, 20')`,
      why: steps([`${kind === 'hip' ? 'Hip' : 'Common'} unit = √(${kind === 'hip' ? 17 : 12}² + ${r}²) = ${fmt(u, 3)}"`, `${run} × ${fmt(u, 3)} = ${fmt(inches, 1)}" = ${fmt(ft, 2)}'`, `Next stock length up = <b>${stock}'</b>`, `Building 1: 13' run × 14.42" = 187.5" = 15.6' → order 16'.`]) };
  };
  G.tlen = () => {
    const ft = ri(4, 13), inch = ri(0, 11), six = ri(0, 15), d = `${ft}-${inch}-${six}`, L = dimToFt(d), need = 0.9 * L, stock = [8, 10, 12, 14, 16].find(x => x >= need - 1e-9) || 16;
    const kind = pick(['T-brace', 'L-brace']);
    return { topic: 'brace', type: 'num', ans: stock, tol: 0, unit: 'ft',
      plan: { k: 'web', d, kind }, q: `A web needing a${kind === 'L-brace' ? 'n' : ''} <b>${kind}</b> is <b>${d}</b> long. What is the shortest stock length you can order (8, 10, 12, 14, 16')?`,
      why: steps([`${d} = ${fmt(L, 2)}'`, `The brace must cover <b>90%</b>: 0.9 × ${fmt(L, 2)} = ${fmt(need, 2)}'`, `Shortest stock that covers it = <b>${stock}'</b>`]) };
  };
  function shuffleIn(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* A fresh Quiz-2-style building with its own question set */
  function makeQuiz() {
    const main = pick([28, 30, 32, 34, 36, 38, 40, 42, 44]), L = ri(60, 140), wing = pick([16, 18, 20, 22, 24, 26, 28].filter(w => w <= main - 6)), wl = ri(6, 20), r = ri(4, 12);
    const uc = unitCommon(r), uh = unitHip(r), m = mult(r);
    const sb = pick([4, 5, 6, 7, 8]), plan = { k: 'bldg', main, len: L, wing, wl, r, roof: 'gable' }, planHip = Object.assign({}, plan, { roof: 'hip', sb });
    const given = `<div class="given"><b>Given:</b> main part ${main}' × ${L}' (trusses span ${main}'); smaller part ${wing}' × ${wl}' (trusses span ${wing}'); pitch ${r}/12; trusses 24" o.c.; no overhangs.</div>`;
    const qs = [];
    const add = (o) => qs.push(Object.assign({ topic: 'geo', type: 'num', tol: 0.011 }, o, { plan: Object.assign({}, o.plan || plan, o.ask ? { ask: o.ask } : {}), q: given + o.q }));
    const v = (wing / 2) * uh;
    add({ ask: 'valley', ans: r2(v / 12), unit: 'ft', q: 'If both roofs are gables, how long is <b>one valley</b>? (feet)', why: steps([`Valley run = half the wing span = ${wing / 2}'`, `Valley unit = √(17² + ${r}²) = ${fmt(uh, 3)}"`, `${wing / 2} × ${fmt(uh, 3)} = ${fmt(v, 2)}" ÷ 12 = <b>${fmt(v / 12)} ft</b>`]) });
    const plies = pick([4, 5]), a = ri(3, 6), b = ri(3, 6);
    add({ plan: { k: 'girder', plies, top: a, bot: b, ask: 'n' }, topic: 'girder', ans: a + b, tol: 0, unit: 'bolts', q: `The girder is <b>${plies} plies</b> in a <b>${a}/${b} configuration</b>. How many bolts are required?`, why: steps([`4+ plies → one bolt per chord panel`, `${a} + ${b} = <b>${a + b}</b>`]) });
    add({ plan: { k: 'girder', plies, top: a, bot: b, ask: 'len' }, topic: 'girder', ans: plies * 1.5 + 1, tol: 0.01, unit: 'in', q: `For that ${plies}-ply girder, what is the <b>minimum bolt length</b>? (inches)`, why: steps([`${plies} × 1.5" = ${plies * 1.5}"`, `+ 1" (washers + nut) = <b>${fmt(plies * 1.5 + 1)}"</b>`]) });
    add({ ask: 'ridge', ans: wing / 2, tol: 0.01, unit: 'ft', q: 'If both roofs are gables, what is the length of the <b>ridge board for the valley</b>? (feet)', why: steps([`Half the wing span: ${wing} ÷ 2 = <b>${wing / 2}'</b>`]) });
    add({ ask: 'jack', ans: r2((wing / 2 - 2) * uc), unit: 'in', q: 'If both roofs are gables and the valley framing is 24" o.c., what is the length of the <b>longest valley jack rafter</b>? (inches)', why: steps([`Longest run = ${wing / 2}' − 2' = ${wing / 2 - 2}'`, `Common unit = √(12² + ${r}²) = ${fmt(uc, 3)}"`, `${wing / 2 - 2} × ${fmt(uc, 3)} = <b>${fmt((wing / 2 - 2) * uc)}"</b>`]) });
    const n = ri(4, 10);
    add({ plan: { k: 'rows', mode: 'clb', rows: n, len: L }, topic: 'diag', ans: n * clbDiagPerRow(L), tol: 0, unit: 'diagonals', q: `If both roofs are gables and the main roof trusses require <b>${n} CLBs</b> on the webs, how many diagonal braces are required?`, why: steps([`${L} ÷ 20 = ${fmt(L / 20, 2)} → ${up(L / 20)}, + 1 = ${clbDiagPerRow(L)} per row`, `× ${n} = <b>${n * clbDiagPerRow(L)}</b>`]) });
    add({ plan: { k: 'rows', mode: 'pig', len: L, w: 10 }, topic: 'pig', ans: pigDiag(L, 10), tol: 0, unit: 'diagonals', q: 'The bottom chord of the piggyback for the main roof is <b>10\'</b>. How many diagonals are required for the piggyback strapping?', why: steps([`Diagonals under piggybacks @ 10'`, `${L} ÷ 10 = ${fmt(L / 10, 1)} → round up = <b>${pigDiag(L, 10)}</b>`]) });
    add({ plan: planHip, ask: 'valleyIn', ans: Math.round(v * 10) / 10, tol: 0.06, unit: 'in', q: 'If both roofs are <b>hips</b>, what is the length of one valley? (inches)', why: steps([`Same valley: ${wing / 2} × ${fmt(uh, 3)} = <b>${fmt(v, 1)}"</b>`]) });
    const hip = (main / 2) * uh;
    add({ plan: planHip, ask: 'hip', ans: r2(hip / 12), unit: 'ft', q: 'If both roofs are hips, how long is <b>1 hip on the main roof</b>? (feet)', why: steps([`Run = ${main} ÷ 2 = ${main / 2}'`, `${main / 2} × ${fmt(uh, 3)} = ${fmt(hip, 1)}" ÷ 12 = <b>${fmt(hip / 12)} ft</b>`]) });
    add({ plan: planHip, ask: 'cjack', ans: r2(sb * uc), unit: 'in', q: `If the hip girder setback is <b>${sb}-0-0</b>, calculate the length of the <b>top chord for a common jack</b>. (inches)`, why: steps([`Run = setback = ${sb}'`, `${sb} × ${fmt(uc, 3)} = <b>${fmt(sb * uc)}"</b>`]) });
    const area = main * L + wing * wl, sheets = up(area * m / 32);
    add({ ask: 'sheets', topic: 'area', ans: sheets, tol: 0, unit: 'sheets', q: 'How many sheets of plywood sheathing are required for the <b>entire roof</b>, assuming no waste?', why: steps([`Shadow area = ${main} × ${L} + ${wing} × ${wl} = ${area} sq ft`, `× ${fmt(m, 4)} = ${fmt(area * m, 1)} sq ft`, `÷ 32 = ${fmt(area * m / 32, 2)} → <b>${sheets}</b>`]) });
    add({ ask: 'clips', topic: 'area', ans: up(sheets * 4 / 250), tol: 0, unit: 'bags', q: 'How many <b>bags of H-clips</b> (250 per bag) for that sheathing?', why: steps([`${sheets} × 4 = ${sheets * 4} clips`, `÷ 250 = ${fmt(sheets * 4 / 250, 2)} → <b>${up(sheets * 4 / 250)} bags</b>`]) });
    const bc = `${ri(9, 22)}-${ri(0, 11)}-${ri(0, 15)}`;
    add({ plan: { k: 'pig', d: bc }, topic: 'pig', ans: pigRows(dimToFt(bc)), tol: 0, unit: 'rows', q: `A piggyback bottom chord measures <b>${bc}</b>. How many rows of strapping are required?`, why: steps([`${bc} = ${fmt(dimToFt(bc), 2)}'`, `÷ 2 → ${up(dimToFt(bc) / 2)} spaces, + 1 = <b>${pigRows(dimToFt(bc))} rows</b>`]) });
    return qs;
  }

  const GEN_LIST = Object.keys(G);
  root.TG = { G, GEN_LIST, makeQuiz, dimToIn, dimToFt, inToDim, dimWords, unitCommon, unitHip, mult, pigRows, clbDiagPerRow, pigDiag, bcRows, bfPerLf, r2, r4, up, fmt, money, steps };
})(typeof window !== 'undefined' ? window : globalThis);
