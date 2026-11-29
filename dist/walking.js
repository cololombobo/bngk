"use strict";

(function loadWalkingRoutes() {
  const { distanceMeters } = window.BangkokRail;
  const { piers, crossings } = window.BangkokRiver;
  const { coordinates, centerline, branches, footbridges, shoreWaypoints } = window.BangkokRiverGeography;
  const pierPoints = new Map(Object.entries(coordinates).map(([id, [lat, lng]]) => [
    id, { ...piers[id], lat, lng, isPier: true }
  ]));
  const barriers = [];
  for (const path of [centerline, ...branches]) {
    for (let i = 0; i + 3 < path.length; i += 2) {
      const a = { lat: path[i], lng: path[i + 1] };
      const b = { lat: path[i + 2], lng: path[i + 3] };
      barriers.push({ a, b,
        south: Math.min(a.lat, b.lat), north: Math.max(a.lat, b.lat),
        west: Math.min(a.lng, b.lng), east: Math.max(a.lng, b.lng)
      });
    }
  }

  function side(a, b, p) {
    return (b.lng - a.lng) * (p.lat - a.lat) - (b.lat - a.lat) * (p.lng - a.lng);
  }

  function crossesRiver(from, to) {
    const south = Math.min(from.lat, to.lat);
    const north = Math.max(from.lat, to.lat);
    const west = Math.min(from.lng, to.lng);
    const east = Math.max(from.lng, to.lng);
    return barriers.some(segment => {
      if (north < segment.south || south > segment.north || east < segment.west || west > segment.east) return false;
      const { a, b } = segment;
      return side(from, to, a) * side(from, to, b) <= 0 && side(a, b, from) * side(a, b, to) <= 0;
    });
  }

  function walkBetween(from, to) {
    const distance = distanceMeters(from, to);
    return { from, to, type: "walk", minutes: distance < 25 ? 0 : Math.max(1, distance * 1.25 / 75) };
  }

  const crossingLegs = crossings.filter(([, , warning]) => !warning).map(([a, b]) => {
    const from = pierPoints.get(a);
    const to = pierPoints.get(b);
    // Estimate waiting, boarding and travel when a ferry timetable is unavailable.
    return { from, to, type: "ferry", minutes: 8 + Math.max(3, distanceMeters(from, to) / 120) };
  });
  for (const [name, [aLat, aLng], [bLat, bLng]] of footbridges) {
    const from = { name, lat: aLat, lng: aLng };
    const to = { name, lat: bLat, lng: bLng };
    crossingLegs.push({ ...walkBetween(from, to), bridge: name });
  }

  const approaches = new Set(crossingLegs.flatMap(leg => [leg.from, leg.to]));
  const points = [...approaches, ...shoreWaypoints.map(([name, lat, lng]) => ({ name, lat, lng }))];
  const pointIndex = new Map(points.map((point, index) => [point, index]));
  const connections = points.map((from, i) => points.map((to, j) =>
    i !== j && !crossesRiver(from, to) ? walkBetween(from, to) : null));
  for (const leg of crossingLegs) {
    const from = pointIndex.get(leg.from);
    const to = pointIndex.get(leg.to);
    connections[from][to] = leg;
    connections[to][from] = { ...leg, from: leg.to, to: leg.from };
  }

  // Precompute travel between crossing approaches, including routes around river bends.
  const times = connections.map((row, i) => row.map((leg, j) => i === j ? 0 : leg?.minutes ?? Infinity));
  const nextHop = connections.map(row => row.map((leg, index) => leg ? index : -1));
  for (let via = 0; via < points.length; via += 1) {
    for (let from = 0; from < points.length; from += 1) {
      if (!Number.isFinite(times[from][via])) continue;
      for (let to = 0; to < points.length; to += 1) {
        const minutes = times[from][via] + times[via][to];
        if (minutes + 1e-7 < times[from][to]) {
          times[from][to] = minutes;
          nextHop[from][to] = nextHop[from][via];
        }
      }
    }
  }

  const accessCache = new WeakMap();

  function crossingAccess(point) {
    if (!accessCache.has(point)) {
      const entries = points.flatMap((approach, index) => crossesRiver(point, approach) ? [] : [
        { index, leg: walkBetween(point, approach) }
      ]).sort((a, b) => a.leg.minutes - b.leg.minutes);
      accessCache.set(point, entries);
    }
    return accessCache.get(point);
  }

  function findFootRoute(from, to, limit = Infinity) {
    if (!crossesRiver(from, to)) {
      const leg = walkBetween(from, to);
      return leg.minutes <= limit ? { minutes: leg.minutes, legs: leg.minutes ? [leg] : [] } : null;
    }

    let best;
    let bestMinutes = limit;
    const exits = crossingAccess(to);
    for (const entry of crossingAccess(from)) {
      if (entry.leg.minutes > bestMinutes) break;
      for (const exit of exits) {
        const walking = entry.leg.minutes + exit.leg.minutes;
        if (walking > bestMinutes) break;
        const minutes = walking + times[entry.index][exit.index];
        if (Number.isFinite(minutes) && minutes <= bestMinutes && (!best || minutes < bestMinutes)) {
          best = { entry, exit };
          bestMinutes = minutes;
        }
      }
    }
    if (!best) return null;

    const { entry, exit } = best;
    const legs = [entry.leg];
    for (let at = entry.index; at !== exit.index;) {
      const next = nextHop[at][exit.index];
      legs.push(connections[at][next]);
      at = next;
    }
    legs.push({ ...exit.leg, from: exit.leg.to, to: exit.leg.from });
    return { minutes: bestMinutes, legs: legs.filter(leg => leg.minutes > 0) };
  }

  window.BangkokWalking = { findFootRoute };
})();
