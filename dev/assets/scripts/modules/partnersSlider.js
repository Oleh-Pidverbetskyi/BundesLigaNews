export default function partnersSlider() {
  const root = document.querySelector("[data-partners-slider]");
  if (!root || root.dataset.inited) return;

  const partnersSplide = new Splide("#partnres-slider", {
    type: "loop",
    arrows: false,
    pagination: false,
    drag: false,
    autoWidth: true,
    gap: "16px",
    clones: 10,
    easing: "linear",
    speed: 0,
    autoScroll: {
      speed: 2,
      pauseOnHover: false,
      pauseOnFocus: false,
    },
  });

  partnersSplide.mount(window.splide.Extensions);
}
