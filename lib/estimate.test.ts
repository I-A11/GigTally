import { describe, expect, it } from "vitest";
import { calculate, incomeTax, parseAmount } from "./estimate";

const base = { period: "quarterly" as const, income: [0], expenses: [], salary: 0 };

describe("calculate", () => {
  it("combines platforms and takes 1/11", () => {
    expect(calculate({ ...base, income: [6600, 4400] }).gstOnIncome).toBe(1000);
  });
  it("applies business use to credits", () => {
    expect(calculate({ ...base, expenses: [{ amount: 2200, usePct: 80 }] }).gstCredits).toBe(160);
  });
  it("uses the GST on the receipt when given", () => {
    expect(calculate({ ...base, expenses: [{ amount: 1100, usePct: 50, gst: 40 }] }).gstCredits).toBe(20);
  });
  it("caps the car credit at the car limit", () => {
    const r = calculate({ ...base, car: { price: 90000, usePct: 100 } });
    expect(r.gstCredits).toBe(6353);
    expect(r.netGst).toBe(-6353);
  });
  it("estimates quarterly income tax", () => {
    expect(calculate({ ...base, income: [11000], salary: 60000 }).periodTax).toBe(3000);
  });
  it("annualises weekly and monthly figures", () => {
    expect(calculate({ ...base, period: "weekly", income: [1100], salary: 60000 }).periodTax).toBe(300);
    expect(calculate({ ...base, period: "monthly", income: [2200], salary: 60000 }).periodTax).toBe(600);
  });
  it("applies brackets and parses input", () => {
    expect(Math.round(incomeTax(200000))).toBe(55870);
    expect(parseAmount("$5,000")).toBe(5000);
    expect(parseAmount("-1")).toBeNull();
  });
});
