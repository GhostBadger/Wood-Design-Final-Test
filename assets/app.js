/* Truss Test Lab: router, lessons, drill engine, quizzes, mock test, cheat sheet. */
(function () {
  'use strict';
  const D = window.DATA, TG = window.TG, F = window.FIGS;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const QBY = Object.fromEntries(D.Q.map(q => [q.id, q]));
  const app = $('#app');

  /* ---------------- storage (per device) ---------------- */
  const KEY = 'truss-test-lab-v1';
  let ST = { stats: {}, seen: {}, plan: {}, lessons: {}, best: {} };
  try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) ST = Object.assign(ST, s); } catch (e) { /* private mode */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } };
  function record(q, ok) {
    const t = q.topic; ST.stats[t] = ST.stats[t] || { r: 0, w: 0, recent: [] };
    const s = ST.stats[t]; ok ? s.r++ : s.w++; s.recent = (s.recent || []).concat(ok ? 1 : 0).slice(-10);
    if (q.id) { const z = ST.seen[q.id] = ST.seen[q.id] || { r: 0, w: 0 }; ok ? z.r++ : z.w++; z.last = ok ? 1 : 0; }
    save();
  }
  /* "Count it" override: move one answer from wrong to right (or back) */
  function flip(q, from, to) {
    if (from === to) return;
    const s = ST.stats[q.topic];
    if (s) { if (to) { s.r++; s.w = Math.max(0, s.w - 1); } else { s.w++; s.r = Math.max(0, s.r - 1); } const rc = s.recent || [], k = rc.lastIndexOf(from ? 1 : 0); if (k >= 0) rc[k] = to ? 1 : 0; }
    const z = q.id && ST.seen[q.id];
    if (z) { if (to) { z.r++; z.w = Math.max(0, z.w - 1); } else { z.w++; z.r = Math.max(0, z.r - 1); } z.last = to ? 1 : 0; }
    save();
  }
  const pct = t => { const s = ST.stats[t]; if (!s || !s.recent || !s.recent.length) return null; return Math.round(100 * s.recent.reduce((a, b) => a + b, 0) / s.recent.length); };

  /* ---------------- figures ---------------- */
  function fig(f) { if (!f) return ''; const [k, ...a] = Array.isArray(f) ? f : [f]; return F[k] ? `<div class="fig">${F[k](...a)}</div>` : ''; }
  function fillUnitTable(el) {
    const t = $('#unittable', el); if (!t) return;
    let h = '<table class="mini"><tr><th>Pitch</th><th>Common</th><th>Hip / valley</th><th>Multiplier</th></tr>';
    for (let r = 3; r <= 12; r++) h += `<tr${r === 7 || r === 8 ? ' class="hl"' : ''}><td>${r}/12</td><td>${TG.unitCommon(r).toFixed(2)}"</td><td>${TG.unitHip(r).toFixed(2)}"</td><td>${TG.mult(r).toFixed(4)}</td></tr>`;
    t.innerHTML = h + '</table>';
  }

  /* ---------------- answer checking (assets/ideas.js does the reading) ---------------- */
  const IDE = window.IDEAS;
  const ansText = q => q.type === 'mc' ? q.choices[q.ans] : (q.unit === '$' ? TG.money(q.ans) : `${TG.fmt(q.ans, 3)} ${q.unit || ''}`);
  const valText = (q, v) => q.unit === '$' ? TG.money(v) : `${TG.fmt(v, 4)} ${q.unit || ''}`.trim();
  const FORMS = ['ft-in-16', 'in-16', 'ft-in→in', 'mixed', 'frac'];
  function numNote(q, r) {
    if (!r) return '';
    if (r.none) return 'No number found in your answer.';
    if (r.ok && r.close) return `Close enough: the key says <b>${ansText(q)}</b>. On paper, give the same decimals as the question asks.`;
    if (!r.ok && r.strict && r.read && FORMS.includes(r.read.how)) return `This one wants the conversion done: write it in decimal ${q.unit === 'ft' ? 'feet' : 'inches'}.`;
    if (r.read && r.read.how !== 'plain') return `Read “${esc(r.read.src)}” as <b>${valText(q, r.read.v)}</b>.`;
    return '';
  }
  /* The result block under an answer: verdict, Mark's key ideas, the "count it" override */
  function resultHtml(q, st) {
    if (st.mode === 'mc') return `<div class="verdict ${st.ok ? 'good' : 'bad'}">${st.ok ? '✓ Right' : '✗ Not quite'}${st.ok ? '' : ` · answer: <b>${ansText(q)}</b>`}</div>`;
    const fb = st.ok ? `<button class="btn small ghost flip" type="button" data-f="0">Not what I meant: count it wrong</button>`
      : `<button class="btn small flip" type="button" data-f="1">${st.mode === 'num' ? 'My answer means the same thing: count it ✓' : 'I said the same thing: count it ✓'}</button>`;
    if (st.mode === 'num') {
      const note = numNote(q, st.res);
      return `<div class="verdict ${st.ok ? 'good' : 'bad'}">${st.ok ? (st.flipped ? '✓ Counted right' : '✓ Right') : '✗ Not quite'}${st.ok && !st.flipped ? '' : ` · answer: <b>${ansText(q)}</b>`}</div>${note ? `<div class="readas">${note}</div>` : ''}<div class="ovr">${fb}</div>`;
    }
    const r = st.res;
    const v = st.flipped ? (st.ok ? ['good', '✓ Counted right'] : ['bad', '✗ Counted wrong']) : !r ? ['bad', 'Check yours against Mark\'s answer'] : r.ok ? ['good', '✓ Right: you got the key ideas'] : r.got ? ['half', `½ Half there: ${r.got} of ${r.need} key ideas`] : ['bad', '✗ Not quite'];
    const list = r ? `<div class="ideas"><div class="ih">What Mark looks for</div><ul>${r.items.map(x => `<li class="${x.ok ? 'hit' : 'miss'}${x.opt ? ' opt' : ''}"><span class="mk">${x.ok ? '✓' : x.opt ? '–' : '✗'}</span><span>${x.opt ? '<i>Bonus:</i> ' : ''}${esc(x.l)}${x.implied ? ' <small>(implied)</small>' : ''}${x.bad ? ' <small>(your answer says the opposite)</small>' : ''}</span></li>`).join('')}</ul></div>` : '';
    return `<div class="verdict ${v[0]}">${v[1]}</div>${list}<div class="markans"><b>Mark's answer</b>${q.choices[q.ans]}</div><div class="ovr">${fb}</div>`;
  }
  function paintRes(box, q, st, onFlip) {
    box.innerHTML = resultHtml(q, st);
    $$('.flip', box).forEach(b => b.onclick = () => {
      const nv = b.dataset.f === '1'; if (nv === st.ok) return;
      flip(q, st.ok, nv); st.ok = nv; st.flipped = true;
      paintRes(box, q, st, onFlip); if (onFlip) onFlip(nv);
    });
  }
  const modeToggle = (typed, big) => `<div class="amode${big ? ' big' : ''}" role="group" aria-label="How to answer"><button type="button" data-m="mc" aria-pressed="${!typed}">Choices</button><button type="button" data-m="type" aria-pressed="${typed}">Type it</button></div>`;

  /* Mark-style drawing for a question */
  function cadHtml(q) { if (!q.plan || !window.DRAW) return ''; const d = window.DRAW.render(q.plan); if (!d) return ''; const can = window.STEPS && window.STEPS.has(q.plan); return `<figure class="cad" title="Tap to enlarge">${d.svg}<figcaption><span>Tap the drawing to enlarge</span>${can ? '<button class="stepcap" type="button">▶ Show me the steps</button>' : ''}</figcaption></figure>`; }
  document.addEventListener('click', e => {
    const f = e.target.closest('.cad'); if (!f || e.target.closest('.zoomer') || f.classList.contains('stepping')) return;
    const z = document.createElement('div'); z.className = 'zoomer'; z.innerHTML = `<button class="btn" id="zx">Close ✕</button><div class="zin">${f.querySelector('svg').outerHTML}</div>`;
    document.body.appendChild(z); document.body.style.overflow = 'hidden';
    const close = () => { z.remove(); document.body.style.overflow = ''; };
    z.querySelector('#zx').onclick = close; z.addEventListener('click', ev => { if (ev.target === z) close(); });
  });
  /* Step-through on the question's drawing */
  function stepMode(el, q) {
    const b = window.STEPS.build(q.plan); if (!b) return;
    const figEl = $('.cad', el); if (!figEl) return;
    figEl.innerHTML = b.svg; figEl.classList.add('stepping');
    const svgEl = figEl.querySelector('svg');
    svgEl.insertAdjacentHTML('beforeend', b.steps.map((st, i) => `<g class="st" data-s="${i + 1}">${st.svg}</g>`).join(''));
    let panel = $('.stepper2', el); if (panel) panel.remove();
    panel = document.createElement('div'); panel.className = 'stepper2'; figEl.after(panel);
    let k = 1; const n = b.steps.length;
    const show = () => {
      $$('.st', svgEl).forEach(g => { const i = +g.dataset.s; g.classList.toggle('on', i <= k); g.classList.toggle('now', i === k); });
      panel.innerHTML = `<div class="scount">Step ${k} of ${n}</div><ol class="scaps">${b.steps.slice(0, k).map((st, i) => `<li class="${i === k - 1 ? 'now' : ''}">${st.cap}</li>`).join('')}</ol>
        <div class="sbtns"><button class="btn" type="button" data-d="-1" ${k === 1 ? 'disabled' : ''}>◀ Back</button><button class="btn primary" type="button" data-d="1">${k === n ? 'Replay ↺' : 'Next ▶'}</button></div>`;
      $$('.sbtns button', panel).forEach(btn => btn.onclick = ev => { ev.stopPropagation(); const d = +btn.dataset.d; k = d > 0 && k === n ? 1 : Math.max(1, Math.min(n, k + d)); show(); });
    };
    show();
    figEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  /* Render one question into el.
     opts: {onDone(ok, val, st), onFlip(ok) after a "count it" override, deferred (mock: no feedback), label}
     Multiple-choice questions can be answered from the choices or typed in your own words (ST.mode). */
  function renderQ(el, q, opts = {}) {
    const mode = q.type !== 'mc' ? 'num' : ST.mode === 'type' ? 'type' : 'mc';
    const order = mode === 'mc' ? shuffle(q.choices.map((c, i) => i)) : null;
    const img = q.img ? `<figure class="crop"><a class="zoom" href="img/q/${q.img}.jpg" target="_blank" rel="noopener"><img src="img/q/${q.img}.jpg" alt="Part of the truss drawing" data-a="img/q/${q.img}-a.jpg"></a><figcaption>Tap the picture to zoom · ${q.full ? `<a href="img/full/${q.full}.jpg" target="_blank" rel="noopener">Open the whole drawing ↗</a>` : ''}</figcaption></figure>` : '';
    const save1 = opts.deferred ? 'Save answer' : 'Check';
    const input = mode === 'mc' ? `<div class="choices">${order.map(i => `<button class="choice" data-i="${i}">${q.choices[i]}</button>`).join('')}</div>`
      : mode === 'type' ? `<form class="typerow" autocomplete="off"><textarea class="tans" rows="3" placeholder="Write it the way you would on Mark's test" aria-label="Your answer"></textarea><div class="trow"><span class="thint">Any wording. It looks for Mark's key ideas, not exact words.</span><button class="btn primary" type="submit">${save1}</button></div></form>`
      : `<form class="numrow" autocomplete="off"><input class="num" placeholder="Your answer" aria-label="Your answer" autocapitalize="off" spellcheck="false"><span class="unit">${esc(q.unit || '')}</span><button class="btn primary" type="submit">${save1}</button></form>`;
    el.innerHTML = `<div class="qcard">
      ${opts.label ? `<div class="qlabel">${opts.label}</div>` : ''}
      <div class="qmeta"><span class="chip">${esc(D.TOPICS[q.topic] || '')}</span>${q.src ? `<span class="chip src">${esc(q.src)}</span>` : ''}${q.type === 'mc' ? modeToggle(mode === 'type') : ''}</div>
      <div class="qtext">${q.q}</div>${img}${cadHtml(q)}${fig(q.qfig)}
      ${input}
      ${opts.deferred ? '' : (() => { const [lid] = learnFor(q), n = D.LESSONS.findIndex(x => x.id === lid) + 1; return `<button class="btn revrow" type="button">${BOOK}Stuck? Review how to do this (Lesson ${n})</button>${threeFor(q) && q.topic !== 'parts' ? '<button class="btn see3d pre3d" type="button"><span class="cube" aria-hidden="true">◆</span> Picture it in 3D</button>' : ''}`; })()}
      <div class="fb" aria-live="polite"></div></div>`;
    const st = { mode, ok: false, res: null, val: null, flipped: false };
    let done = false;
    const finish = (val) => {
      if (done) return; done = true;
      st.val = val;
      if (mode === 'mc') st.ok = val === q.ans;
      else if (mode === 'type') { st.res = IDE.grade(q, val); st.ok = !!(st.res && st.res.ok); }
      else { st.res = IDE.num(q, val); st.ok = st.res.ok; }
      record(q, st.ok);
      const am = $('.amode', el); if (am) am.remove();
      if (mode === 'mc') $$('.choice', el).forEach(b => { b.disabled = true; const i = +b.dataset.i; if (opts.deferred) { if (i === val) b.classList.add('picked'); } else if (i === q.ans) b.classList.add('right'); else if (i === val) b.classList.add('wrong'); });
      else { const inp = $(mode === 'type' ? '.tans' : '.num', el); inp.disabled = true; inp.classList.add(opts.deferred ? 'picked' : st.ok ? 'right' : 'wrong'); $('form button', el).disabled = true; const tr = $('.trow', el); if (tr) tr.remove(); }
      if (!opts.deferred) {
        const im = $('.crop img', el); if (im) { im.src = im.dataset.a; im.parentNode.href = im.dataset.a; }
        const rr = $('.revrow', el); if (rr) rr.remove(); const p3 = $('.pre3d', el); if (p3) p3.remove();
        const canStep = q.plan && window.STEPS && window.STEPS.has(q.plan);
        $('.fb', el).innerHTML = `<div class="res"></div>${canStep ? `<button class="btn stepbtn${st.ok ? '' : ' primary'}" type="button">▶ Show me the steps on the drawing</button>` : ''}<div class="why">${q.why}</div>${fig(q.fig)}`;
        paintRes($('.fb .res', el), q, st, nv => {
          const inp = $('.tans, .num', el); if (inp) { inp.classList.toggle('right', nv); inp.classList.toggle('wrong', !nv); }
          if (opts.onFlip) opts.onFlip(nv);
        });
        if (canStep) $('.stepbtn', el).onclick = () => stepMode(el, q);
        const t3 = threeFor(q);
        if (t3) { const b3 = document.createElement('button'); b3.type = 'button'; b3.className = 'btn see3d'; b3.innerHTML = '<span class="cube" aria-hidden="true">◆</span> See it in 3D'; b3.onclick = () => open3D(t3[0], t3[1]); const why = $('.fb .why', el); why.parentNode.insertBefore(b3, why); }
        { const [lid] = learnFor(q), L = D.LESSONS.find(x => x.id === lid); const rb = document.createElement('button'); rb.type = 'button'; rb.className = 'btn revbtn2'; rb.innerHTML = `${BOOK}Review how to do this (Lesson ${D.LESSONS.indexOf(L) + 1})`; rb.onclick = () => openReview(q); const why = $('.fb .why', el); why.parentNode.insertBefore(rb, why); }
        setTimeout(() => { const v = $('.fb .verdict', el); if (v) v.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
      }
      if (opts.onDone) opts.onDone(st.ok, val, st);
    };
    const sc = $('.stepcap', el); if (sc) sc.onclick = ev => { ev.stopPropagation(); stepMode(el, q); };
    const rv = $('.revrow', el); if (rv) rv.onclick = () => openReview(q);
    const p3d = $('.pre3d', el); if (p3d) p3d.onclick = () => { const t = threeFor(q); open3D(t[0], t[1]); };
    $$('.amode button', el).forEach(b => b.onclick = () => {
      if (done || b.getAttribute('aria-pressed') === 'true') return;
      ST.mode = b.dataset.m; save(); renderQ(el, q, Object.assign({}, opts, { focus: true }));
    });
    if (mode === 'mc') $$('.choice', el).forEach(b => b.addEventListener('click', () => finish(+b.dataset.i)));
    else {
      const f = $('form', el), inp = $(mode === 'type' ? '.tans' : '.num', el);
      f.addEventListener('submit', e => { e.preventDefault(); const v = inp.value; if (v.trim() === '') { inp.focus(); return; } finish(v); });
      if (mode === 'type') inp.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit', { cancelable: true })); } });
      if (!opts.noFocus) setTimeout(() => { if (opts.focus || window.innerWidth > 700) inp.focus({ preventScroll: !opts.focus }); }, 30);
    }
    return { reveal: () => { $('.fb', el).innerHTML = `<div class="why">${q.why}</div>`; } };
  }
  window.__renderQ = (el, q) => renderQ(el, q, {});
  window.__learnFor = q => learnFor(q);
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  /* Page-level answer style switch (quizzes, mock test) */
  const modeBox = () => `<div class="modebox"><div><b>Answer style</b><span>Mark's real test is all written. With <b>Type it</b> you write each answer in your own words and it's marked on his key ideas. Number questions are always typed.</span></div>${modeToggle(ST.mode === 'type', true)}</div>`;
  const wireModeBox = redraw => $$('.modebox .amode button', app).forEach(b => b.onclick = () => { ST.mode = b.dataset.m; save(); redraw(); });

  /* ---------------- views ---------------- */
  const V = {};
  const NAV = [['home', 'Plan'], ['learn', 'Learn'], ['memo', 'Memorize'], ['parts', 'Parts'], ['drill', 'Drill'], ['draw', 'Drawings'], ['three', '3D'], ['quiz', 'Quizzes'], ['takeoff', 'Takeoffs'], ['mock', 'Mock test'], ['cheat', 'Cheat sheet']];
  $('#nav').innerHTML = NAV.map(([k, t]) => `<a href="#${k}" data-k="${k}">${t}</a>`).join('');

  function countdown() {
    const end = new Date(2026, 11, 9, 14, 0, 0); const ms = end - new Date();
    if (ms <= 0) return 'Test time. You\'ve got this.';
    const h = Math.floor(ms / 3600000), m = Math.floor(ms % 3600000 / 60000);
    return `${h} h ${m} min until the test (Wed 2:00 PM)`;
  }

  V.home = () => {
    const tops = Object.keys(D.TOPICS);
    app.innerHTML = `<section class="hero"><h1>Truss test: ready by 2 PM</h1><p class="lede" id="cd">${countdown()}</p>
      <div class="bigbtns"><a class="btn primary" href="#learn">Start learning</a><a class="btn" href="#drill">Drill</a><a class="btn" href="#mock">Mock test</a></div><p class="tip">Can't picture it? The <a href="#three"><b>3D</b></a> tab walks through valleys and ridge boards, cantilevers, CLB diagonals, piggybacks, gable L-braces and girders, step by step.</p>${ST.mode === 'type' ? '' : '<p class="tip">Mark\'s test is all written answers. On any multiple-choice question, tap <b>Type it</b> to answer in your own words instead. It\'s marked on his key ideas, not exact wording.</p>'}</section>
      <section><h2>Tonight → tomorrow</h2><p class="muted">Tick each block when it's done. It saves on this device.</p>${D.PLAN.map(([day, rows], di) => `<h3>${day}</h3><ol class="plan">${rows.map(([t, txt, href], i) => { const k = di + '-' + i; return `<li class="${ST.plan[k] ? 'done' : ''}"><label><input type="checkbox" data-k="${k}" ${ST.plan[k] ? 'checked' : ''}><span class="t">${t}</span><span class="x">${txt}</span></label>${href ? `<a href="${href}" class="go">Go →</a>` : ''}</li>`; }).join('')}</ol>`).join('')}</section>
      <section><h2>How ready are you?</h2><p class="muted">Last 10 answers per topic. Green = 80%+.</p><div class="bars">${tops.map(t => { const p = pct(t); return `<a class="bar" href="#drill/${t}"><span class="bl">${D.TOPICS[t]}</span><span class="track"><i style="width:${p == null ? 0 : p}%" class="${p == null ? '' : p >= 80 ? 'g' : p >= 50 ? 'y' : 'r'}"></i></span><span class="bp">${p == null ? '–' : p + '%'}</span></a>`; }).join('')}</div></section>
      <section><h2>What the test covers</h2><p class="muted">Last year's truss test review list, linked to the drills.</p><ul class="review">${D.REVIEW.map(([t, k]) => `<li><a href="#drill/${k}">${t}</a></li>`).join('')}</ul></section>`;
    $$('.plan input', app).forEach(c => c.addEventListener('change', () => { ST.plan[c.dataset.k] = c.checked; save(); c.closest('li').classList.toggle('done', c.checked); }));
  };

  V.learn = (id, at) => {
    if (id) return lesson(id, at);
    app.innerHTML = `<h1>Learn</h1><p class="muted">12 short lessons, one idea per card. Each ends with a quick check.</p><div class="lessons">${D.LESSONS.map((L, i) => `<a class="lesson ${ST.lessons[L.id] ? 'done' : ''}" href="#learn/${L.id}"><span class="n">${i + 1}</span><span class="lt">${L.title}</span><span class="lm">${L.mins} min · ${L.cards.length} cards${ST.lessons[L.id] ? ' · ✓ done' : ''}</span></a>`).join('')}</div>`;
  };

  const cardHtml = k => `<article class="card"><h2>${k.h}</h2>${fig(k.fig)}<div class="cbody">${k.body}</div>${k.test ? `<div class="note test"><b>On the test</b>${k.test}</div>` : ''}${k.real ? `<div class="note real"><b>On a real site</b>${k.real}</div>` : ''}</article>`;

  /* ---------------- "Review how" from any question ---------------- */
  const TOPIC_CARD = { read: ['L1', 0], bear: ['L2', 1], roles: ['L3', 0], why: ['L4', 0], brace: ['L5', 0], girder: ['L6', 0], pig: ['L7', 0], bc: ['L8', 0], diag: ['L9', 1], geo: ['L10', 0], area: ['L11', 0], fascia: ['L10', 4], price: ['L12', 0] };
  const ID_CARD = { 'q3-5': ['L6', 1], 'q3-10': ['L6', 3], 'q3-9': ['L2', 2], 'q3-3': ['L4', 0], 'q3-6': ['L4', 1], 'q2-14': ['L4', 1], 'q2-7': ['L7', 4], 'q2-12': ['L7', 3], 'q2-13': ['L7', 0], 'q2-15': ['L5', 0], 'q2-16': ['L5', 1], 'q2-17': ['L5', 1], 'dA-nails': ['L5', 2], 'c-clbnail6': ['L5', 2], 'c-clbnail8': ['L5', 2], 'b1-cover': ['L5', 2], 's-onenail': ['L5', 2], 'b1-A1': ['L5', 3], 'b1-A3t': ['L5', 3], 'dA6-tc': ['L6', 1], 'dT3A-bc': ['L6', 1], 'dT3A-stagger': ['L6', 1], 'dT3A-bolts': ['L6', 2], 's-nobolts': ['L6', 2], 'c-washers': ['L6', 2], 'b1-A2up': ['L2', 3], 'dA-purlin': ['L7', 1], 's-nostrap': ['L7', 1], 'fb-3': ['L7', 2], 's-diagtop': ['L7', 2], 'c-pigunder': ['L7', 2], 's-gap': ['L7', 4], 'c-reversal': ['L8', 1], 's-cantnb': ['L8', 1], 'c-lookout': ['L10', 4], 'c-ridge2': ['L10', 2], 'c-hclip': ['L11', 1], 'c-valley-sheath': ['L11', 1], 's-sheathe': ['L11', 1], 'c-dim2': ['L1', 0], 'c-layout': ['L1', 1], 'dA-title': ['L1', 1], 'c-herring': ['L1', 4] };
  function learnFor(q) {
    if (q.learn) return q.learn;
    if (q.id && ID_CARD[q.id]) return ID_CARD[q.id];
    const p = q.plan;
    if (p) {
      const a = p.ask;
      if (p.k === 'bldg') return a === 'ridge' || a === 'jack' ? ['L10', 2] : a === 'cjack' ? ['L10', 3] : a === 'sheets' || a === 'clips' ? ['L11', 1] : ['L10', 1];
      if (p.k === 'hipend') return a === 'cjack' ? ['L10', 3] : ['L10', 1];
      if (p.k === 'tri') return a === 'mult' ? ['L11', 0] : p.run ? ['L10', 1] : ['L10', 0];
      const M = { area: ['L11', 0], pig: ['L7', 1], lumber: ['L12', 0], gableEl: ['L10', 4], dimread: ['L1', 0], girder: ['L6', 2], bcspan: ['L8', 0], gableTri: ['L11', 2], vstrap: ['L7', 3], fasc: ['L10', 4], tally: ['L12', 2], web: ['L5', 1] };
      if (p.k === 'rows') return p.mode === 'pig' ? ['L7', 2] : (p.mode === 'stock' || p.dim) ? ['L9', 2] : ['L9', 1];
      if (p.k === 'sheet') return p.mode === 'clips' ? ['L11', 1] : ['L12', 2];
      if (p.k === 'heel') return p.req ? ['L2', 1] : ['L2', 0];
      if (M[p.k]) return M[p.k];
    }
    return TOPIC_CARD[q.topic] || ['L1', 0];
  }
  const BOOK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z" fill="currentColor"/></svg>';
  function openReview(q) {
    const [lid, start] = learnFor(q), L = D.LESSONS.find(x => x.id === lid); if (!L) return;
    const li = D.LESSONS.indexOf(L), y = window.scrollY;
    let c = Math.min(start, L.cards.length - 1);
    const ov = document.createElement('div'); ov.className = 'reviewer'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Review the lesson');
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    const close = () => { ov.remove(); document.body.style.overflow = ''; window.scrollTo(0, y); };
    const draw = () => {
      ov.innerHTML = `<div class="rvtop"><button class="btn primary" type="button" data-x>← Back to the question</button><span>Lesson ${li + 1}: ${L.title}</span></div>
        <div class="wrap rvbody"><div class="dots">${L.cards.map((_, k) => `<i class="${k === c ? 'on' : k < c ? 'past' : ''}"></i>`).join('')}</div>${cardHtml(L.cards[c])}
        <div class="pager"><button class="btn" type="button" data-d="-1" ${c === 0 ? 'disabled' : ''}>← Previous card</button>${c < L.cards.length - 1 ? '<button class="btn" type="button" data-d="1">Next card →</button>' : ''}</div>
        <button class="btn primary rvback" type="button" data-x>← Back to the question</button></div>`;
      fillUnitTable(ov);
      $$('[data-x]', ov).forEach(b => b.onclick = close);
      $$('[data-d]', ov).forEach(b => b.onclick = () => { c = Math.max(0, Math.min(L.cards.length - 1, c + +b.dataset.d)); draw(); ov.scrollTo(0, 0); });
    };
    draw();
    const esc = e => { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } }; document.addEventListener('keydown', esc);
  }

  function lesson(id, at) {
    const i = D.LESSONS.findIndex(L => L.id === id), L = D.LESSONS[i]; if (!L) { location.hash = '#learn'; return; }
    let c = at === 'check' ? L.cards.length : 0; const total = L.cards.length + 1;
    const draw = () => {
      const dots = Array.from({ length: total }, (_, k) => `<i class="${k === c ? 'on' : k < c ? 'past' : ''}"></i>`).join('');
      let body;
      if (c < L.cards.length) {
        const k = L.cards[c];
        body = cardHtml(k);
      } else body = `<article class="card"><h2>Check yourself</h2><div id="lc"></div></article><a class="btn primary prac" href="#practice/${L.id}">${hasGens(L) ? 'Practice 10 more, new numbers every time →' : 'Practice 10 more: every question on this, shuffled →'}</a>`;
      app.innerHTML = `<div class="lhead"><a href="#learn" class="back">← Lessons</a><span>Lesson ${i + 1} of ${D.LESSONS.length}</span></div><h1 class="ltitle">${L.title}</h1><div class="dots">${dots}</div>${body}
        <div class="pager"><button class="btn" id="prev" ${c === 0 ? 'disabled' : ''}>← Back</button>${c < total - 1 ? `<button class="btn primary" id="next">Next →</button>` : (D.LESSONS[i + 1] ? `<a class="btn primary" href="#learn/${D.LESSONS[i + 1].id}">Next lesson →</a>` : `<a class="btn primary" href="#drill">Go drill →</a>`)}</div>`;
      fillUnitTable(app);
      if (c === L.cards.length) checks(L);
      $('#prev').onclick = () => { c--; draw(); window.scrollTo(0, 0); };
      const n = $('#next'); if (n) n.onclick = () => { c++; draw(); window.scrollTo(0, 0); };
    };
    draw();
  }
  function checks(L) {
    const box = $('#lc'); let k = 0, right = 0; const qs = L.check.map(x => x.startsWith('G:') ? (TG.G[x.slice(2)] ? TG.G[x.slice(2)]() : null) : QBY[x]).filter(Boolean), ids = qs;
    const one = () => {
      if (k >= ids.length) { ST.lessons[L.id] = true; save(); box.innerHTML = `<div class="score">${right} / ${ids.length}</div><p>${right === ids.length ? 'Perfect. On to the next one.' : 'Read the explanations above again, then try the drill for this topic.'}</p><a class="btn" href="#drill/${L.topic}">Drill this topic →</a>`; return; }
      const q = qs[k]; const wrap = document.createElement('div'); box.innerHTML = ''; box.appendChild(wrap);
      renderQ(wrap, q, { label: `Question ${k + 1} of ${ids.length}`, onFlip: nv => { right += nv ? 1 : -1; }, onDone: ok => { if (ok) right++; const nb = document.createElement('button'); nb.className = 'btn primary'; nb.textContent = k + 1 < ids.length ? 'Next question →' : 'See score'; nb.onclick = () => { k++; one(); }; $('.fb', wrap).appendChild(nb); } });
    };
    one();
  }

  /* ---------------- memorize ---------------- */
  const NUMWALL = [['24"', 'trusses · flat-top strapping · valley strapping · gable studs'], ['20\'', 'diagonals on web CLBs (+ bottom chord diagonals)'], ['10\'', 'diagonals under piggyback strapping'], ['6.25\'', 'max unbraced bottom chord (Building 1)'], ['4\'', 'piggyback studs'], ['90%', 'T / L brace covers the web'], ['3+', 'identical in a row → CLB'], ['4+', 'plies → bolts'], ['5 / 10', 'max plies: side / top-loaded'], ['12\'', 'taller → piggyback (shipping)'], ['3"', 'min. hanger nails'], ['1/4', 'strength with a missing mid CLB']];
  let memoCats = null;
  V.memo = (mode) => {
    const cats = Object.keys(D.MEMO_CATS); if (!memoCats) memoCats = cats.slice();
    ST.memo = ST.memo || {};
    const pool = () => D.MEMO.filter(m => memoCats.includes(m.cat));
    const known = () => pool().filter(m => (ST.memo[m.id] || 0) >= 1).length;
    if (mode === 'cards') return memoCards(pool());
    if (mode === 'list') return memoList(pool());
    app.innerHTML = `<h1>Memorize</h1><p class="muted">The small details Mark says you just have to know. No math: pure recall.</p>
      <h2>The numbers, at a glance</h2><div class="numwall">${NUMWALL.map(([n, t]) => `<div><b>${n}</b><span>${t}</span></div>`).join('')}</div>
      <h2>Pick what to study</h2><div class="topics">${cats.map(c => `<button class="tchip" data-c="${c}" aria-pressed="${memoCats.includes(c)}">${D.MEMO_CATS[c]} <small>${D.MEMO.filter(m => m.cat === c).length}</small></button>`).join('')}</div>
      <div class="row"><button class="btn small" id="mAll">All</button></div>
      <p class="muted" id="mk">${known()} of ${pool().length} cards marked "Got it".</p>
      <div class="bigbtns"><a class="btn primary" href="#memo/cards">Flashcards</a><a class="btn" href="#memo/list">Cram list (cover the answers)</a></div>
      <p class="muted">Flashcards: say the answer out loud, flip, then be honest. "Again" brings it back in a few cards; "Got it" moves it on.</p>`;
    $$('.tchip', app).forEach(b => b.onclick = () => { const c = b.dataset.c; memoCats = memoCats.length === cats.length ? [c] : (memoCats.includes(c) ? memoCats.filter(x => x !== c) : memoCats.concat(c)); if (!memoCats.length) memoCats = cats.slice(); V.memo(); });
    $('#mAll').onclick = () => { memoCats = cats.slice(); V.memo(); };
  };
  function memoCards(cards) {
    let queue = shuffle(cards).sort((a, b) => (ST.memo[a.id] || 0) - (ST.memo[b.id] || 0));
    const total = queue.length; let got = 0, again = 0, flipped = false;
    const draw = () => {
      if (!queue.length) {
        app.innerHTML = `<div class="lhead"><a href="#memo" class="back">← Memorize</a><span></span></div><div class="card"><div class="score">${total} / ${total}</div><p>All cards done. ${again ? `You hit "Again" ${again} time${again > 1 ? 's' : ''}.` : 'Clean run!'}</p><div class="row"><button class="btn primary" id="redo">Go again</button><a class="btn" href="#memo/list">Cram list</a></div></div>`;
        $('#redo').onclick = () => memoCards(cards); return;
      }
      const m = queue[0];
      app.innerHTML = `<div class="lhead"><a href="#memo" class="back">← Memorize</a><span>${got} / ${total} done</span></div>
        <div class="mbar"><i style="width:${Math.round(100 * got / total)}%"></i></div>
        <button class="flash ${flipped ? 'on' : ''}" id="fc" aria-live="polite"><span class="chip">${D.MEMO_CATS[m.cat]}</span><span class="fq">${m.q}</span>${flipped ? `<span class="fa">${m.a}</span>${m.more ? `<span class="fm">${m.more}</span>` : ''}` : '<span class="fh">Say it out loud, then tap to flip</span>'}</button>
        <div class="pager">${flipped ? `<button class="btn again" id="ag">Again</button><button class="btn primary got" id="gt">Got it ✓</button>` : `<button class="btn primary" id="fl">Show answer</button>`}</div>`;
      const flip = () => { flipped = true; draw(); };
      $('#fc').onclick = () => { if (!flipped) flip(); };
      if (!flipped) $('#fl').onclick = flip;
      else {
        $('#ag').onclick = () => { again++; ST.memo[m.id] = 0; save(); queue.shift(); queue.splice(Math.min(3, queue.length), 0, m); flipped = false; draw(); };
        $('#gt').onclick = () => { got++; ST.memo[m.id] = Math.min(3, (ST.memo[m.id] || 0) + 1); save(); queue.shift(); flipped = false; draw(); };
      }
    };
    draw();
  }
  function memoList(cards) {
    const cats = Object.keys(D.MEMO_CATS).filter(c => cards.some(m => m.cat === c));
    let hide = true;
    const draw = () => {
      app.innerHTML = `<div class="lhead"><a href="#memo" class="back">← Memorize</a><span></span></div><h1>Cram list</h1>
        <div class="row"><button class="btn small" id="tog">${hide ? 'Show all answers' : 'Cover the answers'}</button><button class="btn small" onclick="window.print()">Print</button></div>
        <p class="muted">${hide ? 'Answers are covered. Tap a row to check yourself.' : 'All answers showing.'}</p>
        ${cats.map(c => `<h2>${D.MEMO_CATS[c]}</h2><div class="mlist">${cards.filter(m => m.cat === c).map(m => `<button class="mrow2 ${hide ? 'hid' : ''}"><span class="mq">${m.q}</span><span class="ma">${m.a}${m.more ? `<small>${m.more}</small>` : ''}</span></button>`).join('')}</div>`).join('')}`;
      $('#tog').onclick = () => { hide = !hide; draw(); };
      $$('.mrow2', app).forEach(r => r.onclick = () => r.classList.toggle('hid'));
    };
    draw();
  }

  /* ---------------- drill ---------------- */
  const GEN_BY_TOPIC = {};
  TG.GEN_LIST.forEach(k => { const t = TG.G[k]().topic; (GEN_BY_TOPIC[t] = GEN_BY_TOPIC[t] || []).push(k); });
  function nextDrillQ(topics, avoid) {
    // weight: fixed questions you missed > unseen fixed > generators
    const fixed = D.Q.filter(q => topics.includes(q.topic) && q.id !== avoid);
    const missed = fixed.filter(q => ST.seen[q.id] && ST.seen[q.id].last === 0);
    const unseen = fixed.filter(q => !ST.seen[q.id]);
    const gens = topics.flatMap(t => GEN_BY_TOPIC[t] || []);
    const roll = Math.random(), gs = gens.length ? (fixed.length < 8 ? 0.55 : 0.2) : 0;
    if (missed.length && roll < 0.3) return missed[Math.floor(Math.random() * missed.length)];
    if (gs && roll < 0.3 + gs) return TG.G[gens[Math.floor(Math.random() * gens.length)]]();
    if (unseen.length && roll < 0.88) return unseen[Math.floor(Math.random() * unseen.length)];
    return fixed.length ? fixed[Math.floor(Math.random() * fixed.length)] : TG.G[gens[0]]();
  }
  V.drill = (topic) => {
    const all = Object.keys(D.TOPICS);
    let sel = topic && D.TOPICS[topic] ? [topic] : all.slice();
    let streak = 0, n = 0, right = 0, last = null;
    app.innerHTML = `<h1>Drill</h1><p class="muted">Fresh numbers every time, plus every real quiz question. Missed ones come back.</p>${ST.mode === 'type' ? '' : '<p class="tip">Mark\'s test has no multiple choice. Tap <b>Type it</b> on a question to answer in your own words. Your choice sticks.</p>'}
      <div class="topics">${all.map(t => `<button class="tchip" data-t="${t}" aria-pressed="${sel.includes(t)}">${D.TOPICS[t]}${pct(t) != null ? ` <small>${pct(t)}%</small>` : ''}</button>`).join('')}</div>
      <div class="row"><button class="btn small" id="allT">Everything</button><button class="btn small" id="weakT">My 3 weakest</button><button class="btn small" id="calcT">Calculations only</button></div>
      <div class="streak" id="sk"></div><div id="dq"></div>`;
    const setSel = s => { sel = s.length ? s : all.slice(); $$('.tchip', app).forEach(b => b.setAttribute('aria-pressed', sel.includes(b.dataset.t))); go(); };
    $$('.tchip', app).forEach(b => b.onclick = () => { const t = b.dataset.t; setSel(sel.length === all.length ? [t] : (sel.includes(t) ? sel.filter(x => x !== t) : sel.concat(t))); });
    $('#allT').onclick = () => setSel(all.slice());
    $('#weakT').onclick = () => setSel(all.map(t => [t, pct(t) == null ? 40 : pct(t)]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(x => x[0]));
    $('#calcT').onclick = () => setSel(['geo', 'area', 'pig', 'diag', 'price', 'fascia', 'bc']);
    let pre = 0;
    const sk = () => { $('#sk').innerHTML = `${right}/${n} right${streak >= 3 ? ` · 🔥 ${streak} in a row` : ''}`; };
    const go = () => {
      const q = nextDrillQ(sel, last && last.id); last = q;
      const el = $('#dq'); renderQ(el, q, { onFlip: nv => { right += nv ? 1 : -1; streak = nv ? pre + 1 : 0; sk(); }, onDone: ok => { n++; pre = streak; if (ok) { right++; streak++; } else streak = 0; sk(); const nb = document.createElement('button'); nb.className = 'btn primary'; nb.textContent = 'Next →'; nb.onclick = go; $('.fb', el).appendChild(nb); nb.focus({ preventScroll: true }); } });
    };
    go();
  };

  /* ---------------- drawings ---------------- */
  V.draw = () => {
    const groups = [['Quiz 3 drawing A (common, flat top)', 'q3-A'], ['Quiz 3 drawing A6 (2-ply hip girder)', 'q3-A6'], ['Quiz 3 drawing T1F (hanger)', 'q3-T1F'], ['Quiz 3 drawing T3A (4-ply girder)', 'q3-T3A'], ['Building 1 A1 (gable end)', 'b1-A1'], ['Building 1 A2 (common ×7)', 'b1-A2'], ['Building 1 A3 (4-ply girder)', 'b1-A3'], ['Building 1 B3 (base truss ×19)', 'b1-B3']];
    const qs = D.Q.filter(q => q.img);
    app.innerHTML = `<h1>Read the drawings</h1><p class="muted">Real drawings from Quiz 3 and Building 1. Answer, then the spot on the drawing lights up.</p>
      <div class="row"><button class="btn primary" id="drawAll">Run all ${qs.length} in a row</button></div>
      ${groups.map(([t, f]) => { const g = qs.filter(q => q.full === f); return `<section class="dgroup"><h2>${t}</h2><div class="thumbrow"><a href="img/full/${f}.jpg" target="_blank" rel="noopener"><img src="img/full/${f}.jpg" alt="${t}" loading="lazy"></a><div>${g.map(q => `<button class="btn small dq" data-id="${q.id}">${q.q.replace(/<[^>]+>/g, '').slice(0, 70)}…</button>`).join('')}</div></div></section>`; }).join('')}
      <div id="dqw"></div>`;
    const run = (ids, k = 0, right = 0) => {
      if (k === 0) { app.innerHTML = `<div class="lhead"><a href="#draw" class="back" id="dback">← All drawings</a><span></span></div><div id="dqw"></div>`; $('#dback').onclick = e => { e.preventDefault(); V.draw(); window.scrollTo(0, 0); }; }
      const w = $('#dqw'); window.scrollTo(0, 0);
      if (k >= ids.length) { w.innerHTML = `<div class="card"><div class="score">${right} / ${ids.length}</div><p>Drawing questions done.</p></div>`; return; }
      const q = QBY[ids[k]]; let cur = false; renderQ(w, q, { label: ids.length > 1 ? `${k + 1} of ${ids.length}` : '', onFlip: nv => { cur = nv; }, onDone: ok => { cur = ok; const nb = document.createElement('button'); nb.className = 'btn primary'; nb.textContent = k + 1 < ids.length ? 'Next →' : 'Done'; nb.onclick = () => run(ids, k + 1, right + (cur ? 1 : 0)); $('.fb', w).appendChild(nb); } });
    };
    $$('.dq', app).forEach(b => b.onclick = () => run([b.dataset.id]));
    $('#drawAll').onclick = () => run(qs.map(q => q.id));
  };

  /* ---------------- quizzes ---------------- */
  V.quiz = (name) => {
    const names = Object.keys(D.QUIZZES);
    if (name != null && names[+name]) return runSet(names[+name], D.QUIZZES[names[+name]].map(id => QBY[id]), false);
    if (name === 'new') { const fixed = shuffle(D.Q.filter(q => q.type === 'mc' && (q.src === 'On site' || /Quiz [23]/.test(q.src || '')))).slice(0, 4); return runSet('Practice quiz: a new building', TG.makeQuiz().concat(fixed), false); }
    app.innerHTML = `<h1>Mark's real quizzes</h1><p class="muted">Same questions, same order, with step-by-step answers. Do them cold first.</p><a class="lesson new" href="#quiz/new"><span class="n">+</span><span class="lt">New practice quiz</span><span class="lm">A fresh Quiz-2-style building every time: 13 calculations + 4 on-site questions</span></a>${modeBox()}<div class="lessons">${names.map((n, i) => `<a class="lesson" href="#quiz/${i}"><span class="n">${i + 1}</span><span class="lt">${n}</span><span class="lm">${D.QUIZZES[n].length} questions${ST.best[n] != null ? ` · best ${ST.best[n]}/${D.QUIZZES[n].length}` : ''}</span></a>`).join('')}</div>`;
    wireModeBox(() => V.quiz());
  };
  /* a fresh set of generated questions for one lesson (board feet: L12) */
  /* 10 more for any lesson: generated questions (new numbers) + the topic's other questions */
  function practiceFor(L) {
    if (L.practice) return shuffle(L.practice.map(k => TG.G[k]()));
    const topics = [L.topic].concat(L.ptopics || []), gens = shuffle(topics.flatMap(t => GEN_BY_TOPIC[t] || []));
    const fixed = shuffle(D.Q.filter(q => topics.includes(q.topic)));
    const rest = fixed.filter(q => !L.check.includes(q.id)).concat(fixed.filter(q => L.check.includes(q.id)));
    const nG = gens.length ? Math.min(10, Math.max(5, 10 - rest.length), Math.max(gens.length * 2, 10 - rest.length)) : 0; // no more than 2 of one kind unless the topic runs short
    return shuffle(Array.from({ length: nG }, (_, i) => TG.G[gens[i % gens.length]]()).concat(rest.slice(0, 10 - nG)));
  }
  const hasGens = L => !!L.practice || [L.topic].concat(L.ptopics || []).some(t => (GEN_BY_TOPIC[t] || []).length);
  V.practice = (id) => {
    const L = D.LESSONS.find(x => x.id === id); if (!L) { location.hash = '#learn'; return; }
    runSet(L.practiceTitle || `Practice: ${L.title}`, practiceFor(L), false, 0, `learn/${L.id}/check`);
  };
  function runSet(title, qs, deferred, secs, back) {
    let k = 0, right = 0; const answers = [], given = []; let t0 = Date.now(), timer = null;
    app.innerHTML = `<div class="lhead"><a href="#${back || (deferred ? 'mock' : 'quiz')}" class="back">← Back</a><span id="tm"></span></div><h1 class="ltitle">${title}</h1><div class="dots">${qs.map(() => '<i></i>').join('')}</div><div id="sq"></div>`;
    if (secs) { const tick = () => { const left = secs - Math.floor((Date.now() - t0) / 1000); if (!$('#tm')) { clearInterval(timer); return; } $('#tm').textContent = left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} left` : 'Time!'; $('#tm').className = left < 300 ? 'late' : ''; }; tick(); timer = setInterval(tick, 1000); }
    const dots = () => $$('.dots i', app).forEach((d, i) => { d.className = i === k ? 'on' : (answers[i] == null ? '' : (deferred ? 'past' : (answers[i] ? 'ok' : 'no'))); });
    const best = () => { if (ST.best[title] == null || right > ST.best[title]) { ST.best[title] = right; save(); } };
    const qsum = q => q.q.replace(/<div class="given">.*?<\/div>/, '').replace(/<[^>]+>/g, '').slice(0, 110);
    const revHtml = (q, i) => {
      const st = given[i] || {}, ok = answers[i];
      const yours = st.mode === 'mc' ? (st.val != null ? q.choices[st.val] : '–') : esc(st.val || '–');
      return `<details class="rev ${ok ? 'ok' : 'no'}" data-i="${i}"><summary><span class="mk">${ok ? '✓' : '✗'}</span> ${qsum(q)}</summary>
        <div class="yours"><b>Your answer</b>${yours}</div>${st.mode === 'mc' || !st.mode ? `<p><b>Answer:</b> ${ansText(q)}</p>` : '<div class="res"></div>'}
        <div class="why">${q.why}</div><button class="btn small revq" type="button">${BOOK}Review how to do this</button></details>`;
    };
    const one = () => {
      dots(); const w = $('#sq');
      if (k >= qs.length) {
        clearInterval(timer); best();
        const mins = Math.round((Date.now() - t0) / 60000);
        const show = qs.map((q, i) => i).filter(i => deferred || !answers[i]);
        const typedAny = show.some(i => given[i] && given[i].mode === 'type');
        w.innerHTML = `<div class="card"><div class="score" id="ssc">${right} / ${qs.length}</div><p id="spc">${Math.round(100 * right / qs.length)}% · ${mins} min</p>${show.length ? `<h2>${deferred ? 'Review' : 'Go over the ones you missed'}</h2>${typedAny ? '<p class="muted">Written answers were marked on Mark\'s key ideas. If one says the same thing in other words, open it and tap <b>count it</b>: the score updates.</p>' : ''}${show.map(i => revHtml(qs[i], i)).join('')}` : ''}<div class="row">${location.hash.startsWith('#practice/') ? `<a class="btn primary" href="${location.hash}">New set, new numbers →</a><a class="btn" href="#drill/${(D.LESSONS.find(x => '#practice/' + x.id === location.hash) || {}).topic || ''}">Drill this topic</a>` : '<a class="btn primary" href="#drill">Drill weak spots →</a>'}</div></div>`;
        const upd = () => { $('#ssc', w).textContent = `${right} / ${qs.length}`; $('#spc', w).textContent = `${Math.round(100 * right / qs.length)}% · ${mins} min`; best(); };
        show.forEach(i => {
          const d = $(`details[data-i="${i}"]`, w), q = qs[i], st = given[i], box = $('.res', d);
          if (box && st) paintRes(box, q, st, nv => { answers[i] = nv; right += nv ? 1 : -1; d.className = 'rev ' + (nv ? 'ok' : 'no'); $('summary .mk', d).textContent = nv ? '✓' : '✗'; upd(); });
          $('.revq', d).onclick = () => openReview(q);
        });
        return;
      }
      const q = qs[k], idx = k;
      renderQ(w, q, {
        label: `Question ${k + 1} of ${qs.length}`, deferred,
        onFlip: nv => { answers[idx] = nv; right += nv ? 1 : -1; dots(); },
        onDone: (ok, val, st) => { answers[idx] = ok; given[idx] = st; if (ok) right++; const nb = document.createElement('button'); nb.className = 'btn primary'; nb.textContent = k + 1 < qs.length ? 'Next →' : 'Finish'; nb.onclick = () => { k++; one(); window.scrollTo(0, 0); }; $('.fb', w).appendChild(nb); if (deferred) nb.focus({ preventScroll: true }); }
      });
    };
    one();
  }

  /* ---------------- mock test ---------------- */
  V.mock = (mode) => {
    if (mode === 'full' || mode === 'mini') {
      const nFixed = mode === 'full' ? 14 : 8, nGen = mode === 'full' ? 16 : 12;
      const fixed = shuffle(D.Q.filter(q => !q.src || !/F25/.test(q.src))).slice(0, nFixed);
      const genKeys = shuffle(TG.GEN_LIST).slice(0, nGen);
      const qs = shuffle(fixed.concat(genKeys.map(k => TG.G[k]())));
      return runSet(mode === 'full' ? 'Full mock test' : 'Mini mock test', qs, true, mode === 'full' ? 110 * 60 : 35 * 60);
    }
    app.innerHTML = `<h1>Mock test</h1><p class="muted">No feedback until the end, like the real thing. Paper, pencil and calculator out.</p>${modeBox()}
      <div class="lessons"><a class="lesson" href="#mock/mini"><span class="n">20</span><span class="lt">Mini mock</span><span class="lm">20 questions · 35 min timer · tonight</span></a><a class="lesson" href="#mock/full"><span class="n">30</span><span class="lt">Full mock</span><span class="lm">30 questions · 1 h 50 min timer (real test length) · tomorrow morning</span></a></div>
      <p class="muted">Every run is different: new numbers and a new mix of drawing, rule and calculation questions.</p>`;
    wireModeBox(V.mock);
  };

  /* ---------------- 3D models (assets/viz3d.js, loaded on first use) ---------------- */
  const VER = (document.currentScript && (document.currentScript.src.split('v=')[1] || '')) || String(Date.now());
  let vizP = null;
  const loadViz = () => vizP || (vizP = new Promise((res, rej) => {
    if (window.VIZ) return res();
    const s = document.createElement('script'); s.src = 'assets/viz3d.js?v=' + VER; s.onload = res; s.onerror = () => { vizP = null; rej(new Error('viz')); }; document.head.appendChild(s);
  }));
  const B2URL = 'https://claude.ai/artifact/3ZUT6KvJ95ZRrvryiPaQXH';
  V.three = async (id, step) => {
    app.innerHTML = '<p class="muted">Loading the 3D models…</p>';
    try { await loadViz(); } catch (e) { app.innerHTML = '<h1>3D models</h1><p>The 3D models didn\'t load. Check your connection and reload the page.</p>'; return; }
    if (location.hash.split('/')[0] !== '#three') return;
    const list = window.VIZ.list();
    if (!id || !list.some(s => s.id === id)) {
      app.innerHTML = `<h1>3D models</h1><p class="muted">The hard-to-picture parts, built in 3D at real size. Each one plays step by step: turn it, zoom in, then tap <b>Next</b>.</p>
        <div class="lessons">${list.map((s, i) => `<a class="lesson" href="#three/${s.id}"><span class="n">${i + 1}</span><span class="lt">${s.title}</span><span class="lm">${s.sub}${s.tags ? ` · <b>${s.tags}</b>` : ''}</span></a>`).join('')}
        <a class="lesson" href="${B2URL}" target="_blank" rel="noopener"><span class="n">B2</span><span class="lt">Building 2: the whole roof ↗</span><span class="lm">The full model from the takeoff: hips, piggybacks, the cantilever, T3A and every brace together. Opens in a new tab.</span></a></div>`;
      return;
    }
    app.innerHTML = `<div class="lhead"><a href="#three" class="back">← 3D models</a><span></span></div><div id="v3host"></div>`;
    try { await window.VIZ.mount($('#v3host'), id, +step || 0); } catch (e) { $('#v3host').innerHTML = `<p>${/webgl/i.test(String(e && e.message)) ? 'This browser has 3D graphics (WebGL) turned off, so the model can\'t draw. Chrome on your phone or laptop will show it.' : 'This model couldn\'t start: ' + esc(String(e && e.message))}</p>`; }
  };
  /* Open a 3D model over the current question, then come back to it */
  function open3D(id, step) {
    const y = window.scrollY;
    const ov = document.createElement('div'); ov.className = 'reviewer v3over'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'See it in 3D');
    ov.innerHTML = `<div class="rvtop"><button class="btn primary" type="button" data-x>← Back to the question</button><span>See it in 3D</span></div><div class="wrap rvbody"><div class="v3host"><p class="muted">Loading the 3D model…</p></div></div>`;
    document.body.appendChild(ov); document.body.style.overflow = 'hidden';
    const close = () => { if (window.VIZ) window.VIZ.stop(); ov.remove(); document.body.style.overflow = ''; window.scrollTo(0, y); document.removeEventListener('keydown', onEsc); };
    const onEsc = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onEsc);
    $('[data-x]', ov).onclick = close;
    loadViz().then(() => window.VIZ.mount($('.v3host', ov), id, step || 0)).catch(e => { $('.v3host', ov).innerHTML = `<p>${/webgl/i.test(String(e && e.message)) ? 'This browser has 3D graphics (WebGL) turned off, so the model can\'t draw.' : 'The 3D model didn\'t load. Check your connection.'}</p>`; });
  }
  /* which questions have a 3D explanation: [scene, step] */
  const Q3D = { 'q2-1': ['quiz2', 5], 'q2-3': ['quiz2', 3], 'q2-4': ['quiz2', 6], 'q2-5': ['quiz2', 8], 'q2-8': ['quiz2', 13], 'q2-9': ['quiz2', 10], 'q2-10': ['quiz2', 12], 'q2-11': ['quiz2', 7], 'q2-12': ['quiz2', 7],
    'q2-2': ['girder', 2], 'q2-6': ['pig', 3], 'q2-7': ['gable', 4], 'q2-13': ['pig', 0], 'q2-14': ['clb', 3], 'q2-16': ['gable', 2], 'q2-17': ['clb', 5],
    'q3-3': ['clb', 2], 'q3-6': ['clb', 4], 'q3-10': ['girder', 3], 'dA-purlin': ['pig', 2], 'dA-bc': ['cant', 5], 'dT3A-bolts': ['girder', 2], 'dT3A-stagger': ['girder', 1], 'dA6-plies': ['girder', 2],
    'b1-A1': ['gable', 3], 'c-4x': ['clb', 2], 'c-9x': ['clb', 2], 'c-plies': ['girder', 2], 'c-side5': ['girder', 3], 'c-top10': ['girder', 3], 'c-washers': ['girder', 2], 'c-knife': ['girder', 1],
    'c-pigwhy': ['pig', 2], 'c-pigunder': ['pig', 5], 'c-pigstud': ['pig', 4], 'c-three': ['cant', 1], 'c-reversal': ['cant', 1], 'c-ceil': ['cant', 6], 'c-herring': ['gable', 4], 'c-19': ['quiz2', 8],
    'c-valley-sheath': ['quiz2', 7], 'c-ridge2': ['quiz2', 4], 's-nodiag': ['clb', 4], 's-wideface': ['clb', 5], 's-onenail': ['clb', 5], 's-gablet': ['gable', 3], 's-nobolts': ['girder', 2],
    's-6ply': ['girder', 3], 's-outer': ['girder', 1], 's-nostrap': ['pig', 2], 's-diagtop': ['pig', 5], 's-gap': ['gable', 4], 's-whse': ['cant', 5], 's-cantnb': ['cant', 3], 's-snow': ['clb', 4], 's-sheathe': ['quiz2', 7] };
  function threeFor(q) {
    if (q.d3) return q.d3;
    if (q.id && Q3D[q.id]) return Q3D[q.id];
    const p = q.plan; if (!p) return null;
    if (p.k === 'bldg') return p.ask === 'ridge' ? ['quiz2', 3] : p.ask === 'jack' ? ['quiz2', 6] : p.ask === 'cjack' ? ['quiz2', 12] : p.ask === 'hip' ? ['quiz2', 10] : p.ask === 'sheets' || p.ask === 'clips' ? ['quiz2', 7] : p.ask === 'clb' || p.ask === 'rows' ? ['quiz2', 8] : ['quiz2', 5];
    if (p.k === 'hipend') return ['quiz2', p.ask === 'cjack' ? 12 : 10];
    if (p.k === 'girder') return ['girder', 2];
    if (p.k === 'pig' || (p.k === 'rows' && p.mode === 'pig')) return ['pig', 2];
    if (p.k === 'rows') return ['quiz2', 8];
    if (p.k === 'bcspan') return ['cant', 5];
    if (p.k === 'vstrap') return ['quiz2', 7];
    return (window.VIZ3D_MAP && window.VIZ3D_MAP(q)) || null;
  }

  /* ---------------- parts & names (assets/parts.js) ---------------- */
  V.parts = () => {
    const P = window.PARTS; if (!P) { app.innerHTML = '<p>Parts didn\'t load. Reload the page.</p>'; return; }
    const hint = '<span class="muted">Tap a part of the drawing, or a name below.</span>';
    const also = p => { const n = p[1].toLowerCase(), a = p[2].split('|').filter(x => !n.includes(x.toLowerCase()) && x.length > 1).slice(0, 3); return a.length ? `<div class="ptalso">also: ${a.join(', ')}</div>` : ''; };
    app.innerHTML = `<h1>Parts &amp; names</h1><p class="muted">Tap any piece of a drawing (or a name) to see what it's called and what it does. Then quiz yourself: a part lights up red and you name it.</p>
      <div class="row"><button class="btn primary" type="button" id="ptAll">Quiz me: 20 random parts</button></div>
      <div class="ptnav">${[...P.G, ...P.T].map(g => `<a class="chip" href="#parts" data-jump="${g.id}">${g.title}</a>`).join('')}</div>
      ${P.G.map(g => `<section class="card ptg" id="ptg-${g.id}"><h2>${g.title}</h2><p class="muted">${g.sub}</p>
        <div class="ptfig">${P.draw(g.id, null, true)}</div><div class="ptinfo" aria-live="polite">${hint}</div>
        <div class="ptchips">${g.parts.map(p => `<button type="button" class="ptc" data-k="${p[0]}">${p[1]}</button>`).join('')}</div>
        <button class="btn ptq" type="button" data-g="${g.id}">Quiz me on these (${g.parts.length})</button></section>`).join('')}
      ${P.T.map(t => `<section class="card ptg" id="ptg-${t.id}"><h2>${t.title}</h2><p class="muted">${t.sub}</p>
        <div class="ptcards">${t.cards.map(c => `<div class="ptcard"><code>${esc(c[0])}</code><b>${c[1]}</b><span>${c[2]}</span></div>`).join('')}</div>
        <button class="btn ptq" type="button" data-t="${t.id}">Quiz me on these (${t.quiz.length})</button></section>`).join('')}`;
    P.G.forEach(g => {
      const sec = $('#ptg-' + g.id), svg = $('svg', sec), info = $('.ptinfo', sec); let cur = null;
      const sel = k => {
        cur = cur === k ? null : k;
        svg.classList.toggle('dimmed', !!cur);
        $$('.pp', svg).forEach(e => e.classList.toggle('hl', e.dataset.k === cur));
        $$('.ptc', sec).forEach(b => b.classList.toggle('on', b.dataset.k === cur));
        const p = g.parts.find(x => x[0] === cur);
        info.innerHTML = p ? `<div class="ptname">${p[1]}</div>${also(p)}<div>${p[3]}</div>${p[4] ? '<button class="btn small see3d ptd3" type="button"><span class="cube" aria-hidden="true">◆</span> See it in 3D</button>' : ''}` : hint;
        const b3 = $('.ptd3', info); if (b3) b3.onclick = () => open3D(p[4][0], p[4][1]);
      };
      svg.addEventListener('click', e => { const t = e.target.closest('.pp'); if (t) sel(t.dataset.k); });
      $$('.ptc', sec).forEach(b => b.onclick = () => sel(b.dataset.k));
    });
    $$('.ptq', app).forEach(b => b.onclick = () => {
      if (b.dataset.g) { const g = P.G.find(x => x.id === b.dataset.g); runSet('Parts: ' + g.title, shuffle(P.Q.filter(q => q.part[0] === g.id)), false, 0, 'parts'); }
      else { const t = P.T.find(x => x.id === b.dataset.t); runSet(t.title, t.quiz.map(id => QBY[id]).filter(Boolean), false, 0, 'parts'); }
      window.scrollTo(0, 0);
    });
    $('#ptAll').onclick = () => { runSet('Parts & names', shuffle(P.Q.slice()).slice(0, 20), false, 0, 'parts'); window.scrollTo(0, 0); };
    $$('[data-jump]', app).forEach(a => a.onclick = e => { e.preventDefault(); $('#ptg-' + a.dataset.jump).scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  };

  /* ---------------- takeoffs ---------------- */
  V.takeoff = (which) => {
    const b = D.TAKEOFF[which] || D.TAKEOFF.b1, key = D.TAKEOFF[which] ? which : 'b1';
    app.innerHTML = `<h1>Takeoff walkthroughs</h1><div class="row"><a class="btn ${key === 'b1' ? 'primary' : ''}" href="#takeoff/b1">Building 1</a><a class="btn ${key === 'b2' ? 'primary' : ''}" href="#takeoff/b2">Building 2</a></div>
      <h2>${b.title}</h2>${b.steps.map((s, i) => `<article class="card step"><h3><span class="n">${i + 1}</span>${s.h}</h3>${s.img ? `<figure class="pic"><img src="img/${s.img}.jpg" alt="" loading="lazy"><figcaption><a href="img/${s.img}.jpg" target="_blank" rel="noopener">Open full size ↗</a></figcaption></figure>` : ''}${s.body ? `<p>${s.body}</p>` : ''}${s.lines ? `<table class="tk">${s.lines.map(([a, c]) => `<tr><td>${a}</td><td>${c}</td></tr>`).join('')}</table>` : ''}</article>`).join('')}
      <div class="note test"><b>Bottom line</b>${b.total}</div>`;
  };

  /* ---------------- cheat sheet ---------------- */
  V.cheat = () => {
    let ut = '<table class="mini"><tr><th>Pitch</th>' + [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(r => `<td>${r}/12</td>`).join('') + '</tr><tr><th>Common</th>' + [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(r => `<td>${TG.unitCommon(r).toFixed(2)}</td>`).join('') + '</tr><tr><th>Hip/valley</th>' + [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(r => `<td>${TG.unitHip(r).toFixed(2)}</td>`).join('') + '</tr><tr><th>Multiplier</th>' + [3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(r => `<td>${TG.mult(r).toFixed(4)}</td>`).join('') + '</tr></table>';
    app.innerHTML = `<div class="cheat"><div class="row noprint"><button class="btn" onclick="window.print()">Print</button></div><h1>Truss test cheat sheet</h1>
    <div class="cols">
    <section><h3>Read the drawing</h3><ul><li>3 numbers = ft-in-16ths: 11-9-7 = 141.44". 2 numbers = in-16ths: 4-9 = 4 9/16".</li><li>Walls: 2x4 = 0-3-8 · 2x6 = 0-5-8. REQRD ≤ wall → OK. Bigger → not OK (designer fixes).</li><li>Hanger: factored reaction + MIN SEAT (2286 lb / 0-2-8). Hanger nails ≥ 3".</li><li>Uplift note → tie down each heel for that many lb.</li><li>A2(7) = 7 trusses. Ply 4 = 4 trusses fastened = girder.</li><li>DBS = diagonal brace spacing (20'). CBF = force per brace.</li></ul></section>
    <section><h3>Who does what</h3><ul><li><b>Building designer</b>: verifies dims, supports, loads; designs permanent bracing incl. <b>CLB diagonals</b>.</li><li><b>Truss engineer</b>: seals each truss as an individual component; shows CLB locations.</li><li><b>Fabricator</b>: layout + loads. <b>Manufacturer</b>: trusses + hangers.</li><li><b>Contractor</b>: buys & installs all bracing lumber.</li></ul></section>
    <section><h3>Bracing</h3><ul><li>3+ identical in a row → CLB + diagonals @ 20'. Fewer → T or I. Gable end → L (sheathing).</li><li>Narrow face, either side. T/L cover 90%. T/I nails: 1 row per ply, 3" @ 6", 3" from ends.</li><li>CLB nails/web: 2x3 1 · 2x4 2 · 2x6 3 · 2x8 4 · 2x10 5 · 2x12 6.</li><li>T weaker than CLB → no swap without redesign. 4-ply girder (6") → 2x8 T.</li><li>Missing mid CLB → 1/4 strength. 1 CLB 4×, 2 CLBs 9×.</li><li>Diagonals stop webs all buckling the same way. No diagonals = #1 collapse cause.</li></ul></section>
    <section><h3>Piggybacks & strapping</h3><ul><li>Base truss > 12' high → piggyback (shipping).</li><li>Flat-top strapping @ 24": rows = BC ÷ 2 ↑ + 1 (14-11-9 → 9).</li><li>Piggyback diagonals @ 10', underside: length ÷ 10 ↑ (×2 if ~20' wide).</li><li>Under valley framing: strap, don't sheathe (air + access); rows 4' shorter each.</li><li>Studded gable must bear full length.</li></ul></section>
    <section><h3>Bottom chords</h3><ul><li>No rigid ceiling: rows = span ÷ max (6.25/10) ↑ − 1 (50' → 7).</li><li>Cantilever = stress reversal (compression) → CLBs incl. end + diagonals @ 20'.</li></ul></section>
    <section><h3>Counting</h3><ul><li>CLB rows = braced webs per run of identical trusses.</li><li>Diagonals per row = L ÷ 20 ↑ + 1 (95' → 6).</li><li>Quote: CLB lf ÷ 16 ↑ + diagonals (one 2x4x16 each). 10 rows × 159.875' → 100 + 90 = 190.</li></ul></section>
    <section><h3>Girders</h3><ul><li>1–3 plies nailed. 4+ nailed + bolted: 1 bolt per chord panel (4/4 → 8).</li><li>Bolt ≥ plies × 1.5" + 1" (5 ply → 8.5"). 1 nut + 2 washers each. 1/2" bolt, 0.56" hole.</li><li>Side-loaded max 5 plies; top-loaded max 10. Stagger nails half a space.</li></ul></section>
    <section><h3>Lengths</h3><ul><li>Common unit = √(144 + rise²). Hip/valley = √(289 + rise²).</li><li>Rafter/jack = run × common. Hip = ½ span × hip. Valley = ½ <b>wing</b> span × valley.</li><li>Valley ridge board = ½ wing span. Longest valley jack = (½ wing − 2') × common.</li><li>Common jack TC = setback × common (6' @ 7/12 → 83.35").</li><li>Rake = (run + OH) × common. Eave fascia = length + 2 OH. Lookout = OH − 1.5".</li></ul></section>
    <section><h3>Areas & money</h3><ul><li>Multiplier = common ÷ 12. Area = shadow × mult. Sheets = ÷ 32 ↑ (waste only if told).</li><li>H-clips 4/sheet, 250/bag ↑.</li><li>Gable triangle: half base = H × 12 ÷ rise; area = half base × H.</li><li>BdFt (Mark's way): one foot = t × w × 12 in³ ÷ 144 = BdFt/Ft (2x3: 72 ÷ 144 = 0.5) → × length = BdFt/pc → × pcs.</li><li>BdFt/Ft: 2x3 .5 · 2x4 .667 · 2x6 1 · 2x8 1.333 · 2x10 1.667 · 2x12 2.</li><li>$/M ÷ 1000 = $ per BdFt (1234 → 1.234) × BdFt. Ply: sheets × 32 sq ft × $/sq ft. HST × 1.13.</li></ul></section>
    </div><h3>Unit lengths (inches per foot of run)</h3>${ut}</div>`;
  };

  /* ---------------- theme ---------------- */
  const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" fill="currentColor"/></svg>';
  const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/></g></svg>';
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('tt-theme', t); } catch (e) { }
    const b = $('#theme'); b.innerHTML = t === 'dark' ? SUN + 'Light' : MOON + 'Dark';
    const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t === 'dark' ? '#121417' : '#ffffff';
  }
  setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  $('#theme').onclick = () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');

  /* ---------------- router ---------------- */
  function route() {
    const [k, a, b] = (location.hash.replace('#', '') || 'home').split('/');
    const v = V[k] ? k : 'home';
    if (window.VIZ) window.VIZ.stop();
    $$('#nav a').forEach(x => x.classList.toggle('on', x.dataset.k === v));
    const on = $(`#nav a[data-k="${v}"]`); if (on) on.scrollIntoView({ block: 'nearest', inline: 'center' });
    V[v](a, b); window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);
  document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') === location.hash && !e.defaultPrevented) { e.preventDefault(); route(); } });
  setInterval(() => { const c = $('#cd'); if (c) c.textContent = countdown(); }, 30000);
  route();
})();
