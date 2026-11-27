// Friday Finder: the deal board's controller. Hash routes, live search, filters and
// sorting — all client-side, over the deals in data.js. No network request is made.
//
//   #/            the board, with search and filters
//   #/deal/<id>   one deal, with its verdict and evidence
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals, CATEGORIES, STORES } from "./data.js";
import { deal, list, missing, rows, statsBar } from "./views.js";

const app = document.getElementById("app");

const pct = (d) => 1 - d.price / d.was;

function readControls() {
  return {
    q: document.getElementById("q").value.trim().toLowerCase(),
    cat: document.getElementById("cat").value,
    store: document.getElementById("store").value,
    minoff: Number(document.getElementById("minoff").value),
    verdict: document.getElementById("verdict").value,
    sort: document.getElementById("sort").value,
  };
}

function applyFilters(all, c) {
  let out = all.filter(
    (d) =>
      (c.q === "" ||
        `${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(c.q)) &&
      (c.cat === "" || d.category === c.cat) &&
      (c.store === "" || d.store === c.store) &&
      pct(d) * 100 >= c.minoff &&
      (c.verdict === "" || d.verdict === c.verdict),
  );
  const by = {
    off: (a, b) => pct(b) - pct(a),
    save: (a, b) => b.was - b.price - (a.was - a.price),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  };
  return out.sort(by[c.sort] || by.off);
}

function renderList() {
  app.innerHTML = list(deals, CATEGORIES, STORES);
  const update = () => {
    const c = readControls();
    const shown = applyFilters(deals, c);
    document.getElementById("stats").innerHTML = statsBar(shown);
    document.getElementById("results").innerHTML = rows(shown);
  };
  for (const id of ["q", "cat", "store", "minoff", "verdict", "sort"]) {
    const el = document.getElementById(id);
    el.addEventListener("input", update);
    el.addEventListener("change", update);
  }
  update();
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Not found"} | Friday Finder`;
    app.innerHTML = found ? deal(found) : missing();
  } else {
    document.title = "Friday Finder — Black Friday 2026 deals, checked";
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
