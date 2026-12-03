/**
 * try.js - Schedule Pagination Module
 * Complete version with team filtering and season handler
 */

// Utility functions
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const $ = (sel, root = document) => root.querySelector(sel);
const safeText = (v) => (v == null ? "" : String(v));

const prefersReduce = window.matchMedia
  ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
  : false;

// Animation helper
function swapListWithFade(listEl, updateFn) {
  if (!listEl || prefersReduce) return updateFn();

  if (!listEl.__hasFade) {
    listEl.style.transition = "opacity 180ms ease";
    listEl.__hasFade = true;
  }

  const wrapper = listEl.parentElement;
  const prevH = wrapper?.getBoundingClientRect().height;

  return new Promise((resolve) => {
    const doUpdate = () => {
      updateFn();
      requestAnimationFrame(() => {
        listEl.style.opacity = "1";
        if (wrapper) wrapper.style.minHeight = "";
        resolve();
      });
    };

    const startOpacity = getComputedStyle(listEl).opacity;
    if (Number(startOpacity) <= 0.01) {
      doUpdate();
      return;
    }

    if (wrapper && prevH) wrapper.style.minHeight = `${prevH}px`;

    const onEnd = () => {
      listEl.removeEventListener("transitionend", onEnd);
      doUpdate();
    };

    listEl.addEventListener("transitionend", onEnd, { once: true });
    requestAnimationFrame(() => {
      listEl.style.opacity = "0";
    });
  });
}

// Build match item HTML
function buildMatchItem(match) {
  const li = document.createElement("li");
  li.className = "team-descr-results__iteam";

  // Date section
  if (
    match.date &&
    (match.date.weekday || match.date.date || match.date.time)
  ) {
    const dateWrap = document.createElement("div");
    dateWrap.className = "team-descr-results__date";

    const inner = document.createElement("div");
    inner.className = "schedule-date-wrap";

    const day = document.createElement("span");
    day.className = "team-descr-results__day reset-span";
    day.textContent = safeText(match.date.weekday || "");

    const month = document.createElement("span");
    month.className = "team-descr-results__month reset-span";
    month.textContent = safeText(match.date.date || "");

    inner.append(day, month);

    const time = document.createElement("span");
    time.className = "schedule-time";
    time.textContent = safeText(match.date.time || "");

    dateWrap.append(inner, time);
    li.appendChild(dateWrap);
  }

  const a = document.createElement("a");
  a.className = "team-descr-results__link schedule__link-new";
  a.href = match.href || "#";

  // Home team
  const home = document.createElement("div");
  home.className =
    "team-descr-results__link-team team-descr-results__link-team-end";
  const homeName = document.createElement("span");
  homeName.className = "team-descr-results__link-team-name results-team1";
  homeName.textContent = safeText(match.home?.name);
  const homeImg = document.createElement("img");
  homeImg.className = "team-descr-results__link-team-logo";
  if (match.home?.logo) homeImg.src = match.home.logo;
  homeImg.alt = `${safeText(match.home?.name)} logo`;
  home.append(homeName, homeImg);

  // Score section
  const score = document.createElement("div");
  score.className = "team-descr-results__link-score";
  const left = document.createElement("div");
  left.className = "team-descr-results__link-score-item";
  const leftAbbr = document.createElement("span");
  leftAbbr.className = "team-descr-results__link-score-item-text reset-span";
  leftAbbr.textContent = safeText(match.home?.abbr);
  const leftNum = document.createElement("span");
  leftNum.className = "team-descr-results__link-score-item-number reset-span";
  left.append(leftAbbr, leftNum);

  const right = document.createElement("div");
  right.className = "team-descr-results__link-score-item";
  const rightAbbr = document.createElement("span");
  rightAbbr.className = "team-descr-results__link-score-item-text reset-span";
  rightAbbr.textContent = safeText(match.away?.abbr);
  const rightNum = document.createElement("span");
  rightNum.className = "team-descr-results__link-score-item-number reset-span";
  rightNum.textContent =
    match.away?.score != null ? String(match.away.score) : "";
  right.append(rightAbbr, rightNum);
  score.append(left, right);

  // Away team
  const away = document.createElement("div");
  away.className = "team-descr-results__link-team";
  const awayImg = document.createElement("img");
  awayImg.className = "team-descr-results__link-team-logo";
  if (match.away?.logo) awayImg.src = match.away.logo;
  awayImg.alt = `${safeText(match.away?.name)} logo`;
  const awayName = document.createElement("span");
  awayName.className = "team-descr-results__link-team-name";
  awayName.textContent = safeText(match.away?.name);
  away.append(awayImg, awayName);

  // CTA
  const ctaWrap = document.createElement("div");
  ctaWrap.className = "schedule-ticket";
  const cta = document.createElement("span");
  cta.className = "schedule-ticket__text";
  cta.textContent = safeText(match.cta || "watch live");
  ctaWrap.appendChild(cta);

  a.append(home, score, away, ctaWrap);
  li.appendChild(a);
  return li;
}

// Filter matches by selected team
function filterMatchesByTeam(matches, selectedClub) {
  if (!selectedClub || selectedClub === "all") {
    return matches; // Show all matches
  }

  // Team mapping for filtering
  const teamMapping = {
    bayern: ["FC Bayern München", "fcb"],
    dortmund: ["Borussia Dortmund", "bvb"],
    leipzig: ["RB Leipzig", "gbl"],
    leverkusen: ["Bayer 04 Leverkusen", "b04"],
    frankfurt: ["Eintracht Frankfurt", "sge"],
    wolfsburg: ["VfL Wolfsburg", "wob"],
    stuttgart: ["VfB Stuttgart", "vfb"],
    stpauli: ["FC St. Pauli", "stp"],
    mainz: ["FSV Mainz 05", "mo5"],
    union: ["1. FC Union Berlin", "fcu"],
    freiburg: ["SC Freiburg", "scf"],
    hoffenheim: ["TSG Hoffenheim", "TSG 1899 Hoffenheim", "tsg"],
    augsburg: ["FC Augsburg", "fca"],
    bochum: ["VfL Bochum 1848", "boc"],
    bremen: ["SV Werder Bremen", "svw"],
    gladbach: ["Borussia Mönchengladbach", "bmg"],
    heidenheim: ["1. FC Heidenheim 1846", "fch"],
    kiel: ["Holstein Kiel", "lsv"],
  };

  const teamIdentifiers = teamMapping[selectedClub];

  if (!teamIdentifiers) {
    console.warn("No team mapping found for:", selectedClub);
    return matches;
  }

  const filtered = matches.filter((match) => {
    const homeName = match.home?.name || "";
    const awayName = match.away?.name || "";
    const homeAbbr = match.home?.abbr || "";
    const awayAbbr = match.away?.abbr || "";

    const matchFound = teamIdentifiers.some((identifier) => {
      const id = identifier.toLowerCase();
      const homeMatch =
        homeName.toLowerCase().includes(id) || homeAbbr.toLowerCase() === id;
      const awayMatch =
        awayName.toLowerCase().includes(id) || awayAbbr.toLowerCase() === id;

      if (homeMatch || awayMatch) {
        return true;
      }
      return false;
    });

    return matchFound;
  });

  return filtered;
}

// Update dropdown values
function updateDropdowns(state) {
  const matchdaySelect = $("#matchday", state.container);
  if (matchdaySelect) {
    matchdaySelect.value = state.current;
  }
}

// Render matchday content
function renderMatchday(state) {
  const { container, listEl, titleEl, subtitleEl, data } = state;
  const md = state.current;
  const mdData = data.matchdays[String(md)];
  if (!mdData) return;

  titleEl.textContent = `Matchday ${md}`;
  subtitleEl.textContent = `Season ${data.season}`;

  const prevBtn = $("#md-prev", container);
  const nextBtn = $("#md-next", container);
  if (prevBtn) {
    prevBtn.textContent = `match day ${md - 1}`;
    prevBtn.classList.toggle("is-disabled", md <= state.min);
  }
  if (nextBtn) {
    nextBtn.innerHTML = `match day ${md + 1} `;
    nextBtn.classList.toggle("is-disabled", md >= state.max);
  }

  const fillList = () => {
    listEl.innerHTML = "";

    // Apply team filter
    const allMatches = mdData.matches || [];
    const filteredMatches = filterMatchesByTeam(allMatches, state.selectedClub);

    if (
      filteredMatches.length === 0 &&
      state.selectedClub &&
      state.selectedClub !== "all"
    ) {
      // Show "no matches" message when filtered team has no games
      const li = document.createElement("li");
      li.className = "no-matches-message";
      li.innerHTML = `
        <div style="text-align: center; padding: 40px 20px; color: #666; font-style: italic;">
          No matches found for the selected team in Matchday ${md}
        </div>
      `;
      listEl.appendChild(li);
    } else {
      const frag = document.createDocumentFragment();
      filteredMatches.forEach((m) => frag.appendChild(buildMatchItem(m)));
      listEl.appendChild(frag);
    }
  };

  if (state.didInitialRender) {
    swapListWithFade(listEl, fillList);
  } else {
    listEl.style.opacity = "1";
    fillList();
    state.didInitialRender = true;
  }

  updateDropdowns(state);
}

// URL parsing
function readMdFromURL() {
  const hash = window.location.hash || "";
  const m1 = hash.match(/md-(\d+)/i);
  if (m1) return Number(m1[1]);
  const params = new URLSearchParams(window.location.search);
  const m2 = params.get("md");
  if (m2) return Number(m2);
  return null;
}

// Setup dropdown event handlers
function setupDropdownHandlers(state, goToFn) {
  const { container, data } = state;

  const seasonSelect = $("#season", container);
  const matchdaySelect = $("#matchday", container);
  const clubsSelect = $("#clubs", container);

  // Season handler
  if (seasonSelect) {
    seasonSelect.addEventListener("change", (e) => {
      const newSeason = e.target.value;

      // Update season in state and UI
      state.data.season = newSeason;

      // Update subtitle immediately
      const subtitleEl = $(".schedule__subtitle", container);
      if (subtitleEl) {
        subtitleEl.textContent = `Season ${newSeason}`;
      }
    });
  }

  // Matchday handler
  if (matchdaySelect) {
    // Populate matchday options based on available data
    const mdKeys = Object.keys(data.matchdays)
      .map(Number)
      .filter((n) => !Number.isNaN(n))
      .sort((a, b) => a - b);
    matchdaySelect.innerHTML = "";
    mdKeys.forEach((md) => {
      const option = document.createElement("option");
      option.value = md;
      option.textContent = `Matchday ${md}`;
      matchdaySelect.appendChild(option);
    });

    matchdaySelect.addEventListener("change", (e) => {
      const matchday = parseInt(e.target.value);
      goToFn(matchday);
    });
  }

  // Clubs filter handler
  if (clubsSelect) {
    clubsSelect.addEventListener("change", (e) => {
      const selectedClub = e.target.value;

      // Set the filter in state
      state.selectedClub = selectedClub;

      // Re-render current matchday with filter applied
      renderMatchday(state);
    });
  }
}

// Main function that gets exported
const setupSchedulePagination = (opts) => {
  const container = typeof opts.root === "string" ? $(opts.root) : opts.root;
  if (!container) {
    console.warn("schedulePagination: container not found");
    return {};
  }

  const titleEl = $(".schedule__title", container);
  const subtitleEl = $(".schedule__subtitle", container);
  const listEl = $(".schedule__list-new", container);

  const input = opts.data || {};
  const matchdays = input.matchdays || {};
  const mdKeys = Object.keys(matchdays)
    .map(Number)
    .filter((n) => !Number.isNaN(n))
    .sort((a, b) => a - b);
  const min = mdKeys[0] ?? 15;
  const max = mdKeys[mdKeys.length - 1] ?? min;

  let initialMd = readMdFromURL() || opts.initial || min;
  initialMd = clamp(initialMd, min, max);

  const state = {
    container,
    titleEl,
    subtitleEl,
    listEl,
    data: { season: input.season || "", matchdays },
    min,
    max,
    current: initialMd,
    didInitialRender: false,
    selectedClub: "all",
  };

  const goTo = (md) => {
    state.current = clamp(md, state.min, state.max);
    const url = new URL(window.location.href);
    url.hash = `md-${state.current}`;
    history.replaceState({}, "", url);
    renderMatchday(state);
  };

  const prevBtn = $("#md-prev", container);
  const nextBtn = $("#md-next", container);

  prevBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    if (state.current <= state.min) return;
    goTo(state.current - 1);
  });

  nextBtn?.addEventListener("click", (e) => {
    e.preventDefault();
    if (state.current >= state.max) return;
    goTo(state.current + 1);
  });

  // Keyboard navigation
  container.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft" && state.current > state.min) {
      e.preventDefault();
      goTo(state.current - 1);
    } else if (e.key === "ArrowRight" && state.current < state.max) {
      e.preventDefault();
      goTo(state.current + 1);
    }
  });

  // Hash change handling
  window.addEventListener("hashchange", () => {
    const md = readMdFromURL();
    if (md && md !== state.current) goTo(md);
  });

  // Setup dropdown handlers
  setupDropdownHandlers(state, goTo);

  // Initial render
  renderMatchday(state);

  return {
    goTo,
    get current() {
      return state.current;
    },
    get min() {
      return state.min;
    },
    get max() {
      return state.max;
    },
    updateData: (nextData) => {
      state.data = {
        season: nextData.season || state.data.season,
        matchdays: nextData.matchdays || state.data.matchdays,
      };
      const keys = Object.keys(state.data.matchdays)
        .map(Number)
        .filter((n) => !Number.isNaN(n))
        .sort((a, b) => a - b);
      state.min = keys[0] ?? 1;
      state.max = keys[keys.length - 1] ?? state.min;
      state.current = clamp(state.current, state.min, state.max);
      renderMatchday(state);
    },
  };
};

export default setupSchedulePagination;
