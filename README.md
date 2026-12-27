<div align="center">

# 🏰 Domstadt

**Fan-Umsetzung eines klassischen Gebiets-Legespiels für 2 Spieler** – inspiriert von „Cathedral“. Hot-Seat oder gegen Bots, mobil spielbar und offline als PWA.

[![CI](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/actions/workflows/ci.yml/badge.svg)](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/actions/workflows/ci.yml)
[![QA](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/actions/workflows/qa.yml/badge.svg)](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/actions/workflows/qa.yml)
[![Docker](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/actions/workflows/docker.yml/badge.svg)](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/actions/workflows/docker.yml)
[![Pages](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/actions/workflows/pages.yml/badge.svg)](https://jbkunama1.github.io/hAI.SharkGames_Cathedrale/)
[![Release](https://img.shields.io/github/v/release/jbkunama1/hAI.SharkGames_Cathedrale?sort=semver)](https://github.com/jbkunama1/hAI.SharkGames_Cathedrale/releases)
[![Lizenz: MIT](https://img.shields.io/badge/Lizenz-MIT-green.svg)](LICENSE)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-offline-5a0fc8)

[▶️ Direkt im Browser spielen](https://jbkunama1.github.io/hAI.SharkGames_Cathedrale/)

> ⚠️ **Fan-Projekt, nicht affiliiert** mit Mattel, Gigamic oder dem Rechteinhaber von „Cathedral“. Keine Original-Grafiken, -Logos oder -Texte.

</div>

## 📸 Screenshots

| Smartphone | Desktop |
|---|---|
| ![Partie auf dem Smartphone](docs/screenshots/mobile-partie.png) | ![Partie auf dem Desktop](docs/screenshots/desktop-partie.png) |
| ![Spielende auf dem Smartphone](docs/screenshots/mobile-ende.png) | ![Regel-Overlay auf dem Desktop](docs/screenshots/desktop-regeln.png) |

Die Screenshots erzeugt der QA-Workflow automatisch (Playwright).

## ✨ Features

- ♟️ **Regeltreue Engine**: Kathedrale mit 6 Feldern, 14 Gebäude (47 Felder) je Spieler, Drehen ohne Spiegeln, Gebiet nur Seite an Seite, Erstzug-Regel, Fangen genau eines Gebäudes, Aussetzen
- 🤖 **Bots** pro Platz einstellbar: Einfach, Mittel, Schwer (Minimax, < 1,5 s, im Web Worker)
- 👥 **Modi**: Mensch gegen Bot, Hot-Seat, Bot gegen Bot
- 💾 **Auto-Speichern**, ↩️ Undo, ✨ Neustart, 🔗 **Seed teilen** (`?seed=…`, reproduzierbare Partien)
- 📱 **Mobile-first**: Tippen = Vorschau, erneut tippen = setzen, Ziehen aus der Ablage, große Tap-Ziele, Safe-Areas
- ⌨️ **Tastatur**: Pfeile, Enter, R, [ ], U, Esc; sichtbare Fokus-Rahmen
- 🎨 Eigenes Farbthema, Hell/Dunkel/System, SVG-Brett, Emojis als Marker, Animationen mit `prefers-reduced-motion`, 🎉 Konfetti
- 🔊 Ton (optional, Standard aus), 🌐 Deutsch/Englisch, ♿ ARIA-Grid und Gebiet zusätzlich schraffiert
- 📦 **PWA**: installierbar und offline spielbar

## 🚀 Schnellstart

```bash
npm ci
npm run dev        # http://localhost:5173
npm test           # Regeltests + 1000 Bot-Partien
npm run build      # Produktionsbuild nach dist/
npm run preview    # http://localhost:4173
```

Weitere Skripte: `npm run lint`, `npm run typecheck`, `npm run test:coverage`, `npm run test:e2e` (Playwright; vorher `npx playwright install chromium`).

## 🐳 Docker

```bash
docker network create highfishNetwork   # einmalig, falls noch nicht vorhanden
docker compose up -d                    # baut lokal und startet auf http://localhost:8080
PORT=9090 docker compose up -d          # anderer Host-Port
```

Ohne Compose:

```bash
docker build -t domstadt -f docker/Dockerfile .
docker run -d -p 8080:8080 domstadt
```

Das Image basiert auf `nginx-unprivileged` (läuft nicht als Root), hat einen `HEALTHCHECK` und wird für **amd64 und arm64** (Raspberry Pi/DietPi) gebaut.

### Portainer

Stack aus [`docker/portainer-stack.yml`](docker/portainer-stack.yml) anlegen (Image von GHCR, kein Build-Context). Optionale Umgebungsvariable `PORT` (Standard 8080).

```yaml
services:
  hai-sharkgames-cathedrale:
    image: ghcr.io/jbkunama1/hai.sharkgames_cathedrale:latest
    ports:
      - "${PORT:-8080}:8080"
    restart: unless-stopped
    networks:
      - highfishNetwork

networks:
  highfishNetwork:
    external: true
```

Images: `ghcr.io/jbkunama1/hai.sharkgames_cathedrale` mit den Tags `latest`, `main`, Semver (`1.1.0`, `1.1`) und `sha-…`.

### 🌐 GitHub Pages

Jeder Push auf `main` deployt die statische Version nach [jbkunama1.github.io/hAI.SharkGames_Cathedrale](https://jbkunama1.github.io/hAI.SharkGames_Cathedrale/) (Workflow `pages.yml`, Quelle: GitHub Actions).

## 📜 Regeln in Kürze

1. Hell setzt die neutrale **Kathedrale**, danach beginnt **Dunkel**.
2. Pro Zug ein Gebäude auf freie Felder setzen; drehen ja, spiegeln nein; fremdes Gebiet ist tabu.
3. Wer mit eigenen Gebäuden (und der Mauer) einen Bereich abtrennt, bekommt ihn als **Gebiet**. Eckkontakt zählt nicht, die Kathedrale ist keine Mauer, im ersten Zug gibt es kein Gebiet.
4. Liegt genau **ein** fremdes Gebäude darin, wird es **gefangen** (Gegnergebäude zurück, Kathedrale aus dem Spiel).
5. Wer nicht setzen kann, setzt aus. Kann niemand mehr: **weniger Restfelder gewinnen**.

Ausführlich mit Quellen und Edge-Cases: [docs/RULES.md](docs/RULES.md).

## 🏗️ Architektur

| Ordner | Inhalt |
|---|---|
| `src/engine` | reine, deterministische Engine: `reduce`, `getLegalActions`, `isGameOver`, `getScores`, seedbarer RNG |
| `src/bots` | Bots, Web Worker, Client mit Fallback |
| `src/ui` | React-Oberfläche (SVG-Brett, Ablage, Zugverlauf, Dialoge) |
| `src/i18n` | Texte Deutsch/Englisch |
| `tests` | Vitest: Regeln, Edge-Cases, 1000 Bot-Partien; Abdeckung der Engine 100 % |
| `e2e` | Playwright: Smartphone und Desktop, komplette Bot-Partie, Screenshots |
| `docker` | Dockerfile, nginx-Konfiguration, Portainer-Stack |

Details: [docs/SPEC.md](docs/SPEC.md).

## 🤖 Bots

| Stufe | Vorgehen |
|---|---|
| 🟢 Einfach | zufälliger legaler Zug |
| 🟡 Mittel | eine Zug-Vorausschau: Restfelder- und Gebietsdifferenz |
| 🔴 Schwer | Minimax Tiefe 2 über die 16 besten Kandidaten, Zeitlimit 1,2 s, im Web Worker |

Bots nutzen ausschließlich `getLegalActions`. Ihr Zufall hängt vom Seed und der Zugnummer ab, Partien sind also reproduzierbar.

## 🗺️ Roadmap

- [x] Regeltreue Engine, Tests, 1000 Bot-Partien
- [x] Bots in drei Stufen, Web Worker
- [x] Mobile UI, Tastatur, i18n, Hell/Dunkel, PWA
- [x] Docker (Multi-Arch), CI, Pages, Release, QA mit Lighthouse
- [ ] Online-Mehrspieler per Raumcode (WebSocket)
- [ ] Stärkerer Bot (MCTS)

## 🤝 Mitwirken

Siehe [CONTRIBUTING.md](CONTRIBUTING.md) und [CHANGELOG.md](CHANGELOG.md).

## 📄 Lizenz

Code: [MIT](LICENSE). Grafiken: selbst erstellt, siehe [ASSETS.md](ASSETS.md).
