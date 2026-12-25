// Das ewige Buch: zählt Partien über viele Abende zusammen. Rechnet auf dem Server und, solange der nicht erreichbar ist, auch im Spiel selbst.
// Eine Person ist innerhalb einer Runde ihr Name. So stimmt es auch, wenn jemand mal am Handy und mal am Laptop spielt.
const num = (v, a = 0, b = 99999) => (Number.isFinite(+v) ? Math.max(a, Math.min(b, Math.round(+v))) : 0), text = (v, n) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
export const schluessel = (n) => text(n, 12).toLowerCase().replace(/\s+/g, ' ');
export const leer = (n = '') => ({ v: 1, n: text(n, 24), sp: 0, t: 0, ids: [], p: {}, r: {}, a: {} });
/** Werte einer Partie, die über alle Partien zusammengezählt werden */
export const SUMME = ['tode', 'opfer', 'sterne', 'mini', 'letzte', 'verlust', 'einsen', 'fallen', 'zeit', 'wettsieg', 'wettpech', 'wettplus', 'verwettet', 'emotes', 'bettler'];
/** Rekorde einer einzelnen Partie. lo: der kleinste Wert gewinnt, ab: Mindestwert, gut: 1 ruhmreich, 0 peinlich */
export const REKORDE = [
  { k: 'tode', n: 'Meiste Tode in einer Partie', t: 'Organspender ehrenhalber', e: ['Tod', 'Tode'], ab: 2 }, { k: 'verlust', n: 'Meiste Münzen verloren', t: 'Das grösste Loch im Hosensack', e: ['Münze', 'Münzen'], ab: 5 }, { k: 'letzte', n: 'Am häufigsten Letzter in den Minispielen', t: 'Dabeisein war wirklich alles', e: ['Mal', 'Mal'], ab: 2 }, { k: 'zeit', n: 'Am längsten überlegt', t: 'Denkmal für ewiges Denken', e: ['Sekunde', 'Sekunden'], ab: 30 },
  { k: 'fallen', n: 'Meiste Fallen erwischt', t: 'Tritt in alles, was herumliegt', e: ['Falle', 'Fallen'], ab: 2 }, { k: 'einsen', n: 'Meiste Einsen gewürfelt', t: 'Vom Würfel persönlich gehasst', e: ['Eins', 'Einsen'], ab: 3 }, { k: 'verwettet', n: 'Meiste Münzen verwettet', t: 'Letztes Hemd, falsches Pferd', e: ['Münze', 'Münzen'], ab: 3 }, { k: 'tief', n: 'Tiefste Moral', t: 'Der Teufel hat sich Notizen gemacht', e: ['Moral', 'Moral'], ab: 3 },
  { k: 'sterne', n: 'Meiste Sterne', t: 'Blendet schon von Weitem', e: ['Stern', 'Sterne'], ab: 2, gut: 1 }, { k: 'opfer', n: 'Meiste Opfer', t: 'Hier hilft kein Gespräch mehr', e: ['Opfer', 'Opfer'], ab: 2, gut: 1 }, { k: 'mini', n: 'Meiste Minispiele gewonnen', t: 'Hat sonst keine Hobbys', e: ['Sieg', 'Siege'], ab: 2, gut: 1 }, { k: 'hoch', n: 'Höchste Moral', t: 'Riecht nach Weihrauch', e: ['Moral', 'Moral'], ab: 3, gut: 1 }, { k: 'reich', n: 'Reichster am Schluss', t: 'Nimmt nichts davon mit', e: ['Münze', 'Münzen'], ab: 20, gut: 1 },
];
/** Rekorde über mehrere Partien hinweg */
export const SERIEN = [{ k: 'serie', n: 'Längste Siegesserie', t: 'Wird langsam unbeliebt', e: ['Partie', 'Partien'], ab: 2, gut: 1 }, { k: 'pech', n: 'Längste Pechsträhne', t: 'Verliert so zuverlässig wie die Bahn Verspätung hat', e: ['Partie ohne Sieg', 'Partien ohne Sieg'], ab: 3 }];
const neuePerson = (n) => ({ n, l: null, sp: 0, si: 0, le: 0, ab: 0, la: '', ser: 0, mser: 0, ns: 0, mns: 0, ohne: 0, s: {}, art: {} });
/** Eine Partie prüfen und auf das Nötige stutzen. null, wenn sie nicht zählt */
export function pruefe(x) {
  if (!x || typeof x !== 'object' || !/^[\w-]{8,40}$/.test(x.id || '') || !/^\d{4}-\d\d-\d\d$/.test(x.tag || '') || !Array.isArray(x.p) || x.p.length < 2 || x.p.length > 16) return null; const G = new Set();
  const p = x.p.map((q) => { const n = text(q?.n, 12), l = q?.l && typeof q.l === 'object' && JSON.stringify(q.l).length < 400 ? q.l : null, s = {}; for (const k of [...SUMME, 'tief', 'hoch', 'reich']) { const v = num(q?.s?.[k]); if (v) s[k] = v; } const art = {}; for (const [k, v] of Object.entries(q?.art || {}).slice(0, 40)) if (/^[a-z]{2,14}$/.test(k)) art[k] = num(v, 0, 999); return { n, l, pl: num(q?.pl, 1, 16), s, art }; }).filter((q) => q.n && !G.has(schluessel(q.n)) && G.add(schluessel(q.n)));
  return p.length < 2 ? null : { id: x.id, t: num(x.t, 0, 9e12), tag: x.tag, runden: num(x.runden, 1, 99), n: num(x.n, 2, 16), team: !!x.team, p };
}
/** Partie eintragen. Liefert die gebrochenen Rekorde. Dieselbe Partie zählt nur einmal */
export function eintragen(b, x) {
  if (!x || b.ids.includes(x.id)) return []; b.ids.push(x.id); if (b.ids.length > 150) b.ids.splice(0, b.ids.length - 150); b.sp++; b.t = Math.max(b.t || 0, x.t); const neu = [], A = (b.a[x.tag] ||= { sp: 0, p: {} }); A.sp++;
  const rek = (R, v, n) => { const w = b.r[R.k]; if (v < R.ab || (w && v <= w.w)) return; b.r[R.k] = { w: v, n, t: x.t }; const i = neu.findIndex((q) => q.k === R.k); if (i >= 0) neu.splice(i, 1); neu.push({ k: R.k, w: v, n, alt: w ? w.n : null }); };
  for (const q of x.p) {
    const k = schluessel(q.n), p = (b.p[k] ||= neuePerson(q.n)), sieg = q.pl === 1, letzt = q.pl === x.n && q.pl > 1; p.n = q.n; if (q.l) p.l = q.l; p.sp++; if (sieg) p.si++; if (letzt) p.le++; if (p.la !== x.tag) { p.la = x.tag; p.ab++; }
    p.ser = sieg ? p.ser + 1 : 0; p.mser = Math.max(p.mser, p.ser); p.ns = sieg ? 0 : p.ns + 1; p.mns = Math.max(p.mns, p.ns); if (x.runden >= 16 && !(q.s.tode > 0)) p.ohne++;
    for (const f of SUMME) if (q.s[f]) p.s[f] = num((p.s[f] || 0) + q.s[f], 0, 9e6); for (const [f, v] of Object.entries(q.art)) p.art[f] = num((p.art[f] || 0) + v, 0, 9e6);
    const a = (A.p[k] ||= { si: 0, sp: 0, st: 0, to: 0 }); a.sp++; a.si += sieg ? 1 : 0; a.st += q.s.sterne || 0; a.to += q.s.tode || 0; if (!x.team) for (const R of REKORDE) rek(R, q.s[R.k] || 0, p.n); rek(SERIEN[0], p.ser, p.n); rek(SERIEN[1], p.ns, p.n);
  }
  const T = Object.keys(b.a).sort(); while (T.length > 80) delete b.a[T.shift()]; return neu;
}
/** Ganze Person entfernen */
export function weg(b, n) { const k = schluessel(n), p = b.p[k]; if (!p) return false; delete b.p[k]; for (const r in b.r) if (schluessel(b.r[r].n) === k) delete b.r[r]; for (const t in b.a) delete b.a[t].p[k]; return true; }
/** Zwei Namen derselben Person zusammenlegen: von geht in nach auf */
export function zusammen(b, von, nach) {
  const a = schluessel(von), z = schluessel(nach), P = b.p[a], Z = b.p[z]; if (!P || !Z || a === z) return false; for (const f of ['sp', 'si', 'le', 'ohne']) Z[f] += P[f]; const T = Object.keys(b.a).filter((t) => b.a[t].p[a] && b.a[t].p[z]).length; Z.ab = Z.ab + P.ab - T; Z.mser = Math.max(Z.mser, P.mser); Z.mns = Math.max(Z.mns, P.mns); if (P.la > Z.la) { Z.la = P.la; Z.ser = P.ser; Z.ns = P.ns; }
  for (const f in P.s) Z.s[f] = (Z.s[f] || 0) + P.s[f]; for (const f in P.art) Z.art[f] = (Z.art[f] || 0) + P.art[f]; for (const r in b.r) if (schluessel(b.r[r].n) === a) b.r[r].n = Z.n; for (const t in b.a) { const A = b.a[t].p; if (A[a]) { const q = (A[z] ||= { si: 0, sp: 0, st: 0, to: 0 }); for (const f in q) q[f] += A[a][f]; delete A[a]; } } delete b.p[a]; return true;
}
/** Alle Änderungen laufen hier durch, auf dem Server wie im Spiel */
export function mach(b, m) {
  if (m?.was === 'spiel') { const x = pruefe(m.x); if (!x) return null; if (m.name && !b.n) b.n = text(m.name, 24); return eintragen(b, x); }
  if (m?.was === 'name') { b.n = text(m.name, 24); return []; } if (m?.was === 'weg') return weg(b, m.n) ? [] : null; if (m?.was === 'zusammen') return zusammen(b, m.von, m.nach) ? [] : null; return null;
}
