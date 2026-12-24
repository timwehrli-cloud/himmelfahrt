// Verbindung zwischen den Geräten (WebRTC über PeerJS, ohne eigenen Server)
import { Peer } from 'peerjs';
const PRE = 'himmelfahrt-v1-', ABC = 'BCDFGHJKLMNPRSTVWXZ';
const q = new URLSearchParams(location.search), local = q.get('peer'); // ?peer=localhost:9000 zum Testen
const opt = () => (local ? { host: local.split(':')[0], port: +local.split(':')[1], path: '/', secure: false, config: { iceServers: [] } } : {});
export const newCode = () => [...Array(4)].map(() => ABC[Math.floor(Math.random() * ABC.length)]).join('');

export class HostNet {
  constructor(h) { this.h = h; this.c = new Map(); this.code = ''; setInterval(() => { const n = Date.now(); for (const [id, x] of this.c) if (n - x.seen > 14000 && !document.hidden) this.drop(id, x); }, 3000); }
  open(tries = 4) {
    return new Promise((ok, no) => {
      const code = newCode(), p = new Peer(PRE + code, opt()); let done = false; const to = setTimeout(() => { if (!done) { done = true; p.destroy(); no(new Error('timeout')); } }, 12000);
      p.on('open', () => { if (done) return; done = true; clearTimeout(to); this.peer = p; this.code = code; ok(code); });
      p.on('error', (e) => { if (done) return; done = true; clearTimeout(to); p.destroy(); if (e.type === 'unavailable-id' && tries) this.open(tries - 1).then(ok, no); else no(e); });
      p.on('disconnected', () => { if (!p.destroyed) setTimeout(() => { try { p.reconnect(); } catch { /* egal */ } }, 1500); });
      p.on('connection', (c) => this.conn(c));
    });
  }
  conn(c) {
    const { token, kind, name, look } = c.metadata || {}; if (typeof token !== 'string' || token === 'host') return c.close(); const id = token.slice(0, 24);
    c.on('open', () => { let x = this.c.get(id); if (!x) this.c.set(id, (x = { seen: Date.now() })); const old = x[kind]; x[kind] = c; x.seen = Date.now(); if (old && old !== c) { try { old.close(); } catch { /* egal */ } } if (kind === 'ctl') this.h.join(id, String(name || ''), look); });
    c.on('data', (m) => { const x = this.c.get(id); if (x) x.seen = Date.now(); if (m && m.t !== 'ping') this.h.msg(id, m); });
    c.on('close', () => { const x = this.c.get(id); if (kind === 'ctl' && x && x.ctl === c) this.drop(id, x); });
  }
  drop(id, x) { this.c.delete(id); for (const k of ['ctl', 'rt']) try { x[k]?.close(); } catch { /* egal */ } this.h.leave(id); }
  to(id, m) { const x = this.c.get(id); if (x?.ctl?.open) x.ctl.send(m); }
  cast(m) { for (const x of this.c.values()) if (x.ctl?.open) x.ctl.send(m); }
  fast(m) { for (const x of this.c.values()) { const d = x.rt?.open ? x.rt : x.ctl; if (d?.open && (d.dataChannel?.bufferedAmount || 0) < 60000) d.send(m); } }
}
export class ClientNet {
  constructor(h) { this.h = h; this.dead = false; }
  /** Beitreten. Klappt es nicht auf Anhieb (träges Netz), folgt ein zweiter Versuch von selbst */
  async join(...a) { try { return await this.versuch(...a); } catch (e) { if (this.quit || e.type === 'peer-unavailable') throw e; try { this.peer?.destroy(); } catch { /* egal */ } await new Promise((r) => setTimeout(r, 1700)); return this.versuch(...a); } }
  versuch(code, name, token, look = this.look) {
    this.code = code; this.name = name; this.token = token; this.look = look; this.ok = false;
    return new Promise((ok, no) => {
      const fail = (e) => { if (!this.ok) no(e); }; const to = setTimeout(() => fail(new Error('timeout')), 14000);
      const p = (this.peer = new Peer(opt())); p.on('error', (e) => { clearTimeout(to); if (this.ok) this.lost(); else fail(e); });
      p.on('open', () => { const c = p.connect(PRE + code, { reliable: true, serialization: 'json', metadata: { token, name, look, kind: 'ctl' } }); c.on('open', () => { clearTimeout(to); this.ctl = c; this.ok = true; this.dead = false; const r = p.connect(PRE + code, { reliable: false, serialization: 'json', metadata: { token, kind: 'rt' } }); r.on('open', () => (this.rt = r)); r.on('data', (m) => this.h.msg(m)); clearInterval(this.pi); this.pi = setInterval(() => c.open && c.send({ t: 'ping' }), 3000); ok(); }); c.on('data', (m) => this.h.msg(m)); c.on('close', () => { if (this.ctl === c) this.lost(); }); });
    });
  }
  lost() { if (this.dead || this.quit) return; this.dead = true; clearInterval(this.pi); this.rt = null; this.h.lost(); this.retry(); }
  async retry() { while (this.dead && !this.quit) { await new Promise((r) => setTimeout(r, 2000)); try { this.peer?.destroy(); } catch { /* egal */ } try { await this.versuch(this.code, this.name, this.token); this.h.back(); return; } catch { this.dead = true; } } }
  send(m) { if (this.ctl?.open) this.ctl.send(m); }
  fast(m) { const d = this.rt?.open ? this.rt : this.ctl; if (d?.open) d.send(m); }
}
