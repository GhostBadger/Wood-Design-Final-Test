/* Written answers, marked like Mark: he takes any wording as long as the idea is right.
   IDEAS.grade(q, text) checks a typed answer to a multiple-choice question against the key ideas below.
   IDEAS.num(q, text) reads a typed number in any form: 4-9, 4 9/16, 4.5625, 11-9-7, 11' 9 7/16", $1,584.06.

   Each idea: [label, alternatives, contradictions, flags]
   Alternatives are separated by |. A phrase matches when its words appear in order, with up to
   2 other words in between. Plurals, -ing, -ed and small typos are ignored.
     brac*     any word starting with "brac"
     =a b      the words must sit side by side
     ^no       the answer starts with this word
     #4.5625   a number in any form; #2.5~0.01 sets the tolerance (whole numbers must match exactly)
   Contradictions use the same syntax, always side by side. One doesn't count when a word like
   "not", "no", "instead of" or "than" comes just before it in the same sentence.
   Flags: o = bonus (shown, not required); v = verdict (yes/no), counted as implied when every other
   required idea is there and nothing in the answer says the opposite. */
(function (root) {
  'use strict';

  /* ---------------- shared vocabulary ---------------- */
  const NO = '^no|^nope|^nah|not acceptable|unacceptable|not ok|not allowed|not fine|not good|no good|not correct|incorrect|wrong|not right|not safe|unsafe|not permitted|problem|issue|not adequate|inadequate|insufficient|not sufficient|cannot|cant|=can not|should not|shouldnt|must not|wont work|improper|not proper|violat*|fail*|deficien*|reject*|not to code|not up to code|need* fix*|must be fix*|has to be fix*|redo|bad|absolutely not|definitely not|of course not|not accept*|not ideal|dangerous';
  const NOT_NO = '^yes|^yeah|^yep|^yup|^ok|^sure|^fine|^acceptable|is acceptable|its acceptable|is fine|its fine|is ok|its ok|thats fine|thats ok|no problem|not a problem|not an issue|no issue|no big deal|would be fine|should be fine';
  const PROB = '^yes|^yeah|^yep|^yup|problem|issue|not ok|not acceptable|unacceptable|wrong|incorrect|not allowed|not right|improper|must be fix*|need* fix*|has to be fix*|redo|not correct|fail*|bad|not good|no good|not proper|undersized';
  const NOT_PROB = '^no|^nope|^nah|not a problem|no problem|not an issue|no issue|is fine|its fine|is ok|its ok|thats fine|thats ok|doesnt matter|does not matter|either side is fine|either way';
  const OK = '^yes|^yeah|^yep|ok|fine|acceptable|good|enough|sufficient|fits|fit|works|adequate|less than|less|smaller|under|within|plenty|wide enough|big enough|no problem';
  const NOT_OK = 'not ok|not enough|too small|too narrow|not acceptable|unacceptable|insufficient|not fine|not good|undersized|wont fit|doesnt fit|not wide enough|isnt wide enough|not big enough|isnt enough';
  const BD = 'building designer|building design*|architect|engineer of record|designer of the building|bldg designer|buildings designer|building engineer|eor';
  const FULL = 'full length|entire length|whole length|full bottom chord|entire bottom chord|whole bottom chord|fully support*|completely support*|support* fully|support* completely|all along|along the length|along its length|along the whole|along the entire|along the full|continuous*|full bearing|bear* full|bear* entire|bear* whole|bear* along|support* along|all the way|full support|end to end|no gap*|everywhere|every point|under the whole|under the entire|under its whole|whole thing|entire thing|whole way';
  const NONSTRUCT = 'not structural|non structural|nonstructural|isnt structural|not a structural|not design* to span|not design* to carry|not made to span|not built to span|not meant to span|cant span|cannot span|=can not span|no web*|isnt a truss|not a real truss|only stud*|just stud*|not engineer*|wasnt design*|not design* for';
  const SPREAD = 'same direction|same way|same side|one direction|one way|together|unison|all at once|all buckl*|all mov*|all shift*|domino*|rack*|as a unit|as one|whole row|entire row|move together|shift together|buckl* the same|anchor*|lock*|stabiliz*|hold* the clb*|keep the clb*|brac* the clb*|brac* the lateral|clb* from mov*|clb* mov*|brace* from mov*|brac* from shift*|tie* the clb*|tie* it to';
  const DIAG = 'diagonal*|=x brac*|cross brac*|dbs';
  const NARROW = 'narrow|edge|thin side|skinny|=1.5 in|=1 1/2|#1.5';
  const WIDEF = 'wide face|wide side|broad face|broad side|flat face|flat side|wider face|wider side';
  const UNDER = 'under*|bottom of the|below|beneath|bottom side|other side|lower side|bottom face|on the bottom';
  const TBRACE = '=t brac*|tbrac*|=t shap*|tee|ts|=t and i|=t or i|=i brac*|ibrac*|scab*|individual brac*';
  const LBRACE = '=l brac*|lbrac*|=l shap*|angle*|ls|=an l|=use l|=install l|=l instead';
  const MIDLEN = 'half|mid*|middle|center|1/2|#0.5';
  const V = 'v', O = 'o';

  /* ---------------- key ideas by question ---------------- */
  const BY = {
    'q2-7': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['It must sit on a wall its whole length (a gable end isn\'t structural, it can\'t span)', FULL + '|' + NONSTRUCT + '|needs a wall under|wall under|support* under|header|bear* on the wall|sit* on the wall|sit* on a wall']],
    'q2-12': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['It blocks air movement (ventilation) and access in the attic', 'air*|ventilat*|vent|breath*|moisture|condensation|mold|mould|rot|access*|get in|get into|get through|crawl*|inspect*|trap*'],
      ['Fix: strap it (2x4s @ 24" o.c.) instead', 'strap*|purlin*|2x4|lath*|furring', '', O]],
    'q2-13': [
      ['A base truss over 12\' high is too tall to ship, so the top comes separately', 'ship*|transport*|truck*|deliver*|haul*|road*|bridge*|overpass*|height limit|too tall|too high|over 12|more than 12|taller than 12|higher than 12|#12|load limit|oversize*|wide load|clearance|travel*|trailer*|move']],
    'q2-14': [
      ['Stops the braced webs from all buckling the same way (anchors the CLB)', SPREAD]],
    'q2-15': [
      ['T or I bracing (not a CLB)', TBRACE]],
    'q2-16': [
      ['So the gable end sheathing can go on (the L sits flush)', 'sheath*|plywood|osb|siding|cladding|clad*|sheet*|flush|flat|panel*|stick* out|in the way|interfer*|finish*']],
    'q2-17': [
      ['Either side', 'either side|any side|either face|any face|both side*|doesnt matter|does not matter|whichever side|either way|either one|one side or the other|inside or outside|left or right|front or back|either'],
      ['On the narrow face (edge)', NARROW, WIDEF]],
    'q3-1': [
      ['Says it is a problem (not OK)', PROB, NOT_PROB, V],
      ['4-9 = 4 9/16" needs more than the 3 1/2" a 2x4 gives', '#4.5625|#3.5|more than|bigger|larger|greater|wider|exceed*|too small|too narrow|too short|undersized|not enough|insufficient|less than|smaller|doesnt fit|wont fit|not wide enough|isnt wide enough', '=4 ft 9|=4 ft|=57 in']],
    'q3-2': [
      ['The building designer', BD]],
    'q3-3': [
      ['It drops to 1/4 of its design strength (loses 3/4)', '#0.25|quarter|fourth|=25 percent|=75 percent|=4 time*|=4 x|=lose* 3/4|=lost 3/4|=by 3/4|=a 4th', '=3 quarter*|=3 fourth*|=to 3/4|half|1/2|=no change|=to 75 percent']],
    'q3-5': [
      ['1 row', '=1 row|single row|=a row|=1 line|single line', '=2 row*|=3 row*'],
      ['0.120" × 3" nails', '#0.12~0.0005|10d|=3 in|=3 inch|=3 long|=3 nail*|common', 'spiral*|#0.122~0.0005'],
      ['@ 6" o.c.', '=6 oc|=6 in|=at 6|=every 6|=6 inch|=6 apart|=6 on center|=spac* 6|=spaced at 6', '=12 oc|=at 12|=every 12|=4 oc|=at 4|=every 4|=12 in|=4 in']],
    'q3-6': [
      ['Missing diagonal bracing', DIAG]],
    'q3-9': [
      ['Total factored load 2286 lb', '#2286'],
      ['Required bearing 0-2-8 (2 1/2")', '#2.5']],
    'q3-10': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['Hanger nails must be at least 3" long (1.5" is too short)', '#3|=3 in|=3 inch|longer|too short|not long enough|min* 3|=full length|10d'],
      ['The girder nailing (design) assumes 3" nails', 'girder|design*|assum*|engineer*|drawing|note|spec*|calculat*', '', O]],
    'dA-title': [
      ['9 trusses', '=9 truss*|=9 of|#9', '=9 ply|=9 plies'],
      ['1 ply each', '=1 ply|single ply|=ply 1|=plies 1|=ply equals 1|=1 each|single|=not a girder', '=2 ply|=2 plies|=9 ply|=9 plies']],
    'dA-bear': [
      ['Required bearing 2-5 (2 5/16")', '#2.3125'],
      ['The 2x6 wall is OK (5 1/2" is plenty)', OK, NOT_OK]],
    'dA-clb': [
      ['Web D-N', '=d n|=n d|dn|nd'],
      ['Web G-M', '=g m|=m g|gm|mg'],
      ['Max diagonal brace spacing (DBS) 20\'', '#20', '#92'],
      ['Each at mid-length', MIDLEN, '', O]],
    'dA-purlin': [
      ['Strap (purlins) across the flat top', 'strap*|purlin*|2x4|lath*|furring|batten*|top chord brac*|brac* the top|brac* top chord|lateral brac*|brac*', '=space the truss*|=truss spac*|=truss* 2 ft apart|=sheath* it|=put clb*'],
      ['@ 24" (2\') o.c.', '#24|#2|=every 2|=2 ft|=24 in']],
    'dA-bc': [
      ['Brace (strap) the bottom chord at 10\' max', '#10|=10 ft|=every 10'],
      ['…unless a rigid ceiling is applied right to it', 'ceiling|drywall|gypsum|rigid|ceil*|board|sheath*', '', O]],
    'dA6-tc': [
      ['2 rows', '=2 row*|=two row*|=double row*|=2 line*', '=1 row|=3 row*|single row'],
      ['10d (0.120" × 3") nails', '10d|#0.12~0.0005|=3 in|=3 inch|=3 nail*|common', 'spiral*|#0.122~0.0005'],
      ['@ 12" o.c.', '=12 oc|=12 in|=at 12|=every 12|=12 inch|=1 ft|=12 apart|=12 on center|=spac* 12', '=6 oc|=at 6|=every 6|=6 in|=4 oc|=at 4|=every 4|=4 in']],
    'dA6-plies': [
      ['2 plies (2 trusses fastened together)', '=2 ply|=2 plies|double|=2 truss*|=ply 2|=plies 2|=2 layer*', '=1 ply|single ply|=3 ply'],
      ['No bolts: nailed only (bolts start at 4 plies)', 'no bolt*|=nail* only|=only nail*|=just nail*|=not bolt*|=doesnt need bolt*|=dont need bolt*|=no need for bolt*|without bolt*|nail*|=4 or more|=4 plus|=4 ply', '=need* bolt*|=bolt* requir*|=requir* bolt*|=must be bolt*|=be bolt*|=is bolt*']],
    'dA6-bear': [
      ['Reaction 4722 lb', '#4722'],
      ['Needs 2-9 (2 9/16")', '#2.5625'],
      ['OK on the 2x6 (5 1/2")', OK, NOT_OK]],
    'dT1F-clb': [
      ['E-O', '=e o|=o e|eo|oe'],
      ['G-O', '=g o|=o g|og'],
      ['G-N', '=g n|=n g|gn|ng'],
      ['C-R', '=c r|=r c|cr|rc'],
      ['I-K', '=i k|=k i|ik|ki'],
      ['Each at mid-length', MIDLEN, '', O]],
    'dT3A-bolts': [
      ['Bolts through the plies', 'bolt*|a307|=a 307', '=nothing else|=nails only|=only nails|adhesive|glue*|=per web|=each web|=every web|=in the web*'],
      ['1/2" bolts in a 0.56" pre-drilled hole', '1/2|#0.5|half inch|#0.56|pre drill*|predrill*', '', O],
      ['One in each chord panel', 'panel*|each chord|every chord|per chord', '', O],
      ['Washers both sides', 'washer*', '', O]],
    'dT3A-bc': [
      ['3 rows', '=3 row*|=3 line*', '=2 row*|=1 row|single row'],
      ['0.122" × 3" spiral nails', 'spiral*|#0.122~0.0005|ring shank'],
      ['@ 4" o.c.', '=4 oc|=4 in|=at 4|=every 4|=4 inch|=4 apart|=4 on center|=spac* 4', '=12 oc|=at 12|=every 12|=6 oc|=at 6|=every 6|=6 in|=12 in']],
    'dT3A-stagger': [
      ['Offset the nails so they don\'t line up', 'offset*|stagger*|shift*|line up|lined up|in line|same line|alternat*|zig zag|zigzag|not align*|misalign*|in between|between|same spot|same place|same hole|same grain|spread*|not directly|different spot*|different place*'],
      ['…by half the nail spacing', 'half|1/2|#0.5|middle|halfway|half way|=50 percent|midway|mid way|center'],
      ['So the wood doesn\'t split along one grain line', 'split*|crack*|weak*|grain', '', O]],
    'dT3A-bear': [
      ['Needs 4-11 (4 11/16")', '#4.6875', '=4 ft 11|=4 ft'],
      ['OK on the 5-8 (5 1/2") wall', OK, NOT_OK]],
    'b1-A1': [
      ['Install L-braces instead of T-braces', LBRACE],
      ['So the gable sheathing can go on flat', 'sheath*|plywood|osb|siding|cladding|clad*|flush|flat|panel*|stick* out|in the way|interfer*']],
    'b1-cover': [
      ['Cover 90% of the web', '#90|=90 percent|#0.9|9/10', '=50 percent|=100 percent|=75 percent|middle third'],
      ['3" nails @ 6" o.c.', '=6 oc|=at 6|=every 6|=6 in|=6 inch|=6 apart|=6 on center'],
      ['On the narrow edge, one row per ply, 3" from the ends', 'per ply|each ply|every ply|narrow|edge|from the end*|from end*', '', O]],
    'b1-A2up': [
      ['Tie (anchor) the truss down to the wall', 'tie down|tie* it down|tie*|anchor*|strap*|hurricane|clip*|hold down|hold* down|connector*|fasten* to the wall|attach* to the wall|secur*|connect* to the wall|simpson|h2|toe nail*|bolt* down|nail* down', '=truss weigh*|=weigh* 534|=534 nail*|=it weigh*|=wall must hold|=wall hold*|=wall carr*|=wall support*'],
      ['…because wind can lift it (534 lb of uplift)', 'wind|uplift|lift*|pull* up|blow*|suction|upward*|#534', '', O]],
    'b1-A3': [
      ['Required bearing (8-11 / 8-12) is more than the 5 1/2" wall', '#8.6875|#8.75|more than|bigger|larger|greater|exceed*|too small|too narrow|not enough|wider than|isnt wide enough|not wide enough|undersized|less than'],
      ['The building designer must fix it', BD]],
    'b1-A3t': [
      ['2x8', '2x8', '2x4|2x6|2x10|2x12'],
      ['T-braces', '=t brac*|tbrac*|=t shap*|tee|ts|=t on']],
    'c-who-seal': [
      ['Only that one truss, as an individual component', 'individual*|=that truss|=each truss|=single truss|=1 truss|=that 1|=the truss itself|=just the truss|=only the truss|=truss only|component|=this truss|=the truss design|=design of the truss|=that specific|=that particular', '=whole roof|=entire roof|=roof system|=whole building|=entire building|=all the truss*|=whole system|=entire system|=the bracing|=the install*'],
      ['Based on information provided by others', 'provid*|given|others|info*|supplied|assum*|input*', '', O]],
    'c-who-verify': [['The building designer', BD]],
    'c-who-layout': [['The truss fabricator', 'fabricat*|=truss tech*|=co op|=coop|=truss company|=truss plant|=truss shop|=truss supplier', BD + '|contractor|framer*|inspector|=the municipality|=the city']],
    'c-who-ship': [['Sealed truss drawings, the layout plan and the hangers', 'drawing*|layout*|hanger*|=truss design*|=sealed drawing*|=the seals', '=bracing lumber|=the lumber|=clb|=clbs|strapping|=bracing design|=nothing else|=whole roof']],
    'c-who-assume': [['Building engineers assumed the truss engineer had designed it', 'assum*|=thought the truss|=left it to|=expected the truss|=relied on the truss|=truss engineer would|=truss engineer did|=truss engineer had|=each thought|=everyone thought|=nobody did|=no one did|=fell through|=nobody designed|=no one designed|=not designed|=never designed|=nobody specified|=no one specified', 'plate*|rust*|=wrong nail*|=too heavy|overload*']],
    'c-who-lumber': [['The contractor (framer)', 'contractor|framer*|builder|gc|=general contractor|=framing crew|installer|carpenter*|erector*|=the crew|=site crew|=the trades']],
    'c-who-clb': [['The truss designer / engineer (on each truss drawing)', 'truss designer|truss engineer|truss design*|=the engineer|truss drawing*|truss company|truss tech*|designer of the truss|engineer of the truss|truss manufacturer|truss fabricator']],
    'c-who-hanger': [
      ['The truss manufacturer, with the trusses', 'manufactur*|truss company|truss supplier|truss plant|fabricator|=with the truss*|=come with|=comes with|truss package|=supplied with|truss maker|truss yard|supplier'],
      ['So you don\'t price them in the takeoff', '=dont price|=not price|=no price|=dont count|exclud*|=not includ*|=dont includ*|=not in the quote|=dont quote|=dont buy|=no cost|=not part of|=leave them out|=leave out', '', O]],
    'c-tvsclb': [
      ['Says no', NO + '|=not without|=only if|=only after', NOT_NO, V],
      ['Why: a T is weaker than a CLB, so the truss must be redesigned and resealed first', 'weaker|=not as strong|=less strong|=not strong enough|=clb* are stronger|=clb* is stronger|=stronger than a t|redesign*|reseal*|=re seal*|=re design*|=re engineer*|engineer*|=new drawing|=truss designer|approv*|=re run|rerun|=sign off|stamp*|revis*|=truss company', '=t brac* are stronger|=t brac* is stronger|=t is stronger|=t are stronger|=ts are stronger']],
    'c-cover': [['90% of the web', '#90|#0.9|=90 percent|9/10|=most of the web|=almost all|=nearly all|=almost the full|=nearly the full|=almost the whole|=nearly the whole', '#50|#75|#100|#0.5|#0.75']],
    'c-hip': [['A T-brace on each web (no two hip trusses are alike, so no CLB)', TBRACE]],
    'c-19': [
      ['A CLB across all 19', 'clb*|=continuous lateral|=continuous brac*|continuous|=lateral brac* across|=across all', '=separate t|=individual t|=t brac* on each|=l brac*'],
      ['…with diagonals @ 20\' o.c.', DIAG + '|#20']],
    'c-4x': [['4 times stronger', '#4|=4 x|=4 time*|quadrupl*|=400 percent']],
    'c-9x': [['9 times stronger', '#9|=9 x|=9 time*|=900 percent']],
    'c-shape': [['An S (two half-waves)', '^s|=s|=an s|=s shape*|=s curve|=s-shape|=shaped like an s|=like an s|=into an s|=two half wave*|=2 half wave*|=double curve|=two curves|=2 curves|=two bows|=2 bows', '=smaller c|=a c|=c shape|=straight|=a w|=w shape|=three half wave*|=3 half wave*']],
    'c-buckle': [['Long, thin and squeezed (in compression)', 'compress*|squeez*|=pushed|crush*|=long and thin|=long thin|slender|=pushing', '=in tension|=pulled|=pull|=tension|plate*|=too small']],
    'c-lean': [['The webs can all lean the same way together (nothing anchors the row)', SPREAD + '|=all lean|=lean together|=lean the same|=whole row|=entire row|=all move|=move together', '=too much weight|=heavier|=only work|=bottom chords only|=alone are enough|=cant buckle|=are enough']],
    'c-plies': [['4 or more plies', '#4']],
    'c-side5': [['5 plies', '#5']],
    'c-top10': [['10 plies', '#10']],
    'c-washers': [
      ['1 nut', 'nut*', '=2 nut*'],
      ['2 washers (one each side)', '=2 washer*|=washer* both side*|=washer* on both|=washer* each side|=washer* on each|=pair of washer*|=double washer*|=washer* either side|=washer* on either', '=1 washer|=a washer']],
    'c-knife': [
      ['Slide a long knife (blade) between the plies', 'knife|blade|saw*|hacksaw|probe|feeler|slide*|insert*|=between the plies|=between plies|putty|spatula|sawzall|reciprocat*|=thin metal|=metal strip|wire'],
      ['You should hit lots of nails', 'hit*|feel*|resist*|stop*|catch*|=find nail*|=lots of nail*|touch*', '', O]],
    'c-pigwhy': [
      ['It is the top chord bracing (purlins) for the base trusses', '=top chord brac*|=top chord|=top brac*|purlin*|=chord brac*|=brac* the top', '=bottom chord|=web brac*'],
      ['So don\'t count it twice', 'twice|double|again|=only once|=count once|=same lumber', '', O]],
    'c-pigunder': [
      ['On the underside of the flat top chords', UNDER, '=on top of|=on top|=over the strap*|=above the strap*'],
      ['So the piggybacks sit flat', 'flat|sit*|level|flush|bear*|clear|interfer*|=in the way|room|gap*|rock*', '', O]],
    'c-pigstud': [['No sheathing to carry (a piggyback isn\'t a gable end)', 'sheath*|gable*|plywood|siding|cladding|osb|exterior|exposed|=nothing to support|=nothing to carry|=nothing attached|=nothing to nail|=no load|clad*|finish*|interior|inside|hidden|=not seen|enclosed']],
    'c-three': [
      ['Compression webs', 'web*'],
      ['Top chords (not sheathed)', '=top chord*|=top'],
      ['Bottom chords (cantilevered)', '=bottom chord*|=bottom|cantilever*']],
    'c-reversal': [
      ['The bottom chord goes into compression', 'compress*|compression|push*|squeez*|squish*'],
      ['…when it is normally in tension', 'tension|pull*|stretch*', '', O],
      ['…from a cantilever or wind uplift', 'cantilever*|uplift|wind|overhang*|lift*', '', O],
      ['…so it must be braced', 'brac*|clb*|strap*|support*', '', O]],
    'c-ceil': [['None: the rigid ceiling (drywall) braces it', 'none|nothing|=no brac*|=no extra|=not need*|=dont need*|=doesnt need*|=no additional|=no strap*|=not required|=no need|=no other|ceiling|drywall|rigid|gypsum|=already brac*', '=strap* at|=strap* every|=needs strap*|=need strap*|=requires strap*|=clb at|=add a clb|=diagonals only|=at 6.25|=every 6.25']],
    'c-layout': [['7 trusses of type A2', '#7|=7 truss*|=7 of|qty|quantity|=number of truss*|=how many', '=7 ply|=7 plies|=7 ft|=7 high|=7 tall|=page 7|=drawing 7|=sheet 7']],
    'c-herring': [['Continuous bearing: it sits on a wall its full length (gable end)', FULL + '|=bear* on a wall|=sits on a wall|=on a wall|=along the wall|=bearing wall|gable*|=wall under|=supported along']],
    'c-force': [
      ['First number (−): max compression', 'compress*|compression|push*'],
      ['Second number: max tension', 'tension|pull*|stretch*'],
      ['Both are forces in lb', 'lb|force*|load*', '', O]],
    'c-dbs': [
      ['DBS = Diagonal Brace Spacing', '=diagonal brac* spac*|=diagonal spac*|=diagonal brac*'],
      ['CBF = Cumulative Bracing Force', 'cumulative|cumulat*|accumulat*|=total force|=brac* force|=combined force']],
    'c-2x6w': [['0-5-8', '0-5-8|5-8|#5.5', '0-6-0|0-3-8|5-8-0|6-0']],
    'c-hangerpick': [
      ['The factored reaction (load)', 'reaction*|load*|force*|factored|lb|weight'],
      ['The required bearing (min. seat size)', 'bearing|seat*|width']],
    'c-valley-sheath': [['They cancel out: ignore both and use the full roof area', 'cancel*|offset*|=even out|=evens out|balanc*|=same area|equal*|wash*|=full roof|=whole roof|=entire roof|ignor*|=full area|=whole area|=total roof|=dont subtract|=no subtract*|=net zero|=zero sum|=nets out|=dont add|=same amount', '=subtract the valley|=subtract* it|=add the valley|=add 10|=10 percent|=add waste']],
    'c-hclip': [['4 per sheet', '#4']],
    'c-ridge2': [['2" deeper than the rafters (2x10 for 2x8)', 'deeper|bigger|larger|wider|taller|=1 size up|=size up|=1 size|2x10|=2 in more|=2 more|=next size|=step up', '=same size|=same depth|smaller|shallower|=always 2x12']],
    'c-lookout': [['14 1/2" (16" − 1 1/2")', '#14.5']],
    's-nodiag': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['Diagonals are still required (at the DBS, 20\')', DIAG + '|#20'],
      ['Without them the braced webs can all buckle the same way', SPREAD + '|buckl*|collaps*', '', O]],
    's-wideface': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['Lateral braces go on the narrow face (either side)', NARROW, '=wide face is fine|=either face is fine|=wide is fine|=wide face is ok']],
    's-onenail': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['A 2x4 brace needs 2 nails at each web', '#2|=2 nail*|=2 per|=double nail*|=another nail|=more nail*|=second nail', '=4 nail*'],
      ['0.122" × 3" spiral nails', 'spiral*|#0.122~0.0005', '', O]],
    's-gablet': [
      ['L-braces', LBRACE],
      ['…flush with the face so the sheathing fits', 'flush|flat|sheath*|plywood|osb|siding|=out of the way', '', O]],
    's-half': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['T and L braces must cover 90% of the web', '#90|=90 percent|#0.9|9/10|=most of the web|=almost all|=nearly all|=almost the full|=nearly the full|=almost the whole|=nearly the whole|=almost the entire|=nearly the entire', '=100 percent|=half is fine|=half is enough|=50 percent is fine|=50 percent is enough']],
    's-2ident': [
      ['T (or I) bracing', TBRACE],
      ['Fewer than 3 in a row can\'t take a CLB', '#3|=less than 3|=fewer than 3|=3 or more|=need 3|=only 2|=not enough truss*|=at least 3|=minimum 3', '', O],
      ['The truss gets re-run and resealed for T', 'reseal*|=re seal*|redesign*|=re run|rerun|engineer*|=re design*|=new drawing|revis*|=truss designer', '', O]],
    's-nobolts': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['4+ plies also need bolts', 'bolt*|a307', '=per web|=each web|=every web|=in the web*'],
      ['1/2" bolts in each chord panel, washers both sides', 'panel*|washer*|1/2|#0.5|=each chord|=every chord', '', O]],
    's-6ply': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['A side-loaded girder is limited to 5 plies', '#5|=max 5|=maximum 5|=limit* 5|=5 max']],
    's-outer': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['Every ply gets the full nailing, one ply at a time', '=every ply|=each ply|=all ply|=all plies|=all the plies|=each layer|=every layer|=1 at a time|=ply by ply|=each 1|individual*|=each truss|=every truss|=all truss*|middle|center|inner|inside|=full nailing|schedule|=all the way through|=all 3|=through all']],
    's-nostrap': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['The flat tops must be strapped @ 24" o.c. (top chord bracing)', 'strap*|purlin*|#24|#2|=24 in|=2 ft|brac*|lateral*'],
      ['The piggybacks bear on (sit on) that strapping', 'bear*|sit*|=rest on|support*|attach*|=on top of', '', O]],
    's-diagtop': [
      ['Says it is a problem', PROB, NOT_PROB, V],
      ['They go on the underside of the flat tops', UNDER],
      ['…so the piggybacks sit flat', 'flat|sit*|level|flush|bear*|interfer*|=in the way|uneven|rock*|gap*|wobbl*', '', O]],
    's-gap': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['It must be supported along the whole bottom chord: a gable end isn\'t structural, it can\'t span the opening (add a header)', FULL + '|' + NONSTRUCT + '|header|lintel|beam|post*|=support* under|=wall under|=needs support|=need support|=bear* on|=sit* on']],
    's-whse': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['With no rigid ceiling the bottom chords must be braced (strapped)', 'strap*|brac*|purlin*|lateral*|=10 ft|#10', '=every 2|=2 ft|=at 2|=24 in|=every 24|=no brac* need*|=dont need brac*|=never need*|=doesnt need brac*|=not need brac*'],
      ['…at 10\' max', '#10', '', O]],
    's-cantnb': [
      ['Says it is a problem', PROB, NOT_PROB, V],
      ['The cantilevered bottom chord goes into compression (stress reversal)', 'compress*|compression|reversal|revers*|push*|buckl*|=no longer in tension|=not in tension'],
      ['…so it needs CLBs + diagonals', 'clb*|=continuous lateral|diagonal*|brac*|strap*', '', O]],
    's-nobody': [['The building designer', BD]],
    's-snow': [['Diagonal bracing on the CLBs', DIAG]],
    's-12bear': [
      ['Says it is not acceptable', NO, NOT_NO, V],
      ['3-12 = 3 3/4" is more than the 3 1/2" a 2x4 gives', '#3.75|#3.5|=more than|bigger|larger|greater|exceed*|=too small|=too narrow|=too short|undersized|=not enough|insufficient|wider|=doesnt fit|=wont fit|=not wide enough|=isnt wide enough|=less than', '=3 ft 12|=3 ft|=is 12 in']],
    's-sheathe': [['131: always round sheets up', '#131', '#130|#137']]
  };

  /* Generated questions get their ideas from their plan */
  function forQ(q) {
    if (q.id && BY[q.id]) return BY[q.id];
    const p = q.plan;
    if (q.type === 'mc' && p && p.k === 'heel' && p.req) {
      const ok = q.ans === 0, w = p.wall === '2x4' ? 3.5 : 5.5, ws = p.wall === '2x4' ? '3 1/2"' : '5 1/2"';
      const [a, b] = p.req.split('-').map(Number), req = a + b / 16;
      const words = root.TG ? root.TG.dimWords(p.req) : p.req;
      return ok ? [
        ['Says it is OK: the wall is wide enough', OK, NOT_OK],
        [`${p.req} = ${words}, less than the ${ws} a ${p.wall} gives`, `#${req}|#${w}`, '', O]
      ] : [
        ['Says it is not OK: the bearing is undersized', NO + '|too small|too narrow|undersized|not enough|not wide enough|isnt wide enough|wont fit|doesnt fit|more than|bigger|larger|greater|exceed*', '^yes|=is ok|=its ok|=is fine|=its fine|=fits|=wide enough|=is enough', V],
        [`${p.req} = ${words}, more than the ${ws} a ${p.wall} gives`, `#${req}|#${w}`, '', O]
      ];
    }
    if (q.type === 'mc' && p && p.k === 'heel' && p.ask === 'notation') {
      const r = p.wall === '2x4' ? ['0-3-8', '3-8', 3.5] : ['0-5-8', '5-8', 5.5];
      return [[r[0], `${r[0]}|${r[1]}|#${r[2]}`, p.wall === '2x4' ? '0-5-8|0-4-0|0-6-0' : '0-3-8|0-4-0|0-6-0']];
    }
    return null;
  }

  /* ---------------- text → tokens ---------------- */
  const NUMW = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, twenty: 20, thirty: 30, forty: 40, fifty: 50, hundred: 100 };
  const SYN = { okay: 'ok', alright: 'ok', feet: 'ft', foot: 'ft', lbs: 'lb', pounds: 'lb', pound: 'lb', inches: 'inch', centre: 'center', diags: 'diagonal', diag: 'diagonal', thru: 'through', reqd: 'required', reqrd: 'required', req: 'required', brg: 'bearing', bldg: 'building', mfr: 'manufacturer', mfg: 'manufacturer', engr: 'engineer', plys: 'plies' };
  const NEG = new Set(['not', 'no', 'never', 'isnt', 'arent', 'wasnt', 'werent', 'nor', 'instead', 'rather', 'without', 'dont', 'doesnt', 'didnt', 'cant', 'cannot', 'wont', 'shouldnt', 'avoid', 'except', 'neither', 'than', 'vs', 'versus', 'nothing', 'unlike']);
  const STAR = 'qzx';

  function stem(w) {
    if (w.length <= 3) return w;
    let s = w, cut = false;
    if (s.endsWith('ies') && s.length > 4) s = s.slice(0, -3) + 'y';
    else if (s.endsWith('sses')) s = s.slice(0, -2);
    else if (s.endsWith('s') && !/(ss|us|is)$/.test(s)) { s = s.slice(0, -1); cut = true; }
    if (s.length > 5 && s.endsWith('ing')) { s = s.slice(0, -3); cut = true; }
    else if (s.length > 4 && s.endsWith('ed')) { s = s.slice(0, -2); cut = true; }
    else if (s.length > 4 && s.endsWith('ly')) { s = s.slice(0, -2); cut = true; }
    if (cut && /([b-df-hj-np-tv-z])\1$/.test(s) && !/(ll|ss|ff|zz)$/.test(s)) s = s.slice(0, -1);
    if (s.length > 3 && s.endsWith('e')) s = s.slice(0, -1);
    return s;
  }
  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  function prep(s, pat) {
    let x = ' ' + String(s).toLowerCase() + ' ';
    if (pat) x = x.replace(/\*/g, STAR);
    return x
      .replace(/[‘’′`´]/g, "'").replace(/[“”″]/g, '"').replace(/''/g, '"')
      .replace(/[–—−]/g, '-').replace(/[×✕]/g, ' x ')
      .replace(/([a-z])'([a-z])/g, '$1$2').replace(/(\d)'s\b/g, '$1s')
      .replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/\b(\d{1,2})\s*x\s*(\d{1,2})\b(?![./\d])/g, '$1x$2')
      .replace(/(\d)\s*'/g, '$1 ft ').replace(/(\d)\s*"/g, '$1 in ')
      .replace(/\bb\/c\b/g, ' because ').replace(/\bw\//g, ' with ')
      .replace(/\bo\s*[./]\s*c\b\.?/g, ' oc ').replace(/\bbc\b/g, ' bottom chord ').replace(/\btc\b/g, ' top chord ')
      .replace(/@/g, ' at ').replace(/>=?/g, ' greater ').replace(/<=?/g, ' less ').replace(/%/g, ' percent ')
      .replace(/&/g, ' and ').replace(/\+/g, ' plus ').replace(/=/g, ' equals ').replace(/\$/g, ' ')
      .replace(/(\d)-(\d+\/\d+)/g, '$1 $2')
      .replace(/([a-z])[-/](?=[a-z])/g, '$1 ').replace(/(\d)-(?=[a-z])/g, '$1 ').replace(/([a-z])-(?=\d)/g, '$1 ');
  }
  function tokens(s, pat) {
    const x = prep(s, pat).replace(/(\d)\.(\d)/g, '$1ǂ$2').replace(/(^|[^\d])\.(\d)/g, '$1ǂ$2');
    const out = [];
    x.split(/[.;!?,:()[\]{}]+|\bbut\b|\bbecause\b|\bsince\b|\bso\b|\bhowever\b/).forEach((c, ci) => {
      (c.match(/\d+x\d+|\d+(?:-\d+){1,2}|\d+\/\d+|\d*ǂ\d+|\d+|[a-z]+/g) || []).forEach(r0 => {
        const raw = r0.replace('ǂ', '.');
        let t = raw, k = 'w';
        if (pat && raw.endsWith(STAR)) { out.push({ raw: raw.slice(0, -3), t: raw.slice(0, -3), k: 'pre', c: ci }); return; }
        if (/^\d+x\d+$/.test(raw)) k = 'lum';
        else if (/^\d*\.?\d+$/.test(raw)) { k = 'n'; t = String(parseFloat(raw)); }
        else if (/^\d+(?:-\d+){1,2}$/.test(raw)) k = 'dash';
        else if (/^\d+\/\d+$/.test(raw)) k = 'frac';
        else if (NUMW[raw] != null) { k = 'n'; t = String(NUMW[raw]); }
        else t = stem(SYN[raw] || raw);
        out.push({ raw, t, k, c: ci });
      });
    });
    return out;
  }

  /* Every way a number in the answer can be read: {i: token index, v, how, src} */
  const fr = r => { const [p, q] = r.split('/').map(Number); return q ? p / q : NaN; };
  function numbers(tk) {
    const out = [];
    const add = (i, v, how, src) => { if (Number.isFinite(v)) out.push({ i, v, how, src }); };
    for (let i = 0; i < tk.length; i++) {
      const a = tk[i];
      if (a.k === 'n') {
        let w = parseFloat(a.t), j = i + 1, src = a.raw;
        add(i, w, 'plain', src);
        if (tk[j] && tk[j].k === 'frac') { w += fr(tk[j].raw); src += ' ' + tk[j].raw; add(i, w, 'mixed', src); j++; }
        const u = tk[j];
        if (u && u.t === 'ft') {
          add(i, w * 12, 'ft→in', src + "'");
          const b = tk[j + 1];
          if (b && (b.k === 'n' || b.k === 'frac')) {
            let inch = b.k === 'n' ? parseFloat(b.t) : fr(b.raw), s2 = src + "' " + b.raw;
            if (b.k === 'n' && tk[j + 2] && tk[j + 2].k === 'frac') { inch += fr(tk[j + 2].raw); s2 += ' ' + tk[j + 2].raw; }
            add(i, w * 12 + inch, 'ft-in→in', s2 + '"'); add(i, w + inch / 12, 'ft-in→ft', s2 + '"');
          }
        } else if (u && (u.t === 'in' || u.t === 'inch')) add(i, w / 12, 'in→ft', src + '"');
        else if (u && u.raw === 'percent') add(i, w / 100, '%', src + '%');
      } else if (a.k === 'dash') {
        const p = a.raw.split('-').map(Number);
        if (p.length === 3) { const inch = p[0] * 12 + p[1] + p[2] / 16; add(i, inch, 'ft-in-16', a.raw); add(i, inch / 12, 'ft-in-16→ft', a.raw); }
        else { add(i, p[0] + p[1] / 16, 'in-16', a.raw); add(i, p[0] * 12 + p[1], 'ft-in→in', a.raw); add(i, p[0] + p[1] / 12, 'ft-in→ft', a.raw); }
      } else if (a.k === 'frac') {
        if (!(i > 0 && tk[i - 1].k === 'n')) add(i, fr(a.raw), 'frac', a.raw);
      } else if (a.k === 'w') {
        if (a.raw === 'half') add(i, 0.5, 'word', a.raw);
        else if (a.raw === 'quarter' || a.raw === 'quarters' || a.raw === 'fourth') add(i, 0.25, 'word', a.raw);
      }
    }
    return out;
  }

  /* ---------------- matching ---------------- */
  function eq(p, a) {
    if (p.k === 'pre') return a.k === 'w' && (a.raw.startsWith(p.t) || a.t.startsWith(p.t));
    if (p.k === 'n' || a.k === 'n') return p.k === a.k && parseFloat(p.t) === parseFloat(a.t);
    if (p.k !== 'w' || a.k !== 'w') return p.raw === a.raw;
    if (p.t === a.t) return true;
    const m = Math.min(p.t.length, a.t.length);
    return m >= 5 && lev(p.t, a.t) <= (m >= 8 ? 2 : 1);
  }
  const CACHE = new Map();
  function compile(alt) {
    if (CACHE.has(alt)) return CACHE.get(alt);
    let s = alt.trim(), c = null;
    if (s[0] === '#') {
      const [a, b] = s.slice(1).split('~'), v = parseFloat(a);
      c = { num: v, tol: b != null ? parseFloat(b) : (Number.isInteger(v) ? 1e-9 : Math.max(0.002 * Math.abs(v), 0.006)) };
    } else if (s) {
      const anchor = s[0] === '^'; if (anchor) s = s.slice(1);
      const strict = s[0] === '='; if (strict) s = s.slice(1);
      const pt = tokens(s, true);
      if (pt.length) c = { pt, anchor, strict };
    }
    CACHE.set(alt, c);
    return c;
  }
  function starts(tk, c, gap) {
    const res = [];
    for (let s = 0; s < tk.length; s++) {
      if (c.anchor && s > 0) break;
      if (!eq(c.pt[0], tk[s])) continue;
      let pos = s, ok = true;
      for (let j = 1; j < c.pt.length && ok; j++) {
        let f = -1;
        for (let x = pos + 1; x <= Math.min(tk.length - 1, pos + 1 + gap); x++) if (eq(c.pt[j], tk[x])) { f = x; break; }
        if (f < 0) ok = false; else pos = f;
      }
      if (ok) res.push(s);
    }
    return res;
  }
  function negated(tk, i) {
    for (let k = i - 1; k >= Math.max(0, i - 3); k--) { if (tk[k].c !== tk[i].c) break; if (NEG.has(tk[k].raw)) return true; }
    return false;
  }
  function has(tk, nums, list, contra) {
    for (const alt of list.split('|')) {
      const c = compile(alt); if (!c) continue;
      if (c.num != null) {
        if (nums.some(n => Math.abs(n.v - c.num) <= c.tol && (!contra || !negated(tk, n.i)))) return true;
      } else {
        const st = starts(tk, c, contra || c.strict ? 0 : 2);
        if (contra ? st.some(s => !negated(tk, s)) : st.length) return true;
      }
    }
    return false;
  }

  /* ---------------- grading ---------------- */
  function grade(q, text) {
    const list = forQ(q); if (!list) return null;
    const tk = tokens(text), nums = numbers(tk);
    const items = list.map(([l, a, n, f]) => {
      const hit = has(tk, nums, a, false), bad = !!n && has(tk, nums, n, true);
      return { l, hit, bad, ok: hit && !bad, opt: (f || '').includes('o'), v: (f || '').includes('v') };
    });
    const req = items.filter(x => !x.opt), core = req.filter(x => !x.v);
    if (core.length && core.every(x => x.ok)) items.forEach(x => { if (x.v && !x.ok && !x.bad) { x.ok = true; x.implied = true; } });
    const got = req.filter(x => x.ok).length;
    return { items, got, need: req.length, ok: req.length > 0 && got === req.length };
  }

  const STRICT = new Set(['q3-4', 'dA-span', 'c-dim2']);
  const LEN = new Set(['in', 'ft']);
  function num(q, text) {
    const all = numbers(tokens(text));
    if (!all.length) return { ok: false, none: true };
    const strict = STRICT.has(q.id) || (q.plan && q.plan.k === 'dimread');
    const at = [...new Set(all.map(n => n.i))], use = at.length > 3 ? [at[0], at[at.length - 1]] : at;
    const cands = all.filter(n => use.includes(n.i) && (!strict || n.how === 'plain'));
    const tol = (q.tol || 0) + 1e-9;
    let hit = cands.find(n => Math.abs(n.v - q.ans) <= tol), close = false;
    if (!hit && !strict && LEN.has(q.unit) && !/decimal/i.test(q.q)) {
      const slack = Math.max(tol, 0.001 * Math.abs(q.ans));
      hit = cands.find(n => Math.abs(n.v - q.ans) <= slack); close = !!hit;
    }
    const first = all.find(n => n.i === use[0]);
    const read = hit || (strict ? all.find(n => n.how === 'plain') : null) || first;
    return { ok: !!hit, close, read, strict };
  }

  root.IDEAS = { forQ, grade, num, tokens, numbers, BY };
})(typeof window !== 'undefined' ? window : globalThis);
