# GigTally

GigTally is a free rideshare GST estimator for Australian drivers. Estimate GST for a week, month, or quarter, include income from multiple platforms and business-use expenses, and download a PDF summary for your records or accountant.

The calculator runs without an account, and entered figures are not saved by the app.

## Features

- Estimate GST on income and eligible expense credits.
- Enter income from Uber, DiDi, and other platforms.
- Add common vehicle, platform, and business expenses with business-use percentages.
- Include a vehicle purchase and apply the car cost limit used by the estimate.
- Optionally estimate income tax to set aside using the app's 2026–27 resident tax rates.
- Download a PDF summary of the calculation.
- Read a short guide to rideshare GST and BAS figures.

## Getting started

### Requirements

- Node.js
- npm

### Install and run locally

```bash
git clone <your-repository-url>
cd rideshare-tax
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available commands

```bash
npm run dev       # Start the development server
npm run build     # Create a production build
npm run start     # Run the production build
npm run lint      # Check the project with ESLint
npx vitest run    # Run the tests
```

## Calculation notes

The app estimates GST on fares as one-eleventh of the entered income, then subtracts estimated GST credits based on expenses and their business-use percentages. Registration and other expense-specific GST rules may affect the amount you can claim. The optional income-tax estimate annualises the selected period and excludes the Medicare levy, tax offsets, and vehicle depreciation.

Tax rules, rates, and limits can change. Check your figures against current Australian Taxation Office guidance and speak with a registered tax professional about your circumstances.

## Built with

- [Next.js](https://nextjs.org/) and [React](https://react.dev/)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [jsPDF](https://github.com/parallax/jsPDF)
- [Vitest](https://vitest.dev/)

## Disclaimer

GigTally provides estimates for general information only. It is not tax, financial, or legal advice, and it is not affiliated with Uber, DiDi, or the Australian Taxation Office. Do not enter your tax file number or other sensitive information.
