import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { createContext, runInContext } from "node:vm";

function loadScripts(context, ...names) {
  for (const name of names) {
    const filename = new URL(`../dist/${name}.js`, import.meta.url);
    runInContext(readFileSync(filename, "utf8"), context, { filename: filename.pathname });
  }
}

const app = createContext({ window: {}, localStorage: { getItem: () => null } });
loadScripts(app, "data", "river-data", "river-geography", "routing", "places-data", "places", "walking", "outing");
const { BangkokRail: rail, BangkokOutings: outings, BangkokPlaces: places, BangkokWalking: walking } = app.window;

test("rail routes treat walks before boarding and after alighting as walks", () => {
  const fewest = rail.findRoute("YL01", "PK01", { criterion: "fewest-transfers" });
  assert.equal(fewest.minutes, 49);
  assert.equal(fewest.transfers, 1);
  assert.deepEqual(Array.from(fewest.legs.filter(leg => leg.type === "transfer"), leg => leg.changesTrain),
    [false, true, false]);

  for (const [from, to] of [["BL21", "E4"], ["E4", "BL21"]]) {
    const route = rail.findRoute(from, to);
    assert.equal(route.minutes, 11);
    assert.equal(route.transfers, 0);
  }
  const walk = rail.findRoute("E4", "BL22");
  assert.equal(walk.minutes, 5);
  assert.equal(walk.transfers, 0);
});

test("the river crossing is a separate leg included in the visit estimate", () => {
  const arun = places.placeById.get("bab-arun");
  const pho = places.placeById.get("bab-pho");
  for (const [from, to, departurePier] of [[arun, pho, "wat-arun"], [pho, arun, "N8"]]) {
    const trip = outings.planTrip(from, to);
    assert.deepEqual(Array.from(trip.legs, leg => leg.type), ["walk", "ferry", "walk"]);
    assert.equal(trip.legs[1].from.id, departurePier);
    assert.ok(Math.abs(trip.minutes - trip.legs.reduce((total, leg) => total + leg.minutes, 0)) < 1e-7);
    assert.ok(trip.points.includes(trip.legs[1].from));
  }
  const withStop = outings.planTrip(rail.stationByCode.get("BL31"), pho, { required: [arun], extraMinutes: 30 });
  assert.equal(withStop.visits[0], arun);
  assert.equal(withStop.overBudget, true);
  assert.ok(withStop.legs.some(leg => leg.type === "ferry"));

  const [, a, b] = app.window.BangkokRiverGeography.footbridges[0];
  const bridge = walking.findFootRoute({ lat: a[0], lng: a[1] }, { lat: b[0], lng: b[1] });
  assert.equal(bridge.legs[0].bridge, "Rama VIII Bridge");
});

test("annotations survive saves from another tab and clearing an older mark", () => {
  const legacyKey = "bangkok-rail-place-notes-v1";
  const records = new Map([[legacyKey, JSON.stringify({ "soul-sold": { note: "Older note" } })]]);
  const localStorage = { getItem: key => records.get(key) ?? null, setItem: (key, value) => records.set(key, value) };
  const openTab = () => {
    const tab = createContext({ window: {}, localStorage });
    loadScripts(tab, "places-data", "places");
    return tab.window.BangkokPlaces;
  };

  const first = openTab();
  const second = openTab();
  assert.equal(first.placeById.get("soul-sold").personalNote, "Older note");
  first.saveAnnotation(first.placeById.get("soul-sold"), { note: "First tab" });
  second.saveAnnotation(second.placeById.get("arcadia"), { note: "Second tab" });
  const reloaded = openTab();
  assert.equal(reloaded.placeById.get("soul-sold").personalNote, "First tab");
  assert.equal(reloaded.placeById.get("arcadia").personalNote, "Second tab");

  first.saveAnnotation(first.placeById.get("soul-sold"), {});
  assert.equal(openTab().placeById.get("soul-sold").personalNote, "");
});

test("the service worker uses the saved page on 503 and preserves other server responses", async () => {
  const handlers = new Map();
  const copy = new Response("Saved river page");
  let cached = copy;
  let cacheName = "bangkok-rail-offline-v10";
  let network = new Response("Server error", { status: 503 });
  const navigator = { onLine: true, connection: { type: "wifi" } };
  const worker = createContext({
    URL,
    fetch: async () => network,
    caches: { match: async (url, options) => {
      assert.equal(url, "https://example.test/app/bangkok-river-offline.html");
      return options.cacheName === cacheName ? cached : undefined;
    } },
    self: { registration: { scope: "https://example.test/app/" }, navigator, addEventListener: (name, handler) => handlers.set(name, handler) }
  });
  loadScripts(worker, "offline-sw");
  const navigate = () => new Promise(resolve => handlers.get("fetch")({
    request: { mode: "navigate", method: "GET", url: "https://example.test/app/river.html?pier=N8", headers: new Headers() },
    respondWith: resolve
  }));

  assert.equal(await navigate(), copy);
  cached = undefined;
  assert.equal(await navigate(), network);
  cached = copy;
  network = new Response("Not found", { status: 404 });
  assert.equal(await navigate(), network);
  navigator.connection.type = "cellular";
  assert.equal(await navigate(), network);
  cacheName = "bangkok-rail-offline-v11";
  assert.equal(await navigate(), copy);
});
