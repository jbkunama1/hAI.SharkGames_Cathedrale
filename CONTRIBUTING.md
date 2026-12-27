# Mitwirken

1. Repository klonen: `git clone https://github.com/jbkunama1/hAI.SharkGames_Cathedrale.git`
2. `npm ci`, dann `npm run dev` (http://localhost:5173)
3. Vor jedem Commit: `npm run lint && npm run typecheck && npm test && npm run build`

## Regeln für Änderungen
- Spiellogik nur in `src/engine` – ohne DOM und I/O, jede Regeländerung mit Test.
- Bots verwenden ausschließlich `getLegalActions`.
- Texte immer in `src/i18n/translations.ts` (de und en).
- Nur eigene oder freie Assets, Eintrag in `ASSETS.md`.

## Commits
[Conventional Commits](https://www.conventionalcommits.org/de/): `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`

## Release
`CHANGELOG.md` und `package.json` anpassen, Tag `vX.Y.Z` pushen – der Release-Workflow erstellt das GitHub-Release, der Docker-Workflow die Semver-Images.
