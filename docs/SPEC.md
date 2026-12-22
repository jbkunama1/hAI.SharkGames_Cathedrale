# Technische Spezifikation (SPEC.md) - Cathedral

## 1. Architektur & Datenmodell

### 1.1 Reine Engine (`src/engine/`)
Die Spiellogik ist eine reine, deterministische TypeScript-Engine ohne jegliche DOM- oder I/O-Abhängigkeiten.
- **Board**: 10×10 Grid (2D-Array oder flaches Array der Länge 100). Jeder Zellwert speichert:
  - `owner`: `'light' | 'dark' | 'neutral' | null`
  - `territoryOwner`: `'light' | 'dark' | null` (eingeschlossenes Gebiet)
  - `pieceId`: string | null
- **Pieces (Spielsteine)**:
  - 14 Steine pro Spieler + 1 neutrale Kathedrale.
  - Jeder Stein hat eine ID (`light-1` bis `light-14`, `dark-1` bis `dark-14`, `cathedral`), ein Array von relativen Koordinaten `[[x,y], ...]`, und einen Platzierungsstatus (`placed: boolean`).
- **GameState**:
  - `board`: Zellstatus-Matrix (10×10).
  - `currentTurn`: `'light' | 'dark'`.
  - `phase`: `'INIT_CATHEDRAL' | 'PLAYING' | 'GAME_OVER'`.
  - `pieces`: Record<string, PieceState>.
  - `winner`: `'light' | 'dark' | 'draw' | null`.
  - `history`: Array von durchgeführten Zügen (für Undo / Replay / Log).
  - `seed`: string / number für reproduzierbare Spiele.

### 1.2 Determinismus & API
- `createInitialState(seed?: string): GameState`
- `getLegalActions(state: GameState, player: 'light' | 'dark'): Action[]`
- `reduce(state: GameState, action: Action): GameState`
- `isGameOver(state: GameState): boolean`
- `getScores(state: GameState): { light: number, dark: number }` (Anzahl unplatzierter Quadrate).

---

## 2. Zustandsautomat & Phasen

1. **`INIT_CATHEDRAL`**:
   - Nur der Licht-Spieler ist am Zug.
   - Einzige erlaubte Aktion: Platzierung der neutralen Kathedrale auf einem beliebigen gültigen Feld des 10×10-Rasters.
   - Nach erfolgreicher Platzierung wechselt die Phase zu `PLAYING` und der Zug geht an Dunkel (oder Licht? Moment: gemäß Regeln platziert Licht die Kathedrale, danach platziert Dunkel seinen ersten Stein oder Licht? Laut Regeln: "The Light player starts by positioning the Cathedral... Now play with the Dark player positioning..."). 
   - *Klarstellung*: Licht setzt Kathedrale. Danach ist Dunkel an der Reihe mit dem ersten normalen Stein (oder Licht setzt gleich noch einen Stein? Standardregel: Licht setzt Kathedrale, dann setzt Dunkel seinen ersten Stein). Wir implementieren: Licht setzt Kathedrale $\rightarrow$ Dunkel setzt ersten eigenen Stein $\rightarrow$ abwechselnd.
2. **`PLAYING`**:
   - Spieler wählen einen unplatzierten eigenen Stein, drehen/spiegeln ihn und platzieren ihn auf dem Brett.
   - Nach der Platzierung wird geprüft, ob durch den neuen Stein (zusammen mit bestehenden Steinen und Mauern) neue geschlossene Bereiche entstanden sind (Einschließung).
   - Erfüllt ein geschlossener Bereich die Bedingungen (maximal 1 gegnerischer Stein oder Kathedrale), wird das Gebiet beansprucht und der darin befindliche Stein entfernt (Kathedrale permanent, gegnerischer Stein zurück in den Vorrat).
3. **`GAME_OVER`**:
   - Weder Licht noch Dunkel haben legale Züge.
   - Gewinner wird ermittelt (wenigste unplatzierte Quadrate).

---

## 3. Aktionen & Validierungsregeln

- **Action Type**: `PLACE_PIECE`
  - `player`: `'light' | 'dark'`
  - `pieceId`: `string`
  - `x`: `number` (0–9)
  - `y`: `number` (0–9)
  - `rotation`: `0 | 90 | 180 | 270`
  - `flip`: `boolean`
- **Validierung (`isValidAction`)**:
  - Der Stein existiert, gehört zum Spieler (oder Kathedrale in Phase 1) und ist noch nicht platziert.
  - Alle Zellen des transformierten Steins liegen innerhalb des 10×10-Gitters.
  - Keine Zelle überlappt bereits besetzte Zellen oder Zellen in gegnerischem Territorium.
- **Einschleusungserkennung (Enclosure Detection)**:
  - Nach jeder Platzierung wird mittels Flood-Fill (BFS/DFS auf den unbesetzten/un-claimed Feldern) nach geschlossenen Regionen gesucht, die nicht mit dem äußeren Rand (Stadtmauer) verbunden sind.
  - Für jede gefundene geschlossene Region wird gezählt, wie viele gegnerische oder neutrale Steine sie enthält.
  - Ist $\le 1$ Stein enthalten, wird das Gebiet als Territorium des Spielers markiert und der enthaltene Stein entfernt.

---

## 4. Bot-Konzept (`src/bots/`)

- **Einfach (Level 1)**: Wählt zufällig aus allen legalen Zügen (`getLegalActions`).
- **Mittel (Level 2)**: Heuristischer Bot. Bewertet legale Züge nach Kriterien:
  - Bevorzugt größere Steine zuerst (um Ballast zu minimieren).
  - Versucht aktiv, gegnerische Steine einzuschließen oder eigenes Territorium zu vergrößern.
- **Schwer (Level 3)**: MCTS (Monte Carlo Tree Search) oder Minimax mit Alpha-Beta-Pruning und Brett-Heuristik (Stein-Größe, verbleibende Quadrate, Mobilität), läuft in einem **Web Worker** mit einem strengen Zeitlimit von $< 1{,}5\text{ s}$, um die UI flüssig zu halten.
- „Denkt nach…“-Anzeige und künstliche/natürliche Verzögerung bei Bot-Zügen für angenehme UX.

---

## 5. UI / UX Konzept (`src/ui/`)

- **Design & Layout**:
  - Mobile-first (ab 360px), Touch-optimiert (Tap to select piece, Tap on board to place, or drag-and-drop).
  - Große Tap-Ziele ($\ge 44\text{px}$), Unterstützung für Portrait & Landscape.
  - Modernes, hochwertiges Farbthema (Holz-/Stein-Optik in SVG/CSS, Hell- und Dunkelmodus).
- **Interaktion**:
  - Stein-Auswahl aus dem linken/rechten Vorrat (Tray).
  - Rotieren- und Spiegeln-Buttons für den aktiven Stein vor der Platzierung.
  - Vorschau der Platzierung auf dem 10×10-Brett beim Hover/Touch.
- **Zusatzfunktionen**:
  - Automatischer Spielstand in `localStorage`.
  - Undo-Funktion (wo regelkonform).
  - Regel-Hilfe-Overlay (Kurzregeln aus `RULES.md`).
  - Mehrsprachigkeit (DE/EN, Standard: DE).
  - Konfetti-Effekt bei Sieg (`canvas-confetti` oder leichtgewichtige reine CSS/JS-Animation).
