// Alle Todesarten: Name für die Todesanzeige, passende Ursachen und wer dran ist. Nur Daten, damit auch der Host ohne 3D wählen kann
/** Name in der Todesanzeige. Die Bewegungen stehen in src/view/tod.js bis tod5.js */
export const TODE = {
  boom: 'Geplatzt', halb: 'Halbiert', kopflos: 'Kopflos im Kreis', asche: 'Durchgebraten', strom: 'Unter Strom', platt: 'Geplättet', luft: 'Luft raus', schleim: 'Lebensmittelvergiftung', drama: 'Zweimal gestorben', innereien: 'Räumungsverkauf der Organe', spiess: 'Aufgespiesst', wolf: 'Fleischwolf', sturz: 'Freier Fall', rest: 'Verschluckt',
  ufo: 'Von Ausserirdischen für schlecht befunden', schwarz: 'Spaghettisiert', guillotine: 'Einen Kopf kürzer', fuss: 'Sandale mit Tennissocke', wurm: 'Von unten verspeist', spuelung: 'Heruntergespült', faden: 'Aufgeribbelt', pinata: 'Piñata', scheibe: 'Fliege auf der Scheibe', feuerwerk: 'Feuerwerk, erster Klasse',
  waschmaschine: 'Bei 90 Grad eingelaufen', toaster: 'Getoastet, mit Konfitüre', raclette: 'Raclette', wurst: 'Zur Cervelat verarbeitet', kolben: 'Frisch gepresst', pickel: 'Ausgedrückt', ballontier: 'Ballonpudel', kaugummi: 'Durchgekaut', mausefalle: 'Gratiskäse', kuckuck: 'Punkt zwölf', schreck: 'Aus der Haut gefahren', paket: 'Annahme verweigert',
  hai: 'Landhai', moewen: 'An die Möwen verfüttert', einhorn: 'Vom Einhorn geliebt', rasen: 'Gemäht', frosch: 'Im Frosch', schnecke: 'Killerschnecke, sehr langsam', planschen: 'Planschbecken mit Piranhas', zauber: 'Zaubertrick, fast geklappt', bausatz: 'Falsch zusammengebaut', propeller: 'Zu hoch gehüpft', blase: 'Seifenblase, geplatzt', golf: 'Hole-in-one',
  haut: 'Reissverschluss vergessen', hamster: 'Hamster im Kopf verstorben', nachwuchs: 'Überraschend Nachwuchs', korken: 'Korken geknallt', kreisel: 'Schleudergang', salami: 'Fein aufgeschnitten', schmelz: 'Geschmolzen', eis: 'Tiefgekühlt', geist: 'Doppelt hält besser', umgestuelpt: 'Auf links gedreht', hatschi: 'Gesundheit!', wuerfel: 'Gewürfelt',
};
const teil = (s) => s.split(' ');
/** Brauchen Platz und Kamera: nur auf dem Brett */
export const GROSS = teil('ufo guillotine fuss wurm spuelung pinata scheibe feuerwerk waschmaschine toaster raclette wurst kolben pickel ballontier kaugummi mausefalle kuckuck schreck paket hai moewen einhorn rasen frosch schnecke planschen zauber bausatz propeller blase golf');
/** Passen überall */
export const KLEIN = Object.keys(TODE).filter((k) => !GROSS.includes(k) && !['sturz', 'rest', 'wolf'].includes(k));
/** Ohne Blut taugen nur die harmlosen unter den kleinen */
const ZAHM = teil('luft boom platt drama schwarz faden hamster korken kreisel schmelz eis geist hatschi');
/** Ursache → was besonders gut dazu passt. Alles andere kommt auch dran, aber später */
const PASST = {
  bettler: 'halb drama innereien pinata guillotine moewen golf', absturz: 'platt drama fuss scheibe blase propeller', lukas: 'platt fuss scheibe pinata pickel korken paket', achterbahn: 'kopflos halb scheibe propeller hatschi kreisel', kuh: 'platt fuss scheibe rasen einhorn', lawine: 'platt drama spuelung eis waschmaschine', zins: 'innereien guillotine pinata kolben paket',
  sonde: 'luft innereien ufo hamster nachwuchs', kaktus: 'spiess luft faden ballontier', gebiss: 'kopflos halb innereien wurm schwarz kaugummi hai planschen', rakete: 'boom feuerwerk scheibe korken propeller', dynamit: 'boom feuerwerk scheibe korken wuerfel', cannon: 'boom platt scheibe feuerwerk golf', blitz: 'strom toaster schreck', feuer: 'asche feuerwerk raclette toaster schmelz', lava: 'asche schmelz raclette', schatz: 'asche feuerwerk schmelz',
  saege: 'halb kopflos guillotine zauber salami bausatz wuerfel', beil: 'kopflos guillotine golf salami kuckuck', trap: 'spiess faden pinata mausefalle', falle: 'halb spiess guillotine faden mausefalle hai', dreizack: 'spiess kopflos pinata einhorn', klavier: 'platt fuss kuckuck paket geist', hammer: 'platt fuss scheibe paket pickel', auto: 'platt halb scheibe rasen propeller', gift: 'schleim spuelung frosch umgestuelpt nachwuchs hatschi kolben', voodoo: 'drama luft strom faden pinata schreck haut ballontier', niere: 'innereien ufo pinata wurst zauber', pakt: 'innereien asche schwarz wurm guillotine geist haut', hand: 'innereien halb wurm ballontier pickel',
  gans: 'moewen innereien faden drama halb haut schnecke', chemtrails: 'schleim schwarz frosch umgestuelpt hatschi luft schmelz ballontier',
  loch: 'platt drama schwarz wurm hai spuelung', riss: 'platt wurm schwarz blase', bump: 'drama luft fuss faden scheibe schnecke golf', miete: 'drama innereien luft guillotine pinata spuelung paket waschmaschine', event: 'ufo fuss schnecke einhorn frosch moewen schreck kaugummi', rad: 'kopflos luft drama pinata spuelung ufo kreisel waschmaschine',
};
for (const k in PASST) PASST[k] = teil(PASST[k]);
/** In den Minispielen sieht man die Ursache. Dort bleibt die Auswahl enger */
const SPIEL = {
  fall: 'sturz', schluck: 'rest', mix: 'wolf', burn: 'asche strom schmelz korken geist', flach: 'platt', squash: 'platt', saw: 'halb kopflos faden salami wuerfel haut', shot: 'luft innereien kopflos faden nachwuchs korken hamster geist hatschi eis', boom: 'boom schleim schwarz kreisel umgestuelpt hatschi wuerfel nachwuchs haut korken',
};
for (const k in SPIEL) SPIEL[k] = teil(SPIEL[k]);
// Zu zwei Figuren passen viele davon nicht, weil der Witz dort keiner wäre. Für sie gilt nur diese Liste
const NUR = teil('boom halb kopflos platt luft drama innereien spiess sturz ufo schwarz fuss wurm faden pinata scheibe hai moewen einhorn frosch schnecke kuckuck propeller blase golf korken kreisel geist'), GENAU = { noa: NUR, kwame: NUR };
// Brett, Teams und Minispiele zählen getrennt, sonst wären die kleinen auf dem Brett nie an der Reihe
const buch = {};
/** Wählt eine Todesart. Wer lange nicht dran war, kommt zuerst, so wiederholt sich erst etwas, wenn fast alles gezeigt wurde.
    why: Ursache, b: Figur, blut: 0 bis 2, brett: auf dem Spielbrett, team: mehrere sterben zugleich, aus: nur aus dieser Liste */
export function todesart(why, { b = '', blut = 2, brett = false, team = false, aus = null } = {}, r = Math.random) {
  const erlaubt = (k) => (!GENAU[b] || GENAU[b].includes(k)) && (blut || GROSS.includes(k) || ZAHM.includes(k)); let L, P;
  if (SPIEL[why]) { L = P = SPIEL[why]; if (L.length === 1 && (!GENAU[b] || GENAU[b].includes(L[0]))) return L[0]; } else { P = PASST[why] || PASST.event; L = brett && !team ? [...KLEIN, ...GROSS] : KLEIN; }
  const B = (buch[aus ? 'ende' : !brett ? 'spiel' : team ? 'team' : 'brett'] ||= { oft: {}, letzte: [] }), oft = B.oft; if (aus) L = aus; L = L.filter(erlaubt); if (!L.length) L = ['luft', 'platt', 'boom']; let w = 1 / 0, k = L[0];
  for (const q of L) { const x = (oft[q] || 0) * 6 + (B.letzte.includes(q) ? 9 : 0) + (P.includes(q) ? 0 : GROSS.includes(q) ? 1.1 : 2) + r() * 2.2; if (x < w) { w = x; k = q; } } oft[k] = (oft[k] || 0) + 1; B.letzte = [...B.letzte, k].slice(-Math.min(14, L.length >> 1)); return k;
}
