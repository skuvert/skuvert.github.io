// Prüft den Kern der Seite: node test.mjs  (schreibt mit "node test.mjs datei.3mf '{"use":"web","web":"skuvert.ch"}'" zusätzlich ein Beispiel)
import fs from 'node:fs'; import assert from 'node:assert/strict'; import { inflateRawSync } from 'node:zlib';
const src = process.env.CORE ? fs.readFileSync(process.env.CORE, 'utf8') : fs.readFileSync(new URL('./index.html', import.meta.url), 'utf8').match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const C = new Function(src + ';return {DEFAULTS,SLOT,TILT,MOD,QUIET,UP,THICK,GAP,ICONS,FONT,SANS,MONO,qr,content,phone,link,build,least,volume,plates,to3mf,estimate,room,inset}')();

function check({ v, f }, what) {   // dicht, sauber, Volumen positiv
  const e = new Map(), K = v.length;
  for (let i = 0; i < f.length; i += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { const k = f[i + a] * K + f[i + b]; e.set(k, (e.get(k) || 0) + 1); }
  for (const [k, n] of e) { const a = Math.floor(k / K), b = k % K; assert.ok(n === 1 && e.get(b * K + a) === 1, what + ': Netz nicht dicht'); }
  const p = new Set(); for (let i = 0; i < v.length; i += 3) p.add(v[i] + ',' + v[i + 1] + ',' + v[i + 2]); assert.equal(p.size, v.length / 3, what + ': doppelte Punkte');
  assert.ok(C.volume({ v, f }) > 0, what + ': Volumen');
}
// Inhalt
const D = C.DEFAULTS, txt = o => C.content({ ...D, ...o }).text, need = o => C.content({ ...D, ...o }).need.join();
assert.equal(txt({ ssid: 'Haus;1', pw: 'a"b\\c:d,e' }), 'WIFI:T:WPA;S:Haus\\;1;P:a\\"b\\\\c\\:d\\,e;;'); assert.equal(txt({ ssid: 'Café', open: true, hidden: true }), 'WIFI:T:nopass;S:Café;H:true;;');
assert.equal(txt({ use: 'web', web: ' skuvert.ch/x ' }), 'https://skuvert.ch/x'); assert.equal(txt({ use: 'fund', tel: '079 123 45 67' }), 'tel:+41791234567'); assert.equal(C.phone('+41 (0)79 123 45 67'), '+41791234567'); assert.equal(C.phone('0041 79 123 45 67'), '+41791234567');
assert.equal(txt({ use: 'kontakt', name: 'Anna Maria Muster', org: 'Muster, AG', mail: 'a@b.ch' }), 'BEGIN:VCARD\nVERSION:3.0\nN:Muster;Anna Maria\nFN:Anna Maria Muster\nORG:Muster\\, AG\nEMAIL:a@b.ch\nEND:VCARD');
assert.equal(need({}), 'ssid,pw'); assert.equal(need({ ssid: 'a', pw: '1234567' }), 'pwlen'); assert.equal(need({ use: 'web', web: 'skuvert' }), 'badurl'); assert.equal(need({ use: 'web', web: 'javascript:alert(1)' }), 'badurl'); assert.equal(need({ use: 'web', web: 'www.skuvert.ch' }), ''); assert.equal(need({ use: 'fund', tel: '12' }), 'badtel');
assert.equal(C.qr('x'.repeat(500)), null);
let seed = +(process.env.SEED || 1); const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const U = (a, b) => a + rnd() * (b - a), any = l => l[Math.floor(rnd() * l.length)], sans = [...C.SANS.keys()], word = (n, l = sans) => Array.from({ length: n }, () => any(l)).join('').trim() || 'x';
let n = 0;
// jedes Zeichen und jedes Symbol einmal
for (const [k, l] of [[0, sans], [1, [...C.MONO.keys()]]]) for (let i = 0; i < l.length; i += 9) { const S = { ...D, w: 120, ssid: k ? 'x' : l.slice(i, i + 9).join('').trim() || 'x', pw: k ? l.slice(i, i + 9).join('').trim() || 'x' : 'x', head: '' }; const B = C.build(S); check(B.parts[0].m[1].mesh, 'Zeichen ' + l.slice(i, i + 9).join('')); assert.equal(B.L.miss.length, 0); n++; }
for (const icon of Object.keys(C.ICONS)) { check(C.build({ ...D, ssid: 'a', icon }).parts[0].m[1].mesh, icon); n++; }
for (let i = 0; i < +(process.env.N || 80); i++) {
  const S = { ...D, use: any(['wlan', 'review', 'menu', 'web', 'kontakt', 'fund']), form: any(['steh', 'wand', 'tag']), frame: rnd() < .6, screws: rnd() < .5, show: rnd() < .7, ssid: word(U(1, 30)), pw: word(U(8, 40), [...C.MONO.keys()]), review: 'https://g.page/r/' + word(U(3, 40), [...'abcXYZ019']), menu: 'a.ch', web: 'www.b.ch/' + word(U(1, 200), [...'abc/-12']), name: word(9), tel: '0791234567', head: rnd() < .8 ? word(U(1, 14)) + ' ' + word(U(1, 9)) : '', sub: rnd() < .6 ? word(U(1, 20)) : '', icon: any(['', ...Object.keys(C.ICONS)]) };
  const Q = C.qr(C.content(S).text), min = C.least(S, Q); S.w = Math.max(min, U(40, 200)); const what = JSON.stringify(S), B = C.build(S), L = B.L, c = L.code, q = Q.n * c.mod;
  for (const p of B.parts) for (const m of p.m) { check(m.mesh, p.id + m.ext + ' ' + what); n++; }
  assert.ok(c.mod >= C.MOD - .001, 'Feld zu klein ' + what); const free = C.QUIET * c.mod - .01;
  assert.ok(c.x >= free && c.x + q <= L.W - free, 'Rand seitlich ' + what);
  for (const a of L.art) for (const r of a) { const frame = Math.min(...r.map(p => p[0])) < c.x && Math.max(...r.map(p => p[0])) > c.x + q; for (const [x, y] of r) { assert.ok(x > 1.9 && x < L.W - 1.9 && y > 1.9 && y < L.H - 1.9, 'über den Rand ' + what); if (!frame) assert.ok(y > c.y + free || y < c.y - q - free, 'Schrift im ruhigen Rand ' + what); if (S.form === 'steh') assert.ok(y > C.SLOT + 1.9, 'in der Nut'); for (const [hx, hy] of L.holes) assert.ok(Math.hypot(x - hx, y - hy) > 4.3, `Loch zu nah ${Math.hypot(x - hx, y - hy)} ` + what); } }
  for (const [hx, hy] of L.holes) assert.ok(hy + 4.4 < L.H && hy - 4.4 > 0 && (hy - 4.4 > c.y || hy + 4.4 < c.y - q), 'Loch ' + what);
  if (B.st) { const h = L.H / 2, a = Math.atan((B.st.rear - B.st.mass) / h) * 57.3, b = Math.atan((B.st.mass + B.st.front) / h) * 57.3; assert.ok(a > 9 && b > 9, `kippt ${a} ${b}`); }
}
// 3MF: jede Filamentliste hat genau einen Eintrag je Farbe, sonst lädt Bambu Studio nur die Form und das zweite Filament wiegt 0 g
const inside = (b, name) => { for (let o = 0; b.readUInt32LE(o) === 0x04034b50;) { const z = b.readUInt32LE(o + 18), n = b.readUInt16LE(o + 26), d = o + 30 + n + b.readUInt16LE(o + 28); if (b.toString('utf8', o + 30, o + 30 + n) === name) return inflateRawSync(b.subarray(d, d + z)).toString(); o = d + z; } };
const colours = async (S, B, plates) => {
  const b = Buffer.from(await (await C.to3mf(plates, S, k => 'x', 'x')).arrayBuffer()), p = JSON.parse(inside(b, 'Metadata/project_settings.config')), N = p.filament_colour.length, noz = p.nozzle_diameter.length, what = p.printer_model + ' ' + S.use;
  for (const k of Object.keys(p).filter(k => /^filament_/.test(k))) assert.equal(p[k].length, N, what + ': ' + k);
  assert.deepEqual(p.filament_self_index, Array.from({ length: N }, (_, i) => String(i + 1)), what); assert.ok(p.filament_density.every(x => +x > 1), what); assert.equal(p.different_settings_to_system.length, N + 2, what);
  assert.equal(p.flush_volumes_matrix.length, N * N * noz, what); assert.equal(p.flush_volumes_vector.length, 2 * N * noz, what);
  assert.equal(Math.max(...[...inside(b, 'Metadata/model_settings.config').matchAll(/key="extruder" value="(\d)"/g)].map(m => +m[1])), N, what + ': Farbe ohne Teil'); return N;
};
for (const printer of ['a1', 'mini', 'a2l', 'p1s', 'p2s', 'x1', 'x2d', 'h2s', 'h2d', 'h2c']) { const S = { ...D, ssid: 'a', printer }, B = C.build(S); await colours(S, B, C.plates(S, B)); }
if (process.argv[2]) { const S = { ...D, ssid: 'Gäste Muster', pw: 'willkommen24', head: 'Gäste-WLAN', icon: 'wifi', ...(JSON.parse(process.argv[3] || '{}')) }, B = C.build(S), b = Buffer.from(await (await C.to3mf(C.plates(S, B), S, k => k, 'QR-Schild')).arrayBuffer()); fs.writeFileSync(process.argv[2], b); console.log((b.length / 1024).toFixed(0) + ' KB', C.estimate(S, B), C.room(S, B), B.size, 'v' + B.Q.v + B.Q.l, B.L.code.mod.toFixed(2)); }
console.log(`ok: ${n} Netze dicht, ruhiger Rand frei, Felder ab ${C.MOD} mm, Fuss steht`);
