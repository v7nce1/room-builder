/* Floor-plan geometry: walls are segments; rooms are the closed loops the walls form. No rendering here. */
const Plan = (() => {
  const T = .12, r3 = v => Math.round(v * 1000) / 1000, uid = () => Math.random().toString(36).slice(2, 9);
  const len = w => Math.hypot(w.x2 - w.x1, w.z2 - w.z1), same = (ax, az, bx, bz, e = .012) => Math.abs(ax - bx) < e && Math.abs(az - bz) < e;
  /* unit direction u and normal n (side A faces +n) */
  const frame = w => { const L = len(w) || 1e-6, ux = (w.x2 - w.x1) / L, uz = (w.z2 - w.z1) / L; return { L, ux, uz, nx: -uz, nz: ux }; };
  const project = (w, x, z) => { const f = frame(w), dx = x - w.x1, dz = z - w.z1; return { ...f, t: dx * f.ux + dz * f.uz, s: dx * f.nx + dz * f.nz }; };
  function split(doc, w, x, z) {
    const p = project(w, x, z); if (p.t < .02 || p.t > p.L - .02) return;
    const b = { id: uid(), x1: r3(x), z1: r3(z), x2: w.x2, z2: w.z2, a: { ...w.a }, b: { ...w.b } }; w.x2 = r3(x); w.z2 = r3(z); doc.walls.push(b);
    for (const o of doc.ops) if (o.wall === w.id && o.t > p.t) { o.wall = b.id; o.t -= p.t; }
  }
  function add(doc, x1, z1, x2, z2, a, b) {
    [x1, z1, x2, z2] = [x1, z1, x2, z2].map(r3); if (Math.hypot(x2 - x1, z2 - z1) < .1) return [];
    const nw = { x1, z1, x2, z2 }, L = len(nw), cuts = [0, L], out = [];
    for (const w of [...doc.walls]) {
      for (const [x, z] of [[x1, z1], [x2, z2]]) { const p = project(w, x, z); if (Math.abs(p.s) < .012 && p.t > .02 && p.t < p.L - .02) split(doc, w, x, z); }
      for (const [x, z] of [[w.x1, w.z1], [w.x2, w.z2]]) { const p = project(nw, x, z); if (Math.abs(p.s) < .012 && p.t > .02 && p.t < L - .02) cuts.push(p.t); }
      const A = project(nw, w.x1, w.z1), B = project(nw, w.x2, w.z2);
      if (A.s * B.s < 0 && Math.abs(A.s) > .012 && Math.abs(B.s) > .012) { const k = A.s / (A.s - B.s), t = A.t + (B.t - A.t) * k; if (t > .02 && t < L - .02) { cuts.push(t); split(doc, w, x1 + A.ux * t, z1 + A.uz * t); } }
    }
    cuts.sort((p, q) => p - q); const f = frame(nw);
    for (let i = 1; i < cuts.length; i++) { const p = cuts[i - 1], q = cuts[i]; if (q - p < .02) continue; const c = [x1 + f.ux * p, z1 + f.uz * p, x1 + f.ux * q, z1 + f.uz * q].map(r3);
      if (doc.walls.some(w => same(w.x1, w.z1, c[0], c[1]) && same(w.x2, w.z2, c[2], c[3]) || same(w.x1, w.z1, c[2], c[3]) && same(w.x2, w.z2, c[0], c[1]))) continue;
      const w = { id: uid(), x1: c[0], z1: c[1], x2: c[2], z2: c[3], a: { t: 'paint', c: a || '#f3efe8' }, b: { t: 'paint', c: b || a || '#f3efe8' } }; doc.walls.push(w); out.push(w); }
    return out;
  }
  /* after a wall is dragged: cut walls where they now meet, and merge any that lie on top of each other */
  function tidy(doc) {
    const pts = []; for (const w of doc.walls) for (const [a, b] of [['x1', 'z1'], ['x2', 'z2']]) { const q = pts.find(q => same(q.x, q.z, w[a], w[b], .055)); if (q) { w[a] = q.x; w[b] = q.z; } else pts.push({ x: w[a], z: w[b] }); }
    doc.walls = doc.walls.filter(w => len(w) >= .05);
    for (const w of [...doc.walls]) for (const [x, z] of [[w.x1, w.z1], [w.x2, w.z2]]) for (const q of [...doc.walls]) { if (q === w) continue; const p = project(q, x, z); if (Math.abs(p.s) < .012 && p.t > .02 && p.t < p.L - .02) split(doc, q, x, z); }
    for (const w of [...doc.walls]) for (const q of [...doc.walls]) { if (q === w) continue; const A = project(w, q.x1, q.z1), B = project(w, q.x2, q.z2); if (A.s * B.s < 0 && Math.min(Math.abs(A.s), Math.abs(B.s)) > .012) { const t = A.t + (B.t - A.t) * A.s / (A.s - B.s); if (t > .02 && t < A.L - .02) { const x = w.x1 + A.ux * t, z = w.z1 + A.uz * t; split(doc, q, x, z); split(doc, w, x, z); } } }
    const keep = []; for (const w of doc.walls) { const k = keep.find(k => same(k.x1, k.z1, w.x1, w.z1) && same(k.x2, k.z2, w.x2, w.z2) || same(k.x1, k.z1, w.x2, w.z2) && same(k.x2, k.z2, w.x1, w.z1)); if (!k) { keep.push(w); continue; } const rev = !same(k.x1, k.z1, w.x1, w.z1); for (const o of doc.ops) if (o.wall === w.id) { o.wall = k.id; if (rev) o.t = len(k) - o.t; } } doc.walls = keep;
    for (const o of doc.ops) { const w = keep.find(w => w.id === o.wall); if (w) o.t = Math.min(Math.max(o.t, o.w / 2 + .02), Math.max(o.w / 2 + .02, len(w) - o.w / 2 - .02)); }
    doc.ops = doc.ops.filter((o, i) => { const w = keep.find(w => w.id === o.wall); return w && len(w) >= o.w && !doc.ops.some((q, j) => j < i && q.wall === o.wall && Math.abs(q.t - o.t) < (q.w + o.w) / 2 - .02); });
  }
  const rect = (doc, x1, z1, x2, z2, c) => [add(doc, x1, z1, x2, z1, c), add(doc, x2, z1, x2, z2, c), add(doc, x2, z2, x1, z2, c), add(doc, x1, z2, x1, z1, c)].flat();
  const area = P => { let a = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += P[j].x * P[i].z - P[i].x * P[j].z; return a / 2; };
  const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].z > z) !== (P[j].z > z) && x < (P[j].x - P[i].x) * (z - P[i].z) / (P[j].z - P[i].z) + P[i].x) c = !c; return c; };
  function center(P) {
    const a = area(P); let x = 0, z = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const k = P[j].x * P[i].z - P[i].x * P[j].z; x += (P[j].x + P[i].x) * k; z += (P[j].z + P[i].z) * k; } x /= 6 * a; z /= 6 * a; if (inside(P, x, z)) return { x, z };
    const v = P.map(p => new THREE.Vector2(p.x, p.z)); let best = { x: P[0].x, z: P[0].z }, m = 0; for (const t of THREE.ShapeUtils.triangulateShape(v, [])) { const [i, j, k] = t.map(n => v[n]), q = Math.abs((j.x - i.x) * (k.y - i.y) - (k.x - i.x) * (j.y - i.y)); if (q > m) { m = q; best = { x: (i.x + j.x + k.x) / 3, z: (i.y + j.y + k.y) / 3 }; } } return best;
  }
  /* walk every half-edge, always turning the same way; positive-area loops are rooms */
  function faces(src) {
    const doc = { walls: src.walls.map(w => ({ ...w })), ops: [] }; tidy(doc);
    const N = new Map(), key = (x, z) => Math.round(x * 50) + ',' + Math.round(z * 50), node = (x, z) => { const k = key(x, z); if (!N.has(k)) N.set(k, { k, x, z, e: [] }); return N.get(k); };
    for (const w of doc.walls) { const a = node(w.x1, w.z1), b = node(w.x2, w.z2); if (a === b) continue; a.e.push({ to: b, an: Math.atan2(b.z - a.z, b.x - a.x) }); b.e.push({ to: a, an: Math.atan2(a.z - b.z, a.x - b.x) }); }
    for (const n of N.values()) n.e.sort((a, b) => a.an - b.an);
    const seen = new Set(), out = [];
    for (const n of N.values()) for (const e of n.e) { let u = n, v = e.to; const P = []; for (let g = 0; g < 999; g++) { const k = u.k + '>' + v.k; if (seen.has(k)) break; seen.add(k); P.push({ x: u.x, z: u.z }); const i = v.e.findIndex(q => q.to === u), nx = v.e[(i - 1 + v.e.length) % v.e.length].to; u = v; v = nx; }
      for (let i = 0; P.length > 2 && i < P.length;) { const q = P[(i - 1 + P.length) % P.length], r = P[(i + 1) % P.length]; if (same(q.x, q.z, r.x, r.z, .001)) { const j = (i + 1) % P.length; P.splice(Math.max(i, j), 1); P.splice(Math.min(i, j), 1); i = 0; } else i++; }
      if (P.length > 2 && area(P) > .25) out.push(P); }
    return out;
  }
  /* match loops to saved room names and floors */
  function rooms(doc) {
    const left = [...doc.rooms], out = faces(doc).map(P => ({ P, A: area(P), c: center(P) })); doc.rooms = [];
    for (const r of out) { const i = left.findIndex(m => inside(r.P, m.x, m.z)); r.m = i >= 0 ? left.splice(i, 1)[0] : { id: uid(), name: 'Room', type: 'Room', f: { t: 'planks', c: '#c79d6b' } }; r.m.x = r.c.x; r.m.z = r.c.z; doc.rooms.push(r.m); const xs = r.P.map(p => p.x), zs = r.P.map(p => p.z); r.x0 = Math.min(...xs); r.x1 = Math.max(...xs); r.z0 = Math.min(...zs); r.z1 = Math.max(...zs); }
    for (const w of doc.walls) { const f = frame(w), mx = (w.x1 + w.x2) / 2, mz = (w.z1 + w.z2) / 2; w._a = w._b = null; for (const r of out) { if (inside(r.P, mx + f.nx * .1, mz + f.nz * .1)) w._a = r.m.id; if (inside(r.P, mx - f.nx * .1, mz - f.nz * .1)) w._b = r.m.id; } }
    return out;
  }
  /* walls in one straight run, so dragging a side of a room keeps corners square */
  function run(doc, w0) { const S = new Set([w0]), f = frame(w0); let grew = true; while (grew) { grew = false; for (const w of doc.walls) if (!S.has(w)) { const g = frame(w); if (Math.abs(g.ux * f.uz - g.uz * f.ux) > .02) continue; for (const s of S) if (same(w.x1, w.z1, s.x1, s.z1) || same(w.x1, w.z1, s.x2, s.z2) || same(w.x2, w.z2, s.x1, s.z1) || same(w.x2, w.z2, s.x2, s.z2)) { S.add(w); grew = true; break; } } } return [...S]; }
  function nearest(doc, x, z, max = .6) { let best = null; for (const w of doc.walls) { const p = project(w, x, z), t = Math.min(p.L, Math.max(0, p.t)), d = Math.hypot(p.s, p.t - t); if (d < max && (!best || d < best.d)) best = { w, d, ...p, t }; } return best; }
  return { T, uid, len, frame, project, split, add, tidy, rect, area, inside, faces, rooms, run, nearest, same, r3 };
})();
