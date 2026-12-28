// Alle Texte, Figuren, Items und Zahlen des Spiels. Hier lässt sich am einfachsten schrauben.
/** Rundenzahl, Name, Spruch in der Lobby */
export const LAENGEN = [[8, 'Schnellschuss', 'Kurz und schmerzhaft.'], [16, 'Halbe', 'Reicht für ein paar Tote und ein Bier.'], [32, 'Standard', 'Ein ganz normaler Abend im Jenseits.'], [48, 'Gutdiese', 'Sagt vorher jemandem, wo ihr seid.'], [64, 'Goon-Sesh', 'Vorräte, Windeln und Testament bereitlegen.']];
/** Nur Minispiele: Anzahl Spiele, Name, Spruch in der Lobby */
export const ANZAHLEN = [[5, 'Kurzgrab', 'Reicht für eine Znünipause.'], [10, 'Reihengrab', 'Gut für eine Runde vor dem Ausgang.'], [15, 'Familiengruft', 'Danach redet ihr eine Weile nicht mehr miteinander.'], [20, 'Friedhof', 'Zwischendurch lüften.'], [30, 'Weltuntergang', 'Nur für Leute ohne Termine und ohne Daumenschmerzen.']];
/** Wer sich in der Übersicht das nächste Spiel aussucht */
export const WAHLEN = { leitung: ['Leitung', 'Wer das Spiel leitet, sucht jedes Spiel aus.'], reihe: ['Reihum', 'Alle dürfen der Reihe nach aussuchen.'], letzte: ['Letzter Platz', 'Wer hinten liegt, sucht aus. Ein schwacher Trost.'] };
/** Wie weit ist die Partie: [Wort, jetzt, von] */
export const lauf = (s) => { const n = s.nur ? s.opts.anzahl : s.opts.rounds; return [s.nur ? 'Spiel' : 'Runde', Math.max(1, Math.min(s.round, n)), n]; };
/** Superwaffen der neuen Karten, eine je Ebene. target: ein Opfer aussuchen */
export const WAFFEN = {
  rummel: {
    1: { id: 'disko', name: 'Jüngste Diskokugel', txt: 'Alle anderen müssen tanzen: Jede Person verliert 8 Münzen und ein Item an dich und setzt einen Zug aus.' },
    0: { id: 'lukas', name: 'Hau den Lukas XXL', txt: 'Ein Opfer wird ungespitzt in den Boden gehauen. Sofort tot, und ein Stern fliegt zu dir.', target: true },
    '-1': { id: 'achterbahn', name: 'Höllenachterbahn', txt: 'Alle anderen fahren mit, ohne Bügel: 5 Schaden, danach liegen alle am falschen Ort.' },
  },
  alptraum: {
    1: { id: 'kuhkatapult', name: 'Kuhkatapult', txt: 'Es regnet Kühe auf alle anderen: 6 Schaden. Gegen 700 Kilo hilft keine Rüstung.' },
    0: { id: 'lawine', name: 'Lawinenkanone', txt: 'Begräbt alle anderen auf der Erde: 4 Schaden, ein Zug aussetzen, und je 10 Münzen rollen zu dir.' },
    '-1': { id: 'zins', name: 'Negativzins-Maschine', txt: 'Alle anderen verlieren die Hälfte ihrer Münzen an dich. Wer pleite ist, zahlt mit 4 Leben.' },
  },
};
export const RULES = {
  maxHp: 8, startCoins: 10, starPrice: 20, teurer: 5, gans: 6, coin: 3, loss: 3, heart: 3, trap: 4, bump: 4,
  deathShare: 0.4, maxItems: 5, itemsPerTurn: 2, drops: 6, moralMax: 10, die: 10, minPlayers: 2, maxPlayers: 16, soloMax: 8,
  rewards: [10, 7, 5, 4, 3, 2, 1, 1], miniItems: [2, 1], /** Mindestens und höchstens, wenn eine ganze Seite gewinnt oder verliert */ erster: 7, zweiter: 4, einsatz: [1, 3, 5], quoteMax: 4, land: 10, waffe: 40, ewro: 5,
};

export const BOTNAMES = ['Horst', 'Gudrun', 'Detlef', 'Chantal', 'Uschi', 'Ronny', 'Heidi', 'Kevin', 'Waltraud', 'Günther', 'Trudi', 'Ruedi', 'Jacqueline', 'Bruno', 'Hedwig', 'Marcel', 'Ursula'];
export const TEAMS = [{ name: 'Die Innereien', col: '#ff4d5e' }, { name: 'Leichenstarre', col: '#35a7ff' }, { name: 'Kaltes Buffet', col: '#ffc02e' }, { name: 'Restposten', col: '#4fd06b' }];
export const PCOL = ['#ff4d5e', '#35a7ff', '#ffc02e', '#4fd06b', '#b36bff', '#ff8a2b', '#2fd6c8', '#ff7ac8'];

// target: man wählt ein Opfer. dice: ersetzt den normalen Wurf und würfelt sofort. gut/boese: Wirkung auf die Moral (Schaden zählt zusätzlich)
export const ITEMS = {
  doppel:    { name: 'Doppelwürfel', txt: 'Wirf sofort zwei Würfel.', cost: 5, dice: true },
  dreifach:  { name: 'Dreifachwürfel', txt: 'Wirf sofort drei Würfel. Plane eine Route.', cost: 9, dice: true },
  zinken:    { name: 'Gezinkter Würfel', txt: 'Du bestimmst die Zahl selbst und läufst sofort los.', cost: 7, dice: true },
  rakete:    { name: 'Rakete', txt: '6 Schaden für ein Ziel, 2 für alle auf demselben Feld.', cost: 10, target: true },
  falle:     { name: 'Bärenfalle', txt: 'Liegt auf deinem Feld. Wer drüberläuft, bleibt hängen: 5 Schaden.', cost: 5 },
  koffer:    { name: 'Notfallkoffer', txt: 'Heilt 6 Leben. Haltbar bis 1994.', cost: 5 },
  niere:     { name: 'Organhandel', txt: 'Klau jemandem eine Niere: 3 Schaden, 8 Münzen für dich.', cost: 8, target: true },
  ruestung:  { name: 'Ritterrüstung', txt: 'Schluckt den nächsten Treffer.', cost: 6 },
  sarg:      { name: 'Sargtaxi', txt: 'Tausche den Platz mit jemandem, auch zwischen Himmel und Hölle.', cost: 7, target: true },
  saege:     { name: 'Kettensäge', txt: 'Wen du in diesem Zug überholst, der verliert 5 Leben.', cost: 8 },
  klavier:   { name: 'Karma-Klavier', txt: 'Fällt auf die Person auf Platz 1: 6 Schaden.', cost: 9 },
  express:   { name: 'Sensen-Express', txt: 'Bringt dich direkt vor den Stern.', cost: 18 },
  fluegel:   { name: 'Himmelsflügel', txt: 'Flieg sofort in den Himmel. Made by Ikarus.', cost: 9 },
  falltuer:  { name: 'Falltür', txt: 'Schick jemanden direkt in die Hölle: 2 Schaden beim Aufprall.', cost: 10, target: true },
  magnet:    { name: 'Münzmagnet', txt: 'Zieht allen auf deiner Ebene 4 Münzen aus der Tasche.', cost: 8, boese: 1 },
  dynamit:   { name: 'Dynamit', txt: '4 Schaden für alle anderen im Umkreis von 3 Feldern.', cost: 9 },
  blitz:     { name: 'Göttlicher Blitz', txt: '7 Schaden für eine zufällige Person. Vielleicht für dich.', cost: 6 },
  gift:      { name: 'Giftpilz', txt: 'Jemand verliert drei Züge lang je 2 Leben.', cost: 8, target: true, boese: 1 },
  voodoo:    { name: 'Voodoo-Puppe', txt: 'Den nächsten Schaden, der dich trifft, spürt jemand anderes.', cost: 8, target: true },
  zement:    { name: 'Zementschuhe', txt: 'Jemand kommt im nächsten Zug höchstens 3 Felder weit.', cost: 6, target: true, boese: 1 },
  engel:     { name: 'Schutzengel', txt: 'Fängt deinen nächsten Tod ab. Du überlebst mit 3 Leben.', cost: 10 },
  kuchen:    { name: 'Beerdigungskuchen', txt: 'Alle bekommen ein Stück und 3 Leben.', cost: 5, gut: 2 },
  ablass:    { name: 'Ablassbrief', txt: 'Kauft dich frei: 4 Moral. Wie im Mittelalter.', cost: 6, gut: 4 },
  bankraub:  { name: 'Bankraub', txt: 'Nimm der reichsten Person ein Drittel ihrer Münzen ab, höchstens 15.', cost: 10, boese: 2 },
  umzug:     { name: 'Umzugswagen', txt: 'Der Stern zieht sofort um.', cost: 7 },
  los:       { name: 'Rubbellos', txt: '0 bis 25 Münzen. Meistens 0.', cost: 4 },
  dreizack:  { name: 'Dreizack', txt: '3 Schaden für alle anderen auf deiner Ebene.', cost: 11 },
  sonde:     { name: 'Analsonde', txt: 'Ausserirdische holen jemanden zur Untersuchung ab: 2 Schaden, abgesetzt wird irgendwo.', cost: 9, target: true },
  abfuehr:   { name: 'Abführmittel', txt: 'Im nächsten Zug pressiert es jemandem: 3 Felder mehr, aber auf jedem Feld bleibt 1 Münze liegen.', cost: 6, target: true, boese: 1 },
  wuerze:    { name: 'Streuwürze', txt: 'Gut gewürzt: Der nächste Schaden trifft die Person doppelt.', cost: 5, target: true, boese: 1 },
  fondue:    { name: 'Fondueplausch', txt: 'Alle auf deiner Ebene bekommen 2 Leben. Wer das Brot verliert, zahlt dir 6 Münzen.', cost: 7 },
  kaktus:    { name: 'Kaktus-Umarmung', txt: '4 Schaden für jemanden, 1 für dich. Liebe tut weh.', cost: 6, target: true },
  formular:  { name: 'Steuererklärung', txt: 'Jemand muss zuerst das Formular ausfüllen und setzt einen Zug aus.', cost: 12, target: true, boese: 2 },
  schnaps:   { name: 'Schnaps vom Bestatter', txt: 'Wirf sofort zwei Würfel. An Kreuzungen entscheidet der Schnaps.', cost: 3, dice: true },
  schnauz:   { name: 'Falscher Schnauz', txt: 'Bis zu deinem nächsten Zug erkennt dich niemand: Du bist kein Ziel für Items.', cost: 6 },
  stink:     { name: 'Stinksocke', txt: 'Alle anderen im Umkreis von 3 Feldern flüchten 3 Felder zurück.', cost: 7, boese: 1 },
  gebiss:    { name: 'Grossmutters Gebiss', txt: 'Klappert los und beisst die nächste Person vor dir: 4 Schaden.', cost: 7 },
  testament: { name: 'Gefälschtes Testament', txt: 'Stirbt als Nächstes jemand anderes, erbst du die verlorenen Münzen.', cost: 6, boese: 1 },
  finger:    { name: 'Klebrige Finger', txt: 'Klau jemandem ein zufälliges Item.', cost: 8, target: true, boese: 1 },
  gans:      { name: 'Kampfgans', txt: 'Verfolgt jemanden und frisst pro Zug 1 Leben und 2 Münzen. Läuft jemand vorbei, wechselt sie das Opfer. Nach 6 Bissen ist sie satt.', cost: 15, target: true },
  tanzsarg:  { name: 'Tanzender Sarg', txt: 'Vier Sargträger tanzen mit jemandem davon, 1 bis 6 Felder rückwärts.', cost: 10, target: true, boese: 1 },
  bewertung: { name: 'Ein-Stern-Bewertung', txt: '«Unfreundlich, roch komisch.» Der nächste Stern kostet die Person 5 Münzen mehr.', cost: 6, target: true, boese: 1 },
  aluhut:    { name: 'Aluhut', txt: 'Zwei Runden lang kann dich kein Item treffen. Dafür glaubst du alles: Schicksalskarten wirken bei dir doppelt.', cost: 8 },
  chemtrails: { name: 'Chemtrails', txt: 'Ein Flugzeug besprüht deine Ebene. Alle anderen dort bekommen eine Nebenwirkung: 2 Leben weniger, rückwärts laufen, ein Riesenkopf oder 4 Münzen.', cost: 20, boese: 1 },
  dieb:      { name: 'Seelenfänger', txt: 'Stiehl jemandem einen Stern.', cost: 28, target: true, boese: 4 },
};
/** Zustände an einer Figur: Item, Bedingung, kurzer Text */
export const STATUS = [['ruestung', (p) => p.armor, () => 'Rüstung'], ['engel', (p) => p.engel, () => 'Schutzengel'], ['schnauz', (p) => p.tarn, () => 'Getarnt'], ['testament', (p) => p.erbe, () => 'Erbt beim nächsten Todesfall'], ['zement', (p) => p.slow, () => 'Zementschuhe'], ['formular', (p) => p.skip, () => 'Setzt einen Zug aus'], ['abfuehr', (p) => p.otto, () => 'Muss dringend'], ['wuerze', (p) => p.wuerze, () => 'Gut gewürzt: nächster Schaden doppelt'], ['gift', (p) => p.gift > 0, (p) => `Gift, noch ${p.gift}×`], ['voodoo', (p) => p.voodoo, () => 'Voodoo'], ['aluhut', (p) => p.alu > 0, (p) => (p.alu > 1 ? `Aluhut, noch ${p.alu} Runden` : 'Aluhut, letzte Runde')], ['gans', (p) => p.gans, (p) => `Kampfgans, noch ${p.gans.n} ${p.gans.n === 1 ? 'Biss' : 'Bisse'}`], ['bewertung', (p) => p.teuer, () => 'Schlecht bewertet: Stern kostet 5 mehr'], ['chemtrails', (p) => p.rueck || p.kopf > 0, (p) => (p.rueck ? 'Läuft einen Zug lang rückwärts' : 'Riesenkopf')]];
export const ITEM_POOL = ['doppel', 'doppel', 'doppel', 'dreifach', 'zinken', 'zinken', 'rakete', 'rakete', 'falle', 'falle', 'koffer', 'koffer', 'koffer', 'niere', 'niere', 'ruestung', 'ruestung', 'sarg', 'saege', 'saege', 'klavier', 'express', 'fluegel', 'falltuer', 'magnet', 'magnet', 'dynamit', 'dynamit', 'blitz', 'blitz', 'gift', 'gift', 'voodoo', 'zement', 'zement', 'engel', 'kuchen', 'kuchen', 'ablass', 'bankraub', 'umzug', 'los', 'los', 'dreizack', 'sonde', 'sonde', 'abfuehr', 'abfuehr', 'wuerze', 'wuerze', 'fondue', 'fondue', 'kaktus', 'kaktus', 'formular', 'schnaps', 'schnaps', 'schnauz', 'schnauz', 'stink', 'stink', 'gebiss', 'gebiss', 'testament', 'testament', 'finger', 'finger', 'gans', 'tanzsarg', 'tanzsarg', 'bewertung', 'bewertung', 'aluhut', 'aluhut', 'chemtrails'];
/** Läden je Ebene. f ist der Preisfaktor */
export const SHOPS = {
  1: { name: 'Himmlische Boutique', f: 1, goods: ['zinken', 'doppel', 'dreifach', 'koffer', 'ruestung', 'engel', 'kuchen', 'ablass', 'fluegel', 'umzug', 'express', 'los', 'blitz', 'fondue', 'schnauz', 'formular', 'testament', 'aluhut', 'bewertung', 'chemtrails'] },
  0: { name: 'Laden «Zum letzten Hemd»', f: 1, goods: ['doppel', 'dreifach', 'zinken', 'rakete', 'falle', 'koffer', 'niere', 'ruestung', 'sarg', 'saege', 'klavier', 'express', 'fluegel', 'falltuer', 'magnet', 'dynamit', 'gift', 'zement', 'kuchen', 'engel', 'umzug', 'los', 'voodoo', 'sonde', 'abfuehr', 'wuerze', 'fondue', 'kaktus', 'formular', 'schnaps', 'schnauz', 'stink', 'gebiss', 'testament', 'finger', 'gans', 'tanzsarg', 'bewertung', 'aluhut', 'chemtrails'] },
  '-1': { name: 'Schwarzmarkt', f: 0.75, goods: ['rakete', 'saege', 'dreizack', 'gift', 'voodoo', 'falltuer', 'dynamit', 'niere', 'klavier', 'bankraub', 'dieb', 'dieb', 'fluegel', 'magnet', 'falle', 'sonde', 'abfuehr', 'wuerze', 'kaktus', 'schnaps', 'stink', 'gebiss', 'finger', 'gans', 'tanzsarg', 'chemtrails'] },
};

export const SPACES = {
  start:  { name: 'Empfang', col: '#f7efe0', txt: 'Beim Vorbeilaufen 5 Münzen und 3 Leben.' },
  coin:   { name: 'Münzen', col: '#2f8df0', txt: '3 Münzen.' },
  loss:   { name: 'Verlust', col: '#e0304a', txt: 'Du verlierst 3 Münzen.' },
  heart:  { name: 'Leben', col: '#ff6fa3', txt: '3 Leben.' },
  trap:   { name: 'Falle', col: '#55505f', txt: '4 Schaden. Jede Insel tötet anders.' },
  item:   { name: 'Item', col: '#35b86b', txt: 'Ein zufälliges Item.' },
  event:  { name: 'Schicksal', col: '#8a4fd8', txt: 'Eine Schicksalskarte. Gut, schlecht oder peinlich.' },
  besitz: { name: 'Bauland', col: '#c9b48a', txt: 'Kauf es für 10 Münzen. Wer danach hier landet, zahlt dir 10 Münzen und verliert 1 Leben.' },
  shop:   { name: 'Laden', col: '#f39a1f', txt: 'Beim Vorbeilaufen einkaufen.' },
  cannon: { name: 'Kanone', col: '#23607a', txt: 'Schiesst dich zu einer anderen Kanone. 1 Schaden.' },
  lift:   { name: 'Himmelslift', col: '#ffe9a8', txt: 'Bringt dich sofort eine Ebene hinauf.' },
  loch:   { name: 'Höllenloch', col: '#2a0d10', txt: 'Der Boden geht auf. Du fällst in die Hölle: 2 Schaden.' },
  gold:   { name: 'Goldregen', col: '#ffc53a', txt: '6 Münzen.' },
  segen:  { name: 'Segen', col: '#ffd6e4', txt: 'Volle Leben und 1 Moral.' },
  wunder: { name: 'Wunder', col: '#b9a4ff', txt: 'Etwas Gutes passiert. Garantiert.' },
  spende: { name: 'Opferstock', col: '#9fd8c4', txt: 'Spende 5 Münzen an die ärmste Person: 2 Moral.' },
  riss:   { name: 'Dünne Wolke', col: '#dfeefa', txt: 'Die Wolke reisst. Du fällst auf die Erde: 2 Schaden.' },
  lava:   { name: 'Lava', col: '#ff5a14', txt: '5 Schaden.' },
  schatz: { name: 'Glutschatz', col: '#a8560f', txt: '10 Münzen, aber heiss: 3 Schaden.' },
  rad:    { name: 'Glücksrad des Grauens', col: '#c2185b', txt: 'Dreh das Rad: Reichtum oder Schmerz.' },
  pakt:   { name: 'Teufelspakt', col: '#6d0f1c', txt: 'Der Teufel macht dir ein Angebot. Auch einen Stern.' },
  wette:  { name: 'Teufelswette', col: '#1f1a2b', txt: 'Setz Münzen. Doppelt oder nichts.' },
  steuer: { name: 'Seelensteuer', col: '#5c6470', txt: 'Du verlierst 30 % deiner Münzen.' },
  beil:   { name: 'Fallbeil', col: '#8d99a8', txt: 'Fifty-fifty: 7 Schaden oder 8 Münzen.' },
  hebel:  { name: 'Roter Hebel', col: '#d8231a', txt: 'Du ziehst natürlich trotzdem daran: Inseln wechseln den Platz, Wege gehen auf und zu. Wer auf einer Brücke steht, verliert 2 Leben.' },
  waffe:  { name: 'Superwaffe', col: '#3a3f4a', txt: 'Auf dieser Insel steht eine Superwaffe. Bedienen kostet 40 Münzen und deinen Zug. Wer genau hier landet, findet 5 Münzen.' },
};
/** Felder auf dem Glücksrad */
export const RAD = [{ t: '+15 Münzen', c: 15 }, { t: '−4 Leben', h: -4 }, { t: '2 Items', i: 2 }, { t: 'Halbe Münzen', half: 1 }, { t: '+8 Münzen', c: 8 }, { t: '−7 Leben', h: -7 }, { t: 'Himmelfahrt', up: 1 }, { t: '+6 Leben', h: 6 }];

// wieder: Wer stirbt, kommt gleich zurück. Dann bleibt die Steuerung und es gibt kein Wettbüro
// modes: ffa alle gegen alle, duo Zweierteams, seiten zwei Hälften, boss einer gegen alle. zone: himmel oder hoelle. solo: nur ein Knopf. sc: Punkte anzeigen
export const MODES = { ffa: { name: 'Jeder gegen jeden', txt: 'Freundschaft endet hier.' }, duo: { name: 'Zweierteams', txt: 'Geteiltes Leid ist doppeltes Leid.' }, seiten: { name: 'Zwei Seiten', txt: 'Gut gegen Böse. Oder Böse gegen Böse.' }, boss: { name: 'Einer gegen alle', txt: 'Eine Person bekommt sehr viel Macht. Was soll schiefgehen?' } };
export const MINIS = {
  boden:    { name: 'Bröckelboden', zone: 'himmel', ic: 'riss', modes: ['ffa'], goal: 'Der Boden bricht unter dir weg. Wer zuletzt steht, gewinnt.', act: 'Springen', joke: 'Der Statiker war günstig.' },
  sumo:     { name: 'Himmelssumo', zone: 'himmel', ic: 'ring', modes: ['ffa', 'duo'], goal: 'Schubs alle anderen von der Plattform. Sie schrumpft.', act: 'Schubsen', joke: 'Fliegen ist einfach. Landen auch.' },
  saegen:   { name: 'Sägewerk', zone: 'hoelle', ic: 'saege', modes: ['ffa'], goal: 'Weich den Kreissägen aus. Es werden immer mehr.', act: 'Hechten', joke: 'Heute Tag der offenen Tür. Und des offenen Bauchs.' },
  klavier:  { name: 'Klavierregen', zone: 'himmel', ic: 'klavier', sc: 1, modes: ['ffa', 'duo'], goal: 'Sammle Münzen. Schatten am Boden heisst: Klavier von oben.', act: 'Hechten', joke: 'Chopin war noch nie so eindrücklich.' },
  sense:    { name: 'Sensenhüpfen', zone: 'hoelle', ic: 'sense', modes: ['ffa'], goal: 'Spring über die Sense. Sie wird schneller.', act: 'Springen', joke: 'Hüpfen ist gesund. Nicht hüpfen eher weniger.' },
  ochs:     { name: 'Tod am Berg', zone: 'hoelle', ic: 'reaper', solo: 1, hold: 1, unit: ' m', modes: ['ffa'], goal: 'Lauf nach vorn. Schaut der Sensenmann, bleib stehen.', act: 'Laufen', joke: 'Wer zuckt, zuckt danach noch ein bisschen weiter.' },
  bombe:    { name: 'Heisse Bombe', zone: 'hoelle', ic: 'dynamit', free: 1, modes: ['ffa'], goal: 'Berühre jemanden, um die Bombe loszuwerden.', act: 'Hechten', joke: 'Teilen macht Freude.' },
  nugget:   { name: 'Nuggetfabrik', zone: 'hoelle', ic: 'huhn', sc: 1, modes: ['ffa', 'duo'], goal: 'Fang Hühner und bring sie zum Fleischwolf. Goldene zählen dreifach.', act: 'Schubsen', joke: 'Kopflos-Berta hat Anzeige erstattet.' },
  arena:    { name: 'Gemetzel', zone: 'hoelle', ic: 'dreizack', wieder: 1, sc: 1, modes: ['ffa', 'duo'], goal: 'Schiess auf alle Gegner. Die meisten Abschüsse gewinnen.', act: 'Schiessen', joke: 'Gewalt ist keine Lösung. Aber heute gibt es Münzen dafür.' },
  fallbeil: { name: 'Fallbeil', zone: 'hoelle', ic: 'beil', wieder: 1, solo: 1, sc: 1, free: 1, modes: ['ffa'], goal: 'Der Sensenmann hat euch eingespannt. Zieh den Kopf so spät wie möglich raus.', act: 'Kopf raus', joke: 'Nur Mut. Kopf hoch. Nein, runter.' },
  feuer:    { name: 'Kugelhagel', zone: 'hoelle', ic: 'feuer', modes: ['ffa', 'duo'], goal: 'Weich den Feuerbällen aus.', dgoal: 'Ihr seid zusammengekettet. Trifft es einen, sterben alle an der Kette.', act: 'Hechten', joke: 'Der Dämon meint es nicht persönlich. Doch, eigentlich schon.' },
  farben:   { name: 'Farbenlehre', zone: 'himmel', ic: 'farben', modes: ['ffa'], goal: 'Lauf auf die angezeigte Farbe. Der Rest fällt weg.', act: 'Schubsen', joke: 'Farbenblinde orientieren sich an den Symbolen. Oder am Geschrei.' },
  stuehle:  { name: 'Reise nach Jerusalem', zone: 'himmel', ic: 'thron', free: 1, modes: ['ffa'], goal: 'Stoppt die Musik, brauchst du einen Thron. Wer steht, wird vom Blitz getroffen.', act: 'Schubsen', joke: 'Kindergeburtstag, aber mit Folgen.' },
  turm:     { name: 'Turmbau zu Babel', zone: 'himmel', ic: 'turm', solo: 1, sc: 1, modes: ['ffa'], goal: 'Stopp den Block genau über dem Turm. Wer höher baut, gewinnt.', act: 'Setzen', joke: 'Baubewilligung? Nie gehört.' },
  angeln:   { name: 'Seelenangeln', zone: 'hoelle', ic: 'angel', solo: 1, sc: 1, modes: ['ffa'], goal: 'Zieh erst, wenn der Schwimmer ganz untergeht. Gold zählt 3, Bomben kosten 2.', act: 'Ziehen', joke: 'Petri Heil. Er kann dir hier unten auch nicht helfen.' },
  malen:    { name: 'Blutbad', zone: 'hoelle', ic: 'farbe', sc: 1, unit: ' %', modes: ['ffa', 'duo'], goal: 'Färbe möglichst viel Boden ein.', act: 'Platsch', joke: 'Geht mit kaltem Wasser wieder raus.' },
  rennen:   { name: 'Sargrennen', zone: 'hoelle', ic: 'sarg', sc: 1, pre: 'R', modes: ['ffa'], goal: 'Vier Runden um den Friedhof. Glutpfützen bringen dich ins Schleudern.', act: 'Turbo', joke: 'Wer bremst, liegt länger.' },
  flattern: { name: 'Flatterstunde', zone: 'hoelle', ic: 'fluegel', solo: 1, sc: 1, modes: ['ffa'], goal: 'Flattere zwischen den Säulen durch. Wer die meisten schafft, gewinnt.', act: 'Flattern', joke: 'Die Flügel sind geliehen. Die Schwerkraft nicht.' },
  kick:     { name: 'Schädelkick', zone: 'himmel', ic: 'schaedel', sc: 1, modes: ['seiten'], goal: 'Kickt den Schädel ins gegnerische Tor. Drei Tore gewinnen.', act: 'Kicken', joke: 'Kopfball ist bei uns wörtlich gemeint.' },
  seil:     { name: 'Seilziehen', zone: 'hoelle', ic: 'seil', solo: 1, modes: ['seiten'], goal: 'Drück genau, wenn der Ring das Herz trifft. Zieht die anderen in die Lava.', act: 'Ziehen', joke: 'Teambuilding. Danach ist ein Team weniger da.' },
  faust:    { name: 'Teufelsfaust', zone: 'hoelle', ic: 'faust', modes: ['boss'], goal: 'Weich der Faust aus, bis die Zeit um ist.', act: 'Hechten', bgoal: 'Du steuerst die Faust. Zerquetsch alle.', bact: 'Zuschlagen', joke: 'Ein klassischer Fall von Führungsstil.' },
  kugel:    { name: 'Kegelabend', zone: 'himmel', ic: 'kugel', modes: ['boss'], goal: 'Lass dich nicht von der Plattform kegeln.', act: 'Hechten', bgoal: 'Du bist die Kugel. Räum alle ab.', bact: 'Rollen', joke: 'Alle Neune. Oder wie viele ihr halt seid.' },
  seuche:   { name: 'Die Seuche', zone: 'hoelle', ic: 'gift', wieder: 1, modes: ['boss'], goal: 'Lass dich nicht anstecken.', act: 'Hechten', bgoal: 'Steck alle an, bevor die Zeit um ist.', bact: 'Hechten', joke: 'Abstand halten. Das kennen wir ja.' },
  laby:     { name: 'Labyrinth', zone: 'hoelle', ic: 'labyrinth', modes: ['boss'], goal: 'Sammelt alle Seelen ein. Lasst euch nicht erwischen.', act: 'Hechten', bgoal: 'Du bist der Minotaurus. Fang sie, bevor alle Seelen weg sind.', bact: 'Brüllen', joke: 'Der Ausgang ist gleich da, wo keiner ist.' },
  drache:   { name: 'Drachenzähmen', zone: 'hoelle', ic: 'drache', modes: ['boss'], goal: 'Hol Weihwasser und wirf es auf den Boss. Bei der dritten Verbrennung bist du raus.', act: 'Werfen', bgoal: 'Ziel mit links und rechts. Halte den Knopf, um Feuer zu speien. Überhitz nicht.', bact: 'Feuer', bhold: 1, joke: 'Mundgeruch ist heilbar. Das hier nicht.' },
  quiz:     { name: 'Das Jüngste Quiz', zone: 'himmel', ic: 'jquiz', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo', 'seiten'], goal: 'Sieben Fragen. Schnell und richtig gibt am meisten Punkte. Falsch gibt Strom.', act: '', joke: 'Es gibt keine dummen Fragen. Nur dumme Antworten.' },
  schaetz:  { name: 'Schätz dich tot', zone: 'hoelle', ic: 'waage', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo'], goal: 'Stell den Regler. Wer am nächsten liegt, gewinnt. Wer am weitesten daneben liegt, kriegt den Amboss.', act: '', joke: 'Deine Lebenserwartung schätzen wir lieber nicht.' },
  zeit:     { name: 'Zeitmaschine', zone: 'hoelle', ic: 'zeitm', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo'], goal: 'Ein absurdes Ereignis wird genannt, und alle sind wahr. Stell mit dem Regler das Jahr ein und drück auf Abreisen. Wer am nächsten dran ist, gewinnt. Wer am weitesten weg ist, landet unter einem Dinosaurier.', act: '', joke: 'Früher war alles besser. Gleich folgen fünf Gegenbeweise.' },
  wahr:     { name: 'Himmel oder Hölle', zone: 'himmel', ic: 'halo2', wieder: 1, sc: 1, free: 1, modes: ['ffa'], goal: 'Stimmt der Satz, lauf nach links. Stimmt er nicht, lauf nach rechts. Auf der falschen Seite geht die Klappe auf.', act: 'Schubsen', joke: 'Einfach der Masse nach. Das ging noch nie schief.' },
  umriss:   { name: 'Kreideumriss', zone: 'hoelle', ic: 'umriss', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo', 'seiten'], goal: 'Welches Land liegt hier am Boden? Erkenne es am Umriss.', act: '', joke: 'Die Spurensicherung hat ganze Arbeit geleistet.' },
  flagge:   { name: 'Halbmast', zone: 'himmel', ic: 'flagge', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo', 'seiten'], goal: 'Zu welchem Land gehört die Flagge?', act: '', joke: 'Eine Schweigeminute für dein Geografiewissen.' },
  wort:     { name: 'Letzte Worte', zone: 'hoelle', ic: 'wort', sc: 1, panel: 1, modes: ['ffa'], goal: 'Errate Wörter mit fünf Buchstaben, ohne Umlaute. Rot sitzt richtig, Gold kommt an anderer Stelle vor.', act: '', joke: 'Goethe sagte «Mehr Licht». Du sagst «XYLOF».' },
  op:       { name: 'Dr. med. Pfusch', zone: 'hoelle', ic: 'op', sc: 1, panel: 1, modes: ['ffa'], goal: 'Zieh die Organe mit der Pinzette heraus. Jedes gibt 5 Punkte. Berührst du den Rand, gibt es einen Schlag und 2 Punkte weniger.', act: '', joke: 'Der Patient ist wach. Das spart Narkosekosten.' },
  zaehlen:  { name: 'Seelen zählen', zone: 'himmel', ic: 'engel', sc: 1, free: 1, panel: 1, modes: ['ffa'], goal: 'Wie viele Seelen ziehen vorbei? Zähl mit und stell den Regler.', act: '', joke: 'Hilft beim Einschlafen. Für immer.' },
  schere:   { name: 'Sense, Stein, Tuch', zone: 'hoelle', ic: 'sense', sc: 1, free: 1, panel: 1, modes: ['ffa', 'seiten'], goal: 'Sense schlägt Tuch, Tuch schlägt Stein, Stein schlägt Sense. Je mehr du schlägst, desto mehr Punkte.', act: '', joke: 'Hier wird noch richtig geschnitten.' },
  stopp:    { name: 'Herzstillstand', zone: 'hoelle', ic: 'heart', solo: 1, sc: 1, free: 1, panel: 1, modes: ['ffa'], goal: 'Die Uhr verschwindet. Drück genau dann, wenn die Zeit um ist.', act: 'Stopp', joke: 'Deine innere Uhr geht nach. Oder du bist schon tot.' },
  orgel:    { name: 'Orgel des Grauens', zone: 'hoelle', ic: 'orgel', free: 1, panel: 1, modes: ['ffa'], goal: 'Merk dir die Töne und spiel sie nach. Wer sich verspielt, wird flambiert.', act: '', joke: 'Beerdigung mit Wunschkonzert.' },
  takt:     { name: 'Höllendisco', zone: 'hoelle', ic: 'disco', sc: 1, panel: 1, modes: ['ffa', 'seiten'], goal: 'Drück den Pfeil genau dann, wenn er unten ankommt.', act: '', joke: 'Tanz, als würde niemand zuschauen. Es schauen alle zu.' },
  mahl:     { name: 'Henkersmahlzeit', zone: 'hoelle', ic: 'teller', solo: 1, sc: 1, modes: ['ffa'], goal: 'Iss, was schmeckt, und lass das Verdorbene stehen. Schnelle bekommen mehr.', act: 'Fressen', joke: 'Das Ablaufdatum ist nur eine Empfehlung.' },
  schlange: { name: 'Darmverschluss', zone: 'hoelle', ic: 'darm', modes: ['ffa', 'duo'], goal: 'Du ziehst deinen Darm hinter dir her. Fahr in keinen hinein und nicht in die Wand.', act: 'Vollgas', joke: 'Acht Meter davon hast du immer dabei. Jetzt sieht man sie auch.' },
  abwurf:   { name: 'Völkerball', zone: 'hoelle', ic: 'schaedel', modes: ['seiten', 'boss'], goal: 'Heb Schädel auf und wirf sie auf die anderen. Nach drei Treffern bist du raus.', act: 'Werfen', bgoal: 'Du hältst mehr aus. Wirf alle ab, bevor sie dich kleinkriegen.', bact: 'Werfen', joke: 'Wer als Letztes ins Team gewählt wurde, darf heute härter werfen.' },
  strasse:  { name: 'Autobahn zur Hölle', zone: 'hoelle', ic: 'auto', wieder: 1, sc: 1, modes: ['ffa'], goal: 'Lauf über die Strasse, dann wieder zurück. Jede Überquerung zählt.', act: 'Hechten', joke: 'Der Leichenwagen nimmt dich gleich mit. Sehr praktisch.' },
  kanone:   { name: 'Letzter Flug', zone: 'himmel', ic: 'kanone', solo: 1, sc: 1, unit: ' m', modes: ['ffa'], goal: 'Drück einmal für den Winkel und einmal für die Kraft. Drei Schüsse, der weiteste zählt.', act: 'Zünden', joke: 'Handgepäck ist erlaubt. Landung ist nicht inbegriffen.' },
  ballon:   { name: 'Blähungen', zone: 'hoelle', ic: 'ballon', wieder: 1, solo: 1, hold: 1, sc: 1, free: 1, modes: ['ffa'], goal: 'Halte gedrückt, um dich aufzublasen. Lass los, bevor es alle zerreisst.', act: 'Aufblasen', joke: 'Es waren die Bohnen.' },
  grab:     { name: 'Grabräuber', zone: 'hoelle', ic: 'grab', sc: 1, modes: ['ffa', 'duo'], goal: 'Buddle Gräber auf. Gold glitzert manchmal durch die Erde. Manche Bewohner sind wach.', act: 'Buddeln', joke: 'Erbschaft zum Selbermachen.' },
  glas:     { name: 'Zerbrechlich', zone: 'himmel', ic: 'glas', wieder: 1, modes: ['ffa'], goal: 'Nur manche Glasplatten halten. Wer zuerst drüben ist, gewinnt.', act: 'Schubsen', joke: 'Lass ruhig jemand anderen vorgehen.' },
  rodeln:   { name: 'Sauritt', zone: 'hoelle', ic: 'sau', modes: ['ffa'], goal: 'Weich Felsen aus und spring über Zäune. Jeder Rempler bringt dich näher an den Fleischwolf.', act: 'Springen', joke: 'Das Schwein weiss, wo es endet. Du noch nicht.' },
  jagd:     { name: 'Teufelsjagd', zone: 'himmel', ic: 'ziel', sc: 1, modes: ['ffa', 'duo'], goal: 'Ziel auf die Teufel. Goldene zählen dreifach. Triffst du einen Engel, verlierst du 2 Punkte.', act: 'Schiessen', joke: 'Die Engel sind versichert. Du nicht.' },
  seiltanz: { name: 'Am seidenen Faden', zone: 'himmel', ic: 'seiltanz', modes: ['ffa'], goal: 'Halte das Gleichgewicht mit links und rechts. Der Wind hilft nicht.', act: '', joke: 'Das Netz ist in der Wäsche.' },
  fress:    { name: 'Fresssack', zone: 'hoelle', ic: 'fress', wieder: 1, sc: 1, unit: ' kg', modes: ['ffa', 'duo'], goal: 'Friss Häppchen und werde fett. Wer deutlich kleiner ist als du, ist auch ein Häppchen.', act: 'Sprung', joke: 'Diät ist morgen. Für dich eher nie.' },
  krone:    { name: 'Dornenkrone', zone: 'himmel', ic: 'krone', sc: 1, modes: ['ffa', 'duo'], goal: 'Trag die Krone, solange du kannst. Die anderen schubsen sie dir vom Kopf.', act: 'Schubsen', joke: 'Schwer ist das Haupt. Leicht ist der Hals.' },
  zensur:   { name: 'Verbotene Worte', zone: 'hoelle', ic: 'piep', sc: 1, free: 1, panel: 1, modes: ['ffa', 'seiten'], goal: 'Eine Person erklärt laut ein Wort, ohne die verbotenen Wörter zu sagen. Alle anderen raten: tippen oder rufen. Eine Person hört als Zensur mit und drückt den Piepser.', act: '', joke: 'Ohne Mikrofon darfst du Tipps schreiben. Fluchen geht auch schriftlich.' },
  bluff:    { name: 'Lügen haben kurze Beine', zone: 'hoelle', ic: 'luegen', sc: 1, free: 1, panel: 1, modes: ['ffa'], goal: 'Der Satz hat eine Lücke. Erfinde eine glaubhafte Lüge und finde danach die Wahrheit. Wer andere hereinlegt, bekommt Punkte.', act: '', joke: 'Endlich zahlt sich deine Kindheit aus.' },
  herde:    { name: 'Herdentrieb', zone: 'himmel', ic: 'schaf', sc: 1, free: 1, panel: 1, modes: ['ffa'], goal: 'Es gibt keine richtige Antwort. Punkte bekommt, wer dasselbe wählt wie die meisten.', act: '', joke: 'Eigene Meinungen bitte an der Garderobe abgeben.' },
  werwohl:  { name: 'Wer von uns?', zone: 'hoelle', ic: 'zeige', sc: 1, free: 1, panel: 1, modes: ['ffa'], goal: 'Stimmt ab, auf wen der Satz passt. Wer mit der Mehrheit zeigt, bekommt Punkte. Wer gewählt wird, bekommt Schmerzensgeld und einen Amboss.', act: '', joke: 'Freundschaften enden meistens leiser.' },
  hiero:    { name: 'Hieroglyphen', zone: 'himmel', ic: 'pyramide', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo', 'seiten'], goal: 'Was bedeuten die Bildchen? Schnell und richtig gibt am meisten.', act: '', joke: 'Fünftausend Jahre Schrift, und wir sind wieder bei kleinen Bildchen.' },
  lexikon:  { name: 'Lexikon des Grauens', zone: 'hoelle', ic: 'lexi', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo', 'seiten'], goal: 'Diese Wörter gibt es wirklich. Eine Bedeutung stimmt, drei sind erfunden.', act: '', joke: 'Bildung ist, was übrig bleibt, wenn der Strom weg ist.' },
  reihe:    { name: 'Ordnung muss sein', zone: 'himmel', ic: 'ordnung', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo', 'seiten'], goal: 'Tippe die vier Dinge in der richtigen Reihenfolge an.', act: '', joke: 'Alphabetisch sortieren gilt nicht. Nach Geruch auch nicht.' },
  rechnen:  { name: 'Milchbüchleinrechnung', zone: 'hoelle', ic: 'abakus', sc: 1, panel: 1, modes: ['ffa', 'seiten'], goal: 'Löse so viele Rechnungen wie möglich. Richtig gibt 2 Punkte, ein Fehler kostet einen Punkt und eine Sekunde.', act: '', joke: 'Der Teufel rechnet auch. Nur mit Zinsen.' },
  paare:    { name: 'Gedächtnisverlust', zone: 'himmel', ic: 'memo', sc: 1, panel: 1, modes: ['ffa'], goal: 'Dreh zwei Karten um und finde alle acht Paare. Wer schneller fertig ist, bekommt mehr.', act: '', joke: 'Wie hiess das Spiel noch gleich?' },
  kuckuck:  { name: 'Kuckucksei', zone: 'himmel', ic: 'kuckuck', sc: 1, panel: 1, modes: ['ffa', 'seiten'], goal: 'Ein Bild sieht anders aus als alle anderen. Tippe es an, so oft du kannst.', act: '', joke: 'Eins gehört nicht dazu. Wie du an Weihnachten.' },
  stroop:   { name: 'Farbenblind', zone: 'hoelle', ic: 'pinsel', sc: 1, panel: 1, modes: ['ffa', 'seiten'], goal: 'Welche Farbe hat die Tinte? Lies nicht das Wort. Ausser es wird ausdrücklich danach gefragt.', act: '', joke: 'Dein Hirn hat zwei Hälften. Beide sind dagegen.' },
  planke:   { name: 'Auf dünnem Brett', zone: 'hoelle', ic: 'brettle', sc: 1, panel: 1, modes: ['ffa'], goal: 'Rate Buchstaben und löse das Rätsel. Jeder Fehler sägt ein Brett unter dir weg. Nach dem sechsten gehst du baden.', act: '', joke: 'Unten ist Lava. Oben ist auch nicht viel los.' },
  karte:    { name: 'Wo liegt der Hund begraben?', zone: 'himmel', ic: 'globus', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo', 'seiten'], goal: 'Steck deine Nadel dorthin, wo der Ort liegt. Je näher, desto mehr Punkte.', act: '', joke: 'Dein Navi hat heute frei.' },
  pixel:    { name: 'Verpixelt', zone: 'himmel', ic: 'pixelz', sc: 1, free: 1, panel: 1, modes: ['ffa', 'duo', 'seiten'], goal: 'Das Bild wird langsam scharf. Erkenne es möglichst früh.', act: '', joke: 'So sieht dich dein Augenarzt.' },
  einsam:   { name: 'Einsame Seele', zone: 'hoelle', ic: 'einsam', sc: 1, free: 1, panel: 1, modes: ['ffa'], goal: 'Nimm die kleinste Zahl, die sonst niemand nimmt.', act: '', joke: 'Endlich ein Spiel, in dem es hilft, allein zu sein.' },
  putsch:   { name: 'Putschautos', zone: 'hoelle', ic: 'putsch', sc: 1, modes: ['ffa', 'duo'], goal: 'Ramme die anderen. Je schneller du triffst, desto mehr Punkte gibt es. Wer gerammt wird, dreht sich im Kreis.', act: 'Turbo', joke: 'Der Beifahrersitz ist noch warm. Der Beifahrer nicht.' },
  schafe:   { name: 'Schafspelz', zone: 'himmel', ic: 'wolf', modes: ['boss'], goal: 'Du steckst in einem Schafspelz. Verhalte dich wie ein echtes Schaf und friss Blumen, ohne aufzufallen.', act: 'Fressen', bgoal: 'Zwischen den Schafen verstecken sich die anderen. Finde und triff sie, bevor dir die Schüsse ausgehen.', bact: 'Schiessen', joke: 'Mäh ist keine Verteidigungsstrategie. Es ist die einzige.' },
  urnen:    { name: 'Urnencurling', zone: 'himmel', ic: 'urnec', sc: 1, free: 1, modes: ['ffa', 'duo'], goal: 'Ziel mit links und rechts und schieb deine Urne im richtigen Moment ab. Je näher am Herz sie liegen bleibt, desto mehr Punkte. Andere wegkicken ist erlaubt.', act: 'Schieben', joke: 'Opa wollte schon immer aufs Eis.' },
  fladen:   { name: 'Kuhfladen-Bingo', zone: 'himmel', ic: 'fladen', sc: 1, modes: ['ffa', 'duo'], goal: 'Bring die Kuh dazu, ihr Geschäft auf deiner Farbe zu machen. Schieb sie an oder erschreck sie. Goldene Fladen zählen dreifach.', act: 'Muh!', joke: 'Das ist kein Mist. Doch, genau das ist es.' },
  freifall: { name: 'Freier Fall', zone: 'himmel', ic: 'schirm', sc: 1, free: 1, modes: ['ffa'], goal: 'Fang Münzen und weich allem aus, was entgegenkommt. Zieh die Reissleine so spät wie möglich, aber über 220 Metern.', act: 'Reissleine', joke: 'Der Schirm wurde von der Praktikantin gefaltet. An ihrem ersten Tag.' },
  ruehr:    { name: 'Rühr dich!', zone: 'hoelle', ic: 'caquelon', sc: 1, modes: ['ffa'], goal: 'Dreh den Stick im Kreis und halte den Zeiger im grünen Bereich. Zu langsam brennt das Fondue an, zu schnell spritzt es.', act: '', joke: 'Wer sein Brot verliert, muss nackt in den Schnee. Hausordnung.' },
  luzi:     { name: 'Luzifer sagt', zone: 'hoelle', ic: 'mega', sc: 1, free: 1, modes: ['ffa'], goal: 'Tu, was befohlen wird, aber nur, wenn wirklich Luzifer es sagt. Sonst rührst du keinen Finger.', act: 'Drücken', joke: 'Endlich ein Chef, der sagt, was er will.' },
  heilig:   { name: 'Heiligenschein-Diebstahl', zone: 'himmel', ic: 'schein', sc: 1, modes: ['ffa', 'duo'], goal: 'Klau den anderen ihre Heiligenscheine. Jeder Schein auf deinem Kopf bringt jede Sekunde einen Punkt. Greifst du im gleichen Moment zu wie die andere Person, wehrst du ab.', act: 'Klauen', joke: 'Du sollst nicht stehlen. Ausser jetzt.' },
  amt:      { name: 'Bürokratie der Unterwelt', zone: 'hoelle', ic: 'akte', sc: 1, panel: 1, modes: ['ffa'], goal: 'Lies die Akte und entscheide: Himmel oder Hölle? Richtig gibt 2 Punkte, falsch kostet 2. Beachte die Weisung oben, sie geht immer vor.', act: '', joke: 'Bitte ziehen Sie eine Nummer. Es dauert nur eine Ewigkeit.' },
  zorn:     { name: 'Göttlicher Zorn', zone: 'himmel', ic: 'zorn', modes: ['ffa'], goal: 'Weich den Blitzen aus. Der Boden leuchtet, bevor es einschlägt. Der erste Treffer versengt dich, der zweite ist der letzte.', act: 'Hechten', joke: 'Er hat schlecht geschlafen. Seit dreitausend Jahren.' },
  wunsch:   { name: 'Der letzte Wunsch', zone: 'himmel', ic: 'wunsch', sc: 1, modes: ['ffa', 'duo'], goal: 'Fang die Wünsche, die vom Himmel fallen. Goldene zählen 5. Lass Verfluchtes liegen, es kostet 3 Punkte.', act: 'Hechten', joke: 'Noch einmal ausschlafen. Dafür ist es jetzt zu spät. Oder genau richtig.' },
  bau:      { name: 'Himmlische Baustelle', zone: 'himmel', ic: 'kran', sc: 1, unit: ' m', modes: ['ffa'], goal: 'Steuere den Haken und stapel Wolken zu einem hohen Turm. Halte das Gewicht in der Mitte, sonst kippt er. Vorsicht bei Wind.', act: 'Loslassen', joke: 'Der Statiker ist auch schon hier oben. Er arbeitet aber nicht mehr.' },
  hoerner:  { name: 'Hörner wachsen', zone: 'hoelle', ic: 'hoerner', sc: 1, unit: ' cm', modes: ['ffa', 'duo'], goal: 'Friss Glut und Chilis, dann wachsen deine Hörner. Je breiter sie sind, desto leichter trifft dich eine Feuerkugel, und dann bricht ein Drittel ab.', act: 'Rammen', joke: 'Es kommt sehr wohl auf die Grösse an.' },
  zielen:   { name: 'Zielwasser', zone: 'hoelle', ic: 'pissoir', sc: 1, modes: ['ffa'], goal: 'Halte den Strahl auf die Fliege, bis sie ersäuft. Danebenzielen kostet Punkte. Mit dem Knopf rempelst du die Nachbarn an.', act: 'Rempeln', joke: 'Bitte nähertreten. Er ist kürzer, als du denkst. Der Abstand.' },
  maler:    { name: 'Künstlerpech', zone: 'himmel', ic: 'palette', sc: 1, free: 1, panel: 1, modes: ['ffa'], goal: 'Eine Person zeichnet, alle anderen raten. Wer schneller errät, bekommt mehr. Wer zeichnet, bekommt so viel wie die Ratenden im Schnitt.', act: '', joke: 'Kunst kommt von Können. Heute kommt sie von dir.' },
  rohr:     { name: 'Rohrbruch', zone: 'hoelle', ic: 'rohrk', sc: 1, panel: 1, modes: ['ffa', 'seiten'], goal: 'Dreh die Rohre, bis die Brühe von links im WC rechts ankommt. Wer mehr Leitungen flickt, gewinnt.', act: '', joke: 'Der Sanitär kommt zwischen 8 und 17 Uhr. Im März.' },
};

const pick = (a, r) => a[Math.floor(r() * a.length)];
export { LINES, ORDEN, line, obituary } from './sprueche.js';

// Schicksalskarten: fx beschreibt nur Daten, die Regeln stehen in host.js
export const FATES = [
  { t: 'Erbschaft', d: 'Dein Onkel ist verstorben. Du hast ein Alibi. Fast.', fx: { coins: 8 } },
  { t: 'Zahnarzt', d: 'Ohne Narkose, dafür mit Anlauf. Den Goldzahn darfst du verkaufen.', fx: { hp: -3, coins: 6 } },
  { t: 'Organspendeausweis', d: 'Du hast das Kleingedruckte nicht gelesen. Eine Niere ist schon weg.', fx: { hp: -2, coins: 7 } },
  { t: 'Leichenmahl', d: 'Fremde Beerdigung, gutes Buffet. Niemand hat gefragt, wer du bist.', fx: { hp: 4 } },
  { t: 'Vorsorge', d: 'Du zahlst dein Begräbnis im Voraus. Man wollte nicht sagen, warum so dringend.', fx: { coins: -6 } },
  { t: 'Klavierkonzert', d: 'Freiluftkonzert. Die Klaviere kommen von oben.', fx: { all: -2 } },
  { t: 'Kollekte', d: 'Alle spenden dir 3 Münzen für dein neues Bein.', fx: { collect: 3 } },
  { t: 'Leidmahl auf deine Rechnung', d: 'Du bezahlst allen anderen 2 Münzen. Sie weinen vor Glück.', fx: { collect: -2 } },
  { t: 'Der Geier', d: 'Ein Geier hält dich für Aas und nimmt dich mit. Er riecht das von weitem.', fx: { hp: -1, tele: 1 } },
  { t: 'Sterbeversicherung', d: 'Endlich eine Versicherung, die etwas bringt: eine gebrauchte Rüstung. Innen etwas feucht.', fx: { armor: 1 } },
  { t: 'Paket ohne Absender', d: 'Es tickt. Es war eine Uhr. Und ein Item.', fx: { item: 1 } },
  { t: 'Paket ohne Absender', d: 'Es tickt. Es war keine Uhr.', fx: { hp: -4 } },
  { t: 'Umzug', d: 'Der Stern zieht weg. Die Nachbarn waren ihm zu tot.', fx: { star: 1 } },
  { t: 'Verwechslung', d: 'Im Leichenschauhaus wurden zwei Zettel vertauscht. Du tauschst den Platz.', fx: { swap: 1 } },
  { t: 'Kündigung', d: 'Die Erde hat dich fristlos entlassen. Unten sind noch Stellen frei.', fx: { lv: -1 } },
  { t: 'Beförderung', d: 'Eine Verwechslung im Büro. Du darfst nach oben, bis es jemand merkt.', fx: { lv: 1 } },
  { t: 'Beichte', d: 'Der Pfarrer hat geweint, dann gelacht, dann gekündigt. Du fühlst dich besser.', fx: { moral: 3 } },
  { t: 'Testament', d: 'Wer am wenigsten Münzen hat, erbt 8. Mitleid ist die ehrlichste Form von Verachtung.', fx: { poor: 8 } },
];
// Im Himmel gibt es nur gute Karten
export const WONDERS = [
  { t: 'Manna', d: 'Brot fällt vom Himmel. Hart, aber gratis.', fx: { hp: 5 } },
  { t: 'Klingelbeutel', d: 'Jemand hat ihn stehen lassen. Du trägst ihn heim.', fx: { coins: 10 } },
  { t: 'Engelsgeduld', d: 'Du hast eine Stunde Harfe gehört, ohne zu weinen.', fx: { moral: 3 } },
  { t: 'Fundbüro des Himmels', d: 'Lauter Dinge, die Verstorbene nicht mehr brauchen.', fx: { item: 2 } },
  { t: 'Heiligsprechung', d: 'Aus Versehen. Alle zahlen dir 3 Münzen Eintritt.', fx: { collect: 3 } },
  { t: 'Schutzweste', d: 'Petrus räumt den Keller auf. Rüstung, kaum gebraucht.', fx: { armor: 1, coins: 4 } },
];
/** Texte der Ein-Stern-Bewertung */
export const REZENSION = ['Unfreundlich, roch komisch.', 'War tot. Hat trotzdem nicht aufgehört zu reden.', 'Ein Stern, weil null nicht geht.', 'Kam zu spät zur eigenen Beerdigung.', 'Mein Hund hat geweint. Ich habe keinen Hund.', 'Nie wieder. Letztes Mal war auch schon nie wieder.', 'Sah auf dem Foto lebendiger aus.', 'Würde ich nicht einmal meiner Schwiegermutter empfehlen.', 'Der Service war kalt. Die Person auch.'];
export const CHAT_MAX = 140;
/** Eingehender Text wird immer gekürzt und von Steuerzeichen befreit */
export const cleanChat = (s) => (typeof s === 'string' ? [...s.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, (c) => (c === '\u200d' ? c : ' ')).replace(/\s+/g, ' ').trim()].slice(0, CHAT_MAX).join('') : '');

/** Reaktionen, die am Fernseher kleben bleiben und das Bild verdecken. Sie haben eine Abklingzeit, je mehr mitspielen, desto länger */
export const WURF = new Set(['tomate', 'ei', 'torte', 'klo']), wurfPause = (people) => Math.max(8, 2 * people.filter((p) => !p.npc && !p.bot && p.on && p.id !== 'host').length) * 1000;
