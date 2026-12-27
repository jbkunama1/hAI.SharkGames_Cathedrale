# Assets und Lizenzen

| Asset | Herkunft | Lizenz |
|---|---|---|
| Spielbrett, Gebäude, Gebiets-Schraffur (`src/ui/Board.tsx`, `PieceIcon.tsx`) | selbst erstellte SVG-Formen | MIT (wie der Code) |
| App-Icons `public/icon.svg`, `icon-192.png`, `icon-512.png` | selbst gezeichnet, PNGs erzeugt mit `scripts/make-icons.mjs` | CC0 |
| Social-Preview `docs/social-preview.svg` | selbst erstellt | CC0 |
| Emojis (🏰 ⛪ 🍺 🐴 …) | Systemschrift des Geräts | Darstellung durch das Betriebssystem |
| Töne | synthetisch per WebAudio erzeugt (`src/ui/sound.ts`) | MIT |
| Schrift | Systemschriften, keine Font-Dateien | – |
| Screenshots `docs/screenshots/` | automatisch per Playwright erzeugt | CC0 |

Es werden **keine** Original-Artworks, Logos, Markennamen als Projektname oder Regeltexte des Verlags verwendet. „Cathedral“ ist eine Marke des jeweiligen Rechteinhabers; der Name dient nur als Hinweis auf das Vorbild.

Abhängigkeiten (React, Vite, Tailwind CSS, Vitest, Playwright, ESLint) stehen unter MIT- bzw. Apache-2.0-Lizenz, siehe `package.json`.
