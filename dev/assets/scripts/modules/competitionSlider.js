export default function competitionSlider() {
  const root = document.querySelector("[data-competition-slider]");
  if (!root || root.dataset.inited) return;

  // шукаємо карусель тільки в межах root
  const rail = root.querySelector("#competition-slider, .splide");
  if (!rail) return;

  root.dataset.inited = "1";

  const slides = rail.querySelectorAll(".splide__slide").length;
  const opts = {
    type: slides > 1 ? "loop" : "slide",
    rewind: slides > 1,
    pagination: false,
    arrows: slides > 1,
    autoplay: slides > 1,
    interval: 3000,
    pauseOnHover: true,
    width: "100%",
  };

  const splide = new Splide(rail, opts);
  splide.on("mounted", () => root.classList.add("is-initialized"));
  splide.mount();

  // Пауза, коли блок не видно (економія CPU)
  const io = new IntersectionObserver(
    ([e]) => {
      const auto = splide.Components?.Autoplay;
      if (!auto) return;
      e.isIntersecting ? auto.play() : auto.pause();
    },
    { threshold: 0.2 }
  );
  io.observe(root);

  // Чисте відключення при HMR (якщо користуєшся Vite)
  if (import.meta?.hot) {
    import.meta.hot.dispose(() => {
      io.disconnect();
      splide.destroy(true);
      root.classList.remove("is-initialized");
      root.removeAttribute("data-inited");
    });
  }
}
