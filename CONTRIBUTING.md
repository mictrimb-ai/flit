# Developing Flit

Use Node.js 24 or later. Run `npm ci`, then `npx playwright install chromium` if there is no local Chromium installation. A system Chromium at `/usr/bin/chromium` is detected automatically. Run `npm start` for a local build. Restart after changing source files.

| Command            | Purpose                                                     |
| ------------------ | ----------------------------------------------------------- |
| `npm run format`   | Apply the repository formatting rules                       |
| `npm test`         | Run fast tests with Node's test runner                      |
| `npm run test:e2e` | Build the single-file app and exercise it in Chromium       |
| `npm run check`    | Check formatting, run unit tests and test the browser build |

## Code map

- `src/main.js` coordinates navigation, review sessions, the library and forms.
- `src/engine.js` contains the scheduler adapter, answer comparison and validation.
- `src/store.js` handles storage and protects newer data from stale tabs.
- `src/composer.js`, `src/diagrams.js` and `src/notes.js` handle linked prompts and visual editing.
- `src/files.js` and `src/import-worker.js` read user imports. Keep note HTML inert.
- `src/starter.js` and `src/art.js` hold the built-in material and original SVG artwork.
- `build.cjs` bundles local assets and collects third-party notices.
- `tests/browser` runs the shipped HTML at a controlled test origin and rejects unexpected requests.

## Pull requests

Keep changes focused. Include a user-visible example, test results and any data migration risks. Test keyboard use and a narrow viewport for interface changes. Use synthetic fixtures instead of real study data. Never commit local settings, credentials, personal backups or third-party study files.

For learning content, identify the target skill, state any prerequisites and check every result. Provide a precise prompt, an optional hint that preserves the challenge and enough reasoning to reconstruct the answer. Include unfamiliar examples so learners can demonstrate transfer.
