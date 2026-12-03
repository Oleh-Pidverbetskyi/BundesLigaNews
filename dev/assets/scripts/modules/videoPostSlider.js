export default function videoPostSlider() {
  const root = document.querySelector("[data-video-post-slider]");
  if (!root || root.dataset.inited) return;
  root.dataset.inited = "1";

  const mainEl = root.querySelector("#video-post-carousel");
  const thumbsEl = root.querySelector("#video-post-thumbnails");
  if (!mainEl || !thumbsEl) return;

  // Прев’юшки як навігація
  const thumbs = new Splide(thumbsEl, {
    direction: "ttb",
    height: "100%", // або забезпеч власним CSS висоту батька
    pagination: false,
    arrows: false,
    gap: "16px",
    perPage: 4,
    updateOnMove: true,
    breakpoints: {
      1024: { direction: "ltr", height: "auto", perPage: 3 },
      768: { direction: "ltr", height: "auto", perPage: 2 },
      600: { direction: "ttb", height: "400px", perPage: 2 },
    },
  });

  const main = new Splide(mainEl, {
    type: "loop",
    rewind: true,
    pagination: false,
    arrows: false,
    autoHeight: true,
    cover: true,
    autoplay: true,
    interval: 3000,
    pauseOnHover: true,
  });

  thumbs.on("mounted", () => {
    main.sync(thumbs);
    main.mount();
    root.classList.add("is-initialized");
  });
  thumbs.mount();

  const links = Array.from(
    thumbsEl.querySelectorAll(".video-post-small__link")
  );
  const setActive = (i) => {
    links.forEach((a, idx) =>
      a.classList.toggle("video-post-is-active", idx === i)
    );
  };
  main.on("mounted move", (newIndex) => setActive(newIndex));

  const pauseAllVideos = () => {
    mainEl.querySelectorAll("video").forEach((v) => {
      try {
        v.pause();
      } catch {}
    });
  };
  main.on("mounted move", pauseAllVideos);

  const io = new IntersectionObserver(
    ([e]) => {
      const auto = main.Components?.Autoplay;
      if (auto) e.isIntersecting ? auto.play() : auto.pause();
    },
    { threshold: 0.2 }
  );
  io.observe(root);
}
