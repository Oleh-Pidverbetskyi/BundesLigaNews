export default function nextMatchesSlider() {
  const root = document.querySelector("[data-cups-slider]");
  if (!root || root.dataset.inited) return;

  const nextMatchesSlider = new Splide("#cups-slider", {
    type: "slide",
    rewind: true,
    pagination: false,
    arrows: true,
    pauseOnHover: true,
    perPage: 4,
    gap: "16px",

    breakpoints: {
      1200: {
        perPage: 3,
      },
      992: {
        perPage: 2,
      },
      768: {
        gap: "8px",
        perPage: 2,
      },
      500: {
        perPage: 1,
      },
    },
  });

  nextMatchesSlider.mount();
}
