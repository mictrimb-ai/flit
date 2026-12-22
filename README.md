# Flit

A local study app for practicing what you can recall. Try a question, check the explanation and, if you missed it, hide the answer and reconstruct it. Flit schedules later reviews with the [Free Spaced Repetition Scheduler](https://github.com/open-spaced-repetition/ts-fsrs) (FSRS).

## Run it

Use Node.js 24 or newer and npm. From the project root, run

```sh
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). The server only serves the bundled app. To use a local copy, run `npm run build` and open `dist/Flit.html` in a current browser that permits local files and site storage. All code, artwork, fonts and the package reader are bundled. No account, API key or external service is required.

Optional local server settings live in [`.env.example`](.env.example). Copy it to `.env` to override the host, port or Chromium executable. Personal settings and build output stay out of Git.

## Study

- **Study** a sample deck or create your own. Flip a card or type an answer from memory. The text comparison helps spot differences. Rate your own recall from Again to Easy.
- **Library** lets you filter cards by deck, due date, review status and bookmarks. Practice a selection without changing your spaced reviews.
- **Progress** summarizes the last seven days and lets you retry difficult or bookmarked cards. A card counts once toward your daily goal even if you need several attempts.
- **Settings** includes keyboard shortcuts, backup, restore and import.

## Bring your own cards

Paste tab-separated rows or import CSV with columns `Front,Back,Hint,Notes`. Only the first two are required. Quote fields that include commas or line breaks. Flit also reads basic and standard cloze notes from Anki text exports and common `.apkg` files. Preview the extracted fields before saving. Keep the original collection. Media, custom templates, formatting and review histories from Anki are outside this importer.

Flit saves to IndexedDB in the current browser profile. Local file storage behavior varies across browsers. Opening another copy, port or browser can show a different collection. **Export a JSON backup before switching devices, moving the file, clearing site data or updating the app.** Private browsing can discard progress on exit. A CSV export carries card text only.

## Project guide

- [Roadmap](ROADMAP.md) and [first course proposal](COURSE-PLAN.md)
- [Development and checks](CONTRIBUTING.md)
- [Privacy and security](SECURITY.md)
- [Third-party notices](THIRD-PARTY.txt)
