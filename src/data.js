// Alle Texte, Figuren, Items und Zahlen des Spiels. Hier lässt sich am einfachsten schrauben.
export const RULES = {
  maxHp: 8, startCoins: 10, starPrice: 20, coin: 3, loss: 3, heart: 3, trap: 4, bump: 4,
  deathShare: 0.4, maxItems: 5, itemsPerTurn: 2, drops: 6, moralMax: 10, die: 10, minPlayers: 2, maxPlayers: 16, soloMax: 8,
  rewards: [10, 7, 5, 4, 3, 2, 1, 1],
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
  dieb:      { name: 'Seelenfänger', txt: 'Stiehl jemandem einen Stern.', cost: 28, target: true, boese: 4 },
};
export const ITEM_POOL = ['doppel', 'doppel', 'doppel', 'dreifach', 'zinken', 'zinken', 'rakete', 'rakete', 'falle', 'falle', 'koffer', 'koffer', 'koffer', 'niere', 'niere', 'ruestung', 'ruestung', 'sarg', 'saege', 'saege', 'klavier', 'express', 'fluegel', 'falltuer', 'magnet', 'magnet', 'dynamit', 'dynamit', 'blitz', 'blitz', 'gift', 'gift', 'voodoo', 'zement', 'zement', 'engel', 'kuchen', 'kuchen', 'ablass', 'bankraub', 'umzug', 'los', 'los', 'dreizack'];
/** Läden je Ebene. f ist der Preisfaktor */
export const SHOPS = {
  1: { name: 'Himmlische Boutique', f: 1, goods: ['zinken', 'doppel', 'dreifach', 'koffer', 'ruestung', 'engel', 'kuchen', 'ablass', 'fluegel', 'umzug', 'express', 'los', 'blitz'] },
  0: { name: 'Laden «Zum letzten Hemd»', f: 1, goods: ['doppel', 'dreifach', 'zinken', 'rakete', 'falle', 'koffer', 'niere', 'ruestung', 'sarg', 'saege', 'klavier', 'express', 'fluegel', 'falltuer', 'magnet', 'dynamit', 'gift', 'zement', 'kuchen', 'engel', 'umzug', 'los', 'voodoo'] },
  '-1': { name: 'Schwarzmarkt', f: 0.75, goods: ['rakete', 'saege', 'dreizack', 'gift', 'voodoo', 'falltuer', 'dynamit', 'niere', 'klavier', 'bankraub', 'dieb', 'dieb', 'fluegel', 'magnet', 'falle'] },
};

export const SPACES = {
  start:  { name: 'Empfang', col: '#f7efe0', txt: 'Beim Vorbeilaufen 5 Münzen und 3 Leben.' },
  coin:   { name: 'Münzen', col: '#2f8df0', txt: '3 Münzen.' },
  loss:   { name: 'Verlust', col: '#e0304a', txt: 'Du verlierst 3 Münzen.' },
  heart:  { name: 'Leben', col: '#ff6fa3', txt: '3 Leben.' },
  trap:   { name: 'Falle', col: '#55505f', txt: '4 Schaden. Jede Insel tötet anders.' },
  item:   { name: 'Item', col: '#35b86b', txt: 'Ein zufälliges Item.' },
  event:  { name: 'Schicksal', col: '#8a4fd8', txt: 'Eine Schicksalskarte. Gut, schlecht oder peinlich.' },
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
};
/** Felder auf dem Glücksrad */
export const RAD = [{ t: '+15 Münzen', c: 15 }, { t: '−4 Leben', h: -4 }, { t: '2 Items', i: 2 }, { t: 'Halbe Münzen', half: 1 }, { t: '+8 Münzen', c: 8 }, { t: '−7 Leben', h: -7 }, { t: 'Himmelfahrt', up: 1 }, { t: '+6 Leben', h: 6 }];

// modes: ffa alle gegen alle, duo Zweierteams, seiten zwei Hälften, boss einer gegen alle. zone: himmel oder hoelle. solo: nur ein Knopf. sc: Punkte anzeigen
export const MODES = { ffa: { name: 'Jeder gegen jeden', txt: 'Freundschaft endet hier.' }, duo: { name: 'Zweierteams', txt: 'Geteiltes Leid ist doppeltes Leid.' }, seiten: { name: 'Zwei Seiten', txt: 'Gut gegen Böse. Oder Böse gegen Böse.' }, boss: { name: 'Einer gegen alle', txt: 'Eine Person bekommt sehr viel Macht. Was soll schiefgehen?' } };
export const MINIS = {
  boden:    { name: 'Bröckelboden', zone: 'himmel', ic: 'riss', modes: ['ffa', 'duo'], goal: 'Der Boden bricht unter dir weg. Wer zuletzt steht, gewinnt.', act: 'Springen', joke: 'Der Statiker war günstig.' },
  sumo:     { name: 'Himmelssumo', zone: 'himmel', ic: 'ring', modes: ['ffa', 'duo'], goal: 'Schubs alle anderen von der Plattform. Sie schrumpft.', act: 'Schubsen', joke: 'Fliegen ist einfach. Landen auch.' },
  saegen:   { name: 'Sägewerk', zone: 'hoelle', ic: 'saege', modes: ['ffa'], goal: 'Weich den Kreissägen aus. Es werden immer mehr.', act: 'Hechten', joke: 'Heute Tag der offenen Tür. Und des offenen Bauchs.' },
  klavier:  { name: 'Klavierregen', zone: 'himmel', ic: 'klavier', sc: 1, modes: ['ffa', 'duo'], goal: 'Sammle Münzen. Schatten am Boden heisst: Klavier von oben.', act: 'Hechten', joke: 'Chopin war noch nie so eindrücklich.' },
  sense:    { name: 'Sensenhüpfen', zone: 'hoelle', ic: 'sense', modes: ['ffa'], goal: 'Spring über die Sense. Sie wird schneller.', act: 'Springen', joke: 'Hüpfen ist gesund. Nicht hüpfen eher weniger.' },
  ochs:     { name: 'Tod am Berg', zone: 'hoelle', ic: 'reaper', solo: 1, hold: 1, unit: ' m', modes: ['ffa'], goal: 'Lauf nach vorn. Schaut der Sensenmann, bleib stehen.', act: 'Laufen', joke: 'Wer zuckt, zuckt danach noch ein bisschen weiter.' },
  bombe:    { name: 'Heisse Bombe', zone: 'hoelle', ic: 'dynamit', free: 1, modes: ['ffa'], goal: 'Berühre jemanden, um die Bombe loszuwerden.', act: 'Hechten', joke: 'Teilen macht Freude.' },
  nugget:   { name: 'Nuggetfabrik', zone: 'hoelle', ic: 'huhn', sc: 1, modes: ['ffa', 'duo'], goal: 'Fang Hühner und bring sie zum Fleischwolf. Goldene zählen dreifach.', act: 'Schubsen', joke: 'Kopflos-Berta hat Anzeige erstattet.' },
  arena:    { name: 'Gemetzel', zone: 'hoelle', ic: 'dreizack', sc: 1, modes: ['ffa', 'duo'], goal: 'Schiess auf alle Gegner. Die meisten Abschüsse gewinnen.', act: 'Schiessen', joke: 'Gewalt ist keine Lösung. Aber heute gibt es Münzen dafür.' },
  fallbeil: { name: 'Fallbeil', zone: 'hoelle', ic: 'beil', solo: 1, sc: 1, free: 1, modes: ['ffa'], goal: 'Der Sensenmann hat euch eingespannt. Zieh den Kopf so spät wie möglich raus.', act: 'Kopf raus', joke: 'Nur Mut. Kopf hoch. Nein, runter.' },
  feuer:    { name: 'Kugelhagel', zone: 'hoelle', ic: 'feuer', modes: ['ffa', 'duo'], goal: 'Weich den Feuerbällen aus.', dgoal: 'Ihr seid zusammengekettet. Trifft es einen, sterben alle an der Kette.', act: 'Hechten', joke: 'Der Dämon meint es nicht persönlich. Doch, eigentlich schon.' },
  farben:   { name: 'Farbenlehre', zone: 'himmel', ic: 'farben', modes: ['ffa'], goal: 'Lauf auf die angezeigte Farbe. Der Rest fällt weg.', act: 'Schubsen', joke: 'Farbenblinde orientieren sich an den Symbolen. Oder am Geschrei.' },
  stuehle:  { name: 'Reise nach Jerusalem', zone: 'himmel', ic: 'thron', free: 1, modes: ['ffa'], goal: 'Stoppt die Musik, brauchst du einen Thron. Wer steht, wird vom Blitz getroffen.', act: 'Schubsen', joke: 'Kindergeburtstag, aber mit Folgen.' },
  turm:     { name: 'Turmbau zu Babel', zone: 'himmel', ic: 'turm', solo: 1, sc: 1, modes: ['ffa', 'duo'], goal: 'Stopp den Block genau über dem Turm. Wer höher baut, gewinnt.', act: 'Setzen', joke: 'Baubewilligung? Nie gehört.' },
  angeln:   { name: 'Seelenangeln', zone: 'hoelle', ic: 'angel', solo: 1, sc: 1, modes: ['ffa', 'duo'], goal: 'Zieh erst, wenn der Schwimmer ganz untergeht. Gold zählt 3, Bomben kosten 2.', act: 'Ziehen', joke: 'Petri Heil. Er kann dir hier unten auch nicht helfen.' },
  malen:    { name: 'Blutbad', zone: 'hoelle', ic: 'farbe', sc: 1, unit: ' %', modes: ['ffa', 'duo'], goal: 'Färbe möglichst viel Boden ein.', act: 'Platsch', joke: 'Geht mit kaltem Wasser wieder raus.' },
  rennen:   { name: 'Sargrennen', zone: 'hoelle', ic: 'sarg', sc: 1, pre: 'R', modes: ['ffa'], goal: 'Vier Runden um den Friedhof. Glutpfützen bringen dich ins Schleudern.', act: 'Turbo', joke: 'Wer bremst, liegt länger.' },
  flattern: { name: 'Flatterstunde', zone: 'hoelle', ic: 'fluegel', solo: 1, modes: ['ffa'], goal: 'Flattere zwischen den Säulen durch.', act: 'Flattern', joke: 'Die Flügel sind geliehen. Die Schwerkraft nicht.' },
  kick:     { name: 'Schädelkick', zone: 'himmel', ic: 'schaedel', sc: 1, modes: ['seiten'], goal: 'Kickt den Schädel ins gegnerische Tor. Drei Tore gewinnen.', act: 'Kicken', joke: 'Kopfball ist bei uns wörtlich gemeint.' },
  seil:     { name: 'Seilziehen', zone: 'hoelle', ic: 'seil', solo: 1, modes: ['seiten'], goal: 'Drück genau, wenn der Ring das Herz trifft. Zieht die anderen in die Lava.', act: 'Ziehen', joke: 'Teambuilding. Danach ist ein Team weniger da.' },
  faust:    { name: 'Teufelsfaust', zone: 'hoelle', ic: 'faust', modes: ['boss'], goal: 'Weich der Faust aus, bis die Zeit um ist.', act: 'Hechten', bgoal: 'Du steuerst die Faust. Zerquetsch alle.', bact: 'Zuschlagen', joke: 'Ein klassischer Fall von Führungsstil.' },
  kugel:    { name: 'Kegelabend', zone: 'himmel', ic: 'kugel', modes: ['boss'], goal: 'Lass dich nicht von der Plattform kegeln.', act: 'Hechten', bgoal: 'Du bist die Kugel. Räum alle ab.', bact: 'Rollen', joke: 'Alle Neune. Oder wie viele ihr halt seid.' },
  seuche:   { name: 'Die Seuche', zone: 'hoelle', ic: 'gift', modes: ['boss'], goal: 'Lass dich nicht anstecken.', act: 'Hechten', bgoal: 'Steck alle an, bevor die Zeit um ist.', bact: 'Hechten', joke: 'Abstand halten. Das kennen wir ja.' },
  laby:     { name: 'Labyrinth', zone: 'hoelle', ic: 'labyrinth', sc: 1, modes: ['boss'], goal: 'Sammelt alle Seelen ein. Lasst euch nicht erwischen.', act: 'Hechten', bgoal: 'Du bist der Minotaurus. Fang sie, bevor alle Seelen weg sind.', bact: 'Brüllen', joke: 'Der Ausgang ist gleich da, wo keiner ist.' },
  drache:   { name: 'Drachenzähmen', zone: 'hoelle', ic: 'drache', modes: ['boss'], goal: 'Hol Weihwasser und wirf es auf den Boss. Bei der dritten Verbrennung bist du raus.', act: 'Werfen', bgoal: 'Ziel mit links und rechts. Halte den Knopf, um Feuer zu speien. Überhitz nicht.', bact: 'Feuer', bhold: 1, joke: 'Mundgeruch ist heilbar. Das hier nicht.' },
};

const pick = (a, r) => a[Math.floor(r() * a.length)];
export const LINES = {
  welcome: ['Willkommen im Himmel. Die gute Nachricht: Ihr könnt nicht mehr sterben. Die schlechte: Das war gelogen.'],
  turn: ['{n} ist dran. Leider.', '{n}, bitte. Der Sarg ist schon vorgewärmt.', 'Auf {n} habe ich zwei Münzen gewettet. Dagegen.', '{n} lebt noch? Na gut.', '{n} ist am Zug. Der Zug hat Verspätung, wie immer im Jenseits.'],
  star: ['{n} kauft einen Stern. Quittung gibt es keine.', 'Ein Stern für {n}. Er war mal jemand.', '{n} hat jetzt einen Stern. Und immer noch keine Freunde.'],
  noStar: ['Zu wenig Münzen, {n}. Ich nehme auch Organe. Kleiner Scherz. Oder?', '{n} schaut den Stern an. Der Stern schaut weg.'],
  final: ['Schlussverkauf! Alles muss raus, auch ihr: Münzfelder und Verlustfelder zählen jetzt doppelt.'],
};
export const line = (k, n, r = Math.random) => pick(LINES[k], r).replaceAll('{n}', n);

const ADS = {
  trap: ['{n} ist auf Stacheln getreten. Die Stacheln sind wohlauf.', '{n} hat das Schild «Stacheln» für Dekoration gehalten.'],
  falle: ['Die Falle war für einen Bären gedacht. {n} hat sich vorgedrängelt.'],
  rakete: ['{n} hinterlässt eine grosse Lücke. Etwa vier Meter Durchmesser.', '{n} wurde gleichzeitig in alle Richtungen befördert.'],
  klavier: ['{n} hatte schon immer ein Gespür für Musik. Zuletzt im Nacken.', 'Ein Klavier hat {n} getroffen. Das Klavier ist verstimmt.'],
  niere: ['{n} hat ein grosses Herz gehabt. Und bis vorhin auch zwei Nieren.'],
  saege: ['{n} ist von uns gegangen. In zwei Richtungen.', 'Der Aufschnitt {n} ist ab sofort an der Theke erhältlich.'],
  bump: ['{n} stand im Weg. Jetzt liegt {n} im Weg.', '{n} hat den Vortritt nicht beachtet.'],
  event: ['{n} ist dem Schicksal begegnet. Das Schicksal hat gewonnen.', '{n} hat bis zuletzt gesagt: «Was soll schon passieren?»'],
  cannon: ['{n} ist gut geflogen und schlecht gelandet.'],
  hammer: ['{n} wurde flach und mürbe geklopft. Vier Minuten pro Seite.'], feuer: ['{n} ist durch. Aussen knusprig, innen auch.'], auto: ['{n} hatte im Kreisel keinen Vortritt.'], hand: ['{n} wurde von der Nachbarschaft nach unten gebeten.'],
  loch: ['{n} hat den Boden unter den Füssen verloren. Danach den Rest.'], riss: ['{n} ist aus allen Wolken gefallen. Buchstäblich.'],
  lava: ['{n} hat gefragt, ob die Lava warm ist. Ja.', '{n} wollte nur kurz die Füsse baden.'], beil: ['{n} hat den Kopf verloren. Er rollt noch.'], schatz: ['{n} hatte Geld wie Heu. Heu brennt gut.'], rad: ['{n} hat am Rad gedreht. Das Rad hat zurückgedreht.'], pakt: ['{n} hat das Kleingedruckte mit dem eigenen Blut unterschrieben. Mit allem davon.'],
  dynamit: ['{n} war im Umkreis. Jetzt ist {n} der Umkreis.'], blitz: ['{n} hatte einen Geistesblitz. Den letzten.'], gift: ['{n} hat das Pilzbuch falsch herum gehalten.'], voodoo: ['Jemand hat {n} gestochen. Mit einer Nadel. In eine Puppe.'], dreizack: ['{n} wurde aufgegabelt.'],
};
const TAILS = ['Statt Blumen bitte Münzen.', 'Die Trauer hält sich in Grenzen.', 'Beerdigung nur bei schönem Wetter.', 'Das Buffet ist eröffnet.', 'Wer die Schuhe will: Grösse 42.', 'In stiller Schadenfreude, die Mitspieler.', 'Von Beileid am Tisch bitten wir abzusehen.'];
export const obituary = (why, n, r = Math.random) => ({ a: pick(ADS[why] || ADS.event, r).replaceAll('{n}', n), b: pick(TAILS, r) });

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
export const CHAT_MAX = 140;
/** Eingehender Text wird immer gekürzt und von Steuerzeichen befreit */
export const cleanChat = (s) => (typeof s === 'string' ? [...s.replace(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, (c) => (c === '\u200d' ? c : ' ')).replace(/\s+/g, ' ').trim()].slice(0, CHAT_MAX).join('') : '');
