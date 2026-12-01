"use strict";

const hrs = document.getElementById("hrs");
const min = document.getElementById("min");
const sec = document.getElementById("sec");
const meridiemEl = document.getElementById("meridiem");
const dateEl = document.getElementById("date");
const formatToggle = document.getElementById("format-toggle");
const themeToggle = document.getElementById("theme-toggle");
const starsEl = document.getElementById("stars");

const FORMAT_KEY = "clock.hour12";
const THEME_KEY = "clock.theme";

/* Daylight runs 06:00–17:59; everything else is night. */
const DAY_STARTS_AT = 6;
const DAY_ENDS_AT = 18;

const STAR_COUNT = 140;
const THEME_MODES = ["auto", "day", "night"];

const pad = (n) => String(n).padStart(2, "0");

function readStored(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value === null ? fallback : value;
    } catch {
        return fallback;
    }
}

function writeStored(key, value) {
    try {
        localStorage.setItem(key, value);
    } catch {
        /* Preference just won't persist. */
    }
}

let hour12 = readStored(FORMAT_KEY, "false") === "true";

let themeMode = readStored(THEME_KEY, "auto");
if (!THEME_MODES.includes(themeMode)) {
    themeMode = "auto"; /* guard against a hand-edited storage value */
}

/* ---------------- Starfield ---------------- */

function buildStars() {
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < STAR_COUNT; i++) {
        const star = document.createElement("i");

        const size = Math.random() < 0.12
            ? 2.2 + Math.random() * 1.6
            : 0.8 + Math.random() * 1.2;

        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.setProperty("--twinkle-dur", `${2.5 + Math.random() * 5}s`);
        star.style.setProperty("--twinkle-delay", `${Math.random() * 6}s`);
        star.style.setProperty("--twinkle-min", (0.1 + Math.random() * 0.3).toFixed(2));
        star.style.setProperty("--twinkle-max", (0.7 + Math.random() * 0.3).toFixed(2));

        if (size > 2.2) {
            star.style.boxShadow = `0 0 ${size * 2.5}px rgba(226, 222, 255, 0.85)`;
        }

        fragment.appendChild(star);
    }

    starsEl.appendChild(fragment);
}

/* ---------------- Theme ---------------- */

function resolveTheme(now) {
    if (themeMode !== "auto") {
        return themeMode;
    }
    const hour = now.getHours();
    return hour >= DAY_STARTS_AT && hour < DAY_ENDS_AT ? "day" : "night";
}

function applyTheme(now) {
    const theme = resolveTheme(now);

    if (document.documentElement.dataset.theme !== theme) {
        document.documentElement.dataset.theme = theme;
    }

    themeToggle.textContent = themeMode === "auto"
        ? `Theme: Auto (${theme === "day" ? "Day" : "Night"})`
        : `Theme: ${themeMode === "day" ? "Day" : "Night"}`;
}

/* ---------------- Painting ---------------- */

function paint() {
    const now = new Date();
    let hours = now.getHours();

    if (hour12) {
        meridiemEl.textContent = hours < 12 ? "AM" : "PM";
        hours = hours % 12 || 12; /* 0 -> 12, 13 -> 1 */
    }

    hrs.textContent = pad(hours);
    min.textContent = pad(now.getMinutes());
    sec.textContent = pad(now.getSeconds());
    meridiemEl.hidden = !hour12;

    dateEl.textContent = now.toLocaleDateString(undefined, {
        weekday: "long", day: "numeric", month: "long", year: "numeric",
    });

    applyTheme(now);
}

/* Re-aim at the next whole second so the display never drifts. */
function scheduleTick() {
    const delay = 1000 - (Date.now() % 1000);
    setTimeout(() => {
        paint();
        scheduleTick();
    }, delay);
}

function applyFormat() {
    formatToggle.textContent = hour12 ? "Switch to 24-hour" : "Switch to 12-hour";
    paint();
}

formatToggle.addEventListener("click", () => {
    hour12 = !hour12;
    writeStored(FORMAT_KEY, String(hour12));
    applyFormat();
});

/* Cycles Auto -> Day -> Night -> Auto. */
themeToggle.addEventListener("click", () => {
    const next = (THEME_MODES.indexOf(themeMode) + 1) % THEME_MODES.length;
    themeMode = THEME_MODES[next];
    writeStored(THEME_KEY, themeMode);
    applyTheme(new Date());
});

buildStars();
applyFormat();   /* paint immediately — no 00:00:00 flash */
scheduleTick();

/* Re-enable transitions once the real theme is applied. */
requestAnimationFrame(() => {
    document.documentElement.removeAttribute("data-booting");
});
