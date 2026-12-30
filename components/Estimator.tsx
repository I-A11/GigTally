"use client";

import { useState } from "react";
import {
  CAR_LIMIT,
  EXPENSE_GROUPS,
  INCOME,
  PERIODS,
  calculate,
  parseAmount,
  type Period,
} from "@/lib/estimate";

const money = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
});
const card = "flex flex-col gap-4 rounded-2xl bg-white p-5 sm:p-7";
const grid = "grid gap-4 sm:grid-cols-2";

export default function Estimator() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [boughtCar, setBoughtCar] = useState(false);
  const [period, setPeriod] = useState<Period>("quarterly");
  const { noun } = PERIODS[period];

  const read = (id: string, fallback = 0, max = Infinity) => {
    const raw = values[id] ?? "";
    if (raw.trim() === "") return fallback;
    const n = parseAmount(raw);
    if (n === null || n > max) return fallback;
    return n;
  };

  const field = (
    id: string,
    label: string,
    placeholder = "0.00",
    max = Infinity,
  ) => {
    const n = parseAmount(values[id] ?? "");
    const bad = n === null || n > max;
    return (
      <label className="flex flex-col gap-1 text-sm">
        {label}
        <input
          inputMode="decimal"
          value={values[id] ?? ""}
          placeholder={placeholder}
          onChange={(e) => setValues({ ...values, [id]: e.target.value })}
          aria-invalid={bad}
          className="h-12 w-full rounded-[10px] border border-[#7a8794] px-3.5 text-base aria-invalid:border-red-700"
        />
        {bad && (
          <span className="text-red-700">
            {max === 100 ? "Enter 0 to 100." : "Enter a number of 0 or more."}
          </span>
        )}
      </label>
    );
  };

  const items = EXPENSE_GROUPS.flatMap((g) => [...g.items]);
  const isInvalid = (id: string, max = Infinity) => {
    const raw = values[id] ?? "";
    if (raw.trim() === "") return false;
    const n = parseAmount(raw);
    return n === null || n > max;
  };
  const invalid = [
    ...INCOME.map((i) => isInvalid(i.key)),
    ...items.flatMap((item) => [
      isInvalid(item.key),
      ...("receiptGst" in item
        ? [
            isInvalid(
              `${item.key}Gst`,
              (parseAmount(values[item.key] ?? "") ?? 0) / 11 + 0.01,
            ),
          ]
        : []),
      isInvalid(`${item.key}Use`, 100),
    ]),
    ...(boughtCar ? [isInvalid("car"), isInvalid("carUse", 100)] : []),
    isInvalid("salary"),
  ].some(Boolean);
  const r = calculate({
    period,
    income: INCOME.map((i) => read(i.key)),
    expenses: items.map((item) => {
      const amount = read(item.key);
      const gst = "noGst" in item ? 0 : undefined;
      return { amount, gst, usePct: read(`${item.key}Use`, 100, 100) };
    }),
    car: boughtCar
      ? { price: read("car"), usePct: read("carUse", 100, 100) }
      : undefined,
    salary: read("salary"),
  });
  const show = (n: number) => (invalid ? "–" : money.format(n));

  const download = async () => {
    const { exportPdf } = await import("@/lib/pdf");
    const entered = (id: string, label: string) => {
      const amount = read(id);
      return amount ? [[label, money.format(amount)] as [string, string]] : [];
    };
    exportPdf(noun, [
      ["Income", INCOME.flatMap((i) => entered(i.key, i.label))],
      [
        "Expenses",
        items.flatMap((i) =>
          entered(
            i.key,
            `${i.label} (${read(`${i.key}Use`, 100, 100)}% business)`,
          ),
        ),
      ],
      [
        "Vehicle purchase",
        boughtCar
          ? entered("car", `Price (${read("carUse", 100, 100)}% business)`)
          : [],
      ],
      [
        "Summary",
        [
          ["GST on income", show(r.gstOnIncome)],
          ["GST credits", show(r.gstCredits)],
          [
            r.netGst < 0 ? "GST refund" : "Net GST payable",
            show(Math.abs(r.netGst)),
          ],
          ["Estimated income tax", show(r.periodTax)],
        ],
      ],
    ]);
  };

  return (
    <div className="flex flex-col gap-6">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 font-semibold">
          How often do you want to calculate?
        </legend>
        {(Object.keys(PERIODS) as Period[]).map((p) => (
          <label
            key={p}
            className="flex min-h-11 cursor-pointer items-center rounded-full border border-[#0b6b57] bg-white px-5 font-semibold has-checked:bg-[#0b6b57] has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              name="period"
              className="sr-only"
              checked={period === p}
              onChange={() => setPeriod(p)}
            />
            {PERIODS[p].label}
          </label>
        ))}
      </fieldset>
      <section className={card}>
        <h2 className="text-xl font-bold">Income this {noun}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {INCOME.map((i) => (
            <div key={i.key}>{field(i.key, i.label)}</div>
          ))}
        </div>
      </section>

      {EXPENSE_GROUPS.map((group) => (
        <section key={group.title} className={card}>
          <h2 className="text-xl font-bold">{group.title}</h2>
          {group.items.map((item) => (
            <fieldset key={item.key} className="border-t border-[#c9d3d9] pt-3">
              <legend className="pr-2 font-semibold">{item.label}</legend>
              <div className={grid}>
                {field(item.key, "Amount ($)")}
                {field(`${item.key}Use`, "Business use (%)", "100", 100)}
              </div>
            </fieldset>
          ))}
        </section>
      ))}

      <section className={card}>
        <label className="flex min-h-11 items-center gap-3 font-semibold">
          <input
            type="checkbox"
            className="size-5"
            checked={boughtCar}
            onChange={(e) => setBoughtCar(e.target.checked)}
          />
          I bought a vehicle this {noun}
        </label>
        {boughtCar && (
          <>
            <div className={grid}>
              {field("car", "Price incl. GST ($)")}
              {field("carUse", "Business use (%)", "100", 100)}
            </div>
            <p className="text-sm text-[#52616d]">
              For a car bought from a GST-registered seller. The credit is
              capped at 1/11 of {money.format(CAR_LIMIT)}. Some vehicles are
              exempt from the cap, so check with your accountant.
            </p>
          </>
        )}
      </section>

      <section
        aria-live="polite"
        className="flex flex-col gap-4 rounded-2xl bg-[#10212b] p-5 text-white sm:p-7"
      >
        <h2 className="text-2xl font-bold">Your GST for the {noun}</h2>
        <dl className={grid}>
          {[
            ["Total income", show(r.totalIncome)],
            ["GST on income", show(r.gstOnIncome)],
            ["Total expenses", show(r.totalExpenses)],
            ["GST credits", show(r.gstCredits)],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-[#1b323f] p-4">
              <dt className="text-sm text-[#c3d2da]">{label}</dt>
              <dd className="text-2xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-[#2d4553] pt-4">
          <span className="text-lg">
            {r.netGst < 0 ? "GST refund" : "Net GST payable"}
          </span>
          <strong className="text-4xl text-[#7ee2c4]">
            {show(Math.abs(r.netGst))}
          </strong>
        </div>
        {invalid && <p>Fix the highlighted fields to see your result.</p>}
      </section>

      <section className={card}>
        <h2 className="text-xl font-bold">
          Income tax to set aside (optional)
        </h2>
        {field("salary", "Yearly income from other work ($)")}
        <p>
          About <strong>{show(r.periodTax)}</strong> for this {noun}, assuming
          the rest of the year looks like it.
        </p>
        <p className="text-sm text-[#52616d]">
          2026–27 resident rates. Excludes Medicare levy, tax offsets and
          vehicle depreciation.
        </p>
      </section>
      <button
        type="button"
        onClick={download}
        disabled={
          invalid || (r.totalIncome + r.totalExpenses === 0 && !boughtCar)
        }
        className="min-h-12 rounded-full bg-[#0b6b57] px-6 font-bold text-white disabled:opacity-50"
      >
        Download PDF summary
      </button>
    </div>
  );
}
