export default function setActiveNavigation() {
  const ACTIVE = "navigation__link--active"; // класс активной ссылки (здесь должен быть ваш класс)
  const PAGES_PREFIX_RE = /^\/pages\//i;

  const normalize = (rawHref) => {
    let path;
    try {
      path = new URL(rawHref, window.location.origin).pathname;
    } catch {
      path = rawHref || "/";
    }
    path = path.split("#")[0].split("?")[0];

    path = path.replace(PAGES_PREFIX_RE, "/");

// главная: /index.html или /main.html или можем добавить другую(которая у вас главная)/
    path = path.replace(/\/(index|main|home)\.html$/i, "/");

    path = path.replace(/\.html$/i, "");

    if (path !== "/" && path.endsWith("/")) path = path.slice(0, -1);

    if (!path.startsWith("/")) path = "/" + path;

    return path || "/";
  };

  const current = normalize(window.location.pathname);

  const links = document.querySelectorAll(
    ".navigation .navigation__link, .navigation-mobile .navigation__link"
  );

  links.forEach((link) => link.classList.remove(ACTIVE));

  links.forEach((link) => {
    const href = link.getAttribute("href");
    if (!href) return;

    let url;
    try {
      url = new URL(href, window.location.origin);
      if (url.origin !== window.location.origin) return;
    } catch {
      return;
    }

    const linkPath = normalize(href);
    if (linkPath === current) {
      link.classList.add(ACTIVE);
    }
  });
}
