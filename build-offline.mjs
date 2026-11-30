import { readFileSync, writeFileSync } from "node:fs";

const dist = new URL("./dist/", import.meta.url);
const read = name => readFileSync(new URL(name, dist), "utf8");
const escapeScriptEnd = text => text.replace(/<\/script/gi, "<\\/script");

function inlineAssets(page, beforeScripts = "") {
  const startupScripts = [];
  const scripts = [];
  const styles = [];
  const template = read(page)
    .replace(/^  <script src="([^"]+)"><\/script>\n/gm, (_, source) => {
      startupScripts.push(source);
      return "";
    })
    .replace(/^  <script defer src="([^"]+)"><\/script>\n/gm, (_, source) => {
      scripts.push(source);
      return "";
    })
    .replace(/^  <link rel="stylesheet" href="([^"]+)">\n/gm, (_, source) => {
      styles.push(read(source));
      return "";
    });
  if (!scripts.length || !styles.length || !template.includes("</body>")) {
    throw new Error("Expected stylesheet, scripts and body in dist/" + page + ".");
  }
  const inlineScripts = sources => sources.map(source =>
    "<script>\n" + escapeScriptEnd(read(source)) + "\n</script>"
  ).join("\n");
  return template
    .replace("</head>", () => "<style>\n" + styles.join("\n") + "\n</style>\n" + inlineScripts(startupScripts) + "\n</head>")
    .replace("</body>", () => beforeScripts + inlineScripts(scripts) + "\n</body>");
}

const tileIndex = read("map-data.js").match(/^window\.BangkokTileIndex=(.*);$/m);
if (!tileIndex) throw new Error("No detail tile index in dist/map-data.js.");

const tileTags = [];
for (const [zoom, files] of Object.entries(JSON.parse(tileIndex[1]))) {
  for (const file of files) {
    const key = [zoom, file].join("/");
    const assignment = read("map/" + key + ".js")
      .match(/^window\.BangkokTiles\["([^"]+)"\]=([\s\S]+);\s*$/);
    if (assignment?.[1] !== key || !Array.isArray(JSON.parse(assignment[2]))) {
      throw new Error("Invalid detail tile " + key);
    }
    tileTags.push('<script type="application/json" id="offline-tile-' + key + '">' +
      escapeScriptEnd(assignment[2]) + "</script>");
  }
}

const tileMarkup = '<div id="offline-map-tiles" hidden>\n' + tileTags.join("\n") + "\n</div>\n";
const rail = inlineAssets("index.html", tileMarkup)
  .replace(/<title>[^<]*<\/title>/, "<title>Bangkok Rail — офлайн-карта Бангкока</title>")
  .replace('href="./index.html"', 'href=""')
  .replace('href="./river.html"', 'href="./bangkok-river-offline.html"');

const river = inlineAssets("river.html")
  .replace(/href="\.\/index\.html(?=["?])/g, 'href="./bangkok-rail-offline.html')
  .replaceAll('href="./river.html"', 'href="./bangkok-river-offline.html"');

writeFileSync(new URL("bangkok-rail-offline.html", dist), rail);
writeFileSync(new URL("bangkok-river-offline.html", dist), river);
console.log("Created dist/bangkok-rail-offline.html with " + tileTags.length + " embedded detail tiles.");
console.log("Created dist/bangkok-river-offline.html.");
