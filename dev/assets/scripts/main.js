"use strict";

function when(selectorOrTest, importer, runner) {
  const ok =
    typeof selectorOrTest === "function"
      ? selectorOrTest()
      : document.querySelector(selectorOrTest);

  if (!ok) return;

  importer()
    .then((m) => (runner ? runner(m) : m.default?.()))
    .catch((e) => console.error("[feature load error]", e));
}

function init() {
  when("[data-burger], .navigation-mobile", () =>
    import("./modules/burgerMenu.js")
  );
  when("[data-navigation-active]", () =>
    import("./modules/setActiveNavigation.js")
  );

  when("[data-breadcrumbs-current], .breadcrumbs", () =>
    import("./modules/setBreadcrumbsCurrent.js")
  );
  when("[data-main-carousel]", () => import("./modules/genSlider.js"));

  when(".competition-slider, [data-competition-slider]", () =>
    import("./modules/competitionSlider.js")
  );

  when("[data-load-more]", () => import("./modules/loadMore.js"));

  when(".partners-slider, [data-partners-slider]", () =>
    import("./modules/partnersSlider.js")
  );

  when("[data-news-load-more]", () => import("./modules/newsLoadMore.js"));

  when("[data-videos-load-more]", () => import("./modules/videosLoadMore.js"));

  when(" [data-video-post-slider]", () =>
    import("./modules/videoPostSlider.js")
  );
  when(" [data-cups-slider]", () => import("./modules/trophySlider.js"));

  when("#matchday-root", async () => {
    try {
      const moduleImport = await import("./modules/schedulePagination.js");
      const dataImport = await import("./data/schedule/md-15-16-17.js");

      const setupSchedulePagination = moduleImport.default;
      const data = dataImport.data;

      if (setupSchedulePagination && data) {
        setupSchedulePagination({
          root: "#matchday-root",
          data,
          initial: 16,
        });
        return true;
      }
      return false;
    } catch (error) {
      return false;
    }
  });

  when(".review-stats-container", () =>
    import("./modules/reviewsStatsVisualizer.js")
  );
}

// DOM ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init, { once: true });
} else {
  init();
}
