// HTML for each page, built from the deal data. Every value is escaped before it
// goes into the page, so a deal's text can never break the markup.

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);
const saved = (d) => d.was - d.price;
const checkedAt = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }) + " WIB";

const VERDICTS = {
  "new-low": { label: "New low", cls: "v-low", hint: "Lowest price tracked" },
  strong: { label: "Strong deal", cls: "v-strong", hint: "Genuine cut" },
  routine: { label: "Routine sale", cls: "v-routine", hint: "Small discount" },
};

export function verdictBadge(d) {
  const v = VERDICTS[d.verdict] || VERDICTS.strong;
  return `<span class="verdict ${v.cls}" title="${escape(v.hint)}">${escape(v.label)}</span>`;
}

export function dealCard(d) {
  return `<article class="card">
  <div class="card-top"><span class="cat">${escape(d.category)}</span>${verdictBadge(d)}</div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <p class="store">${escape(d.store)}</p>
  <p class="price">${usd(d.price)} <s>${usd(d.was)}</s> <b class="off">${percentOff(d)}% off</b></p>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="checked">Checked ${checkedAt(d.checked)}</p>
  <p class="go"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">See it at ${escape(d.store)} &rarr;</a></p>
</article>`;
}

export function rows(list) {
  if (list.length === 0)
    return `<p class="empty">No deal matches. Clear a filter or try another search.</p>`;
  return `<div class="grid">${list.map(dealCard).join("")}</div>`;
}

export function statsBar(list) {
  const totalSaved = list.reduce((s, d) => s + saved(d), 0);
  const best = list.reduce((a, d) => (percentOff(d) > percentOff(a) ? d : a), list[0]);
  const lows = list.filter((d) => d.verdict === "new-low").length;
  return `<p class="stats"><b>${list.length}</b> deals &middot; <b>${usd(totalSaved)}</b> total savings &middot; best cut <b>${percentOff(best)}%</b> &middot; <b>${lows}</b> at new lows</p>`;
}

export function list(deals, categories, stores) {
  const catOptions = categories
    .map((c) => `<option value="${escape(c)}">${escape(c)}</option>`)
    .join("");
  const storeOptions = stores
    .map((s) => `<option value="${escape(s)}">${escape(s)}</option>`)
    .join("");
  return `<h1>Black Friday 2026, checked deal by deal</h1>
<p class="lede">27 real Black Friday and Cyber Monday deals, each found and price-checked by our agent on 27 November 2026. Every card shows the sale price, the usual price, when it was checked and whether it is really a deal — no invented prices, no stale sales.</p>
<div class="controls">
  <label>Search <input id="q" type="search" placeholder="TV, AirPods, Dyson&hellip;" autocomplete="off"></label>
  <label>Category <select id="cat"><option value="">All categories</option>${catOptions}</select></label>
  <label>Store <select id="store"><option value="">All stores</option>${storeOptions}</select></label>
  <label>Discount <select id="minoff">
    <option value="0">Any discount</option>
    <option value="20">20% off or more</option>
    <option value="30">30% off or more</option>
    <option value="40">40% off or more</option>
    <option value="50">50% off or more</option>
  </select></label>
  <label>Verdict <select id="verdict">
    <option value="">Any verdict</option>
    <option value="new-low">New lows only</option>
    <option value="strong">Strong deals</option>
    <option value="routine">Routine sales</option>
  </select></label>
  <label>Sort <select id="sort">
    <option value="off">Biggest % off</option>
    <option value="save">Biggest saving</option>
    <option value="low">Lowest price</option>
    <option value="high">Highest price</option>
  </select></label>
</div>
<div id="stats"></div>
<div id="results">${rows(deals)}</div>
<section class="method">
  <h2>How a deal gets on this board</h2>
  <ol>
    <li><b>Found.</b> The agent reads live Black Friday coverage and the stores' own pages — Amazon, Best Buy, Walmart, Dell, Google Store and Nintendo.</li>
    <li><b>Checked.</b> Each price is read at the store or in a deals source that names the store, on 27 November 2026. The check time sits on every card.</li>
    <li><b>Judged.</b> A deal earns <b>New low</b> only when the sources call it the lowest price ever tracked, <b>Strong deal</b> for a genuine cut on a current model, and <b>Routine sale</b> when the discount is small or the price has been seen before.</li>
    <li><b>Linked.</b> Every card links to the product at its store. Prices can move or sell out — the store page is the final word.</li>
  </ol>
  <p class="fine">Sale windows: Amazon 19–30 Nov, Best Buy 19–28 Nov, Walmart 23–29 Nov, Target 22–29 Nov, Nintendo bundle 22 Nov–5 Dec, Google Store to 2 Dec. Cyber Monday is 30 Nov 2026.</p>
</section>`;
}

export function deal(d) {
  return `<p><a href="#/">&larr; All deals</a></p>
<article class="detail">
  <div class="card-top"><span class="cat">${escape(d.category)}</span>${verdictBadge(d)}</div>
  <h1>${escape(d.title)}</h1>
  <p class="price big">${usd(d.price)} <s>${usd(d.was)}</s> <b class="off">${percentOff(d)}% off</b></p>
  <p class="save">You save ${usd(saved(d))} off the usual ${usd(d.was)}.</p>
  <dl>
    <dt>Store</dt><dd>${escape(d.store)}</dd>
    <dt>Category</dt><dd>${escape(d.category)}</dd>
    <dt>Price checked</dt><dd>${checkedAt(d.checked)}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <h2>Is it really a deal?</h2>
  <p>${escape(d.verdictNote)}</p>
  <p class="go"><a class="btn" href="${escape(d.url)}" rel="noopener" target="_blank">See it at ${escape(d.store)} &rarr;</a></p>
  <p class="fine">Prices move during Black Friday week and stock runs out. Confirm the price on the store page before you buy.</p>
</article>`;
}

export function missing() {
  return `<h1>Not found</h1>
<p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
