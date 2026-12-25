// Moral: von −10 bis +10, in dreizehn Stufen. Name und Spruch jeder Stufe, dazu wie schwer eine Tat wiegt
const S = [
  ['Der Leibhaftige', 'Luzifer hat gekündigt. Du hast die Stelle.'], ['Ausgeburt der Hölle', 'Haustiere fallen um, wenn du vorbeigehst.'], ['Teufelsbraten', 'Es riecht nach Schwefel, und es ist nicht das Essen.'], ['Halunke', 'Dir wächst da hinten etwas.'], ['Fiesling', 'Die Beulen am Kopf sind kein Sonnenbrand.'], ['Schlitzohr', 'Noch kann man es unter dem Hut verstecken.'],
  ['Unauffällig', 'Weder Fisch noch Fegefeuer.'],
  ['Bemüht', 'Der Heiligenschein hängt noch an einem Draht.'], ['Anständig', 'Omas lassen dich ihre Tasche tragen.'], ['Gutmensch', 'Unter dir wachsen Blümchen. Es ist allen unangenehm.'], ['Halbheilig', 'Dir wachsen Flügel, vorerst in Grösse Poulet.'], ['Erzengel auf Probe', 'Der Boden ist dir zu schmutzig geworden.'], ['Heiliger Bimbam', 'Alle müssen die Augen zusammenkneifen.'],
];
/** Stufe von −6 bis 6 */
export const stufe = (m) => { const a = Math.abs(m), k = a >= 10 ? 6 : a >= 8 ? 5 : a >= 6 ? 4 : a >= 4 ? 3 : a >= 2 ? 2 : a >= 1 ? 1 : 0; return m < 0 ? -k : k; };
export const moralName = (m) => S[stufe(m) + 6][0], moralSpruch = (m) => S[stufe(m) + 6][1], stufenName = (k) => S[k + 6][0];
export const vz = (m) => (m > 0 ? `+${m}` : m < 0 ? `−${-m}` : '0');
/** Ein Klaps wiegt weniger als eine Rakete */
export const schuld = (schaden) => (schaden >= 6 ? 3 : schaden >= 3 ? 2 : 1);
/** Einen Heiligen umbringen ist schlimmer, als einen Teufel zu erledigen */
export const mordlast = (opfer) => (opfer >= 4 ? 3 : opfer <= -4 ? 1 : 2);
