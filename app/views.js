// HTML for the deal cards and the deal detail page. Every value from the data
// is escaped before it goes into the page, and every price is shown with the
// discount worked out from the two prices, so the numbers always add up.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
export const saved = (d) => d.was - d.price;
const checkDay = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

const VERDICT_LABEL = {
  "new low": "New low",
  strong: "Strong deal",
  routine: "Routine sale",
};

export function verdictBadge(d) {
  const cls = d.verdict === "new low" ? "v-low" : d.verdict === "strong" ? "v-strong" : "v-routine";
  return `<span class="verdict ${cls}">${escape(VERDICT_LABEL[d.verdict] || d.verdict)}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="prices"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="verdict-line">${verdictBadge(d)}</p>
  <p class="evidence">${escape(d.evidence)}</p>
  <p class="checked">Checked ${checkDay(d.checked)} &middot; ${escape(d.source)}</p>
  <p class="actions"><a class="store-btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function cardList(list) {
  if (list.length === 0) {
    return '<p class="empty">No deals match those filters. Clear the search or pick a different store or category.</p>';
  }
  return `<div class="grid">${list.map(dealCard).join("")}</div>`;
}

export function dealPage(d, others) {
  const compare =
    others.length > 0
      ? `<section class="compare"><h2>Same product at other stores</h2><ul>${others
          .map(
            (o) =>
              `<li><strong>${escape(o.store)}</strong>: ${usd(o.price)} <s>${usd(o.was)}</s> (${percentOff(o)}% off) &mdash; <a href="${escape(o.url)}" target="_blank" rel="noopener">View at ${escape(o.store)}</a></li>`,
          )
          .join("")}</ul><p class="compare-note">The cheapest of the stores listed here is the one to buy from first.</p></section>`
      : `<section class="compare"><h2>Same product at other stores</h2><p>No other store in this board lists this exact product right now.</p></section>`;
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h1>${escape(d.title)}</h1>
  <p class="prices big"><span class="now">${usd(d.price)}</span> <s>${usd(d.was)}</s> <span class="off">${percentOff(d)}% off</span></p>
  <p class="save">You save ${usd(saved(d))} off the usual price of ${usd(d.was)}.</p>
  <p class="verdict-line">${verdictBadge(d)}</p>
  <h2>Is it really a deal?</h2>
  <p>${escape(d.evidence)}</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${percentOff(d)}% off, saving ${usd(saved(d))}</dd>
    <dt>Price checked</dt><dd>${checkDay(d.checked)}</dd>
    <dt>Price read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="store-btn" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} &rarr;</a></p>
</article>
${compare}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
