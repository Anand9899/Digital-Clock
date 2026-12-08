'use strict';

(() => {
  // SVG progress circle radius (must match r="74" on .ring-progress in index.html)
  const RING_RADIUS = 74;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

  // localStorage keys and supported theme identifiers
  const FORMAT_STORAGE_KEY = 'clock-format-24h';
  const THEME_STORAGE_KEY = 'clock-theme';
  const VALID_THEMES = new Set(['neon', 'ocean', 'ember', 'frost']);

  // Cache all DOM lookups once at startup to avoid querying every second
  const elements = {
    hours: document.getElementById('hrs'),
    minutes: document.getElementById('mins'),
    seconds: document.getElementById('secs'),
    ampm: document.getElementById('ampm'),
    apWrapper: document.getElementById('ap-wrapper'),
    dateDisplay: document.getElementById('date-display'),
    timezoneDisplay: document.getElementById('timezone-display'),
    formatButtons: document.querySelectorAll('.seg-btn[data-format]'),
    themeButtons: document.querySelectorAll('.theme-swatch[data-theme-choice]'),
    fullscreenToggle: document.getElementById('fullscreen-toggle'),
    fullscreenLabel: document.getElementById('fullscreen-label'),
    rings: {
      hours: document.getElementById('hh'),
      minutes: document.getElementById('mm'),
      seconds: document.getElementById('ss'),
    },
    dots: {
      hours: document.querySelector('.h_dot'),
      minutes: document.querySelector('.m_dot'),
      seconds: document.querySelector('.s_dot'),
    },
  };

  // Reuse a single Intl.DateTimeFormat instance for localized date rendering
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Restore saved user preferences (fallback to 12-hour format and "neon" theme)
  let is24Hour = readStorage(FORMAT_STORAGE_KEY) === 'true';
  let activeTheme = VALID_THEMES.has(readStorage(THEME_STORAGE_KEY))
    ? readStorage(THEME_STORAGE_KEY)
    : 'neon';

  // Track last rendered date to avoid redundant DOM writes on every second tick
  let lastDateText = '';
  let timerId = null;

  // Track previous numeric unit values to detect wrap-around (e.g., 59 -> 0)
  const previousValues = {
    hours: null,
    minutes: null,
    seconds: null,
  };

  /**
   * Safely reads a value from localStorage.
   * @param {string} key
   * @returns {string | null}
   */
  function readStorage(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  /**
   * Safely persists a preference in localStorage (no-op if storage is blocked).
   * @param {string} key
   * @param {string | boolean} value
   */
  function writeStorage(key, value) {
    try {
      localStorage.setItem(key, String(value));
    } catch {
      // Ignore storage errors in restricted contexts (e.g., private browsing policies).
    }
  }

  /**
   * Formats a non-negative integer as a two-digit zero-padded string.
   * @param {number} value
   * @returns {string}
   */
  function padTwo(value) {
    return String(value).padStart(2, '0');
  }

  /**
   * Builds a readable timezone + UTC offset label (e.g., "Asia/Kolkata • UTC+5:30").
   * @param {Date} now
   * @returns {string}
   */
  function formatTimezoneBadge(now) {
    const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
    // getTimezoneOffset() returns minutes behind UTC, so invert sign for standard UTC+X display
    const offsetMinutes = -now.getTimezoneOffset();
    const sign = offsetMinutes >= 0 ? '+' : '-';
    const absMinutes = Math.abs(offsetMinutes);
    const offsetHours = Math.floor(absMinutes / 60);
    const offsetMins = absMinutes % 60;
    const offsetStr = offsetMins
      ? `UTC${sign}${offsetHours}:${padTwo(offsetMins)}`
      : `UTC${sign}${offsetHours}`;

    return `${tzName.replace(/_/g, ' ')} • ${offsetStr}`;
  }

  /**
   * Updates an SVG progress ring and its rotating dot indicator.
   * Temporarily disables CSS transitions on wrap-around ticks (e.g., 59 -> 0)
   * so the ring and dot snap cleanly instead of rewinding backward.
   * @param {'hours' | 'minutes' | 'seconds'} unit
   * @param {number} value
   * @param {number} max
   */
  function updateRing(unit, value, max) {
    const ringEl = elements.rings[unit];
    const dotEl = elements.dots[unit];
    const prevValue = previousValues[unit];
    const wrapped = prevValue !== null && value < prevValue;

    if (wrapped) {
      ringEl.classList.add('no-transition');
      dotEl.classList.add('no-transition');
    }

    const progress = value / max;
    ringEl.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - progress);
    dotEl.style.transform = `rotate(${progress * 360}deg)`;

    if (wrapped) {
      // Force style/layout flush before restoring transitions on the next animation frame
      void ringEl.getBoundingClientRect();
      requestAnimationFrame(() => {
        ringEl.classList.remove('no-transition');
        dotEl.classList.remove('no-transition');
      });
    }

    previousValues[unit] = value;
  }

  /**
   * Synchronizes the 12H/24H segmented toggle, body class, and AM/PM visibility.
   */
  function applyFormatUI() {
    document.body.classList.toggle('is-24h', is24Hour);
    elements.apWrapper.classList.toggle('is-hidden', is24Hour);

    elements.formatButtons.forEach((btn) => {
      const btnIs24 = btn.dataset.format === '24';
      const active = btnIs24 === is24Hour;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  /**
   * Applies the active color theme attribute on <body> and updates swatch states.
   */
  function applyThemeUI() {
    document.body.dataset.theme = activeTheme;

    elements.themeButtons.forEach((btn) => {
      const active = btn.dataset.themeChoice === activeTheme;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  /**
   * Updates the fullscreen button label and accessible name to reflect current state.
   */
  function syncFullscreenUI() {
    const isFullscreen = Boolean(document.fullscreenElement);
    elements.fullscreenLabel.textContent = isFullscreen ? 'Exit' : 'Fullscreen';
    elements.fullscreenToggle.setAttribute(
      'aria-label',
      isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'
    );
  }

  /**
   * Reads the current system time once and updates digits, rings, and date header.
   */
  function updateClock() {
    const now = new Date();
    const rawHours = now.getHours();
    const minutes = now.getMinutes();
    const seconds = now.getSeconds();

    // Convert 0 -> 12 for midnight and 13..23 -> 1..11 in 12-hour mode
    const maxHours = is24Hour ? 24 : 12;
    const displayHours = is24Hour ? rawHours : rawHours % 12 || 12;
    const period = rawHours >= 12 ? 'PM' : 'AM';

    elements.hours.textContent = padTwo(displayHours);
    elements.minutes.textContent = padTwo(minutes);
    elements.seconds.textContent = padTwo(seconds);
    elements.ampm.textContent = period;

    updateRing('hours', displayHours, maxHours);
    updateRing('minutes', minutes, 60);
    updateRing('seconds', seconds, 60);

    // Only refresh date and timezone text when the calendar day rolls over (or on first run)
    const formattedDate = dateFormatter.format(now);
    if (formattedDate !== lastDateText) {
      elements.dateDisplay.textContent = formattedDate;
      elements.timezoneDisplay.textContent = formatTimezoneBadge(now);
      lastDateText = formattedDate;
    }
  }

  /**
   * Aligns the next tick to the exact start of the upcoming wall-clock second
   * so the clock stays accurate without cumulative setInterval drift.
   */
  function scheduleNextTick() {
    clearTimeout(timerId);
    const delay = 1000 - (Date.now() % 1000);
    timerId = setTimeout(() => {
      updateClock();
      scheduleNextTick();
    }, delay);
  }

  // Event listener: 12H / 24H format toggle
  elements.formatButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextIs24 = btn.dataset.format === '24';
      if (nextIs24 === is24Hour) return;

      is24Hour = nextIs24;
      writeStorage(FORMAT_STORAGE_KEY, is24Hour);
      previousValues.hours = null; // Allow smooth transition to the new hour scale
      applyFormatUI();
      updateClock();
    });
  });

  // Event listener: Color theme swatches
  elements.themeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTheme = btn.dataset.themeChoice;
      if (!VALID_THEMES.has(nextTheme) || nextTheme === activeTheme) return;

      activeTheme = nextTheme;
      writeStorage(THEME_STORAGE_KEY, activeTheme);
      applyThemeUI();
    });
  });

  // Event listener: Fullscreen mode (hide button if browser restricts Fullscreen API)
  if (!document.fullscreenEnabled) {
    elements.fullscreenToggle.hidden = true;
  } else {
    elements.fullscreenToggle.addEventListener('click', async () => {
      try {
        if (!document.fullscreenElement) {
          await document.documentElement.requestFullscreen();
        } else {
          await document.exitFullscreen();
        }
      } catch {
        // Ignore browser-blocked fullscreen requests.
      }
    });

    document.addEventListener('fullscreenchange', syncFullscreenUI);
  }

  // Initialize UI state and render immediately without waiting 1 second
  applyThemeUI();
  applyFormatUI();
  syncFullscreenUI();
  updateClock();
  scheduleNextTick();
})();
