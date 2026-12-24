# Himmelfahrt

Das Partyspiel mit Sterbegarantie. Ein 3D-Brettspiel im Browser für 2 bis 16 Personen, mit schwarzem Humor und viel Blut.

**[Jetzt spielen](https://timwehrli-cloud.github.io/himmelfahrt/)**

## So spielt ihr

1. Eine Person öffnet das Spiel und klickt auf **Raum eröffnen**.
2. Die anderen scannen den QR-Code oder geben den Raumcode ein.
3. Spielart wählen:
   - **Jeder am eigenen Gerät:** Alle sehen das ganze Spiel.
   - **Bühne mit Handys:** Ein grosser Bildschirm zeigt das Spiel, die Handys sind die Controller.
4. Figur bearbeiten, fehlende Mitspieler mit Bots auffüllen, **Sterben gehen**.

Das Gerät, das den Raum eröffnet hat, rechnet das Spiel. Der Tab muss offen und sichtbar bleiben, am besten auf einem Laptop.

## Regeln

- Pro Zug: bis zu zwei Items einsetzen, würfeln, laufen. Items wirken sofort. Würfel-Items ersetzen den normalen Wurf.
- Ein Stern kostet 20 Münzen und zieht nach jedem Kauf um. Er kann auch im Himmel oder in der Hölle stehen. Wer am Schluss am meisten Sterne hat, gewinnt.
- Bist du am Zug, zeigt dir eine Glitzerspur den kürzesten Weg zum Stern.
- Bei 0 Leben stirbst du und verlierst 40 % deiner Münzen. Hat dich jemand erledigt, erbt diese Person die Hälfte davon. Der Rest bleibt auf dem Feld liegen.
- Nach jeder Runde kommt ein Minispiel. Die Rangliste bestimmt die Münzen und die Reihenfolge der nächsten Runde.
- In den letzten zwei Runden zählen Münzfelder doppelt.
- Ab 9 Personen wird in 4er-Teams gespielt. Ein Team läuft gemeinsam und teilt Münzen, Sterne, Leben, Items und Moral. Lücken füllen Bots.

### Drei Ebenen

| Ebene | Was dich erwartet | Wie du hinkommst |
|---|---|---|
| Himmel | Goldregen, Segen, Wunder, Opferstock. Aber dünne Wolken reissen, und du fällst auf die Erde. | Treppe beim Kristallsee, Himmelslift, Himmelsflügel |
| Erde | Von allem etwas. Jede Insel hat eine eigene Falle. | Regenbogen, Knochenleiter, Absturz |
| Hölle | Lava, Glutschatz, Glücksrad, Teufelspakt, Wette, Fallbeil. Viel Gewinn, viel Schaden. | Leiter beim Empfang, Höllenloch, Falltür |

### Moral

Die Moral geht von −10 bis +10. Jeder Angriff kostet 2, ein Mord nochmals 2. Dazu gewinnst du sie durch Grüssen statt Schubsen, Spenden, eine Runde ohne Angriff (bis +3) und einige Items. Stirbst du mit 0 oder mehr, stehst du im Himmel wieder auf, sonst in der Hölle. Am Schluss gibt es für die höchste Moral einen Bonusstern.

### Items

Es gibt 28 Items. Du findest sie auf Item-Feldern, offen auf dem Brett und in den Läden. Jede Ebene hat einen Laden mit eigenem Angebot, der Schwarzmarkt in der Hölle ist 25 % günstiger. Fünf Items passen ins Inventar.

## Figuren und Emotes

Es gibt 30 Charaktere. In der Lobby öffnet «Figur und Emotes» den Editor für Farbe, Gesicht, Garderobe und das Emote-Rad. Von 30 gemeinsamen Emotes und dem eigenen Emote deines Charakters legst du neun ins Rad. Sie funktionieren in der Lobby und auf dem Brett, aber nicht im Minispiel.

## Chat

Nachrichten gehen an alle oder, wenn in Teams gespielt wird, nur an das eigene Team. Der Verlauf umfasst die letzten 60 Nachrichten und ist weg, sobald der Host den Raum schliesst. Der Code dazu steht in `src/chat.js`.

## Steuerung

| | Computer | Handy |
|---|---|---|
| Bewegen | WASD oder Pfeiltasten | Joystick links |
| Aktion | Leertaste | Knopf rechts |
| Auswahl | Klick oder Zifferntaste | Antippen |
| Karte | Taste K, ziehen, Mausrad für den Zoom | Karten-Knopf, zwei Finger für den Zoom |
| Inventar | Taste I | Rucksack-Knopf |
| Chat | Taste T, Enter sendet, Escape schliesst | Sprechblasen-Knopf |
| Emote-Rad | Taste E, dann 1 bis 9 oder Klick | Smiley-Knopf |

Ein Gamepad funktioniert in den Minispielen auch.

## Etwas ändern

| Was | Wo |
|---|---|
| Texte, Witze, Preise, Leben, Schaden der Felder | `src/data.js` |
| Körper, Hüte und andere Teile für den Editor | `src/look.js` (Liste), `src/view/chars.js` und `src/view/bodies2.js` (3D) |
| Sprüche, Namen und Dauer der Emotes | `src/emotes.js` |
| Bewegungen und Effekte der Emotes | `src/view/emo.js` |
| Farben und Aussehen der Oberfläche | `src/style.css` |
| Felder und Wege der drei Ebenen | `src/board.js` |
| Aussehen von Himmel und Hölle | `src/view/world.js` |
| Animationen der Felder und Fallen | `src/view/fields.js` |
| Animationen der Items | `src/view/use.js` |
| Modelle der Items | `src/view/items.js` und `src/view/items2.js` |
| Karte und Inventar | `src/view/map.js` und `src/bag.js` |
| Spielregeln, Items, Bots | `src/host.js` |
| Regeln der Minispiele | `src/sim.js` |
| Aussehen der Minispiele | `src/view/arena.js` |

```
npm install
npm run dev      # Spiel lokal starten
npm test         # 60 ganze Partien mit Bots durchspielen
```

Ist das Spiel auf einem Computer zu langsam, senkt es die Grafik selbst. Mit `?grafik=niedrig` am Ende der Adresse startet es direkt in der einfachen Grafik.

Technik: [three.js](https://threejs.org) für 3D, [PeerJS](https://peerjs.com) für die Verbindung zwischen den Geräten. Es gibt keinen eigenen Server und keine gespeicherten Daten.
