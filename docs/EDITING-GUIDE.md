# Editing guide

After every change: save the file and refresh the page (hard refresh: Ctrl+Shift+R). If the site shows an error, open the browser console (F12) — it names the file with the mistake. A very common mistake is a missing comma or quote in a JSON file; a free tool like jsonlint.com can check it.

## Change colours, fonts, spacing
Open `css/tokens.css`. Dark theme colours are under `[data-theme="dark"]`, light under `[data-theme="light"]`. Keep text/background contrast high (check at webaim.org/resources/contrastchecker).

## Change interface text
Open `i18n/kk.json`, `ru.json`, `en.json`. Each line is `"key": "text"`. A key must exist in **all three** files. `{n}`, `{score}` are placeholders — keep them. Russian/English counts use plural forms (`one`, `few`, `many`, `other`).

## Change the site name or logo
Replace `assets/logo.svg` (keep the file name). The text "Qazyna" is in `js/app.js` (`renderHeader`) and `index.html`.

## Change XP rules
`config/site.json`: XP per lesson, per correct answer, bonus for a perfect score, flashcards, XP per level.

## Add a new course
1. Copy `content/courses/math-percent.json` to `content/courses/my-course.json`.
2. Change `id` (same as the file name, lowercase, no spaces), `category` (an id from `categories.json`), titles, lessons and quiz.
3. Add `"my-course"` to the list in `content/courses.json`.
A course shows a language badge as bright only if **every** lesson has text in that language.

## Lesson text format
Each lesson has `content` with `kk`, `ru`, `en` lists of blocks:
`{"t":"p","x":"paragraph"}`, `{"t":"h","x":"heading"}`, `{"t":"ul","x":["item","item"]}`, `{"t":"tip","x":"highlighted note"}`.
To add English, add an `"en": [ ... ]` list next to `kk` and `ru`. Until then visitors see a notice and the Russian/Kazakh text.

## Quiz questions
Inside a course file, `quiz.questions`:
- Multiple choice: `{"type":"choice","q":{...},"options":["A","B","C"],"answer":1,"explain":{...}}` — `answer` counts from 0. Options can be plain strings or `{kk,ru,en}` objects.
- True/false: `{"type":"tf","q":{...},"answer":true,"explain":{...}}`

## Add a category
Add an object to `content/categories.json` (id, icon, title, description). Use that id in a course's `category`.

## Add a library article / flashcard deck / achievement / challenge
Copy an existing entry in `library.json`, `flashcards.json`, `achievements.json` or `challenges.json` and edit it.
Achievement `type`: `lessons`, `quizzes`, `perfect`, `streak`, `xp`, `correct`. Challenge `kind`: `lessons`, `questions`, `quizzes`, `cards`.

## Add a page
Add a function in `js/views.js` returning `{title, html}`, register it with `router.route(...)` in `js/app.js`, and add a link in the `NAV` list in `app.js` plus a `nav.<name>` key in all three i18n files.

## Add a language
Add `xx.json` to `i18n/`, add the code to `LANGS`, `NAMES` and `FALLBACK` in `js/i18n.js`, and add `xx` texts in content. Check that your font contains the language's letters.

## Known limits
- Search engines see little of the content (it is loaded by JavaScript).
- Progress is per browser. Clearing browser data removes it unless a backup was downloaded.
- The logo is a placeholder sketch, and category icons are emoji (they look different on each device).
