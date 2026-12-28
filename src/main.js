import { stirb, ARTEN } from './view/tod.js';
import { finale } from './finale.js';
import '@fontsource-variable/grenze-gotisch/index.css';
import '@fontsource/alegreya-sans/500.css'; import '@fontsource/alegreya-sans/500-italic.css'; import '@fontsource/alegreya-sans/700.css'; import '@fontsource/alegreya-sans/800.css';
import './style.css'; import './thema.css'; import './fern.css';
import * as THREE from 'three';
import { Engine, U, thumb, setDoom } from './view/engine.js'; import { BoardView } from './view/boardview.js'; import { ArenaView } from './view/arena.js'; import { Actor } from './view/chars.js'; import { MODELS, model } from './view/items.js'; import { reaper } from './view/props.js';
import { UI } from './ui.js'; import { zeichen } from './view/aura.js'; import { ZENSUR } from './fragen2.js'; import { MINIS, RULES } from './data.js'; import { Fernbedienung, ERLAUBT } from './fern.js'; import { Protokoll } from './protokoll.js'; import { NODES } from './board.js'; import { Host } from './host.js'; import { HostNet, ClientNet } from './net.js'; import { TOENE, snd, audio, regeln, sichern, unlock, laden } from './audio.js'; import { PRESETS, cleanLook } from './look.js'; import { Buecher } from './buecher.js'; import { Rangliste } from './rangliste.js'; import { cleanWheel } from './emotes.js'; import { cleanPose, POSEN } from './posen.js'; import { posieren } from './view/posen.js'; import { startEmote, freeze } from './view/emo.js'; import { Feuer, FERTIG, holeKlein } from './bilder.js'; import { Chat } from './chat.js'; import { Bag } from './bag.js'; import { Ton } from './ton.js'; import { Tip } from './tip.js'; import { Buehne } from './reaktion.js'; import { MapView } from './view/map.js';

const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* egal */ } } };
const inp = { n: 0, jx: 0, jy: 0, ja: 0 }, keys = {}; let eng, ui, board, arena, scene = 'board', role = null, host = null, net = null, G = null, me = null, code = '', netErr = '', inMini = false, miniIds = null, mm = null, lastSent = '', sentT = 0;
let token = null; try { token = sessionStorage.getItem('hf-token'); } catch { /* egal */ } if (!token) { token = Math.random().toString(36).slice(2, 12) + Date.now().toString(36); try { sessionStorage.setItem('hf-token', token); } catch { /* egal */ } }
try { laden(JSON.parse(store.get('hf-audio'))); } catch { /* egal */ }

const faces = new Map(FERTIG); let myLook = null; try { myLook = JSON.parse(store.get('hf-look')); } catch { /* egal */ } myLook = cleanLook(myLook || PRESETS[Math.floor(Math.random() * PRESETS.length)][2]);
const KASTEN = new THREE.Box3();
/** Gemerkte Vorschaubilder begrenzen: die ältesten fallen weg, die fertigen Figurenbilder bleiben */
function platz() { if (faces.size < 300) return; let n = 100; for (const k of faces.keys()) if (!FERTIG.has(k)) { faces.delete(k); if (!--n) return; } }
/** Die ganze Figur, so gross wie sie ins Bild passt */
function ganz(a) { const b = KASTEN.setFromObject(a), h = b.max.y; return thumb(a, h * 0.47, Math.max(3.3, (h + 0.12) / 0.5, (Math.max(b.max.x, -b.min.x) * 2 + 0.1) / 0.5), 224); }
/** Porträt einer Figur, einmal gerechnet und dann gemerkt. art ist ein Bereich im Editor: dann geht die Kamera nahe heran */
function face(look, art = '') {
  const k = JSON.stringify(look) + art; if (faces.has(k)) return faces.get(k); platz(); const a = new Actor(look); a.phase = 0; a.anim(0.4); a.rotation.y = -0.32; const s = look.s; let u;
  if ('emxhw'.includes(art || '-')) {
    a.updateWorldMatrix(true, true); const A = a.A, T = A.on ? a.J[A.on] : a.J.head, o = A.off || [0, 0, 0], P = (y, z, J = T) => J.localToWorld(new THREE.Vector3(o[0], y + o[1], z + o[2])), q = s * a.J.head.scale.y; let c, d;
    if (art === 'w') { // Nur der Arm mit dem Gegenstand, von der Seite
      for (const n in a.J) a.J[n].visible = n === 'armR'; a.rotation.y = 1.15; a.updateWorldMatrix(true, true); const b = KASTEN.setFromObject(a.J.armR); c = b.getCenter(new THREE.Vector3()); d = Math.max(0.75 * s, b.max.y - b.min.y, b.max.x - b.min.x) * 1.08 / 0.5 + (b.max.z - c.z);
    } else if (art === 'h') { c = P(A.eye[1], A.eye[2]); const t = KASTEN.setFromObject(T).max.y, l = c.y - 0.34 * q, v = Math.max(q, (t - l) * 1.1); c.y = (t + l) / 2; d = v / 0.5; } else { const e = P(A.eye[1], A.eye[2]), n = P(A.mouth[0], A.mouth[1]); c = art === 'e' ? e : art === 'm' ? n : e.lerp(n, 0.4); d = (art === 'x' ? 2.3 : 1.7) * q; }
    a.position.set(-c.x, 0, -c.z); u = thumb(a, c.y - d * 0.05, d, 224);
  } else u = art ? ganz(a) : look.b === 'huhn' ? thumb(a, 0.9 * s, 4) : thumb(a, 1.2 * s, 3.7);
  faces.set(k, u); return u;
}
let wheel = null; try { wheel = JSON.parse(store.get('hf-wheel')); } catch { /* egal */ } wheel = cleanWheel(wheel);
let pose = cleanPose(store.get('hf-pose')); const neuePose = (m) => { const p = G?.people.find((q) => q.id === m.p); if (!p) return; p.pose = m.v; board?.posen(G); };
/** Kleines Bild einer Figur in ihrer Pose */
function poseFace(look, id) { const k = JSON.stringify([look.b, look.c, look.h, look.o, look.w, look.e, look.x, look.m]) + 'P' + id; if (!faces.has(k)) { platz(); const a = new Actor({ ...look, s: 1, k: 1, H: 1 }); a.rotation.y = -0.18; posieren(a, id); faces.set(k, thumb(a, 0.98 + a.rig.position.y * 0.5, 4.5)); } return faces.get(k); }
/** Kleines Bild einer Figur mitten im Emote */
function emoFace(look, id) { const k = JSON.stringify([look.b, look.c, look.h, look.o, look.w, look.e, look.x, look.m]) + id; if (!faces.has(k)) { platz(); const a = new Actor({ ...look, s: 1, k: 1, H: 1 }); a.rotation.y = -0.3; freeze(a, id); const y = a.rig.position.y; faces.set(k, thumb(a, 0.95 + y * 0.85, 5.2)); } return faces.get(k); }
/** Ein Emote auf der Figur abspielen. Der Anruf der Krake erreicht alle Geräte */
function playEmote(m, preview) {
  const p = G?.people.find((q) => q.id === m.p); if (!p) return; const call = () => { if (preview || m.p !== me) ui.call(p); }; if (isCtl() && G.phase !== 'lobby') { if (m.e === 'eigen' && p.look.b === 'krake') call(); return; }
  if (scene !== 'board' || inMini || document.hidden) return; const a = board.actorOf(m.p); if (!a || !a.visible) return; startEmote(a, m.e, { X: board.fx, snd, call, say: (t) => sayOver(a, t) });
}
function sayOver(a, t) { return ui.bubble(() => a.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 2.05 * a.base[1] * (a.scale.y || 1) + Math.min(2.4, a.rig.position.y), 0)), t); }
/** Nachricht in den Verlauf und, wo man die Figur sieht, als Sprechblase. Teamnachrichten bleiben auf der gemeinsamen Bühne unsichtbar */
function showChat(m) {
  const secret = m.tm !== undefined && role === 'host' && G.mode === 'stage' && G.phase !== 'lobby'; ui.chat.add(m, secret || isCtl() && G.phase !== 'lobby'); if (secret || isCtl() && G.phase !== 'lobby' || scene !== 'board' || inMini || document.hidden || ui.ed) return;
  const a = board.actorOf(m.p); if (a?.visible) sayOver(a, m.x.length > 70 ? m.x.slice(0, 68).trimEnd() + ' …' : m.x);
}
/** Der Tod kommentiert. Läuft gerade ein Minispiel, schweigt er */
const komm = (m) => { if (scene === 'board' && !inMini) board.say(m.text); };
const isCtl = () => role === 'client' && G?.mode === 'stage';
const stopped = Symbol('stop'); let session = 0, endRank = null, endBuch = null;
// ---------- Ereignisse abspielen ----------
async function play(e) {
  const ses = session, chk = () => { if (ses !== session) throw stopped; };
  if (e.s) { G = e.s; } const ctl = isCtl(); board.fx.level = arena.fx.level = G.opts.blood;
  if (e.t === 'ask') { ui.S = G; return ui.ask(e); } if (e.t === 'askEnd') return ui.askEnd(e); if (e.t === 'got') return ui.got(e);
  if (ctl) {
    if (G.phase === 'board') { board.place(G); board.camMode = 'free'; scene = 'board'; } if (e.t === 'turn' || e.t === 'round') ui.letzte = ''; ui.prot.zeig(e, G); if (e.t === 'intro') { ui.frame(true); inMini = false; } ui.hud(G);
    if (e.t === 'turn') ui.turn(G.players.find((p) => p.id === e.p)); if (e.t === 'hurt' && e.p === ui.mine()?.id) navigator.vibrate?.([80, 40, 120]); if (e.t === 'die' && e.p === ui.mine()?.id) { navigator.vibrate?.([300, 80, 300]); ui.cEl.querySelector('.mid').innerHTML = '<b>Du bist tot</b>Gleich geht es weiter.'; }
    if (e.t === 'wahl') ui.wahl(e); if (e.t === 'mini') { mm = { mode: e.mode, tm: e.tm, boss: e.boss }; miniIds = e.ids; ui.miniIntro(e.id, mm, e.ids); } if (e.t === 'go') { ui.miniGo(e.id, e.ids.includes(me)); inMini = true; } if (e.t === 'miniEnd') { inMini = false; ui.hud(G); ui.result(e.rows, G, e.id, e); } if (e.t === 'end') { endRank = e.rank; endBuch = e.buch; ui.cEl.querySelector('.mid').innerHTML = '<b>Das Jüngste Gericht</b>Schau auf den Fernseher.'; } return;
  }
  if (e.t === 'intro') { ui.frame(false, role === 'host'); scene = 'board'; audio.mood = 'board'; inMini = false; }
  if (e.t === 'round' && e.final) audio.mood = 'doom';
  if (e.t === 'wahl') { ui.askEnd(); await board.lies(); await board.wait(500); chk(); board.naechst = null; audio.mood = 'wahl'; await ui.wahl(e, (ms) => board.warte(ms).then(chk)); return; }
  if (e.t === 'mini') { ui.askEnd(); board.reaper.talk = 0; await ui.curtain(true); chk(); mm = { mode: e.mode, tm: e.tm, boss: e.boss }; arena.start(e.id, e.ids, G, role === 'host', mm); arena.last = null; miniIds = e.ids; miniMood(e.id); if (!window.__norender) await eng.warm(arena.scene); chk(); scene = 'arena'; ui.miniIntro(e.id, mm, e.ids); await ui.curtain(false); return; }
  if (e.t === 'go') { ui.miniGo(e.id, e.ids.includes(me)); inMini = true; return; }
  if (e.t === 'miniEnd') { inMini = false; ui.S = G; const top = e.win; arena.act.forEach((a, i) => { if (top.includes(i)) a.won = true; }); ui.noTouch(); ui.banner('Aus!', '', 'red', 1500); snd('gong'); await board.warte(1700); chk(); ui.result(e.rows, G, e.id, e); snd('drum'); audio.mood = 'res'; const T = ui.nach(e.rows.length); let x = 0; for (let i = e.rows.length - 1; i >= 0; i--) { await board.warte((T[i] - x) * 1000); chk(); x = T[i]; snd(i ? (i < 3 ? 'thud' : 'tick') : 'tusch'); } await board.wait(3300 + e.rows.length * 260 + (e.wetten?.length ? 900 + e.wetten.length * 350 : 0)); chk(); await ui.curtain(true); chk(); ui.closeResult(); arena.clear(); arena.last = null; scene = 'board'; setDoom(board.scene, G.final ? 1 : 0); audio.mood = G.final ? 'doom' : 'board'; board.place(G); board.overview(20); eng.snapCam(); ui.hud(G); await ui.curtain(false); return; }
  if (e.t === 'end') return finale(e, { board, ui, snd, audio, eng, G, host: role === 'host', chk });
  // Geht bei einer Szene etwas schief, läuft die Partie trotzdem weiter: Fehler melden und alles an seinen Platz stellen
  try { await board.play(e); } catch (x) { if (x === stopped) throw x; console.error(x); if (e.s && ses === session) { try { board.place(G); ui.hud(G); } catch (y) { console.error(y); } } } chk();
}
/** Musik passend zum Minispiel. Beim Seilziehen gibt der Takt selbst den Ton an */
function miniMood(id) { audio.mini = id; audio.boss = mm?.mode === 'boss'; audio.zone2 = MINIS[id].zone; audio.mood = id === 'seil' ? 'off' : 'mini'; }
/** Auf dem Brett richtet sich die Musik nach der Ebene, auf der man selbst steht, auf der Bühne nach der Kamera. Controller bleiben still, dort spielt die Bühne */
function musicTick() {
  { const l = inMini && audio.mini === 'zensur'; if (l !== audio.leise) { audio.leise = l; regeln(); } } // Beim Erklären muss man sich verstehen
  if (isCtl()) { audio.mood = 'off'; return; } const l = inMini && scene === 'arena' ? arena.last : null; audio.hot = !!l && l.t > 0 && l.l <= 10 && !MINIS[audio.mini]?.free; audio.hold = !!l && ((audio.mini === 'stuehle' && !!l.x && l.x[0] !== 0) || audio.mini === 'orgel');
  if (!G) return; const u = G.players?.find((p) => p.members?.includes(me)), lv = u ? NODES[u.pos]?.lv : U.hl.value > 0.6 ? -1 : U.hv.value > 0.6 ? 1 : 0; audio.zone = lv > 0 ? 'himmel' : lv < 0 ? 'hoelle' : 'erde';
}
// ---------- Client: Warteschlange ----------
let queue = [], busy = false;
async function pump() { if (busy) return; busy = true; const ses = session; while (queue.length && ses === session) { board.sp = 1 + Math.max(0, queue.length - 1) * 0.35; const e = queue.shift(); try { await play(e); } catch (x) { if (x !== stopped) console.error(x); break; } } board.sp = 1; busy = false; if (queue.length) pump(); }
function reset() { session++; board.raeum?.(); board.naechst = null; board.frei = board.redeBis = 0; eng.klebt = null; board.fx.zeit = 1; board.scene.children.filter((o) => o.userData.tod).forEach((o) => board.scene.remove(o)); queue = []; inMini = false; ui.noTouch(); ui.auf(); ui.tafel?.weg(); ui.tafel = null; ui.wette?.weg(); ui.wette = null; board.fx.tw = []; board.sp = 1; busy = false; }
function showLobby() { if (scene !== 'board' || (!['lobby', 'edit'].includes(board.camMode) && G)) { scene = 'board'; arena.clear(); arena.last = null; board.fx.wipe(); Object.values(board.tok).forEach((k) => (k.lob = null)); ui.ed = null; board.camMode = 'lobby'; board.keepCheer = null; } audio.mood = 'title'; setDoom(board.scene, 0); board.lobby(G); if (board.camMode !== 'edit') { board.camMode = 'lobby'; board.tags(true); } ui.S = G; ui.lobby(G, { host: role === 'host', code, netErr }); ui.root.classList.remove('ctl'); }
const clientH = {
  msg(m) {
    if (m.t === 'komm') { if (!isCtl()) komm(m); return; } if (m.t === 'aus') { if (isCtl() && endRank) ui.final(endRank, G, false, endBuch); return; } if (m.t === 'buch') { buecher.merke(m.id, m.b, Date.now()); return; }
    if (m.t === 'sn') { if (inMini && isCtl()) { ui.tafel?.daten(m.d); ui.wette?.daten(m.d); ui.stand(m.d); } if (inMini && !isCtl()) arena.snap(m.d); else if (!inMini && !isCtl() && m.d.t > 1 && busy && G?.phase === 'mini') catchUp(); return; } if (m.t === 'fx') { if (scene === 'arena' && !isCtl()) arena.events(m.e); if (isCtl() && inMini) m.e.forEach((e) => { ui.tafel?.ev(e); if ((e.k === 'die' || e.k === 'platt') && miniMe(e.p)) { navigator.vibrate?.([200, 60, 300]); if (!MINIS[G.mini]?.wieder) ui.raus(); /* sonst bleibt die Steuerung, man ist gleich zurück */ } }); return; }
    if (m.t === 'wett') { ui.wette?.neu(m.w); return; } if (m.t === 'wettnein') { ui.wette?.nein(m.w); return; } if (m.t === 'ton') { ui.fb.ton(m.v); return; } if (m.t === 'zeig') { ui.gal?.zeig(m.v); return; } if (m.t === 'pose') return neuePose(m); if (m.t === 'emo') return playEmote(m); if (m.t === 'chat') return showChat(m);
    if (m.t === 'no') { net.quit = true; raumWeg(); ui.title({ name: store.get('hf-name'), err: m.why, rang: buecher.liste().length }); role = null; return; }
    if (m.t === 'state') { G = m.s; if (G.phase === 'lobby') { if (!ui.lob?.isConnected) reset(); showLobby(); } else ui.S = G; ui.fb.male(); return; }
    if (m.t === 'resume') return resume(m);
    queue.push(m); if (queue.length > 12) catchUp(); pump();
  },
  umweg() { const n = document.querySelector('#title .err'); if (n) n.textContent = 'Der direkte Weg klemmt. Ich nehme den Umweg …'; },
  lost() { ui.toast('Verbindung weg. Ich versuche es weiter …'); }, back() { ui.toast(''); },
};
// War das Gerät im Hintergrund, holt es den aktuellen Stand, statt alles Verpasste nachzuspielen
let syncAt = 0; function catchUp() { if (role !== 'client' || Date.now() - syncAt < 1500) return; syncAt = Date.now(); net.send({ t: 'sync' }); }
document.addEventListener('visibilitychange', () => { if (!document.hidden && queue.length > 1) catchUp(); });
const miniMe = (i) => miniIds?.[i] === me;
function resume(m) { ui.toast(''); if (m.log) ui.chat.set(m.log); reset(); G = m.s; if ((G.people.find((q) => q.id === me)?.pose ?? pose) !== pose) net.send({ t: 'pose', v: pose }); board.fx.level = arena.fx.level = G.opts.blood; if (G.phase === 'lobby') return showLobby(); ui.frame(isCtl(), false); ui.S = G; if (isCtl()) { if (G.phase === 'board') { board.place(G); board.camMode = 'free'; } ui.hud(G); if (m.ids) { miniIds = m.ids; mm = G.mm; ui.miniIntro(G.mini, mm, miniIds); if (m.run) { ui.miniGo(G.mini, m.ids.includes(me)); inMini = true; } } } else { board.place(G); board.overview(20); eng.snapCam(); ui.hud(G); scene = 'board'; audio.mood = G.final ? 'doom' : 'board'; if (m.ids) { miniIds = m.ids; mm = G.mm; arena.start(G.mini, m.ids, G, false, mm); arena.last = null; scene = 'arena'; miniMood(G.mini); ui.miniIntro(G.mini, mm, miniIds); if (m.run) { ui.miniGo(G.mini, m.ids.includes(me)); inMini = true; } } } if (m.wett && inMini) m.wett.forEach((w) => ui.wette?.neu(w)); if (m.ask) { queue.push(m.ask); pump(); } }
// ---------- Ewige Rangliste ----------
const meinName = () => G?.people?.find((p) => p.id === me)?.name || store.get('hf-name') || '';
const buecher = new Buecher((id, b) => { ui?.rang?.frisch(id); if (role === 'host' && host?.G.opts.buch === id && host.G.phase === 'lobby') { host.G.opts.bn = b.n; host.sync(); teile(); } if (role === 'client' && G?.phase === 'lobby' && ui.lob?.isConnected && !ui.ed) showLobby(); });
/** Das Buch an alle verteilen, damit jedes Gerät die Runde kennt */
function teile(id) { const k = host.G.opts.buch, b = k && buecher.kurz(k); if (!b) return; const m = { t: 'buch', id: k, b }; id ? net.to(id, m) : net.cast(m); }
/** Am Ende der Partie: eintragen und melden, was sich verändert hat */
function eintrag(x) {
  const id = host.G.opts.buch, b = id && x && buecher.get(id); if (!b) return null; const rek = buecher.tu(id, { was: 'spiel', x }); if (!rek) return null;
  const n = buecher.get(id); buecher.nutze(id); teile(); /* neu: erwarten Geräte, die noch den alten Stand offen haben */ return { id, name: n.n, rek, neu: [] };
}
function waehle(v) { const g = host.G; if (v === 'neu') { const n = `Runde von ${host.hostName}`, da = buecher.liste(true).map((x) => x.n); let k = 2, m = n; while (da.includes(m)) m = `${n} ${k++}`; v = buecher.anlegen(m.slice(0, 24)); } g.opts.buch = v === 'aus' ? '' : v; g.opts.bn = buecher.get(v)?.n || ''; if (g.opts.buch) { buecher.nutze(v); buecher.hol(v); teile(); } }
// ---------- Host ----------
function sendState(id) { const c = host.cur, open = c && c.who.includes(id) && !(id in (host.asks.get(c.id)?.got || {})); net.to(id, { t: 'resume', s: host.G, ask: open ? { ...c, s: undefined } : null, ids: host.G.phase === 'mini' && host.G.mini ? host.mids : null, run: !!host.sim, wett: host.sim && host.wetten ? Object.values(host.wetten) : null, log: (host.log || []).filter((x) => host.sees(id, x)) }); }
/** Was die Leitung vom Handy aus schickt. Alles wird geprüft, denn die Nachricht könnte von irgendwem kommen */
function fern(id, m) {
  const g = host.G; if (g.mode !== 'stage' || g.chef !== id) return; const lob = g.phase === 'lobby', H = (x) => host.H(x);
  if (m.was === 'opt' && lob && ERLAUBT[m.k]?.(m.v)) cb.opt(m.k, m.v); if (m.was === 'bot' && lob) cb.bot(); if (m.was === 'kick' && lob && H(m.id) && m.id !== id && m.id !== 'host') cb.kick(m.id);
  if (m.was === 'start' && lob && g.people.length >= RULES.minPlayers) cb.start(); if (m.was === 'lobby' && !lob) cb.lobby(); if (m.was === 'weiter') host.weiter(); if (m.was === 'leitung' && H(m.id) && !H(m.id).npc && H(m.id).on) { g.chef = m.id; host.sync(); ui.toast(`${H(m.id).name} hat jetzt die Leitung`, 3000); }
  if (m.was === 'laut' && m.k in audio.vol && m.v >= 0 && m.v <= 100) { audio.stumm = false; audio.vol[m.k] = +m.v; regeln(); sichern(); ui.ton.open ? ui.ton.mal() : ui.ton.zeig(); } if (m.was === 'stueck') audio.box?.weiter(); if (m.was === 'ton') net.to(id, { t: 'ton', v: { ...audio.vol, ...(audio.stumm ? { alles: 0 } : {}) } });
}
function makeHost(name) {
  role = 'host'; me = ui.me = 'host'; session++;
  host = new Host({ cast: (m) => { net.cast(m); if (m.t === 'state') { G = m.s; if (G.phase === 'lobby') showLobby(); else ui.S = G; } }, fast: (m) => net.fast(m), play: (e) => (e.t === 'ask' && e.s.phase === 'lobby' ? null : play(e)), zeig: (v) => ui.gal?.zeig(v), pose: neuePose, wait: (ms) => new Promise((r) => setTimeout(r, ms)), emo: playEmote, komm, chat: showChat, to: (id, m) => { if (id !== 'host') net.to(id, m); else if (m.t === 'wettnein') ui.wette?.nein(m.w); }, simSnap: (d) => arena.snap(d), simFx: (m) => arena.events(m.e), wett: (w) => ui.wette?.neu(w), ende: eintrag, reak: (p, r) => { if (G?.mode === 'stage') (ui.buehne ||= new Buehne(ui)).zeig(p, r); } });
  net = new HostNet({
    join: (id, n, l) => { const p = host.join(id, n, false, l || null); if (!p) { net.to(id, { t: 'no', why: host.G.phase === 'lobby' ? 'Der Raum ist voll.' : 'Das Spiel läuft schon. Warte auf die nächste Partie.' }); return; } sendState(id); teile(id); },
    leave: (id) => host.leave(id),
    msg: (id, m) => { if (m.t === 'sync') sendState(id); if (m.t === 'in') host.input(id, m); if (m.t === 'ans') host.answer(id, m.id, m.v); if (m.t === 'wett') host.wett(id, m.tm, m.e); if (m.t === 'zeig') host.zeig(id, m.v); if (m.t === 'pose') host.setPose(id, m.v); if (m.t === 'emo') host.emote(id, m.e); if (m.t === 'reak') host.reak(id, m.r); if (m.t === 'chat') host.chat(id, m.x, m.tm); if (m.t === 'look') host.setLook(id, m.l); if (m.t === 'team') host.setTeam(id, m.v); if (m.t === 'bye') host.leave(id); if (m.t === 'fern') fern(id, m); },
  });
  host.hostName = name; { const L = buecher.liste(true), b = L.find((x) => x.b.sp) || L[0]; waehle(b ? b.id : 'neu'); } host.join('host', name, false, myLook); host.setPose('host', pose); netErr = ''; code = '';
  net.open().then((c) => { code = c; if (G.phase === 'lobby') showLobby(); }, () => { netErr = 'Der Verbindungsdienst ist gerade nicht erreichbar. Du kannst trotzdem mit Bots spielen.'; if (G.phase === 'lobby') showLobby(); });
  setInterval(() => { if (role === 'host' && host.G.phase === 'lobby' && !ui.ed) host.react(['winken', 'roboter', 'po', 'gitarre', 'muskeln', 'eigen', 'eigen', 'schlaf', 'herz', 'breakdance', 'furz'], [], 0.8); }, 6500);
  try { navigator.wakeLock?.request('screen').catch(() => {}); } catch { /* egal */ }
}
/** Hörner und Heiligenschein als knapp zugeschnittenes Bild: Quelle und Höhe in Körpermass */
const zeichenBild = new Map(); async function zeichenVor() { if (zeichenBild.size) return; for (let n = 1; n <= 10; n++) for (const m of [-n, n]) { const u = thumb(zeichen(m), 0.7, 5.2, 224), im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = c.height = 224; g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, 224, 224).data; let a = 224, b = 0, d = 224, e = 0; for (let i = 3; i < D.length; i += 4) if (D[i] > 40) { const x = (i >> 2) % 224, y = (i >> 2) / 224 | 0; a = Math.min(a, x); b = Math.max(b, x); d = Math.min(d, y); e = Math.max(e, y); } const w = b - a + 1, h = e - d + 1, q = document.createElement('canvas'); if (w < 2 || h < 2) continue; q.width = w; q.height = h; q.getContext('2d').drawImage(c, a, d, w, h, 0, 0, w, h); zeichenBild.set(m, { u: q.toDataURL(), h: h / 224 * 2 * 5.2 * Math.tan(Math.PI / 12) }); } }
const cb = {
  zeichen: (m) => zeichenBild.get(Math.max(-10, Math.min(10, m))),
  inp, keys, flush: () => (sentT = 0),
  create(n) { raumWeg(); store.set('hf-name', n); unlock(); makeHost(n); },
  async join(c, n) { store.set('hf-name', n); unlock(); const x = new ClientNet(clientH); try { await x.join(c, n, token, myLook); } catch (e) { try { x.quit = true; x.peer.destroy(); } catch { /* egal */ } return e.type === 'peer-unavailable' ? 'Diesen Raum gibt es nicht. Stimmt der Code?' : `Keine Verbindung. Ladet beide die Seite neu, eröffnet einen neuen Raum und schaltet ein VPN aus. (${x.grund()}, Version ${__STAND__})`; } net = x; role = 'client'; me = ui.me = token.slice(0, 24); code = c; puls(); try { navigator.wakeLock?.request('screen').catch(() => {}); } catch { /* egal */ } return ''; },
  /** Vom Handy aus: Nur die Leitung wird vom Fernseher gehört */
  fern(m) { net.send({ t: 'fern', ...m }); }, gehen() { net.quit = true; net.send({ t: 'bye' }); raumWeg(); setTimeout(() => (location.href = location.pathname + location.search), 250); },
  opt(k, v) { if (role !== 'host') return this.fern({ was: 'opt', k, v }); const g = host.G; if (k === 'mode') { g.mode = v; if (v === 'online' && !host.H('host')) host.join('host', host.hostName, false, myLook); if (v === 'stage' && host.H('host')) host.leave('host'); } else if (k === 'hostPlays') { v ? host.join('host', host.hostName, false, myLook) : host.leave('host'); } else if (k === 'buch') waehle(v); else g.opts[k] = v; host.sync(); },
  runden: (id) => buecher.liste(true).filter((x) => x.id === id || x.b.sp).slice(0, 5).map((x) => [x.id, x.n.replace(/[<>&"]/g, '')]), buch: (id) => buecher.get(id), name: meinName,
  face, emoFace, poseFace, get pose() { return pose; }, setPose(v) { pose = cleanPose(v); store.set('hf-pose', pose); role === 'host' ? host.setPose('host', pose) : net.send({ t: 'pose', v: pose }); }, get wheel() { return wheel; }, setWheel(w) { wheel = cleanWheel(w); store.set('hf-wheel', JSON.stringify(wheel)); }, emote(e) { role === 'host' ? host.emote('host', e) : net.send({ t: 'emo', e }); }, zeig(v) { role === 'host' ? host.zeig('host', v) : net.send({ t: 'zeig', v }); }, reak(r) { if (role === 'client') net.send({ t: 'reak', r }); }, preview(e) { board.editYaw = 0; playEmote({ p: me, e }, true); }, off(x, y, d) { board.editOff = [x, y, d]; },
  look(l) { myLook = l; store.set('hf-look', JSON.stringify(l)); role === 'host' ? host.setLook('host', l) : net.send({ t: 'look', l }); }, team(t) { role === 'host' ? host.setTeam('host', t) : net.send({ t: 'team', v: t }); },
  edit(on) { ui.mass(); board.editId = me; board.editYaw = 0; board.camMode = on ? 'edit' : 'lobby'; if (!on) { board.lobby(G); board.tags(true); } }, kick(id) { if (role !== 'host') return this.fern({ was: 'kick', id }); const b = host.H(id)?.npc; if (!b) net.to(id, { t: 'no', why: 'Der Host hat dich aus dem Raum geworfen.' }); host.leave(id); },
  bot() { if (role !== 'host') return this.fern({ was: 'bot' }); host.addBot(); }, async start() { if (role !== 'host') return this.fern({ was: 'start' }); unlock(); snd('gong'); ui.lob = null; reset(); await host.start(); }, lobby() { if (role !== 'host') return this.fern({ was: 'lobby' }); reset(); host.toLobby(); },
  /** Grafik von Hand wählen: schoen, mittel, sparsam oder auto */
  grafik(w) { w === 'auto' ? store.set('hf-grafik', '') : store.set('hf-grafik', w); eng.waehle(w === 'auto' ? null : w); },
  wett(tm, e) { role === 'host' ? host.wett('host', tm, e) : net.send({ t: 'wett', tm, e }); },
  ans(id, v) { role === 'host' ? host.answer('host', id, v) : net.send({ t: 'ans', id, v }); },
};
// ---------- Eingabe ----------
let dragX = null; addEventListener('pointerdown', (e) => { if (board?.camMode === 'edit' && e.target.id === 'c') { dragX = e.clientX; board.editDrag = true; } }); addEventListener('pointermove', (e) => { if (dragX === null) return; board.editYaw += (e.clientX - dragX) * 0.012; dragX = e.clientX; }); addEventListener('pointerup', () => { dragX = null; if (board) board.editDrag = false; });
addEventListener('keydown', (e) => { if (['INPUT', 'SELECT'].includes(e.target.tagName) || ui?.rang?.open) return; if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key) && inMini) e.preventDefault(); if (e.repeat) return; if (inMini && ui?.tafel?.key(e)) { e.preventDefault(); return; } keys[e.code] = 1; if (inMini && (e.code === 'Space' || e.code === 'Enter')) inp.n++; else if (!inMini) ui?.key(e.key); if (!inMini && e.code === 'KeyE') ui?.wheelToggle(); if (!inMini && e.code === 'KeyP' && role && !ui.chat.open) { if (ui.wh?.matches('.po')) ui.wheelClose(); else { if (!ui.wh) ui.wheelToggle(); if (ui.wh) ui.poseRad(); } } if (role && !ui.chat.open && !inMini && !G?.nur && e.code === 'KeyK') ui.map.toggle(); if (role && !inMini && !G?.nur && e.code === 'KeyI') ui.bag.toggle(); if (e.key === 'Escape' && ui?.askEl?.id === 'gal' && ui.gal.taste('Escape')) return; if (e.key === 'Escape') { ui?.map?.toggle(false); ui?.bag?.toggle(false); ui?.wheelClose(); ui?.chat.toggle(false); } if (e.code === 'KeyT' && !e.ctrlKey && !e.metaKey && !e.altKey && role) { e.preventDefault(); for (const c in keys) keys[c] = 0; ui.chat.toggle(true); } });
addEventListener('keyup', (e) => { keys[e.code] = 0; }); addEventListener('blur', () => { for (const k in keys) keys[k] = 0; }); addEventListener('pointerdown', () => unlock(), { passive: true }); document.addEventListener('gesturestart', (e) => e.preventDefault()); let padA = false;
function readInput() { const k = (a, b) => (keys[a] || keys[b] ? 1 : 0); let x = k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft') + inp.jx, y = k('KeyS', 'ArrowDown') - k('KeyW', 'ArrowUp') + inp.jy, a = keys.Space || keys.Enter || inp.ja ? 1 : 0; const g = navigator.getGamepads?.().find((q) => q?.connected); if (g) { if (Math.hypot(g.axes[0], g.axes[1]) > 0.2) { x += g.axes[0]; y += g.axes[1]; } const p = g.buttons[0]?.pressed; if (p && !padA) inp.n++; padA = p; if (p) a = 1; } const o = { t: 'in', x: Math.round(x * 100) / 100, y: Math.round(y * 100) / 100, a, n: inp.n }; if (inp.v !== undefined) { o.v = inp.v; o.q = inp.q; } return o; }
let lastQ; function sendInput(now) { if (!inMini) return; const i = readInput(); if (role === 'host') { host.input('host', i); return; } const s = JSON.stringify(i); if (s === lastSent ? now - sentT > 100 : now - sentT > 28) { lastSent = s; sentT = now; if (i.q !== lastQ) { lastQ = i.q; net.send(i); } else net.fast(i); } }
// ---------- Grafikstufe, Absturz, Rückkehr ----------
const LANGSAM = 'Dein Browser zeichnet ohne Grafikkarte, darum ruckelt es. Schalte in den Browser-Einstellungen unter «System» die Grafikbeschleunigung ein und starte den Browser neu.';
const tab = { get: (k) => { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set: (k, v) => { try { v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* egal */ } } };
/** Mit welcher Grafikstufe es losgeht: von Hand gewählt, sonst die vom letzten Mal. Ist die Seite eben abgestürzt, eine tiefer */
function startstufe() {
  const w = store.get('hf-grafik'), a = tab.get('hf-lauf'); let l = null; try { l = JSON.parse(store.get('hf-stufe')); } catch { /* egal */ }
  const s = { wahl: w || null, t: l && Date.now() - l.z < 12096e5 ? l.t : null }; if (a && Date.now() - a.z < 9e5) { s.t = Math.max(s.t ?? 0, a.t + 1); s.sturz = true; } return s;
}
addEventListener('pagehide', () => tab.set('hf-lauf', null)); document.addEventListener('visibilitychange', () => { document.hidden ? tab.set('hf-lauf', null) : puls(); });
/** Alle paar Sekunden notieren, dass alles läuft und in welchem Raum. Reisst der Faden ab, findet das Gerät zurück */
function puls() {
  if (!eng) return; if (!document.hidden) tab.set('hf-lauf', { t: eng.tier, z: Date.now() }); if (!eng.fest && eng.merk !== eng.tier && !document.hidden) { eng.merk = eng.tier; store.set('hf-stufe', JSON.stringify({ t: eng.tier, z: Date.now() })); }
  if (role === 'client' && net && !net.quit) { const r = { c: code, n: net.name, tk: token, z: Date.now() }; tab.set('hf-raum', r); store.set('hf-raum', JSON.stringify(r)); }
}
setInterval(puls, 4000);
const raumWeg = () => { tab.set('hf-raum', null); try { if (JSON.parse(store.get('hf-raum'))?.tk === token) localStorage.removeItem('hf-raum'); } catch { /* egal */ } };
/** War dieses Gerät eben noch in einem Raum? Im selben Tab geht es von selbst zurück, in einem neuen Tab mit einem Druck */
function zurueck(c) {
  const t = tab.get('hf-raum'), n = Date.now(); if (t && n - t.z < 36e5 && (!c || c === t.c)) return { ...t, auto: true };
  let r = null; try { r = JSON.parse(store.get('hf-raum')); } catch { /* egal */ } if (!r || n - r.z < 10000 || n - r.z > 36e5 || (c && c !== r.c) || typeof r.tk !== 'string') return null; token = r.tk; try { sessionStorage.setItem('hf-token', token); } catch { /* egal */ } return { ...r, auto: c === r.c };
}
async function wieder(R) { ui.toast(`Einen Moment, ich bringe dich zurück in Raum ${R.c} …`); const e = await cb.join(R.c, R.n || 'Namenlos'); if (!e) return ui.toast(''); raumWeg(); ui.toast('Den Raum gibt es nicht mehr.', 4000); }
/** Die Grafikkarte hat aufgegeben. Meist kommt sie von selbst wieder. Sonst lädt ein Gast die Seite neu und ist gleich wieder dabei */
function grafikWeg() { ui?.toast('Die Grafik ist abgestürzt. Ich hole sie zurück …'); setTimeout(() => { if (!eng.r.getContext().isContextLost()) return; if (role === 'host') ui.toast('Die Grafik kommt nicht zurück. Lade die Seite neu, dann braucht ihr einen neuen Raum.'); else { puls(); location.reload(); } }, 5000); }
// ---------- Bildschleife ----------
/** Höchstens rund 60 bis 80 Bilder pro Sekunde, auch wenn der Bildschirm 144 oder 240 schafft. Mehr sieht man nicht, es heizt nur */
const takt = { iv: [], n: 1, z: 0, alt: 0 };
function dran(t) { const d = t - takt.alt; takt.alt = t; if (d > 1 && d < 60) { takt.iv.push(d); if (takt.iv.length >= 40) { takt.iv.sort((a, b) => a - b); takt.n = Math.max(1, Math.floor(17.2 / takt.iv[4])); takt.iv = []; } } return ++takt.z % (takt.n * (eng.s.halb ? 2 : 1)) === 0; }
let last = 0;
/** Ist das Fenster verdeckt oder im Hintergrund, zeichnet der Browser höchstens einmal pro Sekunde. Beim Gastgeber stünde damit das Spiel für alle still.
    Darum gibt dann ein Worker den Takt weiter, ohne zu zeichnen */
function herzschlag() { try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)'], { type: 'text/javascript' }))); w.onmessage = () => { const n = performance.now(); if (role === 'host' && n - takt.alt > 200) frame(n, false, true); }; } catch { /* dann eben nur im Vordergrund */ } }
export function frame(now, force, blind) { const dt = Math.max(0, Math.min(0.1, (now - last) / 1000 || 0.016)); last = now; U.time.value += dt; musicTick(); sendInput(now); if (role === 'host') host.tick(dt); if (isCtl() && G.phase !== 'lobby' && !board.map?.on) return; if (scene === 'arena') { arena.update(dt); } else { board.update(dt); if (board.keepCheer && board.tok[board.keepCheer]) board.tok[board.keepCheer].a.mode = 'cheer'; } if (!blind && (!window.__norender || force)) { eng.ruhig = scene === 'board' && !inMini; eng.render(scene === 'arena' ? arena.scene : board.scene, dt); eng.adapt(eng.s.halb ? dt / 2 : dt); } }
const KLEIN = holeKlein();
async function boot() {
  await Promise.all([document.fonts.load('900 40px "Grenze Gotisch Variable"'), document.fonts.load('500 20px "Alegreya Sans"'), document.fonts.load('800 20px "Alegreya Sans"')]).catch(() => {});
  const klein = await KLEIN; try { eng = new Engine(document.getElementById('c'), startstufe()); } catch { document.querySelector('#load span').textContent = 'Dieser Browser kann keine 3D-Grafik anzeigen. Aktiviere WebGL oder nimm einen anderen Browser.'; return; }
  eng.beiSturz = grafikWeg; eng.nachSturz = () => ui.toast(''); ui = new UI(document.getElementById('ui'), eng, cb); ui.fern = () => role === 'host' && G?.mode === 'stage'; ui.fb = new Fernbedienung(ui); ui.prot = new Protokoll(ui); ui.fire = new Feuer(ui.fireEl); ui.chat = new Chat(ui, (x, tm) => (role === 'host' ? host.chat('host', x, tm) : net.send({ t: 'chat', x, tm }))); ui.root.append(ui.chat.el); Object.assign(ui.ic, klein.ic); for (const k in klein.z) zeichenBild.set(+k, klein.z[k]); for (const k of Object.keys(MODELS)) if (!ui.ic[k]) { const m = model(k); if (k === 'star' || k === 'heart' || k === 'coin') m.rotation.y = -0.35; ui.ic[k] = thumb(m, 0, 4.2); } if (!ui.ic.reaper) { const r = reaper(); r.tick(0.1); ui.ic.reaper = thumb(r, 2.2, 2.8); } zeichenVor();
  board = new BoardView(eng, ui, snd); arena = new ArenaView(eng, ui, snd); ui.bag = new Bag(ui); ui.ton = new Ton(ui); ui.rang = new Rangliste(ui, buecher); ui.tip = null; ui.map = board.map = new MapView(board, ui, eng); ui.tip = new Tip(ui, board, eng); eng.snapCam(); audio.mood = 'title'; audio.onTrack = (n) => { if (['title', 'board', 'doom', 'sieg'].includes(audio.mood)) ui.track(n); }; board.putStar(12);
  const c = location.hash.slice(1).toUpperCase(); const R = zurueck(c); ui.title({ name: store.get('hf-name') || '', rang: buecher.liste().length, code: R ? R.c : /^[A-Z]{4}$/.test(c) ? c : '', hin: R && !R.auto ? `Du warst eben noch in Raum ${R.c}. Mit «Beitreten» spielst du dort weiter.` : eng.langsam ? LANGSAM : '' });
  if (new URLSearchParams(location.search).has('test')) Object.assign(window, { hf: { posen: Object.keys(POSEN), posePruef: (l, id) => { const a = new Actor(cleanLook(l)), Z = () => { a.updateMatrixWorld(true); const L = []; for (const k in a.J) L.push(...a.J[k].matrixWorld.elements); a.traverse((o) => L.push(o.matrixWorld.elements[12], o.matrixWorld.elements[13])); return L; }; let ok = true, z = null, weg = 0; for (const t of [0.01, 0.3, 0.77, 1.4, 2.1, 3.3, 4.7, 6.1, 9.9, 61.3]) { posieren(a, id, t); const L = Z(); if (L.some((v) => !Number.isFinite(v)) || a.rig.position.length() > 2.5) ok = false; if (z && L.length === z.length) weg = Math.max(weg, ...L.map((v, i) => Math.abs(v - z[i]))); z = L; } return { ok, weg: weg > 0.012 }; }, poseBild: (l, id, t, px = 224) => { const a = new Actor({ ...cleanLook(l), s: 1, k: 1, H: 1 }); a.rotation.y = -0.18; posieren(a, id, t); let ok = true; a.updateMatrixWorld(true); a.traverse((o) => { if (o.matrixWorld.elements.some((v) => !Number.isFinite(v))) ok = false; }); return ok ? thumb(a, 1.12 + a.rig.position.y * 0.5, 6.2, px) : 'NaN'; }, ZENSUR, zeichenBild, look: cleanLook, takt, dran, MINIS, felder: NODES, presets: PRESETS, stirb, ARTEN, toene: TOENE(), besitz: NODES.filter((n) => n.type === 'besitz').map((n) => n.i), eng, ui, board, arena, cb, inp, keys, frame, get host() { return host; }, get net() { return net; }, get G() { return G; }, get scene() { return scene; }, THREE } });
  if (!window.__norender) await eng.warm(board.scene);
  const loop = (t) => { requestAnimationFrame(loop); if (dran(t)) { frame(t); ui.fire.tick(t); } }; requestAnimationFrame(loop); herzschlag(); if (R?.auto) wieder(R); const l = document.getElementById('load'); l.classList.add('off'); setTimeout(() => l.remove(), 700); document.body.dataset.ready = 1;
}
boot();
