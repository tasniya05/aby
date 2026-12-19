# العربية بين يديك — Exam app

An exam and practice app for **Al-Arabiyyah Bayna Yadayk** Books 1 and 2, plus your own class notes.
It runs in your browser with no install, no internet account and no build step.

## Open it

**In VS Code**

1. File → Open Folder… → choose `Documents/tas/Arabic/bayna-yadayk-exam`.
2. Install the recommended extension **Live Server** (VS Code will offer it; it's in `.vscode/extensions.json`).
3. Right-click `index.html` → **Open with Live Server**. The page reloads every time you save a file.

**Without VS Code**: double-click `index.html` and it opens in your browser. Everything still works.

Use Chrome, Safari or Edge. Your scores and mistakes are saved in that browser (localStorage), so stick to one browser.

## What's in the exam

| Section | What it tests |
|---|---|
| Vocabulary | meanings (both directions), plurals ↔ singulars, matching sets, synonyms & opposites from your notes |
| Verbs & roots | roots, verb forms I–X, past / present / command / maṣdar tables (choose and write), active & passive participles |
| Grammar | 216 questions: Book 1 grammar, Book 2 grammar (إنّ وأخواتها، كان وأخواتها، relative pronouns, passive, dual, numbers…) and your teacher's points (لم / لن / لا الناهية، the five verbs, case signs, يا + منادى…) |
| Translation | choose the correct Arabic sentence among near-misses |
| Reading | 14 passages with comprehension questions (Book 1 units and Book 2 units 1–4) |
| Sentence building | put the words in the right order |
| Writing | type the Arabic word (harakat optional; on-screen Arabic keyboard included) |
| Listening | hear a word and choose its meaning; hear similar-sounding words and pick the right one |
| Sounds & spelling | ق/ك, ص/س, ح/ه, ظَهْر/ظُهْر, hamza seats, ة, ى… |

**Exams on the home page**: Full exam (everything up to where you are), Book 2 so far, Book 1 review,
Class notes test, Unit test, Skill drill, Review mistakes, Custom exam.
**Exam mode** gives marks at the end with a breakdown by skill, unit and weak topics.
**Practice mode** gives feedback after each question, with the word's plural, root and full verb table.

Keyboard shortcuts during an exam: `1`–`4` choose, `Enter` check/next, `←` `→` move, `F` flag, `Space` replay audio.

### Settings

- **Where you are**: set your book and unit. The full exam covers everything up to that point. It starts at Book 2, Unit 3 (Married life) because that's where your class notes reach.
- **Harakat**: hide the vowel marks for a harder test.
- **Extra words**: Book 1 also includes extra theme words (days, colours, numbers, Hajj places…) that aren't in your Anki deck. You can switch them off here.
- **Arabic voice**: listening questions need an Arabic voice. On a Mac: System Settings → Accessibility → Spoken Content → System voice → Manage Voices → add **Arabic (Majed)**, then reload the page.

## Where the questions come from

- `data/units.js` contains Book 1, generated from your Anki deck *Arabiyyah_Bayna_Yadayk_Vocabulary_Book_1.apkg* (286 words), with typos fixed by checking against *B1.pdf* (for example وَحْدَة was listed as "Nationality", and شَاهَدَ was marked Form I instead of III).
- `data/book2.js` contains Book 2, from *Arabiyyah_Bayna_Yadayk_Vocabulary_Book_2.apkg* (597 words), with about 40 typos fixed (أَخَدَ → أَخَذَ, يَرْفَضُ → يَرْفُضُ, شَاهَدَة → شَهَادَة, عَزَا → غَزَا "to raid", …).
- `data/notes.js` contains your class notes: about 65 verbs with tables and participles, about 80 nouns and phrases, synonyms, opposites, and 55 fill-the-gap questions built on your teacher's sentences.
- `data/grammar.js`, `data/grammar2.js`, `data/reading.js`, `data/sentences.js` and `data/sounds.js` hold original questions written around the books' unit themes.

Every multiple-choice item in these files puts the **correct answer first**. The app shuffles the options when it shows them.

## Add your own questions

- **New word**: add a line to a unit's `vocab` array in `data/units.js`, `data/book2.js` or `data/notes.js`:
  ```js
  { ar: "مِظَلَّةٌ", en: "umbrella", pl: "مِظَلَّاتٌ", root: "ظ ل ل" }
  ```
  For a verb, add `verb: { past, pres, imp, masdar, form: "II" }`. The app automatically builds meaning, plural, root, writing, listening and verb-table questions from it.
- **New grammar question**: copy an entry in `data/grammar2.js`. Put the right answer first and add an `explain`.
- **After editing**, run `node tests/validate.js` (VS Code: Terminal → New Terminal). It checks every question and reports duplicates, missing answers and unbalanced exams.

## Files

```
index.html          the page
css/styles.css      look and feel (light and dark mode)
js/arabic.js        harakat stripping and lenient marking of typed Arabic
js/bank.js          turns the data into ~10,000 questions and picks balanced exams
js/app.js           screens, timer, marking, results, saved progress
js/speech.js        Arabic text-to-speech (browser voices)
js/keyboard.js      on-screen Arabic keyboard
data/*.js           all the vocabulary and questions — edit these
tests/validate.js   checks the question bank
```
