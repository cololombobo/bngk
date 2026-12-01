"use strict";

(() => {
  if (!window.isSecureContext || !("serviceWorker" in navigator) || !("caches" in window)) return;

  const button = document.getElementById("offline-save");
  const status = document.getElementById("offline-status");
  const cacheName = "bangkok-rail-offline-v10";
  const bundles = ["bangkok-rail-offline.html", "bangkok-river-offline.html"]
    .map(name => new URL(name, location.href).href);
  let pending;

  function report(message) {
    if (!status) return;
    status.textContent = message;
    status.hidden = false;
  }

  function showSaved() {
    if (button) button.textContent = "Обновить офлайн-копию";
    report("Карты метро и причалов сохранены. Их можно открыть без интернета.");
  }

  async function fetchBundle(url) {
    const response = await fetch(url, { cache: "reload" });
    const contentType = response.headers.get("content-type");
    if (!response.ok || !response.body || !contentType?.includes("text/html") ||
        (response.url !== url && response.url !== url.replace(/\.html$/, ""))) {
      throw new Error("Offline HTML is unavailable.");
    }
    // Read both documents before replacing a saved copy. A fresh response also removes redirect metadata.
    return new Response(await response.blob(), { headers: { "Content-Type": contentType } });
  }

  async function save(force) {
    if (!force) {
      const [registration, ...copies] = await Promise.all([
        navigator.serviceWorker.getRegistration(),
        ...bundles.map(url => caches.match(url, { cacheName })),
      ]);
      if (registration?.active && copies.every(Boolean)) {
        showSaved();
        return;
      }
    }
    if (navigator.onLine === false) {
      report(force ? "Подключитесь к интернету, чтобы обновить карты." : "Карты сохранятся при подключении к интернету.");
      return;
    }

    report("Сохраняем карты метро и причалов…");
    await navigator.serviceWorker.register("./offline-sw.js");
    const copies = await Promise.all(bundles.map(fetchBundle));
    const cache = await caches.open(cacheName);
    await Promise.all(bundles.map((url, index) => cache.put(url, copies[index])));
    await navigator.serviceWorker.ready;
    showSaved();
  }

  function ensureSaved(force = false) {
    if (pending) return;
    if (button) button.disabled = true;
    pending = save(force)
      .catch(() => report(force
        ? "Не удалось сохранить карты. Попробуйте ещё раз при подключении к интернету."
        : "Пока не удалось сохранить карты. Повторим при следующем подключении или открытии сайта."))
      .finally(() => {
        pending = null;
        if (button) button.disabled = false;
      });
  }

  if (button) {
    button.hidden = false;
    button.addEventListener("click", () => ensureSaved(true));
  }
  window.addEventListener("online", () => ensureSaved());
  if (document.readyState === "complete") ensureSaved();
  else window.addEventListener("load", () => ensureSaved(), { once: true });
})();
