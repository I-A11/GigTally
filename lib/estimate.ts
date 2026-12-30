// 2026–27 figures. Update each financial year.
export const CAR_LIMIT = 69883;
const BRACKETS = [
  [18200, 0.15],
  [45000, 0.3],
  [135000, 0.37],
  [190000, 0.45],
] as const;

export const INCOME = [
  { key: "uber", label: "Uber income" },
  { key: "didi", label: "DiDi income" },
  { key: "other", label: "Other platform income" },
] as const;

// receiptGst: GST is often not 1/11, so the driver copies it from the invoice.
export const EXPENSE_GROUPS = [
  {
    title: "Platform fees and tolls",
    items: [
      { key: "fees", label: "Platform service fees" },
      { key: "tolls", label: "Tolls" },
    ],
  },
  {
    title: "Vehicle expenses",
    items: [
      { key: "fuel", label: "Fuel" },
      { key: "insurance", label: "Comprehensive insurance" },
      { key: "repairs", label: "Repairs and servicing" },
      { key: "rego", label: "Registration (no GST)", noGst: true },
      { key: "cleaning", label: "Cleaning" },
      { key: "rental", label: "Car rental" },
    ],
  },
  {
    title: "Other business expenses",
    items: [
      { key: "phone", label: "Mobile phone" },
      { key: "accountant", label: "Accountant fee" },
      { key: "misc", label: "Other expense" },
    ],
  },
] as const;

export const PERIODS = {
  weekly: { label: "Weekly", noun: "week", perYear: 52 },
  monthly: { label: "Monthly", noun: "month", perYear: 12 },
  quarterly: { label: "Quarterly", noun: "quarter", perYear: 4 },
} as const;
export type Period = keyof typeof PERIODS;

export type Expense = { amount: number; usePct: number; gst?: number };
export type Input = {
  period: Period;
  income: number[];
  expenses: Expense[];
  car?: { price: number; usePct: number };
  salary: number; // yearly income from other work
};

export function incomeTax(income: number): number {
  return BRACKETS.reduce((tax, [from, rate], i) => {
    const to = BRACKETS[i + 1]?.[0] ?? Infinity;
    return tax + Math.max(0, Math.min(income, to) - from) * rate;
  }, 0);
}

const sum = (n: number[]) => n.reduce((a, b) => a + b, 0);
const round = (n: number) => Math.round(n * 100) / 100;

/** Income and expense figures are for one period. */
export function calculate({ period, income, expenses, car, salary }: Input) {
  const totalIncome = sum(income);
  const gstOnIncome = totalIncome / 11;
  const totalExpenses = sum(expenses.map((e) => e.amount));
  const expenseCredits = sum(
    expenses.map((e) => ((e.gst ?? e.amount / 11) * e.usePct) / 100),
  );
  const carCredit = car
    ? (Math.min(car.price, CAR_LIMIT) / 11) * (car.usePct / 100)
    : 0;
  const gstCredits = expenseCredits + carCredit;

  // Income tax: annualise the period. The car purchase (depreciation) is left out.
  const deductions =
    sum(expenses.map((e) => (e.amount * e.usePct) / 100)) - expenseCredits;
  const { perYear } = PERIODS[period];
  const yearProfit = Math.max(
    0,
    (totalIncome - gstOnIncome - deductions) * perYear,
  );
  const periodTax =
    (incomeTax(salary + yearProfit) - incomeTax(salary)) / perYear;

  return {
    totalIncome: round(totalIncome),
    gstOnIncome: round(gstOnIncome),
    totalExpenses: round(totalExpenses),
    gstCredits: round(gstCredits),
    netGst: round(gstOnIncome - gstCredits),
    periodTax: round(periodTax),
  };
}

/** Accepts "$5,000", "80%" or "". Returns null for anything else, including negatives. */
export function parseAmount(raw: string): number | null {
  const s = raw.replace(/[$,%\s]/g, "");
  if (s === "") return 0;
  return /^(\d+(\.\d*)?|\.\d+)$/.test(s) ? Number(s) : null;
}
