// ---------------------------------------------------------------------------
// 1. Application state
// Everything the page has to remember lives in one object. The only way to
// change it is setState(), which saves it and then redraws the page, so the
// screen can never show something different from the state.
// ---------------------------------------------------------------------------
const STORAGE_KEY = "portfolio-state-v1";

// Only these keys are written to localStorage. The rest resets on reload.
const SAVED_KEYS = ["theme", "visitorName", "category", "level", "sort"];

const state = {
  theme: null, // "dark", "light", or null = follow the operating system
  visitorName: "", // "" = the visitor has not introduced themselves
  welcomeWord: "Welcome back", // changes to "Nice to meet you" right after saving a name
  category: "all", // project filter: "all", "web", "design" or "tools"
  level: "all", // project filter: "all", "beginner" or "advanced"
  sort: "newest", // project order: "newest", "oldest" or "name"
  query: "" // project search text (not saved)
};

// localStorage can throw when the browser blocks storage, so the page keeps working without it
function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    SAVED_KEYS.forEach(function (key) {
      if (key in saved) {
        state[key] = saved[key];
      }
    });
  } catch (error) {
    // Nothing saved, or the saved text is not valid JSON: keep the defaults
  }
}

// A saved value that the page no longer offers (or that someone edited by
// hand) falls back to the default instead of breaking the project list
function checkSavedChoices() {
  if (!(state.sort in SORTERS)) {
    state.sort = "newest";
  }
  if (!(state.level in LEVEL_MESSAGES)) {
    state.level = "all";
  }
  const categories = Array.from(filterButtons).map(function (button) {
    return button.dataset.filter;
  });
  if (!categories.includes(state.category)) {
    state.category = "all";
  }
  if (typeof state.visitorName !== "string") {
    state.visitorName = "";
  }
  if (state.theme !== "dark" && state.theme !== "light") {
    state.theme = null;
  }
}

function saveState() {
  const toSave = {};
  SAVED_KEYS.forEach(function (key) {
    toSave[key] = state[key];
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch (error) {
    // Storage is blocked: the change still shows, it just isn't remembered
  }
}

// Merge the changes into the state, remember them, and redraw
function setState(changes) {
  Object.assign(state, changes);
  saveState();
  render();
}

// Redraw every part of the page that depends on the state
function render() {
  renderTheme();
  renderVisitor();
  renderProjects();
  prefillContactName();
}

// ---------------------------------------------------------------------------
// 2. Theme (dark/light)
// ---------------------------------------------------------------------------
const themeToggle = document.getElementById("theme-toggle");
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

// No saved choice yet? Follow the operating system setting.
function currentTheme() {
  return state.theme || (prefersDark.matches ? "dark" : "light");
}

function renderTheme() {
  const theme = currentTheme();
  document.documentElement.setAttribute("data-theme", theme);
  themeToggle.textContent = theme === "dark" ? "Light" : "Dark";
}

themeToggle.addEventListener("click", function () {
  setState({ theme: currentTheme() === "dark" ? "light" : "dark" });
});

// ---------------------------------------------------------------------------
// 3. Greeting and visitor name
// ---------------------------------------------------------------------------
const greeting = document.getElementById("greeting");
const visitorForm = document.getElementById("visitor-form");
const visitorInput = document.getElementById("visitor-name");
const visitorWelcome = document.getElementById("visitor-welcome");
const visitorText = document.getElementById("visitor-text");
const visitorForget = document.getElementById("visitor-forget");

// Greeting by time of day
function timeGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) {
    return "Good morning";
  }
  if (hour < 18) {
    return "Good afternoon";
  }
  return "Good evening";
}

greeting.textContent = timeGreeting() + ", I'm Abdulaziz";

// Known visitor: show the welcome line. Unknown visitor: show the name form.
function renderVisitor() {
  const known = state.visitorName !== "";
  visitorForm.hidden = known;
  visitorWelcome.hidden = !known;
  visitorText.textContent = known ? state.welcomeWord + ", " + state.visitorName + "!" : "";
}

visitorForm.addEventListener("submit", function (event) {
  event.preventDefault();
  const name = visitorInput.value.trim();
  if (name === "") {
    visitorInput.focus();
    return;
  }
  setState({ visitorName: name, welcomeWord: "Nice to meet you" });
});

visitorForget.addEventListener("click", function () {
  visitorInput.value = "";
  setState({ visitorName: "", welcomeWord: "Welcome back" });
  visitorInput.focus();
});

// ---------------------------------------------------------------------------
// 4. Projects: search + category + level + sort, all combined
// ---------------------------------------------------------------------------
const searchInput = document.getElementById("project-search");
const filterButtons = document.querySelectorAll(".filter-btn");
const levelSelect = document.getElementById("project-level");
const sortSelect = document.getElementById("project-sort");
const resetButton = document.getElementById("projects-reset");
const projectsGrid = document.querySelector(".projects");
const projectCards = Array.from(projectsGrid.querySelectorAll(".card"));
const projectsCount = document.getElementById("projects-count");
const projectsEmpty = document.getElementById("projects-empty");
const levelMessage = document.getElementById("level-message");

const LEVEL_MESSAGES = {
  all: "",
  beginner: "New to coding? These projects use only the basics: HTML, CSS and a little JavaScript.",
  advanced: "Looking for a challenge? These projects work with APIs, saved state and more complex logic."
};

// Each sort option is a compare function for Array.sort()
const SORTERS = {
  newest: function (a, b) {
    return b.dataset.date.localeCompare(a.dataset.date);
  },
  oldest: function (a, b) {
    return a.dataset.date.localeCompare(b.dataset.date);
  },
  name: function (a, b) {
    return cardTitle(a).localeCompare(cardTitle(b));
  }
};

let appliedSort = null; // the order the cards are in right now

function cardTitle(card) {
  return card.querySelector("h3").textContent;
}

// The search looks at the title, tags, description and technologies, but not
// at the "View code" link, which is the same on every card
function cardSearchText(card) {
  return card.querySelector(".card-text").textContent.toLowerCase();
}

// Wait until the visitor stops typing before running fn, so it doesn't run on every key
function debounce(fn, delay) {
  let timer;
  return function () {
    clearTimeout(timer);
    timer = setTimeout(fn, delay);
  };
}

function renderProjects() {
  // Step 1: put the cards in the chosen order (only when the order changed,
  // because moving a card replays its fade-in animation)
  if (appliedSort !== state.sort) {
    const sorted = projectCards.slice().sort(SORTERS[state.sort]);
    const fragment = document.createDocumentFragment();
    sorted.forEach(function (card) {
      fragment.appendChild(card);
    });
    projectsGrid.appendChild(fragment);
    appliedSort = state.sort;
  }

  // Step 2: a card is shown only if it passes all three checks
  const query = state.query.trim().toLowerCase();
  let visibleCount = 0;

  projectCards.forEach(function (card) {
    const matchesCategory = state.category === "all" || card.dataset.category === state.category;
    const matchesLevel = state.level === "all" || card.dataset.level === state.level;
    const matchesSearch = cardSearchText(card).includes(query);
    card.hidden = !(matchesCategory && matchesLevel && matchesSearch);
    if (!card.hidden) {
      visibleCount++;
    }
  });

  // Step 3: make the controls and messages match the state
  filterButtons.forEach(function (button) {
    button.setAttribute("aria-pressed", button.dataset.filter === state.category ? "true" : "false");
  });
  levelSelect.value = state.level;
  sortSelect.value = state.sort;

  levelMessage.textContent = LEVEL_MESSAGES[state.level];
  levelMessage.hidden = state.level === "all";

  projectsCount.textContent = "Showing " + visibleCount + " of " + projectCards.length + " projects.";
  projectsEmpty.hidden = visibleCount > 0;

  // The reset button only appears when there is something to reset
  const filtered = state.category !== "all" || state.level !== "all" || query !== "";
  resetButton.hidden = !filtered;
}

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setState({ category: button.dataset.filter });
  });
});

levelSelect.addEventListener("change", function () {
  setState({ level: levelSelect.value });
});

sortSelect.addEventListener("change", function () {
  setState({ sort: sortSelect.value });
});

searchInput.addEventListener("input", debounce(function () {
  setState({ query: searchInput.value });
}, 200));

function resetProjectFilters() {
  searchInput.value = "";
  setState({ category: "all", level: "all", query: "" });
}

resetButton.addEventListener("click", resetProjectFilters);

// ---------------------------------------------------------------------------
// 5. Latest GitHub repositories (public API)
// ---------------------------------------------------------------------------
const reposStatus = document.getElementById("repos-status");
const reposList = document.getElementById("repos-list");
const reposRetry = document.getElementById("repos-retry");
const REPOS_URL = "https://api.github.com/users/Aziz-KFUPM/repos?sort=updated&per_page=6";
const REPOS_CACHE_KEY = "repos-cache-v1";
const REPOS_CACHE_MINUTES = 10;
const REPOS_TIMEOUT_MS = 8000;
let loadedRepos = []; // the repositories on screen; the command palette offers them too

function showReposMessage(text, type) {
  reposStatus.textContent = text;
  reposStatus.className = type;
}

// Build one list item. textContent (not innerHTML) keeps API text from being read as HTML.
function createRepoItem(repo) {
  const item = document.createElement("li");
  item.className = "repo";

  const link = document.createElement("a");
  link.href = repo.html_url;
  link.textContent = repo.name;
  link.target = "_blank";
  link.rel = "noopener";

  const description = document.createElement("p");
  description.textContent = repo.description || "No description yet.";

  // Only mention the language and the stars when the repository has them
  const details = document.createElement("small");
  const parts = [];
  if (repo.language) {
    parts.push(repo.language);
  }
  if (repo.stargazers_count > 0) {
    parts.push("★ " + repo.stargazers_count);
  }
  parts.push("Updated " + new Date(repo.updated_at).toLocaleDateString());
  details.textContent = parts.join(" · ");

  item.append(link, description, details);
  return item;
}

// The list is kept in sessionStorage for a few minutes, so reloading the page
// doesn't ask GitHub again (faster, and it saves the 60 requests/hour limit)
function readReposCache() {
  try {
    const cache = JSON.parse(sessionStorage.getItem(REPOS_CACHE_KEY));
    const ageMinutes = (Date.now() - cache.savedAt) / 60000;
    return ageMinutes < REPOS_CACHE_MINUTES && Array.isArray(cache.repos) ? cache.repos : null;
  } catch (error) {
    return null; // nothing cached, or storage is blocked
  }
}

function writeReposCache(repos) {
  // Keep only the fields the page shows, not GitHub's whole answer
  const small = repos.map(function (repo) {
    return {
      name: repo.name,
      html_url: repo.html_url,
      description: repo.description,
      language: repo.language,
      stargazers_count: repo.stargazers_count,
      updated_at: repo.updated_at
    };
  });
  try {
    sessionStorage.setItem(REPOS_CACHE_KEY, JSON.stringify({ savedAt: Date.now(), repos: small }));
  } catch (error) {
    // Storage is blocked: the next page load simply asks GitHub again
  }
}

async function fetchRepos() {
  // Give up after a few seconds instead of leaving the spinner on forever
  const controller = new AbortController();
  const timeout = setTimeout(function () {
    controller.abort();
  }, REPOS_TIMEOUT_MS);

  try {
    const response = await fetch(REPOS_URL, { signal: controller.signal });
    if (!response.ok) {
      throw new Error("HTTP " + response.status);
    }
    return await response.json();
  } finally {
    clearTimeout(timeout);
  }
}

function showRepos(repos) {
  loadedRepos = repos;
  if (repos.length === 0) {
    showReposMessage("No public repositories yet. Check back soon!", "");
    return;
  }
  // Build the whole list off-screen and add it to the page in one step
  const fragment = document.createDocumentFragment();
  repos.forEach(function (repo) {
    fragment.appendChild(createRepoItem(repo));
  });
  reposList.appendChild(fragment);
  showReposMessage("", "");
}

// Pick the friendly message that matches what went wrong
function reposErrorMessage(error) {
  if (error.message === "HTTP 403" || error.message === "HTTP 429") {
    // GitHub's hourly limit for visitors without a login was reached
    return "GitHub's request limit was reached. Wait a few minutes";
  }
  if (error.name === "AbortError") {
    return "GitHub took too long to answer";
  }
  if (error.message.startsWith("HTTP ")) {
    return "GitHub couldn't answer right now";
  }
  return "Couldn't load repositories right now. Check your internet connection";
}

async function loadRepos() {
  reposRetry.hidden = true;
  reposList.textContent = "";

  const cached = readReposCache();
  if (cached) {
    showRepos(cached);
    return;
  }

  showReposMessage("Loading repositories...", "loading");
  try {
    const repos = await fetchRepos();
    writeReposCache(repos);
    showRepos(repos);
  } catch (error) {
    showReposMessage(reposErrorMessage(error) + ", then click Try again.", "error");
    reposRetry.hidden = false;
  }
}

reposRetry.addEventListener("click", loadRepos);

// ---------------------------------------------------------------------------
// 6. Contact form validation (no backend)
// ---------------------------------------------------------------------------
const form = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
const messageCount = document.getElementById("message-count");
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 500;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Return the error message for one field, or "" if its value is fine.
// The checks run in order, so the visitor sees the first rule that fails.
function getError(field) {
  const value = field.value.trim();

  if (value === "") {
    return "This field is required.";
  }
  if (field.name === "name" && value.length < 2) {
    return "Please enter your name (at least 2 characters).";
  }
  if (field.name === "email" && !EMAIL_PATTERN.test(value)) {
    return "Please enter a valid email, like name@example.com.";
  }
  if (field.name === "message" && value.length < MESSAGE_MIN) {
    return "Please write a message of at least " + MESSAGE_MIN + " characters.";
  }
  if (field.name === "message" && value.length > MESSAGE_MAX) {
    return "Please shorten your message to " + MESSAGE_MAX + " characters or fewer.";
  }
  return "";
}

// Show the message under the field (or clear it) and mark the field for screen readers
function showError(field, message) {
  document.getElementById(field.id + "-error").textContent = message;
  field.setAttribute("aria-invalid", message ? "true" : "false");
}

function showFormStatus(text, type) {
  formStatus.textContent = text;
  formStatus.className = "";
  void formStatus.offsetWidth; // forces a reflow so the slide-in animation plays again
  formStatus.className = type;
}

// Live character counter under the message box; turns red past the limit
function updateMessageCount() {
  const length = form.elements.message.value.trim().length;
  messageCount.textContent = length + " / " + MESSAGE_MAX;
  messageCount.classList.toggle("over", length > MESSAGE_MAX);
}

form.addEventListener("submit", function (event) {
  event.preventDefault();
  let firstInvalid = null;

  [form.elements.name, form.elements.email, form.elements.message].forEach(function (field) {
    const message = getError(field);
    showError(field, message);
    if (message && !firstInvalid) {
      firstInvalid = field;
    }
  });

  if (firstInvalid) {
    showFormStatus("Please fix the highlighted fields and try again.", "error");
    firstInvalid.focus();
    return;
  }

  // There is no server, so the message says honestly that nothing was sent
  showFormStatus("Thanks, " + form.elements.name.value.trim() + "! Your message passed every check. This is a demo form, so nothing was sent.", "success");
  form.reset();
  updateMessageCount();
  prefillContactName();
});

form.addEventListener("input", function (event) {
  // While typing, update the error of a field that is already marked invalid
  if (event.target.getAttribute("aria-invalid") === "true") {
    showError(event.target, getError(event.target));
  }
  if (event.target === form.elements.message) {
    updateMessageCount();
  }
});

// A visitor who already told the site their name doesn't have to type it again
function prefillContactName() {
  if (form.elements.name.value === "" && state.visitorName !== "") {
    form.elements.name.value = state.visitorName;
  }
}

// ---------------------------------------------------------------------------
// 7. Time-on-site counter
// ---------------------------------------------------------------------------
const visitTimer = document.getElementById("visit-timer");
let secondsOnSite = 0;

// 42 -> "42 seconds", 125 -> "2 min 05 s", 3725 -> "1 h 02 min"
function formatDuration(totalSeconds) {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return hours + " h " + String(minutes).padStart(2, "0") + " min";
  }
  if (minutes > 0) {
    return minutes + " min " + String(seconds).padStart(2, "0") + " s";
  }
  return seconds + (seconds === 1 ? " second" : " seconds");
}

function renderTimer() {
  visitTimer.textContent = "You have been here for " + formatDuration(secondsOnSite) + ".";
}

// Count only while the tab is actually on screen
setInterval(function () {
  if (!document.hidden) {
    secondsOnSite++;
    renderTimer();
  }
}, 1000);

// ---------------------------------------------------------------------------
// 8. Scroll animation
// ---------------------------------------------------------------------------
// Fade sections in as they scroll into view (older browsers just show them)
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -50px 0px" });

  document.querySelectorAll(".section").forEach(function (section) {
    section.classList.add("reveal");
    observer.observe(section);
  });
}

// ---------------------------------------------------------------------------
// 9. Navigation: phone menu and the highlighted current section
// ---------------------------------------------------------------------------
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const navAnchors = Array.from(navLinks.querySelectorAll("a"));

// The button's aria-expanded attribute is the only place that says whether the
// menu is open. The stylesheet shows the links when it is "true".
function isMenuOpen() {
  return menuToggle.getAttribute("aria-expanded") === "true";
}

function setMenuOpen(open) {
  menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
}

menuToggle.addEventListener("click", function () {
  setMenuOpen(!isMenuOpen());
});

// Choosing a link closes the menu, so it doesn't cover the section the visitor asked for
navLinks.addEventListener("click", function (event) {
  if (event.target.closest("a")) {
    setMenuOpen(false);
  }
});

// Escape closes the menu and puts the focus back on its button
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && isMenuOpen()) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

// Mark the nav link that points to the given section, and unmark the others
function markCurrentSection(id) {
  navAnchors.forEach(function (anchor) {
    if (anchor.getAttribute("href") === "#" + id) {
      anchor.setAttribute("aria-current", "true");
    } else {
      anchor.removeAttribute("aria-current");
    }
  });
}

const sections = Array.from(document.querySelectorAll(".section"));
const CURRENT_LINE = 120; // pixels from the top of the screen, just below the sticky header
let scrollUpdateWaiting = false; // true while an update is already planned for the next frame

// The current section is the last one whose top edge has passed the line
function updateCurrentSection() {
  let current = sections[0];
  sections.forEach(function (section) {
    if (section.getBoundingClientRect().top <= CURRENT_LINE) {
      current = section;
    }
  });
  // On a tall screen the last section can never reach the line, so the bottom
  // of the page always counts as the last section
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  if (atBottom) {
    current = sections[sections.length - 1];
  }
  markCurrentSection(current.id);
}

// Scroll events fire many times per second. This runs the update at most once
// per drawn frame, and "passive" tells the browser the listener never blocks scrolling.
window.addEventListener("scroll", function () {
  if (!scrollUpdateWaiting) {
    scrollUpdateWaiting = true;
    requestAnimationFrame(function () {
      updateCurrentSection();
      scrollUpdateWaiting = false;
    });
  }
}, { passive: true });

// ---------------------------------------------------------------------------
// 10. Command palette: one search box that can do everything the page offers
// ---------------------------------------------------------------------------
const palette = document.getElementById("palette");
const paletteOpenButton = document.getElementById("palette-open");
const paletteInput = document.getElementById("palette-input");
const paletteList = document.getElementById("palette-list");
const paletteEmpty = document.getElementById("palette-empty");

// <dialog> works in every current browser. An old one keeps the page, just without the palette.
const paletteSupported = typeof palette.showModal === "function";

let paletteCommands = []; // the commands that match the typed text, in the order shown
let paletteIndex = 0; // which of them is highlighted

function goToSection(id) {
  document.getElementById(id).scrollIntoView();
}

// Apply a project filter or sort, then show the result
function showProjects(changes) {
  setState(changes);
  goToSection("projects");
}

// The list is built again every time the palette is drawn, so it always
// matches the page: the theme command names the other theme, and the
// repositories appear as soon as they are loaded.
// Each command has a group, a label, extra search words and a function to run.
function buildCommands() {
  const commands = [];
  function add(group, label, keywords, run) {
    commands.push({ group: group, label: label, keywords: keywords, run: run });
  }

  navAnchors.forEach(function (anchor) {
    add("Go to", anchor.textContent, "section jump scroll", function () {
      goToSection(anchor.getAttribute("href").slice(1));
    });
  });

  const otherTheme = currentTheme() === "dark" ? "light" : "dark";
  add("Theme", "Switch to " + otherTheme + " theme", "color mode appearance", function () {
    setState({ theme: otherTheme });
  });

  // The project commands are read from the page's own controls, so a new
  // category, level or sort option shows up here without changing this code
  filterButtons.forEach(function (button) {
    if (button.dataset.filter !== "all") {
      add("Projects", "Show " + button.textContent + " projects", "filter category", function () {
        showProjects({ category: button.dataset.filter });
      });
    }
  });
  Array.from(levelSelect.options).forEach(function (option) {
    if (option.value !== "all") {
      add("Projects", "Show " + option.textContent + " projects", "filter level", function () {
        showProjects({ level: option.value });
      });
    }
  });
  Array.from(sortSelect.options).forEach(function (option) {
    add("Projects", "Sort: " + option.textContent, "order", function () {
      showProjects({ sort: option.value });
    });
  });
  add("Projects", "Show all projects", "reset clear filters", function () {
    resetProjectFilters();
    goToSection("projects");
  });

  loadedRepos.forEach(function (repo) {
    add("Repository", repo.name, "github open code " + (repo.language || ""), function () {
      window.open(repo.html_url, "_blank", "noopener");
    });
  });

  return commands;
}

// A command matches when every typed word appears somewhere in its text.
// "dark th" finds "Switch to dark theme"; an empty search matches everything.
function matchesQuery(command, query) {
  const text = (command.group + " " + command.label + " " + command.keywords).toLowerCase();
  return query.toLowerCase().split(/\s+/).every(function (word) {
    return text.includes(word);
  });
}

function renderPalette() {
  const query = paletteInput.value.trim();
  paletteCommands = buildCommands().filter(function (command) {
    return matchesQuery(command, query);
  });

  paletteList.textContent = "";
  const fragment = document.createDocumentFragment();
  paletteCommands.forEach(function (command, index) {
    const item = document.createElement("li");
    item.id = "palette-option-" + index;
    item.className = "palette-option";
    item.dataset.index = index;
    item.setAttribute("role", "option");
    item.setAttribute("aria-selected", index === paletteIndex ? "true" : "false");

    const group = document.createElement("span");
    group.className = "palette-group";
    group.textContent = command.group;

    // textContent and append() insert plain text, so a repository name can never run as HTML
    item.append(group, command.label);
    fragment.appendChild(item);
  });
  paletteList.appendChild(fragment);
  paletteEmpty.hidden = paletteCommands.length > 0;

  // Focus stays in the input. aria-activedescendant tells screen readers which
  // command is highlighted, and the list scrolls to keep it in view.
  if (paletteCommands.length > 0) {
    const selected = document.getElementById("palette-option-" + paletteIndex);
    paletteInput.setAttribute("aria-activedescendant", selected.id);
    selected.scrollIntoView({ block: "nearest" });
  } else {
    paletteInput.removeAttribute("aria-activedescendant");
  }
}

function openPalette() {
  if (!paletteSupported || palette.open) {
    return;
  }
  setMenuOpen(false);
  paletteInput.value = "";
  paletteIndex = 0;
  palette.showModal(); // opens above the page, focuses the input, and closes on Escape
  renderPalette();
}

// Close first, then run: the command acts on the page, not on the palette
function runPaletteCommand(index) {
  const command = paletteCommands[index];
  if (!command) {
    return;
  }
  palette.close();
  command.run();
}

paletteOpenButton.hidden = !paletteSupported;
paletteOpenButton.addEventListener("click", openPalette);

// Show the shortcut the way the visitor's keyboard names it
if (/Mac|iPhone|iPad/.test(navigator.platform)) {
  document.getElementById("palette-key").textContent = "⌘ K";
}

paletteInput.addEventListener("input", function () {
  paletteIndex = 0;
  renderPalette();
});

paletteInput.addEventListener("keydown", function (event) {
  const count = paletteCommands.length;
  if (event.key === "Enter") {
    event.preventDefault();
    runPaletteCommand(paletteIndex);
  } else if (count > 0 && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
    event.preventDefault();
    // The remainder (%) wraps around: down from the last command goes to the first
    const step = event.key === "ArrowDown" ? 1 : -1;
    paletteIndex = (paletteIndex + step + count) % count;
    renderPalette();
  }
});

paletteList.addEventListener("click", function (event) {
  const option = event.target.closest(".palette-option");
  if (option) {
    runPaletteCommand(Number(option.dataset.index));
  }
});

// The dialog has no padding, so a click whose target is the dialog itself landed on the dimmed backdrop
palette.addEventListener("click", function (event) {
  if (event.target === palette) {
    palette.close();
  }
});

// A closed dialog can leave its input as the focused element. Without this,
// the "/" shortcut below would think the visitor is still typing in a field.
palette.addEventListener("close", function () {
  paletteInput.blur();
});

// Ctrl+K (Cmd+K on a Mac) anywhere, or "/" when the visitor is not typing in a field
document.addEventListener("keydown", function (event) {
  const isShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
  const isSlash = event.key === "/" && !event.target.matches("input, textarea, select");
  if (isShortcut || isSlash) {
    event.preventDefault();
    openPalette();
  }
});

// ---------------------------------------------------------------------------
// 11. Connection status
// ---------------------------------------------------------------------------
const offlineBanner = document.getElementById("offline-banner");

function renderConnection() {
  offlineBanner.hidden = navigator.onLine;
}

window.addEventListener("offline", renderConnection);

window.addEventListener("online", function () {
  renderConnection();
  // A visible "Try again" button means the last request failed. Now that the
  // connection is back, try again for the visitor instead of waiting for a click.
  if (!reposRetry.hidden) {
    loadRepos();
  }
});

// ---------------------------------------------------------------------------
// Start: read what was saved on the last visit, then draw the page once
// ---------------------------------------------------------------------------
loadSavedState();
checkSavedChoices();
render();
updateMessageCount();
renderTimer();
updateCurrentSection();
renderConnection();
loadRepos();
