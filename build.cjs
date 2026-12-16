// Optional preflight for the static site. GitHub Pages serves the source directly.
const fs = require("node:fs");
const path = require("node:path");
const dist = path.join(__dirname, "dist");
const pages = ["index.html", "about/index.html", "resume/index.html", "resume.html", "hobbies/index.html"];
const assets = new Set([".nojekyll", "favicon.png", "assets/apple-touch-icon.png"]);
const anchors = new Map();

for (const page of pages) {
  const html = fs.readFileSync(path.join(__dirname, page), "utf8");
  if (/[\u00b7\u2014]|&(?:middot|centerdot|mdash|#0*(?:183|8212)|#x0*(?:b7|2014));/i.test(html)) {
    throw Error("Remove interpuncts and em dashes from " + page);
  }
  const ids = Array.from(html.matchAll(/\bid="([^"]+)"/g), match => match[1]);
  if (ids.length !== new Set(ids).size) throw Error("Duplicate ID in " + page);
  anchors.set(page, new Set(ids));
}

for (const page of pages) {
  const html = fs.readFileSync(path.join(__dirname, page), "utf8");
  for (const [, href] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    const url = new URL(href, "https://local.test/" + page);
    if (url.hostname !== "local.test") continue;
    const file = url.pathname.slice(1) + (url.pathname.endsWith("/") ? "index.html" : "");
    if (url.hash && !anchors.get(file)?.has(url.hash.slice(1))) {
      throw Error("Broken link in " + page + " to " + href);
    }
    assets.add(file);
  }
}
for (const file of new Set([...pages, ...assets])) {
  fs.cpSync(path.join(__dirname, file), path.join(dist, file));
}
console.log("Checked links and copied pages and assets to dist.");
