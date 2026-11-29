"use strict";

const appRoot = new URL(self.registration.scope);
const cacheName = "bangkok-rail-offline-v2";
const previousCache = "bangkok-rail-offline";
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

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.mode !== "navigate" || request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== appRoot.origin || !url.pathname.startsWith(appRoot.pathname)) return;
  const path = url.pathname.slice(appRoot.pathname.length).replace(/\.html$/, "");
  const page = pages.find(item => item.paths.includes(path));
  if (!page) return;
  event.respondWith(fetch(request).catch(async error => {
    const bundle = new URL(page.bundle, appRoot).href;
    const copy = await caches.match(bundle, { cacheName }) ?? await caches.match(bundle, { cacheName: previousCache });
    if (copy) return copy;
    throw error;
  }));
});
