// The deal finder app: the board with search, filters and sorting, plus one
// page per deal on hash routes. The board's starting filters can come from the
// address bar (for example ?category=TVs&store=Best+Buy), so a link can open
// the board already filtered.
//
//   #/            the board, best deals first
//   #/deal/<id>   one deal, with the same product at other stores
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, STORES, deals } from "./data.js";
import { applyFilters, boardStats } from "./filters.js";
import { cardList, dealPage, missingPage, percentOff, saved } from "./views.js";

const app = document.getElementById("app");
const statsBar = document.getElementById("stats");
const usd = (n) =>
  `$${Math.round(n).toLocaleString("en-US")}`;

function readInitialState() {
  const params = new URLSearchParams(location.search);
  const pick = (name, fallback, allowed) => {
    const value = params.get(name);
    return value && (allowed === null || allowed.includes(value)) ? value : fallback;
  };
  return {
    query: params.get("q") || "",
    category: pick("category", "all", ["all", ...CATEGORIES]),
    store: pick("store", "all", ["all", ...STORES]),
    minOff: [0, 30, 50].includes(Number(params.get("minoff"))) ? Number(params.get("minoff")) : 0,
    verdict: pick("verdict", "all", ["all", "new low", "strong", "routine"]),
    sort: pick("sort", "best", ["best", "savings", "low", "high"]),
  };
}

const state = readInitialState();

function option(value, label, current) {
  return `<option value="${value}"${value === current ? " selected" : ""}>${label}</option>`;
}

function controls() {
  return `<section class="controls" aria-label="Search and filter deals">
  <label class="search-label">Search deals
    <input id="q" type="search" placeholder="Try AirPods, TV, LEGO, vacuum&hellip;" value="${state.query.replace(/"/g, "&quot;")}">
  </label>
  <label>Category
    <select id="category">${option("all", "All categories", state.category)}${CATEGORIES.map((c) => option(c, c, state.category)).join("")}</select>
  </label>
  <label>Store
    <select id="store">${option("all", "All stores", state.store)}${STORES.map((s) => option(s, s, state.store)).join("")}</select>
  </label>
  <label>Discount
    <select id="minoff">${option("0", "Any discount", String(state.minOff))}${option("30", "30% off or more", String(state.minOff))}${option("50", "50% off or more", String(state.minOff))}</select>
  </label>
  <label>Deal signal
    <select id="verdict">${option("all", "Any signal", state.verdict)}${option("new low", "New lows", state.verdict)}${option("strong", "Strong deals", state.verdict)}${option("routine", "Routine sales", state.verdict)}</select>
  </label>
  <label>Sort
    <select id="sort">${option("best", "Best deals first", state.sort)}${option("savings", "Biggest saving ($)", state.sort)}${option("low", "Lowest price", state.sort)}${option("high", "Highest price", state.sort)}</select>
  </label>
</section>`;
}

function renderBoard() {
  const shown = applyFilters(deals, state);
  const stats = boardStats(shown);
  statsBar.innerHTML = `<strong>${stats.count}</strong> deals shown &middot; <strong>${stats.avgOff}%</strong> average discount &middot; <strong>${usd(stats.totalSaved)}</strong> total saving &middot; <strong>${stats.newLows}</strong> new lows`;
  app.innerHTML = `<h1>Black Friday &amp; Cyber Monday deals worth buying</h1>
<p class="lede">Every deal below was checked by hand on 27 Nov 2026 against the store or deals source named on its card. The signal on each card says whether it is really a deal, and why.</p>
${controls()}
<p class="count" id="count">${shown.length} of ${deals.length} deals</p>
<div id="cards">${cardList(shown)}</div>
<section class="method">
<h2>How these deals were checked</h2>
<p>Prices were read on 27 Nov 2026 from Mashable's Black Friday 2026 guide (updated 26 Nov 2026), Mashable's Black Friday ads roundup, Best Buy's Black Friday release of 17 Nov 2026, and Benzinga's Black Friday tech-deals report of 27 Nov 2026. Each card names its source and the time it was checked. A discount is only counted from the store's own usual price, and the signal weighs the size of the cut against how often the product sells at that price: a new low is a price the source calls a record, a strong deal is a steep or rare cut, and a routine sale is a normal seasonal cut. Prices can change or sell out; always confirm the price at the store before you buy.</p>
</section>`;
  const cards = document.getElementById("cards");
  const count = document.getElementById("count");
  const refresh = () => {
    const list = applyFilters(deals, state);
    const s = boardStats(list);
    statsBar.innerHTML = `<strong>${s.count}</strong> deals shown &middot; <strong>${s.avgOff}%</strong> average discount &middot; <strong>${usd(s.totalSaved)}</strong> total saving &middot; <strong>${s.newLows}</strong> new lows`;
    count.textContent = `${list.length} of ${deals.length} deals`;
    cards.innerHTML = cardList(list);
  };
  document.getElementById("q").addEventListener("input", (e) => {
    state.query = e.target.value;
    refresh();
  });
  document.getElementById("category").addEventListener("change", (e) => {
    state.category = e.target.value;
    refresh();
  });
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    refresh();
  });
  document.getElementById("minoff").addEventListener("change", (e) => {
    state.minOff = Number(e.target.value);
    refresh();
  });
  document.getElementById("verdict").addEventListener("change", (e) => {
    state.verdict = e.target.value;
    refresh();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    refresh();
  });
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Deal not found"} | Beacon Deals`;
    if (found) {
      const others = deals.filter((d) => d.group === found.group && d.id !== found.id);
      statsBar.innerHTML = `<strong>${deals.length}</strong> deals on the board &middot; <a href="#/">Back to all deals</a>`;
      app.innerHTML = dealPage(found, others);
    } else {
      statsBar.innerHTML = "";
      app.innerHTML = missingPage();
    }
  } else {
    document.title = "Beacon Deals: Black Friday & Cyber Monday deal finder";
    renderBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
