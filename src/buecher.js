// Die Bücher der ewigen Rangliste auf diesem Gerät. Jede Freundesrunde hat eines. Das Original liegt auf dem Server, hier liegt eine Abschrift, damit es auch ohne Netz weitergeht
import { leer, mach } from '../server/src/buch.js'; import { SERVER } from './server.js';
const Q = new URLSearchParams(location.search), WEB = (Q.get('server') || (Q.has('peer') ? '' : SERVER)).replace(/^ws/, 'http').replace(/\/+$/, ''), KEY = Q.has('test') ? 'hf-buecher-t' : 'hf-buecher', GUT = /^[0-9a-f]{32}$/;
export class Buecher {
  constructor(neu) { this.neu = neu; this.M = {}; this.sendet = {}; this.offen = {}; try { for (const [k, v] of Object.entries(JSON.parse(localStorage.getItem(KEY)) || {})) if (GUT.test(k) && v?.b?.p) this.M[k] = { b: { ...leer(), ...v.b }, t: +v.t || 0, w: Array.isArray(v.w) ? v.w : [] }; } catch { /* egal */ } addEventListener('online', () => this.alle()); this.alle(); }
  sichern() { const L = Object.entries(this.M).sort((a, b) => b[1].t - a[1].t); L.slice(8).forEach(([k, v]) => { if (!v.w.length) delete this.M[k]; }); try { localStorage.setItem(KEY, JSON.stringify(this.M)); } catch { /* Speicher voll oder gesperrt */ } }
  /** Bekannte Runden, zuletzt benutzte zuerst */
  liste(alle = false) { return Object.entries(this.M).filter(([, v]) => alle || v.b.sp).sort((a, b) => b[1].t - a[1].t).map(([id, v]) => ({ id, n: v.b.n || 'Runde ohne Namen', b: v.b })); }
  get(id) { return this.M[id]?.b || null; }
  anlegen(name) { const id = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''); this.M[id] = { b: leer(name), t: Date.now(), w: [] }; this.sichern(); return id; }
  nutze(id) { if (this.M[id]) { this.M[id].t = Date.now(); this.sichern(); } }
  /** Leere Runde wieder vergessen, oder eine ganze von diesem Gerät nehmen */
  vergiss(id) { delete this.M[id]; this.sichern(); }
  /** Stand vom Host oder vom Server übernehmen. Was hier noch in der Warteschlange liegt, kommt obendrauf */
  merke(id, b, t) { if (!GUT.test(id || '') || !b?.p) return null; const v = (this.M[id] ||= { b: leer(), t: 0, w: [] }), a = { ...(b.kurz ? v.b.a : {}), ...b.a }; v.b = { ...leer(), ...structuredClone(b), a }; delete v.b.kurz; if (b.kurz && !v.b.ids.length) v.b.ids = []; for (const m of v.w) mach(v.b, m); if (t) v.t = t; this.sichern(); this.neu?.(id, v.b); return v.b; }
  /** Schlanke Fassung zum Verschicken: nur die letzten Abende */
  kurz(id) { const b = this.get(id); return b && { ...b, kurz: 1, ids: b.ids.slice(-20), a: Object.fromEntries(Object.entries(b.a).sort((x, y) => (x[0] < y[0] ? 1 : -1)).slice(0, 10)) }; }
  async frag(id, m) { const c = new AbortController(), T = setTimeout(() => c.abort(), 9000); try { const r = await fetch(`${WEB}/buch/${id}`, { method: m ? 'POST' : 'GET', body: m ? JSON.stringify(m) : undefined, signal: c.signal, cache: 'no-store' }); return { ok: r.ok, st: r.status, b: r.ok ? await r.json() : null }; } catch { return { ok: false, st: 0 }; } finally { clearTimeout(T); } }
  /** Neuesten Stand holen. Liefert false, wenn der Server nicht antwortet */
  async hol(id) { if (!WEB) return true; await this.schick(id); const v = this.M[id]; if (v?.w.length) return false; const r = await this.frag(id); if (r.ok && r.b) this.merke(id, r.b); return r.ok; }
  /** Etwas ins Buch schreiben: hier sofort, auf dem Server so bald wie möglich. null, wenn es nicht zählt */
  tu(id, m) { const v = this.M[id]; if (!v) return null; const r = mach(v.b, m); if (r === null) return null; if (WEB) { if (m.was === 'spiel' && !m.name) m = { ...m, name: v.b.n }; v.w.push(m); } this.sichern(); this.neu?.(id, v.b); this.schick(id); return r; }
  async schick(id) {
    if (!WEB) return; if (this.sendet[id]) return this.sendet[id];
    return (this.sendet[id] = (async () => { const v = this.M[id]; while (v?.w.length) { const m = v.w[0], r = await this.frag(id, m); if (!r.ok && !(r.st >= 400 && r.st < 500)) { clearTimeout(this.offen[id]); this.offen[id] = setTimeout(() => this.schick(id), 60000); break; } v.w.shift(); if (r.ok) this.merke(id, r.b); else this.sichern(); } })().finally(() => { delete this.sendet[id]; }));
  }
  alle() { for (const id in this.M) if (this.M[id].w.length) this.schick(id); }
}
