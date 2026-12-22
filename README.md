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

## Build a linked note

Choose **Add cards** and select a type. The editor previews what each prompt will hide.

- **Cloze** turns one sentence into several retrieval prompts. Highlight a phrase and select **Hide selection**. Use **Same group** to recall another phrase with it. For example, `{{c1::Paris::city}} is in {{c2::France::country}}` generates two prompts, or three with the combined test enabled.
- **Image occlusion** lets you paste, drop or choose a PNG, JPEG or WebP. Draw a rectangle for each hidden answer. Drag boxes to move them or use the corner handle to resize. The arrow keys move a focused box and Shift with an arrow resizes it. Set a hint or explanation for individual boxes. Try the built-in plant cell diagram for an example.

Each prompt has an independent schedule. Editing the source updates the whole group, and removing a blank or box removes its corresponding card. **Delete note** removes the entire group. Flit resizes uploaded images for study. Keep your originals, and use JSON backups to transfer them with your notes.

## Bring your own cards

Paste tab-separated rows or import CSV with columns `Front,Back,Hint,Notes`. Only the first two are required. Quote fields that include commas or line breaks. Flit also reads basic and standard cloze notes from Anki text exports and common `.apkg` files. Preview the extracted fields before saving. Keep the original collection. Media, custom templates, formatting and review histories from Anki are outside this importer.

Flit saves to IndexedDB in the current browser profile. Local file storage behavior varies across browsers. Opening another copy, port or browser can show a different collection. **Export a JSON backup before switching devices, moving the file, clearing site data or updating the app.** Private browsing can discard progress on exit. A CSV export carries card text only.

## Project guide

- [Roadmap](ROADMAP.md) and [first course proposal](COURSE-PLAN.md)
- [Development and checks](CONTRIBUTING.md)
- [Privacy and security](SECURITY.md)
- [Third-party notices](THIRD-PARTY.txt)
