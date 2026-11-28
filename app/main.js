// DealHound list view: search, filters, sorting and the stats bar.
// The detail page for one deal lives in views.js and is reached by hash.
import { deals, CATEGORIES } from "./data.js";
import { renderDealDetail } from "./views.js";
import { discountOf, savedOf, money, verdictLabel, GLYPHS } from "./format.js";

const grid = document.getElementById("deal-grid");
const detail = document.getElementById("deal-detail");
const empty = document.getElementById("empty");
const countEl = document.getElementById("count");
const searchEl = document.getElementById("search");
const chipsEl = document.getElementById("category-chips");
const storeEl = document.getElementById("store-filter");
const discountEl = document.getElementById("discount-filter");
const sortEl = document.getElementById("sort");
const lowsEl = document.getElementById("lows-only");

const state = { q: "", category: "All", store: "All", minPct: 0, sort: "pct", lowsOnly: false };

function cardHtml(d) {
  const pct = discountOf(d);
  return `<article class="card">
    <div class="card-top">
      <span class="glyph" aria-hidden="true"><svg><use href="#${GLYPHS[d.category]}"/></svg></span>
      <div>
        <h3><a href="#/deal/${d.id}">${d.title}</a></h3>
        <p class="meta">${d.store} &middot; ${d.category}</p>
      </div>
    </div>
    <div class="prices">
      <span class="now">${money(d.price)}</span>
      <span class="was">${money(d.was)}</span>
      <span class="off">-${pct}%</span>
      <span class="save">Save ${money(savedOf(d))}</span>
    </div>
    <div class="verdict">
      <span class="v-badge v-${d.verdict}">${verdictLabel(d.verdict)}</span>
      <p class="note">${d.note}</p>
    </div>
    <p class="proof">Checked <b>Nov 28, 2026 09:35 UTC</b> &middot; Source: ${d.source}</p>
    <a class="store-link" href="${d.url}" target="_blank" rel="noopener">View at ${d.store} &rarr;</a>
  </article>`;
}

function applyFilters(list) {
  const q = state.q.trim().toLowerCase();
  let out = list.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (discountOf(d) < state.minPct) return false;
    if (state.lowsOnly && d.verdict !== "new-low") return false;
    if (q && !(d.title + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    pct: (a, b) => discountOf(b) - discountOf(a) || savedOf(b) - savedOf(a),
    save: (a, b) => savedOf(b) - savedOf(a),
    low: (a, b) => (a.verdict === "new-low" ? 0 : 1) - (b.verdict === "new-low" ? 0 : 1) || discountOf(b) - discountOf(a),
    price: (a, b) => a.price - b.price,
  }[state.sort];
  return out.sort(by);
}

function renderList() {
  const list = applyFilters(deals);
  grid.innerHTML = list.map(cardHtml).join("");
  empty.hidden = list.length > 0;
  grid.hidden = list.length === 0;
  countEl.textContent = list.length === deals.length
    ? `${deals.length} deals · sorted by ${sortEl.options[sortEl.selectedIndex].text.toLowerCase()}`
    : `${list.length} of ${deals.length} deals match`;
}

function renderStats() {
  const lows = deals.filter((d) => d.verdict === "new-low").length;
  const totalSaved = deals.reduce((s, d) => s + savedOf(d), 0);
  const best = Math.max(...deals.map(discountOf));
  document.getElementById("stats").innerHTML =
    `<span class="stat"><b>${deals.length}</b> deals</span>` +
    `<span class="stat"><b>${CATEGORIES.length}</b> categories</span>` +
    `<span class="stat"><b>${lows}</b> new lows</span>` +
    `<span class="stat">up to <b>${best}% off</b></span>` +
    `<span class="stat"><b>${money(totalSaved)}</b> total savings</span>` +
    `<span class="stat">checked <b>Nov 28, 09:35 UTC</b></span>`;
}

function buildChips() {
  chipsEl.innerHTML = ["All", ...CATEGORIES].map((c) =>
    `<button class="chip" data-cat="${c}" aria-pressed="${c === state.category}">${c}</button>`).join("");
  chipsEl.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => {
    state.category = b.dataset.cat;
    buildChips();
    renderList();
  }));
}

function buildStores() {
  const stores = [...new Set(deals.map((d) => d.store))].sort();
  storeEl.innerHTML = `<option>All</option>` + stores.map((s) => `<option>${s}</option>`).join("");
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    const d = deals.find((x) => x.id === m[1]);
    if (d) {
      renderDealDetail(d);
      grid.hidden = true;
      countEl.hidden = true;
      empty.hidden = true;
      detail.hidden = false;
      window.scrollTo(0, 0);
      return;
    }
  }
  detail.hidden = true;
  countEl.hidden = false;
  renderList();
}

searchEl.addEventListener("input", () => { state.q = searchEl.value; renderList(); });
storeEl.addEventListener("change", () => { state.store = storeEl.value; renderList(); });
discountEl.addEventListener("change", () => { state.minPct = Number(discountEl.value); renderList(); });
sortEl.addEventListener("change", () => { state.sort = sortEl.value; renderList(); });
lowsEl.addEventListener("change", () => { state.lowsOnly = lowsEl.checked; renderList(); });
window.addEventListener("hashchange", route);

buildChips();
buildStores();
renderStats();
route();
