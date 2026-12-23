/* Procedural furniture. Every builder gets p = {w,d,h (metres), c1,c2 colours, f1 finish, ...options}
   and adds meshes to group g. Front faces +z, back is -z, base sits at y = 0. */
const Models = (() => {
  const T = THREE, geo = new Map(), mats = new Map(), tex = new Map();
  const memo = (m, k, f) => { let v = m.get(k); if (!v) m.set(k, v = f()); return v; };
  const col = c => new T.Color(c).convertSRGBToLinear();
  const shade = (c, a) => '#' + new T.Color(c).lerp(new T.Color(a > 0 ? '#fff' : '#000'), Math.abs(a)).getHexString();

  /* ---------- textures: near-white so the colour tints them ---------- */
  function canvasTex(name, size, paint) {
    return memo(tex, name, () => {
      const c = document.createElement('canvas'); c.width = c.height = 512;
      let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
      paint(c.getContext('2d'), rnd);
      const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping;
      t.repeat.set(1 / size, 1 / size); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
    });
  }
  const g255 = (v, a = 1) => `rgba(${v},${v},${v},${a})`;
  const fill = (x, v) => { x.fillStyle = g255(v); x.fillRect(0, 0, 512, 512); };
  const TEX = {
    planks: () => canvasTex('planks', 1.6, (x, r) => {
      for (let i = 0; i < 8; i++) { const off = r() * 512;
        for (let k = 0; k < 3; k++) { x.fillStyle = g255(205 + r() * 48 | 0); x.fillRect((off + k * 256) % 768 - 256, i * 64, 256, 64); }
        x.fillStyle = 'rgba(0,0,0,.05)'; for (let k = 0; k < 16; k++) x.fillRect(r() * 512, i * 64 + r() * 62, 60 + r() * 180, 1);
        x.fillStyle = 'rgba(0,0,0,.3)'; x.fillRect(0, i * 64, 512, 2);
        for (let k = 0; k < 3; k++) x.fillRect((off + k * 256) % 768 - 256, i * 64, 2, 64); } }),
    herring: () => canvasTex('herring', 1.2, (x, r) => { fill(x, 225);
      for (let i = -2; i < 10; i++) for (let j = -2; j < 10; j++) for (const s of [0, 1]) { x.save(); x.translate(i * 128 + s * 64, j * 64 ); x.rotate(s ? -Math.PI / 4 : Math.PI / 4);
        x.fillStyle = g255(200 + r() * 50 | 0); x.fillRect(0, 0, 90, 44); x.strokeStyle = 'rgba(0,0,0,.25)'; x.strokeRect(0, 0, 90, 44); x.restore(); } }),
    tile: () => canvasTex('tile', 1.2, (x, r) => { fill(x, 190); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = g255(238 + r() * 14 | 0); x.fillRect(i * 128 + 2, j * 128 + 2, 124, 124); } }),
    subway: () => canvasTex('subway', .9, (x, r) => { fill(x, 200); for (let j = 0; j < 12; j++) for (let i = -1; i < 5; i++) { x.fillStyle = g255(240 + r() * 12 | 0); x.fillRect(i * 128 + (j % 2) * 64 + 2, j * 42.67 + 2, 124, 38.6); } }),
    checker: () => canvasTex('checker', 1.2, x => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? g255(250) : g255(70); x.fillRect(i * 128, j * 128, 128, 128); } }),
    carpet: () => canvasTex('carpet', .8, (x, r) => { fill(x, 232); for (let i = 0; i < 14000; i++) { x.fillStyle = r() > .5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.12)'; x.fillRect(r() * 512, r() * 512, 2, 3); } }),
    concrete: () => canvasTex('concrete', 2.4, (x, r) => { fill(x, 228); for (let i = 0; i < 90; i++) { x.fillStyle = r() > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.03)'; x.beginPath(); x.arc(r() * 512, r() * 512, 20 + r() * 80, 0, 7); x.fill(); } }),
    marble: () => canvasTex('marble', 1.6, (x, r) => { fill(x, 247); for (let i = 0; i < 16; i++) { x.strokeStyle = `rgba(90,95,105,${.1 + r() * .25})`; x.lineWidth = .6 + r() * 2.4; let a = r() * 512, b = r() * 512; x.beginPath(); x.moveTo(a, b); for (let k = 0; k < 9; k++) x.lineTo(a += 20 + r() * 40, b += r() * 70 - 25); x.stroke(); } }),
    brick: () => canvasTex('brick', 1, (x, r) => { fill(x, 215); for (let j = 0; j < 12; j++) for (let i = -1; i < 4; i++) { x.fillStyle = g255(165 + r() * 60 | 0); x.fillRect(i * 170.7 + (j % 2) * 85 + 4, j * 42.67 + 4, 163, 35); } }),
    panel: () => canvasTex('panel', .8, x => { fill(x, 248); for (let i = 0; i < 4; i++) { x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(i * 128, 0, 4, 512); x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(i * 128 + 4, 0, 5, 512); } }),
    wood: () => canvasTex('wood', 1, (x, r) => { fill(x, 240); for (let i = 0; i < 130; i++) { x.fillStyle = `rgba(60,30,10,${.03 + r() * .1})`; x.fillRect(0, r() * 512, 512, .6 + r() * 3); } }),
    fabric: () => canvasTex('fabric', 1, (x, r) => { fill(x, 243); for (let i = 0; i < 9000; i++) { x.fillStyle = r() > .5 ? 'rgba(255,255,255,.3)' : 'rgba(0,0,0,.045)'; x.fillRect(r() * 512, r() * 512, 3, 3); } }),
  };
  const FIN = {
    matte: { roughness: .8 }, gloss: { roughness: .22 }, leather: { roughness: .48 }, metal: { roughness: .32, metalness: .45 },
    wood: { roughness: .65, t: 'wood' }, fabric: { roughness: 1, t: 'fabric' }, marble: { roughness: .25, t: 'marble' },
    glass: { roughness: .08, transparent: true, opacity: .32 }, mirror: { roughness: .05, metalness: .5 },
  };
  function M(c, f = 'matte') {
    return memo(mats, c + f, () => {
      if (f === 'glow') { const m = new T.MeshStandardMaterial({ color: col(c), emissive: col(c), emissiveIntensity: .9 }); return m; }
      const { t, ...o } = FIN[f] || FIN.matte;
      const m = new T.MeshStandardMaterial({ color: col(c), metalness: 0, ...o });
      if (t) m.map = TEX[t](); return m;
    });
  }
  /* surface = {t: texture name or 'paint', c: colour} for walls and floors */
  const surface = s => memo(mats, 'S' + s.t + s.c, () => new T.MeshStandardMaterial({
    color: col(s.c), roughness: /marble|tile|subway|checker/.test(s.t) ? .35 : .88, map: TEX[s.t] ? TEX[s.t]() : null }));

  /* ---------- primitives; y is always the BOTTOM of the part ---------- */
  const unit = new T.BoxGeometry(1, 1, 1);
  function rgeo(w, h, d, r) {
    r = Math.min(r, w / 2, h / 2, d / 2) * .998;
    return memo(geo, [w, h, d, r].map(v => v.toFixed(3)).join(), () => {
      const g = new T.BoxGeometry(1, 1, 1, 7, 7, 7), P = g.attributes.position, N = g.attributes.normal, v = new T.Vector3();
      for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const s = [Math.sign(v.x), Math.sign(v.y), Math.sign(v.z)]; v.normalize();
        N.setXYZ(i, v.x, v.y, v.z); P.setXYZ(i, s[0] * (w / 2 - r) + v.x * r, s[1] * (h / 2 - r) + v.y * r, s[2] * (d / 2 - r) + v.z * r); }
      g.computeBoundingSphere(); return g; });
  }
  function add(g, ge, m, x, y, z) { const o = new T.Mesh(ge, m); o.position.set(x, y, z); o.castShadow = !m.transparent; o.receiveShadow = true; g.add(o); return o; }
  const box = (g, w, h, d, x, y, z, m) => { const o = add(g, unit, m, x, y + h / 2, z); o.scale.set(Math.max(w, .001), Math.max(h, .001), Math.max(d, .001)); return o; };
  const soft = (g, w, h, d, x, y, z, m, r = .05) => add(g, rgeo(w, h, d, r), m, x, y + h / 2, z);
  const cyl = (g, a, b, h, x, y, z, m, n = 28) => add(g, memo(geo, `c${a.toFixed(3)},${b.toFixed(3)},${h.toFixed(3)},${n}`, () => new T.CylinderGeometry(a, b, h, n)), m, x, y + h / 2, z);
  const ball = (g, r, x, y, z, m) => add(g, memo(geo, 's' + r.toFixed(3), () => new T.SphereGeometry(r, 22, 16)), m, x, y, z);
  function rod(g, a, b, r, m) { const A = new T.Vector3(...a), B = new T.Vector3(...b), L = A.distanceTo(B), o = cyl(g, r, r, L, 0, 0, 0, m, 10); o.position.copy(A).add(B).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize()); return o; }
  const legs4 = (g, w, d, h, r, m, inset = .04, sq) => { for (const i of [-1, 1]) for (const j of [-1, 1]) sq ? box(g, r * 2, h, r * 2, i * (w / 2 - inset - r), 0, j * (d / 2 - inset - r), m) : cyl(g, r, r * .65, h, i * (w / 2 - inset - r), 0, j * (d / 2 - inset - r), m, 14); };
  const knob = (g, x, y, z, m, w = .1) => box(g, w, .012, .02, x, y, z, m);
  const STEEL = '#aeb4ba', DARK = '#25282c', SCREEN = '#0d1014';
  /* rows of drawers or doors on a front face */
  function fronts(g, w, h, x0, y0, z, cols, rows, m, k) {
    const gap = .008, cw = w / cols, rh = h / rows;
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const x = x0 - w / 2 + cw * (i + .5), y = y0 + rh * j;
      box(g, cw - gap, rh - gap, .018, x, y + gap / 2, z, m); if (k) knob(g, x, y + rh * .5, z + .018, k, Math.min(.14, cw * .4)); } }
  function doors(g, w, h, x0, y0, z, n, m, k) {
    const cw = w / n; for (let i = 0; i < n; i++) { const x = x0 - w / 2 + cw * (i + .5); box(g, cw - .008, h - .008, .018, x, y0 + .004, z, m);
      if (k) box(g, .012, Math.min(.2, h * .3), .02, x + (i % 2 ? -1 : 1) * (cw / 2 - .035), y0 + h * (h > 1.2 ? .45 : .62), z + .018, k); } }
  let tvMap; const tvTex = () => tvMap || (tvMap = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 144; const x = c.getContext('2d'), a = x.createLinearGradient(0, 0, 0, 144);
    a.addColorStop(0, '#ff9a5c'); a.addColorStop(.55, '#ffd9a0'); a.addColorStop(.56, '#2b6ea8'); a.addColorStop(1, '#123a63'); x.fillStyle = a; x.fillRect(0, 0, 256, 144);
    x.fillStyle = '#fff3c9'; x.beginPath(); x.arc(170, 70, 16, 0, 7); x.fill(); x.fillStyle = '#3a3557'; x.beginPath(); x.moveTo(0, 81); x.lineTo(50, 42); x.lineTo(96, 81); x.fill(); x.fillStyle = '#54486e'; x.beginPath(); x.moveTo(50, 81); x.lineTo(110, 55); x.lineTo(150, 81); x.fill();
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; })());
  const screenMat = on => memo(mats, 'scr' + !!on, () => on ? new T.MeshBasicMaterial({ map: tvTex() }) : new T.MeshStandardMaterial({ color: col(SCREEN), roughness: .15 }));
  function screen(g, w, h, x, y, z, on) { const o = add(g, memo(geo, `p${w.toFixed(3)},${h.toFixed(3)}`, () => new T.PlaneGeometry(w, h)), screenMat(on), x, y + h / 2, z); o.castShadow = false; return o; }
  function fire(g, w, h, x, y, z, on) { box(g, w, h, .02, x, y, z, M('#15110f')); if (on === false) return;
    const n = Math.max(3, Math.round(w / .09)); for (let i = 0; i < n; i++) { const fh = h * (.35 + .4 * Math.abs(Math.sin(i * 2.3))), a = cyl(g, .001, .035, fh, x - w / 2 + w * (i + .5) / n, y + .03, z + .035, M(i % 2 ? '#ff7a1a' : '#ffb52e', 'glow'), 8); a.castShadow = false; }
    for (let i = 0; i < 3; i++) rod(g, [x - w * .32 + i * .05, y + .04, z + .05], [x + w * .2 + i * .05, y + .06 + i * .02, z + .06], .022, M('#4a3020'));
    g.userData.light = { y: y + h / 2, z: z + .3, c: '#ff9a4a', i: .8, r: 4 }; }

  const X = {
    /* ----- tables ----- */
    table(g, p) {
      const th = p.top || Math.min(.045, p.h * .12), top = M(p.c1, p.f1 || 'wood'), leg = M(p.c2, p.f2 || (p.legs === 'frame' || p.legs === 'hairpin' ? 'metal' : 'matte')), y = p.h - th;
      if (p.shape === 'round') { const o = cyl(g, .5, .5, th, 0, y, 0, top, 48); o.scale.set(p.w, 1, p.d); }
      else p.shape === 'rounded' ? soft(g, p.w, th, p.d, 0, y, 0, top, .06) : box(g, p.w, th, p.d, 0, y, 0, top);
      const k = p.shape === 'round' ? .7 : 1, w = p.w * k, d = p.d * k, L = p.legs || 'square';
      if (L === 'square') { legs4(g, w, d, y, Math.min(.035, w * .05), leg, .015, 1); if (p.h > .55 && p.shape !== 'round') { box(g, w - .1, .06, .02, 0, y - .06, d / 2 - .06, leg); box(g, w - .1, .06, .02, 0, y - .06, -d / 2 + .06, leg); } }
      if (L === 'tapered') legs4(g, w, d, y, .027, leg, .03);
      if (L === 'hairpin') for (const i of [-1, 1]) for (const j of [-1, 1]) { const a = i * (w / 2 - .08), b = j * (d / 2 - .08); rod(g, [a, y, b - .05 * j], [a + .03 * i, 0, b], .007, leg); rod(g, [a - .06 * i, y, b], [a + .03 * i, 0, b], .007, leg); }
      if (L === 'frame') for (const i of [-1, 1]) { const x = i * (w / 2 - .06); box(g, .04, y, .04, x, 0, d / 2 - .05, leg); box(g, .04, y, .04, x, 0, -d / 2 + .05, leg); box(g, .04, .03, d - .1, x, 0, 0, leg); }
      if (L === 'pedestal') { const r = Math.min(p.w, p.d); cyl(g, r * .05 + .015, r * .09, y, 0, 0, 0, leg); cyl(g, r * .1, r * .28, .025, 0, 0, 0, leg); }
      if (L === 'panel') for (const i of [-1, 1]) box(g, .04, y, d - .04, i * (w / 2 - .04), 0, 0, leg);
      if (L === 'x') for (const i of [-1, 1]) { const x = i * (w / 2 - .12); rod(g, [x, 0, -d / 2 + .06], [x, y, d / 2 - .06], .022, leg); rod(g, [x, 0, d / 2 - .06], [x, y, -d / 2 + .06], .022, leg); }
      if (p.shelf) box(g, w - .1, .02, d - .08, 0, p.h * .32, 0, top);
    },
    desk(g, p) {
      const m = M(p.c1, p.f1 || 'wood'), k = M(p.c2), t = .03, y = p.h - t; box(g, p.w, t, p.d, 0, y, 0, m);
      const s = p.style || 'drawers';
      if (s === 'legs' || s === 'lift') { if (s === 'lift') for (const i of [-1, 1]) { const x = i * p.w * .34; box(g, .07, y, .07, x, 0, 0, k); box(g, .07, .03, p.d * .85, x, 0, 0, k); } else legs4(g, p.w, p.d, y, .02, k, .03); return; }
      if (s === 'gaming') { box(g, p.w, .012, .012, 0, y + .008, p.d / 2, M(p.c3 || '#e02b2b', 'glow')); for (const i of [-1, 1]) { box(g, .05, y, .09, i * p.w * .42, 0, 0, k); box(g, .06, .03, p.d * .9, i * p.w * .42, 0, 0, k); } return; }
      const dw = Math.min(.38, p.w * .35); box(g, dw, y, p.d - .04, p.w / 2 - dw / 2, 0, -.02, m); fronts(g, dw - .02, y - .06, p.w / 2 - dw / 2, .04, p.d / 2 - .03, 1, 3, m, k);
      if (s === 'double') { box(g, dw, y, p.d - .04, -p.w / 2 + dw / 2, 0, -.02, m); fronts(g, dw - .02, y - .06, -p.w / 2 + dw / 2, .04, p.d / 2 - .03, 1, 3, m, k); } else box(g, .03, y, p.d - .04, -p.w / 2 + .015, 0, 0, m);
      box(g, p.w - dw, .3, .02, -dw / 2, y - .3, -p.d / 2 + .03, m);
    },
    cornerDesk(g, p) {
      const m = M(p.c1, 'wood'), k = M(p.c2), D = .5, y = p.h - .03; box(g, p.w, .03, D, 0, y, -p.d / 2 + D / 2, m); box(g, D, .03, p.d - D, -p.w / 2 + D / 2, y, D / 2, m);
      box(g, .36, y, D - .03, p.w / 2 - .18, 0, -p.d / 2 + D / 2, m); fronts(g, .34, y - .06, p.w / 2 - .18, .04, -p.d / 2 + D - .015, 1, 3, m, k); box(g, D - .03, y, .03, -p.w / 2 + D / 2, 0, p.d / 2 - .02, m); box(g, .03, y, p.d - .06, -p.w / 2 + .02, 0, 0, m);
    },
    /* ----- seating ----- */
    sofa(g, p) {
      const f = M(p.c1, p.f1 || 'fabric'), f2 = M(shade(p.c1, .06), p.f1 || 'fabric'), l = M(p.c2, 'wood'), a = Math.min(.2, p.w * .12), sh = .42, lh = .12, n = p.w > 1.7 ? (p.w > 2.15 ? 3 : 2) : p.w > 1.25 ? 2 : 1, iw = p.w - 2 * a;
      soft(g, p.w, sh - lh - .1, p.d - .04, 0, lh, 0, f, .04); soft(g, p.w - .04, p.h - lh - .06, .2, 0, lh, -p.d / 2 + .11, f, .07);
      for (const i of [-1, 1]) soft(g, a, .5, p.d - .03, i * (p.w / 2 - a / 2), lh, 0, f, .06);
      for (let i = 0; i < n; i++) { const x = -iw / 2 + iw * (i + .5) / n; soft(g, iw / n - .01, .17, p.d - .26, x, sh - .13, .1, f2, .06); const b = soft(g, iw / n - .02, p.h - sh + .02, .2, x, sh + .02, -p.d / 2 + .3, f2, .08); b.rotation.x = -.16; }
      legs4(g, p.w, p.d, lh, .025, l, .06);
      if (p.pillows) for (const i of [-1, 1]) { const q = soft(g, .4, .4, .14, i * (iw / 2 - .22), sh + .04, -p.d / 2 + .5, M(p.c3 || '#f2e9dc', 'fabric'), .07); q.rotation.set(-.3, -i * .25, 0); }
    },
    sectional(g, p) {
      const f = M(p.c1, 'fabric'), f2 = M(shade(p.c1, .06), 'fabric'), s = p.style === 'left' ? -1 : 1, D = Math.min(.96, p.d * .62), cw = Math.min(.95, p.w * .38), lh = .08, sh = .43;
      soft(g, p.w, .22, D, 0, lh, -p.d / 2 + D / 2, f, .04); soft(g, cw, .22, p.d, s * (p.w / 2 - cw / 2), lh, 0, f, .04);
      soft(g, p.w, p.h - lh - .06, .2, 0, lh, -p.d / 2 + .1, f, .07); soft(g, .2, .55, D, -s * (p.w / 2 - .1), lh, -p.d / 2 + D / 2, f, .06); soft(g, .2, .55, p.style2 ? p.d : D, s * (p.w / 2 - .1), lh, p.style2 ? 0 : -p.d / 2 + D / 2, f, .06);
      soft(g, cw - .2, .17, p.d - .24, s * (p.w / 2 - cw / 2 - .1), sh - .14, .1, f2, .06); const rest = p.w - cw - .2, n = rest > 1.5 ? 2 : 1;
      for (let i = 0; i < n; i++) soft(g, rest / n - .01, .17, D - .24, -s * (p.w / 2 - .2 - rest * (i + .5) / n), sh - .14, -p.d / 2 + D / 2 + .1, f2, .06);
      const bw = p.w - .4; for (let i = 0; i < 3; i++) { const b = soft(g, bw / 3 - .02, p.h - sh, .2, -bw / 2 + bw * (i + .5) / 3, sh + .02, -p.d / 2 + .29, f2, .08); b.rotation.x = -.16; }
      legs4(g, p.w, D, lh, .025, M(p.c2), .06);
    },
    armchair(g, p) {
      const f = M(p.c1, p.f1 || 'fabric'), l = M(p.c2, 'wood'), s = p.style || 'club';
      if (s === 'bent') { for (const i of [-1, 1]) { const x = i * (p.w / 2 - .03); rod(g, [x, .03, p.d / 2 - .06], [x, .52, p.d / 2 - .12], .024, l); rod(g, [x, .52, p.d / 2 - .12], [x, .5, -p.d / 2 + .2], .024, l); rod(g, [x, .03, p.d / 2 - .06], [x, .03, -p.d / 2 + .05], .024, l); }
        const a = soft(g, p.w - .1, .1, p.d * .68, 0, .32, .08, f, .05); a.rotation.x = .16; const b = soft(g, p.w - .1, p.h - .28, .11, 0, .3, -p.d / 2 + .2, f, .05); b.rotation.x = -.3; return; }
      const wing = s === 'wing', r = s === 'recliner', a = r ? .19 : .13, lh = r ? .04 : .15;
      soft(g, p.w - .04, .26, p.d - .1, 0, lh, .02, f, .05); for (const i of [-1, 1]) soft(g, a, r ? .56 : .46, p.d - .12, i * (p.w / 2 - a / 2), lh, .02, f, .06);
      soft(g, p.w - 2 * a - .01, .18, p.d - .3, 0, lh + .2, .1, M(shade(p.c1, .06), p.f1 || 'fabric'), .07); const b = soft(g, p.w - (r ? a * 1.6 : .08), p.h - lh - .2, .2, 0, lh + .2, -p.d / 2 + .17, f, .09); b.rotation.x = -.13;
      if (wing) for (const i of [-1, 1]) soft(g, .08, p.h - .62, .3, i * (p.w / 2 - .06), .58, -p.d / 2 + .25, f, .035); if (r) soft(g, p.w - 2 * a - .04, .34, .09, 0, .07, p.d / 2 - .06, f, .04); else legs4(g, p.w, p.d, lh, .02, l, .06);
    },
    chair(g, p) {
      const m = M(p.c1, p.f1 || 'wood'), l = M(p.c2, p.f2 || 'wood'), s = p.style || 'slat', sh = p.seat || .45;
      legs4(g, p.w, p.d, sh, .018, l, .015); s === 'pad' ? soft(g, p.w - .01, .09, p.d - .03, 0, sh - .02, .01, m, .04) : box(g, p.w - .02, .03, p.d - .03, 0, sh, .01, m);
      if (s === 'slat') { for (const i of [-1, 1]) box(g, .032, p.h - sh, .028, i * (p.w / 2 - .035), sh, -p.d / 2 + .035, l); for (let i = 0; i < 3; i++) box(g, p.w - .08, .055, .018, 0, sh + (p.h - sh) * (.38 + i * .23), -p.d / 2 + .035, l); }
      else if (s === 'shell') { const b = soft(g, p.w - .03, p.h - sh - .1, .035, 0, sh + .08, -p.d / 2 + .05, m, .018); b.rotation.x = -.12; }
      else { const b = soft(g, p.w - .02, p.h - sh - .06, .08, 0, sh + .05, -p.d / 2 + .05, m, .035); b.rotation.x = -.08; }
    },
    stool(g, p) {
      const m = M(p.c1, p.f1 || 'matte'), l = M(p.c2, 'metal'), sh = p.seat || p.h;
      if (p.style === 'swivel') { cyl(g, .2, .21, .02, 0, 0, 0, l); cyl(g, .03, .03, sh - .05, 0, 0, 0, l); soft(g, Math.min(p.w, .44), .1, .4, 0, sh - .08, 0, m, .045); const b = soft(g, Math.min(p.w, .44), Math.max(.12, p.h - sh), .07, 0, sh + .04, -.18, m, .03); b.rotation.x = -.1; return; }
      const w = Math.min(p.w, .42), d = Math.min(p.d, .42); for (const i of [-1, 1]) for (const j of [-1, 1]) rod(g, [i * p.w * .45, 0, j * p.d * .45], [i * w * .34, sh, j * d * .34], .014, l);
      soft(g, w, .05, d, 0, sh - .03, 0, m, .02); for (const i of [-1, 1]) box(g, p.w * .74, .018, .018, 0, sh * .35, i * p.d * .37, l); if (p.h > sh + .05) { for (const i of [-1, 1]) rod(g, [i * w * .42, sh, -d * .4], [i * w * .42, p.h, -d * .5], .012, l); soft(g, w, .1, .03, 0, p.h - .12, -d * .49, m, .014); }
    },
    office(g, p) {
      const m = M(p.c1, p.f1 || 'fabric'), k = M(p.c2), gm = p.style === 'gaming', sh = .48, R = .32;
      for (let i = 0; i < 5; i++) { const a = i * 1.2566 + .3, x = Math.sin(a) * R, z = Math.cos(a) * R; rod(g, [0, .1, 0], [x, .075, z], .02, k); ball(g, .032, x, .032, z, M('#17181a')); }
      cyl(g, .028, .034, sh - .14, 0, .08, 0, k); const w = Math.min(.52, p.w * .85); soft(g, w, .11, .5, 0, sh - .05, .03, m, .05);
      const b = soft(g, w * (gm ? .95 : .9), p.h - sh - .04, .1, 0, sh + .04, -.24, m, .045); b.rotation.x = -.1;
      if (gm) { const c = M(p.c3 || '#e02b2b', 'leather'); for (const i of [-1, 1]) { const q = soft(g, .07, p.h - sh - .16, .12, i * w * .4, sh + .08, -.225, c, .03); q.rotation.x = -.1; soft(g, .07, .12, .46, i * w * .43, sh - .045, .03, c, .03); } soft(g, .28, .13, .08, 0, p.h - .2, -.23, c, .035); }
      if (p.arms !== false) for (const i of [-1, 1]) { box(g, .03, .2, .05, i * (w / 2 + .03), sh, 0, k); soft(g, .07, .03, .27, i * (w / 2 + .03), sh + .19, .02, k, .012); }
    },
    ottoman(g, p) { const m = M(p.c1, 'fabric'); p.shape === 'round' ? soft(g, p.w, p.h - .03, p.d, 0, .03, 0, m, p.h * .45) : (soft(g, p.w, p.h - .1, p.d, 0, .1, 0, m, .06), legs4(g, p.w, p.d, .1, .02, M(p.c2, 'wood'))); },
    /* ----- beds ----- */
    bed(g, p) {
      const s = p.style || 'panel', up = s === 'uph', m = M(p.c1, up ? 'fabric' : p.f1 || 'wood'), sheet = M('#f7f5f1', 'fabric'), duvet = M(p.c2, 'fabric'), t = .07, mw = p.w - 2 * t - .02, ml = p.d - .16, base = .3, z0 = .02;
      const mat = (y, w = mw, l = ml, z = z0) => { soft(g, w, .2, l, 0, y, z, sheet, .06); soft(g, w + .05, .13, l * .64, 0, y + .115, z + l * .185, duvet, .055); soft(g, w + .06, .05, .24, 0, y + .215, z - l * .13, sheet, .022);
        const n = w > 1.15 ? 2 : 1; for (let i = 0; i < n; i++) { const q = soft(g, w / n * .84, .13, .4, n > 1 ? (i - .5) * w * .5 : 0, y + .2, z - l / 2 + .25, M('#ffffff', 'fabric'), .06); q.rotation.x = .16; } };
      if (s === 'bunk') { for (const i of [-1, 1]) for (const j of [-1, 1]) box(g, .07, p.h, .07, i * (p.w / 2 - .035), 0, j * (p.d / 2 - .035), m); for (const y of [.2, p.h * .62]) { for (const i of [-1, 1]) box(g, .04, .14, p.d - .1, i * (p.w / 2 - .035), y, 0, m); for (const j of [-1, 1]) { box(g, p.w - .1, .14, .04, 0, y, j * (p.d / 2 - .035), m); box(g, p.w - .1, .07, .04, 0, y + .36, j * (p.d / 2 - .035), m); } mat(y + .06, p.w - .16, p.d - .16, 0); }
        for (const i of [-1, 1]) box(g, .03, .08, p.d * .66, i * (p.w / 2 - .035), p.h * .62 + .34, -p.d * .12, m); for (let k = 1; k < 5; k++) box(g, .04, .03, .36, p.w / 2 + .01, k * p.h * .15, p.d / 2 - .25, m); for (const j of [0, .36]) box(g, .04, p.h * .8, .04, p.w / 2 + .01, 0, p.d / 2 - .07 - j, m); return; }
      if (s === 'loft') { for (const i of [-1, 1]) for (const j of [-1, 1]) box(g, .06, p.h, .06, i * (p.w / 2 - .03), 0, j * (p.d / 2 - .03), m); for (const i of [-1, 1]) { box(g, .035, .16, p.d, i * (p.w / 2 - .03), p.h - .42, 0, m); box(g, .03, .08, p.d, i * (p.w / 2 - .03), p.h - .09, 0, m); } mat(p.h - .36, p.w - .14, p.d - .12, 0); for (let k = 1; k < 5; k++) box(g, .4, .03, .03, 0, k * p.h * .16, p.d / 2, m); return; }
      if (s === 'day') { box(g, p.w, .3, p.d, 0, 0, 0, m); fronts(g, p.d - .1, .24, 0, .03, 0, 1, 1, m); g.children.pop(); box(g, .02, .22, p.d * .46, p.w / 2, .03, p.d * .24, m); box(g, .02, .22, p.d * .46, p.w / 2, .03, -p.d * .24, m); for (const j of [-1, 1]) box(g, p.w, p.h, .04, 0, 0, j * (p.d / 2 - .02), m); box(g, .04, p.h, p.d, -p.w / 2 + .02, 0, 0, m); mat(.3, p.w - .08, p.d - .1, 0); return; }
      const hh = p.h; if (up) { soft(g, p.w, hh - .05, .1, 0, .05, -p.d / 2 + .05, m, .04); const n = Math.round(p.w / .4), r = 2; for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) soft(g, p.w / n - .015, (hh - .52) / r, .05, -p.w / 2 + p.w * (i + .5) / n, .5 + j * (hh - .52) / r, -p.d / 2 + .105, M(shade(p.c1, .05), 'fabric'), .022); }
      else { box(g, p.w, hh - .1, .045, 0, .1, -p.d / 2 + .03, m); box(g, p.w + .02, .04, .07, 0, hh - .03, -p.d / 2 + .035, m); }
      for (const i of [-1, 1]) up ? soft(g, t, .27, p.d - .1, i * (p.w / 2 - t / 2), .08, .03, m, .03) : box(g, .035, .22, p.d - .08, i * (p.w / 2 - .02), .12, .02, m); up ? soft(g, p.w, .27, t, 0, .08, p.d / 2 - t / 2, m, .03) : box(g, p.w, .24, .04, 0, .1, p.d / 2 - .02, m);
      box(g, p.w - .1, .1, p.d - .15, 0, .2, 0, m); legs4(g, p.w, p.d, .12, .03, up ? M('#3a2c22', 'wood') : m, .01, 1);
      if (p.storage) for (const i of [-1, 1]) for (const j of [-1, 1]) box(g, .02, .19, p.d * .4, i * (p.w / 2 + .001), .125, j * p.d * .22, M(shade(p.c1, .08), 'wood')); mat(base);
    },
    crib(g, p) { const m = M(p.c1, 'wood'); for (const i of [-1, 1]) { for (let k = 0; k <= 10; k++) box(g, .018, p.h - .1, .018, i * (p.w / 2 - .02), .1, -p.d / 2 + .03 + k * (p.d - .06) / 10, m); box(g, .04, .04, p.d, i * (p.w / 2 - .02), p.h - .04, 0, m); box(g, .04, .04, p.d, i * (p.w / 2 - .02), .1, 0, m); box(g, p.w, p.h - .1, .03, 0, .1, i * (p.d / 2 - .015), m); } legs4(g, p.w, p.d, .1, .025, m, 0, 1); soft(g, p.w - .08, .12, p.d - .08, 0, .3, 0, M(p.c2, 'fabric'), .04); },
    /* ----- storage ----- */
    drawers(g, p) { const m = M(p.c1, p.f1 || 'wood'), k = M(p.c2, 'metal'), lh = p.legs === false ? .03 : .08; box(g, p.w, p.h - lh - .02, p.d - .02, 0, lh, -.01, m); box(g, p.w + .015, .025, p.d + .01, 0, p.h - .025, 0, M(shade(p.c1, .07), p.f1 || 'wood')); fronts(g, p.w - .03, p.h - lh - .06, 0, lh + .02, p.d / 2 - .015, p.cols || 1, p.rows || 3, M(shade(p.c1, .07), p.f1 || 'wood'), k); legs4(g, p.w, p.d, lh, .022, m, .01, 1); },
    wardrobe(g, p) { const m = M(p.c1, p.f1 || 'wood'), k = M(p.c2, 'metal'); if (p.style === 'open') { box(g, .02, p.h, p.d, -p.w / 2 + .01, 0, 0, m); box(g, .02, p.h, p.d, p.w / 2 - .01, 0, 0, m); box(g, p.w, .02, p.d, 0, p.h - .02, 0, m); box(g, p.w, .05, p.d, 0, 0, 0, m); box(g, p.w, p.h, .01, 0, 0, -p.d / 2 + .005, m); box(g, p.w - .04, .02, p.d - .02, 0, p.h - .32, 0, m); rod(g, [-p.w / 2, p.h - .4, 0], [p.w / 2, p.h - .4, 0], .012, k); const C = ['#4a6fa5', '#e9e4da', '#a8433f', '#3b3f46', '#d6a24a', '#6d8b74']; for (let i = 0; i < p.w / .11 - 1; i++) soft(g, .035, .78 + .12 * (i % 3), p.d * .7, -p.w / 2 + .1 + i * .11, p.h - 1.25 - .12 * (i % 3), 0, M(C[i % 6], 'fabric'), .015); fronts(g, p.w - .05, .36, 0, .06, p.d / 2 - .02, 1, 2, m, k); return; }
      box(g, p.w, p.h, p.d - .02, 0, 0, -.01, m); const f = M(shade(p.c1, .07), p.f1 || 'wood'), n = p.cols || Math.max(2, Math.round(p.w / .45)); if (p.style === 'mirror') { for (let i = 0; i < n; i++) box(g, p.w / n - .015, p.h - .1, .02, -p.w / 2 + p.w * (i + .5) / n, .06, p.d / 2 - .01, M('#cfdde4', 'mirror')); } else doors(g, p.w - .02, p.h - .08, 0, .06, p.d / 2 - .015, n, f, k); },
    shelf(g, p) {
      const m = M(p.c1, p.f1 || 'wood'), t = .025, C = p.cols || 1, R = p.rows || 5, B = ['#c8553d', '#2f5d7c', '#e8c170', '#5b7553', '#eae4d6', '#7a4e6d', '#39424e'];
      for (let i = 0; i <= C; i++) box(g, t, p.h, p.d, -p.w / 2 + t / 2 + i * (p.w - t) / C, 0, 0, m); for (let j = 0; j <= R; j++) box(g, p.w, t, p.d, 0, j * (p.h - t) / R, 0, m); if (p.back !== false) box(g, p.w, p.h, .008, 0, 0, -p.d / 2 + .004, M(shade(p.c1, -.08)));
      const cw = (p.w - t) / C, rh = (p.h - t) / R; if (!p.empty) for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) { const x0 = -p.w / 2 + t + i * cw, y = j * rh + t, q = (i * 3 + j * 5) % 7; if (q === 2) { cyl(g, .05, .035, .12, x0 + cw / 2, y, 0, M('#d9cbb8')); continue; } if (q === 5) continue; if (C > 1 && q === 3) { soft(g, cw - .05, rh - .07, p.d - .05, x0 + cw / 2 - t / 2, y, 0, M(p.c2, 'fabric'), .015); continue; } let x = x0 + .015; const lim = x0 + cw * (.45 + .08 * q) - t; for (let k = 0; x < lim; k++) { const bw = .022 + .012 * ((k * 7 + q) % 3), bh = Math.min(rh - .06, .19 + .03 * ((k + q) % 3)); box(g, bw - .002, bh, Math.min(.16, p.d * .7), x + bw / 2, y, -.01, M(B[(k + i + j) % 7])); x += bw; } }
      if (p.doors) doors(g, p.w - .01, p.h * .4, 0, .02, p.d / 2, Math.max(2, C), m, M(p.c2, 'metal'));
    },
    wallshelf(g, p) { box(g, p.w, p.h, p.d, 0, 0, 0, M(p.c1, p.f1 || 'wood')); },
    bench(g, p) { const m = M(p.c1, p.f1 || 'wood'), f = M(shade(p.c1, .06), p.f1 || 'wood'), k = M(p.c2, 'metal'), n = p.cols || 3; if (p.style === 'open') { box(g, p.w, .04, p.d, 0, p.h - .04, 0, m); box(g, p.w, .03, p.d, 0, p.h * .35, 0, m); for (const i of [-1, 1]) box(g, .04, p.h, p.d, i * (p.w / 2 - .02), 0, 0, m); return; } legs4(g, p.w, p.d, .08, .02, k, .03); box(g, p.w, p.h - .08, p.d - .02, 0, .08, -.01, m); fronts(g, p.w - .02, p.h - .12, 0, .1, p.d / 2 - .015, n, 1, f, k); },
    cart(g, p) { const m = M(p.c1, 'metal'); for (const i of [-1, 1]) for (const j of [-1, 1]) { rod(g, [i * (p.w / 2 - .01), .05, j * (p.d / 2 - .01)], [i * (p.w / 2 - .01), p.h, j * (p.d / 2 - .01)], .009, m); ball(g, .025, i * (p.w / 2 - .02), .025, j * (p.d / 2 - .02), M(DARK)); } for (let k = 0; k < 3; k++) { const y = .1 + k * (p.h - .24) / 2; box(g, p.w, .01, p.d, 0, y, 0, m); for (const i of [-1, 1]) { box(g, .008, .09, p.d, i * p.w / 2, y, 0, m); box(g, p.w, .09, .008, 0, y, i * p.d / 2, m); } } },
    /* ----- fire, TV, tech ----- */
    fireplace(g, p) {
      const m = M(p.c1, p.f1 || 'matte'), s = p.style || 'mantel';
      if (s === 'wall') { box(g, p.w, p.h, p.d, 0, 0, 0, M(p.c1, 'gloss')); fire(g, p.w - .16, p.h - .16, 0, .08, p.d / 2 - .005, p.on); return; }
      if (s === 'stand') { const fw = Math.min(.62, p.w * .42), sw = (p.w - fw) / 2; box(g, p.w, p.h - .04, p.d - .03, 0, 0, -.015, m); box(g, p.w + .02, .04, p.d, 0, p.h - .04, 0, M(p.c2, 'wood')); fire(g, fw - .06, p.h * .62, 0, .08, p.d / 2 - .025, p.on); for (const i of [-1, 1]) doors(g, sw - .03, p.h - .12, i * (fw / 2 + sw / 2), .04, p.d / 2 - .03, sw > .6 ? 2 : 1, M(shade(p.c1, .06), p.f1), M(DARK)); return; }
      const cw = Math.min(.3, p.w * .2); if (s === 'brick') { const b = surface({ t: 'brick', c: p.c1 }); const bx = (w, h, d, x, y, z) => { const o = new T.Mesh(new T.BoxGeometry(w, h, d), b), q = o.geometry.attributes.uv, P = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) q.setXY(i, P.getX(i) + P.getZ(i) + x, P.getY(i) + y + h / 2); o.position.set(x, y + h / 2, z); o.castShadow = o.receiveShadow = true; g.add(o); };
        for (const i of [-1, 1]) bx(cw, p.h * .8, p.d, i * (p.w / 2 - cw / 2), 0, 0); bx(p.w - 2 * cw, p.h * .2, p.d, 0, p.h * .6, 0); bx(p.w * .8, Math.max(.05, (p.chimney || 2.45) - p.h), p.d * .7, 0, p.h, -p.d * .15); }
      else { for (const i of [-1, 1]) box(g, cw, p.h * .8, p.d, i * (p.w / 2 - cw / 2), 0, 0, m); box(g, p.w - 2 * cw, p.h * .2, p.d, 0, p.h * .6, 0, m); }
      box(g, p.w - 2 * cw, p.h * .6, .03, 0, 0, -p.d / 2 + .02, M('#1c1715')); box(g, p.w, p.h * .12, p.d, 0, p.h * .8, 0, m); box(g, p.w + .1, p.h * .08, p.d + .05, 0, p.h * .92, .02, M(p.c2, 'wood')); fire(g, p.w - 2 * cw - .04, p.h * .5, 0, .02, -p.d / 2 + .08, p.on); box(g, p.w, .02, p.d + .25, 0, 0, .12, M('#6b6560', 'marble'));
    },
    tv(g, p) { const wall = p.mounted, y = wall ? 0 : .07, h = p.h - (wall ? 0 : .07); soft(g, p.w, h, wall ? p.d : .045, 0, y, 0, M(p.c1, 'gloss'), .012); screen(g, p.w - .022, h - .03, 0, y + .018, (wall ? p.d : .045) / 2 + .003, p.on); if (!wall) for (const i of [-1, 1]) { rod(g, [i * p.w * .32, .08, 0], [i * p.w * .36, .008, .12], .008, M(DARK)); rod(g, [i * p.w * .32, .08, 0], [i * p.w * .36, .008, -.1], .008, M(DARK)); } if (p.on) g.userData.light = { y: p.h / 2, z: .5, c: '#9cc4ff', i: .35, r: 3.5 }; },
    laptop(g, p) { const m = M(p.c1, 'metal'); soft(g, p.w, .016, p.d, 0, 0, 0, m, .007); box(g, p.w * .86, .002, p.d * .42, 0, .016, -p.d * .14, M('#24272b')); box(g, p.w * .32, .001, p.d * .26, 0, .0165, p.d * .27, M(shade(p.c1, -.12))); const s = new T.Group(); s.position.set(0, .012, -p.d / 2 + .005); s.rotation.x = -.28; soft(s, p.w, p.h, .008, 0, 0, 0, m, .004); screen(s, p.w - .016, p.h - .022, 0, .012, .0046, p.on); g.add(s); },
    monitor(g, p) { const k = M(p.c1), n = p.count || 1, w = p.w / n; for (let i = 0; i < n; i++) { const s = new T.Group(); s.position.set(-p.w / 2 + w * (i + .5), 0, -.02 + (n > 1 ? .02 : 0)); if (n > 1) s.rotation.y = i ? -.18 : .18; soft(s, w - .01, p.h - .12, .03, 0, .12, 0, k, .01); screen(s, w - .03, p.h - .15, 0, .137, .0165, p.on); box(s, .04, .2, .03, 0, .01, -.03, k); box(s, .22, .012, .17, 0, 0, -.02, k); g.add(s); } },
    keyboard(g, p) { const k = M(p.c1); soft(g, .43, .02, .13, -.07, 0, 0, k, .006); for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) box(g, .027, .006, .022, -.07 - .195 + c * .0325, .02, -.045 + r * .03, M(r === 1 && c % 4 === 1 ? p.c2 : shade(p.c1, .18))); soft(g, .06, .03, .1, .22, 0, .01, k, .014); },
    pc(g, p) { const k = M(p.c1); box(g, p.w, p.h, p.d, 0, 0, 0, k); const gl = p.on === false ? M('#333') : M(p.c2, 'glow'); for (let i = 0; i < 3; i++) { const o = add(g, memo(geo, 'ring', () => new T.TorusGeometry(.055, .007, 8, 28)), gl, 0, p.h * (.2 + i * .29), p.d / 2 + .003); o.castShadow = false; } box(g, .004, p.h - .06, p.d - .06, p.w / 2, .03, 0, M('#5d6b78', 'glass')); },
    setup(g, p) { const a = new T.Group(); a.position.set(-.09, 0, -.08); X.monitor(a, { w: p.count > 1 ? 1.16 : .62, h: .5, c1: '#1c1e21', count: p.count, on: p.on }); const b = new T.Group(); b.position.set(-.05, 0, .16); X.keyboard(b, { c1: '#1c1e21', c2: p.c2 }); const c = new T.Group(); c.position.set(p.w / 2 - .12, 0, -.03); X.pc(c, { w: .2, h: .42, d: .42, c1: p.c1, c2: p.c2, on: p.on }); g.add(a, b, c); },
    console(g, p) { soft(g, p.w, p.h, p.d, 0, 0, 0, M(p.c1), .02); box(g, .01, p.h * .8, .004, p.w * .3, p.h * .1, p.d / 2, M(p.c2, 'glow')); },
    speaker(g, p) { box(g, p.w, p.h, p.d, 0, 0, 0, M(p.c1, 'wood')); for (const [y, r] of [[.3, .36], [.72, .22]]) { const o = cyl(g, p.w * r, p.w * r, .012, 0, 0, 0, M(DARK)); o.rotation.x = Math.PI / 2; o.position.set(0, p.h * y, p.d / 2 + .003); } },
    /* ----- kitchen ----- */
    counter(g, p) {
      const m = M(p.c1, p.f1 || 'matte'), top = M(p.c2, p.f2 || 'marble'), k = M('#8d949b', 'metal'), t = .035, y = p.h - t, s = p.style || 'doors', n = Math.max(1, Math.round(p.w / .5)), D = p.d - .03;
      box(g, p.w, y - .1, D, 0, .1, -.015, m); box(g, p.w, .1, D - .06, 0, 0, -.04, M(DARK)); const isl = s === 'island';
      if (s === 'drawers') fronts(g, p.w, y - .1, 0, .1, D / 2 - .012, n, 3, m, k); else { fronts(g, p.w, .15, 0, y - .15, D / 2 - .012, n, 1, m, s === 'sink' ? null : k); doors(g, p.w, y - .25, 0, .1, D / 2 - .012, n, m, k); }
      if (s === 'sink') { const sw = Math.min(.7, p.w * .65), sd = .4, zf = .03; box(g, (p.w - sw) / 2, t, p.d, -(p.w + sw) / 4, y, 0, top); box(g, (p.w - sw) / 2, t, p.d, (p.w + sw) / 4, y, 0, top); box(g, sw, t, p.d / 2 - sd / 2 + zf, 0, y, -p.d / 2 + (p.d / 2 - sd / 2 + zf) / 2, top); box(g, sw, t, p.d / 2 - sd / 2 - zf, 0, y, p.d / 2 - (p.d / 2 - sd / 2 - zf) / 2, top); box(g, sw, .004, sd, 0, y - .002, zf, M(STEEL, 'metal')); const c = M('#c5cacf', 'metal'), z = -p.d / 2 + .1; rod(g, [0, p.h, z], [0, p.h + .28, z], .013, c); rod(g, [0, p.h + .28, z], [0, p.h + .28, z + .2], .013, c); rod(g, [0, p.h + .28, z + .2], [0, p.h + .22, z + .2], .012, c); }
      else box(g, p.w + (isl ? .06 : 0), t, p.d + (isl ? .04 : 0), 0, y, 0, top);
    },
    upper(g, p) { const m = M(p.c1, p.f1 || 'matte'); box(g, p.w, p.h, p.d - .02, 0, 0, -.01, m); doors(g, p.w, p.h, 0, 0, p.d / 2 - .02, Math.max(1, Math.round(p.w / .45)), m, M('#8d949b', 'metal')); },
    fridge(g, p) { const m = M(p.c1, p.f1 || 'metal'), k = M(p.c2, 'metal'), f = p.d / 2 - .06; box(g, p.w, p.h, p.d - .06, 0, 0, -.03, M(shade(p.c1, -.12))); if (p.style === 'french') { for (const i of [-1, 1]) { soft(g, p.w / 2 - .004, p.h * .6, .06, i * p.w / 4, p.h * .4, f + .02, m, .01); box(g, .02, p.h * .4, .03, i * .04, p.h * .48, f + .06, k); } soft(g, p.w, p.h * .38, .06, 0, .02, f + .02, m, .01); box(g, p.w * .7, .02, .03, 0, p.h * .35, f + .06, k); } else { soft(g, p.w, p.h * .67, .06, 0, .03, f + .02, m, .01); soft(g, p.w, p.h * .28, .06, 0, p.h * .71, f + .02, m, .01); box(g, .02, p.h * .28, .03, -p.w / 2 + .06, p.h * .4, f + .06, k); box(g, .02, p.h * .16, .03, -p.w / 2 + .06, p.h * .73, f + .06, k); } },
    range(g, p) { const m = M(p.c1, 'metal'), k = M(DARK, 'gloss'), y = Math.min(.92, p.h); box(g, p.w, y - .02, p.d - .04, 0, 0, -.02, m); box(g, p.w, .02, p.d, 0, y - .02, 0, k); for (const [i, j, r] of [[-1, -1, .08], [1, -1, .1], [-1, 1, .1], [1, 1, .08]]) cyl(g, r, r, .003, i * p.w * .24, y, j * p.d * .2, M('#4a4e53')); box(g, p.w - .08, .4, .02, 0, .28, p.d / 2 - .035, k); box(g, p.w - .1, .02, .03, 0, .72, p.d / 2 - .01, M(STEEL, 'metal')); if (p.h > y) box(g, p.w, p.h - y, .06, 0, y, -p.d / 2 + .04, m); for (let i = 0; i < 5; i++) { const o = cyl(g, .018, .018, .025, 0, 0, 0, k); o.rotation.x = Math.PI / 2; o.position.set(-p.w * .36 + i * p.w * .18, p.h > y ? y + (p.h - y) * .5 : .82, p.h > y ? -p.d / 2 + .075 : p.d / 2 - .02); } },
    dishwasher(g, p) { box(g, p.w, p.h, p.d - .03, 0, 0, -.015, M(shade(p.c1, -.15))); box(g, p.w - .01, p.h - .12, .03, 0, .1, p.d / 2 - .02, M(p.c1, 'metal')); box(g, p.w * .7, .02, .03, 0, p.h - .12, p.d / 2 + .01, M('#8d949b', 'metal')); },
    washer(g, p) { const m = M(p.c1, 'gloss'); soft(g, p.w, Math.min(p.h, .92), p.d, 0, 0, 0, m, .02); if (p.style === 'front') { const o = cyl(g, .2, .2, .03, 0, 0, 0, M('#8d949b', 'metal')); o.rotation.x = Math.PI / 2; o.position.set(0, .46, p.d / 2 + .01); const q = cyl(g, .16, .16, .035, 0, 0, 0, M('#22303a', 'gloss')); q.rotation.x = Math.PI / 2; q.position.set(0, .46, p.d / 2 + .012); } else { box(g, p.w - .08, .012, p.d * .62, 0, .92, .06, M(shade(p.c1, -.06))); box(g, p.w, p.h - .92, .12, 0, .92, -p.d / 2 + .06, m); for (let i = 0; i < 3; i++) { const o = cyl(g, .025, .025, .02, 0, 0, 0, M('#8d949b', 'metal')); o.rotation.x = Math.PI / 2; o.position.set(-.18 + i * .18, .92 + (p.h - .92) * .5, -p.d / 2 + .125); } } },
    microwave(g, p) { box(g, p.w, p.h, p.d, 0, 0, 0, M(p.c1, 'metal')); box(g, p.w * .68, p.h * .78, .006, -p.w * .12, p.h * .11, p.d / 2, M(DARK, 'gloss')); box(g, .015, p.h * .7, .025, p.w * .25, p.h * .15, p.d / 2 + .01, M(STEEL, 'metal')); },
    kettle(g, p) { cyl(g, p.w * .32, p.w * .42, p.h * .8, 0, 0, 0, M(p.c1, 'metal')); ball(g, .015, 0, p.h * .84, 0, M(DARK)); rod(g, [p.w * .36, p.h * .7, 0], [p.w * .5, p.h * .2, 0], .01, M(DARK)); },
    /* ----- washroom ----- */
    toilet(g, p) { const m = M(p.c1, 'gloss'); soft(g, p.w * .95, .36, .19, 0, .4, -p.d / 2 + .1, m, .03); soft(g, p.w, .03, .21, 0, .76, -p.d / 2 + .105, m, .012); soft(g, .24, .36, p.d * .62, 0, 0, -.02, m, .08); const b = cyl(g, .5, .36, .16, 0, .25, .1, m, 36); b.scale.set(p.w, 1, p.d * .66); const s = cyl(g, .5, .5, .035, 0, .41, .1, M(shade(p.c1, -.03), 'gloss'), 36); s.scale.set(p.w * 1.02, 1, p.d * .68); box(g, .04, .015, .02, 0, .79, -p.d / 2 + .1, M(STEEL, 'metal')); },
    tub(g, p) { const m = M(p.c1, 'gloss'), t = .07, k = M('#c5cacf', 'metal'); if (p.style === 'free') { const o = cyl(g, .5, .4, p.h, 0, 0, 0, m, 44); o.scale.set(p.w, 1, p.d); const i = cyl(g, .5, .5, .004, 0, p.h, 0, M('#d5e9f0', 'gloss'), 44); i.scale.set(p.w * .88, 1, p.d * .8); } else { soft(g, p.w, p.h, t, 0, 0, p.d / 2 - t / 2, m, .025); soft(g, p.w, p.h, t, 0, 0, -p.d / 2 + t / 2, m, .025); for (const i of [-1, 1]) soft(g, t * 1.4, p.h, p.d, i * (p.w / 2 - t * .7), 0, 0, m, .025); box(g, p.w - .1, .12, p.d - .1, 0, 0, 0, m); box(g, p.w - .18, .004, p.d - .13, 0, p.h * .55, 0, M('#cfe6ee', 'gloss')); } rod(g, [-p.w / 2 + .05, p.h, 0], [-p.w / 2 + .05, p.h + .14, 0], .014, k); rod(g, [-p.w / 2 + .05, p.h + .14, 0], [-p.w / 2 + .2, p.h + .12, 0], .014, k); },
    shower(g, p) { const gl = M('#bfe0ea', 'glass'), k = M('#b8bec4', 'metal'), t = M(p.c1, 'gloss'); box(g, p.w, .06, p.d, 0, 0, 0, t); box(g, p.w, p.h - .06, .01, 0, .06, p.d / 2 - .01, gl); box(g, .01, p.h - .06, p.d, p.w / 2 - .01, .06, 0, gl); for (const [x, z] of [[1, 1], [-1, 1], [1, -1]]) box(g, .025, p.h, .025, x * (p.w / 2 - .012), 0, z * (p.d / 2 - .012), k); box(g, p.w, .025, .025, 0, p.h - .025, p.d / 2 - .012, k); box(g, .025, .025, p.d, p.w / 2 - .012, p.h - .025, 0, k); box(g, .02, .3, .03, 0, .95, p.d / 2 + .015, k); rod(g, [0, 1, -p.d / 2 + .04], [0, p.h + .02, -p.d / 2 + .04], .011, k); rod(g, [0, p.h + .02, -p.d / 2 + .04], [0, p.h + .02, -p.d / 2 + .28], .011, k); cyl(g, .1, .1, .012, 0, p.h - .01, -p.d / 2 + .28, k); },
    vanity(g, p) { const m = M(p.c1, 'matte'), k = M('#8d949b', 'metal'), n = Math.max(1, Math.round(p.w / .7)), c = M('#c5cacf', 'metal'), b = p.style === 'float' ? .28 : .08; box(g, p.w - .02, p.h - b - .05, p.d - .03, 0, b, -.015, m); fronts(g, p.w - .03, p.h - b - .07, 0, b + .01, p.d / 2 - .032, n, 2, m, k); if (b < .2) legs4(g, p.w, p.d, b, .02, m, .02, 1); box(g, p.w, .05, p.d, 0, p.h - .05, 0, M(p.c2, 'gloss')); for (let i = 0; i < n; i++) { const x = -p.w / 2 + p.w * (i + .5) / n, o = cyl(g, .5, .42, .05, x, p.h - .001, .03, M('#ffffff', 'gloss'), 36); o.scale.set(.44, 1, .3); const q = cyl(g, .5, .5, .003, x, p.h + .049, .03, M('#d7dee2', 'gloss'), 36); q.scale.set(.38, 1, .24); rod(g, [x, p.h, -p.d / 2 + .06], [x, p.h + .17, -p.d / 2 + .06], .012, c); rod(g, [x, p.h + .17, -p.d / 2 + .06], [x, p.h + .15, -p.d / 2 + .17], .011, c); } },
    towel(g, p) { rod(g, [-p.w / 2, p.h - .02, 0], [p.w / 2, p.h - .02, 0], .01, M('#b8bec4', 'metal')); for (const i of [-1, 1]) rod(g, [i * p.w / 2, p.h - .02, -p.d / 2], [i * p.w / 2, p.h - .02, 0], .01, M('#b8bec4', 'metal')); soft(g, p.w * .6, p.h - .02, .035, 0, 0, 0, M(p.c1, 'fabric'), .015); },
    /* ----- light and decor ----- */
    lamp(g, p) {
      const k = M(p.c2, 'metal'), on = p.on !== false, sh = on ? M(p.c1, 'glow') : M(p.c1, 'fabric'), s = p.style || 'shade', L = (y, i = .75, r = 6) => { if (on) g.userData.light = { y, z: 0, c: '#ffd9a3', i, r }; };
      if (s === 'pendant') { cyl(g, .05, .05, .02, 0, p.h - .02, 0, k); cyl(g, .004, .004, p.h * .55, 0, p.h * .45, 0, k, 6); cyl(g, p.w * .16, p.w * .5, p.h * .42, 0, .03, 0, M(p.c1, 'matte')); ball(g, p.w * .15, 0, .06, 0, on ? M('#ffe6bd', 'glow') : M('#eee')); return L(-.1, .9, 8); }
      if (s === 'flush') { cyl(g, p.w / 2, p.w * .46, p.h, 0, 0, 0, sh); return L(-.15, .95, 9); }
      if (s === 'spots') { box(g, p.w, .025, .05, 0, p.h - .025, 0, k); for (let i = 0; i < 3; i++) { const o = cyl(g, .035, .045, .1, p.w * (i - 1) * .36, 0, 0, k); o.rotation.x = (i - 1) * .3; ball(g, .03, p.w * (i - 1) * .36, .01, 0, on ? M('#ffe6bd', 'glow') : M('#eee')); } return L(-.15, .9, 8); }
      if (s === 'globe') { cyl(g, p.w * .24, p.w * .28, p.h * .16, 0, 0, 0, k); ball(g, p.w * .47, 0, p.h * .56, 0, sh); return L(p.h * .6, .5, 4); }
      if (s === 'arc') { cyl(g, .14, .15, .03, -p.w / 2 + .15, 0, 0, k); let a = [-p.w / 2 + .15, .03, 0]; for (let i = 1; i <= 9; i++) { const q = i / 9 * 2.5, b = [-p.w / 2 + .15 + (p.w - .32) * (1 - Math.cos(q)) / 1.8, .03 + (p.h - .06) * Math.sin(Math.min(q, 1.57)) - (q > 1.57 ? (q - 1.57) * .22 : 0), 0]; rod(g, a, b, .011, k); a = b; } cyl(g, .06, .15, .14, a[0], a[1] - .14, 0, k); ball(g, .05, a[0], a[1] - .12, 0, on ? M('#ffe6bd', 'glow') : M('#eee')); return L(a[1] - .25); }
      if (s === 'task') { const f = p.h > 1; cyl(g, f ? .13 : .075, f ? .13 : .08, .02, 0, 0, 0, k); const y = p.h * .8; f ? rod(g, [0, .02, 0], [0, y, 0], .009, k) : (rod(g, [0, .02, 0], [0, p.h * .5, -.12], .008, k), rod(g, [0, p.h * .5, -.12], [0, y, .02], .008, k)); rod(g, [0, y, f ? 0 : .02], [0, p.h * .92, .12], .009, k); const c = cyl(g, .04, .085, .13, 0, p.h * .78, .15, k); c.rotation.x = -.5; ball(g, .038, 0, p.h * .79, .175, on ? M('#ffe6bd', 'glow') : M('#eee')); return L(p.h * .72, .55, 4); }
      if (s === 'tripod') for (let i = 0; i < 3; i++) { const a = i * 2.094; rod(g, [0, p.h * .74, 0], [Math.sin(a) * p.w * .45, 0, Math.cos(a) * p.w * .45], .013, k); } else { cyl(g, p.w * .3, p.w * .32, .025, 0, 0, 0, k); cyl(g, .012, .012, p.h * .8, 0, 0, 0, k); if (p.h < .8) ball(g, p.w * .2, 0, p.h * .28, 0, k); }
      const r = Math.min(.21, p.w * .5); cyl(g, r * .76, r, Math.min(.27, p.h * .42), 0, p.h - Math.min(.27, p.h * .42), 0, sh); L(p.h - .1);
    },
    rug(g, p) { const m = M(p.c1, 'fabric'), t = .014; const lay = (k, y, mm) => { if (p.shape === 'round') { const o = cyl(g, .5, .5, t, 0, y, 0, mm, 52); o.scale.set(p.w * k, 1, p.d * k); return o; } return box(g, p.w - (1 - k) * .8, t, p.d - (1 - k) * .8, 0, y, 0, mm); }; lay(1, 0, m); const s = p.style || 'border'; if (s === 'border') { lay(.85, .001, M(p.c2, 'fabric')); lay(.77, .002, m); } if (s === 'stripes') for (let i = 1; i < 10; i += 2) box(g, p.w * .995, t, p.d / 11, 0, .001, -p.d / 2 + p.d * (i + .5) / 11, M(p.c2, 'fabric')); g.traverse(o => o.castShadow = false); },
    plant(g, p) { const s = p.style || 'palm', pot = Math.min(p.w * .3, p.h * .2, .17), ph = Math.min(pot * 1.8, p.h * .4), lf = M(p.c1), l2 = M(shade(p.c1, .14)); cyl(g, pot, pot * .75, ph, 0, 0, 0, M(p.c2)); cyl(g, pot * .92, pot * .92, .01, 0, ph - .012, 0, M('#4a3423'));
      if (s === 'cactus') { soft(g, pot, p.h - ph, pot, 0, ph - .02, 0, lf, pot / 2); soft(g, pot * .5, (p.h - ph) * .4, pot * .5, pot * .85, ph + (p.h - ph) * .4, 0, l2, pot / 4); return; }
      const n = s === 'fern' ? 22 : 13, H = p.h - ph; for (let i = 0; i < n; i++) { const a = i * 2.4, e = .35 + .6 * (i / n), y0 = ph + (s === 'tree' ? H * .45 : 0), len = (s === 'tree' ? .5 : 1) * H * (.55 + .45 * (i / n)), o = add(g, memo(geo, 'leaf', () => { const q = new T.SphereGeometry(.5, 10, 8); q.scale(.24, 1, .05); q.translate(0, .5, 0); return q; }), i % 2 ? lf : l2, 0, y0, 0); o.scale.set(p.w * .75, len, p.w * .7); o.rotation.set(0, a, 0); o.rotateX((1 - e) * 1.25 + .12); } if (s === 'tree') cyl(g, .018, .026, H * .55, 0, ph - .02, 0, M('#6b4a2f', 'wood')); },
    mirror(g, p) { const k = M(p.c1, 'matte'), gl = M('#d3e2e8', 'mirror'); if (p.shape === 'round') { for (const [q, m, z] of [[1, k, 0], [.94, gl, .006]]) { const o = cyl(g, .5, .5, p.d, 0, 0, 0, m, 52); o.scale.set(p.w * q, 1, p.h * q); o.rotation.x = Math.PI / 2; o.position.set(0, p.h / 2, z); } } else { box(g, p.w, p.h, p.d * .8, 0, 0, 0, k); box(g, p.w - .05, p.h - .05, p.d * .85, 0, .025, .003, gl); } },
    art(g, p) { box(g, p.w, p.h, p.d, 0, 0, 0, M(p.c2)); box(g, p.w - .04, p.h - .04, .004, 0, .02, p.d / 2, M('#f8f6f1')); const s = p.style || 'shapes', z = p.d / 2 + .003, w = p.w - .1, h = p.h - .1; if (s === 'lines') for (let i = 0; i < 5; i++) box(g, w * (.35 + .13 * ((i * 3) % 5)), h * .1, .004, 0, .07 + i * h * .19, z, M(i % 2 ? p.c1 : shade(p.c1, .4))); else { box(g, w, h * .42, .003, 0, .05, z, M(shade(p.c1, .45))); const o = cyl(g, .5, .5, .004, 0, 0, 0, M(p.c1), 40); const q = Math.min(w, h) * .5; o.scale.set(q, 1, q); o.rotation.x = Math.PI / 2; o.position.set(w * .08, p.h * .56, z + .002); box(g, w, h * .2, .004, 0, .05, z + .004, M(shade(p.c1, -.4))); } },
    curtain(g, p) { const m = M(p.c1, 'fabric'), k = M(p.c2, 'metal'), o = p.open === undefined ? .7 : p.open, cw = (p.w / 2) * (1 - o * .68), n = Math.max(3, Math.round(cw / .07)); rod(g, [-p.w / 2 - .05, p.h - .02, 0], [p.w / 2 + .05, p.h - .02, 0], .012, k); for (const i of [-1, 1]) { ball(g, .025, i * (p.w / 2 + .05), p.h - .02, 0, k); if (p.style === 'blind') continue; for (let j = 0; j < n; j++) cyl(g, cw / n * .62, cw / n * .66, p.h - .03, i * (p.w / 2 - cw * (j + .5) / n), 0, j % 2 ? .018 : -.012, m, 10); } if (p.style === 'blind') box(g, p.w, Math.max(.08, (p.h - .03) * (1 - o * .85)), .012, 0, p.h - .03 - Math.max(.08, (p.h - .03) * (1 - o * .85)), 0, m); },
    books(g, p) { ['#c8553d', '#2f5d7c', '#e8c170'].forEach((c, i) => { const o = box(g, p.w * (1 - i * .12), p.h / 3, p.d, 0, i * p.h / 3, 0, M(i ? c : p.c1)); o.rotation.y = i * .15; }); },
    vase(g, p) { cyl(g, p.w * .22, p.w * .4, p.h * .45, 0, 0, 0, M(p.c2, 'gloss')); for (let i = 0; i < 6; i++) { const a = i * 1.05, x = Math.sin(a) * p.w * .3, z = Math.cos(a) * p.w * .3, y = p.h * (.8 + .16 * (i % 2)); rod(g, [0, p.h * .4, 0], [x, y, z], .004, M('#4f7a4a')); ball(g, .028, x, y, z, M(i % 2 ? p.c1 : shade(p.c1, .3))); } },
    clock(g, p) { for (const [q, m, z] of [[1, M(p.c1), 0], [.88, M('#ffffff'), .004]]) { const o = cyl(g, .5, .5, p.d, 0, 0, 0, m, 40); o.scale.set(p.w * q, 1, p.h * q); o.rotation.x = Math.PI / 2; o.position.set(0, p.h / 2, z); } box(g, .01, p.h * .28, .004, 0, p.h / 2, p.d / 2 + .006, M(DARK)); box(g, p.w * .22, .01, .004, p.w * .11, p.h / 2, p.d / 2 + .006, M(DARK)); },
    block(g, p) { p.shape === 'round' ? cyl(g, .5, .5, p.h, 0, 0, 0, M(p.c1, p.f1), 44).scale.set(p.w, 1, p.d) : p.shape === 'rounded' ? soft(g, p.w, p.h, p.d, 0, 0, 0, M(p.c1, p.f1), .05) : box(g, p.w, p.h, p.d, 0, 0, 0, M(p.c1, p.f1)); },
    stairs(g, p) { const n = Math.max(3, Math.round(p.h / .19)); for (let i = 0; i < n; i++) { box(g, p.w, p.h * (i + 1) / n - .03, p.d / n, 0, 0, p.d / 2 - p.d * (i + .5) / n, M(p.c2)); box(g, p.w + .02, .03, p.d / n + .02, 0, p.h * (i + 1) / n - .03, p.d / 2 - p.d * (i + .5) / n, M(p.c1, 'wood')); } },
    pillar(g, p) { p.shape === 'round' ? cyl(g, .5, .5, p.h, 0, 0, 0, M(p.c1), 40).scale.set(p.w, 1, p.d) : box(g, p.w, p.h, p.d, 0, 0, 0, M(p.c1)); },
    /* 5'8" man; blocky on purpose */
    man(g) { const s = M('#c98f66'), sh = M('#2f6fb3', 'fabric'), pt = M('#2b3140', 'fabric'), k = M('#f1f1f1'), h = M('#2a1c14'); for (const i of [-1, 1]) { soft(g, .15, .78, .17, i * .09, .06, 0, pt, .04); soft(g, .15, .09, .27, i * .09, 0, .04, k, .035); soft(g, .1, .32, .13, i * .26, 1.1, 0, sh, .045); soft(g, .085, .36, .1, i * .26, .78, .01, s, .04); } soft(g, .42, .6, .23, 0, .83, 0, sh, .07); cyl(g, .055, .06, .08, 0, 1.4, 0, s); soft(g, .2, .255, .215, 0, 1.455, .01, s, .075); soft(g, .222, .12, .235, 0, 1.607, -.008, h, .05); soft(g, .218, .17, .08, 0, 1.5, -.085, h, .035); for (const i of [-1, 1]) box(g, .022, .028, .006, i * .045, 1.585, .117, M('#22201e')); box(g, .06, .01, .006, 0, 1.51, .117, M('#8a4f3a')); },
  };

  /* ---------- doors and windows: centred on x, base y = 0, thickness T along z ---------- */
  function opening(g, o, T0) {
    const { w, h } = o, s = o.style, fr = M(o.c2 || '#ffffff'), leaf = M(o.c1 || '#ffffff', o.f1), f = .05, D = T0 + .03; g.userData.leaves = [];
    box(g, f, h, D, -w / 2 + f / 2, 0, 0, fr); box(g, f, h, D, w / 2 - f / 2, 0, 0, fr); box(g, w, f, D, 0, h - f, 0, fr); if (s === 'arch') return;
    const iw = w - 2 * f, ih = h - f, gl = M('#bfe3f2', 'glass'), kn = M('#b59a5b', 'metal');
    const hinge = (x, dir, lw, make) => { const q = new T.Group(); q.position.set(x, 0, 0); const b = new T.Group(); b.position.x = dir * lw / 2; make(b, lw); q.add(b); q.userData.open = -dir * 1.45; g.add(q); g.userData.leaves.push(q); return q; };
    const panel = (b, lw, style) => { if (style === 'glass') { for (const i of [-1, 1]) box(b, .09, ih - .01, .04, i * (lw / 2 - .045), .005, 0, leaf); box(b, lw, .2, .04, 0, .005, 0, leaf); box(b, lw, .09, .04, 0, ih - .095, 0, leaf); box(b, lw - .18, ih - .29, .01, 0, .2, 0, gl); } else { box(b, lw - .006, ih - .01, .04, 0, .005, 0, leaf); if (style === 'panel') for (const z of [-1, 1]) for (const [y, q] of [[.12, .38], [.56, .36]]) { box(b, lw * .68, ih * q, .008, 0, ih * y, z * .021, M(shade(o.c1 || '#ffffff', -.07))); box(b, lw * .6, ih * q - lw * .08, .01, 0, ih * y + lw * .04, z * .022, leaf); } } };
    if (/^(panel|flat|glass)$/.test(s)) hinge(-iw / 2, 1, iw, b => { panel(b, iw, s); for (const z of [-1, 1]) ball(b, .028, iw / 2 - .07, .98, z * .055, kn); });
    else if (s === 'double') for (const d of [-1, 1]) hinge(d * iw / 2, -d, iw / 2, b => { panel(b, iw / 2, 'glass'); for (const z of [-1, 1]) ball(b, .025, -d * (iw / 4 - .05), .98, z * .05, kn); });
    else if (s === 'bifold') { const n = w > 1.3 ? 4 : 2, lw = iw / n; for (let i = 0; i < n; i++) { const q = hinge(-iw / 2 + lw * i, 1, lw, b => { panel(b, lw, 'panel'); if (i % 2 === (i < n / 2 ? 1 : 0) || n === 2 && i) ball(b, .018, 0, .98, .045, kn); }); const left = i < n / 2; q.userData.open = 0; q.userData.slide = left ? -i * lw * .85 : (n - 1 - i) * lw * .85; if (n === 2 && i) q.userData.slide = -lw * .85; } }
    else if (s === 'slide') for (const i of [0, 1]) { const q = hinge(-iw / 2 + i * iw / 2, 1, iw / 2 + .02, b => { b.position.z = i ? .022 : -.022; panel(b, iw / 2 + .02, o.solid ? 'flat' : 'glass'); }); q.userData.open = 0; q.userData.slide = i ? -iw / 2 : 0; }
    else { /* windows */ const k = o.style; box(g, iw, ih - f, .008, 0, f, 0, gl); box(g, w, f, D + .06, 0, 0, 0, fr); const nx = k === 'two' ? 2 : k === 'grid' ? 3 : k === 'triple' ? 3 : 1, ny = k === 'grid' ? 3 : k === 'hung' ? 2 : 1; for (let i = 1; i < nx; i++) box(g, k === 'grid' ? .02 : .045, ih, .035, -iw / 2 + iw * i / nx, 0, 0, fr); for (let j = 1; j < ny; j++) box(g, iw, k === 'grid' ? .02 : .045, .035, 0, f + (ih - f) * j / ny, 0, fr); }
  }
  function build(model, p) { const g = new T.Group(); (X[model] || X.block)(g, p); return g; }
  return { build, opening, surface, M, shade, list: Object.keys(X) };
})();
