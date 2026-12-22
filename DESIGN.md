# ClinCog Studio

> One job per screen. Big shapes, one yellow, people before categories.

This is the design guide for the **Studio** build. The earlier "Paper & Ink" guide is in the git history of this file.

All values live in `public/tokens.css`. Nothing outside the stylesheets should hardcode a colour or a font.

## 1. Principles

1. **One job per screen.** A question, a patient, a choice. Everything else is one press away.
2. **The menu is always yellow.** Inside a case, `--sun` ("where you are now": the current step, a chosen answer) is the patient's colour.
3. **One patient, one colour.** Dennis blue, Darren yellow, Alex orange, Jordan mint. A case page shows only its patient's colour, next to black, white and grey. All four appear together only on shared pages: start page, dashboard, library.
4. **The stage never scores.** It is a second view of the page's own questions and answers by clicking the real control.
5. **WHO text is shown complete.** The CDDR licence is NoDerivatives. Cards may cut long text off visually, never in the content.

## 2. Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--sun` | `#ffc933` | same | You are here, with `--sun-ink`. On a case page: the patient's colour |
| `--domain-psychosis` | `#2b68e0` | same | Dennis, white text |
| `--domain-mood` | `#ffc933` | same | Darren, dark text |
| `--domain-anxiety` | `#f58a3c` | same | Alex, dark text |
| `--domain-substance` | `#8fd0c0` | same | Jordan, dark text |
| `--ink` | `#1d1d1f` | `#f7f7f8` | Text, primary buttons, outlines |
| `--paper` | `#ffffff` | `#18181b` | Page |
| `--mist` | `#f1f1f3` | `#27272b` | Cards, other patients |
| `--mist-strong` | `#e0e0e4` | `#37373d` | Hover, empty progress |
| `--domain-*-tint` | pale | deep | Under figures in reports |
| `--domain-*-line` | dark | pale | Chart lines and coloured text, 4.5:1 on the page |
| `--danger` | `#a8231b` | `#ffaea6` | Real errors only |

A page or card says whose it is with `data-case="depression"`; `studio.css` turns that into `--c`, `--c-ink`, `--c-line` and `--c-tint`.

Text is at least 4.5:1 on its background, in both themes.

## 3. Type and shape

- **Outfit** for everything, self-hosted, latin and latin-ext (Romanian). `--font-serif` and `--font-mono` point at it too.
- Headlines 600, tight tracking. No italics, no capitals for labels.
- Radii: 32 to 36px for blocks, 18px for controls, full circles for scale answers.
- Controls have 3px ink outlines and are at least 44px tall. No shadows on cards.

## 4. Parts

| Part | Files | Notes |
|---|---|---|
| Menu strip | `shell.js`, `shell.css` | Patients, Talk, Assess, Report, Library, Help. Talk, Assess and Report follow the patient on the page, else the next open case. Under 1024px it is a bar along the bottom. On the admin address a Console button comes first. |
| Portraits | `portraits.js` | Drawn, without expressions: a face must not tell the student something the case does not say. Each wears a colour from another patient, so the four belong together. |
| Interview | `*-chat.html`, `studio-talk.js` | Patient on the left, talk on the right. The diagnosis step takes the talk's place (`#diagnosis`). WHO's search tool is restyled at the end of `studio.css`; its content is WHO's. |
| Stage | `studio-eval.js`, `studio-eval.css` | One question at a time on the evaluation pages. Reads the page through `ClinCogEvalFocus.describe()`. Criteria are sorted into piles; scales use growing circles and number keys. "Show as a list" brings the original list back, and the choice is remembered. |
| Quiet questions | `SENSITIVE` in `studio-eval.js` | Items about suicide, self-harm or dying get a plain grey stage with equal circles. Extend the pattern when adding items. |
| Report | `studio-eval.css` | Cover, charts and the student's own section in the patient's colour, black headings for results. Print styles stay in `report.css`. |
| Reading pages | `studio-pages.css`, `studio-pages.js` | Library pages, help, progress, benchmarks, about, adopt, contact. A coloured cover, then sections beside a list of them that stays in view. `data-studio-page="read"` on `<html>`, plus `data-case` (a patient's task) or `data-tone` (the colour of its library tile). |
| Library | `library.html` | Searches the reference pages and the glossary. Terms are read from `icd-glossary.html`, so the WHO wording lives in one place. |

`studio.css` is the last shared stylesheet on every page.

## 5. Links into an evaluation

- `?step=continue` opens the step the student had reached.
- `?step=report` opens the report once it has been reached; before that it goes to the open step and says so.

## 6. Do / don't

- Don't use another patient's colour on a case page.
- Don't use colour to say good or bad; findings are bold, not red.
- Don't add an expression to a portrait.
- Don't shorten ICD-11, PHQ-9, GAD-7, AUDIT or HiTOP wording.
- Don't answer for the student from the stage: always press the page's own control.
