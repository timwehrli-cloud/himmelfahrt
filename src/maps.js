// Die Karten. «treppe» ist fest in board.js gebaut, die anderen beiden stehen hier als Bauplan und verändern sich während der Partie.
// ringe: Plätze im Uhrzeigersinn. Die Inseln eines Rings wechseln den Platz, die Wege hängen an den Plätzen ('e2' = Platz 2 im Ring e)
// wege: von/nach [Insel oder Platz, Feldnummer], f: Felder auf dem Weg, zu: kann gesperrt werden, seil: nur eine der Seilbahnen fährt
const kreis = (cx, cz, r, n, a0, y) => [...Array(n)].map((_, i) => { const a = a0 - i * Math.PI * 2 / n; return { x: cx + Math.sin(a) * r, y: y[i], z: cz + Math.cos(a) * r, a }; });
const HIMMEL = [[0, 19, -64], [-24, 21, -78], [0, 24, -94], [24, 21, -78]].map(([x, y, z]) => ({ x, y, z, a: Math.atan2(x, z + 79) })), HOELLE = [[0, -14, 62], [24, -16, 76], [0, -18, 92], [-24, -16, 76]].map(([x, y, z]) => ({ x, y, z, a: Math.atan2(x, z - 77) }));
const rund = (R, n, f, kind, zu) => [...Array(n)].map((_, i) => ({ von: [R + i, -1], nach: [R + (i + 1) % n, 0], f: [f[i]], kind, zu }));

export const KARTEN = {
  treppe: { name: 'Himmelstreppe', txt: 'Das Original. Hier bleibt alles, wo es ist. Ausser euch.' },
  rummel: {
    name: 'Rummel des Todes', txt: 'Ein Jahrmarkt, der sich dreht: Inseln fahren Karussell, Schranken gehen zu. Wer am Hebel zieht, ist schuld.', art: 'dreh',
    inseln: [
      { id: 'kasse', name: 'Kasse', r: 10, lv: 0, trap: 'stacheln', felder: ['start', 'besitz', 'item', 'event', 'coin'], stern: [3] },
      { id: 'geister', name: 'Geisterbahn', r: 8.8, lv: 0, trap: 'hand', felder: ['coin', 'trap', 'event', 'hebel', 'besitz'], stern: [4] },
      { id: 'scooter', name: 'Autoscooter', r: 8.8, lv: 0, trap: 'auto', felder: ['besitz', 'trap', 'coin', 'shop', 'heart'], stern: [2] },
      { id: 'lukas', name: 'Hau den Lukas', r: 8.8, lv: 0, trap: 'hammer', felder: ['item', 'besitz', 'waffe', 'trap', 'coin'], stern: [1] },
      { id: 'riesenrad', name: 'Riesenrad', r: 8.8, lv: 0, trap: 'stacheln', felder: ['cannon', 'coin', 'loch', 'besitz', 'item'], stern: [3] },
      { id: 'wurst', name: 'Wurstbude', r: 8.8, lv: 0, trap: 'feuer', felder: ['heart', 'shop', 'event', 'loch', 'besitz'], stern: [2] },
      { id: 'karussell', name: 'Karussell', r: 7.2, lv: 0, trap: 'stacheln', kreis: 1, felder: ['event', 'coin', 'hebel', 'lift'], x: 0, y: 6, z: -14, stern: [1] },
      { id: 'vip', name: 'VIP-Eingang', r: 8.8, lv: 1, felder: ['gold', 'wunder', 'segen', 'item'] },
      { id: 'huepf', name: 'Hüpfburg', r: 9, lv: 1, felder: ['riss', 'besitz', 'shop', 'hebel'], stern: [1] },
      { id: 'disko', name: 'Himmelsdisko', r: 8.8, lv: 1, felder: ['gold', 'waffe', 'gold', 'riss'], stern: [2] },
      { id: 'sekt', name: 'Champagnerturm', r: 9, lv: 1, felder: ['segen', 'spende', 'wunder', 'besitz'] },
      { id: 'achter', name: 'Höllenachterbahn', r: 8.8, lv: -1, felder: ['schatz', 'lift', 'waffe', 'lava'] },
      { id: 'clowns', name: 'Clown-Garderobe', r: 9, lv: -1, felder: ['besitz', 'beil', 'hebel', 'schatz'], stern: [3] },
      { id: 'fabrik', name: 'Wurstfabrik', r: 8.8, lv: -1, felder: ['rad', 'pakt', 'schatz', 'lava'], stern: [2] },
      { id: 'fund', name: 'Fundbüro für Seelen', r: 9, lv: -1, felder: ['shop', 'lava', 'wette', 'besitz'] },
    ],
    ringe: { e: { m: [0, -14], platz: kreis(0, -14, 23.5, 5, -Math.PI / 5, [2, 4.5, 6.5, 4.5, 2]), inseln: [1, 2, 3, 4, 5] }, h: { m: [0, -79], platz: HIMMEL, inseln: [7, 8, 9, 10] }, d: { m: [0, 77], platz: HOELLE, inseln: [11, 12, 13, 14] } },
    wege: [
      { von: [0, -1], nach: ['e0', 0], f: ['besitz'], kind: 'holz' }, ...['loss', 'coin', 'cannon', 'besitz'].map((t, i) => ({ von: ['e' + i, -1], nach: ['e' + (i + 1), 0], f: [t], kind: 'holz', zu: 1 })), { von: ['e4', -1], nach: [0, 0], f: ['coin'], kind: 'holz' },
      { von: [0, 1], nach: [6, 0], f: ['item', 'trap'], kind: 'schiene', zu: 1 }, { von: [6, 3], nach: [0, 3], f: ['coin', 'besitz'], kind: 'schiene', zu: 1 },
      { von: ['e0', -1], nach: [6, 1], f: ['event'], kind: 'schiene', zu: 1 }, { von: ['e1', -1], nach: [6, 1], f: ['trap'], kind: 'schiene', zu: 1 }, { von: [6, 2], nach: ['e2', 0], f: ['coin'], kind: 'schiene', zu: 1 }, { von: ['e3', 0], nach: [6, 2], f: ['heart'], kind: 'schiene', zu: 1 }, { von: [6, 3], nach: ['e4', 0], f: ['item'], kind: 'schiene', zu: 1 },
      ...rund('h', 4, ['besitz', 'riss', 'gold', 'wunder'], 'wolke'), ...rund('d', 4, ['lava', 'besitz', 'beil', 'pakt'], 'ketten'),
      { von: ['e2', 1], nach: ['h0', 2], f: ['coin', 'spende'], kind: 'treppe' }, { von: ['h0', 1], nach: ['e2', 3], f: ['besitz', 'coin'], kind: 'regenbogen' },
      { von: [0, 1], nach: ['d0', 2], f: ['loss', 'schatz'], kind: 'schlund' }, { von: ['d0', 1], nach: [0, 3], f: ['lava', 'coin'], kind: 'knochen' },
    ], himmel: [7, 2], hoelle: [11, 2], sperren: 3,
  },
  alptraum: {
    name: 'Alptraum', txt: 'Die Alp als Traum. Leider ein schlechter: Lawinen, Bergstürze, Stau am Gotthard und Kühe mit Mordabsichten.', art: 'sturz',
    inseln: [
      { id: 'tal', name: 'Talstation', r: 10, lv: 0, trap: 'stacheln', felder: ['start', 'item', 'besitz', 'event', 'coin'], stern: [4] },
      { id: 'weide', name: 'Killerkuh-Weide', r: 9, lv: 0, trap: 'stacheln', felder: ['coin', 'trap', 'hebel', 'besitz', 'heart'], stern: [3] },
      { id: 'kaese', name: 'Käserei', r: 9, lv: 0, trap: 'hammer', felder: ['besitz', 'shop', 'item', 'loch', 'coin'], stern: [2] },
      { id: 'stausee', name: 'Stausee', r: 9.2, lv: 0, trap: 'hand', felder: ['event', 'besitz', 'waffe', 'trap', 'cannon'], stern: [1] },
      { id: 'tunnel', name: 'Raststätte Gotthard', r: 9, lv: 0, trap: 'auto', felder: ['trap', 'coin', 'shop', 'besitz', 'event'], stern: [1] },
      { id: 'piste', name: 'Skihütte', r: 9, lv: 0, trap: 'feuer', felder: ['heart', 'loch', 'besitz', 'coin', 'cannon'], stern: [3] },
      { id: 'gipfel', name: 'Gipfel', r: 7, lv: 0, trap: 'stacheln', kreis: 1, tief: 5.5, felder: ['item', 'hebel', 'besitz', 'lift'], x: 0, y: 17, z: -13, stern: [0] },
      { id: 'berg', name: 'Himmlische Bergstation', r: 8.8, lv: 1, felder: ['item', 'segen', 'gold', 'wunder'] },
      { id: 'engelalp', name: 'Engelalp', r: 9, lv: 1, felder: ['besitz', 'riss', 'shop', 'gold'], stern: [0] },
      { id: 'kuhkat', name: 'Kuhkatapult', r: 8.8, lv: 1, felder: ['gold', 'riss', 'waffe', 'segen'], stern: [0] },
      { id: 'schoggi', name: 'Schoggibrunnen', r: 9, lv: 1, felder: ['wunder', 'spende', 'hebel', 'besitz'] },
      { id: 'bunker', name: 'Bunker', r: 8.8, lv: -1, felder: ['lava', 'lift', 'schatz', 'besitz'] },
      { id: 'tresor', name: 'Banktresor', r: 9, lv: -1, felder: ['schatz', 'besitz', 'waffe', 'steuer'], stern: [1] },
      { id: 'militaer', name: 'Militärküche', r: 8.8, lv: -1, felder: ['beil', 'lava', 'rad', 'schatz'] },
      { id: 'passamt', name: 'Passamt', r: 9, lv: -1, felder: ['wette', 'hebel', 'shop', 'pakt'], stern: [2] },
    ],
    ringe: { e: { m: [0, -13], platz: [[-26, 2, 8], [-27, 6, -20], [0, 9, -39], [27, 6, -20], [26, 2, 8]].map(([x, y, z]) => ({ x, y, z, a: Math.atan2(x, z + 13) })), inseln: [1, 2, 3, 4, 5] }, h: { m: [0, -79], platz: HIMMEL, inseln: [7, 8, 9, 10] }, d: { m: [0, 77], platz: HOELLE, inseln: [11, 12, 13, 14] } },
    wege: [
      { von: [0, -1], nach: ['e0', 0], f: ['besitz'], kind: 'holz' }, { von: ['e0', -1], nach: ['e1', 0], f: ['coin'], kind: 'holz', zu: 1 }, { von: ['e1', -1], nach: ['e2', 0], f: ['loss', 'item'], kind: 'holz', zu: 1 }, { von: ['e2', -1], nach: ['e3', 0], f: ['besitz', 'coin'], kind: 'holz', zu: 1 }, { von: ['e3', -1], nach: ['e4', 0], f: ['event'], kind: 'holz', zu: 1 }, { von: ['e4', -1], nach: [0, 0], f: ['coin'], kind: 'holz' },
      { von: ['e1', 0], nach: ['e3', -1], f: ['trap', 'schatz', 'trap'], kind: 'tunnel', zu: 1 },
      { von: [0, 1], nach: [6, 0], f: ['coin', 'item'], kind: 'seilbahn', seil: 0 }, { von: [0, 1], nach: ['e1', -1], f: ['coin', 'item'], kind: 'seilbahn', seil: 1 }, { von: [0, 1], nach: ['e3', 0], f: ['coin', 'item'], kind: 'seilbahn', seil: 2 },
      { von: ['e2', -1], nach: [6, 2], f: ['heart'], kind: 'leiter', zu: 1 }, { von: ['e0', -1], nach: [6, 1], f: ['trap'], kind: 'leiter' },
      { von: [6, 3], nach: ['e4', 0], f: ['coin', 'loss'], kind: 'piste', zu: 1 }, { von: [6, 0], nach: [0, 3], f: ['besitz', 'coin', 'trap'], kind: 'piste' },
      ...rund('h', 4, ['gold', 'besitz', 'riss', 'wunder'], 'wolke'), ...rund('d', 4, ['besitz', 'lava', 'pakt', 'beil'], 'ketten'),
      { von: ['e2', 1], nach: ['h0', 2], f: ['spende', 'coin'], kind: 'treppe' }, { von: ['h0', 1], nach: ['e2', 3], f: ['coin', 'besitz'], kind: 'regenbogen' },
      { von: [0, 1], nach: ['d0', 2], f: ['loss', 'schatz'], kind: 'schlund' }, { von: ['d0', 1], nach: [0, 3], f: ['lava', 'coin'], kind: 'knochen' },
    ], himmel: [7, 2], hoelle: [11, 2], sperren: 2,
  },
};
export const KARTEN_IDS = Object.keys(KARTEN);
