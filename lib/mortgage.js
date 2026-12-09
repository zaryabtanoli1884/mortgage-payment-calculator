/**
 * mortgage.js - small, dependency-free mortgage math helpers.
 * The same formulas power the calculators on https://mortgagesmarttools.com/
 *
 * Works in the browser (window.Mortgage) and in Node (require('./mortgage')).
 * MIT License.
 */
(function (root) {
  "use strict";

  /** Monthly principal + interest payment for a fixed-rate loan. */
  function monthlyPayment(loanAmount, annualRatePct, years) {
    const n = Math.round(years * 12);
    if (n <= 0 || loanAmount <= 0) return 0;
    if (annualRatePct === 0) return loanAmount / n;
    const i = annualRatePct / 100 / 12;
    return (loanAmount * i) / (1 - Math.pow(1 + i, -n));
  }

  /**
   * Full monthly housing payment (PITI + PMI + HOA).
   * @param {object} o
   * @param {number} o.price            home price
   * @param {number} o.downPct          down payment, % of price
   * @param {number} o.ratePct          annual interest rate, %
   * @param {number} [o.years=30]       loan term in years
   * @param {number} [o.taxPct=0]       property tax, % of price per year
   * @param {number} [o.insuranceYr=0]  homeowners insurance, $ per year
   * @param {number} [o.hoa=0]          HOA dues, $ per month
   * @param {number} [o.pmiPct=0.8]     PMI, % of the loan per year (applied under 20% down)
   */
  function fullPayment(o) {
    const years = o.years || 30;
    const loan = o.price * (1 - o.downPct / 100);
    const pi = monthlyPayment(loan, o.ratePct, years);
    const tax = (o.price * (o.taxPct || 0)) / 100 / 12;
    const insurance = (o.insuranceYr || 0) / 12;
    const hoa = o.hoa || 0;
    const pmiPct = o.pmiPct === undefined ? 0.8 : o.pmiPct;
    const pmi = o.downPct < 20 ? (loan * pmiPct) / 100 / 12 : 0;
    return {
      loan,
      principalAndInterest: pi,
      tax,
      insurance,
      pmi,
      hoa,
      total: pi + tax + insurance + pmi + hoa,
      totalInterest: Math.max(pi * years * 12 - loan, 0),
    };
  }

  /** Month-by-month amortization schedule. */
  function amortization(loanAmount, annualRatePct, years, extraMonthly) {
    const n = Math.round(years * 12);
    const i = annualRatePct / 100 / 12;
    const pay = monthlyPayment(loanAmount, annualRatePct, years);
    const extra = extraMonthly || 0;
    const rows = [];
    let balance = loanAmount;
    for (let m = 1; balance > 0.005 && m <= n; m++) {
      const interest = balance * i;
      const principal = Math.min(pay - interest + extra, balance);
      balance -= principal;
      rows.push({ month: m, payment: principal + interest, principal, interest, balance: Math.max(balance, 0) });
    }
    return rows;
  }

  /**
   * Comfortable home price under the 28/36 rule.
   * Housing cost (P&I + tax + insurance + PMI) must stay under
   * min(28% of gross monthly income, 36% of income minus other debts).
   */
  function affordablePrice(o) {
    const income = o.incomeYr / 12;
    const cap = o.capOverride !== undefined
      ? o.capOverride
      : Math.min(0.28 * income, 0.36 * income - (o.debts || 0));
    const insMo = (o.insuranceYr || 0) / 12;
    if (cap <= insMo) return { price: 0, maxHousingPayment: Math.max(cap, 0) };
    const cost = (P) => {
      const L = Math.max(P - o.down, 0);
      const pmi = P > 0 && L / P > 0.8 ? (L * 0.008) / 12 : 0;
      return monthlyPayment(L, o.ratePct, o.years || 30) + (P * (o.taxPct || 0)) / 1200 + insMo + pmi;
    };
    let lo = 0, hi = 2e7;
    for (let k = 0; k < 100; k++) {
      const mid = (lo + hi) / 2;
      if (cost(mid) <= cap) lo = mid; else hi = mid;
    }
    return { price: lo, maxHousingPayment: cap };
  }

  const api = { monthlyPayment, fullPayment, amortization, affordablePrice };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Mortgage = api;
})(typeof self !== "undefined" ? self : this);
