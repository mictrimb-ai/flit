# Developing Flit

Use Node.js 24 or later. Run `npm ci`, then `npx playwright install chromium` if there is no local Chromium installation. A system Chromium at `/usr/bin/chromium` is detected automatically. Run `npm start` for a local build. Restart after changing source files.

| Command              | Purpose                                                                  |
| -------------------- | ------------------------------------------------------------------------ |
| `npm run format`     | Apply the repository formatting rules                                    |
| `npm run start:tour` | Serve only the app and the sandboxed tour on the local server            |
| `npm run build:tour` | Build the standalone app and a sandboxed interactive tour                |
| `npm run test:tour`  | Check all tour stops, phone layouts, isolation and the full app download |
| `npm test`           | Run fast tests with Node's test runner                                   |
| `npm run test:e2e`   | Build the single-file app and exercise it in Chromium                    |
| `npm run check`      | Check formatting, run unit tests and test the browser build              |

## Code map

- `src/home` renders Home, recommends the next activity from existing records and runs unscored prediction experiments. `src/across` links tried concepts by course ID and skill key. Cross-course problems leave grading to the original courses. Test each variant from the quantities in its question.
- `src/starter.js` creates an empty profile. The original populated collection is a migration fixture in `tests/legacy.js`. `src/learn/decks.js` links a level to a deck by ID, independent of its name.
- `src/main.js` coordinates navigation, review sessions, the library and forms.
- `src/engine.js` contains the scheduler adapter, answer comparison and validation.
- `src/store.js` handles storage and protects newer data from stale tabs. Keep restores and optional recovery copies in one IndexedDB transaction. Wait for its completion before changing the active view. `src/backup.js` handles read-only validation and comparison.
- `src/composer.js`, `src/diagrams.js` and `src/notes.js` handle linked prompts and visual editing.
- `src/files.js` and `src/import-worker.js` read user imports. Keep note HTML inert.
- `src/art.js` contains original SVG artwork.
- `src/learn/catalog.js` exports the original subjects as `catalog` and the nine playable levels as `allCourses`. Resolve saved IDs and schedules against `allCourses`. `src/learn/advancement.js` evaluates historical independent solves separately from current map colours. Each `*-levels.js` defines worked examples, prompts, connections, cards and cloze rules through `workshop.js`. `src/learn/state.js` stores per-skill review history and validates saved progress. `src/learn/answers.js` checks numbers and algebra without running learner code.
- `src/learn/trip-problems.js` maps a decision to each lesson. Keep decision keys and course links stable. `src/learn/trips.js` shows the destination and connects a problem to its original lesson after the attempt. The three trip tracks use the ordinary question engine but keep their own results outside the scheduler.
- `src/learn/concepts.js` gives each skill a short label, meaning and cross-lesson connections. `src/learn/course-network.js` builds the map from graded attempts. `src/learn/bridges.js` connects consecutive levels and `src/learn/mind.js` renders both scopes. A link needs a mathematical reason. Keep the map usable by keyboard and with colour disabled.
- `src/learn/connections.js` validates personal connections and keeps their text separate from authored explanations. Each pair has one explanation in either direction. Optional copies keep independent card history.
- `src/learn/evidence.js` separates card and skill logs and displays first-attempt evidence. Optional evidence fields keep old backups readable.
- `src/learn/quick.js` plans short return sessions. Store references and starting counters. Derive status from actual review and decision records so an undo, deletion or review in a different view stays consistent.
- `src/learn/recall.js` pairs completed lessons with optional review notes. Keep the course, lesson and note keys stable because these keys prevent duplicate saves. Diagram labels and masks share coordinates in `src/learn/recall-art.js`.
- `tests/learning.test.js` exercises every course. Test each new generator with separate calculations based on the visible problem statement. Keep stable IDs for lessons and skills so existing backups remain readable.
- `build.cjs` bundles local assets and collects third-party notices.
- `scripts/tour/stops.mjs` builds sample collections using the same generators and checks as the app. `scripts/build-tour.mjs` swaps the collection module for a memory-only version in the demo. Keep the sandbox isolated. Run `npm run test:tour` after changing any controls a tour step uses.
- `tests/browser` runs the shipped HTML at a controlled test origin and rejects unexpected requests.

## Pull requests

Keep changes focused. Include a user-visible example, test results and any data migration risks. Test keyboard use and a narrow viewport for interface changes. Use synthetic fixtures instead of real study data. Never commit local settings, credentials, personal backups or third-party study files.

For learning content, identify the target skill, state any prerequisites and check every result. Provide a precise prompt, an optional hint that preserves the challenge and enough reasoning to reconstruct the answer. Include unfamiliar examples so learners can demonstrate transfer.
