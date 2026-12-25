// Aussehen einer Figur: reine Daten, damit Host, Netzwerk und Editor dasselbe verstehen
export const BODIES = {
  schwein: { name: 'Schwein', c: '#f3a0b0' }, hase: { name: 'Hase', c: '#d8cdbd' }, kaktus: { name: 'Kaktus', c: '#4a9e52' }, huhn: { name: 'Huhn', c: '#f6ecdb' },
  toast: { name: 'Toast', c: '#d99a55' }, oma: { name: 'Gerippe', c: '#8d62c9' }, ente: { name: 'Ente', c: '#f6c42a' }, schnee: { name: 'Schneemann', c: '#eef6fb' },
  wurst: { name: 'Wurst', c: '#c4523c' }, klo: { name: 'WC', c: '#f4f6f8' }, auge: { name: 'Auge', c: '#f7efe8' }, zwerg: { name: 'Gartenzwerg', c: '#3f6fc4' },
  bagger: { name: 'Baggerführerin', c: '#ee6a1c' }, mikro: { name: 'Mikrofon', c: '#2f3a5c' }, krake: { name: 'Krake', c: '#8a4f9e' }, wecker: { name: 'Wecker', c: '#c22a3a' }, wuerfel: { name: 'Würfel', c: '#f2ebe0' }, grabstein: { name: 'Grabstein', c: '#a09aa8' },
  fondue: { name: 'Fondue', c: '#a3202c' }, taube: { name: 'Taube', c: '#8f97a6' }, avocado: { name: 'Avocado', c: '#4a6b2c' }, mumie: { name: 'Mumie', c: '#d8c8a4' }, schnecke: { name: 'Schnecke', c: '#c9b06a' }, hirn: { name: 'Hirn', c: '#dc8f98' },
  zahn: { name: 'Zahn', c: '#f6f1e2' }, ratte: { name: 'Ratte', c: '#7a7078' }, disko: { name: 'Diskokugel', c: '#b9c4d6' }, kuh: { name: 'Kuh', c: '#f4efe6' }, teufel: { name: 'Teufel', c: '#b8202a' }, engel: { name: 'Engel', c: '#f7f3ea' },
  doener: { name: 'Dönerspiess', c: '#a85a2c' }, banane: { name: 'Banane', c: '#f6d02a' }, pizza: { name: 'Pizzastück', c: '#f6b83a' }, haufen: { name: 'Häufchen', c: '#6b4424' }, handy: { name: 'Handy', c: '#3a3a46' },
  leber: { name: 'Leber', c: '#8a2a30' }, kugelfisch: { name: 'Kugelfisch', c: '#d9a83a' }, socke: { name: 'Socke', c: '#d8d2c4' }, gummi: { name: 'Gummi', c: '#4a7ac8' }, sack: { name: 'Kehrichtsack', c: '#2f3a34' },
  sarg: { name: 'Sarg', c: '#7a4a28' }, hai: { name: 'Hai', c: '#6f8596' }, ei: { name: 'Ei', c: '#f2e2c8' }, nase: { name: 'Nase', c: '#e6ad8c' }, bombe: { name: 'Bombe', c: '#2c2d38' },
  voodoo: { name: 'Voodoo-Puppe', c: '#c8a468' }, fliege: { name: 'Fliege', c: '#39514a' }, pumpe: { name: 'Herz', c: '#b5202e' }, lama: { name: 'Lama', c: '#e9dcc4' }, mixer: { name: 'Mixer', c: '#d8475a' },
  sackgesicht: { name: 'Haariger Sack', c: '#d99a82' }, gurke: { name: 'Gurke im Mantel', c: '#6f8f2e' }, pfirsich: { name: 'Pfirsich', c: '#f7a45c' }, unterhose: { name: 'Unterhose', c: '#ece6cf' },
  nacktmull: { name: 'Nacktmull', c: '#eda6a4' }, nuss: { name: 'Nuss', c: '#b98450' }, kwame: { name: 'Astronaut', c: '#f1efe8' }, noa: { name: 'Schlagzeugerin', c: '#2a2a3a' },
  zecke: { name: 'Zecke', c: '#8c3a48' }, einhorn: { name: 'Einhorn', c: '#f6f0f4' }, faultier: { name: 'Faultier', c: '#9c8464' }, mops: { name: 'Mops', c: '#dcb682' }, grill: { name: 'Kugelgrill', c: '#23313c' },
  automat: { name: 'Billettautomat', c: '#3a62a8' }, motorsaege: { name: 'Motorsäge', c: '#d8342a' }, waschi: { name: 'Waschmaschine', c: '#f2f5f8' }, pflanze: { name: 'Fleischfressende Pflanze', c: '#5fa83a' }, kartoffel: { name: 'Kartoffel', c: '#c79a56' },
  zunge: { name: 'Zunge', c: '#e8647c' },
  // Muss man sich freispielen, siehe frei.js
  krug: { name: 'Bierkrug', c: '#f0a21a' }, urne: { name: 'Urne', c: '#5a4a72' }, kasten: { name: 'Kastenclown', c: '#c8242e' }, sensi: { name: 'Sensenlehrling', c: '#3a3248' }, pokal: { name: 'Pokal', c: '#eab52c' }, jackpot: { name: 'Einarmiger Bandit', c: '#7a2a9a' }, kakerlake: { name: 'Kakerlake', c: '#7a3a1c' }, popel: { name: 'Popelkönig', c: '#93bf36' },
};
export const GESPERRT = new Set(['krug', 'urne', 'kasten', 'sensi', 'pokal', 'jackpot', 'kakerlake', 'popel']);
export const COLORS = ['', '#f3a0b0', '#d9322f', '#f08a2c', '#f6c42a', '#7dbb42', '#2f8f5b', '#3fb8b0', '#3f6fc4', '#7d53c0', '#d553a0', '#8a5a3a', '#f2ebe0', '#8b8f9a', '#2f2b38', '#b9e34a'];
export const PARTS = {
  e: { name: 'Augen', list: [['normal', 'Normal'], ['gross', 'Glubschaugen'], ['boese', 'Böse'], ['schiel', 'Schielen'], ['muede', 'Müde'], ['kreuz', 'Tot'], ['zyklop', 'Zyklop'], ['irre', 'Irre'], ['knopf', 'Knöpfe']] },
  m: { name: 'Mund', list: [['ohne', 'Keiner'], ['laecheln', 'Lächeln'], ['grinsen', 'Grinsen'], ['schrei', 'Schrei'], ['zunge', 'Zunge'], ['vampir', 'Vampir'], ['naht', 'Zugenäht'], ['zahn', 'Ein Zahn']] },
  h: { name: 'Kopf', list: [['ohne', 'Nichts'], ['koch', 'Kochmütze'], ['zylinder', 'Zylinder'], ['beil', 'Beil im Kopf'], ['pfeil', 'Pfeil durch den Kopf'], ['party', 'Partyhut'], ['krone', 'Krone'], ['pylon', 'Verkehrskegel'], ['heilig', 'Heiligenschein'], ['wikinger', 'Wikinger'], ['pfanne', 'Bratpfanne'], ['propeller', 'Propeller'], ['irokese', 'Irokese'], ['kerze', 'Kerze'], ['unterhose', 'Unterhose'], ['bh', 'BH als Ohrenwärmer'], ['haufen', 'Häufchen'], ['klorolle', 'WC-Rolle'], ['hai', 'Hai'], ['dynamit', 'Dynamit'], ['hirnoffen', 'Offene Birne'], ['lampe', 'Lampenschirm'], ['geweih', 'Geweih'], ['wcsitz', 'WC-Sitz'], ['spaghetti', 'Topf Spaghetti'], ['moewe', 'Möwe mit Verdauung'], ['windel', 'Windel'], ['sombrero', 'Sombrero'], ['ufo', 'UFO'], ['stiefel', 'Stiefel mit Rest'], ['spiegelei', 'Spiegelei'], ['messer', 'Messerblock'], ['toupet', 'Verrutschtes Toupet'], ['wickler', 'Lockenwickler'], ['krake', 'Anhänglicher Krake'], ['sarg', 'Taschensarg'], ['poempel', 'Pömpel'], ['melone', 'Melone'], ['duschhaube', 'Duschhaube']] },
  x: { name: 'Gesicht', list: [['ohne', 'Nichts'], ['brille', 'Brille'], ['monokel', 'Monokel'], ['clown', 'Clownnase'], ['schnauz', 'Schnauz'], ['bart', 'Vollbart'], ['klappe', 'Augenklappe'], ['pflaster', 'Pflaster'], ['schnorchel', 'Schnorchel'], ['knebel', 'Knebelball'], ['zigarre', 'Zigarre'], ['gurke', 'Gurkenscheiben'], ['schnuller', 'Schnuller'], ['gebiss', 'Drittes Gebiss'], ['gasmaske', 'Gasmaske'], ['popel', 'Rotzblase'], ['lippen', 'Schlauchbootlippen'], ['klammer', 'Wäscheklammer'], ['herzbrille', 'Herzbrille']] },
  o: { name: 'Kleidung', list: [['ohne', 'Nackt'], ['schuerze', 'Schürze'], ['fliege', 'Fliege'], ['schal', 'Schal'], ['umhang', 'Umhang'], ['tutu', 'Tutu'], ['ring', 'Schwimmring'], ['krawatte', 'Krawatte'], ['kette', 'Goldkette'], ['boxer', 'Herzchen-Boxer'], ['harness', 'Lederriemen'], ['windel', 'Windel'], ['fass', 'Fass mit Trägern'], ['bademantel', 'Offener Bademantel'], ['mankini', 'Badehose für Mutige'], ['zwangsjacke', 'Zwangsjacke'], ['hawaii', 'Ferienhemd'], ['speck', 'Speck-Bikini'], ['wurstkette', 'Wurstkette'], ['feigenblatt', 'Feigenblatt'], ['warnweste', 'Warnweste'], ['superslip', 'Superheldenslip'], ['darmschal', 'Darmschal']] },
  w: { name: 'Hand', list: [['ohne', 'Leer'], ['beil', 'Fleischerbeil'], ['messer', 'Messer'], ['saege', 'Knochensäge'], ['poempel', 'Pömpel'], ['cervelat', 'Cervelat'], ['gabel', 'Gabel'], ['foehn', 'Föhn'], ['stock', 'Gehstock'], ['ballon', 'Ballon'], ['knochen', 'Knochen'], ['fisch', 'Fisch'], ['buerste', 'WC-Bürste'], ['dildo', 'Dildo'], ['peitsche', 'Peitsche'], ['handschellen', 'Plüsch-Handschellen'], ['stinkefinger', 'Schaumstoff-Stinkefinger'], ['bier', 'Bier'], ['gummihuhn', 'Gummihuhn'], ['fuss', 'Fremder Fuss'], ['urne', 'Oma in der Urne'], ['kettensaege', 'Kettensäge'], ['klopapier', 'WC-Papier'], ['klatsche', 'Fliegenklatsche'], ['megafon', 'Megafon'], ['nudelholz', 'Nudelholz'], ['ente', 'Badeente'], ['augapfel', 'Augapfel'], ['schrumpfkopf', 'Schrumpfkopf'], ['bombe', 'Bombe'], ['zange', 'Zahnzange'], ['spritze', 'Riesenspritze'], ['pfanne', 'Pfanne mit Ei']] },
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
  ['Bagger-Vreni', 'Gräbt alles aus. Und gewisse Leute ein.', L('bagger', 'boese', 'grinsen', 'ohne', 'ohne', 'ohne', 'cervelat', 0)],
  ['Mario Mikrofon', 'Stellt Fragen, die niemand gestellt hat.', L('mikro', 'schiel', 'schrei', 'ohne', 'schnauz', 'fliege', 'ohne', 0)],
  ['Callcenter-Kevin', 'Hat acht Arme und trotzdem keine Zeit für dich.', L('krake', 'muede', 'grinsen', 'ohne', 'ohne', 'krawatte', 'ohne', 0)],
  ['Wecker-Walti', 'Klingelt um 4.30 Uhr. Auch am Sonntag. Vor allem am Sonntag.', L('wecker', 'irre', 'schrei', 'ohne', 'ohne', 'ohne', 'poempel', 0)],
  ['Würfel-Urs', 'Ist gezinkt. Wie seine Steuererklärung.', L('wuerfel', 'boese', 'laecheln', 'ohne', 'monokel', 'ohne', 'ohne', 0)],
  ['Grabstein-Gerda', 'Liegt nie falsch. Steht nur im Weg.', L('grabstein', 'muede', 'zahn', 'kerze', 'ohne', 'ohne', 'ohne', 0)],
  ['Fondue-Franz', 'Wer sein Brot verliert, verliert mehr.', L('fondue', 'gross', 'zunge', 'ohne', 'ohne', 'ohne', 'gabel', 0)],
  ['Tauben-Toni', 'Raucht seit dem Schlüpfen. Lebt vom Bahnhof.', L('taube', 'muede', 'ohne', 'ohne', 'ohne', 'kette', 'ohne', 0)],
  ['Avo-Karin', 'Seit fünf Minuten reif, in zwei Minuten braun.', L('avocado', 'gross', 'laecheln', 'ohne', 'brille', 'ohne', 'ohne', 0)],
  ['Mumien-Mami', 'Dreilagig und extra weich.', L('mumie', 'irre', 'naht', 'ohne', 'ohne', 'ohne', 'buerste', 1)],
  ['Raser-Reto', 'Drei Bussen wegen zu schnellem Kriechen.', L('schnecke', 'boese', 'grinsen', 'ohne', 'ohne', 'schal', 'ohne', 0)],
  ['Hans-Hirn', 'Denkt viel. Vor allem Falsches.', L('hirn', 'gross', 'laecheln', 'ohne', 'brille', 'ohne', 'ohne', 1)],
  ['Weisheits-Zita', 'Der letzte Zahn, der noch spricht.', L('zahn', 'normal', 'schrei', 'krone', 'ohne', 'umhang', 'ohne', 1)],
  ['Ratten-Renate', 'Führt vier Sterne auf Kehricht.', L('ratte', 'gross', 'ohne', 'koch', 'ohne', 'schuerze', 'fisch', 1)],
  ['Disko-Doris', 'Hängt seit 1978 durch.', L('disko', 'gross', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Kuh-Vadis', 'Gibt Milch, Gas und schlechten Rat.', L('kuh', 'schiel', 'zunge', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Luzi', 'Praktikant in der Hölle. Unbezahlt.', L('teufel', 'boese', 'vampir', 'ohne', 'ohne', 'krawatte', 'gabel', 0)],
  ['Engel-Bert', 'Wurde befördert. Nach unten.', L('engel', 'muede', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Döner-Dani', 'Dreht seit 2003 durch. Mit alles.', L('doener', 'irre', 'grinsen', 'ohne', 'schnauz', 'ohne', 'messer', 0)],
  ['Bananen-Beat', 'Zieht sich ungefragt aus. Polizeibekannt.', L('banane', 'normal', 'grinsen', 'ohne', 'ohne', 'ohne', 'handschellen', 0)],
  ['Pizza-Pino', 'Ananas war nicht seine Idee. Er trägt sie trotzdem.', L('pizza', 'muede', 'schrei', 'ohne', 'schnauz', 'ohne', 'bier', 0)],
  ['Häufchen-Elena', 'Wurde nicht weggeräumt. Jetzt will sie reden.', L('haufen', 'gross', 'laecheln', 'ohne', 'ohne', 'ohne', 'buerste', 0)],
  ['Akku-Andi', 'Ein Prozent. Seit drei Tagen.', L('handy', 'muede', 'zunge', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Leber-Leo', 'Hat gekündigt. Muss aber noch bis Silvester bleiben.', L('leber', 'schiel', 'zahn', 'lampe', 'ohne', 'ohne', 'bier', 0)],
  ['Blasius Blas', 'Bläst sich auf. Dann alle anderen weg.', L('kugelfisch', 'gross', 'ohne', 'ohne', 'ohne', 'fliege', 'ohne', 0)],
  ['Single-Socke Sigi', 'Sein Partner blieb in der Maschine. Er riecht nach Trauer.', L('socke', 'muede', 'naht', 'ohne', 'ohne', 'ohne', 'urne', 0)],
  ['Gummi-Günther', 'Kam zu spät zum Einsatz. Deshalb gibt es dich.', L('gummi', 'gross', 'laecheln', 'ohne', 'ohne', 'ohne', 'dildo', 0)],
  ['Kehricht-Käthi', 'Steht am falschen Tag vor deiner Tür. Sie bleibt.', L('sack', 'boese', 'zahn', 'ohne', 'ohne', 'ohne', 'fisch', 1)],
  ['Sarg-Sergio', 'Probeliegen gratis. Aufstehen kostet.', L('sarg', 'muede', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Hai-Heidi', 'Vegetarierin, seit sie einen Veganer hatte.', L('hai', 'normal', 'ohne', 'ohne', 'ohne', 'ring', 'fuss', 1)],
  ['Ei-Leen', 'Innen roh, aussen am Ende.', L('ei', 'gross', 'schrei', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Nasen-Nadja', 'Läuft. Und läuft. Und läuft.', L('nase', 'muede', 'ohne', 'ohne', 'ohne', 'schal', 'klopapier', 0)],
  ['Bomben-Bruno', 'Kurze Lunte, kurzer Freundeskreis.', L('bombe', 'boese', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Voodoo-Vreni', 'Wenn es dich irgendwo zwickt, war sie es.', L('voodoo', 'knopf', 'naht', 'ohne', 'ohne', 'ohne', 'ohne', 1)],
  ['Fliegen-Flurin', 'Lebt nur einen Tag. Davon 20 Stunden auf deinem Kuchen.', L('fliege', 'schiel', 'ohne', 'ohne', 'ohne', 'krawatte', 'gabel', 0)],
  ['Herz-Hampi', 'Gebrochen, geflickt, verpfändet.', L('pumpe', 'gross', 'laecheln', 'ohne', 'ohne', 'ohne', 'ohne', 1)],
  ['Lama-Lotti', 'Therapietier. Bräuchte selbst eine.', L('lama', 'muede', 'ohne', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Mixer-Monika', 'Smoothies nach Omas Rezept. Mit Oma.', L('mixer', 'irre', 'grinsen', 'ohne', 'ohne', 'schuerze', 'ohne', 1)],
  ['Mister Sackgesicht', 'Hängt gern herum. Bei Kälte ist er kaum zu sehen.', L('sackgesicht', 'muede', 'ohne', 'ohne', 'schnauz', 'ohne', 'ohne', 0)],
  ['Mantel-Manfred', 'Zeigt jedem ungefragt sein Sortiment. Alles heisse Ware.', L('gurke', 'irre', 'zahn', 'melone', 'ohne', 'ohne', 'ohne', 0)],
  ['Pfirsich-Peter', 'Sanitär, 24 Stunden. Bückt sich für jeden Auftrag.', L('pfirsich', 'normal', 'grinsen', 'ohne', 'schnauz', 'ohne', 'poempel', 0)],
  ['Unterhosen-Urs', 'Wird jede zweite Woche gewendet. Reicht doch.', L('unterhose', 'schiel', 'zunge', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Nacktmull-Nando', 'Sucht die Umkleide. Seit 2019. Will sie nicht finden.', L('nacktmull', 'knopf', 'ohne', 'duschhaube', 'ohne', 'ohne', 'ente', 0)],
  ['Nüsse-Norbert', 'Freistossmauer, dritte Liga. Stand immer in der Mitte.', L('nuss', 'gross', 'naht', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Kommandant Kwame', 'Raumfahrer aus Accra. Hat das All gesehen. Hier ist es dümmer.', L('kwame', 'normal', 'laecheln', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Noa Zimbel', 'Spielt Schlagzeug auf Hochzeiten. Die Nachbarn sind umgezogen.', L('noa', 'normal', 'laecheln', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Zecken-Zora', 'Lässt erst los, wenn sie satt ist. Sie war noch nie satt.', L('zecke', 'gross', 'ohne', 'ohne', 'ohne', 'ohne', 'ohne', 1)],
  ['Einhorn-Enzo', 'Glaubt nicht an Menschen. Hat schon mehrere aufgespiesst.', L('einhorn', 'normal', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Faultier-Fabio', 'Kommt gleich. Seit Dienstag.', L('faultier', 'muede', 'laecheln', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Mops-Moritz', 'Schnarcht im Stehen. Der Teppich fürchtet ihn.', L('mops', 'schiel', 'zunge', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Grill-Gregor', 'Grilliert alles, was nicht schnell genug wegrennt.', L('grill', 'boese', 'grinsen', 'ohne', 'ohne', 'ohne', 'gabel', 0)],
  ['Automaten-Agathe', 'Nimmt nur passendes Münz. Gibt nur Vorwürfe zurück.', L('automat', 'muede', 'naht', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Sägen-Silvia', 'Baumpflegerin. Den Bäumen geht es gut.', L('motorsaege', 'irre', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 1)],
  ['Schleuder-Susi', 'Frisst Socken. Und alle, die nachschauen kommen.', L('waschi', 'normal', 'schrei', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Flora Fletsch', 'Einmal pro Woche giessen. Zweimal pro Woche Besuch einladen.', L('pflanze', 'boese', 'ohne', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Rösti-Rolf', 'Geht jeder Reiberei aus dem Weg. Vor allem der mit der Raffel.', L('kartoffel', 'gross', 'zahn', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Schlabber-Schorsch', 'Leckt alles ab. Geländer, Haltestangen, Wildfremde. Will wissen, wie du schmeckst.', L('zunge', 'irre', 'zunge', 'ohne', 'ohne', 'ohne', 'peitsche', 0)],
  ['Stammtisch-Stefan', 'Kennt hier jeden. Am Morgen kennt er niemanden mehr.', L('krug', 'schiel', 'grinsen', 'ohne', 'schnauz', 'ohne', 'ohne', 0)],
  ['Urnen-Ursula', 'Ist in etwas Kleineres gezogen. Die Nebenkosten sind ein Traum.', L('urne', 'muede', 'laecheln', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Kasten-Koni', 'Springt heraus, wenn man ihn vergessen hat. Also dauernd.', L('kasten', 'gross', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Sensen-Sämi', 'Tod im ersten Lehrjahr. Übt noch an Verwandten.', L('sensi', 'gross', 'ohne', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Pokal-Paul', 'Aussen Gold, innen hohl. Passt zu jedem Sieger.', L('pokal', 'normal', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Jackpot-Jacky', 'Einarmig, herzlos, immer hungrig. Das Haus gewinnt.', L('jackpot', 'boese', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['Kakerlaken-Karl', 'Hat drei Weltuntergänge überlebt. Und deine Küche.', L('kakerlake', 'normal', 'grinsen', 'ohne', 'ohne', 'ohne', 'ohne', 0)],
  ['König Popel', 'Aus bestem Hause geschnäuzt. Regiert mit klebriger Hand.', L('popel', 'muede', 'laecheln', 'krone', 'ohne', 'ohne', 'ohne', 0)],
];
const isCol = (c) => c === '' || /^#[0-9a-f]{6}$/i.test(c);
export function cleanLook(l = {}) {
  const o = { b: BODIES[l.b] ? l.b : 'schwein', c: isCol(l.c) ? l.c : '' };
  for (const k in PARTS) o[k] = PARTS[k].list.some(([v]) => v === String(l[k])) ? String(l[k]) : PARTS[k].list[0][0];
  for (const k in SLIDERS) { const [, a, b] = SLIDERS[k], v = +l[k]; o[k] = Number.isFinite(v) ? Math.round(Math.max(a, Math.min(b, v)) * 100) / 100 : 1; }
  return o;
}
const pick = (a) => a[Math.floor(Math.random() * a.length)];
/** alle: auch Figuren, die man sich freispielen muss. Bots dürfen sie tragen, damit man sieht, was es zu holen gibt */
export function randomLook(wild = Math.random() < 0.6, alle = false) {
  const da = (b) => alle || !GESPERRT.has(b); if (!wild) return { ...pick(PRESETS.filter((p) => da(p[2].b)))[2] };
  const o = { b: pick(Object.keys(BODIES).filter((b) => b !== 'kwame' && b !== 'noa' && da(b))), c: Math.random() < 0.5 ? '' : pick(COLORS) }; for (const k in PARTS) o[k] = pick(PARTS[k].list)[0]; const r = (a, b) => a + (b - a) * (Math.random() + Math.random()) / 2; o.s = r(0.8, 1.2); o.k = r(0.7, 1.45); o.H = r(0.65, 1.8); return cleanLook(o);
}
