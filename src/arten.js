// Übersicht aller Minispiele: nach Art gruppiert, jedes mit einem kurzen Satz. Die Bilder dazu liegen in public/spiele (npm run vorschau)
export const ARTEN = {
  leben: ['Überleben', 'Ausweichen, hüpfen, möglichst spät sterben.', {
    boden: 'Der Boden bricht weg. Bleib in Bewegung.', farben: 'Lauf auf die richtige Farbe, bevor der Rest verschwindet.', feuer: 'Tanz durch den Kugelhagel, ohne getroffen zu werden.', saegen: 'Weich den Kreissägen aus. Es werden immer mehr.', schlange: 'Zieh deinen Darm hinter dir her und fahr in keinen hinein.', sense: 'Spring über die Sense, die immer schneller kreist.', stuehle: 'Musik aus? Dann schnell auf einen Thron.', zorn: 'Eine wütende Gewitterwolke schleudert Blitze.' }],
  raufen: ['Raufen', 'Schubsen, klauen, schiessen.', {
    arena: 'Wer am meisten abschiesst, gewinnt.', bombe: 'Gib die Bombe weiter, bevor sie hochgeht.', fress: 'Friss dich fett und schluck die Kleineren.', heilig: 'Klau den anderen ihre Heiligenscheine.', krone: 'Trag die Krone so lange wie möglich.', putsch: 'Ramm die anderen mit dem Putschauto.', sumo: 'Schubs alle von der schrumpfenden Plattform.' }],
  sammeln: ['Sammeln und fangen', 'Gier zahlt sich aus. Meistens.', {
    angeln: 'Zieh die Seele raus, wenn der Schwimmer untergeht.', fladen: 'Bring die Kuh dazu, auf dein Feld zu machen.', grab: 'Buddle Gräber auf. Manche sind bewohnt.', hoerner: 'Friss Chilis, bis die Hörner im Weg sind.', jagd: 'Triff die Teufel, aber keine Engel.', klavier: 'Sammle Münzen unter fallenden Klavieren.', mahl: 'Iss das Gute, lass das Verdorbene stehen.', malen: 'Färbe möglichst viel Boden mit Blut.', nugget: 'Fang Hühner und bring sie zum Fleischwolf.', wunsch: 'Fang goldene Wünsche und lass verfluchte liegen.' }],
  rennen: ['Rennen und Flüge', 'Wer bremst, verliert.', {
    flattern: 'Flattere zwischen den Säulen durch.', freifall: 'Spring aus grosser Höhe und zieh spät die Reissleine.', glas: 'Welche Glasplatte hält? Finde es heraus.', ochs: 'Lauf los, aber erstarre, wenn der Tod schaut.', rennen: 'Vier Runden im Sarg um den Friedhof.', rodeln: 'Reite die Sau, bevor dich der Fleischwolf holt.', strasse: 'Überquere die Autobahn, so oft du kannst.' }],
  timing: ['Timing und Geschick', 'Ruhige Hände, starke Nerven.', {
    ballon: 'Blas dich auf, aber platz nicht.', bau: 'Stapel Wolken zu einem hohen Turm.', fallbeil: 'Zieh den Kopf so spät wie möglich raus.', kanone: 'Winkel, Kraft, Abflug. Wer kommt am weitesten?', luzi: 'Tu es nur, wenn wirklich Luzifer es sagt.', op: 'Operiere, ohne den Rand zu berühren.', orgel: 'Merk dir die Töne und spiel sie nach.', ruehr: 'Rühr das Fondue, nicht zu schnell und nicht zu langsam.', seiltanz: 'Halte das Gleichgewicht über dem Abgrund.', stopp: 'Drück genau dann, wenn die Zeit um ist.', takt: 'Triff die Pfeile im Takt der Musik.', turm: 'Stopp jeden Block genau über dem Turm.', urnen: 'Schieb deine Urne möglichst nah ans Herz.', zielen: 'Halte den Strahl auf die Fliege.' }],
  seiten: ['Seite gegen Seite', 'Himmel gegen Hölle, in zwei Mannschaften.', {
    abwurf: 'Wirf die andere Seite mit Schädeln ab.', kick: 'Fussball mit einem Schädel. Drei Tore gewinnen.', seil: 'Zieht die andere Seite in die Lava.' }],
  boss: ['Einer gegen alle', 'Eine Person bekommt viel zu viel Macht.', {
    drache: 'Zähmt den Drachen mit Weihwasser.', faust: 'Weicht der Teufelsfaust aus.', kugel: 'Eine Person kegelt, alle anderen sind die Kegel.', laby: 'Sammelt Seelen und lauft vor dem Minotaurus davon.', schafe: 'Wer ist hier kein echtes Schaf?', seuche: 'Eine Person steckt alle anderen an.' }],
  quiz: ['Quiz und Wissen', 'Für Leute, die es immer besser wissen.', {
    flagge: 'Zu welchem Land gehört die Flagge?', hiero: 'Was bedeuten die Bildchen?', karte: 'Steck die Nadel an den richtigen Ort.', lexikon: 'Was heisst dieses Wort wirklich?', pixel: 'Erkenne das Bild, bevor es scharf wird.', quiz: 'Sieben Fragen. Falsch gibt Strom.', reihe: 'Bring vier Dinge in die richtige Reihenfolge.', schaetz: 'Wer schätzt am besten?', umriss: 'Welches Land ist das?', wahr: 'Stimmt der Satz? Lauf auf die richtige Seite.', zeit: 'In welchem Jahr ist das wirklich passiert?' }],
  kopf: ['Rätsel und Knobeln', 'Das Gehirn darf auch mal leiden.', {
    amt: 'Himmel oder Hölle? Entscheide nach Aktenlage.', kuckuck: 'Finde das eine Bild, das anders ist.', paare: 'Finde alle acht Paare.', planke: 'Rate das Wort, bevor das Brett abgesägt ist.', rechnen: 'Kopfrechnen gegen die Zeit.', rohr: 'Dreh die Rohre, bis alles fliesst.', stroop: 'Welche Farbe hat die Tinte? Lies nicht das Wort.', wort: 'Errate Wörter mit fünf Buchstaben.', zaehlen: 'Wie viele Seelen sind vorbeigezogen?' }],
  reden: ['Reden, zeichnen, lügen', 'Je mehr Leute, desto schlimmer.', {
    bluff: 'Erfinde eine Lüge und finde die Wahrheit.', einsam: 'Nimm die kleinste Zahl, die sonst niemand nimmt.', herde: 'Wähl, was die meisten wählen.', maler: 'Eine Person zeichnet, alle anderen raten.', schere: 'Sense, Stein, Tuch gegen alle zugleich.', werwohl: 'Auf wen passt der Satz am besten?', zensur: 'Erkläre das Wort, ohne die verbotenen zu sagen.' }],
};
/** Kürzel des Spiels → Kürzel der Art, und der kurze Satz dazu */
export const ART = {}, KURZ = {};
for (const [a, [, , L]] of Object.entries(ARTEN)) for (const id in L) { ART[id] = a; KURZ[id] = L[id]; }
export const vorschau = (id) => `./spiele/${id}.webp`;
