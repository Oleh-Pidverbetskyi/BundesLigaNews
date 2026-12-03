export default function setBreadcrumbsCurrent() {
  const breadcrumbs = document.querySelector(".breadcrumbs");
  if (!breadcrumbs) return;

  const items = breadcrumbs.querySelectorAll(".breadcrumbs__item");
  if (!items.length) return;

  const last = items[items.length - 1];
  if (!last || last.querySelector("a")) return;

  const pathParts = window.location.pathname.split("/").filter(Boolean);
  const file = pathParts[pathParts.length - 1] || "";
  const pageName =
    file === ""
      ? "main"
      : file.endsWith(".html")
      ? file.replace(".html", "")
      : file;

  last.textContent = pageName;
  last.setAttribute("aria-current", "page");
  last.classList.add("breadcrumbs__item--active");
}
