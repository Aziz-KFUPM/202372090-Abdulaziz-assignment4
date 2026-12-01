# Technical Documentation – Assignment 4

Portfolio website of Abdulaziz Alkhatib (202372090), SWE 363.

## 1. Overview

The site is one HTML page, one stylesheet and one script. There are no frameworks, libraries or build steps.

| File | Role |
|---|---|
| `index.html` | Structure and content. Project cards carry their data in `data-` attributes |
| `css/styles.css` | Theme colors (CSS variables), layout, animations and responsive rules, in 14 numbered sections |
| `js/script.js` | All behavior, in 11 numbered sections |
| `assets/images/` | Five small SVG files (four project covers and the favicon) |

Sections of `js/script.js`:

| # | Section | New in Assignment 4? |
|---|---|---|
| 1 | Application state | No |
| 2 | Theme | No |
| 3 | Greeting and visitor name | No |
| 4 | Projects (search, category, level, sort) | Search now reads only the card text |
| 5 | GitHub repositories (API) | Remembers the loaded list for the palette |
| 6 | Contact form | Honest success message |
| 7 | Time-on-site counter | No |
| 8 | Scroll animation | No |
| 9 | Navigation (phone menu, current section) | Yes |
| 10 | Command palette | Yes |
| 11 | Connection status | Yes |

The last lines of the file start the page: load the saved state, check it, draw the page, mark the current section, check the connection, and request the repositories.

### How the parts fit together

```
            visitor
               │  click, key press, typing
               ▼
   ┌───────────────────────────┐        ┌───────────────────┐
   │ event listeners           │        │ command palette   │
   │ (buttons, menus, search)  │        │ (section 10)      │
   └─────────────┬─────────────┘        └─────────┬─────────┘
                 │        setState({ ... })       │
                 └───────────────┬────────────────┘
                                 ▼
                    state  (one object, section 1)
                       │                     │
                 saveState()              render()
                       ▼                     ▼
                 localStorage      theme, welcome line,
                                   project list, form name

   GitHub API ──► loadRepos() ──► sessionStorage cache ──► repository list
                                                       └──► palette commands
```

The command palette does not have its own logic for themes or filters. It calls the same `setState()` as the visible buttons, so the two can never disagree.

## 2. State management

### The idea

Everything the page has to remember lives in one object called `state`. Nothing else in the code stores a filter, a name or a theme.

```
visitor action  →  setState({ ... })  →  saveState()  →  render()
                   change the object     localStorage    redraw from the object
```

- **`state`** holds the current values.
- **`setState(changes)`** is the only function that changes it. It merges the changes, saves, and redraws.
- **`render()`** calls `renderTheme()`, `renderVisitor()`, `renderProjects()` and `prefillContactName()`. Each one reads `state` and makes the page match it.

### What is in the state

| Key | Values | Saved? | Used by |
|---|---|---|---|
| `theme` | `"dark"`, `"light"`, or `null` (follow the operating system) | Yes | Theme button, page colors, palette |
| `visitorName` | Text, or `""` when unknown | Yes | Welcome line, contact form name |
| `category` | `"all"`, `"web"`, `"design"` | Yes | Project filter buttons, palette |
| `level` | `"all"`, `"beginner"`, `"advanced"` | Yes | Level menu and level message, palette |
| `sort` | `"newest"`, `"oldest"`, `"name"` | Yes | Sort menu, card order, palette |
| `query` | Search text | No | Project search |
| `welcomeWord` | `"Welcome back"` or `"Nice to meet you"` | No | Welcome line |

### Saving and loading

- The saved keys are listed in `SAVED_KEYS` and written as one JSON text under the `localStorage` key `portfolio-state-v1`.
- `loadSavedState()` runs once at start and copies the saved keys into `state`.
- `checkSavedChoices()` then replaces any value the page does not offer with its default. This matters more now: Assignment 3 had a **Tools** category that no longer exists, and all GitHub Pages sites of one account share the same storage. A visitor who saved `"tools"` there gets `"all"` here instead of an empty list.
- Every `localStorage` call is inside `try`/`catch`. If the browser blocks storage, the site works the same; it just forgets on reload.

### State that is not in the store

| Value | Where | Why it is separate |
|---|---|---|
| Repository list | `sessionStorage` cache and the `loadedRepos` variable | It is downloaded data, not a visitor choice |
| `secondsOnSite` | A variable in section 7 | It changes every second. Sending it through `setState` would save and redraw the whole page each second |
| Phone menu open or closed | The Menu button's `aria-expanded` attribute | Only the header needs it, and the stylesheet reads it directly |
| Palette text and highlighted command | Variables in section 10 | They only exist while the palette is open |
| Form field values and errors | The form elements | The browser already stores what is typed |

## 3. Features

### 3.1 Command palette (new)

A search box that can do everything the page offers. It opens with **Ctrl+K**, **Cmd+K**, **/** or the **Search** button.

**Built on `<dialog>`.** `palette.showModal()` gives three things for free that would otherwise need custom code: focus stays inside the palette, **Esc** closes it, and the page behind is dimmed and cannot be clicked. When it closes, the browser returns focus to where it was.

**The commands.** `buildCommands()` returns a list of objects, each with a `group`, a `label`, extra search `keywords` and a `run` function:

| Group | Commands | Where they come from |
|---|---|---|
| Go to | About, Skills, Projects, GitHub, Contact | The navigation links in the HTML |
| Theme | Switch to dark (or light) theme | `currentTheme()` |
| Projects | Show Web / Design / Beginner / Advanced projects, three sort orders, Show all projects | The filter buttons and the two menus in the HTML |
| Repository | One command per loaded repository | `loadedRepos`, filled by the GitHub request |

The list is built again each time the palette is drawn. Because it reads the page's own controls, adding a category button or a sort option in the HTML adds the matching command without touching the JavaScript.

**Matching.** `matchesQuery()` splits the typed text into words and keeps a command only when every word appears in its group, label or keywords. `proj adv` finds "Show Advanced projects". An empty search shows every command.

**Keyboard and screen readers.** Focus never leaves the input. The highlighted command is tracked in `paletteIndex`; **Up** and **Down** change it and wrap around with the remainder operator (`%`). The input has `role="combobox"` and `aria-activedescendant` pointing at the highlighted `role="option"` item, which is the standard pattern for this kind of list.

**Safety.** Repository names come from the GitHub API. They are inserted with `textContent` and `append()`, never `innerHTML`, so they cannot run as HTML.

**Older browsers.** The Search button is `hidden` in the HTML. JavaScript shows it only when `palette.showModal` exists.

### 3.2 Navigation (new)

- **Phone menu.** Below 720 px the links are hidden behind a **Menu** button. The button's `aria-expanded` attribute is the single source of truth: JavaScript only flips it, and one CSS rule (`.menu-toggle[aria-expanded="true"] + .nav-links`) shows the list. The menu closes on a link click, on **Esc**, and when the palette opens.
- **Current section.** `updateCurrentSection()` marks the last section whose top edge has passed a line 120 px from the top of the screen. At the very bottom of the page the last section always wins, because on a tall screen it can never reach the line. The link gets `aria-current="true"`.
- **Scroll performance.** Scroll events fire many times per second. The listener is `passive` and uses `requestAnimationFrame` so the check runs at most once per drawn frame.
- **Skip link.** The first **Tab** press shows **Skip to content**, which moves focus to `<main>`.
- **Jump position.** `scroll-margin-top: 3rem` on each section keeps the heading below the sticky header after a jump.

### 3.3 Theme without a flash (new)

`js/script.js` is loaded with `defer`, so it runs after the page is drawn. A visitor with a saved dark theme used to see one light frame first. A short script in the `<head>` now reads the same saved state and sets `data-theme` before the first paint. `renderTheme()` in the main script still owns the theme after that.

### 3.4 Connection status (new)

- `renderConnection()` shows a bar under the header while `navigator.onLine` is false. It runs on the `offline` and `online` events and once at start.
- On `online`, if the **Try again** button is visible (the last repository request failed), `loadRepos()` runs again without a click.

### 3.5 Without JavaScript (new)

- A `<noscript>` style in the `<head>` shows the navigation links all the time, because the Menu button could not open them.
- A `<noscript>` note at the top of the page lists what is unavailable.
- The sections, project cards and links are plain HTML, so they stay readable. The fade-in classes are added by JavaScript, so nothing is left invisible.

### 3.6 Projects: filter and sort together

Each card carries its data:

```html
<article class="card" data-category="web" data-level="advanced" data-date="2026-11-14">
```

`renderProjects()` runs three steps:

1. **Sort.** `SORTERS` has one compare function per sort option. The cards are sorted and moved in one operation through a `DocumentFragment`. This step is skipped when the order has not changed.
2. **Filter.** A card is shown only when it matches the category **and** the level **and** the search text.
3. **Feedback.** The pressed button, both menus, the level message, the "Showing 2 of 4 projects" line, the empty message and the **Reset filters** button are all set from the state.

Changed in Assignment 4: the search reads only the `.card-text` part of a card (tags, title, description, technologies). Before, it read the whole card, so the words "View code" would have matched every project.

The search waits 200 ms after the last key press before filtering (`debounce`).

### 3.7 GitHub repositories (API)

**Request:** `GET https://api.github.com/users/Aziz-KFUPM/repos?sort=updated&per_page=6`. No key is needed.

`loadRepos()` follows these steps:

1. Read the cache. If a list was saved less than 10 minutes ago, show it and stop.
2. Otherwise show the spinner and call `fetchRepos()`.
3. `fetchRepos()` cancels the request after 8 seconds with an `AbortController`.
4. On success, save a small copy of the list in the cache and show it.
5. On failure, show a message and the **Try again** button.

| Situation | What the visitor sees |
|---|---|
| Loading | A spinner and "Loading repositories..." |
| Success | Up to six repositories: name, description, language, stars, last update |
| No repositories | "No public repositories yet. Check back soon!" |
| HTTP 403 or 429 | "GitHub's request limit was reached. Wait a few minutes, then click Try again." |
| No answer in 8 seconds | "GitHub took too long to answer, then click Try again." |
| Other HTTP error | "GitHub couldn't answer right now, then click Try again." |
| No connection | "Couldn't load repositories right now. Check your internet connection, then click Try again." Also the offline bar, and an automatic retry when the connection returns |

Failed answers are never cached. All text from the API is inserted with `textContent`.

### 3.8 Contact form

`getError(field)` checks one field and returns the first rule that fails:

| Order | Rule | Message |
|---|---|---|
| 1 | Not empty (all fields) | "This field is required." |
| 2 | Name has at least 2 characters | "Please enter your name (at least 2 characters)." |
| 3 | Email matches `text@text.text` with no spaces | "Please enter a valid email, like name@example.com." |
| 4 | Message has at least 10 characters | "Please write a message of at least 10 characters." |
| 5 | Message has at most 500 characters | "Please shorten your message to 500 characters or fewer." |

- On submit, every field is checked. If any fails, focus moves to the first invalid field.
- A field that is marked invalid is checked again on every key press.
- A counter under the message shows its length and turns red past the limit.
- There is no backend. The page says so above the form, and the success message says that nothing was sent.

### 3.9 Visitor name, timer, theme

Unchanged from Assignment 3:

- **Visitor name.** `renderVisitor()` shows either the name form or the welcome line. The name is trimmed, written with `textContent`, and reused in the contact form.
- **Timer.** `setInterval` adds a second only when `document.hidden` is false. `formatDuration()` picks "42 seconds", "2 min 05 s" or "1 h 02 min".
- **Theme.** `state.theme` starts as `null`, which means "follow the operating system". The first click stores `"dark"` or `"light"`.

## 4. Performance

| Step | Effect |
|---|---|
| No libraries, no web fonts (system font) | Three text files and five SVG files are the whole site |
| Total size | About 63 KB before compression. HTML, CSS and JavaScript together are about 18 KB when compressed with gzip |
| SVG images, 0.7 to 0.9 KB each, with `width`, `height` and `loading="lazy"` | Almost no image weight, and no layout shift |
| `defer` on the script | The page is not blocked while the script downloads |
| `preconnect` to `api.github.com` | The connection is opened while the page is still loading |
| Repository list cached for 10 minutes in `sessionStorage` | Reloads make no API request. Measured: 5 page loads, 1 request |
| Request timeout of 8 seconds | The spinner cannot stay forever |
| Search is debounced by 200 ms | Filtering runs once per pause, not once per key |
| Scroll listener is passive and limited to once per frame | Scrolling stays smooth |
| Cards are re-ordered only when the sort changes | No needless page updates or animation replays |
| `DocumentFragment` for cards, repositories and palette commands | The page is updated once, not once per item |
| The timer pauses in background tabs | No work while nobody is looking |

Measured in headless Chrome on a local server (so network time is not included): largest contentful paint in under 0.1 s and a layout shift score of 0.002, on both a phone-sized and a desktop-sized screen.

Lighthouse has not been run on this version. To run it: open the live site in Chrome, open DevTools, choose the **Lighthouse** tab, and click **Analyze page load**.

## 5. Accessibility

- Every control has a label and a visible focus outline. The page has a skip link.
- The phone menu button uses `aria-expanded` and `aria-controls`. The current navigation link uses `aria-current`.
- The palette follows the combobox and listbox pattern (`role="combobox"`, `aria-activedescendant`, `role="option"`, `aria-selected`).
- Filter buttons use `aria-pressed`. Invalid fields use `aria-invalid` and `aria-describedby`.
- Status messages (welcome line, project count, repository status, form status, offline bar) use `role="status"`.
- Project covers are decorative and have an empty `alt`. Each **View code** link carries the project name as hidden text, so the four links do not sound identical.
- All animations stop when the operating system asks for reduced motion.
- Contrast was calculated for every text and background pair in both themes. The lowest is 4.72 to 1 (accent on card, light theme). The required minimum is 4.5 to 1.

## 6. Browser compatibility

Every feature used is supported by current Chrome, Edge, Firefox and Safari. The newest ones are `<dialog>` (Safari 15.4, Firefox 98, both March 2022) and `clamp()`. A browser without `<dialog>` hides the Search button and keeps everything else.

| Checked | How |
|---|---|
| Chrome, desktop (1280 px) | Automated checks and screenshots |
| Chrome, phone and tablet sizes (320, 375, 719, 720 px) | Automated checks: header on one row, no sideways scrolling, menu behavior |
| JavaScript turned off | Automated check |
| The deployed site on GitHub Pages | Automated check with the real GitHub API, desktop and phone size |
| Safari, Firefox, a real phone | Not yet tested |

## 7. Testing

The checks run in headless Chrome through Puppeteer. The GitHub API is replaced by fake answers, so every failure can be produced on demand. The scripts are in the AI evidence ZIP, not in this repository.

**Result: 102 of 102 checks pass.**

| Area | What is checked |
|---|---|
| Visitor name | Form on first visit, empty name refused, name trimmed, both welcome texts, reload, **Not you?**, contact form filled in |
| Theme | Toggle, button label, remembered after reload, applied by the head script before the main script runs, follows the operating system when nothing is saved |
| Projects | Real cards and their links, all three sort orders, category, category + level, both level messages, count, search by technology, search ignoring link text, empty message, reset, choices remembered after reload |
| API | Success, missing description/language/stars, HTML in API text, cache (1 request for 5 loads), 403, 500, no connection, **Try again**, timeout, empty list, failures not cached |
| Connection | Bar hidden online, shown offline, list reloads by itself when back online |
| Contact form | Every rule, focus on the first invalid field, live re-check, counter, success message, reset |
| Timer | Counts up, all three formats |
| Navigation | Menu button only on phones, header on one row at 320, 719, 720 and 1280 px, current link after each jump, heading not under the header, skip link, menu opens and closes (button, **Esc**, link click, palette) |
| Command palette | Opens with **Ctrl+K**, **/** and the button; **/** ignored while typing in a field; full command list including loaded repositories; highlight and wrap-around; multi-word search; **Enter** and click run a command; no match; **Esc** and backdrop close; focus returns to the button; repository opens in a new tab |
| Robustness | Storage blocked, invalid and outdated saved values, JavaScript turned off, no console errors, no missing files, no duplicate ids, no broken in-page links, no unlabelled fields |

**On the live site: 20 of 20 checks pass.** A second script opens the deployed GitHub Pages address with the real GitHub API, on a desktop-sized and a phone-sized screen. It checks that the page and its files load over HTTPS with no failed requests and no console errors, that the real repositories and their descriptions are listed, that the palette offers them and runs a command, that the theme and filter survive a reload, and that the phone menu opens.

**Checked one by one against the real services:** the GitHub API request returned status 200 with my public repositories, and each of the five external links on the page returned status 200.

**Not tested:** Safari and Firefox, a real phone, and Lighthouse.

## 8. Challenges

### Solved

| Problem | Cause | Solution |
|---|---|---|
| After a jump on a phone, the section heading sat under the sticky header | The section is 20 px lower while it fades in, so the browser aimed at the wrong position | A larger `scroll-margin-top` that covers the 20 px |
| Clicking **Skills** highlighted **Projects** | The first version watched the middle of the screen with an `IntersectionObserver`. A short section never reaches the middle | Compare each section's top edge with a line just under the header, and treat the bottom of the page as the last section |
| **/** stopped opening the palette after the first use | After a dialog closes, its input can still be the page's focused element, so the shortcut thought the visitor was typing | Blur the input in the dialog's `close` event |
| The header wrapped onto two rows between 600 and 680 px | The Search button made the row wider than the screen | A separate 720 px breakpoint for the header, and smaller header buttons on phones |
| A saved dark theme flashed light on load | The main script runs after the first paint | A small script in the `<head>` |

### Not solved

- **The contact form does not send email.** That needs a server or a form service with an account. The page states this instead of pretending.
- **Safari and Firefox were not tested**, and Lighthouse was not run.
- **The project covers are drawings, not screenshots.**

### Future work

- Connect the contact form to a form service.
- Add an Arabic version with a right-to-left layout.
- Replace the covers with real screenshots in a compressed format.
- Run the browser checks automatically on every push with GitHub Actions.

## 9. Deployment

The site is static, so GitHub Pages serves the repository as it is: branch `main`, folder `/ (root)`. There is no build step. All paths in the HTML are relative (`css/styles.css`, not `/css/styles.css`), so the site works both at `localhost:8000/` and under the repository name on `github.io`.

## 10. Known limits

- The contact form does not send anything.
- The visitor name is stored only in the visitor's own browser. It is a greeting, not a login.
- GitHub allows 60 requests per hour per visitor without a login. The cache makes this limit hard to reach.
- `navigator.onLine` only knows whether the device has a network connection, not whether the internet is reachable. The request timeout and error messages cover the second case.
