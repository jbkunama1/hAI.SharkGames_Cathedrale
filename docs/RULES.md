# Regeln von Cathedral (Brettspiel)

## Spielziel
Das Ziel von **Cathedral** (einem rundenbasierten abstrakten Strategiespiel für 2 Spieler) ist es, alle eigenen Gebäude innerhalb der Stadtmauern zu platzieren und gleichzeitig den Gegner daran zu hindern, dasselbe zu tun.

## Spieleranzahl
- Exakt **2 Spieler** („Licht“ vs. „Dunkel“).

## Spielmaterial
- Ein quadratisches Spielbrett (10×10 Raster, insgesamt 100 Felder), umgeben von Stadtmauern.
- **14 Licht-Gebäude** (verschieden geformte Polyominos von 1 bis 5 Quadraten).
- **14 Dunkel-Gebäude** (identischer Satz wie Licht).
- **1 neutrale Kathedrale** (4 Quadrate, neutrales Gebäude).
- Insgesamt 29 Spielsteine.

---

## Aufbau & Spielablauf
1. **Startposition**: 
   - Das Spielbrett ist zu Beginn leer.
   - Der **Licht-Spieler** beginnt und platziert die neutrale **Kathedrale** an beliebiger Stelle auf dem 10×10-Gitter.
   - Anschließend platziert der **Dunkel-Spieler** einen seiner Spielsteine.
2. **Der Zug**:
   - Die Spieler wechseln sich ab und platzieren jeweils einen ihrer Spielsteine pro Zug auf dem Brett.
   - Alle Steine müssen exakt auf dem Raster ausgerichtet sein.
   - Steine dürfen gedreht und gespiegelt werden.

---

## Sonderregeln & Territoriums-Eroberung (Einschließen)
1. **Einschließen von Gebiet**:
   - Wenn ein Spieler einen Bereich des Bretts vollständig durch seine eigenen Steine und/oder die äußeren Stadtmauern lückenlos umschließt, gehört dieser Bereich fortan diesem Spieler.
   - Die Begrenzung muss **Wand an Wand** erfolgen (nur **orthogonale** Verbindungen zählen; Diagonalkontakt schließt kein Gebiet ab).
2. **Bedingung für erfolgreiche Eroberung**:
   - Das eingeschlossene Gebiet darf **maximal einen** gegnerischen Spielstein ODER die neutrale Kathedrale enthalten (oder komplett leer sein).
   - Enthält das eingeschlossene Gebiet zwei oder mehr gegnerische Steine (oder gemischte Steine), ist das Einschließen ungültig und kann nicht als Territorium beansprucht werden.
3. **Folgen der Eroberung**:
   - **Eingeschlossenes gegnerisches Gebäude**: Das Gebäude wird vom Brett entfernt und an den Gegner zurückgegeben (es kann in einem späteren Zug erneut platziert werden).
   - **Eingeschlossene Kathedrale**: Die Kathedrale wird dauerhaft für den Rest des Spiels aus dem Spiel genommen.
   - Das beanspruchte Territorium wird für den Gegner **gesperrt** (er darf dort keine Steine mehr platzieren). Der eigene Spieler darf in seinem eigenen beanspruchten Territorium frei bauen (bzw. es dient als Mauer).

---

## Spielende & Wertung
- Das Spiel endet, wenn **keiner der beiden Spieler mehr einen legalen Zug ausführen kann** (entweder weil das Brett voll ist oder weil die verbleibenden Steine nicht mehr auf das Brett passen).
- **Siegbedingung**: 
  - Wer als Erstes alle seine Gebäude platziert hat, gewinnt sofort.
  - Wenn kein Spieler mehr ziehen kann, gewinnt der Spieler, dessen **verbleibende, nicht platzierte Gebäude die geringste Gesamtanzahl an Quadraten (Einheiten)** aufweisen. Bei Gleichstand gewinnt traditionell der Spieler, der nicht begonnen hat (oder Unentschieden, je nach Hausregel).

---

## Bekannte Regel-Edge-Cases & Entscheidungen
1. **Erster Zug (Kathedrale)**: Der Licht-Spieler platziert die Kathedrale im ersten Zug. Keine Eroberung im ersten Zug möglich.
2. **Rotation und Spiegelung**: Alle Spielsteine dürfen frei gedreht und gespiegelt (geflippt) werden, solange sie auf das Gitter passen.
3. **Sperrgebiet-Betreten**: Ein Spieler darf niemals Steine in das bereits vom Gegner beanspruchte Territorium setzen.
4. **Wandkontakt**: Die äußeren Stadtmauern gelten automatisch als Teil der eigenen Wand bei der Territoriumsbildung.
5. **Mehrere Steine im Einschluss**: Werden 2 oder mehr gegnerische Steine in einem Zug umschlossen, findet **keine** Eroberung statt (der Zug ist dennoch als normale Steinplatzierung gültig, aber das Territorium wird nicht beansprucht).
