// Prüft den Kern der Seite: node test.mjs  (schreibt mit "node test.mjs datei.3mf '{"use":"zylinder"}'" zusätzlich ein Beispiel)
import fs from 'node:fs'; import assert from 'node:assert/strict'; import { inflateRawSync } from 'node:zlib';
const src = process.env.CORE ? fs.readFileSync(process.env.CORE, 'utf8') : fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8').match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const C = new Function(src + ';return {DEFAULTS,TMIN,STEPS,POST,loop,FLOOR,SKIRT,build,surfaces,relief,sheet,cells,pitch,plates,to3mf,volume,thick,seen,tone,least,picSize,count,estimate,room,lightOf}')();

function check({ v, f }, what, steep, buried = []) {   // dicht, Volumen positiv, stützfrei
  const e = new Map(), K = v.length;
  for (let i = 0; i < f.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const k = f[i + a] * K + f[i + b]; e.set(k, (e.get(k) || 0) + 1); }
  for (const [k, n] of e) { const a = Math.floor(k / K), b = k % K; assert.ok(n === 1 && e.get(b * K + a) === 1, what + ': Netz nicht dicht'); }
  assert.ok(C.volume({ v, f }) > 0, what + ': Volumen');
  if (steep) for (let i = 0; i < f.length; i += 3) {
    const p = [0, 1, 2].map(k => v.slice(f[i + k] * 3, f[i + k] * 3 + 3)), u = p[1].map((x, k) => x - p[0][k]), w = p[2].map((x, k) => x - p[0][k]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], a = Math.hypot(...n), z = Math.max(...p.map(q => q[2]));
    if (a < .02 || z < .001 || buried.some(b => p.every(q => Math.abs(q[2] - b) < .002))) continue;
    if (n[2] / a < -.99 && Math.max(...p.map(q => Math.hypot(q[0], q[1]))) < 7) continue;                 // Spitze innen im Dach: kurze Brücke von 1 cm
    assert.ok(n[2] / a > -.8, `${what}: Überhang ${(n[2] / a).toFixed(2)} bei ${JSON.stringify(p)}`);
  }
}
let seed = +(process.env.SEED || 1); const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const U = (a, b) => a + rnd() * (b - a), any = l => l[Math.floor(rnd() * l.length)];
const noise = () => { const w = 60, h = 70, k = U(.05, .4); return { w, h, a: Float32Array.from({ length: w * h }, (_, i) => .5 + .5 * Math.sin(i % w * k) * Math.cos((i / w | 0) * k)) }; };
const sheets = (S, pics, p) => C.surfaces(S).map(sf => { const [nx, ny] = C.cells(sf, p); return C.sheet(sf, C.relief(sf, pics, nx, ny), nx, ny); });
// Kennlinie: hell = dünn, und die Vorschau zeigt genau das, was die Stärke durchlässt
assert.equal(C.DEFAULTS.tmax, 3); for (const t of C.STEPS) { assert.ok(Math.abs(C.thick(1, t) - C.TMIN) < 1e-6 && Math.abs(C.thick(0, t) - t) < 1e-6 && C.thick(.7, t) < C.thick(.3, t)); assert.ok(Math.abs(C.seen(C.thick(1, t)) - 1) < 1e-6); }
let n = 0;
for (let i = 0; i < +(process.env.N || 45); i++) {
  const S = { ...C.DEFAULTS, use: ['bild', 'laterne', 'zylinder'][i % 3], tmax: any(C.STEPS), light: any(['puck', 'tee', 'own']), lightD: U(30, 90), bw: U(40, 240), bh: U(40, 240), lh: U(50, 220), ch: U(50, 220), cn: any([1, 2, 3]) };
  S.lw = Math.max(C.least(S), U(50, 180)); S.cd = Math.max(C.least(S), U(60, 200));
  const what = JSON.stringify(S), B = C.build(S), pics = [0, 1, 2, 3].map(noise);
  for (const p of B.parts) { check(p.mesh, p.id + ' ' + what, true, [C.FLOOR - .5, p.mesh.dims[2] - 14.5]); n++; }
  for (const [k, m] of sheets(S, pics, 2).entries()) { check(m, 'Bild ' + k + ' ' + what, false); n++;
    const f = B.sf[k]; if (f.s) { const h = f.D / 2; for (let q = 0; q < m.v.length; q += 3) { const a = Math.abs(m.v[q]), b = Math.abs(m.v[q + 1]), t = h - Math.max(a, b); if (Math.min(a, b) < f.s && t > .001) assert.ok(t >= C.TMIN - .003 && t <= S.tmax + .003, 'Stärke ' + t); } }
    if (!f.D) { let t = 9; let hi = 0; const N = f.lean ? m.v.length - 60 : m.v.length; for (let q = 1; q < N; q += 3) { const y = m.v[q] - m.v[q + 1] * (f.lean || 0); hi = Math.max(hi, y); if (y > .01) t = Math.min(t, y); } assert.ok(t >= C.TMIN - .003 && hi <= S.tmax + .003, 'Stärke ' + t + ' bis ' + hi); } }
  if (S.use === 'bild') {   // Rippen: stützfrei, neben dem Bild, und der Schwerpunkt liegt sicher über der Standfläche
    check(B.rib, 'Rippen ' + what, true); n++; const w = B.sf[0].wins[0]; for (let q = 0; q < B.rib.v.length; q += 3) assert.ok(B.rib.v[q] <= w.x || B.rib.v[q] >= w.x + w.w, 'Rippe vor dem Bild');
    const m = sheets(S, pics, 2)[0]; let c = 0, V = 0; for (let q = 0; q < m.f.length; q += 3) { const [a, b, d] = [0, 1, 2].map(k => m.v.slice(m.f[q + k] * 3, m.f[q + k] * 3 + 3)), u = (a[0] * (b[1] * d[2] - b[2] * d[1]) - a[1] * (b[0] * d[2] - b[2] * d[0]) + a[2] * (b[0] * d[1] - b[1] * d[0])) / 6; V += u; c += u * (a[1] + b[1] + d[1]) / 4; }
    c /= V; assert.ok(c > 3 && B.size[1] - c > 12, 'kippt: ' + c + ' von ' + B.size[1]); }
  // Passungen: Licht hat Platz, Einsatz geht mit Spiel in den Rahmen, Bilder sind ganz sichtbar, Deckel geht über die Pfosten
  const r = C.lightOf(S).d / 2;
  if (S.use === 'laterne') { const f = B.sf[0], box = sheets(S, pics, 1)[0].v, post = B.parts[0].mesh.v; let out = 0, tip = 0, inn = 1e9, corner = 1e9, gate = 1e9;
    for (let k = 0; k < box.length; k += 3) { const a = Math.abs(box[k]), b = Math.abs(box[k + 1]); out = Math.max(out, a, b); tip = Math.max(tip, a + b); }
    for (let k = 0; k < post.length; k += 3) if (post[k + 2] > C.FLOOR + 10) { const a = Math.abs(post[k]), b = Math.abs(post[k + 1]); inn = Math.min(inn, Math.max(a, b)); gate = Math.min(gate, a, b); if (Math.abs(a - b) < .01) corner = Math.min(corner, a + b); }
    assert.ok(inn - out > .35 && inn - out < .45, `Spiel ${inn - out}`); assert.ok(corner - tip > .8, `Ecke klemmt ${corner - tip}`); assert.ok(gate > S.lw / 2 + .3, 'Pfosten vor dem Bild'); assert.ok(out - S.tmax > r + 2.4 + 1, 'Licht zu gross ' + what);
    for (let k = 0; k < 4; k++) { const w = f.wins[k], [x, y, a, b] = C.loop(f, (w.x + w.w / 2) / f.W); assert.ok(Math.abs(x - [0, 1, 0, -1][k] * out) < .01 && Math.abs(y - [-1, 0, 1, 0][k] * out) < .01 && Math.abs(a * x + b * y - out) < .01, 'Bild nicht mittig'); } }
  if (S.use === 'laterne') { const far = (m, lo, hi) => { const q = []; for (let k = 0; k < m.v.length; k += 3) if (m.v[k + 2] >= lo && m.v[k + 2] <= hi) q.push((Math.abs(m.v[k]) + Math.abs(m.v[k + 1])) / Math.SQRT2); return q; };   // Ecken: engste Stelle des Kragens gegen weiteste der Pfosten
    const post = Math.max(...far(B.parts[0].mesh, C.FLOOR + 10, 1e9)), v = B.parts[1].mesh.v, inner = []; for (let k = 0; k < v.length; k += 3) if (Math.abs(v[k + 2] - C.SKIRT) < .01) { const d = (Math.abs(v[k]) + Math.abs(v[k + 1])) / Math.SQRT2; if (Math.abs(Math.abs(v[k]) - Math.abs(v[k + 1])) < 1) inner.push(d); } assert.ok(Math.min(...inner) > post + .25, `Deckel klemmt an den Ecken: ${Math.min(...inner)} / ${post}`); }
  if (S.use === 'zylinder') assert.ok(S.cd / 2 - S.tmax - .4 - 2 > r, 'Licht zu gross ' + what);
}
// Rand des Reliefs oben: nie mehr als 45 Grad
{ const S = { ...C.DEFAULTS, use: 'bild' }, sf = C.surfaces(S)[0], T = C.relief(sf, [{ w: 2, h: 2, a: new Float32Array(4).fill(1) }], 50, 500); for (let j = 1; j <= 500; j++) assert.ok(Math.abs(T[j * 51 + 25] - T[(j - 1) * 51 + 25]) <= sf.H / 500 + 1e-3, 'Rand zu steil'); }
// 3MF: jede Filamentliste hat genau einen Eintrag je Farbe, sonst lädt Bambu Studio nur die Form und das zweite Filament wiegt 0 g
const inside = (b, name) => { for (let o = 0; b.readUInt32LE(o) === 0x04034b50;) { const z = b.readUInt32LE(o + 18), n = b.readUInt16LE(o + 26), d = o + 30 + n + b.readUInt16LE(o + 28); if (b.toString('utf8', o + 30, o + 30 + n) === name) return inflateRawSync(b.subarray(d, d + z)).toString(); o = d + z; } };
const colours = async (S, B, plates) => {
  const b = Buffer.from(await (await C.to3mf(plates, S, k => 'x', 'x')).arrayBuffer()), p = JSON.parse(inside(b, 'Metadata/project_settings.config')), N = p.filament_colour.length, noz = p.nozzle_diameter.length, what = p.printer_model + ' ' + S.use;
  for (const k of Object.keys(p).filter(k => /^filament_/.test(k))) assert.equal(p[k].length, N, what + ': ' + k);
  assert.deepEqual(p.filament_self_index, Array.from({ length: N }, (_, i) => String(i + 1)), what); assert.ok(p.filament_density.every(x => +x > 1), what); assert.equal(p.different_settings_to_system.length, N + 2, what);
  assert.equal(p.flush_volumes_matrix.length, N * N * noz, what); assert.equal(p.flush_volumes_vector.length, 2 * N * noz, what);
  assert.equal(Math.max(...[...inside(b, 'Metadata/model_settings.config').matchAll(/key="extruder" value="(\d)"/g)].map(m => +m[1])), N, what + ': Farbe ohne Teil'); return N;
};
for (const printer of ['a1', 'mini', 'a2l', 'p1s', 'p2s', 'x1', 'x2d', 'h2s', 'h2d', 'h2c']) for (const use of ['bild', 'laterne', 'zylinder']) { const S = { ...C.DEFAULTS, use, printer }, B = C.build(S); assert.equal(await colours(S, B, C.plates(S, B, sheets(S, [], 8))), use === 'bild' ? 1 : 2); }
if (process.argv[2]) { const S = { ...C.DEFAULTS, ...(JSON.parse(process.argv[3] || '{}')) }, B = C.build(S), pics = [0, 1, 2, 3].map(noise); const b = Buffer.from(await (await C.to3mf(C.plates(S, B, sheets(S, pics, C.pitch(S))), S, p => p.id + (p.nr || ''), 'Lichtbild')).arrayBuffer()); fs.writeFileSync(process.argv[2], b); console.log((b.length / 1048576).toFixed(1) + ' MB', C.estimate(S, B, B.sf.map(() => 1.9)), C.room(S, B), B.size, B.H); }
console.log(`ok: ${n} Teile dicht und stützfrei, Bilder ${C.TMIN} bis ${C.STEPS.join('/')} mm`);
