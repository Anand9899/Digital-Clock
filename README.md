# Digital Clock

A modern, responsive **Chronograph Digital Clock** built with vanilla **HTML5**, **CSS3**, and **JavaScript**. Features glassmorphic styling, SVG progress rings with precision dial ticks, luminous rotating indicator dots, customizable color themes, 12/24-hour switching, live timezone detection, and fullscreen desk-clock mode.

---

## Features

- **Precision SVG Chronograph Dials**: Circular progress rings for **Hours**, **Minutes**, and **Seconds** with inner dial tick marks (`12` ticks in 12H mode, `24` ticks in 24H mode, and `60` ticks for minutes/seconds).
- **Luminous Rotating Indicators**: Glowing dot markers stay aligned to each progress ring at every viewport size.
- **Drift-Free Synchronization**: Aligns ticks to exact wall-clock second boundaries (`1000 - (Date.now() % 1000)`) and prevents backward rewind animations when values wrap (`59 → 0`).
- **12H / 24H Format Toggle**: Segmented switch with automatic AM/PM badge visibility and `localStorage` persistence.
- **4 Curated Color Themes**:
  - **Neon Pulse** (`neon`) — Rose, Gold, Emerald *(default)*
  - **Cyber Ocean** (`ocean`) — Sky Blue, Indigo, Teal
  - **Solar Ember** (`ember`) — Coral, Amber, Yellow
  - **Minimal Frost** (`frost`) — Slate White, Silver, Cyan
- **Live Date & Timezone Badge**: Displays the localized date and detected system timezone with UTC offset (e.g., `Asia/Kolkata • UTC+5:30`).
- **Fullscreen Desk-Clock Mode**: Built-in toggle using the browser Fullscreen API.
- **Accessible & Responsive**: Fluid sizing across desktop and mobile viewports, `tabular-nums` digit stability, keyboard `:focus-visible` outlines, and `@media (prefers-reduced-motion: reduce)` support.

---

## Project Structure

```text
Clock/
├── index.html   # Semantic structure, SVG dials, and footer controls
├── style.css    # Glassmorphic styling, theme tokens, and responsive layout
├── script.js    # Time sync, ring/dot animations, theme & format persistence
└── README.md    # Project documentation
```

---

## Tech Stack

- **HTML5** — Semantic landmarks (`<main>`, `<header>`, `<section>`, `<footer>`) and ARIA attributes
- **CSS3** — CSS custom properties (`:root`), `backdrop-filter` glassmorphism, Flexbox, SVG `stroke-dasharray` / `stroke-dashoffset`
- **JavaScript (ES6+)** — `Intl.DateTimeFormat`, `localStorage`, `requestAnimationFrame`, and the Fullscreen API (zero external JS dependencies)

---

## Getting Started

No build tools or package installation are required.

1. Clone or download the repository:
   ```bash
   git clone https://github.com/Anand9899/Digital-Clock.git
   cd Digital-Clock
   ```
2. Open `index.html` directly in any modern web browser, or serve it with a local static server (such as VS Code Live Server).

---

## Customization

- **Add or edit themes**: Update the CSS custom properties (`--color-hrs`, `--color-mins`, `--color-secs`) under `body[data-theme='...']` in [`style.css`](style.css).
- **Adjust ring geometry**: Update `r="74"` in [`index.html`](index.html), `--ring-circumference` in [`style.css`](style.css), and `RING_RADIUS` in [`script.js`](script.js) to keep progress calculations synchronized.
