// Spielt ganze Partien nur mit Bots durch: `npm test`
import { Host } from '../src/host.js'; import { SIMS } from '../src/sim.js'; import { ITEMS } from '../src/data.js'; import { NODES, START, dist, STAR_SPOTS } from '../src/board.js';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FEHLER', m); } };
NODES.forEach((n) => { ok(n.next.length, 'Sackgasse ' + n.i); ok(dist(START, n.i) < 99, 'unerreichbar ' + n.i); ok(dist(n.i, START) < 99, 'kein Rückweg ' + n.i); });
console.log('Felder', NODES.length, 'Distanz Start→Sterne', STAR_SPOTS.map((s) => dist(START, s)).join(' '));
for (const id in SIMS) {
  const ds = [], wins = {}, sc = [];
  for (let k = 0; k < 40; k++) { const n = k % 4 === 3 ? 12 + (k % 2) * 4 : 2 + k % 7, ids = [...Array(n)].map((_, i) => 'p' + i), s = new SIMS[id](ids, Math.random, n > 8 ? ids.map((_, i) => i >> 2) : null); let g = 0; const inp = {}; while (!s.over && g++ < 60 * 200) { ids.forEach((i) => (inp[i] = s.botInput(i, 1 / 60))); s.step(1 / 60, inp); s.ev = []; const j = JSON.stringify(s.snap()); if (/null/.test(j)) { ok(0, id + ' NaN ' + j); break; } } ok(s.over, id + ' endet nicht'); ds.push(s.t); const r = s.ranking(); ok(r.flat().length === n, id + ' Rangliste'); sc.push(r[0].length); }
  console.log(id.padEnd(9), 'Dauer', Math.min(...ds).toFixed(0), '–', Math.max(...ds).toFixed(0), 's, Schnitt', (ds.reduce((a, b) => a + b) / ds.length).toFixed(0), '| Sieger geteilt', sc.filter((x) => x > 1).length);
}
const lv = { 1: 0, 0: 0, '-1': 0 }, sp = { up: 0, down: 0 }, used = {}, land = {}; const st = { stars: 0, deaths: 0, coins: 0, n: 0, ev: {} };
for (let g = 0; g < 60; g++) {
  let h, active = true; const io = { cast() {}, fast() {}, play: async (e) => { st.ev[e.t] = (st.ev[e.t] || 0) + 1; if (e.t === 'turn') lv[NODES[e.s.players.find((p) => p.id === e.p).pos].lv]++; if (e.t === 'die') sp[e.up ? 'up' : 'down']++; if (e.t === 'use') used[e.item] = (used[e.item] || 0) + 1; if (e.t === 'field') land[e.k] = (land[e.k] || 0) + 1; }, wait: (ms, ttl) => ttl ? new Promise(() => {}) : Promise.resolve() };
  h = new Host(io); const N = [2, 3, 4, 5, 6, 8, 9, 13, 16][g % 9]; for (let i = 0; i < N; i++) h.addBot(); if (g % 9 === 4) h.G.opts.teams = true;
  const loop = async () => { while (active) { if (h.sim) for (let i = 0; i < 2000 && h.sim; i++) h.tick(1 / 60); await new Promise((r) => setImmediate(r)); } }; loop();
  await h.start(); active = false;
  ok(h.G.phase === 'end', 'Spiel nicht beendet'); if (N > 8) ok(h.G.players.length === (N === 9 ? 3 : 4) && h.G.players.every((u) => u.members.length === 4 || N === 9), 'Teams ' + N + ' ' + h.G.players.map((u) => u.members.length)); h.G.players.forEach((p) => { ok(p.coins >= 0 && p.hp > 0 && p.items.length <= 5 && Math.abs(p.moral) <= 10, 'Zustand ' + JSON.stringify(p)); st.stars += p.stars; st.deaths += p.deaths; st.coins += p.coins; st.n++; });
}
console.log('pro Person: Sterne', (st.stars / st.n).toFixed(2), 'Tode', (st.deaths / st.n).toFixed(2), 'Münzen am Ende', (st.coins / st.n).toFixed(1)); console.log(JSON.stringify(st.ev)); console.log('Züge je Ebene', JSON.stringify(lv), 'Auferstehung', JSON.stringify(sp)); console.log('Items', Object.keys(used).length, JSON.stringify(used)); console.log('Felder', JSON.stringify(land)); ok(Object.keys(used).length === Object.keys(ITEMS).length, 'nicht jedes Item benutzt'); ok(sp.up && sp.down, 'Auferstehung nur auf einer Seite');
console.log(bad ? bad + ' Fehler' : 'Alles in Ordnung'); process.exit(bad ? 1 : 0);
