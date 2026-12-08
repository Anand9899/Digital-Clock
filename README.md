<div align="center">

# ⏱️ Chronograph Digital Clock

**A modern, glassmorphic digital clock web application featuring precision SVG chronograph dials, luminous rotating indicators, curated color themes, and drift-free wall-clock synchronization.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Dependencies](https://img.shields.io/badge/Dependencies-Zero-00C853?style=for-the-badge)

[Features](#-features) • [Themes](#-color-themes) • [Engineering](#-how-it-works) • [Project Structure](#-project-structure) • [Getting Started](#-getting-started) • [Customization](#-customization)

</div>

---

## ✨ Overview

**Digital Clock** reimagines a classic neon ring clock as a studio-grade desktop and mobile timekeeper. Built purely with semantic **HTML5**, modern **CSS3**, and dependency-free **ES6+ JavaScript**, it combines glassmorphic depth, exact SVG trigonometry, and smooth animations with zero external runtime libraries.

---

## 🚀 Features

| Feature | Description |
| :--- | :--- |
| **Precision SVG Chronograph Dials** | Circular progress arcs for **Hours**, **Minutes**, and **Seconds** with inner bezel tick marks (`12` ticks in 12H mode, `24` ticks in 24H mode, and `60` ticks for minutes/seconds). |
| **Luminous Rotating Indicators** | Glowing jewel-style dot markers mathematically anchored to `top: 8.8889%` (`r = 74` in a `180×180` `viewBox`), staying aligned at every screen size. |
| **Drift-Free Synchronization** | Aligns every tick to exact wall-clock second boundaries (`1000 - (Date.now() % 1000)`) instead of fixed `setInterval` drift. |
| **Zero-Glitch Wrap-Around** | Detects unit rollovers (`59 → 0`, `12 → 1`, `23 → 0`) and temporarily disables CSS transitions so rings and dots snap cleanly instead of rewinding backward. |
| **12H / 24H Format Switcher** | Segmented control with automatic `AM/PM` badge visibility, dynamic hour dial ticks, and `localStorage` persistence. |
| **4 Curated Color Themes** | Instant theme switching with adaptive ambient background glows and saved user preference. |
| **Live Date & Timezone Badge** | Displays the localized date via `Intl.DateTimeFormat` alongside the detected system timezone and UTC offset (e.g., `Asia/Kolkata • UTC+5:30`). |
| **Fullscreen Desk-Clock Mode** | Built-in toggle using the browser Fullscreen API (automatically hidden if unsupported by the host browser). |
| **Accessible & Responsive** | Fluid dial sizing with `clamp()`, `tabular-nums` digit stability, `:focus-visible` keyboard rings, and `@media (prefers-reduced-motion: reduce)` support. |

---

## 🎨 Color Themes

Switch palettes anytime from the footer swatch bar. Ambient background glows automatically adapt to match the active theme:

| Theme | `data-theme` | Hours | Minutes | Seconds |
| :--- | :---: | :---: | :---: | :---: |
| **Neon Pulse** *(Default)* | `neon` | `#ff2e7e` | `#ffd60a` | `#00f56b` |
| **Cyber Ocean** | `ocean` | `#38bdf8` | `#818cf8` | `#2dd4bf` |
| **Solar Ember** | `ember` | `#fb7185` | `#fb923c` | `#facc15` |
| **Minimal Frost** | `frost` | `#f8fafc` | `#94a3b8` | `#38bdf8` |

---

## ⚙️ How It Works

```text
  System Clock (Date)
         │
         ├──▶ Single Date() snapshot per tick (prevents hour/min/sec tearing)
         ├──▶ 12H/24H formatting (rawHours % 12 || 12 fixes midnight 00 -> 12 AM)
         ├──▶ SVG Ring Progress (strokeDashoffset = 2πr × (1 - value / max))
         ├──▶ Dot Rotation (rotate((value / max) × 360deg))
         └──▶ Next Tick Scheduled at (1000 - Date.now() % 1000) ms
```

### Technical Highlights

- **Exact SVG Circumference**: Each `.ring-progress` circle uses `r="74"` inside `viewBox="0 0 180 180"`, matching `RING_CIRCUMFERENCE = 2 * Math.PI * 74` (`≈ 464.96`) in [`script.js`](script.js) and `--ring-circumference` in [`style.css`](style.css).
- **Clean Wrap Transitions**: Before setting a rolled-over value, `.no-transition` is applied, style/layout is flushed via `getBoundingClientRect()`, and transitions are restored on the next `requestAnimationFrame`.
- **Safe Storage**: All `localStorage` reads and writes are wrapped in `try/catch` blocks so restricted or private browser environments never throw errors.

---

## 📁 Project Structure

```text
Digital-Clock/
├── index.html   # Semantic structure, SVG chronograph dials, and control dock
├── style.css    # Design tokens, 4 theme palettes, glassmorphism, and responsive CSS
├── script.js    # Drift-free clock engine, ring/dot math, and state persistence
└── README.md    # Project documentation
```

---

## 🛠️ Getting Started

No Node.js build step, bundler, or package installation is required.

### 1. Clone the Repository

```bash
git clone https://github.com/Anand9899/Digital-Clock.git
cd Digital-Clock
```

### 2. Run Locally

- **Quickest way**: Double-click `index.html` to open it in any modern browser.
- **With a local server** (recommended for development):
  - Open the folder in **VS Code** and click **Go Live** using the *Live Server* extension, or
  - Run any static server from the project directory:
    ```bash
    npx serve .
    ```

### 3. Deploy to GitHub Pages *(Optional)*

1. Open your repository on GitHub: **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.

---

## 🧩 Customization

- **Add a new theme**:
  1. Add a `body[data-theme='your-theme']` block in [`style.css`](style.css) defining `--color-hrs`, `--color-mins`, and `--color-secs`.
  2. Add a corresponding `<button class="theme-swatch" data-theme-choice="your-theme">` in [`index.html`](index.html).
  3. Register `'your-theme'` inside `VALID_THEMES` in [`script.js`](script.js).
- **Adjust dial radius**: Keep `r="74"` in [`index.html`](index.html), `--ring-circumference` in [`style.css`](style.css), and `RING_RADIUS` in [`script.js`](script.js) in sync.

---

## 👤 Author

**Anand Kumar Mishra**  
GitHub: [@Anand9899](https://github.com/Anand9899)

---

<div align="center">

If you found this project helpful, consider giving the repository a ⭐ on [GitHub](https://github.com/Anand9899/Digital-Clock)!

</div>
