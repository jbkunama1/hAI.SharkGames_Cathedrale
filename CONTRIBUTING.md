# Contributing to Cathedral

Thank you for contributing! Please follow these steps:

## Development Setup

1. Clone the repo:
   ```bash
   git clone https://github.com/your-org/hai-sharkgames-cathedrale.git
   cd hai-sharkgames-cathedrale
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run the dev server:
   ```bash
   npm run dev
   ```
   The app will start at `http://localhost:8080`.

## Running Tests

```bash
npm test
```

All tests should pass.

## Building

```bash
npm run build
```

This creates the production build in `dist/`.

## Committing

Use conventional commit messages:

```
feat: add core game engine with state machine
fix: correct enclosure detection logic
bot: implement medium-level heuristic bot
docs: update RULES.md with edge cases
```

Commit frequently with small changes.

## Pull Requests

- Keep PRs focused and under 500 lines.
- Include a summary of what changed and how it relates to the rules.
- Test against all scenarios before merging.

## Reporting Issues

Use the issue template [Templates](https://github.com/your-org/hai-sharkgames-cathedrale/blob/main/.github/ISSUE_TEMPLATE.md).

---

**Fan-Projekt, nicht affiliiert mit einem Original-Verlag.**