// Spielleitung: läuft nur auf dem Gerät, das den Raum eröffnet hat, und entscheidet alles.
import { schuld, mordlast, stufe } from './moral.js';
import { todesart } from './tode.js'; import { RULES as Q, ITEMS, ITEM_POOL, SHOPS, RAD, WONDERS, FATES, MINIS, line, ORDEN, obituary, WAFFEN, BOTNAMES, PCOL, TEAMS, WURF, wurfPause, REZENSION } from './data.js';
import { cleanLook, randomLook } from './look.js';
import { ALL } from './emotes.js'; import { cleanPose, RING } from './posen.js'; import { cleanChat } from './data.js';
import { NODES, ISLES, BRIDGES, START, HEAVEN, HELL, LANDING, STAR_SPOTS, CANNONS, PREV, dist, isleOf, trapKind, lade, grund, wandeln, setzeWelt } from './board.js'; import { KARTEN, KARTEN_IDS } from './maps.js';
import { SIMS, choices, lots } from './sims.js';

const rnd = Math.random, pick = (a) => a[Math.floor(rnd() * a.length)];
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const STOP = Symbol('stop');

const REAK_IDS = new Set(['tomate', 'ei', 'torte', 'klo', 'lach', 'herz', 'feuer', 'kotz', 'heul', 'applaus', 'kack', 'tod', 'buh', 'knapp', 'schieb', 'glueck', 'zugabe', 'mama', 'wart', 'rache']);
export class Host {
  /** io: {cast(msg), fast(msg), play(ev):Promise, wait(ms):Promise} */
  constructor(io) {
    this.io = io; this.asks = new Map(); this.askN = 0; this.inputs = {}; this.sim = null; this.run = 0; this.last = []; this.lastMode = null; this.bossN = {}; this.ps = {}; this.ex = {};
    // people = echte Personen und Bots, players = Einheiten auf dem Spielfeld (eine Person oder ein Team)
    this.G = { phase: 'lobby', mode: 'online', opts: { rounds: 32, blood: 2, bonus: true, teams: false, map: 'treppe', tempo: 'normal', spiel: 'brett', anzahl: 10, wahl: 'leitung' }, people: [], players: [], round: 0, order: [], turn: null, actor: null, star: -1, traps: [], loot: [], drops: [], graves: [], own: {}, final: false };
  }
  // ---------- Lobby ----------
  P(id) { return this.G.players.find((p) => p.id === id); }
  H(id) { return this.G.people.find((p) => p.id === id); }
  get teamMode() { return this.G.opts.teams || this.G.people.length > Q.soloMax; }
  balance() {
    const L = this.G.people, on = (this.G.teamsOn = this.teamMode), nT = (this.G.nT = Math.min(4, Math.max(2, Math.ceil(L.length / 4))));
    const size = (t) => L.filter((p) => p.team === t).length;
    if (on) { L.forEach((p) => { if (!(p.team < nT)) p.team = -1; }); for (let t = 0; t < nT; t++) while (size(t) > 4) L.filter((p) => p.team === t).pop().team = -1; L.filter((p) => p.team < 0).forEach((p) => { p.team = [...Array(nT).keys()].sort((x, y) => size(x) - size(y))[0]; }); }
    L.forEach((p) => { p.col = on ? TEAMS[p.team].col : PCOL[p.slot % 8]; });
  }
  /** Im Fernsehmodus hat eine Person am Handy die Leitung: die erste, die beitritt. Geht sie, rückt die nächste nach */
  leitung() { const G = this.G, kann = (p) => p && !p.npc && p.on && p.id !== 'host'; if (G.mode !== 'stage') G.chef = ''; else if (!kann(this.H(G.chef))) G.chef = G.people.find(kann)?.id || ''; }
  /** Wer noch nicht geantwortet hat, wird übergangen. Das Schicksal entscheidet wie nach abgelaufener Zeit */
  weiter() { const a = this.cur && this.asks.get(this.cur.id); if (!a) return; a.who.forEach((id, i) => { if (!(id in a.got)) this.answer(id, a.id, this.botAnswer(a.ps[i], a, true)); }); }
  sync() { this.leitung(); if (this.G.phase === 'lobby') this.balance(); this.io.cast({ t: 'state', s: this.G }); }
  /** Gleiche Namen bekommen eine Nummer, sonst wirft die ewige Rangliste zwei Leute in einen Topf */
  einzig(name, id) { const n = (String(name || '').trim() || 'Namenlos').slice(0, 12), S = (x) => x.toLowerCase().replace(/\s+/g, ' '), da = this.G.people.filter((p) => p.id !== id).map((p) => S(p.name)); let k = 2, m = n; while (da.includes(S(m))) m = `${n.slice(0, 10)} ${k++}`; return m; }
  join(id, name, bot = false, look = null) {
    const G = this.G, old = this.H(id);
    if (old) { delete this.inputs[id]; old.on = true; old.bot = false; if (name) old.name = this.einzig(name, id); this.mark(old); this.sync(); return old; }
    if (G.phase !== 'lobby' || G.people.length >= Q.maxPlayers) return null;
    const slot = [...Array(Q.maxPlayers).keys()].find((i) => !G.people.some((p) => p.slot === i));
    const p = { id, name: this.einzig(name, id), look: look ? cleanLook(look) : randomLook(), slot, team: -1, col: '#fff', bot, npc: bot, on: true, pose: bot ? pick(['normal', 'normal', 'eigen', 'eigen', 'eigen', ...RING]) : 'normal' };
    G.people.push(p); this.sync(); return p;
  }
  addBot() { const used = this.G.people.map((p) => p.name); return this.join('bot' + ++this.askN + Date.now() % 1000, pick(BOTNAMES.filter((n) => !used.includes(n))), true); }
  mark(h) { const u = this.G.players.find((q) => q.members.includes(h.id)); if (u) u.on = u.members.some((m) => this.H(m)?.on); }
  leave(id) {
    const p = this.H(id); if (!p) return;
    if (this.G.phase === 'lobby') this.G.people = this.G.people.filter((q) => q.id !== id);
    else { p.on = false; p.bot = true; this.mark(p); for (const a of this.asks.values()) if (a.who.includes(id)) this.answer(id, a.id, this.botAnswer(this.unit(id), a)); }
    this.sync();
  }
  unit(pid) { return this.G.players.find((u) => u.members.includes(pid)); }
  setLook(id, l) { const p = this.H(id); if (p && this.G.phase === 'lobby') { p.look = cleanLook(l); this.sync(); } }
  /** Pose im Stehen. Sie gilt sofort, in jeder Phase, und bleibt bis zur nächsten */
  setPose(id, v) { const p = this.H(id); v = cleanPose(v); if (!p || p.pose === v) return; p.pose = v; const m = { t: 'pose', p: id, v }; this.io.cast(m); this.io.pose?.(m); }
  /** Emotes gehen in der Lobby, auf dem Brett und am Schluss, aber nicht im Minispiel */
  /** Reaktion vom Handy für den grossen Bildschirm, höchstens 14 in fünf Sekunden */
  reak(id, r) { const p = this.H(id), n = Date.now(); if (!p || p.npc || !REAK_IDS.has(r) || this.G.phase === 'lobby') return; const L = ((this.rT ||= {})[id] ||= []); while (L.length && L[0] < n - 5000) L.shift(); if (L.length >= 14 || n - (L.at(-1) || 0) < 250) return; if (WURF.has(r)) { const w = (this.rW ||= {}); if (n - (w[id] || 0) < wurfPause(this.G.people) - 400) return; w[id] = n; } L.push(n); this.io.reak?.(p, r); }
  emote(id, e) { const p = this.H(id), n = Date.now(); if (!p || !ALL.includes(e) || this.G.phase === 'mini' || n - ((this.eT ||= {})[id] || 0) < 900) return; this.eT[id] = n; if (!p.npc) this.z(this.unit(id), 'emotes'); const m = { t: 'emo', p: id, e }; this.io.cast(m); this.io.emo?.(m); }
  /** Chat geht immer. Nachrichten ans Team erhalten nur dessen Mitglieder. Ohne Figur schreibt nur der Host, als Bühne */
  chat(id, x, team) {
    const p = this.H(id), n = Date.now(); x = cleanChat(x); if (!x || (!p && id !== 'host') || n - ((this.cT ||= {})[id] || 0) < 600) return; this.cT[id] = n; if (p) this.z(this.unit(id), 'worte');
    const m = { t: 'chat', p: id, n: p ? p.name : 'Bühne', c: p ? p.col : '#e9b949', x }; if (team === true && p && this.G.teamsOn) m.tm = p.team; (this.log ||= []).push(m); if (this.log.length > 60) this.log.shift();
    if (m.tm === undefined) this.io.cast(m); else this.G.people.forEach((q) => { if (q.id !== 'host' && !q.npc && q.team === m.tm) this.io.to?.(q.id, m); }); if (this.sees('host', m)) this.io.chat?.(m);
  }
  sees(id, m) { return m.tm === undefined || this.H(id)?.team === m.tm; }
  /** Bots kommentieren das Geschehen */
  react(list, skip, chance = 0.7) { if (!this.io.emo || Math.random() > chance) return; const b = this.G.people.filter((p) => p.npc && !skip.includes(p.id)); if (b.length) setTimeout(() => this.emote(pick(b).id, pick(list)), 500 + Math.random() * 900); }
  setTeam(id, t) { const p = this.H(id), G = this.G; if (p && G.phase === 'lobby' && t >= 0 && t < G.nT && G.people.filter((q) => q.team === t).length < 4) { p.team = t; this.sync(); } }
  setName(id, n) { const p = this.H(id); if (p) { p.name = this.einzig(n, id); this.sync(); } }
  /** Wer im Team gerade entscheidet: jede Runde jemand anderes, Menschen vor Bots */
  who(u) { const m = u.members.map((id) => this.H(id)), h = m.filter((p) => !p.bot), l = h.length ? h : m; return l[(Math.max(1, this.G.round) - 1) % l.length]; }
  units() {
    const G = this.G, base = { hp: Q.maxHp, coins: Q.startCoins, stars: 0, items: [], pos: START, armor: false, engel: false, slow: false, skip: false, otto: false, wuerze: false, tarn: false, erbe: false, gift: 0, giftBy: null, voodoo: null, moral: 0, evil: false, deaths: 0, kills: 0, wins: 0, st: {}, on: true };
    if (!this.teamMode) { G.teamsOn = false; G.players = G.people.map((p) => ({ ...structuredClone(base), id: p.id, name: p.name, col: p.col, members: [p.id] })); return; }
    this.balance(); let size = Math.max(...[...Array(G.nT).keys()].map((t) => G.people.filter((p) => p.team === t).length));
    for (let t = 0; t < G.nT; t++) while (G.people.filter((p) => p.team === t).length < size) { const b = this.addBot(); if (!b) break; b.team = t; b.col = TEAMS[t].col; }
    G.players = [...Array(G.nT).keys()].map((t) => ({ ...structuredClone(base), id: 'team' + t, name: TEAMS[t].name, col: TEAMS[t].col, team: true, members: G.people.filter((p) => p.team === t).map((p) => p.id) }));
  }
  // ---------- Ablauf ----------
  async emit(ev) { const r = this.run; this.em = (this.em || 0) + 1; ev.s = JSON.parse(JSON.stringify(this.G)); this.io.cast(ev); await this.io.play(ev); if (r !== this.run) throw STOP; }
  /** Der Tod gibt seinen Senf dazu, aber nicht zu oft hintereinander */
  komm(key, n, m = '', chance = 0.4, gap = 5) { if (rnd() > chance || (this.em || 0) - (this.kAt || -9) < gap) return; this.kAt = this.em; const x = { t: 'komm', text: line(key, n, m) }; this.io.cast(x); this.io.komm?.(x); }
  /** Zählt für die Bonussterne am Schluss mit */
  z(p, k, d = 1) { if (p?.st && d) p.st[k] = Math.round(((p.st[k] || 0) + d) * 10) / 10; }
  /** Nur für Tests: Karte ohne Partie laden */
  karte(id) { const G = this.G; G.map = id; G.welt = grund(id); lade(id, G.welt); }
  async start() {
    const G = this.G; const r = ++this.run; this.ps = {}; this.ex = {}; this.wetten = null; this.beginn = Date.now();
    this.units();
    G.map = KARTEN[G.opts.map] ? G.opts.map : pick(KARTEN_IDS); G.welt = grund(G.map); lade(G.map, G.welt);
    Object.assign(G, { phase: 'board', round: 0, bettler: null, traps: [], loot: [], drops: [], graves: [], own: {}, final: false, turn: null, star: pick(STAR_SPOTS.slice(1)), nur: G.opts.spiel === 'mini', geheim: false, vor: null });
    try { await (G.nur ? this.miniPartie() : this.game()); } catch (e) { if (e !== STOP) throw e; } finally { if (r === this.run) this.sim = null; }
  }
  toLobby() {
    this.run++; this.sim = null; this.asks.clear();
    const G = this.G; G.phase = 'lobby'; G.people = G.people.filter((p) => p.on || p.npc); G.people.forEach((p) => { if (!p.npc) p.bot = false; }); G.players = []; G.turn = G.actor = null; G.final = G.nur = G.geheim = false; this.sync();
  }
  async game() {
    const G = this.G, vals = shuffle([...Array(Q.die)].map((_, i) => i + 1)).slice(0, G.players.length);
    const rolls = G.players.map((p, i) => ({ id: p.id, v: vals[i] })).sort((a, b) => b.v - a.v);
    G.order = rolls.map((r) => r.id);
    await this.emit({ t: 'intro', text: line('welcome', '') });
    await this.emit({ t: 'order', rolls });
    for (G.round = 1; G.round <= G.opts.rounds; G.round++) {
      G.final = G.opts.rounds > 3 && G.round > G.opts.rounds - 2;
      G.phase = 'board'; this.refill(); this.wandern(); G.players.forEach((p) => (p.evil = false));
      await this.emit({ t: 'round', final: G.final && G.round === G.opts.rounds - 1, text: line('final', '') }); if (!(G.final && G.round === G.opts.rounds - 1) && G.round > 1) this.komm('round', '', '', 0.8, 0);
      if (G.welt && G.round > 1 && (G.round - 1) % (G.opts.rounds < 12 ? 2 : 3) === 0) await this.wandel();
      for (const id of [...G.order]) await this.turn(this.P(id));
      G.turn = G.actor = null; const fair = G.players.filter((p) => !p.evil && p.moral < 3); if (fair.length) { fair.forEach((p) => p.moral++); await this.emit({ t: 'fair', ids: fair.map((p) => p.id) }); }
      await this.mini();
    }
    await this.finish();
  }
  /** Partie ohne Brett: ein Minispiel nach dem anderen. Das letzte zählt doppelt, am Schluss gewinnen die meisten Münzen */
  async miniPartie() {
    const G = this.G, N = G.opts.anzahl; this.gz = {}; G.order = shuffle(G.players.map((p) => p.id)); let alt = null; await this.emit({ t: 'intro', text: line('nur') });
    for (G.round = 1; G.round <= N; G.round++) {
      G.final = N > 2 && G.round === N; G.phase = 'board'; const R = this.rank(), pl = Object.fromEntries(R.map((p) => [p.id, 1 + R.filter((q) => q.coins > p.coins).length])); if (G.final) G.vor = Object.fromEntries(R.map((p) => [p.id, p.coins]));
      await this.emit({ t: 'round', final: G.final, text: line('letztes'), stand: G.round > 1 ? R.map((p) => ({ id: p.id, pl: pl[p.id], auf: alt ? alt[p.id] - pl[p.id] : 0 })) : null }); alt = G.round > 1 ? pl : null;
      await this.mini(...(await this.auswahl()));
    }
    await this.finish();
  }
  /** Wer das nächste Spiel aussucht. Bots nur, wenn sonst niemand da ist */
  waehler() {
    const G = this.G, w = G.opts.wahl, da = (p) => p && !p.bot && p.on, L = G.people.filter(da); if (w === 'reihe' && L.length) return L[(G.round - 1) % L.length];
    if (w === 'letzte' && G.round > 1) for (const u of [...this.rank()].reverse()) { const p = this.who(u); if (da(p)) return p; } return [this.H(G.chef), this.H('host')].find(da) || L[0] || G.people[0];
  }
  /** Aus der Übersicht aller Spiele wählen: Antwort ist «spiel:modus» */
  async auswahl() { const a = await this.ask([this.waehler()], 'spiel', 'Was spielen wir?', this.topf().map(([id, m]) => ({ id: `${id}:${m}`, label: MINIS[id].name, n: this.gz[id] || 0 })), 180), [id, m] = a.split(':'); this.gz[id] = (this.gz[id] || 0) + 1; return [id, m]; }
  /** Was sich jemand gerade anschaut, zeigen auch die anderen Bildschirme */
  zeig(id, v) { const a = this.cur; if (a?.kind !== 'spiel' || !a.who.includes(id) || typeof v !== 'string' || !/^[ag]:[a-z]{2,12}$/.test(v)) return; const m = { t: 'zeig', v }; this.io.cast(m); this.io.zeig?.(v); }
  /** Alle Paare aus Spiel und Modus, die für diese Gruppe Sinn ergeben */
  topf() { const G = this.G; return choices(G.players.reduce((n, u) => n + u.members.length, 0), G.teamsOn ? G.players.length : 0); }
  /** Items, die offen auf dem Brett liegen */
  refill() { const G = this.G; for (let t = 0; G.drops.length < Q.drops && t < 60; t++) { const lv = G.drops.filter((d) => NODES[d.n].lv === 0).length < 3 ? 0 : pick([1, -1]), n = pick(NODES.filter((x) => x.lv === lv && ['coin', 'loss', 'gold', 'schatz', 'lava', 'riss', 'loch', 'trap', 'event', 'heart', 'spende', 'steuer'].includes(x.type))).i; if (n !== G.star && dist(START, n) < 99 && ![...G.drops, ...G.traps, ...G.loot].some((d) => d.n === n)) G.drops.push({ n, it: pick(ITEM_POOL) }); } }
  async turn(p) {
    const G = this.G; G.turn = p.id; G.actor = this.who(p).id; p.dead = false; p.tarn = false; if (p.alu) p.alu--; if (p.kopf) p.kopf--; this.z(p, NODES[p.pos].lv < 0 ? 'hoelle' : NODES[p.pos].lv > 0 ? 'himmel' : 'erde');
    await this.emit({ t: 'turn', p: p.id, text: line('turn', p.team ? this.who(p).name : p.name) }); if (p.coins < 3) this.komm('arm', p.name, '', 0.35, 2); else if (p.coins > 38) this.komm('reich', p.name, '', 0.35, 2);
    if (p.gift > 0) { p.gift--; const by = this.P(p.giftBy); await this.emit({ t: 'gift', p: p.id }); await this.hurt(p, 2, 'gift', by); if (p.dead) return; }
    if (p.gans) { const g = p.gans, c = Math.min(2, p.coins); g.n--; p.coins -= c; this.z(p, 'verlust', c); await this.emit({ t: 'gans', how: 'biss', p: p.id, c, n: g.n }); await this.hurt(p, 1, 'gans', this.P(g.by)); if (p.dead) return; if (g.n < 1) { p.gans = null; await this.emit({ t: 'gans', how: 'satt', p: p.id }); } }
    if (p.skip) { p.skip = false; this.z(p, 'amt'); return this.emit({ t: 'skip', p: p.id }); }
    const mod = { dice: 0, fix: 0, saw: false };
    for (let used = 0; ;) {
      const opts = [{ id: 'roll', label: 'Würfeln', icon: 'dice' }];
      if (used < Q.itemsPerTurn) p.items.forEach((it, i) => opts.push({ id: 'i' + i, item: it, label: ITEMS[it].name, sub: ITEMS[it].txt, icon: it, dis: !this.usable(p, it) }));
      const W = this.kanone(p); if (W) opts.push({ id: 'waffe', label: W.name, sub: W.txt, icon: W.id, cost: Q.waffe, dis: p.coins < Q.waffe || (W.target && !G.players.some((q) => q !== p && !q.tarn)) });
      const a = await this.ask([p], 'main', 'Du bist dran', opts, 60);
      if (a === 'roll') break; if (a === 'waffe') { if (await this.feuer(p, W)) return; continue; }
      const it = p.items[+a.slice(1)];
      if (it && await this.useItem(p, it, mod)) used++;
      if (p.dead) return;
      if (mod.dice || mod.fix) break; // Würfel-Items rollen sofort
    }
    const vals = mod.fix ? [mod.fix] : [...Array(mod.dice || 1)].map(() => 1 + Math.floor(rnd() * Q.die));
    let total = vals.reduce((x, y) => x + y, 0); const slow = p.slow; if (slow) { total = Math.min(3, total); p.slow = false; } if (p.otto) { p.otto = false; mod.otto = 10; if (!slow) total += 3; } if (p.rueck) mod.rueck = 1;
    if (!mod.fix) for (const v of vals) { if (v === 1) this.z(p, 'pech'); if (v === Q.die) this.z(p, 'dusel'); } await this.emit({ t: 'roll', p: p.id, vals, total, slow, otto: mod.otto ? 1 : 0, voll: mod.voll ? 1 : 0, rueck: mod.rueck || 0 });
    await this.move(p, total, mod); if (mod.rueck) p.rueck = false;
  }
  /** Lohnt sich ein Item gerade überhaupt? */
  usable(p, it) { const O = this.G.players.filter((q) => q !== p && !q.alu); if (it === 'aluhut') return !p.alu; if (it === 'blitz') return !p.alu || O.some((q) => !q.tarn); if (ITEMS[it].target) return O.some((q) => this.ziel(q, it)); if (it === 'fluegel') return NODES[p.pos].lv < 1; if (it === 'ruestung') return !p.armor; if (it === 'engel') return !p.engel; if (it === 'koffer') return p.hp < Q.maxHp; if (it === 'gebiss') return !!this.vorn(p); if (it === 'schnauz') return !p.tarn; if (it === 'testament') return !p.erbe; if (it === 'fondue') return O.some((q) => NODES[q.pos].lv === NODES[p.pos].lv); if (it === 'klavier' || it === 'bankraub') return O.some((q) => !q.tarn); if (it === 'dynamit' || it === 'stink') return O.some((q) => this.near(p, q)); if (it === 'dreizack' || it === 'magnet' || it === 'chemtrails') return O.some((q) => NODES[q.pos].lv === NODES[p.pos].lv); return true; }
  /** Kommt eine Person als Ziel in Frage? Wer getarnt ist oder einen Aluhut trägt, nie */
  ziel(q, it) { return !q.tarn && !q.alu && ({ gans: !q.gans, bewertung: !q.teuer, dieb: q.stars > 0, falltuer: NODES[q.pos].lv >= 0, finger: q.items.length > 0, formular: !q.skip, abfuehr: !q.otto, wuerze: !q.wuerze }[it] ?? true); }
  /** Die nächste Person in Laufrichtung */
  vorn(p) { return this.G.players.filter((q) => q !== p && !q.tarn && !q.alu && q.pos !== p.pos && dist(p.pos, q.pos) < 99).sort((a, b) => dist(p.pos, a.pos) - dist(p.pos, b.pos))[0]; }
  near(p, q) { return NODES[q.pos].type !== 'start' && Math.min(dist(p.pos, q.pos), dist(q.pos, p.pos)) <= 3; }
  async move(p, steps, mod) {
    const G = this.G;
    while (steps > 0) {
      const n = NODES[p.pos], W = (mod.rueck && this.zurueck(p.pos)) || n.next; let to = W[0];
      if (W.length > 1 && mod.voll) to = pick(W); else if (W.length > 1) {
        const opts = W.map((m) => ({ id: 'n' + m, node: m, label: this.where(m), lv: isleOf(m).lv - isleOf(p.pos).lv, sub: `${dist(m, G.star) + 1} Felder bis zum Stern`, icon: 'arrow', dir: Math.atan2(NODES[m].x - n.x, -(NODES[m].z - n.z)) }));
        to = +(await this.ask([p], 'branch', `Wohin? Noch ${steps}`, opts)).slice(1);
      }
      // Abführmittel: Beim Weiterrennen bleibt auf dem alten Feld etwas liegen
      let otto = 0; if (mod.otto > 0 && p.coins > 0 && p.pos !== G.star) { mod.otto--; p.coins--; otto = 1; this.z(p, 'verlust'); const h = G.loot.find((l) => l.n === p.pos && l.kot); if (h) h.c++; else G.loot.push({ n: p.pos, c: 1, kot: 1 }); }
      p.pos = to; steps--; this.z(p, 'schritte');
      await this.emit({ t: 'step', p: p.id, to, left: steps, saw: mod.saw, otto, voll: mod.voll ? 1 : 0, rueck: mod.rueck || 0 });
      const lo = G.loot.filter((l) => l.n === to);
      if (lo.length) { G.loot = G.loot.filter((l) => l.n !== to); const c = lo.reduce((a, l) => a + l.c, 0); await this.coins(p, c, lo.every((l) => l.kot) ? 'Geld stinkt nicht' : 'Leichenfledderei'); }
      const dr = G.drops.find((d) => d.n === to);
      if (dr && p.items.length < Q.maxItems) { G.drops = G.drops.filter((d) => d !== dr); p.items.push(dr.it); await this.emit({ t: 'pick', p: p.id, item: dr.it, n: to }); }
      if (mod.saw) for (const q of G.players) if (q !== p && q.pos === to) { if (q.alu) { await this.emit({ t: 'alu', p: q.id }); continue; } await this.emit({ t: 'sawhit', p: p.id, q: q.id }); await this.hurt(q, 5, 'saege', p); }
      await this.schnattern(p); const tr = G.traps.find((x) => x.n === to && x.by !== p.id);
      if (tr && p.alu) await this.emit({ t: 'alu', p: p.id }); else if (tr) { G.traps = G.traps.filter((x) => x !== tr); this.z(p, 'fallen'); await this.emit({ t: 'snap!', p: p.id }); await this.hurt(p, 5, 'falle', this.P(tr.by)); return; }
      if (to === G.bettler) { await this.betteln(p); if (p.dead) return; }
      if (to === G.star) await this.starOffer(p);
      if (NODES[to].type === 'start') { await this.coins(p, 5, 'Grundeinkommen'); await this.heal(p, 3); }
      if (NODES[to].type === 'shop') await this.shop(p);
    }
    await this.land(p);
  }
  /** Die Felder dahinter. In eine gesperrte Brücke läuft auch rückwärts niemand */
  zurueck(i) { const L = PREV[i].filter((m) => !(NODES[m].bridge && BRIDGES.some((b) => b.zu && b.n.slice(1, -1).includes(m)))); return L.length ? L : null; }
  /** Kommen sich zwei nahe, sucht sich die Kampfgans die andere Person aus. Am Start und in den Ruhezonen nicht */
  async schnattern(p) {
    if ([START, HEAVEN, HELL].includes(p.pos)) return; const L = this.G.players.filter((q) => q !== p && q.pos === p.pos), frei = (q) => !q.gans && !q.alu && !q.tarn, von = p.gans ? p : frei(p) && L.find((q) => q.gans), zu = p.gans ? L.find(frei) : p; if (!von || !zu) return;
    zu.gans = von.gans; von.gans = null; await this.emit({ t: 'gans', how: 'hopp', p: von.id, q: zu.id });
  }
  where(n) { const a = NODES[n], I = isleOf(n); return a.bridge && I.lv > a.lv ? `Hinauf: ${I.name}` : a.bridge && I.lv < a.lv ? `Hinab: ${I.name}` : I.name; }
  async land(p) {
    const G = this.G, type = NODES[p.pos].type, k = G.final ? 2 : 1, F = (x = {}) => this.emit({ t: 'field', k: type, p: p.id, ...x });
    const here = G.players.filter((q) => q !== p && q.pos === p.pos && ![START, HEAVEN, HELL].includes(p.pos));
    if (here.length) {
      const a = await this.ask([p], 'bump', here.length > 1 ? 'Hier stehen schon welche' : `Hier steht schon ${here[0].name}`, [{ id: 'n', label: 'Höflich grüssen', sub: 'Du bekommst 1 Moral.', icon: 'halo' }, { id: 'y', label: 'Schubsen', sub: `${Q.bump} Schaden, kostet ${schuld(Q.bump)} Moral.`, icon: 'horn' }], 15);
      if (a === 'y') for (const q of here) { this.z(p, 'schubs'); await this.emit({ t: 'bump', p: p.id, q: q.id }); this.komm('schubs', p.name, q.name, 0.5); await this.hurt(q, Q.bump, 'bump', p); if (p.dead) return; }
      else { this.z(p, 'nett'); await this.emit({ t: 'greet', p: p.id, q: here[0].id }); this.komm('nett', p.name, here[0].name, 0.4); await this.moral(p, 1); }
    }
    if (type === 'coin') { await F(); await this.coins(p, Q.coin * k); }
    else if (type === 'loss') { await F(); await this.coins(p, -Q.loss * k); }
    else if (type === 'heart') { await F(); await this.heal(p, Q.heart); }
    else if (type === 'besitz') await this.plot(p);
    else if (type === 'trap') { const w = trapKind(p.pos); this.z(p, 'fallen'); await F({ trap: w }); await this.hurt(p, Q.trap, w === 'stacheln' ? 'trap' : w); }
    else if (type === 'item') { await F(); await this.gain(p, pick(ITEM_POOL)); }
    else if (type === 'event') await this.fate(p);
    else if (type === 'cannon') { this.z(p, 'flug'); const to = pick(CANNONS.filter((c) => c !== p.pos)); p.pos = to; await this.emit({ t: 'cannon', p: p.id, to }); await this.hurt(p, 1, 'cannon'); }
    else if (type === 'lift') await this.travel(p, NODES[p.pos].lv < 0 ? START : HEAVEN, 'lift');
    else if (type === 'loch') { await this.travel(p, HELL, 'loch'); await this.hurt(p, 2, 'loch'); }
    else if (type === 'riss') { await this.travel(p, pick(LANDING), 'riss'); await this.hurt(p, 2, 'riss'); }
    else if (type === 'gold') { await F(); await this.coins(p, 6 * k); }
    else if (type === 'segen') { await F(); await this.heal(p, Q.maxHp); await this.moral(p, 1); }
    else if (type === 'wunder') { await F(); await this.fate(p, WONDERS); }
    else if (type === 'spende') await this.donate(p);
    else if (type === 'lava') { await F(); await this.hurt(p, 5, 'lava'); }
    else if (type === 'schatz') { await F(); await this.coins(p, 10 * k, 'Heisses Geld'); await this.hurt(p, 3, 'schatz'); }
    else if (type === 'steuer') { const c = Math.max(2, Math.ceil(p.coins * 0.3)); await F(); await this.coins(p, -c, 'Seelensteuer'); }
    else if (type === 'beil') { const hit = rnd() < 0.5; await F({ hit }); if (hit) await this.hurt(p, 7, 'beil'); else await this.coins(p, 8, 'Nerven aus Stahl'); }
    else if (type === 'rad') await this.wheel(p);
    else if (type === 'pakt') await this.pact(p);
    else if (type === 'hebel') { await F(); await this.wandel(p); }
    else if (type === 'waffe') { await F(); await this.coins(p, 5, 'Alte Patronenhülsen'); }
    else if (type === 'wette') await this.bet(p);
  }
  /** Die Superwaffe, neben der jemand gerade steht */
  kanone(p) { const W = WAFFEN[this.G.map]?.[NODES[p.pos].lv]; return W && !NODES[p.pos].bridge && NODES.some((n) => n.type === 'waffe' && n.isle === NODES[p.pos].isle) ? W : null; }
  async feuer(p, W) {
    const G = this.G; let q = null; if (W.target) { const L = G.players.filter((o) => o !== p && !o.tarn), a = await this.ask([p], 'target', `${W.name}: Wen trifft es?`, [...L.map((o) => ({ id: o.id, who: o.id, label: o.name, sub: `${o.hp} Leben, ${o.coins} Münzen, ${o.stars} ${o.stars === 1 ? 'Stern' : 'Sterne'}`, icon: W.id })), { id: 'no', label: 'Zurück', icon: 'arrow' }]); q = this.P(a); if (!q || q === p) return false; }
    p.coins -= Q.waffe; this.z(p, 'waffen'); this.z(p, 'verlust', Q.waffe); const A = G.players.filter((o) => o !== p), ids = (l) => l.map((o) => o.id), show = (x = {}) => this.emit({ t: 'waffe', w: W.id, p: p.id, q: q?.id, ...x });
    if (W.id === 'disko') { let c = 0; const it = {}; for (const o of A) { const x = Math.min(8, o.coins); o.coins -= x; c += x; this.z(o, 'verlust', x); o.skip = true; if (o.items.length && p.items.length < Q.maxItems) { const k = pick(o.items); o.items.splice(o.items.indexOf(k), 1); p.items.push(k); it[o.id] = k; } } p.coins += c; this.z(p, 'gewinn', c); await show({ hits: ids(A), c, it }); }
    if (W.id === 'lukas') { const st = q.stars > 0; if (st) { q.stars--; p.stars++; } q.armor = false; q.voodoo = null; q.engel = false; await show({ st }); await this.hurt(q, 99, 'lukas', p); }
    if (W.id === 'achterbahn') { const P0 = A.map((o) => o.pos), v = A.length > 1 ? P0.map((_, i) => P0[(i + 1) % P0.length]) : [pick(NODES.filter((n) => !n.bridge && dist(START, n.i) < 99 && n.i !== G.star)).i]; A.forEach((o, i) => (o.pos = v[i])); await show({ hits: ids(A), von: P0 }); for (const o of A) await this.hurt(o, 5, 'achterbahn', p); }
    if (W.id === 'kuhkatapult') { A.forEach((o) => (o.armor = false)); await show({ hits: ids(A) }); for (const o of A) await this.hurt(o, 6, 'kuh', p); }
    if (W.id === 'lawine') { const L = A.filter((o) => NODES[o.pos].lv === 0); let c = 0; for (const o of L) { const x = Math.min(10, o.coins); o.coins -= x; c += x; o.skip = true; this.z(o, 'verlust', x); } p.coins += c; this.z(p, 'gewinn', c); await show({ hits: ids(L), c }); for (const o of L) await this.hurt(o, 4, 'lawine', p); }
    if (W.id === 'zins') { let c = 0; const arm = []; for (const o of A) { const x = Math.ceil(o.coins / 2); if (x < 2) arm.push(o); o.coins -= x; c += x; this.z(o, 'verlust', x); } p.coins += c; this.z(p, 'gewinn', c); await show({ hits: ids(A), c }); for (const o of arm) await this.hurt(o, 4, 'zins', p); }
    return true;
  }
  /** Die Karte verändert sich: nach einigen Runden von selbst oder weil jemand am Hebel gezogen hat */
  async wandel(by = null) {
    const G = this.G, K = KARTEN[G.map]; if (!K?.ringe) return; const lv = by ? NODES[by.pos].lv : 0, ring = by ? { 1: 'h', 0: 'e', '-1': 'd' }[lv] : pick(['e', 'e', 'e', 'h', 'd']), alt = BRIDGES.map((b) => ({ ...b })), neu = wandeln(G.welt, ring, K.art, rnd);
    const drauf = G.players.filter((p) => NODES[p.pos].bridge); G.welt = neu; setzeWelt(neu);
    // Wer in der Seilbahn sitzt, fährt mit. Auch was dort liegt, zieht um
    const um = {}; const weg = alt.find((b) => b.seil !== undefined && !b.zu), jetzt = BRIDGES.find((b) => b.seil !== undefined && !b.zu); if (weg && jetzt) weg.n.slice(1, -1).forEach((n, i) => (um[n] = jetzt.n[i + 1])); for (const p of G.players) p.pos = um[p.pos] ?? p.pos; for (const L of [G.traps, G.loot, G.drops, G.graves]) L.forEach((x) => (x.n = um[x.n] ?? x.n)); if (G.bettler !== null) G.bettler = um[G.bettler] ?? G.bettler;
    await this.emit({ t: 'welt', art: K.art, ring, by: by?.id || null }); for (const p of drauf) await this.hurt(p, 2, 'absturz', by && by !== p ? by : null);
  }
  /** Der Bettler steht jede Runde woanders auf der Erde */
  wandern() { const G = this.G, L = NODES.filter((n) => n.lv === 0 && !n.bridge && !['start', 'shop', 'hebel', 'waffe', 'lift', 'loch', 'cannon'].includes(n.type) && n.i !== G.star && n.i !== G.bettler && !G.players.some((p) => p.pos === n.i) && !G.drops.some((d) => d.n === n.i)); if (L.length) G.bettler = pick(L).i; }
  async betteln(p) {
    this.z(p, 'bettler'); await this.emit({ t: 'bettler', p: p.id, how: 'frag', n: p.pos });
    const a = await this.ask([p], 'bettel', '«Hast du einen Ewro?»', [{ id: 'y', label: 'Ja', sub: `Kostet ${Q.ewro} Münzen und bringt 1 Moral.`, icon: 'coin', dis: p.coins < Q.ewro }, { id: 'n', label: 'Nein', sub: 'Er nimmt so etwas persönlich.', icon: 'horn' }], 20);
    if (a === 'y') { p.coins -= Q.ewro; this.z(p, 'verlust', Q.ewro); await this.emit({ t: 'bettler', p: p.id, how: 'ja', n: p.pos, c: Q.ewro }); await this.moral(p, 1); }
    else { await this.emit({ t: 'bettler', p: p.id, how: 'nein', n: p.pos }); await this.hurt(p, 1, 'bettler'); }
  }
  /** Wechsel zwischen den Ebenen */
  /** Bauland: kaufen, besuchen oder Miete zahlen */
  async plot(p) {
    const G = this.G, n = p.pos, o = this.P(G.own[n]), F = (how, x = {}) => this.emit({ t: 'field', k: 'besitz', p: p.id, how, n, ...x });
    if (o && o !== p) { const c = Math.min(Q.land, p.coins); p.coins -= c; o.coins += c; this.z(o, 'miete', c); this.z(p, 'mieter', c); this.z(p, 'verlust', c); this.z(o, 'gewinn', c); await F('miete', { q: o.id, c }); this.komm('miete', p.name, o.name, 0.7, 2); return this.hurt(p, 1, 'miete'); }
    if (o) { await F('heim'); this.komm('heim', p.name, '', 0.6); return this.heal(p, 1); }
    if (p.coins < Q.land) return F('arm');
    const a = await this.ask([p], 'land', 'Bauland zu verkaufen', [{ id: 'y', label: `Kaufen für ${Q.land} Münzen`, sub: `Wer danach hier landet, zahlt dir ${Q.land} Münzen und verliert 1 Leben.`, icon: 'schild' }, { id: 'n', label: 'Weitergehen', icon: 'arrow' }], 25);
    if (a !== 'y') return; p.coins -= Q.land; G.own[n] = p.id; this.z(p, 'land'); await F('kauf'); this.komm('kauf', p.name, '', 0.75, 2);
  }
  async travel(p, to, how) { this.z(p, how === 'loch' || how === 'riss' ? 'tief' : 'flug'); const from = p.pos; p.pos = to; await this.emit({ t: 'travel', p: p.id, from, to, how }); }
  async donate(p) {
    const poor = this.G.players.filter((q) => q !== p).sort((a, b) => a.coins - b.coins)[0]; if (!poor || p.coins < 5) return this.emit({ t: 'say', text: `${p.name} dreht die Taschen um. Es fällt ein Knopf heraus.`, at: p.pos });
    const a = await this.ask([p], 'spende', 'Opferstock', [{ id: 'y', label: `5 Münzen für ${poor.name}`, sub: 'Du bekommst 2 Moral.', icon: 'halo' }, { id: 'n', label: 'Taschen zuhalten', icon: 'arrow' }], 20); if (a !== 'y') return;
    p.coins -= 5; poor.coins += 5; await this.emit({ t: 'field', k: 'spende', p: p.id, q: poor.id }); await this.moral(p, 2);
  }
  async wheel(p) {
    const i = Math.floor(rnd() * RAD.length), f = RAD[i]; await this.emit({ t: 'field', k: 'rad', p: p.id, i });
    if (f.c) await this.coins(p, f.c, 'Glücksrad'); if (f.half) await this.coins(p, -Math.ceil(p.coins / 2), 'Glücksrad'); if (f.h > 0) await this.heal(p, f.h); if (f.h < 0) await this.hurt(p, -f.h, 'rad'); if (f.up) await this.travel(p, HEAVEN, 'lift'); for (let k = 0; k < (f.i || 0); k++) await this.gain(p, pick(ITEM_POOL));
  }
  async pact(p) {
    this.z(p, 'zocker'); await this.emit({ t: 'field', k: 'pakt', p: p.id });
    const a = await this.ask([p], 'pakt', 'Der Teufel macht ein Angebot', [{ id: 'c', label: '15 Münzen', sub: 'Kostet 3 Moral.', icon: 'coin' }, { id: 'i', label: '2 Items', sub: 'Kostet 3 Leben.', icon: 'item' }, { id: 's', label: 'Ein Stern', sub: 'Kostet 10 Münzen und 6 Leben.', icon: 'star', dis: p.coins < 10 }, { id: 'n', label: 'Ablehnen', sub: 'Du bekommst 1 Moral.', icon: 'halo' }], 30);
    if (a === 'n') return this.moral(p, 1);
    await this.emit({ t: 'field', k: 'sold', p: p.id });
    if (a === 'c') { await this.moral(p, -3); await this.coins(p, 15, 'Teufelspakt'); }
    if (a === 'i') { await this.gain(p, pick(SHOPS[-1].goods.filter((x) => x !== 'dieb'))); await this.gain(p, pick(ITEM_POOL)); await this.hurt(p, 3, 'pakt'); }
    if (a === 's') { p.coins -= 10; p.stars++; await this.emit({ t: 'soulstar', p: p.id }); await this.hurt(p, 6, 'pakt'); }
  }
  async bet(p) {
    if (p.coins < 1) return this.emit({ t: 'say', text: `${p.name} hat nichts zum Setzen. Der Teufel nimmt keine Knöpfe.`, at: p.pos });
    const a = await this.ask([p], 'wette', 'Doppelt oder nichts?', [...[5, 10].map((c) => ({ id: 'w' + c, label: `${c} Münzen`, icon: 'coin', dis: p.coins < c })), { id: 'wa', label: `Alles: ${p.coins}`, icon: 'horn' }, { id: 'n', label: 'Nicht wetten', icon: 'arrow' }], 25); if (a === 'n') return;
    this.z(p, 'zocker'); const c = a === 'wa' ? p.coins : +a.slice(1), win = rnd() < 0.5; await this.emit({ t: 'field', k: 'wette', p: p.id, win }); await this.coins(p, win ? c : -c, win ? 'Der Teufel flucht' : 'Der Teufel lacht');
  }
  // ---------- Bausteine ----------
  async coins(p, d, why = '') { d = Math.max(-p.coins, d); p.coins += d; this.z(p, d < 0 ? 'verlust' : 'gewinn', Math.abs(d)); await this.emit({ t: 'coins', p: p.id, d, why }); return d; }
  /** Äusserste Moral und Todesursachen, nur für die ewige Rangliste */
  extrem(p) { const x = (this.ex[p.id] ||= { tief: 0, hoch: 0, art: {} }); x.tief = Math.max(x.tief, -p.moral); x.hoch = Math.max(x.hoch, p.moral); return x; }
  async moral(p, d) { const o = p.moral; p.moral = Math.max(-Q.moralMax, Math.min(Q.moralMax, o + d)); this.extrem(p); if (d < 0) p.evil = true; if (p.moral !== o) await this.emit({ t: 'moral', p: p.id, d: p.moral - o, neu: stufe(p.moral) !== stufe(o) }); }
  async heal(p, d) { d = Math.min(d, Q.maxHp - p.hp); if (d <= 0) return; p.hp += d; this.z(p, 'heil', d); await this.emit({ t: 'heal', p: p.id, d }); }
  async gain(p, it, buy = false) {
    if (p.items.length >= Q.maxItems) { await this.emit({ t: 'full', p: p.id, item: it }); return this.coins(p, 3, 'Pfand'); }
    p.items.push(it); if (buy) this.z(p, 'kauf'); await this.emit({ t: 'gain', p: p.id, item: it, buy }); if (!buy) this.komm('item', p.name, '', 0.2, 8);
  }
  /** Schaden. by ist, wer schuld ist: Das kostet Moral */
  async hurt(p, d, why, by = null) {
    if (by && by !== p) await this.moral(by, -schuld(Math.min(d, p.hp)));
    if (p.voodoo) { const q = this.P(p.voodoo); p.voodoo = null; if (q && q !== p && !q.alu) { await this.emit({ t: 'voodoo', p: p.id, q: q.id }); return this.hurt(q, d, 'voodoo', p); } }
    if (p.armor && why !== 'miete') { p.armor = false; return this.emit({ t: 'block', p: p.id }); }
    let w = 0; if (p.wuerze && why !== 'miete') { p.wuerze = false; d *= 2; w = 1; }
    p.hp = Math.max(0, p.hp - d); this.z(p, 'aua', d); if (by && by !== p) this.z(by, 'hieb', d); await this.emit({ t: 'hurt', p: p.id, d, why, w }); if (p.hp > 0) this.komm('aua', p.name, '', 0.4);
    if (p.hp <= 0) await this.die(p, why, by);
  }
  /** Der Host wählt, damit alle Bildschirme denselben Tod zeigen. In Teams stirbt jede Figur auf ihre Art */
  todesart(p, why) { const M = p.members || [p.id]; return M.map((id) => todesart(why, { b: this.G.people.find((q) => q.id === id)?.look?.b, blut: this.G.opts.blood, brett: true, team: M.length > 1 })); }
  async die(p, why, by) {
    if (p.engel) { p.engel = false; p.hp = 3; return this.emit({ t: 'engel', p: p.id }); }
    const G = this.G, lost = Math.ceil(p.coins * Q.deathShare), killer = by && by !== p ? by : null, heir = killer ? Math.floor(lost / 2) : 0, node = p.pos;
    p.coins -= lost; p.deaths++; { const a = this.extrem(p).art; a[why] = (a[why] || 0) + 1; } p.dead = true; p.gift = p.kopf = 0; p.gans = null; p.slow = p.skip = p.otto = p.wuerze = p.rueck = false; p.voodoo = null; const erbin = lost - heir > 0 && G.players.find((o) => o !== p && o.erbe);
    if (killer) { killer.coins += heir; killer.kills++; killer.moral = Math.max(-Q.moralMax, killer.moral - mordlast(p.moral)); this.extrem(killer); }
    if (erbin) { erbin.erbe = false; erbin.coins += lost - heir; this.z(erbin, 'gewinn', lost - heir); } else if (lost - heir > 0) G.loot.push({ n: node, c: lost - heir });
    G.graves.push({ n: node, name: p.name }); if (G.graves.length > 12) G.graves.shift();
    // Das Jüngste Gericht: Wer fair war, steht im Himmel wieder auf, alle anderen in der Hölle
    const up = p.moral >= 0; p.hp = Q.maxHp; p.pos = up ? HEAVEN : HELL; this.react(['lachen', 'klatschen', 'runter', 'eigen', 'po', 'geld'], p.members);
    await this.emit({ t: 'die', why, p: p.id, by: killer?.id || null, node, lost, heir, up, moral: p.moral, art: this.todesart(p, why), ad: obituary(why, p.name) }); if (killer && rnd() < 0.6) this.komm('mord', p.name, killer.name, 1, 0); else this.komm(up ? 'himmel' : 'hoelle', p.name, '', 0.8, 0);
    if (erbin) await this.emit({ t: 'coins', p: erbin.id, d: lost - heir, why: 'Gefälschtes Testament' });
  }
  rank() { return [...this.G.players].sort((a, b) => b.stars - a.stars || b.coins - a.coins || b.hp - a.hp || b.wins - a.wins); }
  async starOffer(p) {
    const G = this.G;
    const c = this.preis(p); if (p.coins < c) return this.emit({ t: 'say', text: p.teuer && p.coins >= Q.starPrice ? `${p.name}, mit dieser Bewertung kostet der Stern ${c} Münzen. Ich habe auch meinen Stolz.` : line('noStar', p.name), at: G.star });
    const a = await this.ask([p], 'star', `Ein Stern für ${c} Münzen?${p.teuer ? ' Das liegt an deiner Bewertung.' : ''}`, [{ id: 'y', label: 'Kaufen', icon: 'star' }, { id: 'n', label: 'Weitergehen', icon: 'arrow' }]);
    if (a !== 'y') return;
    p.coins -= c; p.teuer = false; p.stars++; this.react(['wut', 'weinen', 'klatschen', 'drohen', 'facepalm'], p.members, 0.6);
    await this.emit({ t: 'star', p: p.id, text: line('star', p.name) }); await this.moveStar();
  }
  /** Was ein Stern diese Person kostet */
  preis(p) { return Q.starPrice + (p.teuer ? Q.teurer : 0); }
  async moveStar() { const G = this.G; G.star = pick(STAR_SPOTS.filter((n) => NODES[n].isle !== NODES[G.star].isle)); await this.emit({ t: 'starMove' }); }
  async shop(p) {
    this.komm('laden', p.name, '', 0.3, 8); const S = SHOPS[NODES[p.pos].lv], goods = [], cost = (g) => Math.max(1, Math.round(ITEMS[g].cost * S.f)); while (goods.length < 4) { const x = pick(S.goods); if (!goods.includes(x)) goods.push(x); }
    for (let n = 0; n < 3; n++) {
      if (p.items.length >= Q.maxItems || !goods.some((g) => cost(g) <= p.coins)) return;
      const opts = goods.map((g) => ({ id: g, item: g, label: ITEMS[g].name, sub: ITEMS[g].txt, icon: g, cost: cost(g), dis: cost(g) > p.coins }));
      const a = await this.ask([p], 'shop', S.name, [...opts, { id: 'no', label: n ? 'Weitergehen' : 'Nichts kaufen', icon: 'arrow' }]);
      if (!goods.includes(a)) return;
      p.coins -= cost(a); goods.splice(goods.indexOf(a), 1); await this.gain(p, a, true); if (!goods.length) return;
    }
  }
  async useItem(p, it, mod) {
    const G = this.G, I = ITEMS[it]; let q = null; if (!this.usable(p, it)) return false;
    if (I.target) {
      const L = G.players.filter((o) => o !== p && this.ziel(o, it));
      const a = await this.ask([p], 'target', `${I.name}: Wen trifft es?`, [...L.map((o) => ({ id: o.id, who: o.id, label: o.name, sub: `${o.hp} Leben, ${o.coins} Münzen, ${o.stars} ${o.stars === 1 ? 'Stern' : 'Sterne'}`, icon: it })), { id: 'no', label: 'Zurück', icon: 'arrow' }]);
      q = this.P(a); if (!q || q === p) return false;
    }
    if (it === 'zinken') {
      const a = await this.ask([p], 'dice', 'Welche Zahl?', [...Array(Q.die)].map((_, i) => ({ id: 'd' + (i + 1), label: String(i + 1) })));
      mod.fix = +a.slice(1);
    }
    p.items.splice(p.items.indexOf(it), 1); this.z(p, 'items');
    const show = (x = {}) => this.emit({ t: 'use', p: p.id, item: it, q: q?.id, ...x }), lv = NODES[p.pos].lv, others = G.players.filter((o) => o !== p && !o.alu), ids = (l) => l.map((o) => o.id);
    if (it === 'doppel') { mod.dice = 2; await show(); }
    if (it === 'dreifach') { mod.dice = 3; await show(); }
    if (it === 'zinken') await show();
    if (it === 'saege') { mod.saw = true; await show(); }
    if (it === 'ruestung') { p.armor = true; await show(); }
    if (it === 'engel') { p.engel = true; await show(); }
    if (it === 'koffer') { await show(); await this.heal(p, 6); }
    if (it === 'falle') { G.traps.push({ n: p.pos, by: p.id }); await show(); }
    if (it === 'rakete') { await show(); const near = others.filter((o) => o !== q && o.pos === q.pos && ![START, HEAVEN, HELL].includes(q.pos)); await this.hurt(q, 6, 'rakete', p); for (const o of near) await this.hurt(o, 2, 'rakete', p); }
    if (it === 'niere') { const c = Math.min(8, q.coins); q.coins -= c; p.coins += c; await show({ c }); await this.hurt(q, 3, 'niere', p); }
    if (it === 'sarg') { [p.pos, q.pos] = [q.pos, p.pos]; await show(); }
    if (it === 'klavier') { q = this.rank().find((o) => !o.tarn && !o.alu); await show(); await this.hurt(q, 6, 'klavier', q === p ? null : p); }
    if (it === 'express') { p.pos = PREV[G.star][0]; await show(); }
    if (it === 'fluegel') { const from = p.pos; p.pos = HEAVEN; await show({ from }); }
    if (it === 'falltuer') { const from = q.pos; q.pos = HELL; await show({ from }); await this.hurt(q, 2, 'loch', p); }
    if (it === 'magnet') { const L = others.filter((o) => NODES[o.pos].lv === lv); let c = 0; for (const o of L) { const x = Math.min(4, o.coins); o.coins -= x; c += x; } p.coins += c; await show({ hits: ids(L), c }); }
    if (it === 'dynamit') { const L = others.filter((o) => this.near(p, o)); await show({ hits: ids(L) }); for (const o of L) await this.hurt(o, 4, 'dynamit', p); }
    if (it === 'blitz') { q = pick(G.players.filter((o) => !o.alu && (o === p || !o.tarn))); await show(); await this.hurt(q, 7, 'blitz', q === p ? null : p); }
    if (it === 'gift') { q.gift = 3; q.giftBy = p.id; await show(); }
    if (it === 'voodoo') { p.voodoo = q.id; await show(); }
    if (it === 'zement') { q.slow = true; await show(); }
    if (it === 'kuchen') { await show({ hits: ids(G.players) }); G.players.forEach((o) => (o.hp = Math.min(Q.maxHp, o.hp + 3))); await this.emit({ t: 'healall', d: 3 }); }
    if (it === 'ablass') await show();
    if (it === 'bankraub') { q = others.filter((o) => !o.tarn).sort((a, b) => b.coins - a.coins)[0]; const c = Math.min(15, Math.ceil(q.coins / 3)); q.coins -= c; p.coins += c; await show({ c }); }
    if (it === 'umzug') { await show(); await this.moveStar(); }
    if (it === 'los') { const c = pick([0, 0, 0, 3, 5, 8, 12, 25]); p.coins += c; await show({ c }); }
    if (it === 'dreizack') { const L = others.filter((o) => NODES[o.pos].lv === lv && o.pos !== START); await show({ hits: ids(L) }); for (const o of L) await this.hurt(o, 3, 'dreizack', p); }
    if (it === 'sonde') { const from = q.pos; q.pos = pick(NODES.filter((n) => n.lv === NODES[from].lv && !n.bridge && n.i !== from && n.i !== G.star && n.type !== 'start')).i; await show({ from }); await this.hurt(q, 2, 'sonde', p); }
    if (it === 'abfuehr') { q.otto = true; await show(); }
    if (it === 'wuerze') { q.wuerze = true; await show(); }
    if (it === 'fondue') { const L = G.players.filter((o) => NODES[o.pos].lv === lv); q = pick(L.filter((o) => o !== p && !o.alu)); const c = Math.min(6, q.coins); L.forEach((o) => (o.hp = Math.min(Q.maxHp, o.hp + 2))); q.coins -= c; p.coins += c; this.z(q, 'verlust', c); this.z(p, 'gewinn', c); await show({ hits: ids(L), c }); }
    if (it === 'kaktus') { await show(); await this.hurt(q, 4, 'kaktus', p); if (!p.dead) await this.hurt(p, 1, 'kaktus'); }
    if (it === 'formular') { q.skip = true; await show(); }
    if (it === 'schnaps') { mod.dice = 2; mod.voll = true; await show(); }
    if (it === 'schnauz') { p.tarn = true; await show(); }
    if (it === 'stink') { const L = others.filter((o) => this.near(p, o)); L.forEach((o) => { for (let i = 0; i < 3; i++) o.pos = PREV[o.pos][0] ?? o.pos; }); await show({ hits: ids(L) }); }
    if (it === 'gebiss') { q = this.vorn(p); await show(); await this.hurt(q, 4, 'gebiss', p); }
    if (it === 'testament') { p.erbe = true; await show(); }
    if (it === 'finger') { const x = pick(q.items); q.items.splice(q.items.indexOf(x), 1); p.items.push(x); await show({ raub: x }); }
    if (it === 'gans') { q.gans = { n: Q.gans, by: p.id }; await show(); }
    if (it === 'tanzsarg') { const weg = [], n = 1 + Math.floor(rnd() * 6); for (let i = 0, a = q.pos; i < n; i++) { const L = this.zurueck(a); if (!L) break; weg.push((a = pick(L))); } const from = q.pos; q.pos = weg.at(-1) ?? from; await show({ from, weg }); }
    if (it === 'bewertung') { q.teuer = true; await show({ text: pick(REZENSION) }); }
    if (it === 'aluhut') { p.alu = 2; await show(); }
    if (it === 'chemtrails') {
      const L = others.filter((o) => NODES[o.pos].lv === lv), W = shuffle(['leben', 'rueck', 'kopf', 'coins']), wirk = L.map((_, i) => W[i % 4]); L.forEach((o, i) => { if (wirk[i] === 'rueck') o.rueck = true; if (wirk[i] === 'kopf') o.kopf = 3; if (wirk[i] === 'coins') { o.coins += 4; this.z(o, 'gewinn', 4); } });
      await show({ hits: ids(L), wirk }); for (const [i, o] of L.entries()) if (wirk[i] === 'leben') await this.hurt(o, 2, 'chemtrails', p);
    }
    if (it === 'dieb') { q.stars--; p.stars++; await show(); }
    if (I.gut) await this.moral(p, I.gut); if (I.boese) await this.moral(p, -I.boese);
    return true;
  }
  async fate(p, deck = FATES) {
    const G = this.G, c = pick(deck), others = G.players.filter((q) => q !== p), m = p.alu ? 2 : 1, f = { ...c.fx }; if (m > 1) for (const k of ['coins', 'moral', 'collect', 'item', 'hp']) if (f[k]) f[k] *= 2;
    let swap = null; if (f.swap) swap = pick(others); this.z(p, 'karten');
    await this.emit({ t: 'fate', p: p.id, card: { t: c.t, d: swap ? c.d.replace('den Platz', `den Platz mit ${swap.name}`) : c.d, ...(m > 1 ? { x: 'Du glaubst jedes Wort: wirkt doppelt.' } : {}) } });
    if (f.coins) await this.coins(p, f.coins);
    if (f.moral) await this.moral(p, f.moral);
    if (f.collect) {
      let sum = 0;
      for (const q of others) { const x = f.collect > 0 ? Math.min(q.coins, f.collect) : -Math.min(p.coins, -f.collect); q.coins -= x; p.coins += x; sum += x; }
      await this.emit({ t: 'coins', p: p.id, d: sum, why: c.t });
    }
    if (f.poor) await this.coins([...G.players].sort((a, b) => a.coins - b.coins)[0], f.poor, 'Testament');
    if (f.armor) { p.armor = true; await this.emit({ t: 'use', p: p.id, item: 'ruestung' }); }
    for (let i = 0; i < (f.item || 0); i++) await this.gain(p, pick(ITEM_POOL));
    if (f.star) await this.moveStar();
    if (swap) { [p.pos, swap.pos] = [swap.pos, p.pos]; await this.emit({ t: 'use', p: p.id, item: 'sarg', q: swap.id }); }
    if (f.lv) { await this.travel(p, f.lv > 0 ? HEAVEN : HELL, f.lv > 0 ? 'lift' : 'loch'); if (f.lv < 0) await this.hurt(p, 2 * m, 'loch'); }
    if (f.tele) { p.pos = pick(NODES.filter((n) => n.i !== p.pos && n.i !== G.star && !n.bridge)).i; await this.emit({ t: 'cannon', p: p.id, to: p.pos, bird: true }); }
    if (f.hp > 0) await this.heal(p, f.hp);
    if (f.hp < 0) await this.hurt(p, -f.hp, 'event');
    if (f.all) for (const q of [...G.players]) await this.hurt(q, -f.all * (q === p ? m : 1), 'klavier');
  }
  // ---------- Minispiel ----------
  /** Zieht Spiel, Modus und Teams. Was gerade dran war, kommt so schnell nicht wieder */
  draw(force, fmode) {
    const G = this.G, all = G.players.flatMap((u) => u.members), un = G.teamsOn ? G.players.length : 0; let C = this.topf();
    if (force) C = C.filter(([id, m]) => id === force && (!fmode || m === fmode)); else { const k = Math.min(this.last.length, Math.floor(new Set(C.map((c) => c[0])).size * 0.7)), old = new Set(this.last.slice(-Math.max(0, k))), f = C.filter((c) => !old.has(c[0])); if (f.length) C = f; if (this.last.slice(-2).filter((k) => MINIS[k]?.panel).length === 2) { const g = C.filter((c) => !MINIS[c[0]].panel); if (g.length) C = g; } }
    const W = { ffa: 4, duo: 2.4, seiten: 1.3, boss: 3 }; if (this.lastMode) W[this.lastMode] *= 0.3; const M = [...new Set(C.map((c) => c[1]))]; let x = rnd() * M.reduce((q, m) => q + W[m], 0), mode = M[0]; for (const m of M) { x -= W[m]; if (x <= 0) { mode = m; break; } }
    const L = C.filter((c) => c[1] === mode), id = L[Math.floor(rnd() * L.length)][0]; this.last.push(id); this.lastMode = mode;
    // Den Boss gibt zuerst, wer es am seltensten war. Dessen Team schaut zu
    let ids = all, boss = -1; if (mode === 'boss') { const n = Math.min(...all.map((m) => this.bossN[m] || 0)), w = shuffle(all.filter((m) => (this.bossN[m] || 0) === n))[0]; this.bossN[w] = n + 1; if (un) ids = all.filter((m) => m === w || !this.unitOf(w).members.includes(m)); boss = ids.indexOf(w); }
    const unit = un ? ids.map((m) => G.players.findIndex((u) => u.members.includes(m))) : null; return { id, ids, mode, boss, tm: lots(mode, ids.length, rnd, boss, unit) };
  }
  unitOf(pid) { return this.G.players.find((u) => u.members.includes(pid)); }
  async mini(force, fmode) {
    const G = this.G, d = this.draw(force, fmode), { id, ids, mode, tm, boss } = d, mm = { mode, tm, boss };
    G.phase = 'mini'; G.mini = id; G.mm = mm; this.mids = ids;
    await this.emit({ t: 'wahl', id, ids, ...mm, mo: this.topf().filter((c) => c[0] === id).map((c) => c[1]), fest: force && G.nur ? 1 : 0, reel: shuffle(Object.keys(MINIS).filter((k) => k !== id)).slice(0, 14) });
    await this.emit({ t: 'mini', id, ids, ...mm });
    await this.ask(G.people.filter((p) => !p.bot), 'ready', MINIS[id].name, [{ id: 'ok', label: 'Bereit', icon: 'check' }], 25);
    const r = this.run; this.inputs = {}; this.wetten = {}; this.wettT = {};
    await this.emit({ t: 'go', id, ids });
    const sim = new SIMS[id](ids, rnd, tm, mm); sim.bots?.((k) => !!G.people.find((p) => p.id === k)?.bot); this.acc = 0; this.snapT = 0;
    await new Promise((ok) => { this.simDone = ok; this.sim = sim; });
    if (r !== this.run) throw STOP;
    this.sim = null;
    // Die Wertung kommt fertig aus dem Spiel: Was dort angezeigt wurde, entscheidet über Platz, Münzen und Items. In 4er-Teams zählt das Team
    const rk = sim.ranking(), Z = sim.platz(rk), zwei = mode === 'boss' || mode === 'seiten', wo = (u) => Math.min(...u.members.map((m) => Z[m] ?? Infinity));
    const us = [...G.players].sort((x, y) => wo(x) - wo(y)), rows = [], order = [], mal = G.nur && G.final ? 2 : 1;
    for (let i = 0; i < us.length;) { const g = us.filter((u) => wo(u) === wo(us[i])), place = wo(us[i]) - 1, alle = us.length > 1 && g.length === us.length; let c = Math.ceil(g.reduce((x, _, j) => x + (Q.rewards[i + j] ?? 1), 0) / g.length); if (zwei && !alle) c = place ? Math.min(c, Q.zweiter) : Math.max(c, Q.erster); /* gewinnt eine ganze Seite, soll sich das für alle lohnen */ c *= mal; for (const u of shuffle(g)) { const mem = u.members.filter((m) => m in Z), tm = sim.by(mem[0]).tm; u.coins += c; if (place === 0) u.wins++; if (us.length > 1 && i + g.length === us.length && place > 0) this.z(u, 'letzt'); const it = [], n2 = G.nur ? 0 : alle ? 1 : Q.miniItems[place] || 0; let pf = 0; for (let k = 0; k < n2; k++) { if (u.items.length < Q.maxItems) { const x = pick(ITEM_POOL); u.items.push(x); it.push(x); } else pf += 3; } u.coins += pf; rows.push({ id: u.id, place: place + 1, c, it, pf, sc: sim.stext(tm, mem) }); order.push(u.id); } i += g.length; }
    G.order = order; if (G.nur) G.geheim = G.final; delete G.mini; delete G.mm; const wetten = this.auszahlen(rk);
    await this.emit({ t: 'miniEnd', rows, wetten, id, mode, win: rk[0].map((pid) => ids.indexOf(pid)), bw: mode === 'boss' && rk[0].includes(ids[boss]) });
    if (G.nur && (G.final || rnd() < 0.5)) return; if (rnd() < 0.5) this.komm('sieg', this.P(order[0]).name, '', 0.9, 0); else this.komm('letzt', this.P(order.at(-1)).name, '', 0.9, 0);
  }
  // ---------- Wetten: Wer im Minispiel ausgeschieden ist, setzt auf die, die noch leben ----------
  /** Seiten, auf die man noch setzen kann: im Teamspiel das Team, im Bossspiel der Boss oder die Meute */
  seiten() { const s = this.sim, M = new Map(); if (!s || s.t < 0 || s.endT !== null) return []; for (const p of s.live) M.set(p.tm, [...(M.get(p.tm) || []), p.id]); return [...M].map(([tm, ids]) => ({ tm, ids })); }
  wett(id, tm, e) {
    const s = this.sim, q = s?.by(id), u = this.unit(id), nein = (w) => { this.io.to?.(id, { t: 'wettnein', w }); return false; }; if (!q || !u || !this.wetten || !Q.einsatz.includes(e)) return nein('Zu spät, das Wettbüro hat geschlossen.'); if (this.wetten[id]) return false; if (q.alive || MINIS[this.G.mini]?.wieder) return nein('Wetten dürfen nur Tote.'); const S = this.seiten(), z = S.find((x) => x.tm === tm); if (S.length < 2) return nein('Zu spät, es ist schon entschieden.'); if (!z) return nein('Zu spät, da lebt niemand mehr.');
    if (u.coins - Object.values(this.wetten).reduce((a, w) => a + (u.members.includes(w.p) ? w.e : 0), 0) < e) return nein('So viele Münzen hast du nicht.');
    const w = (this.wetten[id] = { p: id, tm, ids: z.ids, e, q: Math.min(Q.quoteMax, S.length) }), m = { t: 'wett', w }; this.io.cast(m); this.io.wett?.(w); return true;
  }
  /** Bots wetten auch, mit etwas Bedenkzeit */
  botWetten() { const s = this.sim; if (MINIS[this.G.mini]?.wieder) return; for (const p of this.G.people) { if (!p.npc || this.wetten[p.id]) continue; const q = s.by(p.id); if (!q || q.alive) continue; const t = (this.wettT[p.id] ??= rnd() < 0.7 ? s.t + 1.5 + rnd() * 4.5 : Infinity); if (s.t < t) continue; this.wettT[p.id] = Infinity; const S = this.seiten(), c = this.unit(p.id).coins, E = Q.einsatz.filter((e) => e <= c - 3); if (S.length > 1 && E.length) this.wett(p.id, pick(S).tm, pick(E)); } }
  /** Abrechnen. Wer auf jemanden aus der Siegergruppe gesetzt hat, gewinnt. Haben alle gewonnen, gibt es das Geld zurück */
  auszahlen(rk) {
    const L = Object.values(this.wetten || {}); this.wetten = null; return L.map((w) => { const u = this.unit(w.p), top = rk[0].some((id) => w.ids.includes(id)), g = !top ? -w.e : rk.length < 2 ? 0 : w.e * (w.q - 1); u.coins = Math.max(0, u.coins + g); const k = (this.ps[w.p] ||= {}); if (g > 0) { this.z(u, 'wettsieg'); this.z(u, 'gewinn', g); k.wettsieg = (k.wettsieg || 0) + 1; k.wettplus = (k.wettplus || 0) + g; } if (g < 0) { this.z(u, 'verwettet', w.e); this.z(u, 'verlust', w.e); k.wettpech = (k.wettpech || 0) + 1; k.verwettet = (k.verwettet || 0) + w.e; } return { ...w, g }; }).sort((a, b) => b.g - a.g);
  }
  tick(dt) {
    const s = this.sim; if (!s) return;
    this.acc = Math.min(this.acc + dt, 0.25);
    while (this.acc >= 1 / 60 && !s.over) {
      this.acc -= 1 / 60;
      for (const p of this.G.people) if (p.bot && s.by(p.id)) this.inputs[p.id] = s.botInput(p.id, 1 / 60);
      s.step(1 / 60, this.inputs);
      for (const k in this.inputs) { const o = this.inputs[k]; o.hit = 0; o.v = o.w?.shift(); }
    }
    this.botWetten(); if (s.ev.length) { const m = { t: 'fx', e: s.ev }; s.ev = []; this.io.cast(m); this.io.simFx?.(m); }
    const snap = s.snap(); this.io.simSnap?.(snap);
    this.snapT += dt; if (this.snapT > 1 / 24) { this.snapT = 0; this.io.fast({ t: 'sn', d: snap }); }
    if (s.over) { this.sim = null; this.simDone(); }
  }
  input(id, i) { const o = this.inputs[id] || (this.inputs[id] = { x: 0, y: 0, a: 0, hit: 0 }); const l = Math.hypot(i.x, i.y); o.x = l > 1 ? i.x / l : +i.x || 0; o.y = l > 1 ? i.y / l : +i.y || 0; o.a = i.a ? 1 : 0; if (i.n !== undefined && i.n !== o.n) { if (o.n !== undefined) o.hit = 1; o.n = i.n; } if (i.q !== undefined && (o.q === undefined || i.q > o.q || i.q < o.q - 20)) { o.q = i.q; if (typeof i.v === 'number' || (typeof i.v === 'string' && i.v.length < 124)) { if (o.v !== undefined && this.G.mini === 'maler') { if ((o.w ||= []).length < 60) o.w.push(i.v); } else o.v = i.v; } } }
  // ---------- Fragen an Spieler ----------
  async ask(ps, kind, title, opts, ttl = 40) {
    const r = this.run, per = ps.map((p) => (p.members ? this.who(p) : p)), who = per.map((p) => p.id), id = ++this.askN;
    if (!who.length) return this.io.wait(1500);
    const a = { id, who, kind, title, opts, ttl, got: {}, t: 'ask', ps };
    this.asks.set(id, a);
    const done = new Promise((ok) => { a.done = ok; });
    const msg = { t: 'ask', id, who, kind, title, opts, ttl, s: this.G }, t0 = Date.now(); this.cur = msg;
    this.io.cast(msg); this.io.play(msg);
    /* Bots lassen sich Zeit, damit die anderen mitlesen können, worum es geht */ const lang = ['main', 'branch', 'ready'].includes(kind) ? 900 : Math.min(3600, 1300 + (title + opts.map((o) => o.label).join('')).length * 24); per.forEach((p, i) => { if (p.bot) this.io.wait(lang).then(() => this.answer(p.id, id, this.botAnswer(ps[i], a))); });
    this.io.wait(ttl * 1000, true).then(() => { if (this.asks.has(id)) per.forEach((p, i) => { if (!(p.id in a.got)) this.answer(p.id, id, this.botAnswer(ps[i], a, true)); }); });
    await done; this.asks.delete(id); this.cur = null; if (ps.length === 1 && ps[0].members && !per[0].npc) this.z(ps[0], 'zeit', Math.round((Date.now() - t0) / 1000));
    if (r !== this.run) throw STOP;
    const zeig = who.length === 1 && !['main', 'branch', 'ready'].includes(kind), v = zeig && opts.find((o) => o.id === a.got[who[0]])?.label, end = { t: 'askEnd', id, ...(v ? { v, p: who[0] } : {}) }; this.io.cast(end); this.io.play(end); if (v) await this.io.wait(700);
    return a.got[who[0]];
  }
  answer(pid, id, v) {
    const a = this.asks.get(id); if (!a || !a.who.includes(pid) || pid in a.got) return;
    if (!a.opts.some((o) => o.id === v && !o.dis)) return;
    a.got[pid] = v;
    if (a.who.every((w) => w in a.got)) a.done(); else { const m = { t: 'got', id, who: Object.keys(a.got) }; this.io.cast(m); this.io.play(m); }
  }
  botAnswer(p, a, lazy) {
    const o = a.opts, G = this.G;
    const lead = this.rank()[0] === p, kind = p.moral >= 0;
    if (a.kind === 'spiel') { const n = Math.min(...o.map((x) => x.n)); return pick(o.filter((x) => x.n === n)).id; }
    if (a.kind === 'main') {
      if (lazy) return 'roll';
      const no = { koffer: p.hp > 4, kuchen: p.hp > 5, klavier: lead, sarg: lead, express: p.coins < this.preis(p), aluhut: rnd() < 0.5, chemtrails: kind && rnd() < 0.4, umzug: dist(p.pos, G.star) < 8, ablass: p.moral > 3, testament: p.moral > 2, kaktus: p.hp < 4, schnauz: !lead && rnd() < 0.5, blitz: kind && rnd() < 0.5, bankraub: lead, dieb: false };
      if (o.some((x) => x.id === 'waffe' && !x.dis) && rnd() < (p.coins > 55 ? 0.8 : 0.5)) return 'waffe'; const use = o.filter((x) => x.item && !x.dis && !no[x.item]);
      return use.length && rnd() < 0.55 ? pick(use).id : 'roll';
    }
    if (a.kind === 'branch') { const rich = p.coins >= this.preis(p) - 6; return rich || rnd() < 0.55 ? [...o].sort((x, y) => dist(x.node, G.star) - dist(y.node, G.star))[0].id : pick(o).id; }
    if (a.kind === 'star') return 'y'; if (a.kind === 'bettel') return !o[0].dis && !lazy && rnd() < (p.moral < 0 ? 0.75 : 0.55) ? 'y' : 'n';
    if (a.kind === 'bump') return !lazy && rnd() < (kind ? 0.4 : 0.8) ? 'y' : 'n';
    if (a.kind === 'land') return !lazy && p.coins >= Q.land + (p.coins >= this.preis(p) && p.coins < this.preis(p) + Q.land ? 99 : 2) && rnd() < 0.75 ? 'y' : 'n';
    if (a.kind === 'spende') return !lazy && !o[0].dis && (p.moral < 0 || rnd() < 0.4) ? 'y' : 'n';
    if (a.kind === 'pakt') { if (lazy) return 'n'; if (p.coins >= 10 && p.hp > 6 && rnd() < 0.7) return 's'; return p.hp > 4 && rnd() < 0.4 ? 'i' : rnd() < 0.6 ? 'c' : 'n'; }
    if (a.kind === 'wette') { const c = o.filter((x) => !x.dis && x.id !== 'n' && (x.id !== 'wa' || rnd() < 0.2)); return !lazy && c.length && rnd() < 0.7 ? pick(c).id : 'n'; }
    if (a.kind === 'shop') { const c = o.filter((x) => x.cost && !x.dis && p.coins - x.cost > 3); return !lazy && c.length && rnd() < 0.5 ? pick(c).id : 'no'; }
    if (a.kind === 'target') { const t = o.filter((x) => x.who); return lazy || !t.length ? 'no' : rnd() < 0.5 ? this.rank().find((q) => t.some((x) => x.who === q.id)).id : pick(t).id; }
    if (a.kind === 'dice') { const d = dist(p.pos, G.star); return 'd' + (d >= 1 && d <= Q.die ? d : Q.die); }
    return o[0].id;
  }
  /** Bonussterne: die vier Klassiker und eine Auswahl aus vielen Unsinnspreisen, möglichst breit verteilt */
  orden() {
    const G = this.G, L = G.players, n = L.length, land = (p) => Object.values(G.own).filter((o) => o === p.id).length, got = new Map(L.map((p) => [p, 0])), out = [];
    const wert = (p, o) => (['deaths', 'kills', 'wins', 'moral'].includes(o.k) ? p[o.k] : o.k === 'boese' ? -p.moral : o.k === 'land' ? land(p) : o.k === 'faul' ? p.st.schritte || 0 : p.st[o.k] || 0);
    const C = ORDEN.map((o) => { const V = L.map((p) => wert(p, o)), m = o.lo ? Math.min(...V) : Math.max(...V), w = L.filter((_, i) => V[i] === m); return { o, m, w, ok: w.length < n && w.length <= Math.max(1, Math.ceil(n / 3)) && (o.lo || m >= (o.min || 1)) && !(o.mensch && w.some((p) => p.members.every((x) => this.H(x).npc))) }; }).filter((c) => c.ok);
    const nimm = (c) => { C.splice(C.indexOf(c), 1); c.w.forEach((p) => { p.stars++; got.set(p, got.get(p) + 1); }); out.push({ name: c.o.n, why: c.o.w, ids: c.w.map((p) => p.id), n: c.o.neg ? -c.m : Math.abs(c.m), e: c.o.e[Math.abs(c.m) === 1 ? 0 : 1], fix: c.o.fix ? 1 : 0 }); };
    const max = Math.min(11, 7 + Math.floor(n / 2)); C.filter((c) => c.o.fix).forEach(nimm);
    while (out.length < max && C.length) { const s = shuffle(C).map((c) => [c.w.reduce((a, p) => a + got.get(p), 0) / c.w.length + rnd() * 1.6, c]).sort((a, b) => a[0] - b[0]); nimm(s[0][1]); }
    const leer = L.filter((p) => !got.get(p)); if (leer.length && leer.length < n) { leer.forEach((p) => p.stars++); out.push({ name: 'Trostpreis', why: 'in keiner einzigen Sache aufgefallen', ids: leer.map((p) => p.id), n: 0, e: '' }); }
    return [...shuffle(out.filter((b) => !b.fix)), ...out.filter((b) => b.fix)].map((b) => ({ ...b, text: line('orden') }));
  }
  /** Zahlen der Partie für die ewige Rangliste. Bots zählen nicht, und allein zählt es auch nicht */
  ergebnis(rank) {
    const G = this.G, L = G.people.filter((p) => !p.npc); if (L.length < 2 || G.nur) return null; const t = Date.now(), d = new Date(t - 6 * 3600e3), z = (n) => String(n).padStart(2, '0');
    return { id: t.toString(36) + Math.random().toString(36).slice(2, 12).padEnd(10, '0'), t, tag: `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`, runden: G.opts.rounds, n: rank.length, team: G.players.some((u) => u.team), p: L.map((h) => { const u = this.unit(h.id), s = u.st, w = this.ps[h.id] || {}, x = this.extrem(u); return { n: h.name, l: h.look, pl: rank.indexOf(u.id) + 1, s: { tode: u.deaths, opfer: u.kills, sterne: u.stars, mini: u.wins, letzte: s.letzt, verlust: s.verlust, einsen: s.pech, fallen: s.fallen, zeit: s.zeit, emotes: s.emotes, bettler: s.bettler, ...w, tief: x.tief, hoch: x.hoch, reich: u.coins }, art: x.art }; }) };
  }
  async finish() {
    const G = this.G, bonus = G.opts.bonus && !G.nur ? this.orden() : []; G.phase = 'end'; const rank = this.rank().map((p) => p.id), N = (id) => this.P(id).name;
    let buch = null; try { buch = this.io.ende?.(this.ergebnis(rank)) || null; } catch (e) { console.error(e); } await this.emit({ t: 'end', bonus, rank, buch, text: { an: line('finale'), urteil: line('urteil'), weg: rank.slice(1).map((id) => line('weg', N(id))), zwei: line('letzte2'), krone: line('krone', N(rank[0])) } }); this.io.cast({ t: 'aus' });
  }
}
