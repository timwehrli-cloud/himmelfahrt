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

- Pro Zug: ein Item einsetzen (wenn du willst), würfeln, laufen.
- Ein Stern kostet 20 Münzen und zieht nach jedem Kauf um. Wer am Schluss am meisten Sterne hat, gewinnt.
- Bei 0 Leben stirbst du und verlierst 40 % deiner Münzen. Hat dich jemand erledigt, erbt diese Person die Hälfte davon. Der Rest bleibt auf dem Feld liegen.
- Nach jeder Runde kommt ein Minispiel. Die Rangliste bestimmt die Münzen und die Reihenfolge der nächsten Runde.
- In den letzten zwei Runden zählen Münz- und Verlustfelder doppelt.
- Ab 9 Personen wird in 4er-Teams gespielt. Ein Team läuft gemeinsam und teilt Münzen, Sterne, Leben und Items. Lücken füllen Bots.

## Steuerung

| | Computer | Handy |
|---|---|---|
| Bewegen | WASD oder Pfeiltasten | Joystick links |
| Aktion | Leertaste | Knopf rechts |
| Auswahl | Klick oder Zifferntaste | Antippen |

Ein Gamepad funktioniert in den Minispielen auch.

## Etwas ändern

| Was | Wo |
|---|---|
| Texte, Witze, Preise, Leben, Schaden der Felder | `src/data.js` |
| Körper, Hüte und andere Teile für den Editor | `src/look.js` (Liste) und `src/view/chars.js` (3D) |
| Spielfeld | `src/board.js` |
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
