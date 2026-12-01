"use strict";

const appRoot = new URL(self.registration.scope);
const cacheName = "bangkok-rail-offline-v11";
const previousCaches = ["bangkok-rail-offline-v10", "bangkok-rail-offline-v9", "bangkok-rail-offline-v8", "bangkok-rail-offline-v7", "bangkok-rail-offline-v6", "bangkok-rail-offline-v5", "bangkok-rail-offline-v4", "bangkok-rail-offline-v3", "bangkok-rail-offline-v2", "bangkok-rail-offline"];
const pages = [
  { paths: ["", "index", "bangkok-rail-offline"], bundle: "bangkok-rail-offline.html" },
  { paths: ["river", "bangkok-river-offline"], bundle: "bangkok-river-offline.html" },
];

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

async function readCopy(bundle, names) {
  try {
    for (const name of names) {
      const copy = await caches.match(bundle, { cacheName: name });
      if (copy) return copy;
    }
  } catch {
    // Browsers can make Cache Storage unavailable. The online page can still load.
  }
}

function preferSavedPage(request) {
  const { connection, onLine } = self.navigator;
  if (onLine === false || connection?.saveData || request.headers.get("Save-Data") === "on") return true;
  // Safari and browsers that hide the connection type can be using mobile data.
  return connection?.type !== "wifi" && connection?.type !== "ethernet";
}

async function loadPage(request, bundleName) {
  const bundle = new URL(bundleName, appRoot).href;
  const offline = self.navigator.onLine === false;
  if (preferSavedPage(request)) {
    // A live page can replace older bundles while they remain available as an offline fallback.
    const copy = await readCopy(bundle, offline ? [cacheName, ...previousCaches] : [cacheName]);
    if (copy) return copy;
  }

  let response;
  let networkError;
  try {
    response = await fetch(request);
    if (response.status < 500) return response;
  } catch (error) {
    networkError = error;
  }

  const copy = await readCopy(bundle, [cacheName, ...previousCaches]);
  if (copy) return copy;
  if (response) return response;
  throw networkError;
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.mode !== "navigate" || request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== appRoot.origin || !url.pathname.startsWith(appRoot.pathname)) return;
  const path = url.pathname.slice(appRoot.pathname.length).replace(/\.html$/, "");
  const page = pages.find(item => item.paths.includes(path));
  if (!page) return;
  event.respondWith(loadPage(request, page.bundle));
});
