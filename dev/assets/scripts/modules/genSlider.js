export default function genSlider() {
  const root = document.querySelector("[data-main-carousel]");
  if (!root || root.dataset.inited) return;
  root.dataset.inited = "1";

  const mainEl = root.querySelector("#main-carousel");
  const thumbsEl = root.querySelector("#thumbnails");
  if (!mainEl || !thumbsEl) return;

  const thumbs = new Splide(thumbsEl, {
    fixedWidth: "25%",
    rewind: true,
    pagination: false,
    arrows: false,
    autoplay: true,
    interval: 3000,
    pauseOnHover: true,
    updateOnMove: true,
    breakpoints: { 768: { fixedWidth: "33%" }, 600: { fixedWidth: "50%" } },
  });

  const main = new Splide(mainEl, {
    type: "loop",
    rewind: true,
    pagination: false,
    arrows: true,
  });

  thumbs.on("mounted", () => {
    const thumbLinks = Array.from(
      thumbsEl.querySelectorAll(".general__list-link")
    );

    function updateActiveThumbnail(index) {
      thumbLinks.forEach((link) => link.classList.remove("is-active"));
      if (thumbLinks[index]) thumbLinks[index].classList.add("is-active");
    }

    main.on("mounted", () => updateActiveThumbnail(main.index));
    main.on("move", (newIndex) => updateActiveThumbnail(newIndex));

    thumbLinks.forEach((link, idx) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        main.go(idx);
      });
    });

    main.sync(thumbs);
    main.mount();
  });

  thumbs.mount();
}
