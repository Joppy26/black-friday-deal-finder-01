// Filtering and sorting for the deal board. One function takes the whole
// board state (search text, category, store, minimum discount, sort order)
// and returns the deals in display order. Nothing here touches the page.

import { percentOff, saved } from "./views.js";

export function applyFilters(deals, state) {
  const q = state.query.trim().toLowerCase();
  let out = deals.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)) return false;
    if (state.category !== "all" && d.category !== state.category) return false;
    if (state.store !== "all" && d.store !== state.store) return false;
    if (state.minOff > 0 && percentOff(d) < state.minOff) return false;
    if (state.verdict !== "all" && d.verdict !== state.verdict) return false;
    return true;
  });
  const by = {
    best: (a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a),
    savings: (a, b) => saved(b) - saved(a) || percentOff(b) - percentOff(a),
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
  }[state.sort] || ((a, b) => percentOff(b) - percentOff(a));
  return [...out].sort(by);
}

export function boardStats(deals) {
  const totalSaved = deals.reduce((sum, d) => sum + saved(d), 0);
  const avgOff =
    deals.length === 0 ? 0 : Math.round(deals.reduce((sum, d) => sum + percentOff(d), 0) / deals.length);
  const newLows = deals.filter((d) => d.verdict === "new low").length;
  return { count: deals.length, totalSaved, avgOff, newLows };
}
