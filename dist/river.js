"use strict";

(() => {
  const { sources, piers, main, lines, crossings, shuttles } = window.BangkokRiver;
  const byId = id => document.getElementById(id);
  const dialog = byId("pier-dialog");
  const search = byId("pier-search");
  const mapLink = document.querySelector("[data-rail-map]");
  const mapPage = mapLink.getAttribute("href").split("?")[0];
  const groups = [
    { name: "Пак Крет и Нонтхабури", routes: crossings.slice(0, 5) },
    { name: "Центр Бангкока", routes: crossings.slice(5, 16) },
    { name: "Юг Бангкока и Самутпракан", routes: crossings.slice(16) },
    { name: "Шаттлы", routes: shuttles, shuttle: true },
  ];
  const tabs = [...document.querySelectorAll("[data-view]")];
  const mainSet = new Set(main);
  let selectedLine = "";
  let view = "lines";
  let highlightedPier = "";

  function create(tag, className, content) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (content) element.textContent = content;
    return element;
  }

  function setView(nextView) {
    view = nextView;
    byId("line-diagram").hidden = view !== "lines";
    byId("line-controls").hidden = view !== "lines";
    byId("crossing-diagram").hidden = view !== "crossings";
    const mapView = view === "crossings" ? "crossings" : selectedLine || "all";
    mapLink.href = mapPage + "?river=" + encodeURIComponent(mapView);
    for (const tab of tabs) tab.setAttribute("aria-pressed", String(tab.dataset.view === view));
  }

  function mark(line, decorative = true) {
    const badge = create("span", "line-mark", line.mark);
    badge.style.setProperty("--route-color", line.color);
    if (decorative) badge.setAttribute("aria-hidden", "true");
    return badge;
  }

  function lineChoice(line) {
    const button = create("button", "line-choice");
    button.type = "button";
    if (line) {
      button.title = line.name;
      button.append(mark(line), create("span", "choice-text", line.name));
    } else {
      button.textContent = "Все линии";
    }
    button.addEventListener("click", () => selectLine(line?.id || ""));
    return button;
  }

  const lineChoices = [lineChoice(), ...lines.map(lineChoice)];
  byId("line-controls").append(...lineChoices);

  function selectLine(id) {
    selectedLine = id;
    setView("lines");
    drawLines();
  }

  function pierButton(id, metadata) {
    const pier = piers[id];
    const button = create("button", "pier-button");
    button.type = "button";
    button.dataset.pier = id;
    button.append(create("span", "pier-name", pier.name));
    if (pier.code) button.append(create("span", "pier-code", pier.code));
    if (metadata) button.append(create("span", "pier-meta", metadata));
    button.addEventListener("click", () => openPier(id));
    return button;
  }

  function drawLines() {
    const line = lines.find(item => item.id === selectedLine);
    const visibleLines = line ? [line] : lines;
    for (const [index, button] of lineChoices.entries()) {
      button.setAttribute("aria-pressed", String((lines[index - 1]?.id || "") === selectedLine));
    }

    byId("line-diagram").style.setProperty("--track-count", visibleLines.length);
    byId("diagram-title").textContent = line?.name || "Линии Чаупхраи";
    byId("diagram-note").textContent = line?.note || "Нажмите на причал, чтобы увидеть его линии и пересадки.";
    const source = byId("diagram-source");
    source.hidden = !line;
    if (line) source.href = sources[line.source];

    const headings = visibleLines.map(item => {
      const heading = mark(item, false);
      heading.title = item.name;
      heading.setAttribute("aria-label", item.name);
      return heading;
    });
    byId("track-heading").replaceChildren(...headings, create("span", "direction", "С севера на юг"));

    const visiblePiers = line ? line.stops : main;
    const rows = visiblePiers.map(id => {
      const index = main.indexOf(id);
      const pier = piers[id];
      const row = create("div", "track-row");
      row.classList.toggle("is-highlighted", id === highlightedPier);
      const stoppingLines = [];
      for (const item of visibleLines) {
        const track = create("span", "track");
        track.setAttribute("aria-hidden", "true");
        track.style.setProperty("--route-color", item.color);
        const first = item.stops[0];
        const last = item.stops.at(-1);
        const stopsHere = item.stops.includes(id);
        track.classList.toggle("active", index >= main.indexOf(first) && index <= main.indexOf(last));
        track.classList.toggle("start", id === first);
        track.classList.toggle("end", id === last);
        track.classList.toggle("stop", stopsHere);
        track.classList.toggle("limited", item.limited.includes(id));
        if (stopsHere) {
          const limited = item.limited.includes(id) ? " · отдельные рейсы" : "";
          track.title = item.name + limited;
          stoppingLines.push(item.name + limited);
        }
        row.append(track);
      }
      const metadata = pier.rail || (id === "N1" ? "Закрыт на ремонт" : "");
      const button = pierButton(id, metadata);
      button.setAttribute("aria-label", [pier.name, pier.code, metadata, ...stoppingLines].filter(Boolean).join(", "));
      row.append(button);
      return row;
    });
    byId("track-rows").replaceChildren(...rows);
  }

  function drawCrossings() {
    const sections = groups.map(group => {
      const section = create("section", "crossing-group");
      section.append(create("h3", "", group.name));
      for (const [a, b, label] of group.routes) {
        const row = create("div", "crossing-row");
        row.classList.toggle("is-highlighted", [a, b].includes(highlightedPier));
        const track = create("span", group.shuttle ? "crossing-track shuttle" : "crossing-track");
        track.setAttribute("aria-hidden", "true");
        row.append(pierButton(a, group.shuttle ? label : ""), track, pierButton(b));
        section.append(row);
      }
      return section;
    });
    byId("crossing-rows").replaceChildren(...sections);
  }

  function openPier(id) {
    const pier = piers[id];
    byId("pier-title").textContent = pier.name + (pier.code ? " · " + pier.code : "");
    byId("pier-thai").textContent = pier.thai;

    const details = [];
    if (pier.rail) details.push(create("p", "pier-meta", "Пересадка на " + pier.rail));
    if (id === "N1") details.push(create("p", "pier-warning", crossings.find(route => route[0] === id)[2]));

    const services = lines.filter(line => line.stops.includes(id));
    if (services.length) {
      const section = create("section");
      section.append(create("h3", "", "Линии у причала"));
      for (const line of services) {
        const button = lineChoice(line);
        if (line.limited.includes(id)) button.lastElementChild.append(" · отдельные рейсы");
        button.addEventListener("click", () => {
          dialog.close();
          showOnDiagram(id);
        });
        section.append(button);
      }
      details.push(section);
    }

    const links = [...crossings, ...shuttles].filter(route => route.slice(0, 2).includes(id));
    if (links.length) {
      const section = create("section");
      section.append(create("h3", "", "Переправы и шаттлы"));
      for (const [a, b, label, source] of links) {
        const other = piers[a === id ? b : a];
        const button = create("button", "line-choice", other.name + (source ? " · " + label : ""));
        button.type = "button";
        button.addEventListener("click", () => openPier(other.id));
        section.append(button);
      }
      details.push(section);
    }

    const onMap = create("a", "control map-link", "На карте Бангкока");
    onMap.href = mapPage + "?pier=" + encodeURIComponent(id);
    details.push(onMap);
    const map = create("a", "control map-link", "Открыть в Google Maps");
    const query = encodeURIComponent("ท่าเรือ " + pier.thai + " " + pier.name);
    map.href = "https://www.google.com/maps/search/?api=1&query=" + query;
    map.target = "_blank";
    map.rel = "noopener";
    details.push(map);
    byId("pier-details").replaceChildren(...details);
    if (!dialog.open) dialog.showModal();
    else dialog.querySelector('button[type="submit"]').focus();
  }

  function showOnDiagram(id) {
    highlightedPier = id;
    if (mainSet.has(id)) {
      const line = lines.find(item => item.id === selectedLine);
      selectLine(line?.stops.includes(id) ? selectedLine : "");
    } else {
      drawCrossings();
      setView("crossings");
    }
    const panel = byId(view === "lines" ? "track-rows" : "crossing-rows");
    const button = [...panel.querySelectorAll("[data-pier]")].find(item => item.dataset.pier === id);
    button?.scrollIntoView({ block: "center" });
    button?.focus({ preventScroll: true });
  }

  const normalize = value => value.toLowerCase().normalize("NFC").replace(/[\s./()-]/g, "");
  const pierList = Object.values(piers);
  function updateSearch() {
    const results = byId("search-results");
    const term = normalize(search.value);
    results.hidden = !term;
    results.replaceChildren();
    if (!term) return;

    const matches = pierList.filter(pier => [pier.name, pier.thai, pier.code, pier.aliases]
      .some(value => value && normalize(value).includes(term)));
    matches.sort((a, b) => Number(b.code.toLowerCase() === term) - Number(a.code.toLowerCase() === term));
    if (!matches.length) results.append(create("p", "", "Причалы не найдены."));
    for (const pier of matches.slice(0, 8)) {
      const button = create("button", "search-hit", pier.name);
      button.type = "button";
      if (pier.code) button.append(create("span", "pier-code", pier.code));
      button.addEventListener("click", () => {
        search.value = "";
        updateSearch();
        showOnDiagram(pier.id);
        openPier(pier.id);
      });
      results.append(button);
    }
    if (matches.length > 8) results.append(create("p", "", "Уточните название или код причала."));
  }

  search.addEventListener("input", updateSearch);
  search.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    byId("search-results").querySelector("button")?.click();
  });
  for (const tab of tabs) tab.addEventListener("click", () => setView(tab.dataset.view));

  const sourceNames = {
    express: "Chao Phraya Express Boat",
    tourist: "Chao Phraya Tourist Boat",
    timetable: "Расписание голубого туристического маршрута",
    smile: "Thai Smile Group",
    ferries: "Морской департамент Таиланда · отчёт о переправах",
    iconsiam: "ICONSIAM · шаттлы",
    asiatique: "Asiatique · шаттл",
  };
  for (const [key, label] of Object.entries(sourceNames)) {
    const item = create("li");
    const link = create("a", "", label);
    link.href = sources[key];
    link.target = "_blank";
    link.rel = "noopener";
    item.append(link);
    byId("source-list").append(item);
  }

  drawLines();
  drawCrossings();
  const initialPier = new URLSearchParams(location.search).get("pier");
  if (initialPier && Object.hasOwn(piers, initialPier)) {
    showOnDiagram(initialPier);
    openPier(initialPier);
  }
})();
