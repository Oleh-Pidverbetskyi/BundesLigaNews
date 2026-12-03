export default function loadMore() {
  jQuery(function ($) {
    const BREAKPOINT = 768;
    const NARROW_BP = 600;

    const $list = $(".clubs__list");
    const $btn = $(".clubs__load-more");
    if (!$list.length || !$btn.length) return;

    const $items = $list.find(".clubs__item");
    const prefersReduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    // === helpers ===
    const getHeaderOffset = () => {
      const v = getComputedStyle(document.documentElement).getPropertyValue(
        "--header-h"
      );
      const n = parseInt(v, 10);
      return Number.isFinite(n) ? n : 72;
    };

    const scrollToTopOf = (el, offset = 0) => {
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({
        top: Math.max(0, y),
        behavior: prefersReduce.matches ? "auto" : "smooth",
      });
    };

    const lockHeight = ($el) => {
      if (!$el || !$el.length) return null;
      const h = $el[0].getBoundingClientRect().height;
      if (h > 0) $el.css("min-height", h + "px");
      return h;
    };

    const unlockHeight = ($el) =>
      $el && $el.length && $el.css("min-height", "");

    // aria/id як у тебе
    if (!$list.attr("id")) {
      $list.attr("id", "clubs-list-" + Math.random().toString(36).slice(2, 8));
    }
    const listId = $list.attr("id");
    $btn.attr({ "aria-controls": listId, "aria-expanded": "false" });

    let expanded = false;
    let userScrolledManually = false; // додаємо флаг

    const isMobile = () =>
      window.matchMedia(`(max-width:${BREAKPOINT}px)`).matches;
    const currentInitial = () =>
      window.matchMedia(`(max-width:${NARROW_BP}px)`).matches ? 4 : 8;

    function updateBtn() {
      if (!isMobile()) return;
      const canToggle = $items.length > currentInitial();
      $btn.toggle(canToggle).prop("disabled", !canToggle);
    }

    function collapse(immediate = false) {
      expanded = false;
      const initial = currentInitial();
      const $extra = $items.slice(initial);

      // повернути фокус на кнопку, якщо був усередині списку
      if (
        document.activeElement &&
        $list.has(document.activeElement).length &&
        typeof $btn.focus === "function"
      ) {
        setTimeout(() => {
          try {
            $btn.focus({ preventScroll: true });
          } catch (_) {
            $btn.focus();
          }
        }, 0);
      }

      $items.slice(0, initial).show();

      if (immediate || prefersReduce.matches) {
        $extra.hide();
        // Якщо це НЕ immediate (тобто користувач натиснув кнопку) - скролимо
        if (!immediate) {
          scrollToTopOf($list[0], getHeaderOffset());
        }
      } else {
        lockHeight($list);
        $extra.stop(true, true).slideUp(220, () => {
          unlockHeight($list);
          // Скролимо тільки після завершення анімації і тільки якщо не immediate
          if (!immediate) {
            scrollToTopOf($list[0], getHeaderOffset());
          }
        });
      }

      $btn.text("load more").attr("aria-expanded", "false");
      updateBtn();
    }

    function expand() {
      expanded = true;
      const initial = currentInitial();
      const $extra = $items.slice(initial);
      if (!$extra.length) return;

      if (prefersReduce.matches) {
        $extra.show();
      } else {
        const $hidden = $extra.filter(":hidden");
        if ($hidden.length) {
          lockHeight($list);
          $hidden.stop(true, true).slideDown(220, () => {
            unlockHeight($list);
          });
        }
      }

      $btn
        .text("show less")
        .attr("aria-expanded", "true")
        .show()
        .prop("disabled", false);
    }

    function applyLayout() {
      if (isMobile()) {
        if (expanded) {
          const initial = currentInitial();
          $items.slice(initial).show();
          $btn
            .text("show less")
            .attr("aria-expanded", "true")
            .show()
            .prop("disabled", false);
        } else {
          // БЕЗ СКРОЛУ при ініціалізації/оновленні сторінки
          const initial = currentInitial();
          const $extra = $items.slice(initial);
          $items.slice(0, initial).show();
          $extra.hide();
          $btn.text("load more").attr("aria-expanded", "false");
          updateBtn();
        }
      } else {
        $items.show();
        expanded = false;
        if ($btn.is(":focus")) $btn.blur();
        $btn.hide().attr("aria-expanded", "false");
        unlockHeight($list);
      }
    }

    // Відстежуємо manual scroll користувача
    let scrollTimer;
    $(window).on("scroll", function () {
      userScrolledManually = true;
      clearTimeout(scrollTimer);
      // Скидаємо флаг через деякий час
      scrollTimer = setTimeout(() => {
        userScrolledManually = false;
      }, 2000);
    });

    $btn.on("click", function (e) {
      e.preventDefault();
      if (!isMobile()) return;
      expanded ? collapse(false) : expand();
    });

    let resizeTimer,
      lastWidth = window.innerWidth,
      lastIsMobile = isMobile();
    $(window).on("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        const currentWidth = window.innerWidth;
        const nowIsMobile = isMobile();
        if (
          Math.abs(currentWidth - lastWidth) >= 10 ||
          nowIsMobile !== lastIsMobile
        ) {
          lastWidth = currentWidth;
          lastIsMobile = nowIsMobile;
          applyLayout();
        }
      }, 150);
    });

    applyLayout();
  });
}
