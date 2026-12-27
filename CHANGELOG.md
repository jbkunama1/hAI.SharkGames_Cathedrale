# Changelog

Format nach [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), Versionen nach [SemVer](https://semver.org/lang/de/).

## [1.1.0] - 2026-12-27

### Geändert
- Engine regeltreu neu: Kathedrale 6 Felder, Original-Gebäudesatz (14 Gebäude, 47 Felder), kein Spiegeln, Gebiet am Brettrand möglich, Eckkontakt schließt nicht ab, Kathedrale keine Mauer, Erstzug-Regel, Bauen im eigenen Gebiet, Aussetzen
- Undo per deterministischem Replay; gegen Bots bis zum letzten eigenen Zug
- Neutraler Projektname „Domstadt“, neues Farbthema, SVG-Brett
- Docker-Runtime auf `nginx-unprivileged`, Port per `PORT`, Multi-Arch und `latest`-Tag

### Hinzugefügt
- Seedbarer RNG, Seed teilen per URL
- Bots: Mittel (1-Zug-Vorausschau), Schwer (Minimax Tiefe 2 mit Zeitlimit) im Web Worker, Stufe pro Platz
- Tests: Regeln/Edge-Cases, 1000 Bot-Partien, Abdeckung der Engine 100 %
- UI: Ziehen und Tippen, Tastatursteuerung, ARIA-Grid, Zugverlauf, Hinweise, Konfetti, Ton (optional), `prefers-reduced-motion`
- PWA: eingebundenes Manifest, Service Worker, Icons
- Workflows: QA (Playwright auf Smartphone/Desktop, Lighthouse), Release via Tag; ESLint in CI

### Behoben
- `index.html` lud kein Skript – die gebaute Seite war leer
- GitHub-Pages-Deploy (Environment, Base-Pfad)

### Entfernt
- `create-zip.js` (defekt), `HOW_TO_EXTRACT.txt`, eingecheckter Build in `dist/`

## [1.0.0] - 2026-12-24
- Erste Version (Engine, Bots, React-UI, Docker, CI)

## [0.1.0] - 2026-12-23
- Projektgerüst, RULES.md, SPEC.md
