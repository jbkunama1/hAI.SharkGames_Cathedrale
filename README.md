Cathedral - Mittelalterliche Stadt 🏰

Ein vollständiges Web-Umsetzung des Brettspiels "Cathedral" (Mattel/Gigamic). Fan-Projekt, nicht affiliert mit dem Original-Verlag.

## Spielethema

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

Öffne http://localhost:5173 (Vite-Standardport).

Für Produktion:

```bash
npm run build
npm run preview
```

Die Vorschau läuft auf http://localhost:4173.

Tests:

```bash
npm test
```

## 🐳 Docker

Docker-Build (statische Version):

```bash
docker build -t hai-sharkgames-cathedrale -f docker/Dockerfile .
docker run -d -p 8080:8080 hai-sharkgames-cathedrale
```

oder mit Docker Compose:

```bash
docker compose up
```

Die Anwendung läuft dann auf http://localhost:8080. Der Container-Port ist fest 8080 (nginx, nicht-root); einen anderen Host-Port wählst du über das Port-Mapping, z. B. `"9090:8080"`.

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

Images werden bei Push auf `main` und bei Tags `v*` auf GHCR veröffentlicht: `ghcr.io/jbkunama1/hai.sharkgames_cathedrale` (Tags: latest, semver, sha; amd64 + arm64).

### Portainer

Nutze die Stack-Variante: Image von GHCR, ohne Build-Context:

```yaml
services:
  hai-sharkgames-cathedrale:
    image: ghcr.io/jbkunama1/hai.sharkgames_cathedrale:latest
    ports:
      - "8080:8080"
    restart: unless-stopped
    networks:
      - highfishNetwork

networks:
  highfishNetwork:
    external: true
```

## 🎨 Lizenz der Assets

Alle Assets sind offen und frei. Siehe [ASSETS.md](ASSETS.md).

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