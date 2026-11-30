"use strict";

(() => {
  const themes = new Map([
    ["classic", "Классическая"],
    ["pink", "Розовая"],
    ["mono", "Чёрно-белая"],
    ["sunset", "Неоновый закат"],
  ]);
  const storageKey = "bangkok-rail-theme";
  const root = document.documentElement;
  const browserColor = document.querySelector('meta[name="theme-color"]');

  function applyTheme(value) {
    const theme = themes.has(value) ? value : "classic";
    if (root.dataset.theme === theme) return;
    root.dataset.theme = theme;
    browserColor.content = getComputedStyle(root).getPropertyValue("--paper").trim();
    document.dispatchEvent(new Event("bangkok-themechange"));
  }

  function restoreTheme() {
    try {
      applyTheme(localStorage.getItem(storageKey));
    } catch {
      if (!root.dataset.theme) applyTheme("classic");
    }
  }

  restoreTheme();
  document.addEventListener("DOMContentLoaded", () => {
    const picker = document.getElementById("theme-picker");
    for (const [theme, label] of themes) {
      picker.insertAdjacentHTML("beforeend", `<label class="theme-option">
        <span class="theme-swatch" data-palette="${theme}" aria-hidden="true"></span>
        <span>${label}</span>
        <input type="radio" name="site-theme" value="${theme}">
      </label>`);
    }
    const options = picker.querySelectorAll('input[name="site-theme"]');
    const updateSelection = () => {
      for (const option of options) option.checked = option.value === root.dataset.theme;
    };
    updateSelection();
    document.addEventListener("bangkok-themechange", updateSelection);
    picker.addEventListener("change", event => {
      const value = event.target.value;
      applyTheme(value);
      try {
        localStorage.setItem(storageKey, value);
      } catch {
        // The selected theme still applies when storage is unavailable.
      }
    });
  });
  window.addEventListener("storage", event => {
    if (event.key === storageKey || event.key === null) restoreTheme();
  });
  window.addEventListener("pageshow", event => {
    if (event.persisted) restoreTheme();
  });
})();
