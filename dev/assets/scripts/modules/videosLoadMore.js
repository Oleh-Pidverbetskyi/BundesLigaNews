export default function videosLoadMore() {
  const BREAKPOINT = 768;
  const STEP = 3;

  const list = document.getElementById("videos__list");
  const btn = document.getElementById("videos-more");
  if (!list || !btn) return;

  const items = Array.from(list.querySelectorAll(".videos__item"));
  const mql = window.matchMedia(`(min-width:${BREAKPOINT}px)`);
  const getInitial = () => (mql.matches ? 9 : 6);

  let visible = getInitial();

  function setBtnState() {
    const done = visible >= items.length;
    if (done) {
      btn.classList.add("is-done");
      btn.setAttribute("aria-disabled", "true");
      btn.disabled = true;
      // якщо треба повністю сховати — розкоментуй:
      // requestAnimationFrame(() => btn.classList.add("fade-out"));
    } else {
      btn.classList.remove("is-done", "fade-out");
      btn.removeAttribute("aria-disabled");
      btn.disabled = false;
    }
    btn.setAttribute("aria-expanded", String(!done));
  }

  function hideAllFrom(index) {
    for (let i = index; i < items.length; i++) {
      items[i].classList.add("is-hidden");
    }
  }

  function revealRange(from, to, withAnim = true) {
    for (let i = from; i < to; i++) {
      const li = items[i];
      if (!li) break;

      li.classList.remove("is-hidden");

      if (withAnim) {
        li.classList.add("reveal");
        requestAnimationFrame(() => {
          li.classList.add("show");
          const cleanup = () => {
            li.classList.remove("reveal", "show");
            li.removeEventListener("transitionend", cleanup);
          };
          li.addEventListener("transitionend", cleanup, { once: true });
        });
      }
    }
  }

  revealRange(0, Math.min(visible, items.length), false);
  hideAllFrom(visible);
  setBtnState();

  // click: +3
  btn.addEventListener("click", () => {
    const from = visible;
    visible = Math.min(visible + STEP, items.length);
    revealRange(from, visible, true);
    setBtnState();
  });

  mql.addEventListener("change", () => {
    const baseline = getInitial();
    if (visible < baseline) {
      const from = visible;
      visible = Math.min(baseline, items.length);
      revealRange(from, visible, true);
      setBtnState();
    }
  });
}
