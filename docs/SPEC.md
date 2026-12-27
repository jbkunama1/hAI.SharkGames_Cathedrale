# Technische Spezifikation – Domstadt

## 1. Architektur
```
src/engine   reine, deterministische Spiellogik (kein DOM, kein I/O)
src/bots     Bots (Einfach/Mittel/Schwer), Web Worker + Client
src/ui       React-Komponenten (Board als SVG, Ablage, Log, Dialoge)
src/i18n     Übersetzungen de/en
tests/       Vitest (Regeln, Edge-Cases, 1000 Bot-Partien)
e2e/         Playwright (Smartphone + Desktop, Screenshots)
```

## 2. Datenmodell (`src/engine/types.ts`)
- `Cell { owner: 'light'|'dark'|'neutral'|null, territoryOwner, pieceId }`, Brett `Cell[10][10]`.
- `PieceState { id, kind, placed, shape }` – `shape` sind relative Koordinaten.
- `GameState { board, currentTurn, phase, lightPieces, darkPieces, cathedralPlaced, cathedralRemoved, movesMade, winner, history, log, seed }`.
- `Action { type: 'PLACE_PIECE', player, pieceId, x, y, rotation }` – kein Spiegeln.
- `LogEntry` mit gefangenen Gebäuden, neuem Gebiet und Aussetzen.

## 3. API
| Funktion | Zweck |
|---|---|
| `createInitialState(seed)` | Startzustand |
| `reduce(state, action)` | reiner Reducer; illegale Aktion → derselbe Zustand |
| `getLegalActions(state, player)` | alle legalen Züge (Symmetrie-Duplikate entfernt) |
| `isLegalAction`, `hasAnyLegalAction` | Validierung |
| `isGameOver`, `getScores`, `getTerritory` | Status/Wertung |
| `replay`, `undoLast` | Determinismus, Undo per Replay |
| `createRng(seed)` | seedbarer RNG (mulberry32) |

## 4. Zustandsautomat
`INIT_CATHEDRAL` (Hell setzt Kathedrale) → `PLAYING` (Dunkel beginnt; abwechselnd; wer nicht kann, setzt aus) → `GAME_OVER` (niemand kann setzen).

## 5. Validierung
Alle Felder im Brett, frei, nicht fremdes Gebiet; Gebäude des Spielers ungesetzt; Drehung ∈ {0, 90, 180, 270}.
Gebietsprüfung nach jedem Zug (außer Erstzug): Bereiche aus nicht eigenen Feldern in 8er-Nachbarschaft; nur Bereiche, die vor dem Zug nicht identisch existierten; ≤ 1 fremdes Gebäude → Gebiet + Fangen.

## 6. Bots
- **Einfach:** zufälliger legaler Zug (seedbar).
- **Mittel:** 1-Zug-Vorausschau, Bewertung `10·(Restfelder Gegner − eigene) + 3·(Gebietsdifferenz)`.
- **Schwer:** Minimax Tiefe 2 über die 16 besten Kandidaten, Zeitlimit 1,2 s.
- Nur `getLegalActions`, keine verdeckten Infos (es gibt keine). Ausführung im Web Worker, RNG = Seed + Zugnummer → reproduzierbar. Mindestens 650 ms sichtbare Denkpause.

## 7. UI/UX
Mobile-first ab 360 px, Brett als SVG mit transparentem ARIA-Grid darüber. Tippen = Vorschau, erneutes Tippen = setzen; Maus: Klick; Ziehen aus der Ablage. Tastatur: Pfeile, Enter, R, [ ], U, Esc. Hell/Dunkel/System-Design, Animationen (Pop beim Setzen, Zähler, Konfetti) mit `prefers-reduced-motion`. Ton (WebAudio) standardmäßig aus. Gebiet zusätzlich schraffiert, Gebäude mit Emoji – nicht nur Farbe.

## 8. Persistenz
`localStorage`: Spielstand (`domstadt_save_v1`) und Einstellungen (`domstadt_prefs_v1`). Seed in der URL (`?seed=`), teilbar.
