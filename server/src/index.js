// Himmelfahrt-Server: reicht Nachrichten zwischen Host und Gästen weiter, falls sie keine direkte Verbindung finden.
// Der Inhalt ist verschlüsselt und wird nicht gespeichert. Ein Raum = ein Durable Object.
// Dazu die ewige Rangliste: ein Buch pro Freundesrunde, erreichbar nur mit dessen langer Kennung.
import { DurableObject } from 'cloudflare:workers'; import { leer, mach } from './buch.js';
const ERLAUBT = [/^https:\/\/timwehrli-cloud\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/], dec = new TextDecoder();

export class Raum extends DurableObject {
  constructor(ctx, env) { super(ctx, env); ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong')); }
  fetch(req) {
    const ich = new URL(req.url).searchParams.get('ich') || ''; if (!/^[\w/-]{4,80}$/.test(ich)) return new Response('Ohne Namen kein Einlass', { status: 400 }); if (this.ctx.getWebSockets().length >= 60) return new Response('Raum voll', { status: 503 });
    const [innen, aussen] = Object.values(new WebSocketPair()); this.ctx.acceptWebSocket(aussen, [ich]); return new Response(null, { status: 101, webSocket: innen });
  }
  /** Aufbau: 1 Byte Länge, Empfänger, Inhalt */
  webSocketMessage(ws, m) { if (typeof m === 'string') return; const a = new Uint8Array(m), n = a[0]; if (a.length < n + 2) return; for (const s of this.ctx.getWebSockets(dec.decode(a.subarray(1, 1 + n)))) try { s.send(a.slice(1 + n)); } catch { /* gerade weg */ } }
  webSocketClose(ws, code) { try { ws.close(code === 1006 || code === 1005 ? 1000 : code); } catch { /* schon zu */ } }
}

export class Buch extends DurableObject {
  async fetch(req) {
    let b = await this.ctx.storage.get('b'); if (req.method === 'GET') return Response.json(b || null); if (req.method !== 'POST') return new Response('Nein', { status: 405 }); const t = await req.text(); if (t.length > 40000) return new Response('Zu lang', { status: 413 }); let m; try { m = JSON.parse(t); } catch { return new Response('Unleserlich', { status: 400 }); }
    b ||= leer(); if (Object.keys(b.p).length > 300 && m?.was === 'spiel') return new Response('Buch voll', { status: 507 }); if (!mach(b, m)) return new Response('Zählt nicht', { status: 422 }); await this.ctx.storage.put('b', b); return Response.json(b);
  }
}

const darf = (o) => ERLAUBT.some((r) => r.test(o || '')), kopf = (o) => ({ 'access-control-allow-origin': darf(o) ? o : 'null', 'access-control-allow-methods': 'GET, POST, OPTIONS', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400', 'cache-control': 'no-store', vary: 'Origin' });
export default {
  async fetch(req, env) {
    const o = req.headers.get('Origin'), k = /^\/buch\/([0-9a-f]{32})$/.exec(new URL(req.url).pathname);
    if (k) { if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: kopf(o) }); if (!darf(o)) return new Response('Falsche Tür', { status: 403 }); const r = await env.BUCH.get(env.BUCH.idFromName(k[1]), { locationHint: 'weur' }).fetch(req), h = new Headers(r.headers); for (const [a, v] of Object.entries(kopf(o))) h.set(a, v); return new Response(r.body, { status: r.status, headers: h }); }
    const m = /^\/raum\/([0-9a-f]{40})$/.exec(new URL(req.url).pathname); if (!m || req.headers.get('Upgrade') !== 'websocket') return new Response('Der Himmelfahrt-Server läuft. Hier gibt es nichts zu sehen, nur Seelen im Durchgangsverkehr.\n', { headers: { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*' } });
    if (!darf(o)) return new Response('Falsche Tür', { status: 403 }); return env.RAUM.get(env.RAUM.idFromName(m[1]), { locationHint: 'weur' }).fetch(req);
  },
};
