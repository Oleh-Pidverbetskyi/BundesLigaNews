class ReviewStatsVisualizer {
  constructor(containerSelector = ".review-stats-container") {
    this.container = document.querySelector(containerSelector);
    if (!this.container) {
      console.warn("Review stats container not found");
      return;
    }

    this.hasAnimated = false;
    this.init();
  }

  init() {
    // Створюємо observer
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !this.hasAnimated) {
            this.animateStats();
            this.hasAnimated = true;
          }
        });
      },
      {
        threshold: 0.2,
      }
    );

    observer.observe(this.container);
  }

  animateStats() {
    const statsItems = this.container.querySelectorAll(".review-stats-box");
    statsItems.forEach((item) => this.processStatsItem(item));
  }

  processStatsItem(item) {
    const team1Value = item.querySelector(".review-stats__row-point-team1");
    const team2Value = item.querySelector(".review-stats__row-point-team2");
    const team1Bar = item.querySelector(".review-stats__row-bar-team1");
    const team2Bar = item.querySelector(".review-stats__row-bar-team2");

    if (!team1Value || !team2Value || !team1Bar || !team2Bar) {
      console.warn("Missing required elements in stats item");
      return;
    }

    const value1 = this.parseNumber(team1Value.textContent);
    const value2 = this.parseNumber(team2Value.textContent);

    if (value1 === null || value2 === null) {
      console.warn("Invalid number values");
      return;
    }

    const { team1Percent, team2Percent } = this.calculatePercentages(
      value1,
      value2
    );

    this.addProgressAnimation(team1Bar, team1Percent, true);
    this.addProgressAnimation(team2Bar, team2Percent, false);

    this.addTooltip(team1Bar, `${team1Percent}%`);
    this.addTooltip(team2Bar, `${team2Percent}%`);
  }

  parseNumber(text) {
    if (!text) return null;

    const match = text.match(/(\d+(?:\.\d+)?)/);
    return match ? parseFloat(match[1]) : null;
  }

  calculatePercentages(value1, value2) {
    const total = value1 + value2;
    if (total === 0) return { team1Percent: 0, team2Percent: 0 };

    return {
      team1Percent: Math.round((value1 / total) * 100 * 100) / 100,
      team2Percent: Math.round((value2 / total) * 100 * 100) / 100,
    };
  }

  addProgressAnimation(element, targetWidth, isTeam1 = false) {
    element.style.width = "0%";
    element.style.transition = "width 0.8s ease-out";

    if (isTeam1) {
      element.style.transformOrigin = "left center";
    } else {
      element.style.transformOrigin = "right center";
      element.style.marginLeft = "auto";
    }

    requestAnimationFrame(() => {
      setTimeout(() => {
        element.style.width = `${targetWidth}%`;
      }, 100);
    });
  }

  addTooltip(element, text) {
    element.title = text;
    element.style.cursor = "help";
  }

  updateStats(newData) {
    if (!Array.isArray(newData)) return;

    const statsItems = this.container.querySelectorAll(".review-stats-box");

    newData.forEach((data, index) => {
      if (index >= statsItems.length) return;

      const item = statsItems[index];
      const team1Value = item.querySelector(".review-stats__row-point-team1");
      const team2Value = item.querySelector(".review-stats__row-point-team2");
      const indicator = item.querySelector(".review-stats_-title");

      if (data.team1 !== undefined) team1Value.textContent = data.team1;
      if (data.team2 !== undefined) team2Value.textContent = data.team2;
      if (data.label) indicator.textContent = data.label;

      this.processStatsItem(item);
    });
  }
}

export default function initReviewStats() {
  return new ReviewStatsVisualizer();
}

// if (typeof window !== "undefined") {
//   window.ReviewStatsVisualizer = ReviewStatsVisualizer;

//   document.addEventListener("DOMContentLoaded", function () {
//     new ReviewStatsVisualizer();
//   });
// }
