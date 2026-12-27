# Regeln – Domstadt (Fan-Umsetzung von „Cathedral“)

Quellen: Original-Spielregel (Mattel/Gigamic, u. a. [englische Anleitung](https://www.gameon.cafe/Pdf/GameInstructions/Cathedral_EN.pdf), [Family Games America](https://www.familygamesamerica.com/mainsite/web_cache/FGA/CATHEDRAL/consumerPDF/7-164855480198.pdf), [deutsche Anleitung „Kathedrale“](http://www.spielanleitung.com/download.php4?id=263), [Regelübersicht 3e.org](https://3e.org/cathedral/rules.html)). Texte hier sind eigene Zusammenfassungen.

## Spielziel
Möglichst alle eigenen Gebäude in der Stadt unterbringen und den Gegner daran hindern. Am Ende gewinnt, wer **weniger Felder** an ungesetzten Gebäuden übrig hat.

## Spieleranzahl
Genau **2** (Hell und Dunkel). Jeder Platz kann Mensch oder Bot (Einfach/Mittel/Schwer) sein.

## Material
- Brett 10 × 10 Felder, umgeben von der Stadtmauer.
- **Kathedrale** (neutral, 6 Felder, Kreuz mit verlängertem Fuß).
- Je Spieler **14 Gebäude, zusammen 47 Felder**:

| Gebäude | Felder | Anzahl |
|---|---|---|
| Taverne | 1 | 2 |
| Stall | 2 | 2 |
| Gasthaus (L) | 3 | 2 |
| Brücke (I) | 3 | 1 |
| Platz (2×2) | 4 | 1 |
| Herrenhaus (T) | 4 | 1 |
| Abtei (S) | 4 | 1 |
| Akademie (F) | 5 | 1 |
| Spital (+) | 5 | 1 |
| Burg (U) | 5 | 1 |
| Turm (W) | 5 | 1 |

Abtei und Akademie sind bei Dunkel spiegelverkehrt (wie im Original).

## Aufbau
Brett leer. Hell setzt die Kathedrale beliebig aufs Brett.

## Spielablauf
1. Nach der Kathedrale beginnt **Dunkel**, danach abwechselnd.
2. Ein Zug = ein Gebäude auf freie Felder setzen, am Raster ausgerichtet. **Drehen ja, Spiegeln nein** (Gebäude sind dreidimensional).
3. Fremdes Gebiet darf nicht bebaut werden, eigenes schon.

## Sonderregeln
- **Gebiet:** Trennt ein Zug mit eigenen Gebäuden (und der Mauer) einen Bereich ab, wird er Gebiet des Spielers. Gebäude müssen **Seite an Seite** stehen; Eckkontakt schließt nicht ab.
- **Kathedrale** zählt nie als Begrenzung.
- **Erster Zug:** Mit dem jeweils ersten eigenen Gebäude kann kein Gebiet entstehen.
- **Fangen:** Liegt im neu abgetrennten Bereich **genau ein** fremdes Gebäude (Gegner oder Kathedrale), wird es entfernt: Gegnergebäude gehen an den Besitzer zurück und dürfen später wieder gesetzt werden, die Kathedrale ist aus dem Spiel. Bei **zwei oder mehr** Gebäuden passiert nichts, der Bereich bleibt offen.
- **Sofort oder nie:** Gefangen/beansprucht wird nur in dem Zug, der den Bereich abschließt.

## Spielende
Wer kein Gebäude mehr setzen kann, setzt aus; der andere spielt weiter. Kann **niemand** mehr setzen, endet die Partie.

## Wertung
Felder der ungesetzten Gebäude zählen. Weniger gewinnt, Gleichstand = Unentschieden.

## Edge-Cases und Entscheidungen
| # | Frage | Entscheidung | Begründung |
|---|---|---|---|
| 1 | Zählen diagonale Lücken? | Bereiche werden über 8er-Nachbarschaft der nicht eigenen Felder gebildet; eine Diagonallücke verbindet also. | „corner to corner contact is not acceptable“ |
| 2 | Wird ein Bereich, der beim Erstzug entstand, später nachträglich Gebiet? | Nein. Es zählen nur Bereiche, die der aktuelle Zug neu abtrennt. | Erstzug-Regel + „sofort oder nie“ |
| 3 | Darf man im eigenen Gebiet bauen? | Ja. | Original: nur der Gegner ist ausgeschlossen |
| 4 | Gleichstand | Unentschieden. | Anleitung nennt keinen Tiebreak |
| 5 | Mehrere Bereiche in einem Zug | Jeder Bereich wird einzeln geprüft. | konsistent mit Regel |
| 6 | Bereich enthält fremdes Gebiet | Wird wie normales Feld behandelt; beim Fangen wird es eigenes Gebiet. | sehr selten, einfache Regel |
| 7 | Gleichartige Gebäude (2 Tavernen …) | Bot-Zugliste bietet jeden Typ nur einmal an. | identische Wirkung |
| 8 | Undo | Immer erlaubt, solange menschliche Züge vorliegen; gegen Bots bis zum letzten eigenen Zug. | reines Replay, daher regelkonform |
