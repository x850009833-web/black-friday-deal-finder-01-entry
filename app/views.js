// DealHound deal page: one deal, big, with the same product's price at
// other stores where a source showed it, and how the price was checked.
import { discountOf, savedOf, money, verdictLabel, GLYPHS } from "./format.js";

export function renderDealDetail(d) {
  const el = document.getElementById("deal-detail");
  const pct = discountOf(d);
  const rows = (d.also || []).map((a) => {
    const best = a.price <= d.price;
    return `<tr><td>${a.store}</td><td class="${best ? "best" : ""}">${money(a.price)}</td>` +
      `<td>${best ? "Lowest here" : "+" + money(a.price - d.price) + " more"}</td></tr>`;
  }).join("");
  const compare = rows
    ? `<h3>Same product at other stores</h3>
       <table class="compare">
         <thead><tr><th>Store</th><th>Price</th><th>Against this deal</th></tr></thead>
         <tbody>
           <tr><td>${d.store}</td><td class="best">${money(d.price)}</td><td>This deal</td></tr>
           ${rows}
         </tbody>
       </table>`
    : `<p class="note">No other store price was shown for this exact product in the sources
       checked today — the price above is the only verified one.</p>`;
  el.innerHTML = `
    <a class="back" href="#/">&larr; All deals</a>
    <h2>${d.title}</h2>
    <p class="meta">${d.store} &middot; ${d.category}</p>
    <div class="card-top">
      <span class="glyph" aria-hidden="true"><svg><use href="#${GLYPHS[d.category]}"/></svg></span>
      <div class="prices">
        <span class="now">${money(d.price)}</span>
        <span class="was">${money(d.was)}</span>
        <span class="off">-${pct}%</span>
        <span class="save">Save ${money(savedOf(d))}</span>
      </div>
    </div>
    <div class="verdict" style="margin-top:12px">
      <span class="v-badge v-${d.verdict}">${verdictLabel(d.verdict)}</span>
      <p class="note">${d.note}</p>
    </div>
    ${compare}
    <div class="howto">
      <strong>How this was checked.</strong> Price read on Nov 28, 2026 at 09:35 UTC from
      ${d.source}. The &ldquo;usual&rdquo; price is the store&rsquo;s list price as that source
      quoted it. Prices move fast on Black Friday weekend — confirm the price at the store
      before you buy.
    </div>
    <p style="margin-top:14px"><a class="store-link" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} &rarr;</a></p>`;
}
