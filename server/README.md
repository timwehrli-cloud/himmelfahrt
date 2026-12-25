# Himmelfahrt-Server

Reicht Nachrichten zwischen Host und Gästen weiter, wenn sie keine direkte Verbindung finden. Der Inhalt ist verschlüsselt und wird nicht gespeichert.

Dazu führt er die ewige Rangliste: ein Buch pro Freundesrunde mit Spielnamen, Figuren und Spielwerten, erreichbar unter `/buch/<32 zufällige Zeichen>`. Das Rechenwerk steht in `src/buch.js` und läuft auch im Spiel selbst.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/timwehrli-cloud/himmelfahrt/tree/main/server)

Danach die Adresse (`https://himmelfahrt-server.….workers.dev`) in `src/server.js` eintragen.
