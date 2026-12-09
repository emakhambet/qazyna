# Qazyna (Қазына)

> Knowledge is the greatest treasure.

Qazyna is a multilingual (Kazakh · Russian · English) learning platform: courses, a library, practice (quizzes and flashcards), XP / levels / achievements, daily challenges and progress tracking.
It is a **static website**: plain HTML, CSS and JavaScript (ES modules) plus JSON files. No frameworks, no build step, no paid services.

**Status: version 1.0 (MVP).** All course texts are short *sample content* for demonstrating the system. Check them for accuracy and replace them with your own.

## What works

| Feature | Details |
|---|---|
| 3 interface languages | Kazakh (default), Russian, English. Choice is remembered. Missing content falls back to another language with a visible notice. |
| Courses & lessons | 3 sample courses (Mathematics, Computer Science, Personal Development) |
| Library | 2 sample articles |
| Practice | Course quizzes (multiple choice and true/false) and a flashcard deck |
| Gamification | XP, levels, streak, 6 achievements, 4 daily challenges |
| Explore | All 6 categories (3 have sample courses, 3 show "Coming soon") |
| Search & filters | Site-wide search; course filter by category and text |
| Light / dark theme | Switch in the header |
| Progress | Saved in the browser (`localStorage`); download / restore as a JSON file |
| Accessibility | Keyboard navigation, focus rings, skip link, `lang` attribute, screen-reader labels, reduced-motion support |

**Not included (on purpose):** user accounts, a server, payments. Progress exists only in one browser unless the learner uses Download / Restore. "Members" or "results" shown on the site always belong to the current browser only; nothing is fake.

## Run locally

Browsers block JavaScript modules and JSON loading when you double-click `index.html`. Use a tiny local server:

**Option A — VS Code:** install the free *Live Server* extension, open the folder, click **Go Live**.
**Option B — Python** (if installed): open a terminal in the project folder and run `python3 -m http.server 8000`, then open http://localhost:8000.

## Project structure

```
index.html            The only page. JavaScript draws everything inside it.
config/site.json      Default language, XP rules, XP per level
content/              ALL educational content (JSON)
  categories.json       The 6 categories
  courses.json          List of course ids (which course files to load)
  courses/<id>.json     One file per course: lessons + quiz
  library.json          Articles
  flashcards.json       Flashcard decks
  achievements.json     Achievements and unlock rules
  challenges.json       Daily challenges
i18n/kk|ru|en.json    Every interface text, by key
css/tokens.css        Colours, fonts, spacing, radius, speed — edit here to rebrand
css/style.css         Layout and components
css/fonts.css         Font loading
js/app.js             Start-up, header, footer, language & theme switching
js/router.js          Page addresses (#/courses, #/lesson/...)
js/views.js           One function per page
js/practice.js        Quiz and flashcard logic
js/game.js            XP, levels, achievements, challenges
js/store.js           Saving progress (the ONLY file that uses localStorage)
js/content.js         Loads the JSON content
js/i18n.js            Translation and language fallback
js/ui.js              Small shared helpers
assets/               Logo and fonts
docs/                 Guides
```

## Editing guide

See `docs/EDITING-GUIDE.md` (change colours, text, add courses, quizzes, languages, achievements) and `docs/DEPLOYMENT.md` (GitHub Pages).

## Future backend

All saving goes through `js/store.js`, and the game rules are in `js/game.js`. To add accounts later, replace the `adapter` in `store.js` with one that talks to an API; pages do not need to change. Saved data has a `version` field for future migrations.

## License

All rights reserved — see `LICENSE`. Fonts keep their own licenses — see `THIRD-PARTY.md`.
