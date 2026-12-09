/* 3D models with step-by-step animations (the 3D tab).
   Loaded only when the 3D tab opens. three.js r128 lives in assets/vendor.
   Units are feet, Y is up, and members are real size: a 2x4 is 1.5" × 3.5". */
(function () {
  'use strict';
  let T = null;                                    // THREE, once loaded
  const TH = 0.125, CH = 0.29, CH8 = 0.604, CH10 = 0.771, W12 = 0.9375;
  const clamp01 = t => Math.max(0, Math.min(1, t));
  const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim() || '#000';
  const SCENES = [];

  /* ---------------- loading ---------------- */
  function script(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('load ' + src)); document.head.appendChild(s); });
  }
  async function libs() {
    if (!window.THREE) await script('assets/vendor/three.min.js?v=r128');
    if (!window.THREE.OrbitControls) await script('assets/vendor/OrbitControls.js?v=r128');
    T = window.THREE;
  }

  /* ---------------- kit: what a scene builds with ---------------- */
  function Kit(view) {
    const V = (x, y, z) => new T.Vector3(x, y, z);
    const groups = {}, acc = {}, labels = {}, resets = [];
    const UNIT = new T.BoxGeometry(1, 1, 1).toNonIndexed();
    const BEAM = new T.BoxGeometry(1, 1, 1); BEAM.translate(0.5, 0, 0);
    const K = { V, groups, labels, TH, CH, CH8, CH10, W12, clamp01, ease };
    function grp(name) {
      if (!groups[name]) { const g = new T.Group(); g.name = name; g.userData.mats = []; g.userData.op = 1; view.scene.add(g); groups[name] = g; }
      return groups[name];
    }
    function mat(g, color, op, extra) {
      const m = new T.MeshStandardMaterial(Object.assign({ color, roughness: 0.78, metalness: 0, transparent: op < 1, opacity: op, depthWrite: op >= 1, side: op < 1 ? T.DoubleSide : T.FrontSide }, extra || {}));
      m.userData.base = op; grp(g).userData.mats.push(m); return m;
    }
    /* basis for a member from a to b: x along it, y = thickness direction (thick), z = depth */
    function basis(a, b, thickDir) {
      const e1 = b.clone().sub(a); const L = e1.length() || 1e-4; e1.divideScalar(L);
      const e2 = thickDir.clone().addScaledVector(e1, -thickDir.dot(e1));
      if (e2.lengthSq() < 1e-8) { e2.set(Math.abs(e1.y) < 0.9 ? 0 : 1, Math.abs(e1.y) < 0.9 ? 1 : 0, 0); e2.addScaledVector(e1, -e2.dot(e1)); }
      e2.normalize(); const e3 = new T.Vector3().crossVectors(e1, e2);
      return { e1, e2, e3, L };
    }
    /* static member: merged into one mesh per group and colour when the scene is done */
    K.box = (g, a, b, thick, depth, color, thickDir) => {
      const { e1, e2, e3, L } = basis(a, b, thickDir || V(0, 0, 1));
      const m = new T.Matrix4().makeBasis(e1.multiplyScalar(L), e2.multiplyScalar(thick), e3.multiplyScalar(depth));
      m.setPosition(a.clone().add(b).multiplyScalar(0.5));
      const key = g + '|' + color; (acc[key] = acc[key] || { g, color, m: [] }).m.push(m);
    };
    /* animated member: its own mesh, grows from a toward b with K.grow(mesh, t) */
    K.beam = (g, a, b, thick, depth, color, thickDir, op) => {
      const { e1, e2, e3, L } = basis(a, b, thickDir || V(0, 0, 1));
      const mesh = new T.Mesh(BEAM, mat(g, color, op == null ? 1 : op));
      mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(e1, e2, e3));
      mesh.position.copy(a); mesh.scale.set(L, thick, depth);
      mesh.userData = { a: a.clone(), b: b.clone(), L };
      grp(g).add(mesh); return mesh;
    };
    K.grow = (mesh, t) => { mesh.scale.x = Math.max(1e-4, mesh.userData.L * t); mesh.visible = t > 0.001; };
    K.place = (mesh, a, b, thickDir) => {
      const { e1, e2, e3, L } = basis(a, b, thickDir);
      mesh.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(e1, e2, e3)); mesh.position.copy(a); mesh.scale.x = L; mesh.userData.L = L;
    };
    /* member made of short pieces so it can bend: set(f) moves the point at s (0..1) by f(s) */
    K.bendy = (g, a, b, n, thick, depth, color, thickDir) => {
      const segs = [], P = s => a.clone().lerp(b, s);
      for (let i = 0; i < n; i++) segs.push(K.beam(g, P(i / n), P((i + 1) / n), thick, depth, color, thickDir));
      const o = { segs, a, b, set(f) { for (let i = 0; i < n; i++) { const s0 = i / n, s1 = (i + 1) / n, p0 = P(s0).add(f(s0)), p1 = P(s1).add(f(s1)), d = p1.clone().sub(p0).normalize().multiplyScalar(depth * 0.12); K.place(segs[i], p0.sub(d), p1.add(d), thickDir); } } };
      return o;
    };
    /* flat polygon (sheathing, ceilings): convex point list */
    K.panel = (g, pts, color, op) => {
      const pos = [];
      for (let i = 1; i < pts.length - 1; i++) [pts[0], pts[i], pts[i + 1]].forEach(p => pos.push(p.x, p.y, p.z));
      const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.computeVertexNormals();
      const mesh = new T.Mesh(geo, mat(g, color, op == null ? 1 : op, { side: T.DoubleSide })); grp(g).add(mesh); return mesh;
    };
    K.sphere = (g, p, r, color) => { const s = new T.Mesh(new T.SphereGeometry(r, 18, 12), mat(g, color, 1)); s.position.copy(p); grp(g).add(s); return s; };
    K.cone = (g, p, dir, len, color) => {
      const m = new T.Mesh(new T.ConeGeometry(len * 0.32, len, 14), mat(g, color, 1));
      m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, 1, 0), dir.clone().normalize()); grp(g).add(m); return m;
    };
    /* label shown over the model; key decides when it shows */
    K.label = (key, p, html, cls) => { labels[key] = { p: p.clone(), html, cls: cls || '' }; };
    /* dimension line: extension lines, the line, ticks, and a label in the middle */
    K.dim = (key, a, b, text, off, cls) => {
      const g = 'dim:' + key, o = off || V(0, 0, 0), a2 = a.clone().add(o), b2 = b.clone().add(o);
      const ink = cls === 'red' ? '#d7261e' : view.ink;
      const dir = b2.clone().sub(a2).normalize();
      let side = o.lengthSq() > 1e-6 ? o.clone() : new T.Vector3().crossVectors(dir, V(0, 1, 0));
      if (side.lengthSq() < 1e-6) side = Math.abs(dir.x) < 0.9 ? V(1, 0, 0) : V(0, 0, 1);
      side.addScaledVector(dir, -side.dot(dir)).normalize();
      const thickDir = new T.Vector3().crossVectors(dir, side).normalize();
      const w = 0.07;
      K.beamStatic(g, a2, b2, w, w, ink, thickDir);
      if (o.lengthSq() > 1e-6) { K.beamStatic(g, a, a2.clone().addScaledVector(o.clone().normalize(), 0.5), 0.04, 0.04, ink, dir); K.beamStatic(g, b, b2.clone().addScaledVector(o.clone().normalize(), 0.5), 0.04, 0.04, ink, dir); }
      const tk = side.clone().add(dir).normalize().multiplyScalar(0.5);
      [a2, b2].forEach(p => K.beamStatic(g, p.clone().sub(tk), p.clone().add(tk), w, w, ink, thickDir));
      K.label(key, a2.clone().add(b2).multiplyScalar(0.5), text, 'dim ' + (cls || ''));
      grp(g).userData.dim = true;
    };
    K.beamStatic = (g, a, b, thick, depth, color, thickDir) => { const m = K.beam(g, a, b, thick, depth, color, thickDir); m.material.userData.dim = color === view.ink; return m; };
    K.onReset = fn => resets.push(fn);
    K.reset = () => resets.forEach(f => f());
    /* a planar truss. def: tc = top chord line [[u,v]...], bc = [u0,u1], webs = [[u,'T'|'B',u,'T'|'B'] | [u,v,u,v]], verts = [u..] */
    K.tcAt = (tc, u) => {
      for (let i = 0; i < tc.length - 1; i++) { const [u1, v1] = tc[i], [u2, v2] = tc[i + 1]; if (u >= u1 - 1e-6 && u <= u2 + 1e-6) return v1 + (v2 - v1) * (u - u1) / ((u2 - u1) || 1); }
      return tc[tc.length - 1][1];
    };
    K.members = def => {
      const ch = def.ch || CH, out = [];
      for (let i = 0; i < def.tc.length - 1; i++) {
        const [u1, v1] = def.tc[i], [u2, v2] = def.tc[i + 1], l = Math.hypot(u2 - u1, v2 - v1);
        let nu = (v2 - v1) / l, nv = -(u2 - u1) / l; if (nv > 0) { nu = -nu; nv = -nv; }
        out.push({ a: [u1 + nu * ch / 2, v1 + nv * ch / 2], b: [u2 + nu * ch / 2, v2 + nv * ch / 2], ch, k: 'tc' });
      }
      if (def.bc) out.push({ a: [def.bc[0], ch / 2], b: [def.bc[1], ch / 2], ch, k: 'bc' });
      const J = (u, s) => typeof s === 'number' ? [u, s] : s === 'T' ? [u, K.tcAt(def.tc, u) - ch * 0.75] : [u, ch / 2];
      (def.webs || []).forEach(w => out.push({ a: J(w[0], w[1]), b: J(w[2], w[3]), ch: CH, k: 'web' }));
      (def.verts || []).forEach(u => out.push({ a: [u, ch * 0.9], b: [u, K.tcAt(def.tc, u) - ch * 0.8], ch: CH, k: 'web' }));
      return out;
    };
    K.truss = (g, def, place, normal, color, webColor, plies) => {
      const n = plies || 1;
      K.members(def).forEach(m => {
        for (let p = 0; p < n; p++) {
          const off = normal.clone().multiplyScalar((p - (n - 1) / 2) * (TH + 0.01));
          K.box(g, place(m.a[0], m.a[1]).add(off), place(m.b[0], m.b[1]).add(off), TH, m.ch, m.k === 'web' ? (webColor || color) : color, normal);
        }
      });
    };
    K.finish = () => {
      const base = UNIT.attributes.position.array, nb = UNIT.attributes.normal.array, nv = base.length / 3;
      Object.values(acc).forEach(({ g, color, m }) => {
        const pos = new Float32Array(m.length * nv * 3), nor = new Float32Array(m.length * nv * 3);
        const v = new T.Vector3(), nm = new T.Matrix3();
        m.forEach((M, i) => {
          nm.getNormalMatrix(M);
          for (let k = 0; k < nv; k++) {
            v.set(base[k * 3], base[k * 3 + 1], base[k * 3 + 2]).applyMatrix4(M); pos.set([v.x, v.y, v.z], (i * nv + k) * 3);
            v.set(nb[k * 3], nb[k * 3 + 1], nb[k * 3 + 2]).applyMatrix3(nm).normalize(); nor.set([v.x, v.y, v.z], (i * nv + k) * 3);
          }
        });
        const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
        grp(g).add(new T.Mesh(geo, mat(g, color, 1)));
      });
    };
    K.grp = grp;
    return K;
  }

  /* ---------------- the viewer: canvas, labels, step player ---------------- */
  function Viewer(host, def, start) {
    const self = this;
    host.innerHTML = `<div class="v3">
      <div class="v3stage"><canvas aria-label="3D model: ${def.title}"></canvas><div class="v3labs"></div>
        <div class="v3tools"><button type="button" class="v3b" data-a="reset" title="Put the camera back for this step">⟲ View</button><button type="button" class="v3b" data-a="full" title="Bigger model">⤢</button></div>
        <div class="v3hint">Drag to turn · pinch or scroll to zoom · two fingers to move</div></div>
      <div class="v3panel"><div class="dots v3dots"></div><div class="v3count"></div><h2 class="v3h"></h2><div class="v3cap"></div>
        <div class="v3btns"><button class="btn" type="button" data-d="-1">◀ Back</button><button class="btn" type="button" data-a="replay">↺ Replay</button><button class="btn primary" type="button" data-d="1">Next ▶</button></div></div></div>`;
    const stage = host.querySelector('.v3stage'), canvas = host.querySelector('canvas'), labsEl = host.querySelector('.v3labs');
    this.ink = css('--ink');
    const renderer = new T.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(40, 1, 0.5, 2000);
    const controls = new T.OrbitControls(camera, canvas);
    controls.enableDamping = true; controls.dampingFactor = 0.12; controls.screenSpacePanning = true; controls.maxPolarAngle = Math.PI;
    scene.add(new T.HemisphereLight(0xffffff, 0xb3ada2, 0.72));
    const sun = new T.DirectionalLight(0xffffff, 0.62); sun.position.set(-60, 120, 90); scene.add(sun);
    const fill = new T.DirectionalLight(0xffffff, 0.3); fill.position.set(80, 40, -70); scene.add(fill);
    this.scene = scene; this.camera = camera;
    const K = Kit(this);
    const S = def.build(K); K.finish();
    const steps = S.steps;
    /* labels */
    const labEls = {};
    Object.entries(K.labels).forEach(([k, L]) => { const e = document.createElement('div'); e.className = 'v3lab ' + L.cls; e.innerHTML = L.html; labsEl.appendChild(e); labEls[k] = e; });
    /* theme */
    const theme = () => {
      renderer.setClearColor(new T.Color(css('--sheet')), 1);
      self.ink = css('--ink');
      Object.values(K.groups).forEach(g => g.userData.mats.forEach(m => { if (m.userData.dim) m.color.set(self.ink); }));
    };
    theme();
    const mo = new MutationObserver(theme); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    /* sizing */
    let W = 1, H = 1;
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix(); };
    const ro = new ResizeObserver(size); ro.observe(stage); size();
    /* opacity tweens per group */
    const opNow = {}, opFrom = {}, opTo = {}; let opT = 1;
    const setOp = (g, o) => {
      opNow[g.name] = o; g.visible = o > 0.004;
      g.userData.mats.forEach(m => { const op = o * m.userData.base; m.opacity = op; const tr = op < 0.999; if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; } m.depthWrite = !tr; });
    };
    Object.values(K.groups).forEach(g => setOp(g, 0));
    /* camera */
    let camFrom = null, camTo = null, camT = 1;
    const camFor = c => {
      const p = new T.Vector3(c[0], c[1], c[2]), t = new T.Vector3(c[3], c[4], c[5]), f = c[6] || 40;
      const k = Math.min(2.3, Math.max(1, 1.35 / camera.aspect)) * Math.tan(20 * Math.PI / 180) / Math.tan(f / 2 * Math.PI / 180);
      return { p: t.clone().add(p.sub(t).multiplyScalar(k)), t, f };
    };
    /* step state */
    let cur = -1, runT = 1, runDur = 1.6, runDelay = 0;
    const dotsEl = host.querySelector('.v3dots');
    dotsEl.innerHTML = steps.map((s, i) => `<i data-i="${i}" title="${s.h.replace(/"/g, '')}"></i>`).join('');
    const go = (k, again) => {
      k = Math.max(0, Math.min(steps.length - 1, k));
      const st = steps[k];
      K.reset(); for (let i = 0; i < k; i++) if (steps[i].run) steps[i].run(1);
      if (st.run) st.run(0);
      const vis = Object.assign({}, S.base || {}, st.vis || {});
      Object.values(K.groups).forEach(g => { if (g.userData.dim) return; opFrom[g.name] = opNow[g.name] || 0; opTo[g.name] = vis[g.name] != null ? vis[g.name] : 0; });
      opT = 0;
      const show = new Set(st.labels || []);
      Object.entries(labEls).forEach(([key, e]) => e.classList.toggle('on', show.has(key)));
      Object.values(K.groups).forEach(g => { if (g.userData.dim) { const on = show.has(g.name.slice(4)); setOp(g, on ? 1 : 0); } });
      if (!again || k !== cur) { camFrom = { p: camera.position.clone(), t: controls.target.clone(), f: camera.fov }; camTo = camFor(st.cam); camT = cur < 0 ? 1 : 0; if (cur < 0) { camera.position.copy(camTo.p); controls.target.copy(camTo.t); camera.fov = camTo.f; camera.updateProjectionMatrix(); } }
      renderer.clippingPlanes = st.clip != null ? [new T.Plane(new T.Vector3(0, -1, 0), st.clip)] : [];
      cur = k; runT = 0; runDur = st.dur || 1.6; runDelay = st.run ? 0.55 : 0;
      host.querySelector('.v3count').textContent = `Step ${k + 1} of ${steps.length}`;
      host.querySelector('.v3h').textContent = st.h;
      host.querySelector('.v3cap').innerHTML = st.cap;
      host.querySelector('[data-d="-1"]').disabled = k === 0;
      const nx = host.querySelector('[data-d="1"]'); nx.textContent = k === steps.length - 1 ? 'Start over ↺' : 'Next ▶';
      host.querySelector('[data-a="replay"]').style.visibility = st.run ? 'visible' : 'hidden';
      [...dotsEl.children].forEach((d, i) => d.className = i === k ? 'on' : i < k ? 'past' : '');
      if (def.onStep) def.onStep(k);
    };
    host.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const d = +b.dataset.d; go(d > 0 && cur === steps.length - 1 ? 0 : cur + d); });
    host.querySelector('[data-a="replay"]').onclick = () => go(cur, true);
    const recenter = () => { camFrom = { p: camera.position.clone(), t: controls.target.clone(), f: camera.fov }; camTo = camFor(steps[cur].cam); camT = 0; };
    host.querySelector('[data-a="reset"]').onclick = recenter;
    host.querySelector('[data-a="full"]').onclick = () => { host.querySelector('.v3').classList.toggle('big'); setTimeout(() => { size(); recenter(); }, 30); };
    dotsEl.onclick = e => { const i = e.target.closest('i'); if (i) go(+i.dataset.i); };
    /* loop */
    let last = performance.now(), raf = 0, alive = true;
    const v = new T.Vector3();
    const frame = now => {
      if (!alive) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (camT < 1) {
        camT = Math.min(1, camT + dt / 1.0); const e = ease(camT);
        camera.position.lerpVectors(camFrom.p, camTo.p, e); controls.target.lerpVectors(camFrom.t, camTo.t, e);
        const f = (camFrom.f || 40) + ((camTo.f || 40) - (camFrom.f || 40)) * e; if (Math.abs(camera.fov - f) > 0.01) { camera.fov = f; camera.updateProjectionMatrix(); }
      }
      if (opT < 1) { opT = Math.min(1, opT + dt / 0.5); Object.values(K.groups).forEach(g => { if (!g.userData.dim && opTo[g.name] != null) setOp(g, opFrom[g.name] + (opTo[g.name] - opFrom[g.name]) * ease(opT)); }); }
      const st = steps[cur];
      if (st && st.run && runT < 1) {
        if (runDelay > 0) runDelay -= dt; else { runT = Math.min(1, runT + dt / runDur); st.run(runT); }
      } else if (st && st.loop) st.loop(now / 1000);
      controls.update();
      renderer.render(scene, camera);
      Object.entries(labEls).forEach(([key, e]) => {
        if (!e.classList.contains('on')) return;
        v.copy(K.labels[key].p).project(camera);
        if (v.z > 1 || v.z < -1) { e.style.visibility = 'hidden'; return; }
        e.style.visibility = 'visible';
        e.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px) translate(-50%,-50%)`;
      });
      raf = requestAnimationFrame(frame);
    };
    go(start || 0);
    raf = requestAnimationFrame(frame);
    this.go = go;
    this.dispose = () => { alive = false; cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); controls.dispose(); renderer.dispose(); scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); };
  }

  /* =====================================================================
     Scene 1: the Quiz 2 building. Main part 36' × 95', wing 24' × 8', 7/12.
     X runs along the 95' length, Z across the 36' span, the wing points +Z.
     ===================================================================== */
  SCENES.push({
    id: 'quiz2', title: 'Quiz 2 building: valleys and hips', sub: 'The ridge board for the valley, valleys, valley jacks, CLB diagonals, hips and jacks',
    tags: 'Quiz 2 #1, #3, #4, #5, #8, #9, #10, #11, #12',
    build(K) {
      const { V } = K, R = 7 / 12, SPAN = 36, LEN = 95, WX0 = 35.5, WX1 = 59.5, WC = 47.5, WZ1 = 44;
      const C = { main: '#d8b07a', mainW: '#e6c592', key: '#c98b3c', wing: '#8fb3dc', wingW: '#a9c5e6', gable: '#c9a26c', wall: '#bdb6aa',
        ridge: '#d7261e', valley: '#f07c12', jack: '#14a3b8', strap: '#2f9e57', sheath: '#c79b5b', clb: '#d7261e', diag: '#2a6df0', girder: '#e07474', hip: '#f0c25e', jk: '#cdbb98', hipline: '#d7261e' };
      const yS = z => (SPAN - z) * R, yN = z => z * R;                 // main roof height on the south / north slope
      /* walls, cut off 3' below the plates */
      const wall = (a, b) => K.box('walls', V(a[0], -1.6, a[1]), V(b[0], -1.6, b[1]), 0.46, 3.2, C.wall, V(0, 1, 0).cross(V(b[0] - a[0], 0, b[1] - a[1])).normalize());
      wall([0, 0], [LEN, 0]); wall([0, 0], [0, SPAN]); wall([LEN, 0], [LEN, SPAN]);
      wall([0, SPAN], [WX0, SPAN]); wall([WX1, SPAN], [LEN, SPAN]);
      wall([WX0, SPAN], [WX0, WZ1]); wall([WX1, SPAN], [WX1, WZ1]); wall([WX0, WZ1], [WX1, WZ1]);
      /* main trusses (span along Z) */
      const mainDef = { tc: [[0, 0], [18, 10.5], [36, 0]], bc: [0, 36], webs: [[6, 'T', 8, 'B'], [8, 'B', 12, 'T'], [12, 'T', 18, 'B'], [18, 'B', 18, 'T'], [18, 'B', 24, 'T'], [24, 'T', 28, 'B'], [28, 'B', 30, 'T']] };
      const atX = x => (u, v) => V(x, v, u);
      for (let x = 2; x <= 94; x += 2) {
        const g = x === 48 ? 'mainKey' : (x < 18 || x > 77) ? 'mainEnds' : 'mainMid';
        K.truss(g, mainDef, atX(x), V(1, 0, 0), x === 48 ? C.key : C.main, x === 48 ? '#d9a35c' : C.mainW);
      }
      /* gable ends: studs @ 24" (gable version) */
      const studs = []; for (let u = 2; u < 36; u += 2) studs.push(u);
      [0, LEN].forEach(x => K.truss('gableMain', { tc: mainDef.tc, bc: [0, 36], verts: studs }, atX(x), V(1, 0, 0), C.gable));
      /* wing trusses (span along X), last one on the main wall line */
      const wingDef = { tc: [[0, 0], [12, 7], [24, 0]], bc: [0, 24], webs: [[6, 'T', 8, 'B'], [8, 'B', 12, 'T'], [12, 'T', 16, 'B'], [16, 'B', 18, 'T']] };
      const atZ = z => (u, v) => V(WX0 + u, v, z);
      for (let z = 36; z <= 42; z += 2) K.truss('wing', wingDef, atZ(z), V(0, 0, 1), C.wing, C.wingW);
      const wst = []; for (let u = 2; u < 24; u += 2) wst.push(u);
      K.truss('wingGable', { tc: wingDef.tc, bc: [0, 24], verts: wst }, atZ(WZ1), V(0, 0, 1), C.gable);
      /* sheathing (gable version and hip version) */
      const sh = (g, pts, op) => K.panel(g, pts.map(p => V(p[0], p[1] + 0.03, p[2])), C.sheath, op == null ? 0.55 : op);
      const south = (x, z) => [x, yS(z), z], north = (x, z) => [x, yN(z), z];
      const mainSheath = (g, xr0) => {
        const xr1 = LEN - xr0;
        sh(g, [north(0, 0), north(LEN, 0), north(xr1, 18), north(xr0, 18)]);
        sh(g, [south(0, 36), south(xr0, 18), south(WX0, 18), south(WX0, 36)]);
        sh(g, [south(WX1, 36), south(WX1, 18), south(xr1, 18), south(LEN, 36)]);
        sh(g, [south(WX0, 24), south(WX0, 18), south(WX1, 18), south(WX1, 24)]);
        sh(g, [south(WX0, 36), south(WX0, 24), south(WC, 24)]);
        sh(g, [south(WX1, 36), south(WC, 24), south(WX1, 24)]);
        if (xr0 > 0) { sh(g, [[0, 0, 0], [xr0, 10.5, 18], [0, 0, 36]]); sh(g, [[LEN, 0, 0], [LEN, 0, 36], [xr1, 10.5, 18]]); }
      };
      mainSheath('sheathMain', 0); mainSheath('sheathHip', 18);
      sh('sheathWing', [[WX0, 0, WZ1], [WC, 7, WZ1], [WC, 7, 24], [WX0, 0, 36]]);
      sh('sheathWing', [[WX1, 0, WZ1], [WX1, 0, 36], [WC, 7, 24], [WC, 7, WZ1]]);
      /* the triangle under the valley: 2x4 strapping @ 24" instead of plywood */
      const nS = V(0, 1, R).normalize();
      for (let z = 25; z <= 35; z += 2) { const d = 36 - z; K.box('strap', V(WX0 + d + 0.3, yS(z) + 0.07, z), V(WX1 - d - 0.3, yS(z) + 0.07, z), TH, CH, C.strap, nS); }
      /* conventional valley framing: ridge board, valley boards, jacks */
      const rb = K.beam('ridge', V(WC, 7 - CH10 / 2, 36), V(WC, 7 - CH10 / 2, 24), TH, CH10, C.ridge, V(1, 0, 0));
      const vL = K.beam('valleys', V(WX0, 0.22, 36), V(WC, 7.22 - 0.25, 24 + 0.25), TH, W12, C.valley, nS);
      const vR = K.beam('valleys', V(WX1, 0.22, 36), V(WC, 7.22 - 0.25, 24 + 0.25), TH, W12, C.valley, nS);
      const jacks = [];
      [34, 32, 30, 28, 26].forEach(z => {
        const d = 36 - z, yv = d * R + 0.3;
        jacks.push(K.beam('jacks', V(WC - 0.1, 7 - 0.35, z), V(WX0 + d + 0.2, yv + 0.25, z), TH, CH8, C.jack, V(0, 0, 1)));
        jacks.push(K.beam('jacks', V(WC + 0.1, 7 - 0.35, z), V(WX1 - d - 0.2, yv + 0.25, z), TH, CH8, C.jack, V(0, 0, 1)));
      });
      const land = K.sphere('land', V(WC, 7, 24), 0.42, '#d7261e');
      /* wing ridge line (to look at) */
      K.beam('wingRidge', V(WC, 7.05, WZ1), V(WC, 7.05, 36), 0.12, 0.12, C.ridge, V(1, 0, 0));
      /* CLB row on web 12T–18B with 6 diagonals over the 95' */
      const wd = V(0, -7, 6).normalize(), wn = V(0, 6, 7).normalize(), mid = V(0, 3.5, 15), off = CH / 2 + TH / 2;
      K.box('clb', V(2, 0, 0).add(mid).addScaledVector(wn, off), V(94, 0, 0).add(mid).addScaledVector(wn, off), TH, CH, C.clb, wn);
      const diagX = [2, 18, 34, 50, 66, 82];
      diagX.forEach((x0, i) => {
        const a = V(x0, 7 - 0.4, 12 + 0.35).addScaledVector(wn, -off), b = V(x0 + 12, 0.4, 18 - 0.35).addScaledVector(wn, -off);
        K.box('clbDiag', a, b, TH, CH, C.diag, wn);
        K.label('d' + (i + 1), a.clone().lerp(b, 0.5).add(V(0, 0.9, 0)), String(i + 1), 'v3num');
      });
      /* hip version: girder at the 6' setback, step-down hip trusses, jacks */
      const hipEnd = (g, X) => {                       // X(u) maps distance from the end wall to x
        K.truss(g + 'G', { tc: [[0, 0], [6, 3.5], [30, 3.5], [36, 0]], bc: [0, 36], verts: [6, 12, 18, 24, 30], webs: [[6, 'B', 12, 'T'], [12, 'B', 18, 'T'], [24, 'T', 30, 'B'], [18, 'T', 24, 'B']] }, (u, v) => V(X(6), v, u), V(1, 0, 0), C.girder, '#e99a9a', 2);
        [8, 10, 12, 14, 16].forEach(s => {
          const h = s * R, wv = [s, 36 - s], webs = [[s, 'T', 18, 'B'], [18, 'B', 36 - s, 'T']];
          if (h > 2.5) wv.push(18);
          K.truss(g, { tc: [[0, 0], [s, h], [36 - s, h], [36, 0]], bc: [0, 36], verts: wv, webs }, (u, v) => V(X(s), v, u), V(1, 0, 0), C.hip, '#f4d27f');
        });
        for (let z = 2; z <= 34; z += 2) {           // end jacks from the end wall to the girder; corner ones stop at the hip
          const run = Math.min(6, z, 36 - z), def = { tc: [[0, 0], [run, run * R]], bc: [0, 6], verts: [run - 0.12] };
          K.truss(z >= 6 && z <= 30 ? g + 'J' : g, def, (u, v) => V(X(u), v, z), V(0, 0, 1), C.jk, '#dccba9');
        }
        [2, 4].forEach(x => [[0, 1], [36, -1]].forEach(([z0, s]) => K.truss(g, { tc: [[0, 0], [x, x * R]], bc: [0, x], verts: [x - 0.12] }, (u, v) => V(X(x), v, z0 + s * u), V(1, 0, 0), C.jk, '#dccba9')));
        [[0, 1], [36, -1]].forEach(([z0, s]) => K.box(g + 'Line', V(X(0), 0.15, z0), V(X(18), 10.5 + 0.15, 18), 0.16, 0.16, C.hipline, V(0, 1, 0)));
      };
      hipEnd('hipW', u => u); hipEnd('hipE', u => LEN - u);
      const ZJ = 18, cjDef = { tc: [[0, 0], [6, 6 * R]], bc: [0, 6], verts: [5.88] };
      K.truss('cjKey', cjDef, (u, v) => V(u, v, ZJ), V(0, 0, 1), C.jk, '#dccba9');
      const tcm = K.members(cjDef)[0];
      K.box('cjTC', V(tcm.a[0], tcm.a[1], ZJ), V(tcm.b[0], tcm.b[1], ZJ), TH + 0.06, CH + 0.06, '#14a3b8', V(0, 0, 1));
      K.dim('cjRun', V(0, -0.05, ZJ), V(6, -0.05, ZJ), "run 6' = the setback", V(0, -0.9, 0));
      K.dim('cjRise', V(6.3, 0, ZJ), V(6.3, 3.5, ZJ), "rise 6 × 7/12 = 3.5'", V(1.1, 0, 0));
      K.label('cjTop', V(2.3, 2.75, ZJ), 'top chord: 6 × 13.89" = 83.35"', 'cyan');
      K.label('cjGird', V(6.2, 4.15, ZJ), 'hip girder (end-on)', 'red');
      K.label('cjWall', V(0, -2.1, ZJ), 'end wall', '');
      K.box('cjStub', V(0, -1.6, ZJ - 1.5), V(0, -1.6, ZJ + 1.5), 0.46, 3.2, C.wall, V(1, 0, 0));
      [-1, 1].forEach(sd => { const x = 6 + sd * (TH + 0.01) / 2;          /* a short piece of the 2-ply hip girder, seen end-on */
        K.box('cjGstub', V(x, 3.5 - CH / 2 - 0.02, ZJ - 1.4), V(x, 3.5 - CH / 2 - 0.02, ZJ + 1.4), TH, CH, C.girder, V(1, 0, 0));
        K.box('cjGstub', V(x, CH / 2, ZJ - 1.4), V(x, CH / 2, ZJ + 1.4), TH, CH, C.girder, V(1, 0, 0));
        K.box('cjGstub', V(x, CH, ZJ + 1.1), V(x, 3.5 - CH, ZJ + 1.1), TH, CH, '#e99a9a', V(1, 0, 0)); });
      /* hip version commons only run between the hips (x 18–76) */
      /* labels and dimensions */
      const red = 'red';
      K.dim('span', V(-1, 0, 0), V(-1, 0, 36), "36' span", V(-3, 0, 0));
      K.dim('len', V(0, 0, -1), V(95, 0, -1), "95'", V(0, 0, -3));
      K.dim('wspan', V(WX0, 0, WZ1 + 0.5), V(WX1, 0, WZ1 + 0.5), "wing span 24'", V(0, 0, 2.5));
      K.dim('wlen', V(WX1 + 0.5, 0, 36), V(WX1 + 0.5, 0, WZ1), "8'", V(2.5, 0, 0));
      K.dim('half', V(WX0, 0, WZ1 + 0.6), V(WC, 0, WZ1 + 0.6), "12'", V(0, 0, 1.2));
      K.dim('rise', V(WC + 0.4, 0, WZ1 + 0.6), V(WC + 0.4, 7, WZ1 + 0.6), "7' = 12 × 7/12", V(0, 0, 0), red);
      K.dim('rb', V(WC, 7.9, 36), V(WC, 7.9, 24), "ridge board 12'", V(0, 0.6, 0), red);
      K.dim('in12', V(49, 0.15, 36), V(49, 0.15, 24), "12' in from the wall", V(0, 0, 0));
      K.dim('mh', V(49, 0, 24), V(49, 7, 24), "main roof 7' high here", V(0, 0, 0));
      K.dim('rbPlan', V(WC + 1.2, 7.4, 36), V(WC + 1.2, 7.4, 24), "12'", V(0, 0, 0), red);
      K.dim('wPlan', V(WX0, 0.2, 37.2), V(WX1, 0.2, 37.2), "24'", V(0, 0, 0));
      K.dim('setback', V(0, 0.1, -1.2), V(6, 0.1, -1.2), "6' setback", V(0, 0, -1.6), red);
      K.dim('hipRun', V(0, 0.1, 37.4), V(18, 0.1, 37.4), "18' = ½ of 36'", V(0, 0, 1.4));
      K.label('lands', V(WC, 8.4, 23.2), 'lands here', 'red');
      K.label('wr', V(WC, 8.3, 41.5), 'wing ridge', '');
      K.label('mainT', V(26, 11.4, 18), 'main trusses run through', '');
      K.label('wingT', V(WC, 8.6, 40), 'wing trusses stop at the main wall', 'blue');
      K.label('v45', V(41.5, 4.6, 30), '45°', '');
      K.label('valley', V(40.6, 3.2, 31.2), "valley: 12' run → 18.38'", 'orange');
      K.label('jack', V(42.8, 5.2, 34), 'longest jack: 10\' run → 138.92"', 'cyan');
      K.label('strap', V(WC, 2.4, 31), '2x4 strapping @ 24", no plywood', 'green');
      K.label('clb', V(60, 4.6, 15.6), 'CLB, 95\' long', 'red');
      K.label('hipL', V(9, 6.6, 27), "hip: 18' run → 27.58'", 'red');
      K.label('girder', V(6, 4.8, 9), 'hip girder (2 ply)', 'red');
      K.label('cjack', V(3, 3, 21), 'common jack: 6 × 13.89" = 83.35"', '');
      K.label('valley2', V(40.6, 3.2, 31.2), 'valley: still 12\' run → 220.6"', 'orange');
      /* animation state */
      K.onReset(() => { K.grow(rb, 0); K.grow(vL, 0); K.grow(vR, 0); jacks.forEach(j => K.grow(j, 0)); land.scale.setScalar(0.001); });
      const growJacks = t => jacks.forEach((j, i) => K.grow(j, ease(clamp01(t * 5.5 - Math.floor(i / 2)))));
      const clamp01 = K.clamp01, ease = K.ease;
      const gableSet = { walls: 1, mainMid: 1, mainEnds: 1, mainKey: 1, gableMain: 1, wing: 1, wingGable: 1 };
      const done = { ridge: 1, valleys: 1, jacks: 1 };
      return {
        base: {},
        steps: [
          { h: 'The Quiz 2 building', cam: [128, 62, 118, 47.5, 2, 22], vis: Object.assign({}, gableSet, { sheathMain: 0.55, sheathWing: 0.55 }), labels: ['span', 'len', 'wspan', 'wlen'],
            cap: 'Main part <b>36\' × 95\'</b> (trusses span 36\'). Smaller part <b>24\' × 8\'</b> (trusses span 24\'). Pitch <b>7/12</b>, trusses 24" o.c. Drag to turn it.' },
          { h: 'Where the two roofs meet', cam: [84, 34, 78, 47.5, 4, 30], vis: Object.assign({}, gableSet, { mainEnds: 0.15, gableMain: 0.15 }), labels: ['mainT', 'wingT'],
            cap: 'The <b>main trusses run straight through</b> (tan). The <b>wing trusses</b> (blue) stop at the main wall. On top of the main roof, between the two, is a gap that gets framed by hand: the <b>conventional valley framing</b>.' },
          { h: 'The wing ridge is 7\' up', cam: [47.5, 9, 80, 47.5, 4.5, 38], vis: Object.assign({}, gableSet, { wingGable: 0.25, mainMid: 0.22, mainKey: 0.22, mainEnds: 0.1, gableMain: 0.1, wingRidge: 1 }), labels: ['wspan', 'half', 'rise', 'wr'],
            cap: 'Wing span 24\' → the ridge is in the middle, <b>12\'</b> from each wall. Its height: 12 × 7/12 = <b>7\'</b> above the wall plates.' },
          { h: 'Follow the ridge until it lands', cam: [80, 8, 31, 47.5, 4.5, 31, 22], vis: { mainKey: 1, wing: 0.3, wingGable: 0.2, wingRidge: 1, ridge: 1, land: 1 }, labels: ['in12', 'mh', 'rb', 'lands'], dur: 2.4,
            run: t => { K.grow(rb, ease(t)); land.scale.setScalar(t > 0.97 ? 1 : 0.001); },
            cap: 'Seen from the side: the wing ridge keeps going past the main wall, level at 7\', until it hits the main roof. The main roof climbs at the same 7/12, so it\'s 7\' high <b>12\' in</b> from its wall. That\'s where the ridge lands. The red piece is the <b>ridge board</b>.' },
          { h: 'Ridge board = ½ the wing span', cam: [47.5, 50, 31, 47.5, 0, 30.5], vis: Object.assign({}, gableSet, { mainMid: 0.25, mainKey: 0.25, mainEnds: 0.12, gableMain: 0.12, wing: 0.6, ridge: 1, land: 1, valleys: 1 }), labels: ['rbPlan', 'wPlan', 'v45'],
            run: t => { K.grow(vL, t); K.grow(vR, t); }, dur: 1.2,
            cap: 'From above: the ridge board is <b>12\'</b> (Quiz 2 #3). Both roofs have the same pitch, so the valleys run at <b>45°</b> and the ridge board is always <b>half the wing span</b>. Building 1: 30\' wing → 15\'.' },
          { h: 'The two valleys', cam: [80, 33, 72, 46, 3.5, 30], vis: Object.assign({}, gableSet, { mainEnds: 0.15, gableMain: 0.15, ridge: 1, valleys: 1, land: 1 }), labels: ['valley'], dur: 2,
            run: t => { K.grow(vL, ease(t)); K.grow(vR, ease(t)); },
            cap: 'Each valley runs from an inside corner up to the end of the ridge board. Run = half the wing span = 12\'. Length = 12 × 18.38" (hip/valley unit at 7/12) = 220.6" = <b>18.38\'</b> (Quiz 2 #1). They\'re 2x12s laid flat on the main roof.' },
          { h: 'Valley jacks @ 24" o.c.', cam: [68, 24, 56, 46, 4.5, 30], vis: Object.assign({}, gableSet, { mainEnds: 0.15, gableMain: 0.15 }, done), labels: ['jack'], dur: 2.6,
            run: growJacks,
            cap: 'Jacks run from the ridge board down to the valleys. The first is 2\' in from the wall, so its run is 12 − 2 = <b>10\'</b>. Longest jack = 10 × 13.89" = <b>138.92"</b> (Quiz 2 #4). Each next one is 2\' shorter.' },
          { h: 'Under the valley: strap, don\'t sheathe', cam: [62, 40, 52, 47.5, 3, 29], vis: Object.assign({}, gableSet, { mainEnds: 0.15, gableMain: 0.15, ridge: 0.25, valleys: 0.25, jacks: 0.2, strap: 1, sheathMain: 0.7 }), labels: ['strap'],
            cap: 'The main roof under the valley framing gets <b>2x4 strapping @ 24"</b>, not plywood: plywood there would block airflow and access between the two attics (Quiz 2 #12). For the sheet count the two triangles cancel: use the full area, 36 × 95 + 24 × 8 = 3612 sq ft × 1.1577 ÷ 32 → <b>131 sheets</b> (Quiz 2 #11).' },
          { h: 'CLB rows run the full 95\'', cam: [96, 24, 52, 50, 3, 14], vis: Object.assign({}, gableSet, { wing: 0.15, wingGable: 0.15, clb: 1, clbDiag: 1 }, done), labels: ['clb', 'd1', 'd2', 'd3', 'd4', 'd5', 'd6'],
            cap: 'A CLB on a web runs the whole length of the identical trusses. Diagonals go every <b>20\'</b> max: 95 ÷ 20 = 4.75 → 5 spaces → <b>6 diagonals</b> (start with one, end with one). 9 rows × 6 = <b>54</b> (Quiz 2 #5).' },
          { h: 'If both roofs are hips', cam: [-34, 34, 66, 20, 3, 18], vis: { walls: 1, mainMid: 1, mainKey: 1, wing: 1, wingGable: 1, hipW: 1, hipWG: 1, hipWJ: 1, hipE: 1, hipEG: 1, hipEJ: 1, hipWLine: 1, hipELine: 1, ridge: 1, valleys: 1, jacks: 1 },
            cap: 'Now the main roof ends slope down too. A hip end is built from a <b>hip girder</b> (red, 2 ply), <b>step-down hip trusses</b> with flat tops (yellow), and short <b>jacks</b>. The red lines are the hips.' },
          { h: 'How long is one hip?', cam: [-26, 46, 60, 10, 3, 22], vis: { walls: 1, mainMid: 0.5, mainKey: 0.5, hipW: 0.35, hipWG: 0.35, hipWJ: 0.35, hipWLine: 1, sheathHip: 0.45, wing: 0.3 }, labels: ['hipL', 'hipRun'],
            cap: 'The hip runs from a corner up to the end of the ridge, at 45° in plan. Run = half the main span = <b>18\'</b>. Length = 18 × 18.38" = 330.9" = <b>27.58\'</b> (Quiz 2 #9). Same unit as the valley: √(17² + 7²) = 18.38".' },
          { h: 'Girder setback and common jacks', cam: [-24, 18, 30, 5, 2.5, 18], vis: { walls: 1, mainMid: 0.15, mainKey: 0.15, hipW: 1, hipWG: 1, hipWJ: 1, hipWLine: 0.5 }, labels: ['setback', 'girder', 'cjack'],
            cap: 'The hip girder sits <b>6\'</b> in from the end wall: the setback. <b>Common jacks</b> span from the end wall to the girder, so their top chord run is 6\': 6 × 13.89" = <b>83.35"</b> (Quiz 2 #10). The corner jacks stop where they meet the hip.' },
          { h: 'One common jack, up close', cam: [3.9, 1.6, 7.0, 3.9, 1.6, 18, 8], vis: { cjStub: 1, cjGstub: 1, hipWJ: 0.05, cjKey: 1, cjTC: 1 }, labels: ['cjRun', 'cjRise', 'cjTop', 'cjGird', 'cjWall'],
            cap: 'From the side: a <b>common jack</b> sits on the end wall and is hung on the hip girder. Its run is the <b>setback, 6\'</b>. Its top chord (cyan) climbs 6 × 7/12 = 3.5\' over that run, so it\'s <b>6 × 13.89" = 83.35"</b> long (Quiz 2 #10). Same math as a common rafter, just a short run.' },
          { h: 'The valley doesn\'t change', cam: [80, 33, 72, 46, 3.5, 30], vis: { walls: 1, mainMid: 1, mainKey: 1, wing: 1, wingGable: 1, hipW: 1, hipWG: 1, hipWJ: 1, hipE: 1, hipEG: 1, hipEJ: 1, hipWLine: 1, hipELine: 1, ridge: 1, valleys: 1, jacks: 1 }, labels: ['valley2'],
            cap: 'Hip or gable, the valley only depends on the <b>wing span</b>: run 12\' → 12 × 18.38" = <b>220.6"</b> (Quiz 2 #8).' }
        ]
      };
    }
  });

  /* shared truss shape: 36' span at 7/12 (the Quiz 2 main truss) */
  const COMMON36 = { tc: [[0, 0], [18, 10.5], [36, 0]], webs: [[6, 'T', 8, 'B'], [8, 'B', 12, 'T'], [12, 'T', 18, 'B'], [18, 'B', 18, 'T'], [18, 'B', 24, 'T'], [24, 'T', 28, 'B'], [28, 'B', 30, 'T']] };
  const WOOD = '#d8b07a', WOODW = '#e6c592', WALL = '#bdb6aa', RED = '#d7261e', BLUE = '#2a6df0', GREEN = '#2f9e57', TEAL = '#14a3b8';

  /* =====================================================================
     Scene 2: cantilever and stress reversal. 21 trusses, 36' long, bearing on
     the outer wall (z = 36) and an inner wall at z = 8: the first 8' cantilevers.
     ===================================================================== */
  SCENES.push({
    id: 'cant', title: 'Cantilevers and stress reversal', sub: 'Why a cantilevered bottom chord gets CLBs and diagonals, and why wind does the same thing',
    tags: 'Building 2 T1D, bottom chord bracing',
    build(K) {
      const { V, ease, clamp01 } = K, XS = [];
      for (let x = 0; x <= 40; x += 2) XS.push(x);
      K.box('walls', V(-1.5, -1.6, 36), V(41.5, -1.6, 36), 0.46, 3.2, WALL, V(0, 0, 1));
      K.box('walls', V(-1.5, -1.6, 8), V(41.5, -1.6, 8), 0.46, 3.2, WALL, V(0, 0, 1));
      [8, 36].forEach(z => K.box('stubs', V(18.6, -1.6, z), V(21.4, -1.6, z), 0.46, 3.2, WALL, V(0, 0, 1)));
      const def = Object.assign({}, COMMON36);
      XS.forEach(x => {
        const g = x === 20 ? 'key' : 'row';
        K.truss(g, def, (u, v) => V(x, v, u), V(1, 0, 0), WOOD, WOODW);
        K.box(g, V(x, CH / 2, 8), V(x, CH / 2, 36), TH, CH, WOOD, V(1, 0, 0));          // bottom chord over the span
        K.box(g === 'key' ? 'keyCant' : 'cantBC', V(x, CH / 2, 0), V(x, CH / 2, 8), TH, CH, WOOD, V(1, 0, 0));
      });
      /* the cantilevered bottom chords, bendable, shown in blue = pushed */
      const bend = XS.map(x => K.bendy('bendBC', V(x, CH / 2, 0), V(x, CH / 2, 8.1), 10, TH, CH, BLUE, V(1, 0, 0)));
      const sway = (amp, same) => bend.forEach((b, i) => { const sg = same ? 1 : (i % 2 ? 1 : -1) * (0.7 + 0.3 * ((i * 37) % 10) / 10); b.set(sv => V(amp * sg * Math.sin(Math.PI * sv) * (sv < 0.98 ? 1 : 0), 0, 0)); });
      /* force colours on the key truss: red = pulled (tension), blue = pushed (compression) */
      const x0 = 20, zi = 10.3, R = 7 / 12, f = (g, a, b, c) => K.box(g, V(x0, a[1], a[0]), V(x0, b[1], b[0]), TH + 0.05, CH + 0.05, c, V(1, 0, 0));
      const tcOff = (z, y) => [z, y - 0.14];
      f('gravity', [0, CH / 2], [zi, CH / 2], BLUE); f('gravity', [zi, CH / 2], [36, CH / 2], RED);
      f('gravity', tcOff(0, 0), tcOff(zi, zi * R), RED); f('gravity', tcOff(zi, zi * R), tcOff(18, 10.5), BLUE); f('gravity', tcOff(18, 10.5), tcOff(36, 0), BLUE);
      f('wind', [0, CH / 2], [36, CH / 2], BLUE); f('wind', tcOff(0, 0), tcOff(18, 10.5), RED); f('wind', tcOff(18, 10.5), tcOff(36, 0), RED);
      const snow = [], wind = [];
      for (let z = 2; z <= 34; z += 4) { const y = (z <= 18 ? z : 36 - z) * R; snow.push(K.cone('snow', V(x0, y + 1.3, z), V(0, -1, 0), 1.1, '#5d7fa8')); wind.push(K.cone('windA', V(x0, y + 1.0, z), V(0, 1, 0), 1.1, TEAL)); }
      /* bracing: 2 CLB rows under the cantilevered bottom chords + diagonals, and full-span strapping @ 10' */
      [0.6, 4.6].forEach(z => K.box('cantBr', V(-0.6, -0.07, z), V(40.6, -0.07, z), TH, CH, RED, V(0, 1, 0)));
      [[0, 0.6, 4.2, 4.6], [18, 0.6, 22.2, 4.6], [36, 0.6, 40.2, 4.6]].forEach(([xa, za, xb, zb]) => K.box('cantBr', V(xa, -0.2, za), V(xb, -0.2, zb), TH, CH, BLUE, V(0, 1, 0)));
      [9, 18, 27].forEach(z => K.box('bcStrap', V(-0.6, -0.07, z), V(40.6, -0.07, z), TH, CH, GREEN, V(0, 1, 0)));
      [[0, 9, 9, 18], [31, 18, 40, 27]].forEach(([xa, za, xb, zb]) => K.box('bcStrap', V(xa, -0.2, za), V(xb, -0.2, zb), TH, CH, BLUE, V(0, 1, 0)));
      K.panel('ceiling', [V(-1, -0.2, 0.2), V(41, -0.2, 0.2), V(41, -0.2, 36), V(-1, -0.2, 36)], '#9aa3ad', 1);
      /* labels */
      K.dim('cant', V(-1.2, -0.1, 0), V(-1.2, -0.1, 8), "cantilever 8'", V(-2.4, 0, 0), 'red');
      K.dim('span', V(-1.2, -0.1, 8), V(-1.2, -0.1, 36), "span 28'", V(-2.4, 0, 0));
      K.label('wallIn', V(41.8, -2.6, 8.4), 'inner bearing wall', '');
      K.label('noWall', V(41.8, 1.8, 1.2), 'no wall under this end', 'red');
      K.label('pullS', V(x0, -1.3, 24), 'pulled: tension', 'red');
      K.label('pushC', V(x0, -1.3, 4.6), 'pushed: compression', 'blue');
      K.label('tcT', V(x0, 5.6, 5.3), 'top: pulled', 'red');
      K.label('tcC', V(x0, 11.6, 18), 'top: pushed', 'blue');
      K.label('kick', V(20, -2.2, 4), 'unbraced: each one kicks sideways', 'blue');
      K.label('brace', V(20, -1.6, 2.6), 'CLB rows + diagonals', 'red');
      K.label('windL', V(x0, 12.2, 18), 'wind lifts the roof', 'cyan');
      K.label('windB', V(x0, -1.3, 18), 'now the whole bottom chord is pushed', 'blue');
      K.label('strapL', V(20, -1.4, 13.5), 'bottom chord bracing ≤ 10\' apart', 'green');
      K.label('ceilL', V(20, -1.5, 22), 'or drywall right on the bottom chords', '');
      K.onReset(() => { sway(0); snow.concat(wind).forEach(c => c.userData.y0 = c.userData.y0 || c.position.y); });
      const bob = (arr, dir) => t => arr.forEach((c, i) => { c.position.y = c.userData.y0 + dir * 0.35 * Math.sin(t * 3 + i * 0.6); });
      const side = [62, 5, 18, 20, 4, 18, 24];
      const below = [20, -26, -3, 20, 0, 4.5];
      return {
        steps: [
          { h: 'A cantilevered truss', cam: [-30, 22, -22, 20, 2, 14], vis: { walls: 1, row: 1, key: 1, cantBC: 1, keyCant: 1 }, labels: ['cant', 'span', 'wallIn', 'noWall'],
            cap: 'These trusses sit on the outside wall and on an <b>inner wall 8\' in</b>. The first 8\' hangs past the inner wall with nothing under it: that\'s the <b>cantilever</b>. Building 2\'s T1D trusses do this.' },
          { h: 'Snow pushes down: who pulls, who pushes', cam: side, vis: { stubs: 1, key: 1, keyCant: 1, gravity: 1, snow: 1 }, labels: ['pullS', 'pushC', 'tcT', 'tcC'], loop: bob(snow, 1),
            cap: 'Over the span the bottom chord is <b>pulled</b> (tension, red), like a normal truss. But past the inner wall the cantilever bends the other way, so its bottom chord gets <b>pushed</b> (compression, blue). That flip is called <b>stress reversal</b>.' },
          { h: 'A pushed chord can buckle sideways', cam: below, vis: { walls: 0.3, row: 0.3, key: 0.3, bendBC: 1 }, labels: ['kick'], dur: 2.2,
            run: t => sway(0.75 * ease(t)),
            cap: 'Anything in compression can buckle, just like a web. The cantilevered bottom chords have <b>8\' with nothing holding them</b>, so each one can kick out sideways.' },
          { h: 'Brace it: CLBs + diagonals', cam: below, vis: { walls: 0.3, row: 0.3, key: 0.3, bendBC: 1, cantBr: 1 }, labels: ['brace'], dur: 1.6,
            run: t => sway(0.75 * (1 - ease(t))),
            cap: 'So the cantilevered bottom chords get <b>CLB rows</b> (including one at the end) and <b>diagonals</b> @ 20\' max, so they can\'t move together. Building 2: 2 rows on the T1D cantilever, no more than 6.25\' apart.' },
          { h: 'Wind can flip the whole bottom chord', cam: side, vis: { stubs: 1, key: 1, keyCant: 1, wind: 1, windA: 1 }, labels: ['windL', 'windB'], loop: bob(wind, 1),
            cap: 'Wind blowing over a roof <b>sucks it upward</b> (uplift). Then the whole truss bends the other way: the <b>entire bottom chord is pushed</b>. A normal span needs bracing for this too.' },
          { h: 'Bottom chord bracing, or a ceiling', cam: [20, -40, 17, 20, 0, 18], vis: { walls: 0.3, row: 0.8, key: 0.8, cantBC: 1, keyCant: 1, bcStrap: 1, cantBr: 1 }, labels: ['strapL'],
            cap: 'That\'s why every drawing says <b>MAX. UNBRACED BOTTOM CHORD LENGTH = 10.00 FT</b> (or 6.25): rows = span ÷ max, round up, − 1. 36 ÷ 10 = 3.6 → 4 → <b>3 rows</b>, plus diagonals.' },
          { h: '…unless a rigid ceiling is right on them', cam: [-26, 20, -18, 20, 0, 14], vis: { walls: 1, row: 1, key: 1, cantBC: 1, keyCant: 1, ceiling: 0.95 }, labels: ['ceilL'],
            cap: '"<b>OR RIGID CEILING DIRECTLY APPLIED</b>": drywall screwed straight to the bottom chords braces them, so no strapping is needed. A warehouse with no ceiling needs the strapping.' }
        ]
      };
    }
  });

  /* =====================================================================
     Scene 3: CLB and diagonals on a long compression web (11 trusses, 2' o.c.)
     ===================================================================== */
  SCENES.push({
    id: 'clb', title: 'CLBs and diagonals: why webs buckle together', sub: 'A web in compression, what one CLB does (4×), why the CLB needs a diagonal, narrow face',
    tags: 'Quiz 2 #14, #17 · Quiz 3 #3, #6',
    build(K) {
      const { V, ease } = K, XS = [];
      for (let x = 0; x <= 20; x += 2) XS.push(x);
      K.box('walls', V(-1.5, -1.6, 0), V(21.5, -1.6, 0), 0.46, 3.2, WALL, V(0, 0, 1));
      K.box('walls', V(-1.5, -1.6, 36), V(21.5, -1.6, 36), 0.46, 3.2, WALL, V(0, 0, 1));
      const def = { tc: COMMON36.tc, bc: [0, 36], webs: COMMON36.webs.filter(w => !(w[0] === 12 && w[2] === 18)) };
      XS.forEach(x => K.truss('row', def, (u, v) => V(x, v, u), V(1, 0, 0), WOOD, WOODW));
      const A = z => z, top = x => V(x, 7 - 0.24, 12.2), bot = x => V(x, CH / 2 + 0.05, 17.9);
      const webs = XS.map(x => K.bendy('webs', top(x), bot(x), 14, TH, CH, '#e0892e', V(1, 0, 0)));
      const wn = V(0, 6, 7).normalize(), off = CH / 2 + TH / 2;
      const mid = x => top(x).lerp(bot(x), 0.5);
      const clb = K.beam('clbB', mid(-0.7).addScaledVector(wn, off), mid(20.7).addScaledVector(wn, off), TH, CH, RED, wn);
      const clb0 = clb.position.clone();
      K.box('diag', top(0).addScaledVector(wn, -off).add(V(0, 0, 0.15)), bot(12).addScaledVector(wn, -off).add(V(0, 0, -0.15)), TH, CH, BLUE, wn);
      /* push arrows at the ends of one web */
      const wd = bot(10).sub(top(10)).normalize();
      K.cone('push', top(10).addScaledVector(wd, -1.2), wd, 0.9, BLUE); K.cone('push', bot(10).addScaledVector(wd, 1.2), wd.clone().negate(), 0.9, BLUE);
      /* nails at one web: 2 per 2x4 CLB */
      [-0.55, 0.55].forEach(d => { const p = mid(20).addScaledVector(wn, off + TH / 2 + 0.01).addScaledVector(wd, d * CH); K.sphere('nails', p, 0.045, '#3b4046'); });
      const set = (fn) => webs.forEach((w, i) => w.set(sv => V(fn(i, sv), 0, 0)));
      K.label('comp', mid(20).add(V(0, 1.2, 0)), 'long web: pushed (compression)', 'blue');
      K.label('bow', mid(10).add(V(0, 1.6, 0)), 'bows out sideways', 'blue');
      K.label('x4', mid(6).add(V(0, 1.6, 0)), '1 CLB at mid-length → 4× stronger', 'red');
      K.label('slide', mid(10).add(V(0, 1.7, 0)), 'CLB alone: they all lean together', 'red');
      K.label('dg', top(4).lerp(bot(8), 0.5).add(V(0, 1.4, 0)), 'diagonal: locks the row', 'blue');
      K.label('nf', mid(20).addScaledVector(wn, 0.75).add(V(0, 0.1, 0)), 'CLB on the web\'s narrow edge · 2 nails', '');
      K.onReset(() => { set(() => 0); clb.position.copy(clb0); });
      const cam1 = [32, 16, 30, 10, 3.5, 15], camTop = [10, 26, 26, 10, 3.5, 15.5];
      return {
        steps: [
          { h: 'A long web in compression', cam: cam1, vis: { walls: 1, row: 1, webs: 1, push: 1 }, labels: ['comp'],
            cap: 'Under load, some webs get <b>pushed</b> end to end (compression). A long, thin 2x4 that\'s pushed wants to bow out the easy way: sideways, across its 1.5" thickness.' },
          { h: 'Unbraced, it bows sideways', cam: camTop, vis: { walls: 1, row: 0.45, webs: 1 }, labels: ['bow'], dur: 2.2,
            run: t => set((i, sv) => (i % 2 ? 1 : -1) * 0.7 * ease(t) * Math.sin(Math.PI * sv)),
            cap: 'Seen from above: with nothing holding it, each web can bow out of line. That\'s <b>buckling</b>, and it happens at a fraction of the load the web could carry if it stayed straight.' },
          { h: 'One CLB at mid-length: 4× stronger', cam: camTop, vis: { walls: 1, row: 0.45, webs: 1, clbB: 1 }, labels: ['x4'], dur: 2,
            run: t => set((i, sv) => (i % 2 ? 1 : -1) * 0.28 * ease(t) * Math.sin(2 * Math.PI * sv)),
            cap: 'Hold the middle and the web has to bend in two short halves, which takes <b>4× the load</b>. Two CLBs at the third points: <b>9×</b>. Leave the drawn CLB out and the web drops back to <b>¼</b> of its design strength (Quiz 3 #3).' },
          { h: 'But a CLB alone can slide', cam: camTop, vis: { walls: 1, row: 0.45, webs: 1, clbB: 1 }, labels: ['slide'], dur: 2.2,
            run: t => { const a = 0.75 * ease(t); set((i, sv) => a * Math.sin(Math.PI * sv)); clb.position.copy(clb0).add(V(a, 0, 0)); },
            cap: 'The CLB only ties the webs <b>to each other</b>. Nothing holds the CLB itself, so every web can still <b>lean the same way at once</b> and take the CLB with them (Quiz 2 #14).' },
          { h: 'The diagonal locks the row', cam: [26, 18, 34, 9, 3.5, 15], vis: { walls: 1, row: 0.6, webs: 1, clbB: 1, diag: 1 }, labels: ['dg'],
            cap: 'A <b>diagonal</b> nailed across the webs ties the CLB row to the trusses so it can\'t slide: now each web really is held at mid-length. Diagonals every <b>20\'</b> max: row length ÷ 20, round up, + 1. Missing diagonals are the <b>#1 cause of truss roof collapses</b> (Quiz 3 #6).' },
          { h: 'Narrow face, either side', cam: [25.5, 4.6, 16.3, 20, 3.55, 15.15, 30], vis: { row: 0.35, webs: 1, clbB: 1, nails: 1 }, labels: ['nf'],
            cap: 'The CLB goes on the <b>narrow face</b> (the 1.5" edge) of each web, either side. That\'s the way the web wants to buckle. A 2x4 CLB gets <b>2 nails</b> at every web (0.122" × 3" spiral); 2x6 gets 3, 2x8 gets 4.' }
        ]
      };
    }
  });

  /* =====================================================================
     Scene 4: piggybacks. 40' span at 12/12 (like Building 2): base trusses with
     an 18' flat top at 11', strapping, diagonals underneath, piggybacks on top.
     ===================================================================== */
  SCENES.push({
    id: 'pig', title: 'Piggybacks: strapping, diagonals, studs', sub: 'Why piggybacks exist, strapping the flat tops @ 24", diagonals underneath @ 10\', what the piggyback sits on',
    tags: 'Quiz 2 #6, #13 · drawing A purlins',
    build(K) {
      const { V, ease, clamp01 } = K, XS = [];
      for (let x = 0; x <= 20; x += 2) XS.push(x);
      K.box('walls', V(-1.5, -1.6, 0), V(21.5, -1.6, 0), 0.46, 3.2, WALL, V(0, 0, 1));
      K.box('walls', V(-1.5, -1.6, 40), V(21.5, -1.6, 40), 0.46, 3.2, WALL, V(0, 0, 1));
      const FT = 11, Z0 = 11, Z1 = 29;
      const base = { tc: [[0, 0], [Z0, FT], [Z1, FT], [40, 0]], bc: [0, 40], verts: [Z0, Z1],
        webs: [[5.5, 'T', 8, 'B'], [8, 'B', Z0, 'T'], [Z0, 'T', 16, 'B'], [16, 'B', 20, 'T'], [20, 'T', 24, 'B'], [24, 'B', Z1, 'T'], [Z1, 'T', 32, 'B'], [32, 'B', 34.5, 'T']] };
      XS.forEach(x => K.truss(x === 10 ? 'baseKey' : 'base', base, (u, v) => V(x, v, u), V(1, 0, 0), WOOD, WOODW));
      /* piggyback: sits on the strapping, top follows the 12/12 roof line */
      const PY = FT + TH, pu0 = 11.6, pl = 16.8, heel = pu0 - PY + FT * 0 + (pu0 - FT) * 0;
      const pdef = { tc: [[0, pu0 - PY + 0.02], [pl / 2, 20 - PY], [pl, pu0 - PY + 0.02]], bc: [0, pl], verts: [0.15, 4.2, pl / 2, pl - 4.2, pl - 0.15] };
      XS.forEach(x => K.truss(x === 10 ? 'pigKey' : 'pigs', pdef, (u, v) => V(x, PY + v, pu0 + u), V(1, 0, 0), '#e8c27f', '#efd29d'));
      /* the "one piece" truss for step 1: base + piggyback, and the 12' line */
      K.panel('ship', [V(-1, 12, -1), V(21, 12, -1), V(21, 12, 41), V(-1, 12, 41)], '#d7261e', 0.18);
      /* strapping on the flat tops: rows = 18 ÷ 2 + 1 = 10 */
      const straps = [];
      for (let i = 0; i < 10; i++) { const z = Z0 + 0.3 + i * (Z1 - Z0 - 0.6) / 9; straps.push(K.beam('strap', V(-0.6, FT + TH / 2, z), V(20.6, FT + TH / 2, z), TH, CH, GREEN, V(0, 1, 0))); }
      /* diagonals under the flat top chords, V-shapes @ 10' */
      const yU = FT - CH - TH / 2 - 0.02, dg = [];
      [[0.4, Z0 + 0.3, 9.6, 20], [9.6, 20, 0.4, Z1 - 0.3], [10.4, Z0 + 0.3, 19.6, 20], [19.6, 20, 10.4, Z1 - 0.3]].forEach(([xa, za, xb, zb]) => dg.push(K.beam('diag', V(xa, yU, za), V(xb, yU, zb), TH, CH, BLUE, V(0, 1, 0))));
      /* wrong way: a diagonal on top of the strapping */
      const bad = K.beam('badDiag', V(0.4, FT + TH + TH / 2 + 0.01, Z0 + 0.3), V(9.6, FT + TH + TH / 2 + 0.01, 20), TH, CH, BLUE, V(0, 1, 0));
      K.dim('flat', V(21.2, FT, Z0), V(21.2, FT, Z1), "flat top 18'", V(1.2, 0, 0));
      K.dim('h12', V(-1.4, 0, 0.5), V(-1.4, 12, 0.5), "12'", V(-0.8, 0, 0), 'red');
      K.label('shipL', V(10, 12.6, 40), 'about 12\': the most that ships', 'red');
      K.label('strapL', V(10, 12.2, 31.5), '2x4 strapping @ 24" = top chord bracing', 'green');
      K.label('diagL', V(5, 9.2, 20), 'diagonals under the flat tops, @ 10\'', 'blue');
      K.label('pigL', V(10, 21.3, 20), 'piggybacks bear on the strapping', '');
      K.label('studL', V(10.2, 15.8, pu0 + 4.2), 'studs about 4\' apart', '');
      K.label('badL', V(5, 13.4, 16), '✗ on top: the piggybacks would rock on it', 'red');
      K.label('goodL', V(5, 9.2, 20), '✓ underneath: they sit flat', 'blue');
      const pg = K.grp('pigs'), pk = K.grp('pigKey');
      K.onReset(() => { pk.position.y = 0; pg.position.y = 0; pk.rotation.x = 0; straps.forEach(m => K.grow(m, 1)); dg.forEach(m => K.grow(m, 1)); });
      return {
        steps: [
          { h: 'Too tall to ship in one piece', cam: [44, 14, 54, 10, 9, 20], vis: { walls: 1, baseKey: 1, pigKey: 1, ship: 1 }, labels: ['h12', 'shipL'], dur: 2,
            run: t => { pk.position.y = 5 * ease(clamp01(t * 1.3 - 0.3)); },
            cap: 'Trusses ship lying flat on a truck, so a truss\'s <b>height</b> becomes the load\'s <b>width</b>. Over about <b>12\'</b> it won\'t ship normally, so it\'s built as two parts: a <b>base truss</b> with a flat top and a <b>piggyback</b> on top (Quiz 2 #13).' },
          { h: 'Base trusses with flat tops', cam: [44, 24, 58, 10, 6, 20], vis: { walls: 1, base: 1, baseKey: 1 }, labels: ['flat'],
            cap: 'The base trusses go up first, 24" o.c. Their <b>flat tops</b> are where the piggybacks will sit. A long flat top chord on its own is unbraced.' },
          { h: 'Strap the flat tops @ 24"', cam: [34, 26, 50, 10, 9, 20], vis: { walls: 1, base: 1, baseKey: 1, strap: 1 }, labels: ['strapL'], dur: 2,
            run: t => straps.forEach((m, i) => K.grow(m, ease(clamp01(t * 2.2 - i * 0.12)))),
            cap: '2x4 strapping across the flat tops @ <b>24" o.c.</b> ("MAX. PURLIN SPACING = 2.00 FT"). Rows = flat ÷ 2, round up, + 1: 18 ÷ 2 + 1 = <b>10 rows</b>. This strapping <b>is</b> the top chord bracing for the base trusses, so don\'t count it twice.' },
          { h: 'Diagonals underneath @ 10\'', cam: [10, -16, 22, 10, 11, 20], vis: { walls: 0.3, base: 0.28, baseKey: 0.28, strap: 1, diag: 1 }, labels: ['diagL'], dur: 1.8,
            run: t => dg.forEach((m, i) => K.grow(m, ease(clamp01(t * 2 - i * 0.3)))),
            cap: 'Seen from below: <b>diagonals</b> nailed to the <b>underside</b> of the flat top chords, @ <b>10\'</b> so the strapping row can\'t slide. Count = building length ÷ 10, round up; ×2 when the flat is about 20\' wide. Quiz 2 #6: 95 ÷ 10 = 9.5 → <b>10</b>.' },
          { h: 'Piggybacks sit on the strapping', cam: [42, 26, 52, 10, 11, 20], vis: { walls: 1, base: 1, baseKey: 1, strap: 1, diag: 1, pigs: 1, pigKey: 1 }, labels: ['pigL', 'studL'], dur: 1.8,
            run: t => { const y = 6 * (1 - ease(t)); pg.position.y = y; pk.position.y = y; },
            cap: 'The piggybacks go on 24" o.c. and <b>bear on the strapping</b>. Their studs are about <b>4\' apart</b>, not 24": a piggyback isn\'t a gable end, so there\'s no sheathing on its face to hold up.' },
          { h: 'Why the diagonals go underneath', cam: [30, 15, 30, 4, 12, 17, 30], vis: { base: 0.5, baseKey: 0.5, strap: 1, badDiag: 1, pigKey: 1, pigs: 0.25 }, labels: ['badL'], dur: 1.6,
            run: t => { pk.rotation.x = 0; pk.position.y = 0.18 * ease(t); },
            cap: 'Put a diagonal <b>on top</b> of the strapping and the piggybacks land on it instead of on the strapping: they sit high on one side and <b>rock</b>. So the diagonals go <b>under</b> the flat tops.' }
        ]
      };
    }
  });

  /* =====================================================================
     Scene 5: gable end. 24' span at 7/12, studs @ 24", on the end wall (z = 0).
     The outside of the building is -Z. Braces go on the studs' narrow edge.
     ===================================================================== */
  SCENES.push({
    id: 'gable', title: 'Gable ends: L-braces and full bearing', sub: 'Why the gable gets L-braces instead of T-braces, and why it must sit on the wall the whole way',
    tags: 'Quiz 2 #7, #16 · Building 1 A1',
    build(K) {
      const { V, ease, clamp01 } = K, R = 7 / 12;
      const studs = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
      const top = x => (x <= 12 ? x : 24 - x) * R;
      K.box('wallA', V(-0.5, -1.6, 0), V(9.6, -1.6, 0), 0.46, 3.2, WALL, V(0, 0, 1));
      K.box('wallB', V(9.6, -1.6, 0), V(14.4, -1.6, 0), 0.46, 3.2, WALL, V(0, 0, 1));
      K.box('wallA', V(14.4, -1.6, 0), V(24.5, -1.6, 0), 0.46, 3.2, WALL, V(0, 0, 1));
      K.box('wallA', V(0, -1.6, 0), V(0, -1.6, 10), 0.46, 3.2, WALL, V(1, 0, 0));
      K.box('wallA', V(24, -1.6, 0), V(24, -1.6, 10), 0.46, 3.2, WALL, V(1, 0, 0));
      const wing = { tc: [[0, 0], [12, 7], [24, 0]], bc: [0, 24], webs: [[6, 'T', 8, 'B'], [8, 'B', 12, 'T'], [12, 'T', 16, 'B'], [16, 'B', 18, 'T']] };
      [2, 4, 6, 8].forEach(z => K.truss('commons', wing, (u, v) => V(u, v, z), V(0, 0, 1), WOOD, WOODW));
      /* the gable: chords static, the bottom chord over x 9..15 can sag, the studs over it move with it */
      K.truss('gable', { tc: wing.tc }, (u, v) => V(u, v, 0), V(0, 0, 1), '#c9a26c');
      K.box('gable', V(0, CH / 2, 0), V(9, CH / 2, 0), TH, CH, '#c9a26c', V(0, 0, 1));
      K.box('gable', V(15, CH / 2, 0), V(24, CH / 2, 0), TH, CH, '#c9a26c', V(0, 0, 1));
      const sagBC = K.bendy('gableSag', V(9, CH / 2, 0), V(15, CH / 2, 0), 8, TH, CH, '#c9a26c', V(0, 0, 1));
      const studM = studs.map(x => K.beam(x > 9 && x < 15 ? 'gableSag' : 'gable', V(x, CH * 0.9, 0), V(x, top(x) - 0.25, 0), TH, CH, '#d6b07c', V(0, 0, 1)));
      /* T and L braces on the long studs: a 2x4 flat against the stud's narrow (+X) edge */
      const long = [6, 8, 10, 12, 14, 16, 18], bx = x => x + CH / 2 + TH / 2;
      const brT = [], brL = [];
      long.forEach(x => {
        const y0 = 0.9, y1 = top(x) - 0.6;
        brT.push(K.beam('tB', V(bx(x), y0, 0), V(bx(x), y1, 0), TH, CH, '#f07c12', V(1, 0, 0)));
        brL.push(K.beam('lB', V(bx(x), y0, 0.146 - 0.0625), V(bx(x), y1, 0.146 - 0.0625), TH, CH, '#1f9d4a', V(1, 0, 0)));
      });
      /* close-up detail (off to the side): two stud stubs, cut short so the T / L shape shows on top */
      const DX = 34, stub = (g, x, zc) => { K.box(g, V(x, 0, 0), V(x, 1.6, 0), TH, CH, '#d6b07c', V(0, 0, 1)); K.box(g, V(x + CH / 2 + TH / 2, 0, zc), V(x + CH / 2 + TH / 2, 1.6, zc), TH, CH, g === 'detT' ? '#f07c12' : '#1f9d4a', V(1, 0, 0)); };
      [DX, DX + 2].forEach(x => { stub('detT', x, 0); stub('detL', x, 0.146 - 0.0625); });
      K.box('detBase', V(DX - 0.8, -0.1, 0), V(DX + 2.8, -0.1, 0), 0.46, 0.2, WALL, V(0, 0, 1));
      const ply = K.beam('ply', V(DX - 0.7, 0.05, 0), V(DX - 0.7, 0.95, 0), 0.04, 3.4, '#9c6f3c', V(0, 0, 1));
      ply.position.x = DX + 1; const plyAt = z => { ply.position.z = z; };
      const zT = -0.146 - 0.022, zL = -0.0625 - 0.022;
      K.label('studs', V(12, 7.6, -0.3), 'studs @ 24": no triangles, not a real truss', '');
      K.label('tL', V(12.6, 5.4, -0.6), 'T-brace sticks out 1" past the face', 'orange');
      K.label('gap', V(DX + 2.08, 1.0, -0.27), '✗ 1" gap: the T holds the plywood off', 'red');
      K.label('outside', V(DX + 2.08, 1.0, -0.39), 'outside', '');
      K.label('inside', V(DX + 2.08, 1.6, 0.33), 'inside the attic', '');
      K.label('lL', V(12.6, 5.4, -0.6), 'L-brace: flush with the outside face', 'green');
      K.label('flat', V(DX + 2.08, 1.0, -0.27), '✓ plywood tight to the stud', 'green');
      K.label('hole', V(12, -0.8, -1.2), 'no wall under 4\' of it', 'red');
      K.label('sags', V(12, 1.4, -1), 'it sags: a studded gable can\'t span', 'red');
      K.onReset(() => { plyAt(-2.5); sagBC.set(() => V(0, 0, 0)); studM.forEach((m, i) => { const x = studs[i]; if (x > 9 && x < 15) m.position.y = CH * 0.9; }); });
      const sag = a => { sagBC.set(sv => V(0, -a * Math.sin(Math.PI * sv), 0)); studM.forEach((m, i) => { const x = studs[i]; if (x > 9 && x < 15) m.position.y = CH * 0.9 - a * Math.sin(Math.PI * (x - 9) / 6); }); };
      const close = [DX + 2.08, 2.45, -0.055, DX + 2.08, 1.0, -0.05, 12];
      return {
        steps: [
          { h: 'A studded gable end', cam: [-14, 10, -26, 12, 3, 2], vis: { wallA: 1, wallB: 1, commons: 0.5, gable: 1, gableSag: 1 }, labels: ['studs'],
            cap: 'The end truss on a gable roof is a <b>studded gable</b>: vertical studs @ 24" so the <b>sheathing</b> on the outside has something to nail to. It has no web triangles, so it isn\'t a structural truss.' },
          { h: 'The drawing shows T-braces', cam: [-12, 8, -20, 12, 3.5, 0], vis: { wallA: 1, wallB: 1, commons: 0.5, gable: 1, gableSag: 1, tB: 1 }, labels: ['tL'],
            cap: 'Long studs need a brace so they don\'t buckle, and the drawing calls for <b>T-braces</b>. A T-brace is a 2x4 nailed flat on the stud\'s narrow edge, centered, so it sticks out about <b>1" past both faces</b>.' },
          { h: 'Now try to sheathe it', cam: close, vis: { detT: 1, detBase: 1, ply: 1 }, labels: ['gap', 'outside', 'inside'], dur: 1.6,
            run: t => plyAt(-2.5 + (2.5 + zT) * ease(t)),
            cap: 'Looking straight down on one stud (cut short so you can see the <b>T</b> shape). The plywood comes in from outside and <b>hits the T-braces</b>, 1" before it reaches the studs. It can\'t lie flat.' },
          { h: 'Use L-braces instead', cam: close, vis: { detL: 1, detBase: 1, ply: 1 }, labels: ['flat', 'outside', 'inside'], dur: 1.6,
            run: t => plyAt(-1.5 + (1.5 + zL) * ease(t)),
            cap: 'An <b>L-brace</b> is set flush with the outside face, so it only sticks out on the inside. Now the sheathing goes on flat. That\'s why gable ends get <b>L-braces</b> (Quiz 2 #16): on Building 1\'s A1 you install L\'s even where the drawing says T.' },
          { h: 'It must sit on the wall the whole way', cam: [-6, 5, -24, 12, 1.5, 0], vis: { wallA: 1, wallB: 0, commons: 0.4, gable: 1, gableSag: 1, lB: 1 }, labels: ['hole', 'sags'], dur: 2,
            run: t => sag(0.9 * ease(t)),
            cap: 'The drawing shows a <b>herringbone</b> under the bottom chord: continuous bearing. Take the wall away under part of it and there\'s nothing to carry the load across the gap. Not acceptable: it must be supported along the <b>entire bottom chord</b>, so an opening needs a header (Quiz 2 #7).' }
        ]
      };
    }
  });

  /* =====================================================================
     Scene 6: a 5-ply girder (Quiz 2 #2): 24' span, 4 top + 4 bottom chord panels.
     ===================================================================== */
  SCENES.push({
    id: 'girder', title: 'Girders: plies, nails, bolts, hangers', sub: 'Plies nailed one at a time, bolts at 4+ plies (one per chord panel), bolt length, side-loaded vs top-loaded',
    tags: 'Quiz 2 #2 · Quiz 3 #10',
    build(K) {
      const { V, ease, clamp01 } = K, N = 5, R = 7 / 12, G = TH + 0.012;
      K.box('walls', V(-0.6, -1.6, 0), V(-0.6, -1.6, 6), 0.46, 3.2, WALL, V(1, 0, 0));
      K.box('walls', V(24.6, -1.6, 0), V(24.6, -1.6, 6), 0.46, 3.2, WALL, V(1, 0, 0));
      const def = { tc: [[0, 0], [12, 7], [24, 0]], bc: [0, 24], verts: [6, 12, 18], webs: [[6, 'T', 12, 'B'], [18, 'T', 12, 'B'], [6, 'B', 3, 'T'], [18, 'B', 21, 'T']] };
      const plies = [];
      for (let p = 0; p < N; p++) { K.truss('ply' + p, def, (u, v) => V(u, v, 0), V(0, 0, 1), p % 2 ? '#d29c62' : '#dcae74', p % 2 ? '#dcae74' : '#e6bf8a'); plies.push(K.grp('ply' + p)); }
      const zOf = p => (p - (N - 1) / 2) * G;
      /* nails on the outside face (shown as dots), bolts through all plies */
      const face = zOf(0) - TH / 2 - 0.012;
      for (let u = 0.5; u < 23.6; u += 0.66) {
        const ty = (u <= 12 ? u : 24 - u) * R - 0.14;
        K.sphere('nails', V(u, ty - 0.05, face), 0.035, '#3b4046'); K.sphere('nails', V(u + 0.33, 0.07, face), 0.035, '#3b4046'); K.sphere('nails', V(u, 0.22, face), 0.035, '#3b4046');
      }
      const bolts = [];
      [3, 9, 15, 21].forEach(u => {
        const ty = (u <= 12 ? u : 24 - u) * R - CH / 2 - 0.02;
        [[u, ty], [u, CH / 2]].forEach(([x, y]) => {
          const len = N * TH + 0.09, a = V(x, y, -len / 2), b = V(x, y, len / 2);
          bolts.push(K.beam('bolts', a, b, 0.06, 0.06, '#59606a', V(1, 0, 0)));
          [-1, 1].forEach(s => { K.beam('bolts', V(x, y, s * (N * G / 2 + 0.005)), V(x, y, s * (N * G / 2 + 0.025)), 0.2, 0.2, '#9aa2ac', V(1, 0, 0)); });
          K.beam('bolts', V(x, y, N * G / 2 + 0.025), V(x, y, N * G / 2 + 0.075), 0.1, 0.1, '#4a5058', V(1, 0, 0));
        });
      });
      /* trusses hung off one face in hangers (side-loaded) */
      const jd = { tc: [[0, 8 * R], [8, 0]], bc: [0, 8], verts: [0.15] };
      K.box('hung', V(1.5, -1.6, -(N * G / 2) - 8.1), V(22.5, -1.6, -(N * G / 2) - 8.1), 0.46, 3.2, WALL, V(0, 0, 1));
      [3, 7, 11, 15, 19].forEach(x => {
        K.truss('hung', jd, (u, v) => V(x, v + 0.05, -(N * G / 2) - 0.08 - u), V(1, 0, 0), WOOD, WOODW);
        K.box('hangers', V(x - 0.16, -0.06, -(N * G / 2) - 0.03), V(x + 0.16, -0.06, -(N * G / 2) - 0.03), 0.04, 0.5, '#8b939d', V(0, 0, 1));
      });
      K.label('pliesL', V(12, 8.3, 0), '5 plies = 5 trusses side by side', '');
      K.label('nailL', V(6, 2.2, face - 0.3), 'every ply nailed to the last one', '');
      K.label('boltL', V(12, 8.2, 0.4), '1 bolt per chord panel: 4 top + 4 bottom = 8', 'red');
      K.label('lenL', V(15, -0.9, 0.4), 'bolt ≥ 5 × 1.5" + 1" = 8.5" · 1 nut + 2 washers', '');
      K.label('hungL', V(11, 3.8, -6), 'side-loaded: max 5 plies (top-loaded: 10)', 'blue');
      K.label('hgL', V(19, -0.9, -1.2), 'hanger nails ≥ 3"', '');
      K.onReset(() => plies.forEach((g, p) => { g.position.z = zOf(p); }));
      const spread = t => plies.forEach((g, p) => { g.position.z = zOf(p) + (p - (N - 1) / 2) * 1.6 * (1 - t); });
      return {
        steps: [
          { h: 'A girder is several trusses in one', cam: [30, 12, 26, 12, 3.5, 0], vis: { walls: 1, ply0: 1, ply1: 1, ply2: 1, ply3: 1, ply4: 1 }, labels: ['pliesL'], dur: 2.2,
            run: t => spread(ease(t)),
            cap: 'A <b>girder</b> carries other trusses, so it\'s made of several identical trusses, called <b>plies</b>, fastened into one. This one is <b>5-ply</b> (Quiz 2 #2).' },
          { h: 'Nail every ply, one at a time', cam: [16, 5, -16, 10, 2.5, 0], vis: { walls: 1, ply0: 1, ply1: 1, ply2: 1, ply3: 1, ply4: 1, nails: 1 }, labels: ['nailL'],
            cap: 'Each ply is nailed to the one before it, to the drawing\'s schedule (e.g. 2 rows @ 12" on the top chord, 3 rows @ 4" on the bottom), with nails staggered half a space. Not just the outside plies (on site: slide a knife between plies, you should hit nails).' },
          { h: '4 or more plies: bolts too', cam: [23, 9, 14, 12, 3, 0, 34], vis: { walls: 1, ply0: 1, ply1: 1, ply2: 1, ply3: 1, ply4: 1, nails: 0.4, bolts: 1 }, labels: ['boltL', 'lenL'],
            cap: 'From <b>4 plies</b> up, add ½" bolts: <b>one in each chord panel</b>. A "4/4" girder has 4 top + 4 bottom panels → <b>8 bolts</b>. Length ≥ plies × 1.5" + 1" = 5 × 1.5 + 1 = <b>8.5"</b>, with 1 nut and 2 washers each.' },
          { h: 'Trusses hang off one side', cam: [30, 12, -20, 11, 2.5, -3], vis: { walls: 1, ply0: 1, ply1: 1, ply2: 1, ply3: 1, ply4: 1, bolts: 1, hung: 1, hangers: 1 }, labels: ['hungL', 'hgL'],
            cap: 'Trusses hanging off <b>one face</b> in hangers make it <b>side-loaded</b>: max <b>5 plies</b>. Loads sitting on top: max 10. The hangers come with the trusses, and their nails must be at least <b>3"</b> long, because the girder\'s design assumes it (Quiz 3 #10).' }
        ]
      };
    }
  });

  /* ---------------- public ---------------- */
  let current = null;
  window.VIZ = {
    list: () => SCENES.map(s => ({ id: s.id, title: s.title, sub: s.sub, tags: s.tags, n: s.n })),
    async mount(host, id, start) {
      if (current) { current.dispose(); current = null; }
      const def = SCENES.find(s => s.id === id); if (!def) return false;
      await libs();
      if (!host.isConnected) return false;
      current = new Viewer(host, def, start);
      return true;
    },
    go(k) { if (current) current.go(k); },
    stop() { if (current) { current.dispose(); current = null; } }
  };
})();
