// Run with: node test/mortgage.test.js
const assert = require("assert");
const M = require("../lib/mortgage");

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} vs ${b}`);

// $320,000 at 6.5% for 30 years -> $2,022.62 a month
near(M.monthlyPayment(320000, 6.5, 30), 2022.62);

// zero-rate loan is simple division
near(M.monthlyPayment(120000, 0, 10), 1000);

// full payment with PMI under 20% down
const p = M.fullPayment({ price: 400000, downPct: 10, ratePct: 6.5, years: 30, taxPct: 1.1, insuranceYr: 1800 });
near(p.loan, 360000);
near(p.pmi, 240);
near(p.total, p.principalAndInterest + 366.67 + 150 + 240, 0.01);

// no PMI at 20% down
assert.strictEqual(M.fullPayment({ price: 400000, downPct: 20, ratePct: 6.5 }).pmi, 0);

// amortization pays the loan to zero in exactly n months
const s = M.amortization(200000, 7, 30);
assert.strictEqual(s.length, 360);
near(s[s.length - 1].balance, 0);
near(s.reduce((a, r) => a + r.principal, 0), 200000, 0.5);

// extra payments shorten the loan
assert.ok(M.amortization(200000, 7, 30, 200).length < 360);

// affordability stays within the 28/36 cap
const a = M.affordablePrice({ incomeYr: 90000, debts: 400, down: 30000, ratePct: 6.5, taxPct: 1.1, insuranceYr: 1800 });
near(a.maxHousingPayment, 2100);
assert.ok(a.price > 250000 && a.price < 300000);

console.log("All tests passed");
