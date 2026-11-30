"use strict";

(() => {
  const toggle = document.getElementById("site-menu-toggle");
  const menu = document.getElementById("site-menu");
  const actions = document.getElementById("site-menu-actions");
  const compact = matchMedia("(max-width: 780px), (max-height: 480px) and (pointer: coarse)");
  const setOpen = open => {
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  };

  function placeActions() {
    const focused = document.activeElement;
    const focusInMenu = menu.contains(focused) || actions.contains(focused);
    setOpen(false);
    if (compact.matches) menu.prepend(actions);
    else toggle.before(actions);
    if (focusInMenu) {
      const target = !compact.matches && actions.contains(focused) ? focused : toggle;
      target.focus({ preventScroll: true });
    }
  }

  toggle.addEventListener("click", () => setOpen(menu.hidden));
  menu.addEventListener("click", event => {
    if (!event.target.closest("a, button")) return;
    setOpen(false);
    if (menu.contains(document.activeElement) || document.activeElement === document.body) {
      toggle.focus({ preventScroll: true });
    }
  });
  document.addEventListener("pointerdown", event => {
    if (!menu.hidden && !menu.contains(event.target) && !toggle.contains(event.target)) setOpen(false);
  });
  document.addEventListener("keydown", event => {
    if (menu.hidden || event.key !== "Escape") return;
    event.stopImmediatePropagation();
    setOpen(false);
    toggle.focus({ preventScroll: true });
  });
  placeActions();
  compact.addEventListener("change", placeActions);
})();
