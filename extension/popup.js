"use strict";
// Same formulas as the calculators on mortgagesmarttools.com.

function pmt(L, ratePct, n) {
  if (n <= 0 || L <= 0) return 0;
  if (ratePct === 0) return L / n;
  const i = ratePct / 1200;
  return (L * i) / (1 - Math.pow(1 + i, -n));
}
function money(x) {
  return "$" + Math.round(x).toLocaleString("en-US");
}
function num(id) {
  const v = parseFloat(document.getElementById(id).value);
  return isFinite(v) && v > 0 ? v : 0;
}
function set(id, text) {
  document.getElementById(id).textContent = text;
}

function calcPayment() {
  const price = num("p_price");
  const downPct = Math.min(num("p_down"), 100);
  const rate = num("p_rate");
  const years = parseInt(document.getElementById("p_term").value, 10) || 30;
  const n = years * 12;
  const loan = price * (1 - downPct / 100);
  const pi = pmt(loan, rate, n);
  const tax = (price * num("p_tax")) / 100 / 12;
  const ins = num("p_ins") / 12;
  const hoa = num("p_hoa");
  const pmi = price > 0 && downPct < 20 ? (loan * num("p_pmi")) / 100 / 12 : 0;
  const total = pi + tax + ins + hoa + pmi;

  set("r_total", money(total));
  set("r_pi", money(pi));
  set("r_tax", money(tax));
  set("r_ins", money(ins));
  set("r_pmi", money(pmi));
  set("r_hoa", money(hoa));
  set("r_loan", money(loan));
  set("r_int", money(Math.max(pi * n - loan, 0)));
  set("r_note", downPct < 20
    ? "PMI applies because the down payment is under 20%. It usually ends at 78% loan-to-value."
    : "No PMI with 20% or more down.");
}

function affordPrice(incomeYr, debt, down, rate, taxPct, insYr, cap) {
  function cost(P) {
    const L = Math.max(P - down, 0);
    const pmi = P > 0 && L / P > 0.8 ? (L * 0.008) / 12 : 0;
    return pmt(L, rate, 360) + (P * taxPct) / 1200 + insYr / 12 + pmi;
  }
  if (cap <= insYr / 12) return 0;
  let lo = 0, hi = 2e7;
  for (let k = 0; k < 100; k++) {
    const mid = (lo + hi) / 2;
    if (cost(mid) <= cap) lo = mid; else hi = mid;
  }
  return lo;
}

function calcAfford() {
  const inc = num("a_inc") / 12;
  const debt = num("a_debt");
  const down = num("a_down");
  const rate = num("a_rate");
  const tax = num("a_tax");
  const ins = num("a_ins");
  const cap = Math.min(0.28 * inc, 0.36 * inc - debt);
  const stretchCap = 0.43 * inc - debt;
  if (cap <= ins / 12) {
    set("ra_price", "$0");
    set("ra_cap", money(Math.max(cap, 0)));
    set("ra_loan", "$0");
    set("ra_stretch", "$0");
    set("ra_note", "Your other debts leave no room for a housing payment under the 36% guideline. Paying down debt or adding income raises the budget.");
    return;
  }
  const p = affordPrice(inc * 12, debt, down, rate, tax, ins, cap);
  const p2 = affordPrice(inc * 12, debt, down, rate, tax, ins, stretchCap);
  set("ra_price", money(p));
  set("ra_cap", money(cap) + "/mo");
  set("ra_loan", money(Math.max(p - down, 0)));
  set("ra_stretch", money(p2));
  set("ra_note", "30-year fixed loan. PMI at 0.8% a year is included when the down payment is under 20%.");
}

// remember inputs between openings (stays on this computer)
const FIELDS = ["p_price", "p_down", "p_rate", "p_term", "p_tax", "p_ins", "p_hoa", "p_pmi",
  "a_inc", "a_debt", "a_down", "a_rate", "a_tax", "a_ins"];
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem("mst_calc") || "{}");
    FIELDS.forEach(f => { if (saved[f] !== undefined) document.getElementById(f).value = saved[f]; });
  } catch (e) { /* ignore */ }
}
function save() {
  try {
    const o = {};
    FIELDS.forEach(f => { o[f] = document.getElementById(f).value; });
    localStorage.setItem("mst_calc", JSON.stringify(o));
  } catch (e) { /* ignore */ }
}

// tabs
function selectTab(tab) {
  document.querySelectorAll('[role="tab"]').forEach(t => {
    const on = t === tab;
    t.setAttribute("aria-selected", on ? "true" : "false");
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
  });
}
document.querySelectorAll('[role="tab"]').forEach((t, idx, all) => {
  t.addEventListener("click", () => selectTab(t));
  t.addEventListener("keydown", e => {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      const next = all[(idx + (e.key === "ArrowRight" ? 1 : all.length - 1)) % all.length];
      selectTab(next);
      next.focus();
    }
  });
});

document.querySelectorAll("input, select").forEach(el => {
  el.addEventListener("input", () => { calcPayment(); calcAfford(); save(); });
});

load();
calcPayment();
calcAfford();
