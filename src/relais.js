// Umweg für alle, bei denen keine direkte Verbindung zustande kommt (strenge Router, Mobilfunk, Firmennetz).
// Die Nachrichten laufen dann über den eigenen Server (server/) und, falls der nicht antwortet, über einen öffentlichen Vermittler (MQTT).
// Beide sehen nur verschlüsselte Daten: Host und Gast vereinbaren pro Verbindung einen eigenen Schlüssel (ECDH, AES-GCM).
import { SERVER } from './server.js';
const enc = new TextEncoder(), dec = new TextDecoder(), Q = new URLSearchParams(location.search), eig = Q.get('relais'), S = globalThis.crypto?.subtle, now = () => Date.now();
const eigen = Q.get('server') || (Q.get('peer') ? '' : SERVER), HAUS = eigen ? [{ u: eigen.replace(/^http/, 'ws').replace(/\/+$/, ''), g: 45, haus: true }] : [];
const WEGE = !S ? [] : [...HAUS, ...(eig ? [{ u: eig, g: 66 }] : Q.get('peer') ? [] : [{ u: 'wss://broker.hivemq.com:8884/mqtt', g: 66 }, { u: 'wss://broker.emqx.io:8084/mqtt', g: 130 }])];
const hex = (b) => [...b].map((x) => x.toString(16).padStart(2, '0')).join(''), b64 = (b) => btoa(String.fromCharCode(...b)), un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), rand = (n) => crypto.getRandomValues(new Uint8Array(n));
const thema = async (code) => 'hf1/h/' + hex(new Uint8Array(await S.digest('SHA-256', enc.encode('himmelfahrt|' + code)))).slice(0, 40), KURVE = { name: 'ECDH', namedCurve: 'P-256' };
const paar = async () => { const K = await S.generateKey(KURVE, false, ['deriveKey']); return { k: K.privateKey, p: b64(new Uint8Array(await S.exportKey('raw', K.publicKey))) }; }, schluessel = async (mein, p) => S.deriveKey({ name: 'ECDH', public: await S.importKey('raw', un64(p), KURVE, false, []) }, mein, { name: 'AES-GCM', length: 128 }, false, ['encrypt', 'decrypt']);
const zip = typeof CompressionStream !== 'undefined' && typeof DecompressionStream !== 'undefined', flow = async (b, s) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(s)).arrayBuffer()), pack = (b) => flow(b, new CompressionStream('deflate')), entpack = (b) => flow(b, new DecompressionStream('deflate'));
export const umwegDa = () => WEGE.length > 0, hausDa = () => S && HAUS.length > 0;

/** Eine Leitung zum Vermittler: kleinster nötiger Teil von MQTT 3.1.1, ohne Quittungen */
class Draht {
  constructor(w, topic, auf, rein, raum) { Object.assign(this, { w, topic, auf, rein, raum, da: false, wt: 1200 }); this.start(); }
  start() {
    if (this.tot) return; const H = this.w.haus; let ws; try { ws = H ? new WebSocket(`${this.w.u}/raum/${this.raum}?ich=${encodeURIComponent(this.topic)}`) : new WebSocket(this.w.u, 'mqtt'); } catch { return; } this.ws = ws; ws.binaryType = 'arraybuffer'; this.buf = new Uint8Array(0);
    ws.onopen = () => this.paket(0x10, this.str('MQTT'), new Uint8Array([4, 2, 0, 60]), this.str('hf' + hex(rand(9)))); ws.onmessage = (e) => { if (this.ws === ws) this.lies(new Uint8Array(e.data)); };
    if (H) { ws.onopen = () => { this.da = this.war = true; this.wt = 1200; clearInterval(this.pi); this.pi = setInterval(() => ws.readyState === 1 && ws.send('ping'), 25000); this.auf?.(this); }; ws.onmessage = (e) => { if (this.ws === ws && typeof e.data !== 'string') this.rein(new Uint8Array(e.data), this); }; }
    ws.onclose = () => { if (this.ws !== ws) return; this.da = false; clearInterval(this.pi); if (!this.tot) this.to = setTimeout(() => this.start(), (this.wt = Math.min(30000, this.wt * 1.7))); };
  }
  str(s) { const b = enc.encode(s), o = new Uint8Array(b.length + 2); o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2); return o; }
  paket(h, ...T) { let n = T.reduce((a, t) => a + t.length, 0); const L = []; let r = n; do { let d = r % 128; r = Math.floor(r / 128); if (r) d |= 128; L.push(d); } while (r); const o = new Uint8Array(1 + L.length + n); o[0] = h; o.set(L, 1); n = 1 + L.length; for (const t of T) { o.set(t, n); n += t.length; } if (this.ws.readyState === 1) this.ws.send(o); }
  lies(a) {
    if (this.buf.length) { const c = new Uint8Array(this.buf.length + a.length); c.set(this.buf); c.set(a, this.buf.length); a = c; }
    for (;;) {
      let L = 0, m = 1, i = 1, b = 128; while (b & 128) { if (i >= a.length || i > 4) { this.buf = a; return; } b = a[i++]; L += (b & 127) * m; m *= 128; } if (a.length < i + L) { this.buf = a; return; } const typ = a[0] >> 4, p = a.slice(i, i + L); a = a.subarray(i + L);
      if (typ === 2 && p[1] === 0) this.paket(0x82, new Uint8Array([0, 1]), this.str(this.topic), new Uint8Array([0]));
      if (typ === 9) { this.da = this.war = true; this.wt = 1200; clearInterval(this.pi); this.pi = setInterval(() => this.paket(0xc0), 25000); this.auf?.(this); }
      if (typ === 3) this.rein(p.subarray(2 + p[0] * 256 + p[1]), this);
    }
  }
  pub(topic, b) { if (!this.da) return; if (!this.w.haus) { this.paket(0x30, this.str(topic), b); return; } if (this.ws.readyState !== 1) return; const z = enc.encode(topic), o = new Uint8Array(1 + z.length + b.length); o[0] = z.length; o.set(z, 1); o.set(b, 1 + z.length); this.ws.send(o); }
  zu() { this.tot = true; this.da = false; clearTimeout(this.to); clearInterval(this.pi); try { this.ws.close(); } catch { /* egal */ } }
}

/** Verhält sich wie eine PeerJS-Verbindung: on, send, close, open */
class Leitung {
  constructor(d, ziel, id, key, seite, z) { Object.assign(this, { d, ziel, id, key, seite, z, open: false, relais: true, gap: d.w.g, H: {}, ns: 1, nr: 0, seit: now(), seen: now(), qo: Promise.resolve(), qi: Promise.resolve() }); }
  on(e, f) { (this.H[e] ||= []).push(f); return this; } ruf(e, x) { (this.H[e] || []).forEach((f) => f(x)); }
  get dataChannel() { return { bufferedAmount: this.d.ws?.bufferedAmount || 0 }; }
  iv(seite, n) { const v = new Uint8Array(12); v[0] = seite; new DataView(v.buffer).setUint32(8, n); return v; }
  send(m) {
    if (!this.open && !m._) return;
    this.qo = this.qo.then(async () => { let b = enc.encode(JSON.stringify(m)), f = 0; if (this.z && b.length > 700) { b = await pack(b); f = 1; } const p = new Uint8Array(b.length + 1); p[0] = f; p.set(b, 1); const n = this.ns++, c = new Uint8Array(await S.encrypt({ name: 'AES-GCM', iv: this.iv(this.seite, n) }, await this.key, p)), o = new Uint8Array(21 + c.length); o[0] = 1; o.set(this.id, 1); new DataView(o.buffer).setUint32(17, n); o.set(c, 21); this.d.pub(this.ziel, o); }).catch(() => {});
  }
  rein(o) {
    this.qi = this.qi.then(async () => { const n = new DataView(o.buffer, o.byteOffset).getUint32(17); if (n <= this.nr) return; const p = new Uint8Array(await S.decrypt({ name: 'AES-GCM', iv: this.iv(1 - this.seite, n) }, await this.key, o.subarray(21))); this.nr = n; const b = p[0] ? await entpack(p.subarray(1)) : p.subarray(1); this.seen = now(); this.emp?.(JSON.parse(dec.decode(b))); }).catch((e) => { if (e?.name !== 'OperationError') console.warn(e); });
  }
  close() { if (this.weg) return; this.weg = true; this.send({ _: 'bye' }); const war = this.open; this.open = false; if (this.seite) this.qo.then(() => this.d.zu()); if (war) this.ruf('close'); }
}

export class RelaisHost {
  constructor(code, neu) { this.L = new Map(); this.D = []; if (umwegDa()) this.los(code, neu).catch(() => {}); }
  async los(code, neu) {
    const T = await thema(code), K = await paar(); this.D = WEGE.map((w) => new Draht(w, T, null, (o, d) => this.rein(o, d, K, neu), T.slice(6)));
    setInterval(() => { for (const [k, c] of this.L) { if (c.weg || (!c.open && now() - c.seit > 25000)) this.L.delete(k); else if (c.open && now() - c.seen > 20000 && !document.hidden) c.close(); } }, 5000);
  }
  /** Ist mindestens ein Vermittler erreichbar? */
  async bereit(ms) { const t = now(); while (now() - t < ms) { if (this.D.some((d) => d.da)) return true; await new Promise((r) => setTimeout(r, 150)); } return false; }
  rein(o, d, K, neu) {
    if (o[0] === 1) { this.L.get(d.w.u + hex(o.subarray(1, 17)))?.rein(o); return; } let m; try { m = JSON.parse(dec.decode(o.subarray(1))); } catch { return; } if (!/^[0-9a-f]{32}$/.test(m?.r) || typeof m.p !== 'string' || m.p.length > 120) return;
    const k = d.w.u + m.r; if (!this.L.has(k)) { if (this.L.size > 60) return; const c = new Leitung(d, 'hf1/c/' + m.r, Uint8Array.from(m.r.match(/../g), (x) => parseInt(x, 16)), schluessel(K.k, m.p), 0, !!(zip && m.z)); c.key.catch(() => {}); this.L.set(k, c);
      c.emp = (x) => { if (x._ === 'meta') { if (!c.metadata) { c.metadata = x.d; neu(c); c.open = true; c.ruf('open'); } c.send({ _: 'ok' }); return; } if (x._ === 'bye') { c.weg = true; if (c.open) { c.open = false; c.ruf('close'); } return; } if (!c.open) return; if (x.t === 'ping') c.send({ _: 'pong' }); c.ruf('data', x); }; }
    d.pub('hf1/c/' + m.r, new Uint8Array([0, ...enc.encode(JSON.stringify({ p: K.p, z: zip ? 1 : 0 }))]));
  }
}

export class RelaisGast {
  /** Sucht den Raum bei allen Vermittlern zugleich. Ergebnis: Leitung oder nichts */
  suche(code, ms) {
    return new Promise((ok) => {
      if (!umwegDa()) { ok(null); return; } const id = rand(16), r = hex(id); let fertig = false; this.ende = () => { if (fertig) return; fertig = true; clearTimeout(this.to); clearInterval(this.iv); this.D?.forEach((d) => d.zu()); ok(null); }; this.to = setTimeout(this.ende, ms); this.kurz = (n) => { if (fertig) return; clearTimeout(this.to); this.to = setTimeout(this.ende, n); };
      Promise.all([thema(code), paar()]).then(([T, K]) => {
        if (fertig) return; const hi = new Uint8Array([0, ...enc.encode(JSON.stringify({ r, p: K.p, z: zip ? 1 : 0 }))]), ruf = (d) => d.pub(T, hi); let c = null;
        this.D = WEGE.map((w) => new Draht(w, 'hf1/c/' + r, ruf, (o, d) => { if (o[0] === 1) { if (c?.d === d) c.rein(o); return; } if (fertig) return; let m; try { m = JSON.parse(dec.decode(o.subarray(1))); } catch { return; } if (typeof m?.p !== 'string') return; if (w !== WEGE[0] && !d.frei) { if (!d.wart) d.wart = setTimeout(() => { d.frei = true; d.rein(o, d); }, 1500); return; } fertig = true; clearTimeout(this.to); clearInterval(this.iv); c = new Leitung(d, T, id, schluessel(K.k, m.p), 1, !!(zip && m.z)); c.key.catch(() => {}); d.auf = null; this.D.forEach((q) => q !== d && q.zu()); ok(c); }, T.slice(6)));
        this.iv = setInterval(() => this.D.forEach(ruf), 1300);
      }, () => this.ende());
    });
  }
  /** Stellt sich beim Host vor und wartet auf sein Ja */
  static melde(c, meta) {
    return new Promise((ok, no) => {
      const sag = () => c.send({ _: 'meta', d: meta }), iv = setInterval(sag, 1600), to = setTimeout(() => { clearInterval(iv); c.close(); no(new Error('timeout')); }, 8000); let w = 0;
      c.emp = (x) => { if (x._ === 'ok') { if (c.open || c.weg) return; clearInterval(iv); clearTimeout(to); c.open = true; w = setInterval(() => { if (c.weg) clearInterval(w); else if (now() - c.seen > 13000) { clearInterval(w); c.close(); } }, 1000); ok(c); return; } if (x._ === 'bye') { clearInterval(w); c.close(); return; } if (x._) return; c.frueh ? c.frueh.push(x) : c.ruf('data', x); }; sag();
    });
  }
}
