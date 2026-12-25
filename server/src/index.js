// Himmelfahrt-Server: reicht Nachrichten zwischen Host und Gästen weiter, falls sie keine direkte Verbindung finden.
// Der Inhalt ist verschlüsselt, der Server speichert nichts. Ein Raum = ein Durable Object.
import { DurableObject } from 'cloudflare:workers';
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

export default {
  fetch(req, env) {
    const m = /^\/raum\/([0-9a-f]{40})$/.exec(new URL(req.url).pathname); if (!m || req.headers.get('Upgrade') !== 'websocket') return new Response('Der Himmelfahrt-Server läuft. Hier gibt es nichts zu sehen, nur Seelen im Durchgangsverkehr.\n', { headers: { 'content-type': 'text/plain; charset=utf-8', 'access-control-allow-origin': '*' } });
    if (!ERLAUBT.some((r) => r.test(req.headers.get('Origin') || ''))) return new Response('Falsche Tür', { status: 403 }); return env.RAUM.get(env.RAUM.idFromName(m[1]), { locationHint: 'weur' }).fetch(req);
  },
};
