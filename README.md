# <img src=".github/project-icon.svg" alt="" width="32" height="32" /> Flit

Interactive courses and personal flashcards in one offline app. Explore an idea, try a problem, then check the reasoning. If you miss it, hide the answer and reconstruct it from memory. Flit schedules later reviews with the [Free Spaced Repetition Scheduler](https://github.com/open-spaced-repetition/ts-fsrs) (FSRS).

![Flit Home with the open book, three course worlds and a challenge](docs/home.png)

## Run it

Use Node.js 24 or newer and npm. From the project root, run

```sh
npm ci
npm start
```

Open [localhost:3000](http://localhost:3000). By default, the server only serves the bundled app. To use a local copy, run `npm run build` and open `dist/Flit.html` in a current browser that permits local files and site storage. All code, artwork, fonts and the package reader are bundled. No account, API key or external service is required.

Optional local server settings live in [`.env.example`](.env.example). Copy it to `.env` to override the host, port or Chromium executable. Personal settings and build output stay out of Git.

## Start on Home

Choose **Try a challenge** to compare rail passes, mix cherry drinks or predict a spinner. Make a prediction, then move the slider. Can you find the point where both choices are equal? These experiments leave your library, results and review dates untouched.

Select a course to see its outline. Start a lesson when you are ready to create its deck. You can also create or import your own cards without enrolling in a course.

On return, Home offers a saved quick session or your most recently active unfinished lesson, practice round or field trip. If you have no unfinished work, you may see a scheduled review, the next lesson, a step toward unlocking a level or a deck to study. You can always choose a different course. Bookmark [Courses](http://localhost:3000/#courses) to open the course view directly.

## Explore the tour

Run `npm run build:tour` and open `dist/Flit-Tour.html` in a browser. The file contains the app and 15 interactive examples. Jump to a stop using the menu. Try a challenge at stop 1, the growing map at stop 2, a level unlock at stop 3 or a guided problem at stop 13. Try the link between two subjects at stop 15. Choose **Text version** under a hidden label at stop 7 to work from the question alone.

If your browser restricts local files, run `npm run start:tour` after `npm ci`. The default addresses are [the app](http://localhost:3000/) and [the guided tour](http://localhost:3000/tour). Use the same address and port when returning to your own progress.

The tour uses fictional learners in memory. Changing stops, restarting or closing it discards changes. The download button gives you a separate copy of **Flit.html** without sample progress. To save your own work, use that app in a browser with storage and make regular backups.

## Connect two courses

Once you have tried both ideas in a pair, **Across courses** appears under the course list on Home. For example, try the first lesson in both Linear equations and Ratios & percentages. The picnic train problem uses the volume of a whole drink to work out a delivery charge.

![Two ideas from different courses linked on Home](docs/across.png)

- Use the arrows to switch between the available pairs, or select a bubble to go straight to its course map. The same problem appears under **Across courses** on either idea’s map.
- Choose **Try the problem**. Enter a number, fraction or calculation and check it, or reveal both steps. **New numbers** gives another version of the same problem.
- **Make a card** opens an editable draft. You can change the deck, question, answer or explanation. Only saving the draft creates a card. A matching question already in your library prevents a second suggestion.

Each pair of subjects has one problem at each of the three levels, with six versions per problem. This activity is for practice. It leaves course drafts, results, bubble colours and review dates unchanged.

## Take a course

In **Linear equations**, a friend argues that the rail pass with the lower fare must always save money. Move the ride counter, compare two receipts and track the lines as they cross. By the end of six lessons you’ll be reconstructing price lists and defending a recommendation in a new setting.

In **Ratios & percentages**, take over a cherry drink stand. Scale a recipe without changing its strength, compare suppliers, calculate juice percentages and test what happens when a price falls and then rises by the same percentage. Finish by planning stock and defending the number on your sign.

In **Probability**, design a prize booth at a lantern fair. Spin a wheel, count winning tickets and see how returning a token affects the next draw. In lesson 5, predict the gold count in the first ten draws or skip the prediction. Compare 10, 50, 200 and 1,000 draws from the same sequence. Open **Explore 100 sets of 10** to see how often your prediction occurred across the run. The bars use the very same draws as the line, grouped into sets of ten. **Start a new run** lets you change the prediction before drawing again. Finish by choosing between two booths and estimating how many prizes to stock.

- Try the model before each problem set. Open **What to notice** for the key idea. The scratchpad keeps your working until that round ends. Use **Save & exit** to leave a problem in progress.
- Type a number, fraction or expression. Flit accepts equivalent linear forms such as `3 + 4x` and `4(x + 3/4)`. For written reasoning, compare your own explanation to the key idea and decide whether it fits.
- An independent answer, a solution with help and a miss are recorded separately. A retry keeps the original result. **Review later** ends that problem as a miss. A completed course means you have worked through its lessons. It does not certify mastery.
- **Spaced review** revisits skills when due with changing examples. **Practice tricky skills** and **Mix learned skills** offer extra practice. These rounds update what you most recently solved independently and leave FSRS review dates alone.

## Advance through a course

Each course has **Beginner**, **Intermediate** and **Hard**. Select a locked level to preview its six lessons. Finish all six lessons at your current level and solve at least two thirds of its different skills independently to advance. Beginner needs 12 of 18, Intermediate needs 8 of 12. Each skill counts once. A fresh practice problem can earn a missing skill and later misses never close an earned level. Progress and review schedules are separate for each level.

| Course               | Intermediate                                          | Hard                                                                 |
| -------------------- | ----------------------------------------------------- | -------------------------------------------------------------------- |
| Linear equations     | Recover fares, chase times and whole-number limits    | Solve systems, tiered prices and capacity decisions                  |
| Ratios & percentages | Adjust for waste, reverse discounts and compare costs | Balance blends, pool rates and price a promotion                     |
| Probability          | Condition on a clue, combine paths and price a game   | Reverse a probability tree, count repeated events and audit jackpots |

Each new lesson includes a step-by-step worked example and two problems with changing numbers. Use **Predict**, **Set up**, **Solve** and **Check** to reveal the reasoning. The example uses separate values. Starting a lesson creates the matching deck. Browsing or unlocking a level leaves the library unchanged. Field trips link to Beginner lessons.

## Watch ideas connect

Open **Concept map** on a course or **View concept map** after a lesson. Each rated problem reveals a concept and connects it to related concepts you have already tried. Select a bubble to see its meaning, follow a link to find the reason for the connection or practice that idea directly.

Choose **All levels** to connect everything you have studied in a course. Dashed links run between levels. For example, the cost per additional ride in Beginner becomes slope in Intermediate. Follow a connection to revisit its explanation or practice a skill from an earlier level. The other level’s draft stays saved.

To build a connection yourself, choose a bubble and select **Connect ideas**. Pick a second bubble or choose another idea from the list. Describe the relationship in your own words. **Review both ideas** shows the two meanings. Purple lines and pencil icons mark your explanations. If Flit already connects the ideas, its explanation remains available for comparison.

**Save a separate recall card** is optional. The copy goes in the first idea’s course deck and uses your explanation as its answer. Check your reasoning before saving it. Editing or removing your explanation leaves the copy and its review history intact. You can edit the card separately in Library. The JSON backup includes personal connections.

Red means revisit, orange means solved with help and green means independent. Icons and labels repeat the colours. A border reflects the first attempt on your latest problem for that skill. A retry keeps that first result. A fresh problem can change the border. A green bubble on its own says nothing about long-term recall.

## When an idea is hard

Choose **Guided practice** on a bubble or beside a missed or assisted result. Study a correct solution, then fill in one step on a different example. Try again, reveal the answer or close the guide at any point. These examples are ungraded. **Try one on my own** starts a third problem. This fresh attempt can change your bubble and count toward a level. Its result says **After guided practice** and does not count as a successful delayed review. All three steps leave scheduled review dates alone.

You can also go straight to **Practice this idea**. Research supports [worked examples in mathematics](https://eric.ed.gov/?id=EJ1364058), while the evidence for [gradually removing steps](https://eric.ed.gov/?id=EJ1289301) varies. Flit keeps both paths available. A learner can also [build connections](https://eric.ed.gov/?id=EJ1475424) manually. These findings motivate the design. Learning outcomes in Flit still need testing.

## Field trips

Try a decision in a new setting at the bottom of a lesson report. Or open **Courses → Field trips** to visit the observatory, the lighthouse or an outdoor concert. Each lesson opens one related decision. To start from a destination, expand **Choose a lesson** and select the lesson you want.

A round gives you up to three decisions that mix methods as more lessons become available. The source lesson appears after you answer. Each trip keeps its own scratchpad and place, so you can leave an unfinished course intact. A retry changes the numbers and preserves the original result. The first encounter and the latest attempt appear separately in **Progress**. Field trips count as extra practice. They leave card and skill schedules and daily goals unchanged.

![Three illustrated field trips with all lessons available](docs/field-trips.png)

## A quick return visit

On **Courses**, look for **Quick session** once there is something to revisit. **View plan** lets you choose activities. Start with a field decision, then solve one due course problem and rate up to three cards. The selection shrinks when there is less to do.

- An unfamiliar decision comes first so later prompts cannot give it away. Once tried, a decision waits at least 24 hours before it can appear in a new plan.
- Due reviews come before new cards you explicitly saved from a lesson. A plan includes at most one prompt from each linked note. Your other new cards stay in their decks.
- You can leave and return from **Courses**. A rating changes your review schedule once, even if you retry. If you finish an item elsewhere, it counts here too. Ending a session removes the plan and keeps your saved work.

Completed plans stay visible for the rest of the local day. Regular lessons and decks remain available throughout.

## Read your progress

Open **Skill breakdown** under a course path to revisit one skill. The play button gives you a fresh problem and keeps your scheduled review date. The final lesson report summarizes the whole course above the results for that lesson.

- **Independent** counts skills you last solved on the first try, without opening a hint or revisiting the lesson. You check written explanations yourself.
- **After a day** is the subset you solved independently again in a round that started at least 24 hours after your previous attempt at that skill. Another quick success keeps the result. A miss or help clears it until you demonstrate it again. This observation does not establish mastery.
- **To revisit** includes problems you missed, deferred or solved with help. All lessons remain accessible.
- **Progress** separates scheduled course results and self-rated card recall over the last seven days. Extra practice updates individual skill status without adding scheduled reviews.

## Keep the ideas from a lesson

At the end of a lesson, select **Choose cards**. You can also return to **Lesson cards** on the course path. Preview the prompts, choose the ideas to keep and add them to a new or existing deck. Together the nine course levels offer 153 optional prompts. Beginner has 72. The other six levels add 66 cloze prompts and 15 image prompts. There are 11 editable diagrams in total.

**Suggested cards** appears after a lesson or practice round when a missed or assisted skill has an unsaved prompt from a finished lesson. Flit recommends up to three linked groups, prioritising misses. The label above each group explains what led to it. Uncheck any group, choose a deck or skip the whole suggestion. Each retained card has its own review date. The selection leaves your course results unchanged.

A linked group stays together when saved. Revisiting the lesson preserves your edits, bookmarks and review history. Delete a whole note in Library if you want to add its original version again. Card reviews and fresh course problems keep separate schedules.

## Study

A fresh profile has no decks or cards. Browse courses freely. Starting the first lesson you choose in a level adds a deck named for the course and level with six core cards. The illustrated tiles in Library filter the cards by deck. Renaming a deck preserves its course link. If you delete one, select **Add course deck** from its course to create a fresh copy. Older libraries stay intact.

- **Study** a course deck or create your own. Flip a card or type an answer from memory. The text comparison helps spot differences. Rate your own recall from Again to Easy.
- **Library** lets you filter cards by deck, due date, review status and bookmarks. Practice a selection without changing your spaced reviews.
- **Progress** summarizes the last seven days and lets you retry difficult or bookmarked cards. Each card or course skill counts once toward your daily goal even if you need several attempts.
- **Settings** includes keyboard shortcuts, backup, restore and import.

## Build a linked note

Choose **Add cards** and select a type. The editor previews what each prompt will hide.

- **Cloze** turns one sentence into several retrieval prompts. Highlight a phrase and select **Hide selection**. Use **Same group** to recall another phrase with it. For example, `{{c1::Paris::city}} is in {{c2::France::country}}` generates two prompts, or three with the combined test enabled.
- **Image occlusion** lets you paste, drop or choose a PNG, JPEG or WebP. Draw a rectangle for each hidden answer. Drag boxes to move them or use the corner handle to resize. The arrow keys move a focused box and Shift with an arrow resizes it. Set an optional hint, explanation and **Text version** for each box. The text question should identify what the diagram shows and ask for the missing value. Leave the solution on the answer side. The built-in diagrams provide a question for every box, including on earlier backups. Open **Text version** when studying, zooming or previewing a lesson diagram. Try the built-in plant cell diagram for an example.

Each prompt has an independent schedule. Editing the source updates the whole group, and removing a blank or box removes its corresponding card. **Delete note** removes the entire group. Flit resizes uploaded images for study. Keep your originals, and use JSON backups to transfer them with your notes.

## Bring your own cards

Paste tab-separated rows or import CSV with columns `Front,Back,Hint,Notes`. Only the first two are required. Quote fields that include commas or line breaks. Flit also reads basic and standard cloze notes from Anki text exports and common `.apkg` files. Preview the extracted fields before saving. Keep the original collection. Media, custom templates, formatting and review histories from Anki are outside this importer.

Flit saves to IndexedDB in the current browser profile. Local file storage behavior varies across browsers. Opening another copy, port or browser can show a different collection. **Export a JSON backup before switching devices, moving the file, clearing site data or updating the app.** Private browsing can discard progress on exit. A CSV export carries card text only.

## Move or update your copy

1. Open **Settings** in the old copy and export a full JSON backup. Save it somewhere private.
2. Open the new file or server address. If the browser still shows the correct collection, keep the backup and continue.
3. If the new copy has no previous progress, open **Settings** and choose the restore option. Check the preview before replacing the collection. A restore replaces all cards and course history at that address.
4. Verify one of your own cards and one completed lesson before removing the old file.

### Check a backup and undo a restore

Choose **Settings → Restore a Flit backup → Check backup**. Compare the active and incoming collections. You can cancel after checking. Equal counts do not guarantee equal histories. Flit matches records by ID, so two copies can contain the same question with different histories.

**Replace collection** swaps the entire collection after validation. The default **Keep a local restore point** retains one previous copy, including images. A successful replacement overwrites the earlier point. Unchecking the option removes any earlier point on success. If the write fails, both the collection and previous point stay intact.

- Open **Settings → Review restore point** to compare and switch back. To keep the current copy as the next point, leave the box checked.
- **Remove restore point** erases the local recovery copy after confirmation. This leaves the active collection in place.
- JSON downloads contain the active collection only. Save them privately. The restore point shares the same browser storage as your study data and can disappear with it. It cannot recover lost browser data.
- The file picker accepts JSON backups up to 64 MiB. Incoming data and an optional restore point need space in the browser. Close other tabs and export any unsaved changes before reloading.

## Project guide

- [Roadmap](ROADMAP.md) and [first course design](COURSE-PLAN.md)
- [Development and checks](CONTRIBUTING.md)
- [Privacy and security](SECURITY.md)
- [Third-party notices](THIRD-PARTY.txt)
