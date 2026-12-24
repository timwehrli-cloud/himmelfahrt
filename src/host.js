// Spielleitung: läuft nur auf dem Gerät, das den Raum eröffnet hat, und entscheidet alles.
import { RULES as Q, ITEMS, ITEM_POOL, FATES, MINIS, line, obituary, BOTNAMES, CHARS } from './data.js';
import { NODES, START, STAR_SPOTS, CANNONS, PREV, dist } from './board.js';
import { SIMS } from './sim.js';

const rnd = Math.random, pick = (a) => a[Math.floor(rnd() * a.length)];
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const STOP = Symbol('stop');

export class Host {
  /** io: {cast(msg), fast(msg), play(ev):Promise, wait(ms):Promise} */
  constructor(io) {
    this.io = io; this.asks = new Map(); this.askN = 0; this.inputs = {}; this.sim = null; this.run = 0; this.bag = [];
    this.G = { phase: 'lobby', mode: 'online', opts: { rounds: 8, blood: 2, bonus: true }, players: [], round: 0, order: [], turn: null, star: -1, traps: [], loot: [], graves: [], final: false };
  }
  // ---------- Lobby ----------
  P(id) { return this.G.players.find((p) => p.id === id); }
  sync() { this.io.cast({ t: 'state', s: this.G }); }
  join(id, name, bot = false, local = false) {
    const old = this.P(id);
    if (old) { old.on = true; old.bot = false; if (name) old.name = name; this.sync(); return old; }
    if (this.G.phase !== 'lobby') return null;
    if (this.G.players.length >= Q.maxPlayers) return null;
    const free = CHARS.map((_, i) => i).filter((i) => !this.G.players.some((p) => p.ch === i));
    const slot = [0, 1, 2, 3, 4, 5, 6, 7].find((i) => !this.G.players.some((p) => p.slot === i));
    const p = { id, name: (name || 'Namenlos').slice(0, 12), ch: bot ? pick(free) : free[0], slot, bot, npc: bot, local, on: true, hp: Q.maxHp, coins: Q.startCoins, stars: 0, items: [], pos: START, armor: false, deaths: 0, kills: 0, wins: 0 };
    this.G.players.push(p); this.sync(); return p;
  }
  addBot() { const used = this.G.players.map((p) => p.name); return this.join('bot' + ++this.askN + Date.now() % 1000, pick(BOTNAMES.filter((n) => !used.includes(n))), true); }
  leave(id) {
    const p = this.P(id); if (!p) return;
    if (this.G.phase === 'lobby') this.G.players = this.G.players.filter((q) => q.id !== id);
    else { p.on = false; p.bot = true; for (const a of this.asks.values()) if (a.who.includes(id)) this.answer(id, a.id, this.botAnswer(p, a)); }
    this.sync();
  }
  setChar(id, ch) { const p = this.P(id); if (p && this.G.phase === 'lobby' && CHARS[ch] && !this.G.players.some((q) => q.ch === ch && q.id !== id)) { p.ch = ch; this.sync(); } }
  setName(id, n) { const p = this.P(id); if (p) { p.name = (String(n || '').trim() || 'Namenlos').slice(0, 12); this.sync(); } }
  // ---------- Ablauf ----------
  async emit(ev) { const r = this.run; ev.s = JSON.parse(JSON.stringify(this.G)); this.io.cast(ev); await this.io.play(ev); if (r !== this.run) throw STOP; }
  async start() {
    const G = this.G; const r = ++this.run;
    G.players.forEach((p) => Object.assign(p, { hp: Q.maxHp, coins: Q.startCoins, stars: 0, items: [], pos: START, armor: false, deaths: 0, kills: 0, wins: 0 }));
    Object.assign(G, { phase: 'board', round: 0, traps: [], loot: [], graves: [], final: false, turn: null, star: pick(STAR_SPOTS.slice(1)) });
    try { await this.game(); } catch (e) { if (e !== STOP) throw e; } finally { if (r === this.run) this.sim = null; }
  }
  toLobby() {
    this.run++; this.sim = null; this.asks.clear();
    const G = this.G; G.phase = 'lobby'; G.players = G.players.filter((p) => p.on || p.npc); G.players.forEach((p) => { if (!p.npc) p.bot = false; }); this.sync();
  }
  async game() {
    const G = this.G, vals = shuffle([...Array(Q.die)].map((_, i) => i + 1)).slice(0, G.players.length);
    const rolls = G.players.map((p, i) => ({ id: p.id, v: vals[i] })).sort((a, b) => b.v - a.v);
    G.order = rolls.map((r) => r.id);
    await this.emit({ t: 'intro', text: line('welcome', '') });
    await this.emit({ t: 'order', rolls });
    for (G.round = 1; G.round <= G.opts.rounds; G.round++) {
      G.final = G.opts.rounds > 3 && G.round > G.opts.rounds - 2;
      G.phase = 'board';
      await this.emit({ t: 'round', final: G.final && G.round === G.opts.rounds - 1, text: line('final', '') });
      for (const id of [...G.order]) await this.turn(this.P(id));
      G.turn = null;
      await this.mini();
    }
    await this.finish();
  }
  async turn(p) {
    const G = this.G; G.turn = p.id; p.dead = false;
    await this.emit({ t: 'turn', p: p.id, text: line('turn', p.name) });
    const mod = { dice: 1, fix: 0, saw: false };
    for (let used = false; ;) {
      const opts = [{ id: 'roll', label: 'Würfeln', icon: 'dice' }];
      if (!used) p.items.forEach((it, i) => opts.push({ id: 'i' + i, item: it, label: ITEMS[it].name, sub: ITEMS[it].txt, icon: it }));
      const a = await this.ask([p], 'main', 'Du bist dran', opts);
      if (a === 'roll') break;
      const it = p.items[+a.slice(1)];
      if (it && await this.useItem(p, it, mod)) used = true;
      if (p.dead) return;
    }
    const vals = mod.fix ? [mod.fix] : [...Array(mod.dice)].map(() => 1 + Math.floor(rnd() * Q.die));
    const total = vals.reduce((x, y) => x + y, 0);
    await this.emit({ t: 'roll', p: p.id, vals, total });
    await this.move(p, total, mod);
  }
  async move(p, steps, mod) {
    const G = this.G;
    while (steps > 0) {
      const n = NODES[p.pos]; let to = n.next[0];
      if (n.next.length > 1) {
        const opts = n.next.map((m) => ({ id: 'n' + m, node: m, label: this.where(m), sub: `${dist(m, G.star) + 1} Felder bis zum Stern`, icon: 'arrow', dir: Math.atan2(NODES[m].x - n.x, -(NODES[m].z - n.z)) }));
        to = +(await this.ask([p], 'branch', `Wohin? Noch ${steps}`, opts)).slice(1);
      }
      p.pos = to; steps--;
      await this.emit({ t: 'step', p: p.id, to, left: steps });
      const lo = G.loot.filter((l) => l.n === to);
      if (lo.length) { G.loot = G.loot.filter((l) => l.n !== to); const c = lo.reduce((a, l) => a + l.c, 0); await this.coins(p, c, 'Leichenfledderei'); }
      if (mod.saw) for (const q of G.players) if (q !== p && q.pos === to) await this.hurt(q, 5, 'saege', p);
      const tr = G.traps.find((x) => x.n === to && x.by !== p.id);
      if (tr) { G.traps = G.traps.filter((x) => x !== tr); await this.emit({ t: 'snap!', p: p.id }); await this.hurt(p, 5, 'falle', this.P(tr.by)); return; }
      if (to === G.star) await this.starOffer(p);
      if (NODES[to].type === 'start') { await this.coins(p, 5, 'Grundeinkommen'); await this.heal(p, 3); }
      if (NODES[to].type === 'shop' ) await this.shop(p);
    }
    await this.land(p);
  }
  where(n) { let x = n; while (NODES[x].bridge) x = NODES[x].next[0]; return ['Empfang', 'Pilzwald', 'Friedhof', 'Kristallsee', 'Metzgerei', 'Vulkan', 'Kreisel'][NODES[x].isle]; }
  async land(p) {
    const G = this.G, type = NODES[p.pos].type, k = G.final ? 2 : 1;
    for (const q of G.players) if (q !== p && q.pos === p.pos && type !== 'start') { await this.emit({ t: 'bump', p: p.id, q: q.id }); await this.hurt(q, Q.bump, 'bump', p); }
    if (type === 'coin') await this.coins(p, Q.coin * k);
    else if (type === 'loss') await this.coins(p, -Q.loss * k);
    else if (type === 'heart') await this.heal(p, Q.heart);
    else if (type === 'trap') { await this.emit({ t: 'spikes', p: p.id }); await this.hurt(p, Q.trap, 'trap'); }
    else if (type === 'item') await this.gain(p, pick(ITEM_POOL));
    else if (type === 'event') await this.fate(p);
    else if (type === 'cannon') { const to = pick(CANNONS.filter((c) => c !== p.pos)); p.pos = to; await this.emit({ t: 'cannon', p: p.id, to }); await this.hurt(p, 1, 'cannon'); }
  }
  // ---------- Bausteine ----------
  async coins(p, d, why = '') { d = Math.max(-p.coins, d); p.coins += d; await this.emit({ t: 'coins', p: p.id, d, why }); return d; }
  async heal(p, d) { d = Math.min(d, Q.maxHp - p.hp); if (d <= 0) return; p.hp += d; await this.emit({ t: 'heal', p: p.id, d }); }
  async gain(p, it) {
    if (p.items.length >= Q.maxItems) { await this.emit({ t: 'full', p: p.id, item: it }); return this.coins(p, 3, 'Pfand'); }
    p.items.push(it); await this.emit({ t: 'gain', p: p.id, item: it });
  }
  async hurt(p, d, why, by = null) {
    if (p.armor) { p.armor = false; return this.emit({ t: 'block', p: p.id }); }
    p.hp = Math.max(0, p.hp - d); await this.emit({ t: 'hurt', p: p.id, d, why });
    if (p.hp <= 0) await this.die(p, why, by);
  }
  async die(p, why, by) {
    const G = this.G, lost = Math.ceil(p.coins * Q.deathShare), heir = by && by !== p ? Math.floor(lost / 2) : 0, node = p.pos;
    p.coins -= lost; p.deaths++; p.dead = true;
    if (heir) by.coins += heir;
    if (by && by !== p) by.kills++;
    if (lost - heir > 0) G.loot.push({ n: node, c: lost - heir });
    G.graves.push({ n: node, name: p.name }); if (G.graves.length > 12) G.graves.shift();
    p.hp = Q.maxHp; p.pos = START;
    await this.emit({ t: 'die', why, p: p.id, by: by && by !== p ? by.id : null, node, lost, heir, ad: obituary(why, p.name) });
  }
  rank() { return [...this.G.players].sort((a, b) => b.stars - a.stars || b.coins - a.coins || b.hp - a.hp); }
  async starOffer(p) {
    const G = this.G;
    if (p.coins < Q.starPrice) return this.emit({ t: 'say', text: line('noStar', p.name), at: G.star });
    const a = await this.ask([p], 'star', `Ein Stern für ${Q.starPrice} Münzen?`, [{ id: 'y', label: 'Kaufen', icon: 'star' }, { id: 'n', label: 'Weitergehen', icon: 'arrow' }]);
    if (a !== 'y') return;
    p.coins -= Q.starPrice; p.stars++;
    await this.emit({ t: 'star', p: p.id, text: line('star', p.name) }); await this.moveStar();
  }
  async moveStar() { const G = this.G; G.star = pick(STAR_SPOTS.filter((n) => NODES[n].isle !== NODES[G.star].isle)); await this.emit({ t: 'starMove' }); }
  async shop(p) {
    const goods = []; while (goods.length < 3) { const x = pick(Object.keys(ITEMS)); if (!goods.includes(x)) goods.push(x); }
    if (p.items.length >= Q.maxItems || !goods.some((g) => ITEMS[g].cost <= p.coins)) return;
    const opts = goods.map((g) => ({ id: g, item: g, label: ITEMS[g].name, sub: ITEMS[g].txt, icon: g, cost: ITEMS[g].cost, dis: ITEMS[g].cost > p.coins }));
    const a = await this.ask([p], 'shop', 'Laden «Zum letzten Hemd»', [...opts, { id: 'no', label: 'Nichts kaufen', icon: 'arrow' }]);
    if (!ITEMS[a]) return;
    p.coins -= ITEMS[a].cost; await this.gain(p, a);
  }
  async useItem(p, it, mod) {
    const G = this.G, others = G.players.filter((q) => q !== p); let q = null;
    if (ITEMS[it].target) {
      const a = await this.ask([p], 'target', `${ITEMS[it].name}: Wen trifft es?`, [...others.map((o) => ({ id: o.id, who: o.id, label: o.name, sub: `${o.hp} Leben, ${o.coins} Münzen`, icon: it })), { id: 'no', label: 'Zurück', icon: 'arrow' }]);
      q = this.P(a); if (!q || q === p) return false;
    }
    if (it === 'zinken') {
      const a = await this.ask([p], 'dice', 'Welche Zahl?', [...Array(Q.die)].map((_, i) => ({ id: 'd' + (i + 1), label: String(i + 1) })));
      mod.fix = +a.slice(1);
    }
    p.items.splice(p.items.indexOf(it), 1);
    const show = (x = {}) => this.emit({ t: 'use', p: p.id, item: it, q: q?.id, ...x });
    if (it === 'doppel') { mod.dice = 2; await show(); }
    if (it === 'zinken') await show();
    if (it === 'saege') { mod.saw = true; await show(); }
    if (it === 'ruestung') { p.armor = true; await show(); }
    if (it === 'koffer') { await show(); await this.heal(p, 6); }
    if (it === 'falle') { G.traps.push({ n: p.pos, by: p.id }); await show(); }
    if (it === 'rakete') { await show(); const near = G.players.filter((o) => o !== q && o !== p && o.pos === q.pos && q.pos !== START); await this.hurt(q, 6, 'rakete', p); for (const o of near) await this.hurt(o, 2, 'rakete', p); }
    if (it === 'niere') { const c = Math.min(8, q.coins); q.coins -= c; p.coins += c; await show({ c }); await this.hurt(q, 3, 'niere', p); }
    if (it === 'sarg') { [p.pos, q.pos] = [q.pos, p.pos]; await show(); }
    if (it === 'klavier') { q = this.rank()[0]; await show(); await this.hurt(q, 6, 'klavier', p); }
    if (it === 'express') { p.pos = PREV[G.star][0]; await show(); }
    return true;
  }
  async fate(p) {
    const G = this.G, c = pick(FATES), f = c.fx, others = G.players.filter((q) => q !== p);
    let swap = null; if (f.swap) swap = pick(others);
    await this.emit({ t: 'fate', p: p.id, card: { t: c.t, d: swap ? c.d.replace('den Platz', `den Platz mit ${swap.name}`) : c.d } });
    if (f.coins) await this.coins(p, f.coins);
    if (f.collect) {
      let sum = 0;
      for (const q of others) { const x = f.collect > 0 ? Math.min(q.coins, f.collect) : -Math.min(p.coins, -f.collect); q.coins -= x; p.coins += x; sum += x; }
      await this.emit({ t: 'coins', p: p.id, d: sum, why: c.t });
    }
    if (f.poor) await this.coins([...G.players].sort((a, b) => a.coins - b.coins)[0], f.poor, 'Testament');
    if (f.armor) { p.armor = true; await this.emit({ t: 'use', p: p.id, item: 'ruestung' }); }
    if (f.item) await this.gain(p, pick(ITEM_POOL));
    if (f.star) await this.moveStar();
    if (swap) { [p.pos, swap.pos] = [swap.pos, p.pos]; await this.emit({ t: 'use', p: p.id, item: 'sarg', q: swap.id }); }
    if (f.tele) { p.pos = pick(NODES.filter((n) => n.i !== p.pos && n.i !== G.star && !n.bridge)).i; await this.emit({ t: 'cannon', p: p.id, to: p.pos, bird: true }); }
    if (f.hp > 0) await this.heal(p, f.hp);
    if (f.hp < 0) await this.hurt(p, -f.hp, 'event');
    if (f.all) for (const q of [...G.players]) await this.hurt(q, -f.all, 'klavier');
  }
  // ---------- Minispiel ----------
  async mini(force) {
    const G = this.G;
    if (!this.bag.length) this.bag = shuffle(Object.keys(MINIS));
    const id = force || this.bag.pop(), ids = G.players.map((p) => p.id);
    G.phase = 'mini'; G.mini = id;
    await this.emit({ t: 'mini', id, ids });
    await this.ask(G.players.filter((p) => !p.bot), 'ready', MINIS[id].name, [{ id: 'ok', label: 'Bereit', icon: 'check' }], 25);
    const r = this.run; this.inputs = {};
    await this.emit({ t: 'go', id, ids });
    const sim = new SIMS[id](ids, rnd); this.acc = 0; this.snapT = 0;
    await new Promise((ok) => { this.simDone = ok; this.sim = sim; });
    if (r !== this.run) throw STOP;
    this.sim = null;
    const groups = sim.ranking(); let place = 0; const rows = [], order = [];
    for (const g of groups) { for (const pid of shuffle(g)) { const p = this.P(pid), c = Q.rewards[place]; p.coins += c; if (place === 0) p.wins++; rows.push({ id: pid, place: place + 1, c, sc: sim.show(pid) }); order.push(pid); } place += g.length; }
    G.order = order; delete G.mini;
    await this.emit({ t: 'miniEnd', rows, id });
  }
  /** Wird bei jedem Bild aufgerufen */
  tick(dt) {
    const s = this.sim; if (!s) return;
    this.acc = Math.min(this.acc + dt, 0.25);
    while (this.acc >= 1 / 60 && !s.over) {
      this.acc -= 1 / 60;
      for (const p of this.G.players) if (p.bot) this.inputs[p.id] = s.botInput(p.id, 1 / 60);
      s.step(1 / 60, this.inputs);
      for (const k in this.inputs) if (this.inputs[k].hit) this.inputs[k].hit = 0;
    }
    if (s.ev.length) { const m = { t: 'fx', e: s.ev }; s.ev = []; this.io.cast(m); this.io.simFx?.(m); }
    const snap = s.snap(); this.io.simSnap?.(snap);
    this.snapT += dt; if (this.snapT > 1 / 24) { this.snapT = 0; this.io.fast({ t: 'sn', d: snap }); }
    if (s.over) { this.sim = null; this.simDone(); }
  }
  input(id, i) { const o = this.inputs[id] || (this.inputs[id] = { x: 0, y: 0, a: 0, hit: 0 }); const l = Math.hypot(i.x, i.y); o.x = l > 1 ? i.x / l : +i.x || 0; o.y = l > 1 ? i.y / l : +i.y || 0; o.a = i.a ? 1 : 0; if (i.n !== undefined && i.n !== o.n) { if (o.n !== undefined) o.hit = 1; o.n = i.n; } }
  // ---------- Fragen an Spieler ----------
  async ask(ps, kind, title, opts, ttl = 40) {
    const r = this.run, who = ps.map((p) => p.id), id = ++this.askN;
    if (!who.length) return this.io.wait(1500);
    const a = { id, who, kind, title, opts, ttl, got: {}, t: 'ask' };
    this.asks.set(id, a);
    const done = new Promise((ok) => { a.done = ok; });
    const msg = { t: 'ask', id, who, kind, title, opts, ttl, s: this.G }; this.cur = msg;
    this.io.cast(msg); this.io.play(msg);
    ps.forEach((p) => { if (p.bot) this.io.wait(900).then(() => this.answer(p.id, id, this.botAnswer(p, a))); });
    this.io.wait(ttl * 1000, true).then(() => { if (this.asks.has(id)) ps.forEach((p) => { if (!(p.id in a.got)) this.answer(p.id, id, this.botAnswer(p, a, true)); }); });
    await done; this.asks.delete(id); this.cur = null;
    if (r !== this.run) throw STOP;
    const end = { t: 'askEnd', id }; this.io.cast(end); this.io.play(end);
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
    if (a.kind === 'main') {
      if (lazy) return 'roll';
      const use = o.filter((x) => x.item && (x.item !== 'koffer' || p.hp <= 4) && (x.item !== 'ruestung' || !p.armor) && (x.item !== 'klavier' || this.rank()[0] !== p) && (x.item !== 'express' || p.coins >= Q.starPrice) && (x.item !== 'sarg' || this.rank()[0] !== p));
      return use.length && rnd() < 0.6 ? pick(use).id : 'roll';
    }
    if (a.kind === 'branch') return [...o].sort((x, y) => dist(x.node, G.star) - dist(y.node, G.star))[0].id;
    if (a.kind === 'star') return 'y';
    if (a.kind === 'shop') { const c = o.filter((x) => x.cost && !x.dis && p.coins - x.cost > 3); return !lazy && c.length && rnd() < 0.6 ? pick(c).id : 'no'; }
    if (a.kind === 'target') return lazy ? 'no' : (rnd() < 0.5 ? this.rank().find((q) => q !== p).id : pick(o.filter((x) => x.who)).id);
    if (a.kind === 'dice') { const d = dist(p.pos, G.star); return 'd' + (d >= 1 && d <= Q.die ? d : Q.die); }
    return o[0].id;
  }
  async finish() {
    const G = this.G, bonus = [];
    if (G.opts.bonus) for (const [k, name, why] of [['deaths', 'Organspender des Jahres', 'am häufigsten gestorben'], ['kills', 'Mitarbeiter des Monats', 'am meisten andere erledigt'], ['wins', 'Streber', 'am meisten Minispiele gewonnen']]) {
      const m = Math.max(...G.players.map((p) => p[k])); if (m > 0) { const w = G.players.filter((p) => p[k] === m); if (w.length < G.players.length) { w.forEach((p) => p.stars++); bonus.push({ name, why, ids: w.map((p) => p.id), n: m }); } }
    }
    G.phase = 'end';
    await this.emit({ t: 'end', bonus, rank: this.rank().map((p) => p.id) });
  }
}
