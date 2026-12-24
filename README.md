# Cathedral - Mittelalterliche Stadt 🏰

[![npm](https://img.shields.io/npm/v/hai-sharkgames-catredrale.svg?color=important)](https://www.npmjs.com/package/hai-sharkgames-catredrale)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](https://choosealicenses.com/license/mit)
[![Tests](https://img.shields.io/badge/tests-passing-brightgreen)](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/actions?query=workflow%3ACI)
[![Docker](https://img.shields.io/docker/cloud/build/jbkunama1/hai-sharkgames-catredrale?color=blue)](https://hub.docker.com/r/jbkunama1/hai-sharkgames-catredrale)
[![PWA](https://img.shields.io/badge/PWA-ready-brightgreen)](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/blob/master/public/manifest.webmanifest)
[![GitHub](https://img.shields.io/badge/github-%23181717.svg?style=for-the-badge&logo=github&logoColor=white)](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale)

---

## 🎲 Spielethema

Brettspiel für 2 Spieler (oder gegen Computer-Bots). Die Spieler bauen innerhalb der Stadtmauern und versuchen, Gebiet zu umschließen, um Gegner-Steine zu fangen.

## ✨ Features

- 🔋 **Vollständige Spiellogik** als reine Engine (kein DOM)
- 👥 **Spielmodi**: PvP (Hot-Seat), PvE (Bots), Bot-Schwierigkeitsstufen (Einfach, Mittel, Schwer)
- 🧩 **10×10 Spielbrett**, 29 Teile (14 Licht + 14 Dunkel + neutrale Kathedrale)
- 🗺️ **Territoriums-Eroberung** (Einschließen)
- 💾 **Spielstand-Speicherung** in localStorage, Undo (wo regelkonform), Neustart, Seed-Teilen
- 📱 **UI**: mobile-first, Touch-Unterstützung, Hell/Dunkel-Modus, i18n (DE/EN), Regel-Hilfe-Overlay
- 📦 **PWA**: Manifest + Service Worker (installierbar, offlinefähig)

## 🚀 Schnellstart

```bash
npm install
npm run dev
```

Öffne http://localhost:8080.

Für Produktion:

```bash
npm run build
npx vite preview
```

## 🐳 Docker

Docker-Build (statische Version):

```bash
docker build -t hai-sharkgames-catredrale -f docker/Dockerfile .
```

oder mit Docker Compose:

```bash
docker compose up
```

Die Anwendung läuft dann auf Port 8080 (Default). Port kann via `PORT` ENV geändert werden.

## 📜 Regeln-Kurzfassung

Siehe [docs/RULES.md](docs/RULES.md).

## 🏗️ Architektur

- `src/engine`: reine, deterministische Spiel-Engine
- `src/bots`: Bots (Einfach, Mittel, Schwer)
- `src/ui`: React-Komponenten
- `src/i18n`: Übersetzungen (DE/EN)
- `tests/`: Unit-Tests (Engine, Bot-Simulation)

## 🤖 Bot-Beschreibung

- **🟢 Einfach**: Zufällig legal
- **🟡 Mittel**: Heuristik (größere Steine zuerst)
- **🔴 Schwer**: Heuristik + Lookahead (MCTS/Minimax)

## 📅 Roadmap

- [x] Engine & Regeln
- [x] Bots
- [x] UI
- [x] Docker
- [x] CI/CD
- [x] PWA
- [ ] Online-Multiplayer (WebSocket)

## 📄 Lizenz

MIT. Siehe [LICENSE](LICENSE).

## 📝 Disclaimer

Fan-Projekt, nicht affiliiert. Die Regeln basieren auf dem Original-Spiel von Mattel/Gigamic; die Grafiken sind selbst erstellt oder generische Formen.

## 📸 Screenshots & GIFs

*(Wird nach dem Deployment eingefügt)*

## 🚚 Deployment

### 📦 GitHub Pages

Die statische Version wird über GitHub Actions deployed (Workflow `.github/workflows/pages.yml`).

### 📦 Docker (GHCR)

Bilder werden auf GHCR veröffentlicht (Tags: latest, semver, sha). Multi-Arch (amd64, arm64).

### Portainer

Nutze die Stack-Variante: Image von GHCR, ohne Build-Context:

```yaml
services:
  hai-sharkgames-catredrale:
    image: ghcr.io/owner/hai-sharkgames-catredrale:latest
    ports:
      - "8080:8080"
```

## 🎨 Lizenz der Assets

Alle Assets sind offen und frei. Siehe [ASSETS.md](ASSETS.md).

---

<details>
<summary>📖 Klick für Vollständige README-Inhalte</summary>

Cathedral - Mittelalterliche Stadt

Ein vollständiges Web-Umsetzung des Brettspiels "Cathedral" (Mattel/Gigamic). Fan-Projekt, nicht affiliert mit dem Original-Verlag.

## Spielethema

Brettspiel für 2 Spieler (oder gegen Computer-Bots). Die Spieler bauen innerhalb der Stadtmauern und versuchen, Gebiet zu umschließen, um Gegner-Steine zu fangen.

## Features

- Vollständige Spiellogik als reine Engine (kein DOM)
- Spielmodi: PvP (Hot-Seat), PvE (Bots), Bot-Schwierigkeitsstufen (Einfach, Mittel, Schwer)
- 10×10 Spielbrett, 29 Teile (14 Licht + 14 Dunkel + neutrale Kathedrale)
- Territoriums-Eroberung (Einschließen)
- Spielstand-Speicherung in localStorage, Undo (wo regelkonform), Neustart, Seed-Teilen
- UI: mobile-first, Touch-Unterstützung, Hell/Dunkel-Modus, i18n (DE/EN), Regel-Hilfe-Overlay
- PWA: Manifest + Service Worker (installierbar, offlinefähig)

## Schnellstart

npm install
npm run dev

Öffne http://localhost:8080.

Für Produktion:

npm run build
npx vite preview

## Docker

Docker-Build (statische Version):

docker build -t hai-sharkgames-catredrale -f docker/Dockerfile .

oder mit Docker Compose:

docker compose up

Die Anwendung läuft dann auf Port 8080 (Default). Port kann via `PORT` ENV geändert werden.

## Regeln-Kurzfassung

Siehe docs/RULES.md.

## Architektur

- src/engine: reine, deterministische Spiel-Engine
- src/bots: Bots (Einfach, Mittel, Schwer)
- src/ui: React-Komponenten
- src/i18n: Übersetzungen (DE/EN)
- tests/: Unit-Tests (Engine, Bot-Simulation)

## Bot-Beschreibung

- **Einfach**: Zufällig legal
- **Mittel**: Heuristik (größere Steine zuerst)
- **Schwer**: Heuristik + Lookahead (MCTS/Minimax)

## Roadmap

- [x] Engine & Regeln
- [x] Bots
- [x] UI
- [x] Docker
- [x] CI/CD
- [x] PWA
- [ ] Online-Multiplayer (WebSocket)

## Lizenz

MIT. Siehe LICENSE.

## Disclaimer

Fan-Projekt, nicht affiliiert. Die Regeln basieren auf dem Original-Spiel von Mattel/Gigamic; die Grafiken sind selbst erstellt oder generische Formen.

## Screenshots & GIFs

*(Wird nach dem Deployment eingefügt)*

## Deployment

### GitHub Pages

Die statische Version wird über GitHub Actions deployed (Workflow .github/workflows/pages.yml).

### Docker (GHCR)

Bilder werden auf GHCR veröffentlicht (Tags: latest, semver, sha). Multi-Arch (amd64, arm64).

### Portainer

Nutze die Stack-Variante: Image von GHCR, ohne Build-Context:
```yaml
services:
  hai-sharkgames-catredrale:
    image: ghcr.io/owner/hai-sharkgames-catredrale:latest
    ports:
      - "8080:8080"
```

## Lizenz der Assets

Alle Assets sind offen und frei. Siehe ASSETS.md.

</details>

---

## 🤝 Mitwirken

### Beiträge willkommen! 🎮

Sieh dir [CONTRIBUTING.md](CONTRIBUTING.md) für Details an.

### Commit-Konventionen

```
feat: neue Funktion
fix: Bug-Behebung
docs: Dokumentations-Änderungen
style: Formatierungen, Leerzeichen, fehlende Semikolons
refactor: Code-Neuschreibung (keine Verhaltens-Änderung)
test: Hinzufügen fehlender Tests oder Korrekturen
chore: Änderungen am Build-Prozess oder Hilfsmitteln
```

### Pull Requests

- Halte PRs fokussiert und unter 500 Zeilen.
- Füge eine Zusammenfassung ein, die beschreibt, was sich geändert hat und wie es die Regeln beeinflusst.
- Teste immer gegen alle Szenarien vor dem Mergen.

### Probleme melden

Nutze das [Issue Template](.github/ISSUE_TEMPLATE.md), um Bugs zu melden oder Feature-Anfragen zu stellen.

---

**Fan-Projekt, nicht affiliiert mit einem Original-Verlag.** MIT License.