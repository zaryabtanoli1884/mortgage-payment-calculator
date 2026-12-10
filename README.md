# Mortgage Payment Calculator

![Mortgage Payment Calculator](docs/banner.png)

A free, open-source mortgage calculator in two forms:

- **A browser extension** (Chrome and Microsoft Edge) that shows your full monthly payment and how much house you can afford, right from the toolbar.
- **A tiny JavaScript library** (`lib/mortgage.js`, no dependencies) with the same formulas: monthly payment, PITI with PMI, amortization schedules and 28/36 affordability.

Built by [MortgageSmartTools.com](https://mortgagesmarttools.com/), which uses the same math in its free online calculators.

## Features

- **Full monthly payment:** principal and interest, property tax, homeowners insurance, PMI and HOA, not just principal and interest.
- **Automatic PMI:** added when the down payment is under 20%.
- **Total interest** over the life of the loan.
- **Affordability:** the comfortable price under the 28/36 rule, plus a stretch budget at 43% debt-to-income.
- **Private:** no permissions, no tracking and no network requests. Inputs are saved only in the browser on your own computer.

| Monthly payment | Affordability |
|---|---|
| ![Payment tab](docs/screenshot-payment.png) | ![Affordability tab](docs/screenshot-affordability.png) |

## Install the extension

**From the store:** [Get it on Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/mortgage-payment-calculat/mfedhjbnhedbdlcccnefgfeaakhcbhjn) (works in Edge; Chrome version coming soon).

**From source (Chrome, Edge, Brave and other Chromium browsers):**
1. Download or clone this repository.
2. Open `chrome://extensions` (or `edge://extensions`).
3. Turn on **Developer mode**.
4. Click **Load unpacked** and select the `extension` folder.

## Use the library

```html
<script src="lib/mortgage.js"></script>
<script>
  const p = Mortgage.fullPayment({
    price: 400000, downPct: 10, ratePct: 6.5, years: 30,
    taxPct: 1.1, insuranceYr: 1800, hoa: 0
  });
  console.log(p.total.toFixed(2)); // monthly PITI + PMI
</script>
```

```js
// Node
const M = require("./lib/mortgage");
M.monthlyPayment(320000, 6.5, 30);            // 2022.62
M.amortization(200000, 7, 30, 200).length;    // months to payoff with $200/mo extra
M.affordablePrice({ incomeYr: 90000, debts: 400, down: 30000, ratePct: 6.5, taxPct: 1.1, insuranceYr: 1800 });
```

Run the tests with `node test/mortgage.test.js`.

## The formulas

**Monthly principal and interest.** With loan amount *L*, monthly rate *i* (annual rate / 12) and *n* monthly payments:

```
M = L × i / (1 − (1 + i)^−n)
```

**Full monthly payment.**

```
total = M + (price × tax rate / 12) + (insurance / 12) + PMI + HOA
PMI   = loan × PMI rate / 12, only when the down payment is under 20%
```

**Affordability (28/36 rule).** The housing payment, including tax, insurance and PMI, must stay under the smaller of 28% of gross monthly income and 36% of gross monthly income minus other monthly debts. The library finds the highest home price that fits by binary search.

A longer explanation, with worked examples, is in the guide [How mortgage interest is calculated](https://mortgagesmarttools.com/how-interest-is-calculated).

## More free calculators

The extension covers the essentials. MortgageSmartTools.com has calculators for specific situations:

- [Mortgage calculator with taxes, insurance and PMI](https://mortgagesmarttools.com/)
- [How much house can I afford?](https://mortgagesmarttools.com/how-much-can-i-afford)
- [Amortization schedule](https://mortgagesmarttools.com/amortization-schedule)
- [Extra payment calculator](https://mortgagesmarttools.com/extra-payment-guide)
- [Debt-to-income (DTI) calculator](https://mortgagesmarttools.com/dti-calculator)
- State calculators with county property tax rates from U.S. Census data: [Texas](https://mortgagesmarttools.com/texas-mortgage-calculator), [Florida](https://mortgagesmarttools.com/florida-mortgage-calculator), [California](https://mortgagesmarttools.com/california-mortgage-calculator), [New York](https://mortgagesmarttools.com/new-york-mortgage-calculator) and [more](https://mortgagesmarttools.com/guides)

## Contributing

Issues and pull requests are welcome, especially bug reports with the inputs that produced a wrong number.

## License

[MIT](LICENSE). Results are estimates for planning only, not a loan offer or financial advice.
