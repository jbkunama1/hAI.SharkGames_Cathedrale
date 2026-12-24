# Electron & Android Build für hAI.SharkGames_Cathedrale

## Datum
24.12.2026

## Angelegte Dateien
- `.github/workflows/build-windows.yml` – Windows Electron .exe Build
- `.github/workflows/build-android-debug.yml` – Android Debug APK (local/wrapper Modi)
- `src-electron/main.js` – Electron Main Process
- `src-electron/preload.js` – Electron Preload Script
- `capacitor.config.ts` – Capacitor Configuration
- `android/` – Android Platform via `npx cap add android`
- `package.json` – Ergänzungen: `"main": "electron/main.js"`, `build`-Sektion, `electron`, `electron-builder`

## Placatimerwerte
- `{{APP_NAME}}`: hAI.SharkGames_Cathedrale
- `{{APP_ID}}`: daniehai.app
- `{{BUILD_DIR}}`: dist
- `{{BUILD_SCRIPT}}`: build
- `{{NODE_VERSION}}`: 20
- `{{PKG_MANAGER}}`: npm

## Gewählte Optionen
- Electron: `portable` Target (einzelne exe), kein Installer
- Capacitor: `local` Modus (Web-App wird eingepackt), `wrapper` Modus (URL-ladbar)
- Build-Tool: Vite (für Web), electron-builder (für Windows)

## Probleme und Lösungen
- Tailwind CSS PostCSS-Fehler besteht seit Projektbeginn, ist nicht durch diese Änderungen verursacht
- Capacitor `cap add android` benötigt vorher `npx cap init` mit gültigem Java-Package-Format
- `package.json` `"main"`-Eintrag muss auf `electron/main.js` gesetzt werden

## Offene Punkte
- Code-Signing für Windows-EXE (SmartScreen-Warnung ist normal bei ungemäßtem Build)
- Keystore für Release-APK (Debug-APK wird von Gradle automatisch signiert)
- CORS-Einstellungen für Wrapper-Modus mit HTTPS-Server

## Gotchas für andere Repos
- Electron main.js sollte `contextIsolation: true` und `nodeIntegration: false` verwenden
- Capacitor webDir muss auf das Vite-Build-Verzeichnis (`dist`) zeigen
- GitHub Actions Workflows benötigen korrekte Node-Version im `setup-node`-Schritt
- `package.json` `"main"`-Eintrag muss mit dem Electron-Entry-Point übereinstimmen