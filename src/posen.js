// Posen: So steht die eigene Figur da, wenn sie nichts tut. Eine Pose bleibt oder wiederholt sich, bis man eine andere wählt, und macht nie ein Geräusch.
// Die Bewegungen stehen in view/posen.js
export const POSEN = { normal: 'Normal', eigen: 'Spezialpose', p67: '67', cinema: 'Absolute Cinema', sigma: 'Sigma', mewing: 'Mewing', npc: 'NPC', palm: 'Facepalm', sus: 'Sus', jojo: 'JoJo-Pose', tpose: 'T-Pose', aura: 'Aura Farming', peak: 'Peak', brainrot: 'Brainrot' };
/** Die zwölf auf dem Rad, in der Mitte stehen «Normal» und die Spezialpose */
export const RING = Object.keys(POSEN).slice(2);
/** Spezialpose jeder Figur */
export const EIGEN = {
  schwein: 'Metzgerpause', hase: 'Hoppelstand', kaktus: 'High Noon', huhn: 'Körner picken', toast: 'Knusprig lässig', oma: 'Hexenschuss', ente: 'Bürzel raus', schnee: 'Schmilzt dahin', wurst: 'Pelle spannen', klo: 'Der Denker', auge: 'Anstarren', zwerg: 'Gartendeko',
  bagger: 'Baustellenpause', mikro: 'Live auf Sendung', krake: 'Warteschleife', wecker: 'Tick, tack', wuerfel: 'Auf der Kante', grabstein: 'Ruhe in Frieden', fondue: 'Immer schön rühren', taube: 'Kopfnicker', avocado: 'Yoga-Baum', mumie: 'Schlafwandeln', schnecke: 'Startposition', hirn: 'Grübeln',
  zahn: 'Zahnpasta-Werbung', ratte: 'Heckt was aus', disko: 'Samstagnacht', kuh: 'Wiederkäuen', teufel: 'Finsterer Plan', engel: 'Schwebt darüber', doener: 'Dreht am Spiess', banane: 'Krumme Tour', pizza: 'Ober, bitte', haufen: 'Dampft vor sich hin', handy: 'Dauer-Selfie', leber: 'Leichte Schlagseite',
  kugelfisch: 'Luft anhalten', socke: 'Auf einem Bein', gummi: 'Leicht abgehoben', sack: 'Zusammengesackt', sarg: 'Probetot', hai: 'Flosse zeigen', ei: 'Wackelei', nase: 'Gleich kommt’s', bombe: 'Unter Druck', voodoo: 'An den Fäden', fliege: 'Händereiben', pumpe: 'Herzklopfen',
  lama: 'Hochnäsig', mixer: 'Stufe drei', sackgesicht: 'Breitbeinig', gurke: 'Kragen hoch', pfirsich: 'Schulterblick', unterhose: 'Superheld', nacktmull: 'Buddeln', nuss: 'In der Mauer', kwame: 'Salut', noa: 'Schnippt im Takt', zecke: 'Festgebissen', einhorn: 'Aufbäumen', faultier: 'Hängt ab', mops: 'Männchen machen',
  grill: 'Zange klick, klick', automat: 'Ausser Betrieb', motorsaege: 'Im Leerlauf', waschi: 'Schongang', pflanze: 'Lauert', kartoffel: 'Couch-Potato', zunge: 'Hecheln', krug: 'Prost!', urne: 'Deckel drauf', kasten: 'Gleich, gleich …', sensi: 'Lehrlingspause', pokal: 'Siegerpose', jackpot: 'Zieht am Hebel', kakerlake: 'Auf dem Rücken', popel: 'Handkuss, bitte',
};
export const cleanPose = (p) => (typeof p === 'string' && Object.hasOwn(POSEN, p) ? p : 'normal');
export const poseName = (id, body) => (id === 'eigen' ? EIGEN[body] : POSEN[id]);
