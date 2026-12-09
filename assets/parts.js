/* Parts & names: labelled drawings you can tap, and "name the red part" questions.
   Each drawing is an SVG whose parts are <g class="pp" data-k="key"> groups, so any part can be lit up. */
(function (root) {
  'use strict';
  const ln = (x1, y1, x2, y2, w) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"${w ? ` stroke-width="${w}"` : ''}/>`;
  const pl = (pts, w, dash) => `<polyline points="${pts}"${w ? ` stroke-width="${w}"` : ''}${dash ? ' stroke-dasharray="5 4"' : ''}/>`;
  const pg = (pts, cls) => `<polygon points="${pts}" class="${cls || ''}"/>`;
  const rc = (x, y, w, h, cls) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${cls || ''}"/>`;
  const ci = (x, y, r, cls) => `<circle cx="${x}" cy="${y}" r="${r}" class="${cls || ''}"/>`;
  const tx = (x, y, s, cls) => `<text x="${x}" y="${y}" class="${cls || ''}">${s}</text>`;
  const P = (k, inner) => `<g class="pp" data-k="${k}">${inner}<g class="hit">${inner}</g></g>`;
  const tick = (x, y) => ln(x - 4, y + 4, x + 4, y - 4, 1.5);
  const dimH = (x1, x2, y) => ln(x1, y, x2, y, 1.5) + tick(x1, y) + tick(x2, y);

  /* ---------- 1. a truss ---------- */
  const truss = () => {
    const H = 144, pk = [180, 58], TL = [112.5, 101], TR = [247.5, 101], BL = [135, H], BR = [225, H];
    const joints = [[45, H], TL, BL, pk, BR, TR, [315, H]];
    return '<g class="base">' + rc(38, 151, 14, 40, 'wall') + rc(308, 151, 14, 40, 'wall') + '</g>'
      + P('plate', joints.map(([x, y]) => rc(x - 5, y - 4, 10, 8, 'f plate')).join(''))
      + P('bearing', rc(35, 146, 20, 5, 'f wallplate') + rc(305, 146, 20, 5, 'f wallplate'))
      + P('tc', ln(45, H, ...pk, 3) + ln(...pk, 315, H, 3))
      + P('bc', ln(45, H, 315, H, 3))
      + P('web', ln(...TL, ...BL) + ln(...BL, ...pk) + ln(...pk, ...BR) + ln(...BR, ...TR))
      + P('tail', ln(45, H, 17, 162, 3) + ln(315, H, 343, 162, 3))
      + P('fascia', rc(10, 157, 7, 16, 'f wood') + rc(343, 157, 7, 16, 'f wood'))
      + P('joint', [TL, BL, BR, TR].map(([x, y]) => ci(x, y, 5, 'ring')).join(''))
      + P('heel', ci(45, H, 9, 'ring'))
      + P('peak', ci(...pk, 9, 'ring'))
      + P('panel', ln(...BL, ...BR, 6))
      + P('span', dimH(38, 322, 186) + ln(38, 156, 38, 190, 1) + ln(322, 156, 322, 190, 1))
      + P('pitch', pl('80,104 104,104 104,89', 1.6) + tx(86, 115, '12', 'small') + tx(108, 100, '7', 'small'));
  };
  /* ---------- 2. truss types ---------- */
  const types = () => {
    const fink = (ox, oy, w, h) => { const l = ox, r = ox + w, m = ox + w / 2, b = oy + h, t = oy;
      return ln(l, b, r, b) + ln(l, b, m, t) + ln(m, t, r, b) + ln(l + w / 4, b - h / 2, l + w / 3, b) + ln(l + w / 3, b, m, t) + ln(m, t, l + 2 * w / 3, b) + ln(l + 2 * w / 3, b, l + 3 * w / 4, b - h / 2); };
    const gable = (ox, oy, w, h) => { let s = ln(ox, oy + h, ox + w, oy + h) + ln(ox, oy + h, ox + w / 2, oy) + ln(ox + w / 2, oy, ox + w, oy + h);
      for (let x = ox + 10; x < ox + w - 4; x += 10) { const y = x <= ox + w / 2 ? oy + h - (x - ox) * h / (w / 2) : oy + h - (ox + w - x) * h / (w / 2); s += ln(x, oy + h, x, y + 2, 1.6); } return s; };
    return P('common', fink(15, 40, 90, 50))
      + P('gable', gable(135, 40, 90, 50))
      + P('hiptruss', pl('255,90 280,66 320,66 345,90 255,90') + ln(280, 66, 280, 90) + ln(320, 66, 320, 90) + ln(280, 66, 300, 90) + ln(300, 90, 320, 66))
      + P('girder', [0, 3, 6].map(d => fink(15 + d, 150 - d, 90, 50)).join('') + [[35, 200], [60, 200], [85, 200], [37, 175], [83, 175]].map(([x, y]) => ci(x, y - 3, 2.6, 'f dot')).join(''))
      + P('jack', pl('140,200 205,165 205,200 140,200') + ln(172, 183, 180, 200, 1.6))
      + P('base', pl('250,200 275,180 325,180 350,200 250,200') + ln(275, 180, 275, 200, 1.6) + ln(325, 180, 325, 200, 1.6) + ln(275, 180, 300, 200, 1.6) + ln(300, 200, 325, 180, 1.6))
      + P('pig', pl('276,177 300,153 324,177 276,177') + ln(300, 153, 300, 177, 1.6));
  };
  /* ---------- 3. roof plan ---------- */
  const plan = () => {
    const vj = [95, 105, 115].map(y => ln(210, y, 170 + (125 - y), y, 1.6) + ln(210, y, 250 - (125 - y), y, 1.6)).join('');
    return P('hipend', pg('30,25 80,75 30,125', 'area'))
      + P('wing', pg('170,125 250,125 250,195 170,195', 'area'))
      + '<g class="base">' + ln(210, 195, 210, 125, 1.4) + '</g>'
      + P('eave', ln(30, 25, 330, 25, 3) + ln(30, 125, 170, 125, 3) + ln(250, 125, 330, 125, 3) + ln(170, 125, 170, 195, 3) + ln(250, 125, 250, 195, 3))
      + P('rake', ln(330, 25, 330, 125, 3) + ln(170, 195, 250, 195, 3))
      + P('ridge', ln(80, 75, 330, 75, 3))
      + P('hip', ln(30, 25, 80, 75, 3) + ln(30, 125, 80, 75, 3))
      + P('valley', ln(170, 125, 210, 85, 3) + ln(250, 125, 210, 85, 3))
      + P('ridgeboard', ln(210, 125, 210, 85, 4))
      + P('vjack', vj)
      + P('hipgirder', pl('50,25 50,125', 2.4, true))
      + P('cjack', [50, 60, 70, 80, 90, 100].map(y => ln(30, y, 50, y, 1.6)).join(''))
      + P('cornerjack', [[33, 1], [41, 1], [117, -1], [109, -1]].map(([y, s]) => ln(30, y, 30 + (s > 0 ? y - 25 : 125 - y), y, 1.6)).join(''))
      + P('setback', dimH(30, 50, 14));
  };
  /* ---------- 4. bracing ---------- */
  const bracing = () => {
    const xs = [25, 55, 85, 115, 145, 175, 205, 235];
    const sec = (cx, cy, bars) => rc(cx - 3.5, cy - 8, 7, 16, 'f web') + bars.map(([x, y]) => rc(cx + x, cy + y, 16, 7, 'f brace')).join('');
    return '<g class="base">' + xs.map(x => ln(x, 30, x, 130, 2.4)).join('') + rc(268, 22, 76, 172, 'frame') + '</g>'
      + P('clb', ln(17, 80, 243, 80, 4.5))
      + P('diag', ln(25, 30, 115, 130, 3.5) + ln(145, 30, 235, 130, 3.5))
      + P('dbs', dimH(25, 145, 17))
      + P('tbrace', sec(306, 50, [[-8, -15]]))
      + P('lbrace', sec(306, 104, [[-3.5, -15]]))
      + P('ibrace', sec(306, 160, [[-8, -15], [-8, 8]]))
      + '<g class="base">' + pl('20,215 70,180 180,180 230,215 20,215', 2) + ln(70, 180, 70, 215, 1.4) + ln(180, 180, 180, 215, 1.4) + '</g>'
      + P('purlin', [80, 96, 112, 128, 144, 160, 172].map(x => rc(x - 3, 172, 6, 6, 'f brace')).join(''))
      + P('bcb', [55, 125, 195].map(x => rc(x - 3, 217, 6, 6, 'f brace')).join(''));
  };
  /* ---------- 5. girders & hardware ---------- */
  const hardware = () => {
    const nails = []; for (let x = 182; x < 340; x += 9) { nails.push(ci(x, 108, 1.6, 'f dot'), ci(x + 4.5, 114, 1.6, 'f dot')); }
    return '<g class="base">' + [50, 78, 92].map(x => rc(x, 35, 13, 90, 'wood2')).join('') + rc(176, 32, 168, 12, 'wood2') + rc(176, 103, 168, 14, 'wood2') + [210, 300].map(x => rc(x, 44, 10, 59, 'wood2')).join('')
      + rc(252, 117, 16, 30, 'wood2') + rc(40, 185, 70, 10, 'wood2') + rc(40, 195, 70, 14, 'wall') + ln(40, 185, 150, 150, 3) + ln(40, 185, 150, 185, 2.4) + '</g>'
      + P('ply', rc(64, 35, 13, 90, 'wood2'))
      + P('bolt', ln(38, 80, 118, 80, 3.4) + rc(34, 73, 6, 14, 'f metal'))
      + P('washer', rc(43, 68, 4, 24, 'f metal') + rc(106, 68, 4, 24, 'f metal'))
      + P('nut', rc(111, 72, 7, 16, 'f metal'))
      + P('nails', nails.join(''))
      + P('hanger', pl('248,104 248,150 272,150 272,104', 2.6) + ln(244, 104, 248, 104, 2.6) + ln(272, 104, 276, 104, 2.6))
      + '<g class="base">' + rc(218, 165, 60, 26, 'wood3') + rc(282, 165, 60, 26, 'wood3') + '</g>'
      + P('hclip', '<path d="M276 170v16M284 170v16M276 178h8" stroke-width="2.6"/>')
      + P('tie', pl('84,197 84,180 92,172', 3));
  };
  /* ---------- 6. piggybacks ---------- */
  const piggy = () => {
    const sq = [72, 87, 102, 117, 132].map(x => rc(x - 3, 114, 6, 6, 'f brace')).join('');
    return P('base', pl('15,170 65,120 145,120 195,170 15,170') + ln(65, 120, 65, 170, 1.6) + ln(145, 120, 145, 170, 1.6) + ln(65, 120, 105, 170, 1.6) + ln(105, 170, 145, 120, 1.6))
      + P('flat', ln(65, 120, 145, 120, 5))
      + P('pig', pl('68,113 105,80 142,113 68,113'))
      + P('pstud', [86, 105, 124].map(x => ln(x, 113, x, 113 - (x <= 105 ? x - 68 : 142 - x) * 33 / 37 + 2, 1.8)).join(''))
      + '<g class="base">' + rc(214, 52, 136, 110, 'frame') + [222, 238, 254, 270, 286, 302, 318, 334].map(x => ln(x, 58, x, 156, 1.3)).join('') + '</g>'
      + P('pstrap', sq + [66, 82, 98, 114, 130, 146].map(y => ln(216, y, 348, y, 2.6)).join(''))
      + P('pdiag', pl('222,66 286,106 222,146', 2.4, true) + pl('286,66 342,106 286,146', 2.4, true));
  };
  /* ---------- 7. eaves & rakes ---------- */
  const eave = () => {
    return '<g class="base">' + rc(100, 110, 14, 50, 'wall') + rc(98, 105, 18, 5, 'wallplate') + ln(107, 105, 165, 105, 2.4) + ln(107, 105, 165, 69, 2.4) + ln(205, 20, 205, 150, 1.6) + ln(180, 20, 180, 150, 1.6) + ln(230, 20, 230, 150, 3) + '</g>'
      + P('eaveoh', ln(107, 105, 45, 144, 3.4))
      + P('fascia', rc(38, 136, 7, 18, 'f wood') + rc(300, 20, 7, 130, 'f wood'))
      + P('lookout', [35, 60, 85, 110, 135].map(y => ln(205, y, 300, y, 3)).join(''))
      + P('rakeoh', dimH(230, 307, 162));
  };

  const G = [
    { id: 'truss', title: 'A truss', sub: 'The pieces of one truss and the words for its shape', vb: '0 0 360 200', svg: truss, learn: ['L1', 0], parts: [
      ['tc', 'Top chord', 'top chord|tc|upper chord', 'The sloped members on top. The roof sheathing is nailed to their narrow top edge.', ['cant', 1]],
      ['bc', 'Bottom chord', 'bottom chord|bc|lower chord|ceiling joist', 'The bottom member. The ceiling goes on it; normally pulled (in tension).', ['cant', 1]],
      ['web', 'Web', 'web|webs|web member', 'The members between the chords that make the triangles. Long webs in compression get CLBs or T-braces.', ['clb', 0]],
      ['joint', 'Panel point (joint)', 'panel point|joint|node|connection', 'Where members meet. Truss drawings name them with letters, like C, D, N, M.'],
      ['plate', 'Truss plate', 'truss plate|connector plate|gusset|gang nail|nail plate|plate', 'The metal connector plate pressed into both sides of every joint.'],
      ['heel', 'Heel', 'heel', 'Where the top and bottom chords meet over the wall.'],
      ['peak', 'Peak (apex)', 'peak|apex|ridge', 'The top joint, at the ridge.'],
      ['tail', 'Overhang (tail)', 'overhang|tail|top chord extension|eave overhang|rafter tail', 'The top chord carried past the wall to make the eave overhang.'],
      ['fascia', 'Fascia', 'fascia|fascia board|sub fascia', 'The board across the ends of the tails (2x8 in Mark\'s takeoffs).'],
      ['bearing', 'Bearing', 'bearing|support|wall plate|top plate|bearing point', 'Where the truss sits on a wall. The drawing gives the width it needs: REQRD BRG.', ['quiz2', 0]],
      ['span', 'Span', 'span', 'Out-to-out of the bearing walls: the truss\'s length.'],
      ['pitch', 'Pitch (slope)', 'pitch|slope|rise over run|rise and run|7 12', 'Rise per 12" of run, e.g. 7/12. It sets the slope multiplier.'],
      ['panel', 'Chord panel', 'chord panel|panel', 'A stretch of chord between two panel points. Girders with 4+ plies get one bolt per chord panel.', ['girder', 2]]
    ] },
    { id: 'types', title: 'Kinds of trusses', sub: 'Which truss is which', vb: '0 0 360 215', svg: types, learn: ['L6', 0], parts: [
      ['common', 'Common truss', 'common truss|common|standard truss|regular truss', 'The plain triangle truss, the same all along the roof.'],
      ['gable', 'Gable end (studded gable)', 'gable end|studded gable|gable truss|end truss|gable', 'The end truss: vertical studs @ 24" for the sheathing. Not structural, so it must sit on the end wall its whole length. Gets L-braces.', ['gable', 0]],
      ['hiptruss', 'Hip truss (step-down)', 'hip truss|step down|stepdown|flat top truss|step-down truss', 'A truss with a flat top that steps lower toward the hip end.', ['quiz2', 9]],
      ['girder', 'Girder truss', 'girder|girder truss|multi ply|multi-ply', 'Several plies fastened together to carry other trusses. 4+ plies need bolts.', ['girder', 0]],
      ['jack', 'Jack (common jack)', 'jack|common jack|end jack|jack truss', 'A short truss from the end wall to the hip girder. Its top chord run = the setback.', ['quiz2', 12]],
      ['base', 'Base truss', 'base truss|base|flat top base', 'The bottom part of a too-tall truss, with a flat top for the piggyback to sit on.', ['pig', 1]],
      ['pig', 'Piggyback (cap)', 'piggyback|cap|cap truss|piggy back', 'The small truss on top of the base truss. Exists because over about 12\' won\'t ship.', ['pig', 0]]
    ] },
    { id: 'plan', title: 'The roof from above', sub: 'Lines and areas on a roof plan', vb: '0 0 360 205', svg: plan, learn: ['L10', 0], parts: [
      ['ridge', 'Ridge', 'ridge|ridge line|peak', 'The level top line where two slopes meet.'],
      ['hip', 'Hip', 'hip|hip line|hip rafter', 'A sloped outside corner, from a building corner up to the ridge. Length = ½ span × hip/valley unit.', ['quiz2', 10]],
      ['valley', 'Valley', 'valley|valley line|valley rafter|valley board', 'A sloped inside corner where two roofs meet. Run = ½ the wing span.', ['quiz2', 5]],
      ['eave', 'Eave', 'eave|eaves|eave line|eave edge', 'The level, low edge of a roof, over a wall. Fascia runs along it.'],
      ['rake', 'Rake', 'rake|rake edge|gable edge|barge', 'The sloped edge of a roof at a gable end.'],
      ['hipend', 'Hip end', 'hip end|hipped end|hip roof end', 'A roof end that slopes down too, instead of a gable.', ['quiz2', 9]],
      ['wing', 'Wing (smaller part)', 'wing|smaller part|ell|addition|l', 'The smaller roof joining the main one. Its span sets the valleys and the ridge board.', ['quiz2', 1]],
      ['ridgeboard', 'Ridge board (valley)', 'ridge board|ridgeboard', 'Carries the wing ridge on over the main roof until it lands: ½ the wing span.', ['quiz2', 3]],
      ['vjack', 'Valley jacks', 'valley jack|valley jacks|jack rafter|jack rafters', 'Rafters from the ridge board down to the valley boards, 24" o.c.', ['quiz2', 6]],
      ['hipgirder', 'Hip girder', 'hip girder|girder', 'The girder at the setback: carries the jacks.', ['quiz2', 11]],
      ['setback', 'Setback', 'setback|set back|girder setback', 'End wall to the hip girder. A common jack\'s top chord run = the setback.', ['quiz2', 12]],
      ['cjack', 'Common jacks', 'common jack|common jacks|end jack|end jacks', 'From the end wall to the hip girder, all the same.', ['quiz2', 12]],
      ['cornerjack', 'Corner jacks', 'corner jack|corner jacks|hip jack', 'Shorter jacks at the corners that stop at the hip.', ['quiz2', 11]]
    ] },
    { id: 'brace', title: 'Bracing', sub: 'A braced web row, brace shapes cut through, and chord bracing', vb: '0 0 360 230', svg: bracing, learn: ['L5', 0], parts: [
      ['clb', 'CLB (continuous lateral brace)', 'clb|continuous lateral brace|lateral brace|continuous lateral bracing|lateral bracing', 'A 2x4 running along the row, nailed to the same web on every truss (3 or more identical). Narrow face, either side.', ['clb', 2]],
      ['diag', 'Diagonal brace', 'diagonal|diagonal brace|diagonal bracing|diagonals', 'A 2x4 across the webs that locks the CLB row so it can\'t slide. Missing diagonals: #1 cause of collapses.', ['clb', 4]],
      ['dbs', 'DBS (diagonal brace spacing)', 'dbs|diagonal brace spacing|diagonal spacing', 'Max distance between diagonals: 20\'. Count = row length ÷ 20, round up, + 1.', ['quiz2', 8]],
      ['tbrace', 'T-brace', 't brace|t-brace|tee brace|t bracing|tbrace', 'One 2x4 flat on the web\'s narrow edge, centered: a T. For fewer than 3 identical trusses. Weaker than a CLB.'],
      ['lbrace', 'L-brace', 'l brace|l-brace|l bracing|lbrace', 'Like a T but flush with one face: an L. Used on gable ends so the sheathing sits flat.', ['gable', 3]],
      ['ibrace', 'I-brace', 'i brace|i-brace|i bracing|ibrace', 'Two 2x4s, one on each narrow edge of the web: an I. When one brace isn\'t enough.'],
      ['purlin', 'Top chord bracing (strapping / purlins)', 'strapping|purlin|purlins|top chord bracing|tc bracing|strap', '2x4s across unsheathed top chords @ 24" ("MAX PURLIN SPACING 2.00 FT"), e.g. flat tops under piggybacks.', ['pig', 2], '=bottom chord|=bc'],
      ['bcb', 'Bottom chord bracing', 'bottom chord bracing|bc bracing|bottom chord strapping|bottom chord brace|ceiling strapping', 'Strapping across the bottom chords at the max unbraced length (10\' or 6.25\') unless a rigid ceiling is applied.', ['cant', 5]]
    ] },
    { id: 'hw', title: 'Girders & hardware', sub: 'A girder cut through, its face, and the small metal parts', vb: '0 0 360 215', svg: hardware, learn: ['L6', 0], parts: [
      ['ply', 'Ply', 'ply|plies|one ply', 'One truss layer in a girder. 2 ply = 2 trusses side by side.', ['girder', 0]],
      ['bolt', 'Bolt', 'bolt|thru bolt|through bolt|a307', '½" A307 through every ply, 1 per chord panel, when there are 4+ plies. Length ≥ plies × 1.5" + 1".', ['girder', 2]],
      ['washer', 'Washers', 'washer|washers', 'One under the head, one under the nut: 2 per bolt.', ['girder', 2]],
      ['nut', 'Nut', 'nut', '1 per bolt.', ['girder', 2]],
      ['nails', 'Girder nailing', 'nails|nailing|nail rows|nailing pattern|rows of nails', 'Rows of nails joining each ply to the last (e.g. 3 rows @ 4" o.c.), staggered half a space.', ['girder', 1]],
      ['hanger', 'Hanger', 'hanger|truss hanger|joist hanger|face mount hanger|lus', 'Steel bracket hanging a truss off the girder\'s face. Comes with the trusses; nails at least 3".', ['girder', 3]],
      ['hclip', 'H-clip', 'h clip|h-clip|ply clip|plywood clip|panel clip|hclip', 'Small H-shaped clip between plywood edges between trusses. 4 per sheet, 250 per bag.'],
      ['tie', 'Hurricane tie (uplift anchor)', 'hurricane tie|hurricane clip|uplift|anchor|tie down|tie|h2.5|uplift connector', 'Ties the truss down to the wall so wind uplift can\'t lift it.']
    ] },
    { id: 'pig', title: 'Piggybacks', sub: 'From the side, and the flat tops from above', vb: '0 0 360 180', svg: piggy, learn: ['L7', 0], parts: [
      ['base', 'Base truss', 'base truss|base|flat top base', 'The bottom part, with a flat top.', ['pig', 1]],
      ['flat', 'Flat top chord', 'flat top|flat top chord|flat|top chord', 'The flat part of the base truss\'s top chord. Unbraced on its own.', ['pig', 1]],
      ['pig', 'Piggyback (cap)', 'piggyback|cap|cap truss', 'The small truss riding on top.', ['pig', 4]],
      ['pstud', 'Piggyback studs', 'stud|studs|verticals|piggyback studs|vertical', 'About 4\' apart, not 24": a piggyback isn\'t a gable end, there\'s no sheathing on its face.', ['pig', 4]],
      ['pstrap', 'Strapping on the flat tops', 'strapping|purlin|purlins|top chord bracing|strap', '2x4s @ 24" across the flat tops. The piggybacks bear on it. Rows = flat ÷ 2, round up, + 1.', ['pig', 2]],
      ['pdiag', 'Diagonals under the flat tops', 'diagonal|diagonals|diagonal brace|diagonal bracing', 'Nailed underneath the flat top chords @ 10\'. On top, the piggybacks would rock.', ['pig', 3]]
    ] },
    { id: 'eave', title: 'Eaves & rakes', sub: 'An eave cut through (left) and a rake from above (right)', vb: '0 0 360 175', svg: eave, learn: ['L10', 4], parts: [
      ['eaveoh', 'Eave overhang', 'eave overhang|overhang|tail|tails|eave', 'The truss tails sticking past the wall along the eaves.'],
      ['fascia', 'Fascia', 'fascia|fascia board|barge board|barge', 'The board along the edge: on the tail ends at the eave, and on the lookout ends at the rake. Count it in lineal feet.'],
      ['lookout', 'Lookouts', 'lookout|lookouts|outlooker|outrigger|ladder', 'Short 2x4s that hold the rake overhang out past the gable end. Length = overhang − 1 1/2".'],
      ['rakeoh', 'Rake overhang', 'rake overhang|rake|gable overhang|overhang', 'How far the roof sticks past the gable end.']
    ] }
  ];
  /* text-only groups use questions that are already in the bank */
  const T = [
    { id: 'note', title: 'On the truss drawing', sub: 'What the notes and numbers mean', quiz: ['c-layout', 'c-force', 'c-dbs', 'c-2x6w', 'c-herring', 'c-who-seal', 'dA-title', 'dA-bc', 'dA-purlin', 'q3-1'], cards: [
      ['0-3-8', 'Dimension: ft-in-16ths', '0\' 3 8/16" = 3 1/2". Two numbers (4-9) = inches-sixteenths.'],
      ['REQRD BRG 4-9', 'Required bearing', 'The width of wall the truss needs to sit on: 4 9/16". A 2x4 wall gives 3 1/2" (0-3-8), a 2x6 5 1/2" (0-5-8).'],
      ['A2(7)', 'Truss mark and quantity', 'Seven trusses of type A2.'],
      ['2 PLY', 'Plies', 'How many trusses are fastened together: 2 = a 2-ply girder.'],
      ['C-N  −3441 / 693', 'Member forces', 'Max compression (the minus one) / max tension in that member, in lb.'],
      ['DBS · CBF', 'Diagonal brace spacing · cumulative bracing force', 'DBS: the max spacing between diagonals (20\'). CBF: the force the bracing has to carry.'],
      ['MAX PURLIN SPACING = 2.00 FT', 'Top chord bracing', 'Unsheathed top chords (like flat tops) get strapping @ 24".'],
      ['MAX UNBRACED BC LENGTH = 10.00 FT', 'Bottom chord bracing', 'Brace the bottom chords at 10\' max, unless a rigid ceiling is applied directly.'],
      ['/////', 'Herringbone hatch', 'Continuous bearing: the truss (a gable end) sits on a wall its full length.'],
      ['SEAL', 'Engineer\'s seal', 'Covers that one truss as an individual component, based on what others provided. Not the roof system.']
    ] },
    { id: 'roles', title: 'Who does what', sub: 'Roles and responsibilities on a truss roof', quiz: ['q3-2', 'c-who-seal', 'c-who-verify', 'c-who-lumber', 'c-who-clb', 'c-who-hanger', 's-nobody', 'b1-A3'], cards: [
      ['BUILDING DESIGNER', 'Building designer', 'Architect / engineer of record. Specifies the permanent bracing (incl. diagonals), verifies loads, supports and dimensions, and fixes undersized bearings. Why: the only one who sees the whole building, so whole-roof bracing and the bearing under the trusses are theirs.'],
      ['TRUSS DESIGNER', 'Truss designer (engineer)', 'Designs and seals each truss as a component. Shows which webs get CLBs, and the DBS, on each drawing. Why: the design checks one truss at a time, so it can say which webs need CLBs but not how the whole roof is braced.'],
      ['MANUFACTURER', 'Truss manufacturer (fabricator)', 'Builds and delivers the trusses, and supplies the hangers with them. Why: they built the trusses, so the sealed drawings, the layout and the hangers sized for those connections ship with them.'],
      ['CONTRACTOR', 'Contractor (framer)', 'Installs the trusses and the bracing, and buys the bracing lumber. Why: they\'re on site framing the roof, and bracing is ordinary 2x4 that goes in as they build.']
    ] }
  ];

  /* drawing with one part lit */
  const draw = (gid, hl, inter) => {
    const g = G.find(x => x.id === gid); if (!g) return '';
    let body = g.svg();
    if (hl) body = body.split(`class="pp" data-k="${hl}"`).join(`class="pp hl" data-k="${hl}"`);
    return `<svg class="ptsvg${hl ? ' dimmed' : ''}${inter ? ' inter' : ''}" viewBox="${g.vb}" role="img" aria-label="${g.title}${hl ? ': one part shown in red' : ''}">${body}</svg>`;
  };
  if (root.FIGS) root.FIGS.parts = (gid, k) => draw(gid, k, false);

  /* "name the red part" questions, one per part */
  const Q = [];
  G.forEach(g => g.parts.forEach((p, i) => {
    const others = g.parts.filter(o => o !== p).map(o => o[1]), r = (i * 2) % others.length;
    const ch = [p[1], ...others.slice(r).concat(others.slice(0, r)).slice(0, 3)];
    const id = `pt-${g.id}-${p[0]}`;
    Q.push({ id, topic: 'parts', type: 'mc', src: 'Parts: ' + g.title, q: 'What is the part in <b class="redtxt">red</b> called?', qfig: ['parts', g.id, p[0]], choices: ch, ans: 0,
      why: `<b>${p[1]}</b>: ${p[3]}`, learn: g.learn, d3: p[4] || null, part: [g.id, p[0]] });
    if (root.IDEAS) root.IDEAS.BY[id] = [[p[1], p[2], p[5] || '']];
  }));
  root.PARTS = { G, T, Q, draw };
})(typeof window !== 'undefined' ? window : globalThis);
