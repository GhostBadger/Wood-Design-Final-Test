/* Content: topics, lessons, fixed questions, quiz reviews, plan, cheat sheet.
   Sources: Mark Boyd's ENGR-3017 truss materials (lecture Parts 1 & 2, Building 1 F25 print package,
   mark-ups and solution, Building 2 F25 layouts and F26 answers, Truss Quiz F25 A/B, Quiz 2 F26, Quiz 3 F26,
   Test 2 F25 review topics). */
(function (root) {
  'use strict';
  const S = a => '<ol class="steps">' + a.map(s => `<li>${s}</li>`).join('') + '</ol>';

  const TOPICS = {
    read: 'Reading truss drawings', bear: 'Bearings & hangers', roles: 'Who is responsible', why: 'Why bracing matters',
    brace: 'CLB vs T / L / I bracing', girder: 'Girders: plies, nails, bolts', pig: 'Piggybacks & top chord strapping',
    bc: 'Bottom chord bracing', diag: 'Counting CLBs & diagonals', geo: 'Rafter, hip, valley & jack lengths',
    area: 'Roof area, sheathing, H-clips', fascia: 'Fascia & rakes', price: 'Board feet & pricing'
  };

  const REVIEW = [ // F25 Test 2 (Trusses) review topics → where they are covered
    ['Bearing sizes', 'bear'], ['Board footage pricing for lumber / square footage pricing for sheet goods', 'price'],
    ['Bolting requirements for girders (4 ply and more need bolts)', 'girder'], ["Bottom chord CLB's and diagonal bracing for stress reversal", 'bc'],
    ['Calculating fascia', 'fascia'], ['Calculating rafter / hip / valley lengths', 'geo'], ['Calculating roof areas', 'area'],
    ['Rows of strapping and diagonal bracing for piggybacks', 'pig'], ['Calculating sheathing', 'area'], ["Web CLB's and diagonal bracing", 'diag'],
    ['Girder setbacks', 'geo'], ['H clips', 'area'], ['Lack of diagonal bracing leads to collapses', 'why'], ['Nailing requirements for braces', 'brace'],
    ['Nailing requirements for girders', 'girder'], ['Roles and responsibilities with respect to truss roofs', 'roles'], ['Slope multipliers', 'area'],
    ['T bracing - either side of web', 'brace'], ["T-bracing not as strong as CLB's", 'brace']
  ];

  /* ------------------------------------------------------------------ questions */
  const GIVEN2 = `<div class="given"><b>Given (Quiz 2):</b> main part 36' × 95' (trusses span 36'); smaller part 24' × 8' (trusses span 24'); pitch 7/12; trusses 24" o.c.; no overhangs.</div>`;
  const Q = [
    /* ---- Quiz 2 F26 ---- */
    { id: 'q2-1', topic: 'geo', type: 'num', ans: 18.38, tol: 0.011, unit: 'ft', src: 'Quiz 2 #1', q: GIVEN2 + 'If both roofs are gables, how long is <b>one valley</b>? (feet)',
      why: S(['The valley run = half the <b>smaller</b> span = 24 ÷ 2 = 12\'', 'Valley unit length (7/12) = √(17² + 7²) = √338 = 18.385"', '12 × 18.385 = 220.6" ÷ 12 = <b>18.38 ft</b>']) },
    { id: 'q2-2', topic: 'girder', type: 'num', ans: 8, tol: 0, unit: 'bolts', src: 'Quiz 2 #2', q: GIVEN2 + 'The 24\' girder is <b>5 plies</b> in a <b>4/4 configuration</b>. How many bolts are required? (Then: what length of bolt?)',
      why: S(['4 or more plies → bolted, <b>one bolt in each chord panel</b>', '4/4 = 4 top chord panels + 4 bottom chord panels = <b>8 bolts</b>', 'Length: 5 plies × 1.5" = 7.5" + 1" (washers + nut) = <b>minimum 8.5"</b>']) },
    { id: 'q2-3', topic: 'geo', type: 'num', ans: 12, tol: 0.01, unit: 'ft', src: 'Quiz 2 #3', q: GIVEN2 + 'If both roofs are gables, what is the length of the <b>ridge board for the valley</b>? (feet)',
      why: S(['Same pitch → the valleys run at 45° on plan', 'The wing ridge meets the main roof half the wing span in from the wall: 24 ÷ 2 = <b>12\'</b>']) },
    { id: 'q2-4', topic: 'geo', type: 'num', ans: 138.92, tol: 0.011, unit: 'in', src: 'Quiz 2 #4', q: GIVEN2 + 'If both roofs are gables and the conventional valley framing is 24" o.c., what is the length of the <b>longest valley jack rafter</b>? (inches)',
      why: S(['Jacks start 24" in, so the longest run = 12\' − 2\' = 10\'', 'Common unit (7/12) = √(12² + 7²) = √193 = 13.892"', '10 × 13.892 = <b>138.92"</b>']) },
    { id: 'q2-5', topic: 'diag', type: 'num', ans: 54, tol: 0, unit: 'diagonals', src: 'Quiz 2 #5', q: GIVEN2 + 'If both roofs are gables and the main roof trusses require <b>9 CLBs</b> on the webs, how many diagonal braces are required?',
      why: S(['Diagonals on CLBs @ 20\' o.c.: 95 ÷ 20 = 4.75 → 5', '+ 1 (start with one, finish with one) = 6 per row', '6 × 9 rows = <b>54</b>']) },
    { id: 'q2-6', topic: 'pig', type: 'num', ans: 10, tol: 0, unit: 'diagonals', src: 'Quiz 2 #6', q: GIVEN2 + 'If both roofs are gables and the bottom chord of the piggyback for the main roof is <b>10\'</b>, how many diagonals are required for the piggyback strapping?',
      why: S(['Under piggybacks diagonals go at <b>10\' o.c.</b>', '95 ÷ 10 = 9.5 → round up = <b>10</b>', 'A 10\' piggyback needs one diagonal across its width, so 10 total.']) },
    { id: 'q2-7', topic: 'pig', type: 'mc', src: 'Quiz 2 #7', q: 'You are on site and see that a <b>studded gable is not fully supported by a wall</b>. Is this acceptable? Explain.',
      choices: ['No. The gable is not structural; it must be supported along the entire length of the bottom chord.', 'Yes, as long as each end bears on a wall.', 'Yes, if you add a CLB along the bottom chord.', 'No, because it needs bolts.'], ans: 0,
      why: S(['A studded gable end has vertical studs at 24" for sheathing, not a triangulated web pattern.', 'It is <b>not a structural truss</b>: it is designed for continuous bearing (the herringbone on the drawing).', 'So it must sit on the wall for the <b>entire length</b> of the bottom chord.']) },
    { id: 'q2-8', topic: 'geo', type: 'num', ans: 220.6, tol: 0.06, unit: 'in', src: 'Quiz 2 #8', q: GIVEN2 + 'If both roofs are <b>hips</b>, what is the length of <b>one valley</b>? (inches)',
      why: S(['Hip or gable, the valley is the same: run = 12\' (half the 24\' wing)', '12 × 18.385" = <b>220.6"</b>']) },
    { id: 'q2-9', topic: 'geo', type: 'num', ans: 27.58, tol: 0.011, unit: 'ft', src: 'Quiz 2 #9', q: GIVEN2 + 'If both roofs are hips, how long is <b>1 hip on the main roof</b>? (feet)',
      why: S(['Run = half the main span = 36 ÷ 2 = 18\'', 'Hip unit (7/12) = √(17² + 7²) = 18.385"', '18 × 18.385 = 330.9" ÷ 12 = <b>27.58 ft</b>']) },
    { id: 'q2-10', topic: 'geo', type: 'num', ans: 83.35, tol: 0.011, unit: 'in', src: 'Quiz 2 #10', q: GIVEN2 + 'If the <b>hip girder setback is 6-0-0</b>, calculate the length of the <b>top chord for a common jack</b>. (inches)',
      why: S(['A common jack runs from the end wall to the hip girder: run = setback = 6\'', 'Common unit (7/12) = 13.892"', '6 × 13.892 = <b>83.35"</b>']), fig: 'hip' },
    { id: 'q2-11', topic: 'area', type: 'num', ans: 131, tol: 0, unit: 'sheets', src: 'Quiz 2 #11', q: GIVEN2 + 'How many sheets of plywood sheathing are required for the <b>entire roof</b>, assuming no waste?',
      why: S(['Shadow area = 36 × 95 + 24 × 8 = 3420 + 192 = 3612 sq ft', 'Multiplier (7/12) = 13.892 ÷ 12 = 1.1577', '3612 × 1.1577 = 4181.6 sq ft ÷ 32 = 130.7 → <b>131 sheets</b>']) },
    { id: 'q2-12', topic: 'pig', type: 'mc', src: 'Quiz 2 #12', q: 'You are on site and see that the framers <b>completely sheathed the trusses under the valley framing</b>. Is this acceptable? Explain.',
      choices: ['No. It blocks air movement and access in the attic.', 'Yes. More sheathing makes the roof stiffer.', 'No. It overloads the trusses.', 'Yes, if H-clips are used.'], ans: 0,
      why: S(['The truss top chords under valley framing are <b>strapped</b> (2x4 @ 24"), not sheathed.', 'Solid sheathing there <b>blocks airflow and access</b> between the attic spaces.']) },
    { id: 'q2-13', topic: 'pig', type: 'mc', src: 'Quiz 2 #13', q: 'Why do truss companies make <b>piggyback trusses</b>?',
      choices: ['If the base truss would be more than 12\' high: for shipping.', 'To save lumber.', 'Because the span is over 40\'.', 'To carry a girder load.'], ans: 0,
      why: S(['Trusses ship lying flat, so height becomes load width.', 'Over about <b>12\' high</b> it won\'t ship normally, so it is built as a base truss with a flat top + a piggyback on top.']) },
    { id: 'q2-14', topic: 'why', type: 'mc', src: 'Quiz 2 #14', q: 'What is the <b>purpose of diagonal braces</b> on continuous lateral web braces?',
      choices: ['To prevent the webs from all buckling in the same direction.', 'To hold the trusses at 24" o.c. during erection.', 'To carry the roof load to the walls.', 'To stop the bottom chord from sagging.'], ans: 0,
      why: S(['A CLB alone just ties the webs together: they can all lean the same way at once.', 'The diagonal <b>locks the CLB row</b> to the roof so the webs can\'t all buckle together.']) },
    { id: 'q2-15', topic: 'brace', type: 'mc', src: 'Quiz 2 #15', q: 'What type of bracing should be used if there are <b>fewer than 3 trusses with identical web patterns</b> in a row in the middle of a roof?',
      choices: ['T or I bracing', 'CLBs with diagonals', 'L bracing', 'Bottom chord strapping'], ans: 0,
      why: S(['CLBs need <b>3 or more identical</b> trusses in a row.', '"Less than three, use a T" (or an I-brace).', 'L-braces are only for gable ends.']) },
    { id: 'q2-16', topic: 'brace', type: 'mc', src: 'Quiz 2 #16', q: 'Why would <b>L bracing</b> be specified instead of T bracing?',
      choices: ['To accommodate sheathing on the gable end.', 'Because L-braces are stronger.', 'Because there are 3+ identical trusses.', 'To save lumber.'], ans: 0,
      why: S(['An L-brace sits flush with the face of the web.', 'On a gable end that face gets sheathed, so a T would be in the way: <b>L lets the sheathing go on</b>.']), fig: 'braces' },
    { id: 'q2-17', topic: 'brace', type: 'mc', src: 'Quiz 2 #17', q: 'On which side of a web is a T, L or continuous lateral brace to be installed?',
      choices: ['Either side, but on the narrow face', 'Always the inside face', 'The wide face, so it can be nailed', 'The side the drawing shows the arrow'], ans: 0,
      why: S(['The brace stops the web buckling about its weak axis, so it goes on the <b>narrow face (edge)</b>.', 'Which side doesn\'t matter: <b>either side</b>.']) },

    /* ---- Quiz 3 F26 ---- */
    { id: 'q3-1', topic: 'bear', type: 'mc', src: 'Quiz 3 #1', q: 'You are on site. The truss drawing shows a <b>required bearing of 4-9</b>, but it is sitting on a <b>2x4 wall</b>. Is this a problem? Explain.',
      choices: ['Yes. Required bearing 0-4-9 (4 9/16") > 0-3-8 (3 1/2"), so it is not OK.', 'No. 4-9 is under 5 1/2".', 'No. Bearing only matters for girders.', 'Yes, because 4-9 means 4\' 9".'], ans: 0,
      why: S(['Two numbers = inches-sixteenths: 4-9 = 0-4-9 = 4 9/16"', 'A 2x4 wall is 3 1/2" = 0-3-8', '4 9/16" > 3 1/2" → <b>not OK</b> (bearing undersized)']), fig: 'bearing' },
    { id: 'q3-2', topic: 'roles', type: 'mc', src: 'Quiz 3 #2', q: 'Trusses for a large commercial project arrive in 12 truck loads with sealed truss drawings, a layout plan and boxes of hangers. <b>Who specifies the size and spacing of the diagonal bracing</b> for all the continuous lateral web bracing?',
      choices: ['Building Designer', 'Truss designer (truss engineer)', 'Truss manufacturer', 'Framing contractor'], ans: 0,
      why: S(['The truss engineer only says <b>where</b> each CLB goes (one truss at a time).', 'Permanent bracing of the whole roof, including the CLB <b>diagonals</b>, is the <b>building designer\'s</b> job (TPIC).']) },
    { id: 'q3-3', topic: 'why', type: 'mc', src: 'Quiz 3 #3', q: 'The truss drawing calls for a <b>single CLB at mid-span</b> of a compression web, but it was <b>not installed</b>. How much does that reduce the strength of that web?',
      choices: ['To 1/4 of what it was designed for', 'To 1/2 of design', 'To 3/4 of design', 'No change if the sheathing is on'], ans: 0,
      why: S(['Buckling strength depends on length²: halving the length = 4× stronger.', 'Leave the mid-brace out and the web is twice as long → <b>1/4 of design strength</b>.']), fig: 'buckle' },
    { id: 'q3-4', topic: 'read', type: 'num', ans: 141.44, tol: 0.011, unit: 'in', src: 'Quiz 3 #4', img: 'qA-height', full: 'q3-A', q: 'Refer to <b>drawing A</b>. What is the <b>overall height</b> of the truss in inches?',
      why: S(['Read the height on the left side: <b>11-9-7</b>', '= 11\' 9 7/16" → 11 × 12 + 9 + 7/16', '= 132 + 9 + 0.4375 = <b>141.44"</b>']) },
    { id: 'q3-5', topic: 'girder', type: 'mc', src: 'Quiz 3 #5', img: 'qA6-webs', full: 'q3-A6', q: 'Refer to <b>drawing A6</b>. How are the <b>webs</b> to be nailed together?',
      choices: ['1 row of 0.120" × 3" nails @ 6" o.c.', '2 rows of 0.120" × 3" nails @ 12" o.c.', '1 row of 0.122" × 3" spiral nails @ 4" o.c.', 'Bolted at each panel'], ans: 0,
      why: S(['Find the girder nailing table (bottom left).', 'WEBS: 10D (0.120"×3") NAILS → 2x4 · 1 row · 6" spacing', '= <b>1 row of 0.120" × 3" nails @ 6" o.c.</b>']) },
    { id: 'q3-6', topic: 'why', type: 'mc', src: 'Quiz 3 #6', q: 'What is the <b>main reason for roof truss collapses</b> in finished buildings?',
      choices: ['Lack of diagonal bracing', 'Overloaded girders', 'Undersized bearing', 'Wrong nails in the plates'], ans: 0,
      why: S(['Snow collapses from Ontario to Nova Scotia all had the same cause:', '<b>no diagonal bracing</b> on the CLBs (everyone assumed someone else designed it).']) },
    { id: 'q3-7', topic: 'diag', type: 'num', ans: 190, tol: 0, unit: 'pieces', src: 'Quiz 3 #7', q: 'A common truss requires <b>10 rows</b> of continuous lateral web bracing. The building is <b>159-10-8</b> long. How many <b>16 foot 2x4s</b> should you include in your quote for <b>all</b> required bracing?',
      why: S(['159-10-8 = 159\' 10 1/2" = 159.875\'', 'CLBs: 10 × 159.875 = 1598.75 lf ÷ 16 = 99.9 → <b>100</b>', 'Diagonals: 159.875 ÷ 20 = 7.99 → 8, + 1 = 9 per row × 10 = <b>90</b>', '100 + 90 = <b>190</b>']) },
    { id: 'q3-8', topic: 'price', type: 'num', ans: 1584.06, tol: 0.02, unit: '$', src: 'Quiz 3 #8', q: 'What is the cost of <b>284 pieces of 2x3 × 8 feet</b> long, at <b>$1234/M BdFt</b>, including HST?', fig: ['bfteacher', 2, 3, 8],
      why: S(['One foot of 2x3: 2" × 3" × 12" = <b>72 in³</b>', '72 in³ ÷ 144 in³ = <b>0.5 BdFt/Ft</b>', '0.5 BdFt/Ft × 8 Ft = <b>4 BdFt</b> per piece', '284 pcs × 4 BdFt = <b>1136 BdFt</b>', 'Price = $1234 / M BdFt → 1234 ÷ 1000 = <b>$1.234 / BdFt</b>', '1136 BdFt × $1.234 = <b>$1401.824</b>', '+ HST × 1.13 = <b>$1,584.06</b>']) },
    { id: 'q3-9', topic: 'bear', type: 'mc', src: 'Quiz 3 #9', img: 'qT1F-hanger', full: 'q3-T1F', q: 'Refer to <b>drawing T1F</b>. What is the <b>total factored load</b> and the <b>required bearing width</b> used to choose a hanger?',
      choices: ['2286 lb / 0-2-8', '2382 lb / 0-5-8', '1594 lb / 0-2-8', '2286 lb / 0-5-8'], ans: 0,
      why: S(['Bearings box, joint K says <b>HANGER BY OTHERS</b>', 'Factored vertical reaction at K = <b>2286 lb</b>', 'MIN. SEAT SIZE = <b>2-8</b> = 0-2-8 (2 1/2")']) },
    { id: 'q3-10', topic: 'girder', type: 'mc', src: 'Quiz 3 #10', img: 'qT3A-hanger', full: 'q3-T3A', q: 'Refer to <b>drawing T3A</b>. The truss hangers were installed with <b>1.5" long hanger nails</b>. Is this acceptable? Explain.',
      choices: ['No. The girder nailing assumes nailed hangers are fastened with minimum 3" nails.', 'Yes. Hanger nails are always 1 1/2".', 'Yes, if there are more of them.', 'No. Hangers must be bolted.'], ans: 0,
      why: S(['Girder notes: "GIRDER NAILING ASSUMES NAILED HANGERS ARE FASTENED WITH MIN. 3-0 INCH NAILS."', '1 1/2" nails only reach the first ply → <b>not acceptable, must be 3" long</b>.']) },

    /* ---- Truss Quiz F25 A / B ---- */
    { id: 'fa-1', topic: 'diag', type: 'num', ans: 20, tol: 0, unit: 'ft', src: 'Truss Quiz F25 A #1', q: 'What is the <b>standard spacing for diagonal braces</b> on continuous lateral web braces? (feet)', why: S(['DBS on the drawings = 20-0-0', 'Diagonals on CLBs: <b>20\' o.c.</b>']) },
    { id: 'fa-2', topic: 'geo', type: 'num', ans: 16.28, tol: 0.011, unit: 'in', src: 'Truss Quiz F25 A #2', q: 'What is the unit length for a <b>common rafter</b> if the pitch is <b>11/12</b>? (inches, 2 decimals)', why: S(['√(12² + 11²) = √(144 + 121) = √265', '= <b>16.28"</b>']) },
    { id: 'fa-3', topic: 'geo', type: 'num', ans: 17.46, tol: 0.011, unit: 'in', src: 'Truss Quiz F25 A #3', q: 'What is the unit length for a <b>valley rafter</b> if the pitch of the roof is <b>4/12</b>? (inches, 2 decimals)', why: S(['√(17² + 4²) = √(289 + 16) = √305', '= <b>17.46"</b>']) },
    { id: 'fa-4', topic: 'pig', type: 'num', ans: 9, tol: 0, unit: 'rows', src: 'Truss Quiz F25 A #4', q: 'The bottom chord of a piggyback truss measures <b>14-11-9</b>. How many rows of strapping are required?', why: S(['14-11-9 = 14.98\'', '÷ 2\' = 7.49 → 8 spaces', '+ 1 = <b>9 rows</b>']), fig: 'pigrows' },
    { id: 'fa-5', topic: 'area', type: 'num', ans: 35, tol: 0, unit: 'sheets', src: 'Truss Quiz F25 A #5', q: 'The horizontal area (shadow on the ground) of a <b>gable</b> roof is <b>1,000 sq ft</b> and the roof is <b>6/12</b>. How many full sheets of plywood sheathing are required with no waste?', why: S(['Multiplier = √(144 + 36) ÷ 12 = 1.118', '1000 × 1.118 = 1118 sq ft ÷ 32 = 34.9 → <b>35</b>']) },
    { id: 'fb-1', topic: 'pig', type: 'num', ans: 12, tol: 0, unit: 'rows', src: 'Truss Quiz F25 B #1', q: 'The bottom chord of a piggyback truss measures <b>21-3-1</b>. How many rows of strapping are required?', why: S(['21-3-1 = 21.26\'', '÷ 2 = 10.63 → 11 spaces', '+ 1 = <b>12 rows</b>']) },
    { id: 'fb-2', topic: 'geo', type: 'num', ans: 18.38, tol: 0.011, unit: 'in', src: 'Truss Quiz F25 B #2', q: 'What is the unit length for a <b>valley rafter</b> if the pitch of the roof is <b>7/12</b>? (inches, 2 decimals)', why: S(['√(17² + 7²) = √338', '= <b>18.38"</b>']) },
    { id: 'fb-3', topic: 'pig', type: 'num', ans: 10, tol: 0, unit: 'ft', src: 'Truss Quiz F25 B #3', q: 'What is the standard spacing for diagonal braces for the <b>strapping under piggybacks</b>? (feet)', why: S(['Under piggybacks: <b>10\' o.c.</b>', '(On CLBs it is 20\'.)']) },
    { id: 'fb-4', topic: 'area', type: 'num', ans: 57, tol: 0, unit: 'sheets', src: 'Truss Quiz F25 B #4', q: 'The horizontal area of a <b>hip</b> roof is <b>1,500 sq ft</b> and the roof is <b>8/12</b>. How many full sheets of plywood sheathing are required with no waste?', why: S(['Multiplier = √(144 + 64) ÷ 12 = 1.2019', '1500 × 1.2019 = 1802.8 ÷ 32 = 56.3 → <b>57</b>', 'Hip or gable doesn\'t matter: same pitch, same multiplier.']) },
    { id: 'fb-5', topic: 'geo', type: 'num', ans: 12.37, tol: 0.011, unit: 'in', src: 'Truss Quiz F25 B #5', q: 'What is the unit length for a <b>common rafter</b> if the pitch is <b>3/12</b>? (inches, 2 decimals)', why: S(['√(12² + 3²) = √153', '= <b>12.37"</b>']) },

    /* ---- drawings: Quiz 3 drawing A ---- */
    { id: 'dA-span', topic: 'read', type: 'num', ans: 39.17, tol: 0.011, unit: 'ft', img: 'qA-span', full: 'q3-A', q: 'Drawing A: what is the <b>span</b> (out to out of the bearings), in feet?', why: S(['Bottom dimension line: <b>39-2-0</b> (the 1-7-8 at each end are the overhangs)', '39\' 2" = 39 + 2/12 = <b>39.17 ft</b>']) },
    { id: 'dA-title', topic: 'read', type: 'mc', img: 'qA-title', full: 'q3-A', q: 'Drawing A title block: how many A trusses, and how many plies?', choices: ['9 trusses, 1 ply each', '1 truss, 9 plies', '9 trusses, 2 plies', '33699 trusses'], ans: 0, why: S(['QUANTITY = 9 → build nine', 'PLY = 1 → each one is a single truss', '33699 is the job number.']) },
    { id: 'dA-bear', topic: 'bear', type: 'mc', img: 'qA-bearing', full: 'q3-A', q: 'Drawing A: the INPUT BRG is 5-8. What is the <b>required bearing</b>, and is the wall OK?', choices: ['2-5 (2 5/16"): OK, the 2x6 wall gives 5 1/2"', '5-8: exactly enough', '2-5 means 2\' 5": not OK', '2138: OK'], ans: 0, why: S(['INPUT BRG 5-8 = the wall it was designed on: a 2x6 (5 1/2")', 'REQRD BRG 2-5 = 2 5/16" needed', '2 5/16" < 5 1/2" → <b>OK</b>']) },
    { id: 'dA-react', topic: 'bear', type: 'num', ans: 2138, tol: 0, unit: 'lb', img: 'qA-react', full: 'q3-A', q: 'Drawing A: what is the <b>factored vertical reaction</b> at joint B? (lb)', why: S(['Bearings box → FACTORED GROSS REACTION → VERT at B = <b>2138 lb</b>']) },
    { id: 'dA-clb', topic: 'brace', type: 'mc', img: 'qA-clb', full: 'q3-A', q: 'Drawing A (9 identical trusses): which webs need a lateral brace, and what is the max diagonal brace spacing?', choices: ['D-N and G-M at half their length; DBS = 20\'', 'D-N and G-M; DBS = 92\'', 'Every web; DBS = 10\'', 'E-F only; 2\' o.c.'], ans: 0, why: S(['"1 - 1x4 LATERAL BRACE(S) AT 1/2 LENGTH OF D-N, G-M"', 'DBS = 20-0-0 → diagonals 20\' max apart', 'CBF 92 lbs is the force in each brace, not a spacing.', '9 in a row → 2 CLB rows.']) },
    { id: 'dA-nails', topic: 'brace', type: 'num', ans: 2, tol: 0, unit: 'nails', img: 'qA-nails', full: 'q3-A', q: 'Drawing A: how many 0.122" × 3" spiral nails fasten a <b>2x4</b> lateral brace to each web?', why: S(['"1 NAIL FOR 2x3 BRACE(S), <b>2 FOR 1x4, 2x4, 2x5</b>, 3 FOR 2x6, 4 FOR 2x8, 5 FOR 2x10, AND 6 FOR 2x12"', '2x4 → <b>2 nails</b> at each web']) },
    { id: 'dA-purlin', topic: 'pig', type: 'mc', img: 'qA-purlin', full: 'q3-A', q: 'Drawing A: section E-F is the flat top that a piggyback sits on. What does "MAX. PURLIN SPACING = 2.00 FT" tell the framer?', choices: ['Strap the flat top with 2x4s at 24" o.c.', 'Sheathe it with 2\' wide strips', 'Put CLBs every 2\' on the webs', 'Space the trusses 2\' apart'], ans: 0, why: S(['Purlins = strapping across the top chords', 'Flat tops under piggybacks get <b>2x4 strapping @ 24" o.c.</b>', 'That strapping is the top chord bracing for the base trusses.']) },
    { id: 'dA-bc', topic: 'bc', type: 'mc', img: 'qA-bc', full: 'q3-A', q: 'Drawing A: what does the bottom chord note require?', choices: ['Brace the bottom chord at 10\' max, unless a rigid ceiling is applied directly', 'Brace the bottom chord every 2\'', 'No bottom chord bracing ever', 'A CLB at the middle of the bottom chord'], ans: 0, why: S(['"MAX. UNBRACED BOTTOM CHORD LENGTH = 10.00 FT OR RIGID CEILING DIRECTLY APPLIED"', 'Drywall fastened right to the bottom chord counts as bracing; otherwise strap at 10\' max.']) },

    /* ---- drawings: A6 (2-ply hip girder) ---- */
    { id: 'dA6-tc', topic: 'girder', type: 'mc', img: 'qA6-tc', full: 'q3-A6', q: 'Drawing A6: how are the top chords <b>C-E</b> fastened together?', choices: ['2 rows of 10d (0.120" × 3") nails @ 12" o.c.', '1 row @ 12" o.c.', '2 rows @ 6" o.c.', 'Bolts in each panel'], ans: 0, why: S(['Nailing table → TOP CHORDS: 10D (0.120"×3") NAILS', 'Row C-E: #ROWS = 2, SURFACE SPACING = 12', '= <b>2 rows @ 12" o.c.</b>']) },
    { id: 'dA6-plies', topic: 'girder', type: 'mc', img: 'qA6-plies', full: 'q3-A6', q: 'Drawing A6: how many trusses make up A6, and does it need bolts?', choices: ['2 plies, nailed only (bolts start at 4 plies)', '2 plies, bolted', '4 plies, bolted', '1 ply'], ans: 0, why: S(['"DESIGN CONSISTS OF <b>2</b> TRUSSES BUILT SEPARATELY THEN FASTENED TOGETHER"', 'Bolts are only needed at <b>4 or more</b> plies → A6 is nailed only.', '"NAILS TO BE DRIVEN FROM ONE SIDE ONLY."']) },
    { id: 'dA6-setback', topic: 'geo', type: 'num', ans: 83.35, tol: 0.011, unit: 'in', img: 'qA6-setback', full: 'q3-A6', q: 'Drawing A6 is a hip girder (7/12, no overhang). Using its <b>end setback</b>, how long is the top chord of a common jack? (inches)', why: S(['END SETBACK = 6-0-0 → common jack run = 6\'', 'Common unit 7/12 = 13.892"', '6 × 13.892 = <b>83.35"</b> (Quiz 2 #10)']), fig: 'hip' },
    { id: 'dA6-bear', topic: 'bear', type: 'mc', img: 'qA6-bearing', full: 'q3-A6', q: 'Drawing A6, joint L: what is the reaction and required bearing? Is a 2x6 wall OK?', choices: ['4722 lb, needs 2-9 (2 9/16"): OK on 5-8', '4722 lb, needs 5-8: just OK', '2-9 means 2\' 9": not OK', '1925 lb, needs 1-8'], ans: 0, why: S(['Row L: factored VERT = 4722 lb, INPUT 5-8, REQRD 2-9', '2 9/16" < 5 1/2" → <b>OK</b>']) },

    /* ---- drawings: T1F, T3A ---- */
    { id: 'dT1F-clb', topic: 'brace', type: 'mc', img: 'qT1F-clb', full: 'q3-T1F', q: 'Drawing T1F (7 of them): which webs need a lateral brace?', choices: ['E-O, G-O, G-N, C-R, I-K, each at half its length', 'Only the end verticals', 'Every web at 1/3 points', 'None: sheathing braces them'], ans: 0, why: S(['"1 LATERAL BRACE(S) REQUIRED AT 1/2 LENGTH OF E-O, G-O, G-N, C-R, I-K."', '7 identical in a row → each becomes a CLB row (5 rows) with diagonals.']) },
    { id: 'dT3A-bolts', topic: 'girder', type: 'mc', img: 'qT3A-bolts', full: 'q3-T3A', q: 'Drawing T3A (4 plies): besides the nailing table, how are the plies fastened?', choices: ['1/2" (0.50") A307 bolts in a pre-drilled 0.56" hole in each chord panel, washers both sides', 'One bolt per web', 'Construction adhesive', 'Nothing else; nails only'], ans: 0, why: S(['4 or more plies → bolts too', '"PRE-DRILL ONE 0.56" DIAM. HOLE IN EACH CHORD PANEL AND INSTALL 0.50" DIAM. ASTM A307 BOLTS WITH WASHERS, BOTH SIDES."']) },
    { id: 'dT3A-bc', topic: 'girder', type: 'mc', img: 'qT3A-bc', full: 'q3-T3A', q: 'Drawing T3A: how is bottom chord <b>L-I</b> nailed?', choices: ['3 rows of 0.122" × 3" spiral nails @ 4" o.c.', '2 rows @ 4" o.c.', '3 rows @ 12" o.c.', '1 row @ 6" o.c.'], ans: 0, why: S(['BOTTOM CHORDS: (0.122"×3") SPIRAL NAILS', 'L-I: #ROWS 3, SPACING 4 → <b>3 rows @ 4" o.c.</b> (B-L is 2 rows @ 4")']) },
    { id: 'dT3A-stagger', topic: 'girder', type: 'mc', img: 'qT3A-stagger', full: 'q3-T3A', q: 'Drawing T3A says "STAGGER NAILS BY HALF THE SURFACE SPACING IN ADJACENT PLIES." What does that mean?', choices: ['Offset each ply\'s nails by half the spacing so they don\'t line up', 'Use half as many nails on each ply', 'Only nail every second ply', 'Nail from both sides'], ans: 0, why: S(['Every ply gets the full schedule, but the next ply\'s nails shift half a space (e.g. 2" on a 4" pattern).', 'Nails don\'t hit each other or split the lumber in one line.']) },
    { id: 'dT3A-bear', topic: 'bear', type: 'mc', img: 'qT3A-bearing', full: 'q3-T3A', q: 'Drawing T3A, joint I: required bearing on a 5-8 (2x6) input?', choices: ['4-11 (4 11/16"): OK', '4-11 means 4\' 11": not OK', '5-8: just OK', '16212 in: not OK'], ans: 0, why: S(['REQRD BRG at I = 4-11 = 4 11/16"', '< 5 1/2" → <b>OK</b> (but tight)']) },

    /* ---- drawings: Building 1 print package ---- */
    { id: 'b1-A1', topic: 'brace', type: 'mc', img: 'b1A1-tbrace', full: 'b1-A1', q: 'Building 1, <b>A1 is a gable end</b>. Its drawing calls for "2x4 T-BRACE AT J-Z, I-AA, K-Y". What do you install, and why?', choices: ['L-braces, so the gable sheathing can go on', 'T-braces as drawn', 'A CLB across all gable studs', 'Nothing: gable ends don\'t need bracing'], ans: 0, why: S(['The software prints "T-BRACE" on gable ends.', 'A T sticks out past the face → it would hit the sheathing.', 'So the framer installs an <b>L-brace</b> (flush with the face). Mark\'s mark-up: A1 L-braces 2x4: 1@10\', 2@8\'.']) },
    { id: 'b1-cover', topic: 'brace', type: 'mc', img: 'b1A1-cover', full: 'b1-A1', q: 'How must T and I braces be fastened, and how much of the web must they cover?', choices: ['Narrow edge, one row per ply of 3" common nails @ 6" o.c. (3" from ends); cover 90% of the web', 'Wide face, 2 nails per web; cover 50%', 'Narrow edge, 1 nail; cover the middle third', 'Bolted; full length'], ans: 0, why: S(['"FASTEN T AND I-BRACES TO NARROW EDGE OF WEB WITH ONE ROW PER PLY OF 3" COMMON WIRE NAILS @ 6" O.C. WITH 3" MINIMUM END DISTANCE."', '"BRACE MUST COVER 90% OF WEB LENGTH."']) },
    { id: 'b1-A2up', topic: 'bear', type: 'mc', img: 'b1A2-uplift', full: 'b1-A2', q: 'Building 1, A2: what does "PROVIDE ANCHORAGE AT BEARING JOINT B FOR 534 LBS FACTORED UPLIFT" mean?', choices: ['Wind can lift the truss: tie it down to the wall for 534 lb (e.g. a hurricane tie)', 'The truss weighs 534 lb', 'The wall must hold 534 lb down', 'Use 534 nails'], ans: 0, why: S(['Negative (uplift) reactions come from wind.', 'Each heel needs a connector rated for <b>534 lb factored uplift</b>.']) },
    { id: 'b1-A2clb', topic: 'diag', type: 'num', ans: 2, tol: 0, unit: 'rows', img: 'b1A2-clb', full: 'b1-A2', q: 'Building 1: there are <b>7 A2s</b> in a row. How many <b>CLB rows</b> do they need?', why: S(['"LATERAL BRACE(S) AT 1/2 LENGTH OF E-J, E-L" → 2 webs', '1 brace on each web, and 7 identical in a row → <b>2 CLB rows</b> (Mark: "CLBs 2x4: 2 rows")']) },
    { id: 'b1-A3', topic: 'bear', type: 'mc', img: 'b1A3-under', full: 'b1-A3', q: 'Building 1, A3 (4-ply girder) says <b>***BEARING UNDERSIZED: A, I***</b>. Why, and who must fix it?', choices: ['REQRD BRG 8-11 / 8-12 is more than the 5-8 wall: the building designer must fix it', 'The truss engineer must redesign the truss for free', 'The framer adds a 2x4 beside the wall', 'It\'s fine: girders always say that'], ans: 0, why: S(['REQRD 8-12 = 8 3/4" > INPUT 5-8 = 5 1/2"', 'Not enough wall under the girder → crushing', 'Supports are the <b>building designer\'s</b> responsibility (e.g. a post or wider bearing).']) },
    { id: 'b1-A3t', topic: 'brace', type: 'mc', img: 'b1A3-tbrace', full: 'b1-A3', q: 'Building 1, A3 is a 4-ply girder (6" wide). What brace goes on its webs?', choices: ['2x8 T-braces', '2x4 CLBs', '2x4 L-braces', 'No bracing'], ans: 0, why: S(['Only 1 A3 → less than 3 → T-brace', 'The brace face must be wider than the 6" girder → <b>2x8</b> (7 1/4")', 'Mark: T-braces 2x8: 2@10\', 2@8\'.']) },
    { id: 'b1-B3', topic: 'diag', type: 'num', ans: 8, tol: 0, unit: 'rows', img: 'b1B3-clb', full: 'b1-B3', q: 'Building 1, <b>B3</b> (19 in a row): how many CLB rows?', why: S(['"LATERAL BRACE(S) AT 1/2 LENGTH OF C-R, E-R, F-R, F-Q, H-Q, H-P, I-P, K-P" → 8 webs', '<b>8 CLB rows</b> (8 × 70\' = 560\'), with 5 diagonals each = 40']) },

    /* ---- lecture concepts ---- */
    { id: 'c-who-seal', topic: 'roles', type: 'mc', q: 'What does the truss engineer\'s seal on a truss drawing cover?', choices: ['That one truss as an individual component, based on information provided by others', 'The whole roof system and its bracing', 'The loads and the bearing walls', 'The installation by the framer'], ans: 0, why: S(['The seal is "as an individual component based upon information provided by others".', 'Loads, spans, supports and whole-roof bracing are not checked by it.']) },
    { id: 'c-who-verify', topic: 'roles', type: 'mc', q: '"DIMENSIONS, SUPPORTS AND LOADINGS SPECIFIED BY FABRICATOR TO BE VERIFIED BY ______."', choices: ['Building designer', 'Truss engineer', 'Framing contractor', 'Plate manufacturer'], ans: 0, why: S(['It is printed on every drawing: the <b>building designer</b> verifies dimensions, supports and loads.']) },
    { id: 'c-who-lumber', topic: 'roles', type: 'mc', q: 'Who buys and installs the CLBs, strapping and diagonal bracing lumber?', choices: ['The contractor (framer)', 'The truss manufacturer', 'The building designer', 'The truss engineer'], ans: 0, why: S(['None of the bracing lumber comes from the truss company.', 'The <b>contractor</b> buys it (it\'s in your takeoff!) and installs it.']) },
    { id: 'c-who-clb', topic: 'roles', type: 'mc', q: 'Who decides <b>which webs</b> need a lateral brace (where the CLBs go)?', choices: ['The truss designer / engineer, on each truss drawing', 'The building designer', 'The framer on site', 'The building inspector'], ans: 0, why: S(['The truss design software flags compression webs that need bracing and prints it in the BRACING box.', 'The <b>building designer</b> then designs the diagonals that hold those CLB rows.']) },
    { id: 'c-who-hanger', topic: 'roles', type: 'mc', q: 'In the Building 1 takeoff, who supplies the 14 truss hangers?', choices: ['The truss manufacturer, with the trusses (don\'t price them)', 'The framer buys them', 'The building designer', 'Nobody: they\'re optional'], ans: 0, why: S(['Building 1 solution: "14 truss hangers: supplied with trusses by truss manufacturer".', 'So they are <b>not</b> in your lumber estimate.']) },
    { id: 'c-tvsclb', topic: 'brace', type: 'mc', q: 'A framer wants to use T-braces instead of the CLBs shown on the drawings. Can they?', choices: ['No. T-bracing is not as strong as a CLB; the truss must be redesigned and resealed first', 'Yes, T-braces are stronger', 'Yes, if they use 2x6', 'Only on gable ends'], ans: 0, why: S(['The CLB (with diagonals) is the strongest option.', 'T, L and scab braces are weaker → switching means a <b>rerun and a new seal</b>.']) },
    { id: 'c-cover', topic: 'brace', type: 'mc', q: 'How much of the web length must a T or L brace cover?', choices: ['90%', '50%', '75%', '100%'], ans: 0, why: S(['"BRACE MUST COVER 90% OF WEB LENGTH."']) },
    { id: 'c-clbnail8', topic: 'brace', type: 'num', ans: 4, tol: 0, unit: 'nails', q: 'How many 0.122" × 3" spiral nails fasten a <b>2x8</b> lateral brace at each web?', why: S(['1 for 2x3 · 2 for 1x4/2x4/2x5 · 3 for 2x6 · <b>4 for 2x8</b> · 5 for 2x10 · 6 for 2x12']) },
    { id: 'c-clbnail6', topic: 'brace', type: 'num', ans: 3, tol: 0, unit: 'nails', q: 'How many 0.122" × 3" spiral nails fasten a <b>2x6</b> lateral brace at each web?', why: S(['1 for 2x3 · 2 for 2x4 · <b>3 for 2x6</b> · 4 for 2x8 · 5 for 2x10 · 6 for 2x12']) },
    { id: 'c-hip', topic: 'brace', type: 'mc', q: 'A hip roof: every hip truss steps down, so no two are alike. A web needs a lateral brace. What do you use?', choices: ['A T-brace on each web', 'A CLB across all of them', 'An L-brace', 'Bottom chord strapping'], ans: 0, why: S(['The webs don\'t line up truss to truss, so a CLB can\'t run along them.', 'Less than 3 identical → <b>T-brace</b>.']) },
    { id: 'c-19', topic: 'brace', type: 'mc', q: '19 identical B3 trusses sit in a row. Web C-R needs a lateral brace. What goes on?', choices: ['A CLB across all 19, with 2x4 diagonals at 20\' o.c.', '19 separate T-braces', 'L-braces', 'Nothing'], ans: 0, why: S(['3 or more identical in a row → <b>CLB</b> + diagonals.']) },
    { id: 'c-4x', topic: 'why', type: 'mc', q: 'Adding <b>one CLB at mid-length</b> of a compression web makes it how much stronger in buckling?', choices: ['4 times', '2 times', '9 times', 'No change'], ans: 0, why: S(['Buckling ∝ 1 / length². Half the length → (2)² = <b>4×</b>.', 'Two braces at third points → 3² = 9×.']), fig: 'buckle' },
    { id: 'c-9x', topic: 'why', type: 'mc', q: 'Two CLBs at the third points of a web make it how much stronger than unbraced?', choices: ['9 times', '4 times', '6 times', '3 times'], ans: 0, why: S(['A third of the length → 3² = <b>9×</b>.']) },
    { id: 'c-plies', topic: 'girder', type: 'mc', q: 'At how many plies does a girder need <b>bolts</b> as well as nails?', choices: ['4 or more', '2 or more', '3 or more', '5 or more'], ans: 0, why: S(['1 to 3 plies: nailed.', '<b>4 or more</b>: nailed ply by ply, then bolted (one bolt per chord panel).']) },
    { id: 'c-side5', topic: 'girder', type: 'mc', q: 'What is the maximum number of plies for a <b>side-loaded</b> girder (trusses hanging off one face)?', choices: ['5', '3', '10', '4'], ans: 0, why: S(['Side-loaded: max <b>5</b> plies.', 'Top-loaded: max 10.']) },
    { id: 'c-top10', topic: 'girder', type: 'mc', q: 'What is the maximum number of plies for a <b>top-loaded</b> girder?', choices: ['10', '5', '4', '8'], ans: 0, why: S(['Top-loaded: max <b>10</b>.', 'Side-loaded: max 5.']) },
    { id: 'c-washers', topic: 'girder', type: 'mc', q: 'For each girder bolt, what hardware do you order?', choices: ['1 nut and 2 washers', '1 nut and 1 washer', '2 nuts, no washers', 'Just the bolt'], ans: 0, why: S(['"Bolts with washers, both sides" → <b>2 washers + 1 nut</b> per bolt.', 'Building 1: 12 bolts, 12 nuts, 24 washers.']) },
    { id: 'c-knife', topic: 'girder', type: 'mc', q: 'A crew may have nailed only the outside plies of a girder. How do you check on site?', choices: ['Slide a long knife blade between the plies: you should hit lots of nails', 'Count the bolts', 'Look at the top chord', 'Tap it with a hammer'], ans: 0, why: S(['Every ply must get the full nailing schedule.', 'A knife blade between plies should keep hitting nails.']) },
    { id: 'c-pigwhy', topic: 'pig', type: 'mc', q: 'The piggyback strapping on the base truss flat tops: what else does it count as?', choices: ['The top chord bracing for the base trusses (don\'t count it twice)', 'Bottom chord bracing', 'CLBs for the webs', 'Nothing else'], ans: 0, why: S(['Mark\'s P1 note: "This is already included as top chord bracing for the base trusses."']) },
    { id: 'c-pigunder', topic: 'pig', type: 'mc', q: 'Where are the diagonals for piggyback strapping nailed?', choices: ['To the underside of the flat top chords, so the piggybacks sit flat', 'On top of the strapping', 'To the piggyback webs', 'To the bottom chords'], ans: 0, why: S(['The piggybacks bear on the strapping, so diagonals go <b>underneath</b> the flat tops.']) },
    { id: 'c-pigstud', topic: 'pig', type: 'mc', q: 'Why are piggyback studs about 4\' o.c. instead of 24"?', choices: ['A piggyback isn\'t a gable end: there\'s no sheathing to carry', 'To save plates', 'Because they are girders', 'They have to be 24"'], ans: 0, why: S(['Gable end studs are 24" for sheathing.', 'Piggybacks just carry the cap → studs ~<b>4\' o.c.</b>, bearing on the strapping.']) },
    { id: 'c-three', topic: 'bc', type: 'mc', q: 'Which three truss members can buckle and need bracing?', choices: ['Compression webs, unsheathed top chords, cantilevered bottom chords', 'Plates, webs, heels', 'Only webs', 'Bottom chords over walls'], ans: 0, why: S(['Webs → CLBs / T / L', 'Top chords not sheathed (flat tops, under valleys) → strapping', 'Cantilevered bottom chords (stress reversal) → CLBs + diagonals']) },
    { id: 'c-reversal', topic: 'bc', type: 'mc', q: 'What is "stress reversal" on a bottom chord?', choices: ['Where the bottom chord, normally in tension, goes into compression (cantilever / wind uplift) and must be braced', 'When the truss is installed upside down', 'When the top chord is in tension', 'When a girder is overloaded'], ans: 0, why: S(['Bottom chords are normally in <b>tension</b>.', 'Over a cantilever (or under uplift) they go into <b>compression</b> → they can buckle → add bottom chord CLBs + diagonals.']), fig: 'cant' },
    { id: 'c-ceil', topic: 'bc', type: 'mc', q: '"MAX. UNBRACED BOTTOM CHORD LENGTH = 6.25 FT OR RIGID CEILING DIRECTLY APPLIED." The building has drywall screwed right to the bottom chords. What bracing does the bottom chord need?', choices: ['None: the rigid ceiling braces it', 'Strapping @ 6.25\'', 'A CLB at mid-span', 'Diagonals only'], ans: 0, why: S(['A rigid ceiling directly applied <b>is</b> the bracing.', 'No ceiling (warehouse, cantilever) → strap at 6.25\' max.']) },
    { id: 'c-dim2', topic: 'read', type: 'num', ans: 17.24, tol: 0.011, unit: 'ft', q: 'Building 1: base truss 11-1-9 + piggyback 6-1-5 = 17-2-14 high. What is 17-2-14 in decimal feet?', why: S(['17\' + 2" + 14/16"', '= 17 + (2.875 ÷ 12) = <b>17.24\'</b>']) },
    { id: 'c-layout', topic: 'read', type: 'mc', q: 'On the truss layout you see <b>A2(7)</b>. What does it mean?', choices: ['7 trusses of type A2', 'A2 is 7 plies', 'A2 is 7\' high', 'Drawing page 7'], ans: 0, why: S(['The number in brackets = quantity. No bracket = 1.']) },
    { id: 'c-herring', topic: 'read', type: 'mc', q: 'A truss drawing shows a herringbone pattern under the whole bottom chord. What does it mean?', choices: ['Continuous bearing: it sits on a wall its full length (gable end)', 'It\'s a girder', 'The bottom chord is in compression', 'It needs bolts'], ans: 0, why: S(['Herringbone = <b>continuous bearing</b>.', 'Studded gable ends must sit on the wall the whole length.']) },
    { id: 'c-force', topic: 'read', type: 'mc', q: 'In the LOADING table a member shows "C-N  -3441 / 693". What are the two numbers?', choices: ['Max compression (−) / max tension, in lb', 'Length / width', 'Snow / wind load', 'Plate size'], ans: 0, why: S(['Left = max factored compression (negative), right = max tension (lb).', 'Top chords are mostly compression; bottom chords mostly tension.']) },
    { id: 'c-dbs', topic: 'read', type: 'mc', q: 'On the bracing note, what do <b>DBS</b> and <b>CBF</b> stand for?', choices: ['Diagonal Brace Spacing (max) and Cumulative Bracing Force (per brace)', 'Double Bolt Spacing and Chord Brace Force', 'Design Bearing Size and Ceiling Brace Factor', 'Dead load, Bracing, Snow'], ans: 0, why: S(['DBS = max spacing of the diagonals (20-0-0)', 'CBF = force each brace must resist (e.g. 92 lb)', 'The note never gives the diagonal size → use 2x4, order 16-footers.']) },
    { id: 'c-2x6w', topic: 'bear', type: 'mc', q: 'How does a truss drawing write the width of a <b>2x6 wall</b>?', choices: ['0-5-8', '0-6-0', '0-3-8', '5-8-0'], ans: 0, why: S(['2x6 = 5 1/2" = 5 in + 8/16 → <b>0-5-8</b>', '2x4 = 3 1/2" = 0-3-8']) },
    { id: 'c-hangerpick', topic: 'bear', type: 'mc', q: 'To pick a truss hanger from a drawing, which two values do you need?', choices: ['The factored reaction and the required bearing (min. seat size)', 'The span and the pitch', 'The plate size and the lumber grade', 'The CSI and deflection'], ans: 0, why: S(['T1F: <b>2286 lb</b> factored, <b>MIN. SEAT SIZE 2-8</b>.']) },
    { id: 'c-valley-sheath', topic: 'area', type: 'mc', q: 'Building 1: the truss tops under the valley aren\'t sheathed, but the valley framing triangles are. How does Mark handle that in the sheathing area?', choices: ['They cancel out: ignore both and use the full roof area', 'Subtract the valley area', 'Add the valley area twice', 'Add 10% waste'], ans: 0, why: S(['Sheathing left off the trusses under the valley = sheathing put on the valley triangles.', 'So use the plain roof area.']) },
    { id: 'c-hclip', topic: 'area', type: 'mc', q: 'How many H-clips per sheet of 1/2" plywood on trusses at 24" o.c.?', choices: ['4', '2', '6', '8'], ans: 0, why: S(['<b>4 per sheet</b>, sold 250 per bag.', 'Building 1: 175 × 4 = 700 → 3 bags. Building 2: 140 × 4 = 560 → 3 bags.']) },
    { id: 'c-ridge2', topic: 'geo', type: 'mc', q: 'In conventional valley framing, how deep is the ridge board compared with the rafters?', choices: ['2" deeper (2x10 ridge for 2x8 rafters)', 'Same size', '2" shallower', 'Always 2x12'], ans: 0, why: S(['Ridge board is one size up: 2x8 rafters → <b>2x10</b> ridge (full bearing for the plumb cut).', 'Valley boards: 2x12 laid flat (Building 1).']) },
    { id: 'c-lookout', topic: 'fascia', type: 'mc', q: 'Building 1 has a 16" overhang. How long is each lookout?', choices: ['14 1/2" (overhang − 1 1/2")', '16"', '24"', '17 1/2"'], ans: 0, why: S(['Lookout = overhang − 1 1/2" (the fascia thickness) = <b>14 1/2"</b>, at 24" o.c.', 'Building 1: 168\' ÷ 2 = 84 → assume 90 × 14.5" = 110\' → 10 pcs 2x6x12.']) },
    { id: 'c-who-layout', topic: 'roles', type: 'mc', q: 'Who <b>lays out the trusses</b> and <b>picks the loads</b> they are designed for?', choices: ['The truss fabricator', 'The building designer', 'The contractor (framer)', 'The building inspector'], ans: 0, why: S(['The <b>truss fabricator</b> lays out the trusses and picks the loads (often a co-op student).', 'The truss engineer then seals each truss using those loads, which is why the seal covers one truss only.']) },
    { id: 'c-who-ship', topic: 'roles', type: 'mc', q: 'Besides the trusses, what does the <b>truss manufacturer</b> send to site?', choices: ['Sealed truss drawings, the layout plan and the hangers', 'The CLB, strapping and diagonal bracing lumber', 'A sealed bracing design for the whole roof', 'Nothing else: drawings come from the building designer'], ans: 0, why: S(['Manufacturer: trusses + <b>sealed truss drawings</b> + <b>layout</b> + <b>hangers</b>.', 'Bracing lumber: the <b>contractor</b> buys it. The permanent bracing design (diagonals): the <b>building designer</b>.']) },
    { id: 'c-who-assume', topic: 'roles', type: 'mc', q: 'In the snow-load collapses from Ontario to Nova Scotia, why was the <b>diagonal bracing</b> missing?', choices: ['Building engineers assumed the truss engineer had designed it', 'The truss plates rusted through', 'The roofing was too heavy for the trusses', 'The CLBs were nailed with the wrong nails'], ans: 0, why: S(['Same cause every time: <b>no diagonal bracing</b>.', 'Building engineers assumed the truss engineer did it. TPIC puts it on the <b>building designer</b>.']) },
    { id: 'c-shape', topic: 'why', type: 'mc', q: 'An unbraced compression web buckles sideways into a <b>C</b>. A CLB at <b>mid-length</b> forces it into what shape?', choices: ['An S (two half-waves): 4× stronger', 'A smaller C: 2× stronger', 'A straight line: it can no longer buckle', 'A W (three half-waves): 9× stronger'], ans: 0, why: S(['One brace at mid-length → the web has to bend into an <b>S</b> → <b>4×</b> the buckling strength.', 'Two braces at the ⅓ points → three half-waves → <b>9×</b>.']), fig: 'buckle' },
    { id: 'c-buckle', topic: 'why', type: 'mc', q: 'What makes a truss web <b>buckle</b>?', choices: ['It is long, thin and squeezed (in compression)', 'It is short and in tension', 'It is pulled too hard (tension)', 'The plates are too small'], ans: 0, why: S(['Long + thin + <b>squeezed</b> = buckles: it bows sideways into a C.', 'Members in tension get pulled straight; they do not buckle.']), fig: 'buckle' },
    { id: 'c-lean', topic: 'why', type: 'mc', q: 'Every CLB was installed but <b>no diagonals</b>. Why can the webs still buckle?', choices: ['The CLB ties the webs together, so they can all lean the same way at once', 'The CLBs add too much weight to the webs', 'CLBs only work on bottom chords', 'They can\'t: CLBs alone are enough'], ans: 0, why: S(['A CLB ties the webs together… so they can all <b>lean the same way at once</b>.', 'The <b>diagonal</b> locks the row to the roof. No diagonals = the #1 cause of truss roof collapses.']), fig: 'diagplan' },
    { id: 'c-bf8', topic: 'price', type: 'num', ans: 1.333, tol: 0.002, unit: 'bd ft/lf', q: 'How many board feet are in <b>one lineal foot of 2x8</b>?', why: S(['One foot of 2x8: 2" × 8" × 12" = <b>192 in³</b>', '192 in³ ÷ 144 in³ = <b>1.333 BdFt/Ft</b>']), fig: ['bfteacher', 2, 8, 1] },
    { id: 'c-hst', topic: 'price', type: 'num', ans: 7933.49, tol: 0.02, unit: '$', q: 'Building 2 subtotal is <b>$7,020.79</b>. What is the total with HST (13%)?', why: S(['7020.79 × 1.13 = <b>$7,933.49</b> (HST $912.70)']) },

    /* ---- "You are on site" scenarios (Mark's test style: one definitive answer) ---- */
    { id: 's-nodiag', topic: 'why', type: 'mc', src: 'On site', q: 'You are on site. The framer installed every CLB shown on the drawings but <b>no diagonals</b>: "the sheathing holds it all." Is this acceptable? Explain.', choices: ['No. Diagonals are required at the DBS (20\'); without them the braced webs can all buckle the same way', 'Yes. Sheathing replaces the diagonals', 'Yes, if the CLBs are 2x6', 'No, because CLBs must be 2x8'], ans: 0, why: S(['The CLB only ties the webs together.', 'The diagonal (max 20\' apart) stops the whole row moving: <b>lack of diagonal bracing is the main cause of truss roof collapses</b>.']) },
    { id: 's-wideface', topic: 'brace', type: 'mc', src: 'On site', q: 'You are on site. A framer nailed the CLBs to the <b>wide face</b> of the webs because it was easier. Acceptable? Explain.', choices: ['No. Lateral braces go on the narrow face (either side)', 'Yes. Either face is fine', 'Yes, if two nails are used', 'No. They must go on the inside face'], ans: 0, why: S(['The web buckles about its weak axis, toward its narrow face.', 'T, L and CLB braces go on the <b>narrow face, either side</b>.']) },
    { id: 's-onenail', topic: 'brace', type: 'mc', src: 'On site', q: 'You are on site. Each <b>2x4 CLB</b> is fastened to each web with <b>one</b> 3" nail. Acceptable? Explain.', choices: ['No. A 2x4 lateral brace needs 2 nails (0.122" × 3" spiral) at each web', 'Yes. One nail per web is standard', 'No. It needs 4 nails', 'Yes, if the nail is spiral'], ans: 0, why: S(['Drawing note: 1 nail for 2x3, <b>2 for 1x4 / 2x4 / 2x5</b>, 3 for 2x6, 4 for 2x8…', 'One nail → not acceptable.']) },
    { id: 's-gablet', topic: 'brace', type: 'mc', src: 'On site', q: 'You are on site. On the gable end the framer installed <b>T-braces</b> exactly as the truss drawing shows, and now the gable sheathing won\'t go on flat. What should have been installed?', choices: ['L-braces, flush with the face so the sheathing fits', 'CLBs', 'I-braces', 'Nothing: gables don\'t need bracing'], ans: 0, why: S(['The software prints "T-BRACE" on gable ends.', 'On a gable you install an <b>L-brace</b> to accommodate the sheathing.']) },
    { id: 's-half', topic: 'brace', type: 'mc', src: 'On site', q: 'You are on site. A T-brace covers only <b>half</b> the length of the web. Acceptable? Explain.', choices: ['No. T and L braces must cover 90% of the web length', 'Yes. Half is enough at mid-span', 'Yes, if it is a 2x6', 'No. It must be 100%'], ans: 0, why: S(['"BRACE MUST COVER 90% OF WEB LENGTH."']) },
    { id: 's-2ident', topic: 'brace', type: 'mc', src: 'On site', q: 'Only <b>two</b> identical trusses sit side by side, but their drawing shows a CLB on a web. What bracing goes on?', choices: ['T (or I) bracing: fewer than 3 can\'t take a CLB (the truss is rerun and resealed for T)', 'A CLB across the two', 'L-braces', 'No bracing'], ans: 0, why: S(['"Less than three, use a T."', 'T is weaker than a CLB, so the design is rerun and resealed for T-bracing.']) },
    { id: 's-nobolts', topic: 'girder', type: 'mc', src: 'On site', q: 'You are on site. A <b>4-ply</b> girder was nailed exactly to its schedule, but <b>no bolts</b> were installed. Acceptable? Explain.', choices: ['No. 4 or more plies also need 1/2" bolts in each chord panel, washers both sides', 'Yes. The nailing schedule is enough', 'Yes, if spiral nails were used', 'No. It needs bolts in every web'], ans: 0, why: S(['1–3 plies: nailed only.', '<b>4+ plies: nailed and bolted</b>, one 1/2" bolt in a pre-drilled 0.56" hole in every chord panel.']) },
    { id: 's-6ply', topic: 'girder', type: 'mc', src: 'On site', q: 'A designer proposes a <b>6-ply side-loaded</b> girder (trusses hang off one face). Acceptable?', choices: ['No. A side-loaded girder is limited to 5 plies', 'Yes. Up to 10 plies is fine', 'Yes, if it is bolted', 'No. The limit is 3 plies'], ans: 0, why: S(['Side-loaded: max <b>5 plies</b>. Top-loaded: max 10.']) },
    { id: 's-outer', topic: 'girder', type: 'mc', src: 'On site', q: 'You are on site. On a 3-ply girder the crew only nailed through the two <b>outside</b> plies. Acceptable? Explain.', choices: ['No. Every ply gets the full nailing schedule, one ply at a time', 'Yes. The middle ply is held by the outer ones', 'Yes, if it is bolted', 'No. 3-ply girders must be glued'], ans: 0, why: S(['Each ply is nailed on to the one before, with the full schedule.', 'Check: slide a long knife blade between plies; you should hit lots of nails.']) },
    { id: 's-plyqty', topic: 'read', type: 'num', ans: 2, tol: 0, unit: 'trusses', src: 'On site', q: 'Drawing A6 shows <b>QUANTITY 1</b> and <b>PLY 2</b>. How many individual trusses arrive on the truck for A6?', why: S(['Quantity 1 = one girder.', 'Ply 2 = that girder is <b>2 trusses</b> built separately and fastened together on site (total weight 2 × 184 lb).']), img: 'qA6-plies', full: 'q3-A6' },
    { id: 's-nostrap', topic: 'pig', type: 'mc', src: 'On site', q: 'You are on site. The framer wants to skip the strapping on the base truss <b>flat tops</b> because the piggybacks will be nailed on top anyway. Acceptable? Explain.', choices: ['No. The flat tops must be strapped at 24" o.c. (max purlin spacing 2.00 ft); the piggybacks bear on that strapping', 'Yes. The piggybacks brace the flat tops', 'Yes, if the piggybacks are 24" o.c.', 'No. They must be sheathed with plywood'], ans: 0, why: S(['Drawing: "FOR SECTION E-F, MAX. PURLIN SPACING = 2.00 FT."', 'The strapping is the top chord bracing for the base trusses, and the piggybacks sit on it.']) },
    { id: 's-diagtop', topic: 'pig', type: 'mc', src: 'On site', q: 'You are on site. The diagonals for the piggyback strapping were nailed <b>on top of</b> the strapping. Problem?', choices: ['Yes. They go on the underside of the flat tops so the piggybacks sit flat', 'No. Either side is fine', 'Yes. They must be 2x6', 'No. Diagonals are optional under piggybacks'], ans: 0, why: S(['The piggybacks bear on the strapping.', 'Diagonals go <b>underneath</b> the flat top chords.']) },
    { id: 's-gap', topic: 'pig', type: 'mc', src: 'On site', q: 'You are on site. A studded gable end sits on the end wall except over a <b>4\' wide opening</b> where there is no header under it. Acceptable? Explain.', choices: ['No. A gable end is not structural; it must be supported along the entire bottom chord', 'Yes. 4\' is a short span', 'Yes, if a CLB is added', 'No. It needs bolts'], ans: 0, why: S(['Studded gables are designed for <b>continuous bearing</b> (the herringbone).', 'Any unsupported length = not acceptable.']) },
    { id: 's-whse', topic: 'bc', type: 'mc', src: 'On site', q: 'You are on site at a warehouse with <b>no ceiling</b>. The drawing says MAX. UNBRACED BOTTOM CHORD LENGTH = 10.00 FT. No bottom chord bracing was installed. Acceptable?', choices: ['No. With no rigid ceiling the bottom chords must be strapped at 10\' max', 'Yes. Bottom chords are in tension, so they never need bracing', 'Yes, if the webs have CLBs', 'No. They need strapping every 2\''], ans: 0, why: S(['"…OR RIGID CEILING DIRECTLY APPLIED": no ceiling → strap at the max unbraced length.']) },
    { id: 's-cantnb', topic: 'bc', type: 'mc', src: 'On site', q: 'You are on site. Cantilevered trusses: the bottom chords are braced between the walls, but <b>nothing on the cantilevered part</b>. Problem?', choices: ['Yes. The cantilevered bottom chord goes into compression (stress reversal) and needs CLBs + diagonals', 'No. A cantilever is always in tension', 'No. The ceiling braces it', 'Yes. It needs a girder'], ans: 0, why: S(['Over the cantilever the bottom chord can be in <b>compression</b>.', 'Brace it with bottom chord CLBs (end included) and diagonals @ 20\'.']), fig: 'cant' },
    { id: 's-nobody', topic: 'roles', type: 'mc', src: 'On site', q: 'The trusses arrived with no diagonal bracing details. The framer says the truss company should have specified them. Who is actually responsible?', choices: ['The building designer', 'The truss company', 'The framer', 'The truss plate manufacturer'], ans: 0, why: S(['The truss engineer seals one truss at a time.', 'Permanent bracing of the roof, including CLB diagonals, is the <b>building designer\'s</b> job.']) },
    { id: 's-snow', topic: 'why', type: 'mc', src: 'On site', q: 'After a heavy snow a truss roof came down. The CLBs were there and well nailed. What was most likely missing?', choices: ['Diagonal bracing on the CLBs', 'Bottom chord strapping', 'H-clips', 'Girder bolts'], ans: 0, why: S(['This is exactly what the investigations found in Ontario and Nova Scotia: <b>no diagonal bracing</b>.']) },
    { id: 's-12bear', topic: 'bear', type: 'mc', src: 'On site', q: 'You are on site. The drawing shows <b>REQRD BRG 3-12</b> and the truss sits on a <b>2x4</b> wall. Acceptable? Explain.', choices: ['No. 0-3-12 = 3 3/4" is more than 0-3-8 (3 1/2")', 'Yes. 3-12 is less than 5 1/2"', 'Yes. 3-12 means 3\' 12"', 'No. 3-12 is 12"'], ans: 0, why: S(['3-12 = 3 12/16" = 3 3/4"', '2x4 wall = 3 1/2" = 0-3-8', '3 3/4" > 3 1/2" → <b>not OK</b>.']) },
    { id: 's-sheathe', topic: 'area', type: 'mc', src: 'On site', q: 'A quiz asks for sheathing "assuming no waste". You get 130.67 sheets. What do you write?', choices: ['131 (always round sheets up)', '130 (round to nearest)', '137 (add 5%)', '130.67'], ans: 0, why: S(['You can\'t buy part of a sheet: <b>round up</b>.', 'Only add waste when the question says so.']) }
  ];

  /* drawings for the fixed questions */
  (function () {
    const B = { k: 'bldg', main: 36, len: 95, wing: 24, wl: 8, r: 7, roof: 'gable' }, BH = Object.assign({}, B, { roof: 'hip', sb: 6 });
    const A = (o, ask) => Object.assign({}, o, { ask });
    const PL = { 'q2-1': A(B, 'valley'), 'q2-3': A(B, 'ridge'), 'q2-4': A(B, 'jack'), 'q2-11': A(B, 'sheets'), 'q2-8': A(BH, 'valleyIn'), 'q2-9': A(BH, 'hip'), 'q2-10': A(BH, 'cjack'),
      'q2-2': { k: 'girder', plies: 5, top: 4, bot: 4, ask: 'both' }, 'q2-5': { k: 'rows', mode: 'clb', rows: 9, len: 95 }, 'q2-6': { k: 'rows', mode: 'pig', len: 95, w: 10 },
      'fa-4': { k: 'pig', d: '14-11-9' }, 'fb-1': { k: 'pig', d: '21-3-1' }, 'fa-5': { k: 'area', A: 1000, r: 6, roof: 'gable' }, 'fb-4': { k: 'area', A: 1500, r: 8, roof: 'hip' },
      'q3-7': { k: 'rows', mode: 'clb', rows: 10, len: 159.875, dim: '159-10-8' }, 'q3-8': { k: 'lumber', size: '2x3', len: 8, n: 284, price: 1234, hst: true }, 'q3-1': { k: 'heel', wall: '2x4', req: '4-9' },
      'fa-2': { k: 'tri', r: 11, b: 12 }, 'fa-3': { k: 'tri', r: 4, b: 17 }, 'fb-2': { k: 'tri', r: 7, b: 17 }, 'fb-5': { k: 'tri', r: 3, b: 12 }, 's-12bear': { k: 'heel', wall: '2x4', req: '3-12' } };
    Q.forEach(q => { if (PL[q.id]) q.plan = PL[q.id]; });
  })();

  /* ------------------------------------------------------------------ lessons */
  const IMG = p => `<figure class="pic"><img src="img/${p}.jpg" alt="" loading="lazy"><figcaption><a href="img/${p}.jpg" target="_blank" rel="noopener">Open full size ↗</a></figcaption></figure>`;
  const CROP = (id, cap) => `<figure class="pic"><img src="img/q/${id}-a.jpg" alt="" loading="lazy"><figcaption>${cap || ''}</figcaption></figure>`;

  const LESSONS = [
    { id: 'L1', topic: 'read', title: 'Read a truss drawing in 60 seconds', mins: 8, cards: [
      { h: 'Every dimension is feet-inches-sixteenths', fig: 'dim', body: '<ul><li>Three numbers: <b>feet - inches - sixteenths</b>. 11-9-7 = 11\' 9 7/16".</li><li>Two numbers: <b>inches - sixteenths</b>. 4-9 = 4 9/16".</li><li>To inches: ft × 12 + in + 16ths ÷ 16.</li></ul>', test: 'Quiz 3: "overall height of A in inches" → 11-9-7 = <b>141.44"</b>. Building 1: 17-2-14 = 17.24\'.' },
      { h: 'Top strip: name, quantity, ply', body: CROP('qA-title', 'Drawing A: QUANTITY 9, PLY 1') + '<ul><li><b>Quantity</b> = how many to build. On the layout it\'s the bracket: A2(7).</li><li><b>Ply</b> = how many trusses fastened together. Ply 2+ = a girder.</li></ul>' },
      { h: 'The picture: span, overhang, height, pitch', fig: 'truss', body: '<ul><li>Bottom dimension line = span (e.g. <b>39-2-0</b>), overhangs at each end (1-7-8).</li><li>Height on the left side. Pitch triangle "7.00 12" = 7/12.</li><li>Joints are lettered A, B, C… so members are named by their ends: web D-N.</li></ul>' },
      { h: 'The 4 boxes the test asks about', fig: 'sheet', body: '<ul><li><b>BEARINGS</b>: reaction (lb), INPUT BRG (the wall), REQRD BRG (what it needs), uplift.</li><li><b>BRACING</b>: top chord purlins, bottom chord max unbraced, lateral braces (CLB / T / L).</li><li><b>Nailing table</b> (girders only): rows and spacing for chords and webs, bolts.</li><li><b>Design criteria</b>: loads, spacing, deflection, hip girder setbacks.</li></ul>', real: 'Every drawing says: "DIMENSIONS, SUPPORTS AND LOADINGS SPECIFIED BY FABRICATOR TO BE VERIFIED BY BUILDING DESIGNER." Nobody else checks them.' },
      { h: 'What kind of thing is it?', body: '<ul><li>Triangle webs = <b>truss</b>.</li><li>Vertical studs at 24" + herringbone under it = <b>studded gable end</b> → must sit on a wall full length.</li><li>Flat top ("LOADING IN FLAT SECTION BASED ON PIGGYBACK") = <b>base truss</b> for a piggyback.</li><li>Ply 2+ with a nailing table = <b>girder</b>.</li></ul>' + IMG('mk/mk-A1') }
    ], check: ['q3-4', 'dA-title', 'c-dim2', 'dA-span', 'G:dim'] },

    { id: 'L2', topic: 'bear', title: 'Bearings, uplift & hangers', mins: 7, cards: [
      { h: 'Wall widths in drawing language', fig: 'bearing', body: '<ul><li><b>2x4 wall = 3 1/2" = 0-3-8</b></li><li><b>2x6 wall = 5 1/2" = 0-5-8</b></li><li>INPUT BRG = the wall it was designed on. REQRD BRG = what it actually needs.</li></ul>' },
      { h: 'The one-line bearing check', body: CROP('qA-bearing', 'Drawing A: input 5-8, required 2-5 → OK') + '<ul><li>Required ≤ wall width → <b>OK</b>.</li><li>Required > wall width → <b>not OK</b> ("BEARING UNDERSIZED").</li><li>Undersized bearing = the <b>building designer</b> fixes it (more bearing, a post…).</li></ul>', test: 'Quiz 3 #1: required 4-9 on a 2x4 wall → 4 9/16" > 3 1/2" → <b>not OK</b>. Always write both numbers in the same units.' },
      { h: 'Hangers: two numbers from the drawing', body: CROP('qT1F-hanger', 'T1F: HANGER BY OTHERS, 2286 lb, MIN. SEAT SIZE 2-8') + '<ul><li>Pick a hanger with the <b>factored reaction</b> (2286 lb) and the <b>required bearing / seat</b> (0-2-8).</li><li>Hanger nails must be <b>3" min</b>: girder nailing assumes it.</li><li>Building 1: the 14 hangers come <b>with the trusses</b> → not in your price.</li></ul>' },
      { h: 'Uplift = tie it down', body: CROP('b1A2-uplift', 'A2: anchorage for 534 lb factored uplift') + '<ul><li>Negative reaction = wind pulling the roof up.</li><li>"PROVIDE ANCHORAGE … 534 LBS" → a connector (hurricane tie) at each heel.</li></ul>' }
    ], check: ['q3-1', 'q3-9', 'dA-bear', 'b1-A3', 'G:bearing'] },

    { id: 'L3', topic: 'roles', title: 'Who is responsible for what', mins: 5, cards: [
      { h: 'Five players, five jobs', body: '<div class="roles"><div><b>Truss fabricator</b><span>lays out the trusses and picks the loads (often a co-op student)</span></div><div><b>Truss designer / engineer</b><span>seals each truss <i>as an individual component</i>; prints where CLBs go</span></div><div class="hl"><b>Building designer</b><span>verifies dimensions, supports, loads; designs the <b>permanent bracing incl. diagonals</b>; fixes undersized bearing</span></div><div><b>Contractor / framer</b><span>buys and installs all bracing lumber; installs to the drawings</span></div><div><b>Truss manufacturer</b><span>ships trusses, sealed drawings, layout, hangers</span></div></div>', test: 'Quiz 3 #2 answer: <b>Building Designer</b> specifies the size and spacing of the CLB diagonal bracing.' },
      { h: 'Why each one does only that job', fig: 'roleswhy', body: '<p><b>Each one answers only for what they can see.</b></p><ul><li>The truss engineer sees <b>one truss</b> → can mark the CLBs on it, but can\'t design diagonals that tie the whole roof together.</li><li>The building designer sees the <b>whole building</b> → checks what others picked, designs the diagonals, fixes the bearing (the wall under the truss).</li></ul>', real: 'On a real job the fabricator (the truss tech doing the layout) and the manufacturer usually work for the same truss company. Mark counts them as two jobs: laying out vs making and shipping.' },
      { h: 'Why it matters: the collapses', body: '<ul><li>Heavy wet snow took down dozens of truss roofs from Ontario to Nova Scotia.</li><li>Same cause every time: <b>no diagonal bracing</b>.</li><li>Building engineers assumed the truss engineer did it. TPIC puts it on the <b>building designer</b>.</li></ul>', real: 'Mark: an engineer\'s seal on a truss drawing should not, by itself, make you sleep better. It covers one truss, using loads someone else picked.' }
    ], check: ['q3-2', 'c-who-verify', 'c-who-lumber', 'c-who-seal', 'c-who-clb', 'c-who-layout'] },

    { id: 'L4', topic: 'why', title: 'Why bracing: buckling in 3 pictures', mins: 5, cards: [
      { h: 'Long + thin + squeezed = buckles', fig: 'buckle', body: '<ul><li>Compression webs bow sideways into a <b>C</b>.</li><li>A brace at mid-length forces an <b>S</b>: <b>4×</b> the strength.</li><li>Two braces at ⅓ points: <b>9×</b>.</li><li>Leave out a required mid CLB → web at <b>1/4</b> of design.</li></ul>' },
      { h: 'A CLB alone can still fail', fig: 'diagplan', body: '<ul><li>A CLB ties the webs together… so they can all lean the <b>same way</b> at once.</li><li>The <b>diagonal</b> locks the row to the roof.</li><li>No diagonals = the #1 cause of truss roof collapses.</li></ul>', test: 'Quiz 2 #14: purpose of diagonals = <b>"to prevent the webs from all buckling in the same direction."</b> Quiz 3 #6: main collapse cause = <b>lack of diagonal bracing</b>.' }
    ], check: ['q3-3', 'q3-6', 'q2-14', 'c-4x', 'c-shape'] },

    { id: 'L5', topic: 'brace', title: 'Which brace? CLB, T, L or I', mins: 8, cards: [
      { h: 'The decision', fig: 'decide', body: '<ul><li>3+ identical trusses in a row → <b>CLB + diagonals</b>.</li><li>Less than 3 (girders, hip sets) → <b>T</b> (or I).</li><li>Gable end → <b>L</b> (so the sheathing fits).</li></ul>' },
      { h: 'What each one looks like', fig: 'braces', body: '<ul><li>All go on the <b>narrow face</b>, either side.</li><li>T and L braces must cover <b>90%</b> of the web.</li><li>T-bracing is <b>not as strong</b> as a CLB → no swapping without a redesign + new seal.</li></ul>' },
      { h: 'Nailing the braces', body: CROP('qA-nails', 'CLB nails per web (0.122" × 3" spiral)') + '<table class="mini"><tr><th>Brace</th><td>2x3</td><td>2x4</td><td>2x6</td><td>2x8</td><td>2x10</td><td>2x12</td></tr><tr><th>Nails / web</th><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td></tr></table><p>T and I braces: one row <b>per ply</b> of 3" common nails @ 6" o.c., 3" from the ends.</p>' },
      { h: 'Mark\'s mark-ups', body: IMG('mk/mk-A2') + '<p>A2 (7 in a row): <b>2 rows of CLBs</b> + diagonals @ 20\'.</p>' + IMG('mk/mk-A3') + '<p>A3 (one 4-ply girder, 6" wide): <b>2x8 T-braces</b>, 2@10\', 2@8\'.</p>' + IMG('mk/mk-A1') + '<p>A1 (gable end): drawing says T → install <b>L-braces</b>, 1@10\', 2@8\'.</p>' }
    ], check: ['q2-15', 'q2-16', 'q2-17', 'c-tvsclb', 'b1-A1', 'b1-A3t', 'G:tlen'] },

    { id: 'L6', topic: 'girder', title: 'Girders: plies, nails & bolts', mins: 8, cards: [
      { h: 'Plies', fig: 'plies', body: '<ul><li>1–3 plies: <b>nailed</b>.</li><li><b>4 or more: nailed + bolted</b>, one 1/2" bolt in every chord panel (0.56" hole, washers both sides).</li><li>Side-loaded max <b>5</b> plies; top-loaded max <b>10</b>.</li></ul>' },
      { h: 'Read the nailing table', body: CROP('qA6-webs', 'A6 webs: 1 row of 10d (0.120" × 3") @ 6"') + '<ul><li>Each chord segment: #ROWS and SPACING (in).</li><li>Webs: 2x4 → 1 row @ 6".</li><li>"Stagger nails by half the spacing in adjacent plies"; "nails driven from one side only" (2-ply).</li></ul>', test: 'Quiz 3 #5 answer: <b>1 row of 0.120" × 3" nails @ 6" OC</b>.' },
      { h: 'Counting bolts', body: CROP('qT3A-bolts', 'T3A: a bolt in each chord panel') + '<ul><li>Bolts = number of chord panels (top + bottom). "4/4 configuration" = 4 + 4 = <b>8</b>.</li><li>Length ≥ plies × 1 1/2" + 1". 5 plies → <b>8.5"</b> min.</li><li>Order: bolts, 1 nut each, <b>2 washers</b> each (Building 1: 12 / 12 / 24).</li></ul>' },
      { h: 'Hanger nails & site checks', body: CROP('qT3A-hanger', 'T3A: hangers assume min. 3" nails') + '<ul><li>1 1/2" hanger nails on a girder → <b>not acceptable</b>, must be 3".</li><li>Every ply gets the full schedule. Check: slide a knife blade between plies.</li></ul>' }
    ], check: ['q2-2', 'q3-5', 'q3-10', 'c-plies', 'c-washers', 'G:bolts'] },

    { id: 'L7', topic: 'pig', title: 'Piggybacks & top chord strapping', mins: 10, cards: [
      { h: 'Why piggybacks exist', fig: 'pig', body: '<ul><li>Trusses ship lying flat. Over <b>12\' high</b> → too wide a load.</li><li>So: a <b>base truss with a flat top</b> + a <b>piggyback</b> on top.</li><li>Piggyback studs ~4\' o.c.; it bears on the strapping.</li></ul>', test: 'Quiz 2 #13: "If base truss is more than 12\' high. For shipping."' },
      { h: 'Strapping rows on the flat tops', fig: ['pigrows', 9], body: '<ul><li>2x4 strapping @ <b>24" o.c.</b> (drawing: "MAX. PURLIN SPACING = 2.00 FT" on the flat section).</li><li><b>Rows = piggyback bottom chord ÷ 2, round up, + 1.</b></li><li>14-11-9 → 14.98 ÷ 2 = 7.49 → 8 + 1 = <b>9 rows</b>.</li><li>Row length = length of the building (Building 1: 10 rows × 70\').</li></ul>', real: 'On the Building 1/2 layouts Mark inset the first row ~9" from each end, which gave one fewer row (B1: 10, B2: 11). If a test question just gives the bottom chord length, use the quiz rule above.' },
      { h: 'Diagonals under the strapping: 10\' o.c.', body: IMG('mk/mk-L2') + '<ul><li>Under piggybacks diagonals go at <b>10\'</b> (not 20\'), nailed to the <b>underside</b>.</li><li>10\' piggyback: length ÷ 10, round up (Quiz 2: 95\' → <b>10</b>).</li><li>~20\' piggyback: two per 10\' (Building 1: 70\' → 7 × 2 = <b>14</b>).</li></ul>' },
      { h: 'Under conventional valley framing', fig: 'valley', body: '<ul><li>Truss tops under the valley are <b>strapped, not sheathed</b> (air movement + attic access).</li><li>Rows @ 24", each <b>4\' shorter</b> (valleys at 45°).</li><li>Building 1 (30\' girder): 26 + 22 + 18 + 14 + 10 + 6 + 2 = <b>98\'</b> → 10 pcs 2x4x10.</li></ul>' + IMG('mk/mk-L3') },
      { h: 'Gable ends: no gaps', body: '<ul><li>A studded gable is <b>not structural</b>: it must be supported along its <b>entire bottom chord</b>.</li><li>Gable not fully on a wall → <b>not acceptable</b>.</li></ul>' }
    ], check: ['fa-4', 'fb-1', 'q2-6', 'fb-3', 'q2-12', 'q2-13', 'q2-7', 'G:pigRows'] },

    { id: 'L8', topic: 'bc', title: 'Bottom chord bracing & stress reversal', mins: 6, cards: [
      { h: 'Normal bottom chords', fig: 'bc', body: '<ul><li>Drawing: "MAX. UNBRACED BOTTOM CHORD LENGTH = 6.25 FT (or 10) OR RIGID CEILING DIRECTLY APPLIED".</li><li>No ceiling → <b>rows = span ÷ max, round up, − 1</b> (walls hold the ends).</li><li>Building 1: 50\' → 7 rows × 70\' = 490\' (35 pcs 2x4x14); 30\' → 4 rows × 16\' = 64\'.</li></ul>' + IMG('mk/mk-L4') },
      { h: 'Stress reversal: cantilevers', fig: 'cant', body: '<ul><li>Bottom chords are normally in <b>tension</b>.</li><li>A <b>cantilevered</b> bottom chord (or wind uplift) goes into <b>compression</b> → it can buckle.</li><li>Brace it with bottom chord CLBs (end included) + <b>diagonals @ 20\'</b>.</li><li>Building 2: cantilever only → 2 rows @ 6.25\' + 2 diagonals.</li></ul>' }
    ], check: ['c-reversal', 'c-ceil', 'dA-bc', 'c-three', 'G:bcRows', 'G:bcTakeoff'] },

    { id: 'L9', topic: 'diag', title: 'Counting CLB rows, diagonals & 16-footers', mins: 8, cards: [
      { h: 'CLB rows', fig: 'clbrow', body: '<ul><li>Each braced web × each run of identical trusses = <b>1 row</b>.</li><li>B3 needs braces on 8 webs → <b>8 rows</b>. A2 → 2 rows.</li><li>Row length = length of that run of trusses (Building 1: 70\').</li></ul>' },
      { h: 'Diagonals on CLBs', fig: 'diagplan', body: '<ul><li>Spacing (DBS) = <b>20\'</b>.</li><li><b>Per row = length ÷ 20, round up, + 1</b> (start with one, finish with one).</li><li>95\' → 5 + 1 = 6 per row × 9 rows = <b>54</b>.</li><li>Each diagonal = one 2x4x16 (keep it 45° or flatter).</li></ul>' },
      { h: 'The full quote (Quiz 3 #7)', body: '<ol class="steps"><li>159-10-8 = 159.875\'</li><li>CLBs: 10 rows × 159.875 = 1598.75 lf ÷ 16 → <b>100</b> pieces</li><li>Diagonals: 159.875 ÷ 20 = 7.99 → 8 + 1 = 9 per row × 10 = <b>90</b></li><li>Total = <b>190</b> 2x4x16</li></ol>' + IMG('mk/mk-L5') }
    ], check: ['q2-5', 'q3-7', 'fa-1', 'b1-B3', 'b1-A2clb', 'G:clbDiag', 'G:total16'] },

    { id: 'L10', topic: 'geo', title: 'Lengths: rafters, hips, valleys, jacks', mins: 12, cards: [
      { h: 'Unit length = rafter length per foot of run', fig: ['tri', 7, 12], body: '<ul><li><b>Common</b> (rafters, jacks, rakes): √(12² + rise²)</li><li><b>Hip / valley</b>: √(<b>17</b>² + rise²) (45° on plan: 12" run → 17" diagonal)</li></ul><div id="unittable"></div>' },
      { h: 'Length = unit length × run (ft)', fig: ['tri', 7, 17], body: '<ul><li>Common rafter / jack: run × common unit.</li><li>Hip: <b>half the span</b> of that roof × hip unit. (36\' main → 18 × 18.385 = 330.9" = 27.58\')</li><li>Valley: <b>half the smaller (wing) span</b> × valley unit. (24\' wing → 12 × 18.385 = 220.6" = 18.38\')</li><li>Answer in the unit asked: ÷ 12 for feet.</li></ul>' },
      { h: 'Valley framing on a wing', fig: 'valley', body: '<ul><li><b>Ridge board = half the wing span</b> (24\' wing → 12\').</li><li>Valley jacks @ 24": longest run = half wing span − 2\'. (12 − 2 = 10 × 13.892 = <b>138.92"</b>)</li><li>Building 1 (30\' wing, 8/12): runs 13, 11, 9, 7, 5/3/1 × 14.42" → 2x8: 16\', 14\', 12\', 10\', 12\' (2 each).</li></ul>' },
      { h: 'Hip ends: girder setback', fig: 'hip', body: '<ul><li>The hip girder sits a <b>setback</b> in from the end wall (A6: END SETBACK = 6-0-0).</li><li><b>Common jack top chord = setback × common unit</b> (no overhang): 6 × 13.892 = <b>83.35"</b>.</li></ul>' + CROP('qA6-setback', 'A6: side and end setback 6-0-0') },
      { h: 'Rakes, fascia & lookouts', body: (function () { try { return '<figure class="cad">' + root.DRAW.K.gableEl({ span: 50, r: 8, oh: 16 }).svg + '</figure>'; } catch (e) { return ''; } })() + '<ul><li><b>Rake</b> (fascia up the gable): run = ½ span + overhang, × the <b>common</b> unit. Building 1: 25\' + 16" = 26.33\' × 14.42" = 380" = <b>31.7\'</b>.</li><li><b>Eave fascia</b>: building length + the overhang at <b>both</b> ends: 70\' + 16" + 16" = <b>72.67\'</b>.</li><li><b>Lookouts</b> @ 24" o.c.: overhang − 1 1/2" = <b>14 1/2"</b>.</li><li>Building 1 fascia: 144.66\' of eaves → 10 pcs 2x8 × 16\'.</li></ul>', test: 'Rakes use the 12" (common) unit length, not 17". The overhang is part of the run.' }
    ], check: ['q2-1', 'q2-3', 'q2-4', 'q2-9', 'q2-10', 'fa-2', 'fa-3', 'G:hip', 'G:rake'], ptopics: ['fascia'] },

    { id: 'L11', topic: 'area', title: 'Roof area, sheathing, H-clips, gable OSB', mins: 8, cards: [
      { h: 'Area = shadow × slope multiplier', fig: 'area', body: '<ul><li><b>Multiplier = common unit ÷ 12</b> (7/12 → 1.1577; 12/12 → 1.414).</li><li>Works for gable <i>and</i> hip at the same pitch.</li><li>Add up the shadow of every part first: 36 × 95 + 24 × 8 = 3612.</li></ul>' },
      { h: 'Sheets and H-clips', body: '<ol class="steps"><li>Sloped area ÷ <b>32</b> → round <b>up</b>.</li><li>Waste: only if asked (quizzes: none; Building 1: +5%).</li><li>H-clips: <b>4 per sheet</b>, 250 per bag → round up.</li></ol><p>Quiz 2 #11: 3612 × 1.1577 = 4181.6 ÷ 32 = 130.7 → <b>131 sheets</b>.</p>' + IMG('mk/b2-L8') },
      { h: 'Gable end sheathing (OSB)', body: '<ul><li>Triangle: half base = height × 12 ÷ rise.</li><li>Area = half base × height (per gable).</li><li>Building 1 main: 17.24\' high, 8/12 → 25.86\' → 445.8 sq ft × 2 gables; small: 15.86 × 10.57 = 167.6 → 1060 + 5% = 1113 ÷ 32 = <b>35 sheets 7/16" OSB</b>.</li></ul>' }
    ], check: ['fa-5', 'fb-4', 'q2-11', 'c-hclip', 'G:sheets', 'G:hclips'] },

    { id: 'L12', topic: 'price', title: 'Pricing: board feet & sheet goods (Mark\'s way)', mins: 7, cards: [
      { h: 'Board feet: start with one foot of the board', fig: ['bfteacher', 2, 3, 8], body: '<ol class="steps"><li>Draw one foot of it: 2" × 3" × 12" = <b>72 in³</b></li><li>One board foot is <b>144 in³</b> (12" × 12" × 1"): 72 ÷ 144 = <b>0.5 BdFt/Ft</b></li><li>× the length: 0.5 BdFt/Ft × 8 Ft = <b>4 BdFt</b> per piece</li></ol><table class="mini"><tr><th>Size</th><td>2x3</td><td>2x4</td><td>2x6</td><td>2x8</td><td>2x10</td><td>2x12</td></tr><tr><th>in³ per ft</th><td>72</td><td>96</td><td>144</td><td>192</td><td>240</td><td>288</td></tr><tr><th>BdFt / Ft</th><td>0.5</td><td>0.667</td><td>1</td><td>1.333</td><td>1.667</td><td>2</td></tr></table>', test: 'Show it his way: in³ per foot → ÷ 144 → BdFt/Ft → × length → × pieces. Nominal sizes (2" × 3"), not actual.' },
      { h: 'Then dollars', body: '<ol class="steps"><li>284 pcs × 4 BdFt = <b>1136 BdFt</b></li><li>Price = $1234 / M BdFt → 1234 ÷ 1000 = <b>$1.234 / BdFt</b></li><li>1136 BdFt × $1.234 = <b>$1401.824</b></li><li>+ HST × 1.13 = <b>$1,584.06</b></li></ol><p>That\'s Quiz 3 #8, exactly as Mark did it on the board.</p>' },
      { h: 'Sheet goods and the summary sheet', body: '<ul><li>Plywood: sheets × 32 sq ft. $949 / M Sq Ft → <b>$0.949 / sq ft</b>. (140 × 32 = 4480 sq ft × $0.949 = $4,251.52)</li><li>Summary sheet: Total Ft × BdFt/Ft = Total BdFt × $ per BdFt = Extension. (2350 Ft of 2x4 × 0.667 = 1566.7 BdFt × $1.257 = $1,969.30)</li><li>Add the extensions, then HST × 1.13.</li></ul>' }
    ], check: ['q3-8', 'c-bf8', 'G:bfPerFt', 'G:bfTotal', 'G:bfPricePer', 'G:bfCost', 'c-hst'],
    practiceTitle: 'Board feet practice', practice: ['bfPerFt', 'bfPiece', 'bfTotal', 'bfPricePer', 'bfCostPre', 'bfCost', 'bfTotal', 'bfCost', 'tally', 'plyCost'] }
  ];

  /* ------------------------------------------------------------------ takeoffs */
  const TAKEOFF = {
    b1: { title: 'Building 1 (F25) step by step', total: 'Total before HST = $11,281.55 (Mark\'s bid)', steps: [
      { h: 'The roof', img: 'mk/mk-L1', body: 'Main roof 50\' span × 70\' long: base trusses B1–B4 + piggybacks P1 (36). Small roof 30\' span × 16\': A1–A3. 8/12 pitch, 16" overhang. Prices: lumber $1,349/M BdFt, 1/2" ply $1,189/M SqFt, 7/16" OSB $392/M SqFt.' },
      { h: 'Top chord strapping under piggybacks', img: 'mk/mk-L2', lines: [['10 rows × 70\' = 700\'', '50 pcs 2x4 × 14\''], ['Diagonals @ 10\' o.c.: 2 rows × 7', '14 pcs 2x4 × 14\'']] },
      { h: 'Top chord strapping under the valley', img: 'mk/mk-L3', lines: [['26 + 22 + 18 + 14 + 10 + 6 + 2 = 98\'', '10 pcs 2x4 × 10\'']] },
      { h: 'Bottom chord strapping', img: 'mk/mk-L4', lines: [['Main: 50 ÷ 6.25 = 8 → 7 rows × 70\' = 490\'', '35 pcs 2x4 × 14\''], ['Small: 30 ÷ 6.25 → 5 → 4 rows × 16\' = 64\'', '4 pcs 2x4 × 16\'']] },
      { h: 'CLBs and diagonals', img: 'mk/mk-L5', lines: [['Main (B3/B4): 8 rows × 70\' = 560\'', '40 pcs 2x4 × 14\''], ['Small (A2): 2 rows × 16\' = 32\'', '2 pcs 2x4 × 16\''], ['Diagonals: 8 × 5 (70 ÷ 20 → 4 + 1) + 2 × 2', '44 pcs 2x4 × 16\'']] },
      { h: 'T and L bracing (from the truss drawings)', img: 'mk/mk-B1', lines: [['A3 girder T-braces (2x8)', '2 @ 10\', 2 @ 8\''], ['A1 gable L-braces (2x4)', '1 @ 10\', 2 @ 8\''], ['B1 + B2 gable L-braces (2x4)', '22 @ 10\', 4 @ 8\'']] },
      { h: 'Girder bolts & hangers', lines: [['A3, 4-ply: one bolt per chord panel', '12 bolts 1/2" × 8"'], ['1 nut + 2 washers per bolt', '12 nuts, 24 washers'], ['Truss hangers', '14: supplied with the trusses']] },
      { h: 'Conventional framing (valley fill)', img: 'mk/mk-L6', lines: [['Ridge: 15\' horizontal (2" deeper than rafters)', '1 pc 2x10 × 16\''], ['Valley jacks 8/12 (×14.42"): runs 13 / 11 / 9 / 7 / 5+3+1', '2x8: 2@16, 2@14, 2@12, 2@10, 2@12'], ['Valley boards: √(8² + 17²) × 15 = 282" × 2 valleys', '4 pcs 2x12 × 12\'']] },
      { h: 'Fascia & lookouts', lines: [['Horizontal: 72.66 + 40 + 16 + 16 = 144.66\'', '10 pcs 2x8 × 16\''], ['Main rakes: 26.33\' × 14.42" = 380" = 31.7\' × 4', '8 pcs 2x8 × 16\''], ['Small rakes: 16.33 × 14.42 = 236" = 19.7\' × 2', '2 pcs 2x8 × 20\''], ['Lookouts: 168\' ÷ 2 = 84 → 90 × 14.5" = 110\'', '10 pcs 2x6 × 12\'']] },
      { h: 'Sheathing', lines: [['Main: 32\' × 73\' × 2 sides ÷ 32', '146 sheets'], ['Small: 20\' × 16\' × 2 ÷ 32', '20 sheets'], ['166 + 5% waste', '175 sheets 1/2" plywood'], ['H-clips: 175 × 4 = 700', '3 bags'], ['Gables: 1060 sq ft + 5% = 1113 ÷ 32', '35 sheets 7/16" OSB']] },
      { h: 'Summary sheet', lines: [['2x4: 3124 lf = 2083 bd ft', '$2,809.97'], ['2x6: 120 bd ft · 2x8: 656 · 2x10: 27 · 2x12: 96', '$161.88 · $884.94 · $36.42 · $129.50'], ['Plywood 175 × 32 = 5600 sq ft', '$6,658.40'], ['OSB 35 × 32 = 1120 sq ft', '$439.04'], ['H-clips, bolts, nuts, washers', '$75 + $72 + $6 + $8.40'], ['Total before HST', '$11,281.55']] }
    ] },
    b2: { title: 'Building 2 (F26 answers) at a glance', total: 'Subtotal $7,020.79 + HST $912.70 = $7,933.49', steps: [
      { h: 'The roof', img: 'mk/b2-L1', body: '12/12 pitch (multiplier 16.97 ÷ 12 = 1.414), 12" overhang. Main roof with hip ends, piggybacks in the middle, a wing with conventional framing, cantilever trusses on one side. Prices: lumber $1,257/M BdFt, ply $949/M SqFt, H-clips $61/250.' },
      { h: 'Piggyback strapping', img: 'mk/b2-L2', lines: [['11 rows × 45\'', '33 pcs 2x4 × 16\''], ['Diagonals @ 10\' (V shapes)', '10 pcs 2x4 × 16\'']] },
      { h: 'Top chord strapping (hip ends + under the wing)', img: 'mk/b2-L3', lines: [['Total 440 lf @ 24" o.c.', '28 pcs 2x4 × 16\'']] },
      { h: 'Conventional framing + fascia', img: 'mk/b2-L4', lines: [['2x4 rafters @ 24"', '7@14\', 1@12\', 2@10\''], ['2x6 hip, ridge, valley board', '4@14\', 4@12\''], ['2x8 fascia 230\'', '15 @ 16\'']] },
      { h: 'Bottom chord (cantilever only = stress reversal)', img: 'mk/b2-L5', lines: [['2 rows of bottom chord CLBs', '2@12\', 2@14\''], ['Diagonals', '2 @ 16\'']] },
      { h: 'Web CLBs & diagonals', img: 'mk/b2-L6', lines: [['CLBs: total 327 lf', '21 pcs 2x4 × 16\''], ['Diagonals', '24 pcs 2x4 × 16\'']] },
      { h: 'T & I bracing', img: 'mk/b2-L7', lines: [['From the truss drawings (T1A, T1B, T2B, T2C)', 'separate sheet']] },
      { h: 'Totals (answer key)', lines: [['2x4: 2350 lf × 0.667 = 1566.7 bd ft', '$1,969.30'], ['2x6: 104 bd ft', '$130.73'], ['2x8: 320 bd ft', '$402.24'], ['1/2" plywood: 140 sheets (no waste)', '$4,251.52'], ['H-clips: 560 → 3 bags × $61', '$183.00'], ['Bolt allowance (12 bolts 1/2" × 8", 24 washers, 12 nuts)', '$84.00'], ['Subtotal → + 13% HST', '$7,020.79 → $7,933.49']] }
    ] }
  };


  /* ------------------------------------------------------------------ memorize: pure recall, no math */
  const MEMO_CATS = {
    space: 'Spacings', brace: 'Bracing rules', nails: 'Nails & fastening', girder: 'Girders & bolts',
    bear: 'Bearings & hangers', pig: 'Piggybacks, gables & valleys', roles: 'Who does what', est: 'Estimating numbers', read: 'Reading the drawing'
  };
  const MEMO = [
    // spacings
    ['space', 'Diagonal braces on web CLBs: spacing?', '20\' o.c.', 'DBS = 20-0-0 on the drawing. Count: length ÷ 20, round up, + 1.'],
    ['space', 'Diagonal braces under piggyback strapping: spacing?', '10\' o.c.', 'Not 20\'. Nailed to the underside of the flat tops.'],
    ['space', 'Strapping on base truss flat tops (under piggybacks): spacing?', '24" o.c.', 'Drawing: "MAX. PURLIN SPACING = 2.00 FT" on the flat section. Rows = BC ÷ 2, round up, + 1.'],
    ['space', 'Top chord strapping under conventional valley framing: spacing?', '24" o.c.', 'Each row 4\' shorter (valleys at 45°).'],
    ['space', 'Bottom chord bracing on Building 1 drawings: max unbraced length?', '6.25\'', '…unless a rigid ceiling is applied directly. Other drawings say 10.00 ft: always read the note.'],
    ['space', 'Bottom chord diagonals (stress reversal / cantilever): spacing?', '20\' o.c.', 'Same as web CLBs.'],
    ['space', 'Truss spacing (typical)?', '24" o.c.', '"SPACING = 24.0 IN. C/C" on the drawing.'],
    ['space', 'Gable end studs: spacing?', '24" o.c. (2-0-0)', '"GABLE STUDS SPACED AT 2-0-0 OC": they carry the sheathing.'],
    ['space', 'Piggyback studs: spacing?', 'about 4\' o.c.', 'No sheathing to carry. The piggyback bears on the strapping.'],
    ['space', 'Conventional valley framing rafters: max spacing and min size?', '24" o.c., 2x4 SPF #2', 'Layout note. Vertical post to the truss below at each intersection (24" o.c.).'],
    ['space', 'Vertical posts in valley framing longer than ___ must be braced at mid-point?', '6\'', 'Layout note: "VERTICAL POSTS LONGER THAN 6\' MUST BE LATERALLY BRACED AT ITS MIDPOINT."'],
    ['space', 'Lookouts: spacing and length?', '24" o.c.; overhang − 1 1/2"', '16" overhang → 14 1/2" lookouts.'],
    // bracing rules
    ['brace', 'How many identical trusses in a row before you can use a CLB?', '3 or more', '"Less than three, use a T" (or I).'],
    ['brace', 'Which brace on a gable end, and why?', 'L-brace: so the sheathing fits', 'The software prints T-BRACE on gables; install an L.'],
    ['brace', 'Which face of the web gets the T, L or CLB?', 'Narrow face, either side', 'The web buckles toward its narrow face.'],
    ['brace', 'T and L braces must cover what % of the web?', '90%', '"BRACE MUST COVER 90% OF WEB LENGTH."'],
    ['brace', 'Is a T-brace as strong as a CLB?', 'No: CLB is strongest', 'Swapping CLB → T needs a rerun and a new seal.'],
    ['brace', 'One CLB at mid-length makes a web how much stronger?', '4×', 'Two CLBs at third points: 9×.'],
    ['brace', 'A required mid-span CLB is missing. Web strength drops to?', '1/4 of design', 'Twice the length → a quarter of the buckling strength.'],
    ['brace', 'Main reason truss roofs collapse in finished buildings?', 'Lack of diagonal bracing', 'About 95% of truss collapses come down to improper bracing.'],
    ['brace', 'Purpose of diagonals on CLBs?', 'Stop all the webs buckling the same direction', 'The diagonal locks the CLB row.'],
    ['brace', 'Bracing lumber when the drawing doesn\'t give a size?', '2x4 SPF No. 2', 'Diagonals: 2x4 × 16\', at 45° or flatter.'],
    ['brace', 'T-brace size on a 4-ply girder (6" wide)?', '2x8', 'The brace face must be wider than the girder.'],
    ['brace', 'Which 3 truss members can buckle and need bracing?', 'Compression webs, unsheathed top chords, cantilevered bottom chords', ''],
    // nails
    ['nails', 'CLB nails per web: 2x3 brace?', '1 nail', '0.122" × 3" spiral nails.'],
    ['nails', 'CLB nails per web: 2x4 (or 1x4, 2x5) brace?', '2 nails', '0.122" × 3" spiral nails.'],
    ['nails', 'CLB nails per web: 2x6 brace?', '3 nails', ''],
    ['nails', 'CLB nails per web: 2x8 brace?', '4 nails', '2x10 → 5, 2x12 → 6.'],
    ['nails', 'How are T and I braces nailed?', '1 row per ply of 3" common nails @ 6" o.c.', 'To the narrow edge, 3" minimum end distance.'],
    ['nails', 'Hanger nails on a girder: minimum length?', '3"', '"GIRDER NAILING ASSUMES NAILED HANGERS ARE FASTENED WITH MIN. 3-0 INCH NAILS." 1 1/2" nails = not acceptable.'],
    ['nails', '"Stagger nails by half the surface spacing in adjacent plies" means?', 'Offset each ply\'s nails by half a space', 'Every ply still gets the full schedule.'],
    ['nails', 'A6 webs (2-ply girder) are nailed how?', '1 row of 0.120" × 3" @ 6" o.c.', 'Quiz 3 #5. Read it from the nailing table: WEBS 2x4 · 1 · 6.'],
    // girders
    ['girder', 'Bolts are required at how many plies?', '4 or more', '1–3 plies: nailed only.'],
    ['girder', 'Where do the bolts go?', 'One in each chord panel (top and bottom)', '"4/4 configuration" → 8 bolts.'],
    ['girder', 'Bolt size and hole size?', '1/2" bolt in a 0.56" (9/16") hole', 'ASTM A307, washers both sides.'],
    ['girder', 'Hardware per bolt?', '1 nut + 2 washers', 'Building 1: 12 bolts, 12 nuts, 24 washers.'],
    ['girder', 'Minimum bolt length?', 'plies × 1 1/2" + 1"', '5 plies → 8.5". Building 1 (4 plies) ordered 8".'],
    ['girder', 'Max plies, side-loaded girder?', '5', 'Trusses hang off one face.'],
    ['girder', 'Max plies, top-loaded girder?', '10', ''],
    ['girder', 'Thickness of one ply?', '1 1/2"', '4 plies = 6" wide.'],
    ['girder', 'How do you check every ply was nailed?', 'Knife blade between plies', 'You should hit lots of nails.'],
    // bearings
    ['bear', '2x4 wall width, in drawing notation?', '0-3-8 (3 1/2")', ''],
    ['bear', '2x6 wall width, in drawing notation?', '0-5-8 (5 1/2")', 'INPUT BRG column.'],
    ['bear', 'REQRD BRG is bigger than the wall. Verdict?', 'Not OK: bearing undersized', 'Building designer must fix it (Quiz 3 #1: 4-9 on a 2x4 → not OK).'],
    ['bear', 'Two numbers you need to pick a hanger?', 'Factored reaction + min. seat size', 'T1F: 2286 lb / 0-2-8.'],
    ['bear', 'Negative reaction / "PROVIDE ANCHORAGE … UPLIFT" means?', 'Wind uplift: tie the truss down', 'e.g. A2: 534 lb factored uplift at each heel.'],
    // piggybacks, gables, valleys
    ['pig', 'When does a truss get split into base + piggyback?', 'Over 12\' high (shipping)', 'Trusses ship lying flat; 12\' wide loads need no special permit.'],
    ['pig', 'Piggyback strapping also counts as?', 'Top chord bracing for the base trusses', 'Don\'t count it twice in the takeoff.'],
    ['pig', 'Where are piggyback diagonals nailed?', 'Underside of the flat top chords', 'So the piggybacks sit flat.'],
    ['pig', 'Studded gable not fully on a wall: OK?', 'No: must bear full length of bottom chord', 'A gable end is not structural.'],
    ['pig', 'Sheathe the trusses under valley framing?', 'No: blocks air movement & attic access', 'Strap them @ 24" instead.'],
    ['pig', 'Ridge board for a valley: length?', '½ the wing span', 'Quiz 2: 24\' wing → 12\'.'],
    ['pig', 'Ridge board size vs. rafters?', '2" deeper (2x10 for 2x8)', 'Valley boards: 2x12 laid flat.'],
    ['pig', 'Longest valley jack run?', '½ wing span − 2\'', 'Jacks start 24" in.'],
    ['pig', 'Max truss span under Part 9?', '40\'', 'Building 1 (50\') is a Part 4 design.'],
    // roles
    ['roles', 'Who designs the diagonal bracing for the CLBs?', 'Building designer', 'Quiz 3 #2. Also: permanent bracing of the whole roof.'],
    ['roles', 'Who verifies dimensions, supports and loadings?', 'Building designer', 'Printed on every drawing.'],
    ['roles', 'Who seals each truss, and how?', 'Truss engineer: as an individual component', '"…based upon information provided by others."'],
    ['roles', 'Who says which webs need a CLB?', 'Truss designer / engineer (on the drawing)', ''],
    ['roles', 'Who lays out the trusses and picks the loads?', 'Truss fabricator', 'Often a co-op student.'],
    ['roles', 'Who buys and installs the bracing lumber?', 'Contractor (framer)', 'It\'s in your takeoff.'],
    ['roles', 'Who supplies the truss hangers?', 'Truss manufacturer, with the trusses', 'So they\'re not in your estimate.'],
    // estimating
    ['est', 'Plywood / OSB sheet size and area?', '4\' × 8\' = 32 sq ft', ''],
    ['est', 'H-clips per sheet (1/2" ply, trusses @ 24")?', '4', ''],
    ['est', 'H-clips per bag?', '250', 'Round bags up.'],
    ['est', 'Sheathing waste?', 'None unless told', 'Quizzes: "no waste". Building 1 added 5%.'],
    ['est', 'HST?', '13% (× 1.13)', ''],
    ['est', 'Lumber stock lengths?', '8, 10, 12, 14, 16, 18, 20\'', ''],
    ['est', 'One board foot = how many cubic inches?', '144 in³', '12" × 12" × 1".'],
    ['est', 'One foot of 2x3 in cubic inches, and in BdFt?', '72 in³ = 0.5 BdFt', '2" × 3" × 12" = 72 in³ ÷ 144 (Mark\'s board example).'],
    ['est', 'Board feet per lineal foot of 2x4?', '0.667', '2" × 4" × 12" = 96 in³ ÷ 144. (2x3 0.5 · 2x6 1 · 2x8 1.333 · 2x10 1.667 · 2x12 2)'],
    ['est', '$1234 / M BdFt = how much per board foot?', '$1.234 / BdFt', '÷ 1000 first, then × the board feet.'],
    ['est', 'Board feet per lineal foot of 2x8?', '1.333', '2" × 8" × 12" = 192 in³ ÷ 144.'],
    ['est', 'Price "per M BdFt" means?', 'per 1,000 board feet', 'So $ = bd ft × price ÷ 1000.'],
    ['est', 'Unit length base: common rafter? hip/valley?', '12" and 17"', 'Hip/valley: 12" run diagonally = 16.97" ≈ 17".'],
    ['est', 'Slope multiplier =', 'common unit length ÷ 12', '7/12 → 1.1577 · 12/12 → 1.414'],
    ['est', 'Rounding: sheets, bags, pieces, rows?', 'Always round UP', 'You can\'t buy part of a sheet.'],
    // reading
    ['read', '11-9-7 on a truss drawing means?', '11\' 9 7/16"', 'feet-inches-sixteenths = 141.44".'],
    ['read', 'Two numbers, e.g. 4-9, mean?', '4 9/16" (inches-sixteenths)', ''],
    ['read', 'DBS?', 'Diagonal Brace Spacing (max)', ''],
    ['read', 'CBF?', 'Cumulative Bracing Force (per brace)', ''],
    ['read', 'A2(7) on the layout?', '7 trusses of type A2', 'No bracket = 1.'],
    ['read', 'PLY 2 on the title block?', '2 trusses fastened into one girder', ''],
    ['read', 'Herringbone under the bottom chord?', 'Continuous bearing', 'Gable end on a wall.'],
    ['read', 'Member force "-3441 / 693"?', 'compression (−) / tension, lb', ''],
    ['read', '"DRY" lumber on the drawing?', 'Kiln dried (seasoned)', 'Plates grip dry lumber better.'],
    ['read', 'Allowable live load deflection on these drawings?', 'L/360', '30\' span → 1.00".']
  ].map(([cat, q, a, more], i) => ({ id: 'm' + i, cat, q, a, more }));

  /* ------------------------------------------------------------------ plan */
  const PLAN = [
    ['Tonight', [
      ['7:30', 'Check Quiz 2 and Quiz 3 (you did them cold). Quizzes tab → mark what you missed.', '#quiz'],
      ['8:00', 'Lessons 1–4: read a drawing, bearings, who\'s responsible, why bracing.', '#learn'],
      ['8:40', 'Lessons 5–7: which brace, girders, piggybacks & strapping.', '#learn'],
      ['9:20', 'Break, 10 minutes. Water, walk.', ''],
      ['9:30', 'Lessons 8–12: bottom chords, counting, lengths, areas, pricing.', '#learn'],
      ['10:15', 'Memorize: flashcards until every card is "Got it".', '#memo'],
      ['10:35', 'Drill → "Everything" until each topic is green (80%+).', '#drill'],
      ['11:00', 'Takeoff walkthroughs: Building 1, then Building 2.', '#takeoff'],
      ['11:30', 'Mini mock test (20 questions). Then sleep: sleep is when it sticks.', '#mock']
    ]],
    ['Tomorrow', [
      ['9:00', 'Memorize: flashcards, then the cheat sheet out loud once.', '#memo'],
      ['9:20', 'Full mock test, timed.', '#mock'],
      ['10:30', 'Drill your 3 weakest topics + the drawing questions.', '#drill'],
      ['11:30', 'Quiz 2 and Quiz 3 again, cold. Aim for 100%.', '#quiz'],
      ['12:00', 'Lunch. Light look at the cheat sheet only.', '#cheat'],
      ['1:30', 'Pack: calculator, pencils, your truss drawings and notes (if allowed, like Test 2). Arrive early.', '']
    ]]
  ];

  /* why each player owns that job: shown under every "who" answer */
  const WHY_THEM = {
    'q3-2': 'The building designer is the only one who sees the whole roof as one system. The truss engineer sees one truss at a time.',
    'c-who-seal': 'The engineer\'s calculations check that one truss, using loads, spans and supports someone else picked. Nothing beyond that truss is in them.',
    'c-who-verify': 'The fabricator picked those numbers from the plans. Only the building designer knows what the building really is and what loads it carries.',
    'c-who-lumber': 'They\'re on site framing the roof, and bracing is ordinary 2x4 that goes in as they build. The truss company only delivers trusses and hangers.',
    'c-who-clb': 'The truss design works out the force in every web of that truss, so it knows which webs are squeezed and long enough to buckle.',
    'c-who-hanger': 'Each hanger has to carry the load the truss design worked out at that connection, so the truss company picks it and ships it with the trusses.',
    's-nobody': 'The truss engineer only sees one truss, so they can\'t design bracing that ties the whole roof together. That\'s the building designer\'s job.',
    'c-who-layout': 'They turn the building plans into trusses, and the design software can\'t run without loads, so they enter them. That\'s why the building designer has to verify them.',
    'c-who-ship': 'They built the trusses, so the proof of the design (sealed drawings), the map of where each one goes (layout) and the hangers for those connections ship with them.',
    'c-who-assume': 'The truss engineer only sees one truss, so the diagonals were never theirs to design. The building designer has to, and assumed someone else had.'
  };
  Q.forEach(q => { if (WHY_THEM[q.id]) q.why += `<p class="whythem"><b>Why them:</b> ${WHY_THEM[q.id]}</p>`; });

  root.DATA = { TOPICS, REVIEW, Q, LESSONS, TAKEOFF, PLAN, MEMO, MEMO_CATS,
    QUIZZES: {
      'Quiz 2 (F26)': ['q2-1', 'q2-2', 'q2-3', 'q2-4', 'q2-5', 'q2-6', 'q2-7', 'q2-8', 'q2-9', 'q2-10', 'q2-11', 'q2-12', 'q2-13', 'q2-14', 'q2-15', 'q2-16', 'q2-17'],
      'Quiz 3 (F26)': ['q3-1', 'q3-2', 'q3-3', 'q3-4', 'q3-5', 'q3-6', 'q3-7', 'q3-8', 'q3-9', 'q3-10'],
      'Truss Quiz F25 A': ['fa-1', 'fa-2', 'fa-3', 'fa-4', 'fa-5'],
      'Truss Quiz F25 B': ['fb-1', 'fb-2', 'fb-3', 'fb-4', 'fb-5']
    } };
})(typeof window !== 'undefined' ? window : globalThis);
