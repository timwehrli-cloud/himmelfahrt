// Alle Texte, Figuren, Items und Zahlen des Spiels. Hier lässt sich am einfachsten schrauben.
export const RULES = {
  maxHp: 8, startCoins: 10, starPrice: 20, coin: 3, loss: 3, heart: 3, trap: 4, bump: 4,
  deathShare: 0.4, maxItems: 3, die: 10, minPlayers: 2, maxPlayers: 8,
  rewards: [10, 7, 5, 4, 3, 2, 1, 1],
};

export const CHARS = [
  { id: 'schwein', name: 'Rüdiger Rippli', bio: 'Metzger. Redet nicht gern über die Familie.', col: '#f49ab0' },
  { id: 'hase', name: 'Dr. Löffel', bio: 'Chirurg ohne Diplom, dafür mit Säge.', col: '#e8e4f0' },
  { id: 'kaktus', name: 'Kuschel-Karl', bio: 'Will nur umarmen. Bisher sieben Opfer.', col: '#4fae5a' },
  { id: 'huhn', name: 'Kopflos-Berta', bio: 'Hat den Kopf verloren. Läuft trotzdem.', col: '#fff3dd' },
  { id: 'toast', name: 'Toni Toast', bio: 'Innen weich, aussen verbrannt.', col: '#e0a45c' },
  { id: 'oma', name: 'Oma Gerippe', bio: 'Seit 1987 tot. Niemand hat es ihr gesagt.', col: '#b99be8' },
  { id: 'ente', name: 'Quentin Quak', bio: 'Eine Ente. Ein Messer. Keine Fragen.', col: '#ffd23e' },
  { id: 'schnee', name: 'Schmelzer Beni', bio: 'Schneemann. Föhnt sich heimlich.', col: '#9fd8f5' },
];
export const BOTNAMES = ['Horst', 'Gudrun', 'Detlef', 'Chantal', 'Uschi', 'Ronny', 'Heidi', 'Kevin'];
export const PCOL = ['#ff4d5e', '#35a7ff', '#ffc02e', '#4fd06b', '#b36bff', '#ff8a2b', '#2fd6c8', '#ff7ac8'];

export const ITEMS = {
  doppel:   { name: 'Doppelwürfel', txt: 'Du wirfst zwei Würfel.', cost: 5 },
  zinken:   { name: 'Gezinkter Würfel', txt: 'Du bestimmst die Zahl selbst.', cost: 7 },
  rakete:   { name: 'Rakete', txt: '6 Schaden für ein Ziel, 2 für alle auf demselben Feld.', cost: 10, target: true },
  falle:    { name: 'Bärenfalle', txt: 'Liegt auf deinem Feld. Wer drüberläuft, bleibt hängen: 5 Schaden.', cost: 5 },
  koffer:   { name: 'Notfallkoffer', txt: 'Heilt 6 Leben. Haltbar bis 1994.', cost: 5 },
  niere:    { name: 'Organhandel', txt: 'Klau jemandem eine Niere: 3 Schaden, 8 Münzen für dich.', cost: 8, target: true },
  ruestung: { name: 'Ritterrüstung', txt: 'Schluckt den nächsten Treffer.', cost: 6 },
  sarg:     { name: 'Sargtaxi', txt: 'Tausche den Platz mit jemandem.', cost: 7, target: true },
  saege:    { name: 'Kettensäge', txt: 'Wen du in diesem Zug überholst, der verliert 5 Leben.', cost: 8 },
  klavier:  { name: 'Karma-Klavier', txt: 'Fällt auf die Person auf Platz 1: 6 Schaden.', cost: 9 },
  express:  { name: 'Sensen-Express', txt: 'Bringt dich direkt vor den Stern.', cost: 18 },
};
export const ITEM_POOL = ['doppel', 'doppel', 'zinken', 'zinken', 'rakete', 'rakete', 'falle', 'falle', 'koffer', 'koffer', 'niere', 'niere', 'ruestung', 'ruestung', 'sarg', 'saege', 'saege', 'klavier', 'express'];

export const SPACES = {
  start:  { name: 'Empfang', col: '#f7efe0' },
  coin:   { name: 'Münzen', col: '#2f8df0' },
  loss:   { name: 'Verlust', col: '#e0304a' },
  heart:  { name: 'Leben', col: '#ff6fa3' },
  trap:   { name: 'Stacheln', col: '#55505f' },
  item:   { name: 'Item', col: '#35b86b' },
  event:  { name: 'Schicksal', col: '#8a4fd8' },
  shop:   { name: 'Laden', col: '#f39a1f' },
  cannon: { name: 'Kanone', col: '#23607a' },
};

export const MINIS = {
  boden:    { name: 'Bröckelboden', goal: 'Der Boden bricht unter dir weg. Wer zuletzt steht, gewinnt.', act: 'Springen', joke: 'Der Statiker war günstig.' },
  sumo:     { name: 'Himmelssumo', goal: 'Schubs alle von der Plattform. Sie schrumpft.', act: 'Schubsen', joke: 'Fliegen ist einfach. Landen auch.' },
  saegen:   { name: 'Sägewerk', goal: 'Weich den Kreissägen aus. Es werden immer mehr.', act: 'Hechten', joke: 'Heute Tag der offenen Tür. Und des offenen Bauchs.' },
  klavier:  { name: 'Klavierregen', goal: 'Sammle Münzen. Schatten am Boden heisst: Klavier von oben.', act: 'Hechten', joke: 'Chopin war noch nie so eindrücklich.' },
  sense:    { name: 'Sensenhüpfen', goal: 'Spring über die Sense. Sie wird schneller.', act: 'Springen', joke: 'Hüpfen ist gesund. Nicht hüpfen eher weniger.' },
  ochs:     { name: 'Tod am Berg', goal: 'Lauf nach vorn. Schaut der Sensenmann, bleib stehen.', act: 'Laufen', joke: 'Wer zuckt, zuckt danach noch ein bisschen weiter.' },
  bombe:    { name: 'Heisse Bombe', goal: 'Berühre jemanden, um die Bombe loszuwerden.', act: 'Hechten', joke: 'Teilen macht Freude.' },
  nugget:   { name: 'Nuggetfabrik', goal: 'Fang Hühner und bring sie zum Fleischwolf. Goldene zählen dreifach.', act: 'Schubsen', joke: 'Kopflos-Berta hat Anzeige erstattet.' },
  arena:    { name: 'Gemetzel', goal: 'Schiess auf alle anderen. Die meisten Abschüsse gewinnen.', act: 'Schiessen', joke: 'Gewalt ist keine Lösung. Aber heute gibt es Münzen dafür.' },
  fallbeil: { name: 'Fallbeil', goal: 'Der Sensenmann hat euch eingespannt. Zieh den Kopf so spät wie möglich raus.', act: 'Kopf raus', joke: 'Nur Mut. Kopf hoch. Nein, runter.' },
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
  { t: 'Testament', d: 'Wer am wenigsten Münzen hat, erbt 8. Mitleid ist die ehrlichste Form von Verachtung.', fx: { poor: 8 } },
];
