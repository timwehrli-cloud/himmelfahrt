// Ewige Rangliste: echte Partien durchspielen, eintragen und nachrechnen
import { Host } from '../src/host.js'; import { leer, mach, pruefe, REKORDE, SUMME } from '../server/src/buch.js';
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('FEHLER', t); } };
async function partie(namen, bots, o = {}) {
  let h, x = null, aktiv = true, w = 0; h = new Host({ cast() {}, fast() {}, play: async (e) => { if (e.t === 'miniEnd') w += e.wetten?.length || 0; }, wait: (ms, ttl) => (ttl ? new Promise(() => {}) : Promise.resolve()), ende: (q) => { x = q; return { ok: 1 }; } });
  Object.assign(h.G.opts, { rounds: 8, map: 'zufall' }, o); namen.forEach((n, i) => { h.join('m' + i, n); }); for (let i = 0; i < bots; i++) h.addBot(); h.G.people.forEach((p) => (p.bot = true));
  (async () => { while (aktiv) { if (h.sim) for (let i = 0; i < 2000 && h.sim; i++) h.tick(1 / 60); await new Promise((r) => setImmediate(r)); } })(); await h.start(); aktiv = false; return { h, x, w };
}
const b = leer('Test'), soll = { sp: 0, tode: {} }; let wetten = 0;
for (let k = 0; k < 8; k++) {
  const N = k === 5 ? ['Tim', 'Vivi', 'Jan', 'Maja', 'Beni'] : ['Tim', 'Vivi', 'tim'].slice(0, 2 + k % 2), { h, x, w } = await partie(N, k === 5 ? 5 : 2, k === 5 ? { teams: true } : k === 6 ? { rounds: 16 } : {}); wetten += w;
  ok(x && pruefe(x), 'Partie ' + k + ' wird nicht angenommen'); ok(x.p.length === N.length && new Set(x.p.map((p) => p.n.toLowerCase())).size === N.length, 'Namen ' + x.p.map((p) => p.n)); ok(x.team === (k === 5), 'Team'); ok(x.p.every((p) => p.pl >= 1 && p.pl <= x.n), 'Plätze');
  for (const p of x.p) { const u = h.unit(h.G.people.find((q) => q.name === p.n).id), a = Object.values(p.art).reduce((s, v) => s + v, 0); ok(a === p.s.tode && p.s.tode === u.deaths, `Todesursachen ${a} statt ${p.s.tode}`); ok(p.s.tief <= 10 && p.s.hoch <= 10 && p.s.reich === u.coins, 'Werte'); soll.tode[p.n] = (soll.tode[p.n] || 0) + p.s.tode; }
  ok(mach(b, { was: 'spiel', x }), 'nicht eingetragen'); soll.sp++; ok(mach(b, { was: 'spiel', x }).length === 0 && b.sp === soll.sp, 'doppelt gezählt');
}
for (const n in soll.tode) ok((b.p[n.toLowerCase()].s.tode || 0) === soll.tode[n], 'Tode von ' + n); ok(Object.values(b.p).every((p) => p.si + 0 <= p.sp && p.ab === 1 && Object.keys(p.s).every((k) => SUMME.includes(k))), 'Summen');
ok(Object.values(b.a).length === 1 && Object.values(b.a)[0].sp === soll.sp, 'Abend'); for (const R of REKORDE) if (b.r[R.k]) ok(b.r[R.k].w >= R.ab && b.p[b.r[R.k].n.toLowerCase()], 'Rekord ' + R.k); ok(JSON.stringify(b).length < 9000, 'Buch zu gross: ' + JSON.stringify(b).length);
{ const { x } = await partie(['Allein'], 3); ok(x === null, 'Allein darf nicht zählen'); }
{ const t = b.p.tim.s.tode + (b.p['tim 2']?.s.tode || 0), s = b.p.tim.sp + (b.p['tim 2']?.sp || 0); ok(mach(b, { was: 'zusammen', von: 'tim 2', nach: 'Tim' }) && b.p.tim.s.tode === t && b.p.tim.sp === s && !b.p['tim 2'], 'Zusammenlegen'); ok(mach(b, { was: 'weg', n: 'Vivi' }) && !b.p.vivi && !Object.values(b.r).some((r) => r.n === 'Vivi'), 'Löschen'); }
for (const m of [null, {}, { was: 'spiel' }, { was: 'spiel', x: { id: 'kurz' } }, { was: 'weg', n: 'Niemand' }, { was: 'zusammen', von: 'Tim', nach: 'Tim' }]) ok(mach(leer(), m) === null, 'Unsinn angenommen: ' + JSON.stringify(m));
console.log('Partien', b.sp, 'Rekorde', Object.keys(b.r).length, 'Wetten', wetten); console.log(bad ? bad + ' Fehler' : 'Alles in Ordnung'); process.exit(bad ? 1 : 0);
