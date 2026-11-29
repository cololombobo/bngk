"use strict";

(() => {
  const toggle = document.getElementById("site-menu-toggle");
  const menu = document.getElementById("site-menu");
  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";
  const setOpen = open => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  };

  toggle.addEventListener("click", () => setOpen(!isOpen()));
  menu.addEventListener("click", event => {
    if (!isOpen() || !event.target.closest("a, button")) return;
    setOpen(false);
    if (menu.contains(document.activeElement) || document.activeElement === document.body) {
      toggle.focus({ preventScroll: true });
    }
  });
  document.addEventListener("pointerdown", event => {
    if (isOpen() && !menu.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (!isOpen() || event.key !== "Escape") return;
    event.stopImmediatePropagation();
    setOpen(false);
    toggle.focus({ preventScroll: true });
  });
  matchMedia("(max-width: 780px), (max-height: 480px) and (pointer: coarse)")
    .addEventListener("change", () => setOpen(false));
})();
