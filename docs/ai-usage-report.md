# AI Usage Report – Assignment 4

**Student:** Abdulaziz Alkhatib (202372090)
**Course:** SWE 363 – Assignment 4: Personal Web Application

## 1. Tools used and use cases

| Tool | Model | How I used it |
|---|---|---|
| Claude Code (VS Code extension) | Claude Fable 5.2 (`claude-fable-5-2`) | See the list below |

Claude Code was the only AI tool I used. I used it to:

- read the assignment brief and my Assignment 3 code, and copy that code into this repository as the first commit
- look at my public GitHub repositories, so the project cards describe real work, and set the description of each repository with the text I gave it
- generate the Assignment 4 features, one commit per feature
- write and run browser tests for the features, and fix the problems the tests found
- merge the work into `main`, turn on GitHub Pages and check the live site
- explain every part of the code to me
- draft the README, the technical documentation and the structure of this report

The starting code from Assignment 3 was also AI-assisted. That use is declared in the Assignment 3 report.

## 2. Usage log

| ID | Tool (model) | Date | Purpose | Files affected | What you changed and how you verified it |
|----|--------------|------|---------|----------------|------------------------------------------|
| C01 | Claude Code (Claude Fable 5.2) | 2026-11-28 to 2026-12-01 | Copy Assignment 3, implement all Assignment 4 features, test them, explain them, draft the documentation, set my GitHub repository descriptions, deploy to GitHub Pages | `index.html`, `css/styles.css`, `js/script.js`, `assets/images/*.svg`, `README.md`, `docs/*` | I looked over the code and it looks good, so nothing needs changing. I tested it by hand and it looks good. |
| A01 | Claude Code (Claude Fable 5.2) | 2026-11-28 | The AI-generated code and docs before my edits (`artifacts/A01-ai-generated.patch`): every commit on branch `feature/final-portfolio` after `100909f` (the copy of Assignment 3) | Same as C01 | I looked over the code and it looks good, so nothing needs changing. I tested it by hand and it looks good. |
| A02 | Claude Code (Claude Fable 5.2) | 2026-11-28 | Browser test scripts (Puppeteer), a measuring script and screenshots (`artifacts/A02-tests/`) | None (kept outside the repository) | The AI ran them: 102 of 102 checks passed. I tested the site by hand and it looks good. |

Each commit with AI-assisted code ends with `Assisted-by: Claude Code (Claude Fable 5.2)`.

AI use for the presentation (slides, script, video) is declared in section 8.

## 3. How the AI output was verified

**By the AI, in headless Chrome (Puppeteer), 102 checks, all passing:**

- everything from Assignment 3: visitor name, theme, project filters and sort, every API result, every contact form rule, the timer, blocked storage
- real project cards and their links, and the search ignoring link text
- phone menu, current-section highlight, skip link, header on one row from 320 px to 1280 px
- command palette: every way to open and close it, the command list, multi-word search, keyboard movement, running commands by key and by click
- offline bar and the automatic reload when the connection returns
- the saved theme applied before the main script runs
- the page with JavaScript turned off
- page structure: no duplicate ids, no broken in-page links, no unlabelled fields, no missing files, no console errors

The full list is in `technical-documentation.md`, section 7.

**By the AI, against the real services:** the GitHub API request and the five external links on the page each returned status 200. The contrast of every text and background color pair was calculated (lowest: 4.72 to 1).

**By the AI, on the live site:** 20 checks on the deployed GitHub Pages address with the real GitHub API, on a desktop-sized and a phone-sized screen, all passing: the page and its files load over HTTPS with no failed requests and no console errors, my real repositories and their descriptions are listed, the command palette offers them and runs a command, the theme and filter survive a reload, and the phone menu opens.

**Not verified by the AI:**

- Safari, Firefox and a real phone
- Lighthouse (the AI tried to run it and was not permitted to download it)

**Problems the AI found in its own code while testing, and fixed before committing:**

| Problem | Fix |
|---|---|
| On a phone, a section heading landed under the sticky header after a jump | Larger `scroll-margin-top` |
| Clicking **Skills** highlighted **Projects** in the navigation | Replaced the `IntersectionObserver` version with a scroll position check |
| The **/** shortcut worked only once | Blur the palette input when the dialog closes |
| The header wrapped onto two rows on narrow and medium screens | Smaller header buttons and a separate 720 px breakpoint |

One failure was in the test itself, not in the site: a test step pressed Enter on a link that opened GitHub in a new tab, which froze the rest of that run. The AI corrected the test.

**By me:**

I looked over the code and it looks good, so nothing needs changing. I tested it by hand and it looks good.

## 4. Responsible use and modifications

I looked over the code and it looks good, so nothing needs changing. I tested it by hand and it looks good.

Decisions the AI made, which I reviewed and kept:

- The project cards and the skills list were written from my public GitHub repositories.
- The contact form still does not send email. The AI changed the text to say so instead of claiming the message was received.
- The AI kept plain JavaScript and did not add any library.
- The repository descriptions on GitHub are my own wording. The AI only applied them.

## 5. Benefits and challenges

- Benefit: the AI tested its own work in a real browser and found four bugs before I saw the code.
- Challenge: the AI's first version of the "current section" highlight was wrong for short sections. It only showed up in a test, not by reading the code.
- Limit: the AI could not run Lighthouse or test Safari and Firefox, so those were left to me.

## 6. Learning outcomes

Topics this assignment covered:

- the `<dialog>` element and what `showModal()` does for focus, **Esc** and the backdrop
- building a keyboard-driven list: `aria-activedescendant`, wrap-around with `%`
- using an attribute (`aria-expanded`) as the single source of truth and letting CSS read it
- why a script with `defer` causes a theme flash, and how a small script in the `<head>` prevents it
- `requestAnimationFrame` and passive listeners for scroll events
- the `online` and `offline` events and what `navigator.onLine` can and cannot tell
- `<noscript>` and making a page readable without JavaScript
- `scroll-margin-top` with a sticky header

## 7. Evidence

The AI Evidence ZIP `202372090-Abdulaziz-assignment4-ai-evidence.zip` is submitted on Blackboard and not committed here. It contains:

- `conversations/`: the complete, unedited Claude Code transcript of C01 (`.jsonl`), and a readable `.md` copy of it
- `artifacts/`: A01 (AI-generated code before my edits) and A02 (test scripts, including the live-site check, and screenshots)

## 8. AI use in the presentation

**[Abdulaziz to write when the slides and video are done: which AI tools were used for the slides, the script, the voice-over and the video editing, or "none". Add a row to the usage log for each.]**

## 9. Declaration

> I declare that this report and the attached evidence document all of my AI use in this assignment, with complete and unedited conversations, and that I understand and can explain all the code I submitted. I understand that undeclared AI use or a false declaration will be treated as plagiarism according to KFUPM regulations.

**Name:** Abdulaziz Alkhatib
**ID:** 202372090
**Date:** 01-12-2026
