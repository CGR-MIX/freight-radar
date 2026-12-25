const BASE_PATH = (() => {
  const src = document.currentScript && document.currentScript.src;
  if (!src) return "/";
  const p = new URL(src).pathname;
  return p.replace(/js\/tools\.js$/, "");
})();
const $ = (id) => document.getElementById(id);

// ── 体积重计算器 ─────────────────────────────────────────────
function volumetric() {
  const l = parseFloat($("l").value), w = parseFloat($("w").value), h = parseFloat($("h").value);
  const actual = parseFloat($("aw").value), mode = $("mode").value;
  if ([l, w, h, actual].some((v) => !isFinite(v) || v <= 0)) {
    $("vw-out").innerHTML = '<p class="err">Enter positive numbers for every field.</p>';
    return;
  }
  const divisor = mode === "air" ? 6000 : 5000;
  const vol = l * w * h;
  const volKg = vol / divisor;
  const chargeable = Math.max(actual, volKg);
  $("vw-out").innerHTML = `
    <h3>Result</h3>
    <table class="data-table"><tbody>
      <tr><td>Volume</td><td>${vol.toLocaleString("en-US")} cm³</td></tr>
      <tr><td>Volumetric weight</td><td>${volKg.toFixed(2)} kg</td></tr>
      <tr><td>Actual weight</td><td>${actual.toFixed(2)} kg</td></tr>
      <tr class="total"><td>Chargeable weight</td><td>${chargeable.toFixed(2)} kg</td></tr>
      <tr><td>Billed on</td><td>${chargeable === volKg ? "volume" : "actual weight"}</td></tr>
    </tbody></table>
    <p class="note">Billed on ${chargeable === volKg ? "volume" : "actual weight"} — ${
      chargeable === volKg ? "this shipment is light for its size." : "this shipment is dense enough to bill on weight."
    }</p>`;
}

// ── FBA 费用估算 ─────────────────────────────────────────────
const FBA = {
  US: { small: 2.5, large: 4.2, referral: 0.15 },
  DE: { small: 2.1, large: 3.6, referral: 0.15 },
  UK: { small: 2.3, large: 3.9, referral: 0.15 },
  JP: { small: 2.6, large: 4.4, referral: 0.10 },
};

function fba() {
  const mp = $("mp").value;
  const price = parseFloat($("price").value);
  const size = $("size").value;
  if (!isFinite(price) || price <= 0) {
    $("fba-out").innerHTML = '<p class="err">Enter a positive sale price.</p>';
    return;
  }
  const t = FBA[mp];
  const referral = price * t.referral;
  const fulfil = t[size];
  const net = price - referral - fulfil;
  $("fba-out").innerHTML = `
    <h3>Estimate — ${mp}</h3>
    <table class="data-table"><tbody>
      <tr><td>Sale price</td><td>$${price.toFixed(2)}</td></tr>
      <tr><td>Referral fee (${(t.referral * 100).toFixed(0)}%)</td><td>−$${referral.toFixed(2)}</td></tr>
      <tr><td>Fulfilment fee (${size === "small" ? "standard small" : "standard large"})</td><td>−$${fulfil.toFixed(2)}</td></tr>
      <tr class="total"><td>Net before storage &amp; ads</td><td>$${net.toFixed(2)}</td></tr>
      <tr><td>Net margin</td><td>${((net / price) * 100).toFixed(1)}%</td></tr>
    </tbody></table>
    <p class="note">Excludes monthly storage, inbound placement and PPC, which usually take another 15–25% of revenue.</p>`;
}

// ── HS 编码查询 ──────────────────────────────────────────────
const HS_DATA = [
  ["9403", "Wooden furniture", false],
  ["8517", "Communication equipment", false],
  ["8504", "Power converters", false],
  ["8471", "Computers", false],
  ["6110", "Knitted apparel", false],
  ["9503", "Toys and games", false],
  ["3926", "Plastic articles", false],
  ["7018", "Glassware", false],
  ["7326", "Steel articles", false],
  ["3210", "Paint and coatings", true],
  ["2836", "Carbonates", true],
  ["3818", "Chemical preparations", true],
  ["2847", "Hydrogen peroxide", true],
  ["2710", "Petroleum oils", true],
  ["1310", "Vegetable extracts", false],
  ["1905", "Bakery products", false],
  ["3304", "Cosmetics", false],
  ["9019", "Medical devices", false],
  ["4819", "Packaging cartons", false],
];

function hsSearch() {
  const q = $("q").value.trim().toLowerCase();
  const out = $("hs-out");
  if (!q) {
    out.innerHTML = "";
    return;
  }
  const hits = HS_DATA.filter(([c, t]) => c.includes(q) || t.toLowerCase().includes(q));
  out.innerHTML = hits.length
    ? hits.map(([c, t, dg]) => `<li><a href="${BASE_PATH}hs-codes/hs-${c}/">HS ${c}</a> — ${t} <span class="badge ${dg ? "badge-dg" : ""}">${dg ? "DG" : "general"}</span></li>`).join("")
    : '<li class="empty">No match. Try a heading number or a product name.</li>';
}

// ── 绑定 ────────────────────────────────────────────────────
if ($("vw-calc")) {
  $("vw-calc").addEventListener("click", volumetric);
  ["l", "w", "h", "aw"].forEach((id) => $(id).addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); volumetric(); } }));
}
if ($("fba-calc")) {
  $("fba-calc").addEventListener("click", fba);
  $("price").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); fba(); } });
}
if ($("hs-go")) {
  $("hs-go").addEventListener("click", hsSearch);
  $("q").addEventListener("input", hsSearch);
}
