// Aussehen einer Figur: reine Daten, damit Host, Netzwerk und Editor dasselbe verstehen
export const BODIES = {
  schwein: { name: 'Schwein', c: '#f3a0b0' }, hase: { name: 'Hase', c: '#d8cdbd' }, kaktus: { name: 'Kaktus', c: '#4a9e52' }, huhn: { name: 'Huhn', c: '#f6ecdb' },
  toast: { name: 'Toast', c: '#d99a55' }, oma: { name: 'Gerippe', c: '#8d62c9' }, ente: { name: 'Ente', c: '#f6c42a' }, schnee: { name: 'Schneemann', c: '#eef6fb' },
  wurst: { name: 'Wurst', c: '#c4523c' }, klo: { name: 'WC', c: '#f4f6f8' }, auge: { name: 'Auge', c: '#f7efe8' }, zwerg: { name: 'Gartenzwerg', c: '#3f6fc4' },
};
export const COLORS = ['', '#f3a0b0', '#d9322f', '#f08a2c', '#f6c42a', '#7dbb42', '#2f8f5b', '#3fb8b0', '#3f6fc4', '#7d53c0', '#d553a0', '#8a5a3a', '#f2ebe0', '#8b8f9a', '#2f2b38', '#b9e34a'];
export const PARTS = {
  e: { name: 'Augen', list: [['normal', 'Normal'], ['gross', 'Glubschaugen'], ['boese', 'Böse'], ['schiel', 'Schielen'], ['muede', 'Müde'], ['kreuz', 'Tot'], ['zyklop', 'Zyklop'], ['irre', 'Irre'], ['knopf', 'Knöpfe']] },
  m: { name: 'Mund', list: [['ohne', 'Keiner'], ['laecheln', 'Lächeln'], ['grinsen', 'Grinsen'], ['schrei', 'Schrei'], ['zunge', 'Zunge'], ['vampir', 'Vampir'], ['naht', 'Zugenäht'], ['zahn', 'Ein Zahn']] },
  h: { name: 'Kopf', list: [['ohne', 'Nichts'], ['koch', 'Kochmütze'], ['zylinder', 'Zylinder'], ['beil', 'Beil im Kopf'], ['pfeil', 'Pfeil durch den Kopf'], ['party', 'Partyhut'], ['krone', 'Krone'], ['pylon', 'Verkehrskegel'], ['heilig', 'Heiligenschein'], ['wikinger', 'Wikinger'], ['pfanne', 'Bratpfanne'], ['propeller', 'Propeller'], ['irokese', 'Irokese'], ['kerze', 'Kerze']] },
  x: { name: 'Gesicht', list: [['ohne', 'Nichts'], ['brille', 'Brille'], ['monokel', 'Monokel'], ['clown', 'Clownnase'], ['schnauz', 'Schnauz'], ['bart', 'Vollbart'], ['klappe', 'Augenklappe'], ['pflaster', 'Pflaster'], ['schnorchel', 'Schnorchel']] },
  o: { name: 'Kleidung', list: [['ohne', 'Nackt'], ['schuerze', 'Schürze'], ['fliege', 'Fliege'], ['schal', 'Schal'], ['umhang', 'Umhang'], ['tutu', 'Tutu'], ['ring', 'Schwimmring'], ['krawatte', 'Krawatte'], ['kette', 'Goldkette']] },
  w: { name: 'Hand', list: [['ohne', 'Leer'], ['beil', 'Fleischerbeil'], ['messer', 'Messer'], ['saege', 'Knochensäge'], ['poempel', 'Pömpel'], ['cervelat', 'Cervelat'], ['gabel', 'Gabel'], ['foehn', 'Föhn'], ['stock', 'Gehstock'], ['ballon', 'Ballon'], ['knochen', 'Knochen'], ['fisch', 'Fisch'], ['buerste', 'WC-Bürste']] },
  g: { name: 'Blut', list: [['0', 'Sauber'], ['1', 'Ein bisschen'], ['2', 'Berufsbedingt']] },
};
export const SLIDERS = { s: ['Grösse', 0.8, 1.2], k: ['Breite', 0.7, 1.45], H: ['Kopfgrösse', 0.65, 1.8] };
const L = (b, e, m, h, x, o, w, g, extra = {}) => ({ b, c: '', e, m, h, x, o, w, g: String(g), s: 1, k: 1, H: 1, ...extra });
export const PRESETS = [
  ['Rüdiger Rippli', 'Metzger. Redet nicht gern über die Familie.', L('schwein', 'boese', 'ohne', 'koch', 'ohne', 'schuerze', 'beil', 2)],
  ['Dr. Löffel', 'Chirurg ohne Diplom, dafür mit Säge.', L('hase', 'irre', 'zahn', 'ohne', 'monokel', 'schuerze', 'saege', 2)],
  ['Kuschel-Karl', 'Will nur umarmen. Bisher sieben Opfer.', L('kaktus', 'gross', 'laecheln', 'ohne', 'ohne', 'ohne', 'ohne', 1)],
  ['Kopflos-Berta', 'Hat den Kopf verloren. Läuft trotzdem.', L('huhn', 'schiel', 'ohne', 'ohne', 'ohne', 'ohne', 'ohne', 2)],
  ['Toni Toast', 'Innen weich, aussen verbrannt.', L('toast', 'gross', 'schrei', 'ohne', 'ohne', 'ohne', 'gabel', 1)],
  ['Oma Gerippe', 'Seit 1987 tot. Niemand hat es ihr gesagt.', L('oma', 'normal', 'ohne', 'ohne', 'brille', 'kette', 'stock', 0)],
  ['Quentin Quak', 'Eine Ente. Ein Messer. Keine Fragen.', L('ente', 'boese', 'ohne', 'ohne', 'ohne', 'fliege', 'messer', 1)],
  ['Schmelzer Beni', 'Schneemann. Föhnt sich heimlich.', L('schnee', 'knopf', 'laecheln', 'zylinder', 'ohne', 'schal', 'foehn', 0)],
  ['Wiener Walter', 'Hat Angst vor Senf. Zu Recht.', L('wurst', 'muede', 'grinsen', 'party', 'schnauz', 'ohne', 'cervelat', 0)],
  ['Spülkasten-Sepp', 'War mal Klempner. Dann kam der Fluch.', L('klo', 'normal', 'zunge', 'propeller', 'ohne', 'krawatte', 'poempel', 0)],
  ['Iris', 'Sieht alles. Bereut das meiste.', L('auge', 'zyklop', 'vampir', 'wikinger', 'ohne', 'tutu', 'ballon', 1)],
  ['Zipfel-Zeno', 'Bewacht den Garten. Und was darunter liegt.', L('zwerg', 'boese', 'grinsen', 'beil', 'ohne', 'ohne', 'knochen', 2)],
];
const isCol = (c) => c === '' || /^#[0-9a-f]{6}$/i.test(c);
export function cleanLook(l = {}) {
  const o = { b: BODIES[l.b] ? l.b : 'schwein', c: isCol(l.c) ? l.c : '' };
  for (const k in PARTS) o[k] = PARTS[k].list.some(([v]) => v === String(l[k])) ? String(l[k]) : PARTS[k].list[0][0];
  for (const k in SLIDERS) { const [, a, b] = SLIDERS[k], v = +l[k]; o[k] = Number.isFinite(v) ? Math.round(Math.max(a, Math.min(b, v)) * 100) / 100 : 1; }
  return o;
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function randomLook(wild = Math.random() < 0.6) {
  if (!wild) return { ...pick(PRESETS)[2] };
  const o = { b: pick(Object.keys(BODIES)), c: Math.random() < 0.5 ? '' : pick(COLORS) }; for (const k in PARTS) o[k] = pick(PARTS[k].list)[0]; const r = (a, b) => a + (b - a) * (Math.random() + Math.random()) / 2; o.s = r(0.8, 1.2); o.k = r(0.7, 1.45); o.H = r(0.65, 1.8); return cleanLook(o);
}
