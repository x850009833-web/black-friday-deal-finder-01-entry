// DealHound shared helpers: discount math, money formatting, verdict
// labels and the category glyph ids used by the list and deal pages.
export const GLYPHS = {
  "TVs": "g-tv",
  "Laptops": "g-laptop",
  "Audio": "g-audio",
  "Smart Home": "g-home",
  "Gaming": "g-game",
  "Kitchen": "g-kitchen",
};

export function discountOf(d) {
  return Math.round((1 - d.price / d.was) * 100);
}
export function savedOf(d) {
  return d.was - d.price;
}
export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
export function verdictLabel(v) {
  return v === "new-low" ? "New low" : v === "strong" ? "Strong deal" : "Routine sale";
}
