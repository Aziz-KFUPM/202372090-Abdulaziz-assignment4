# Abdulaziz Alkhatib – Portfolio (SWE 363, Assignment 4)

My personal portfolio website, in its final version. It is built with plain HTML, CSS and JavaScript: no frameworks, no libraries and no build step. The site shows who I am, what I have built, and my latest GitHub repositories, and it can be driven entirely from the keyboard through a command palette.

**Live site:** <https://aziz-kfupm.github.io/202372090-Abdulaziz-assignment4/>

This version builds on [Assignment 3](https://github.com/Aziz-KFUPM/202372090-AbdulazizAlkhatib-assignment-3). The first commit after the empty repository is an exact copy of it, so the history shows what Assignment 4 added.

## Features

### New in Assignment 4

| Feature | What you do | What happens |
|---|---|---|
| Command palette | Press **Ctrl+K** (**Cmd+K** on a Mac) or **/**, or click **Search** in the header | A search box opens. Type a few letters to jump to a section, switch the theme, filter or sort the projects, or open one of my repositories. Arrow keys move, **Enter** runs, **Esc** closes |
| Real projects | Open **Projects** | The cards describe real work and each one links to its code on GitHub |
| Phone menu | On a phone, tap **Menu** | The navigation links open under the header and close again when you pick one |
| Current section | Scroll, or click a navigation link | The link of the section you are reading is highlighted |
| Offline notice | Lose your connection | A bar says you are offline. When the connection returns, the GitHub list reloads by itself |
| No theme flash | Reload with a saved dark theme | The page is dark from the first frame instead of flashing light |
| Skip link | Press **Tab** once after the page loads | A **Skip to content** link appears for keyboard users |
| Works without JavaScript | Turn JavaScript off | The text, projects and navigation are still there, and a note explains what is missing |

### From Assignments 1 to 3

- A greeting that changes with the time of day, and a welcome line that remembers your name
- A dark/light theme that follows the operating system until you pick one
- Project search, category, level and sort that all work together and are remembered between visits
- Latest repositories from the GitHub API, cached for 10 minutes, with a separate message for each kind of failure and a **Try again** button
- A contact form that checks each field step by step, with a live character counter
- A timer in the footer that counts how long you have been on the page
- Sections that fade in on scroll, and no motion at all when the operating system asks for reduced motion

## Run it locally

You only need a modern browser. Python is only needed for option B.

1. Clone the repository:
   ```bash
   git clone https://github.com/Aziz-KFUPM/202372090-Abdulaziz-assignment4.git
   cd 202372090-Abdulaziz-assignment4
   ```
2. Open the site in one of two ways:
   - **Option A:** double-click `index.html`.
   - **Option B (recommended):** start a small local server, then open <http://localhost:8000>:
     ```bash
     python3 -m http.server 8000
     ```
     The VS Code **Live Server** extension also works.
3. The **Latest on GitHub** section needs an internet connection. Without one it shows a message and a **Try again** button, and the rest of the page still works.

There is nothing to install and nothing to build.

## How to use the site

- **Your name:** type it under the introduction and click **Save**. Click **Not you?** to remove it.
- **Navigation:** use the links in the header. On a phone they are behind the **Menu** button.
- **Projects:** type in the search box, click a category, choose a level and choose a sort order. They all apply at the same time. **Reset filters** shows every project again. **View code** opens the project on GitHub in a new tab.
- **Latest on GitHub:** loads by itself. If you see an error, wait a moment and click **Try again**.
- **Contact:** the form is a demo. It checks your input and tells you when everything is valid, but the site has no server, so nothing is sent. Messages can be 10 to 500 characters long. To reach me, use the GitHub link above the form.
- **Theme:** the button in the top-right corner switches between dark and light.

### Keyboard shortcuts

| Key | What it does |
|---|---|
| **Ctrl+K** or **Cmd+K** | Open the command palette from anywhere |
| **/** | Open the command palette (when you are not typing in a field) |
| **Up** and **Down** | Move through the commands |
| **Enter** | Run the highlighted command |
| **Esc** | Close the palette, or close the phone menu |
| **Tab** (first press) | Show the **Skip to content** link |

Try typing `dark`, `adv`, `sort name` or `contact` in the palette.

**What the site remembers:** your name, theme, project category, level and sort order are saved in your own browser (`localStorage`). Nothing is sent to a server. To start fresh, click **Not you?** and **Reset filters**, or clear the site data in your browser settings.

## Project structure

```
├── index.html                       Page structure and content
├── css/styles.css                   Theme colors, layout, animations, responsive rules
├── js/script.js                     All interactivity, in eleven numbered sections
├── assets/images/                   Project covers and favicon (SVG)
├── docs/
│   ├── ai-usage-report.md           AI tools, usage log and declaration
│   └── technical-documentation.md   How each feature works, performance, testing
├── presentation/                    Slides and demo video
├── .gitignore
└── README.md
```

## Quality checks

- **Automated browser checks:** 102 checks in headless Chrome cover every feature, every API failure, blocked storage, JavaScript turned off, and screen widths from 320 px to 1280 px. All pass.
- **Live site:** 20 checks on the deployed site with the real GitHub API, at desktop and phone size. All pass. Every external link on the page answers with status 200.
- **Size:** the whole site is about 63 KB before compression (about 18 KB compressed for the HTML, CSS and JavaScript together) and loads no fonts or libraries.
- **Colors:** every text and background pair in both themes has a contrast of at least 4.5 to 1.
- **By hand:** I went through the site myself and it works as expected.
- **Not yet done:** a Lighthouse run, and manual checks in Safari and Firefox.

Details are in [docs/technical-documentation.md](docs/technical-documentation.md).

## Deployment

The site is hosted on GitHub Pages, straight from the `main` branch. There is no build step, so publishing a change is one `git push`. To deploy your own copy:

1. On GitHub, open **Settings → Pages**.
2. Under **Source**, choose **Deploy from a branch**, then branch `main` and folder `/ (root)`, and save.
3. After about a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

## AI use

I used **Claude Code (Claude Fable 5.2)** to:

- copy Assignment 3 into this repository as the starting point
- plan and generate the Assignment 4 features, one commit per feature
- test them in a headless browser
- explain the code and the design choices to me
- draft this documentation

Commits that contain AI-assisted code say so with an `Assisted-by:` line. The full usage log and declaration are in [docs/ai-usage-report.md](docs/ai-usage-report.md).

## Author

Abdulaziz Alkhatib, 202372090, SWE 363, KFUPM
