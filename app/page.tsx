import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Estimator from "@/components/Estimator";
import Guide from "@/components/Guide";

const body = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Rideshare GST calculator for Australian drivers",
  description:
    "Free weekly, monthly or quarterly GST calculator for Uber and DiDi drivers, with PDF export.",
};

const FEATURES = [
  ["Your period", "Work out GST weekly, monthly or quarterly."],
  ["Real categories", "Income by platform and expenses with business use."],
  [
    "Take it with you",
    "Download a PDF summary for your records or accountant.",
  ],
];
const wrap = "mx-auto w-full max-w-5xl px-4 sm:px-6";
const link = "inline-flex min-h-11 items-center";

export default function Home() {
  return (
    <div
      className={`${body.className} min-h-screen scroll-smooth bg-[#f2f5f6] text-[#10212b]`}
    >
      <header className="bg-[#10212b] text-white">
        <nav
          className={`${wrap} flex flex-wrap items-center justify-between gap-3 py-3`}
        >
          <strong className="text-xl">GigTally</strong>
          <div className="flex gap-5">
            <a href="#calculator" className={link}>
              Calculator
            </a>
            <a href="#guide" className={link}>
              Guide
            </a>
          </div>
        </nav>
        <div className={`${wrap} flex flex-col items-start gap-5 py-14`}>
          <p className="font-semibold text-[#7ee2c4]">
            Built for Australian rideshare drivers
          </p>
          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-6xl">
            Know your GST before BAS day.
          </h1>
          <p className="max-w-xl text-lg text-[#c3d2da]">
            Add your income and costs, see what you owe and save a PDF. No
            sign-up, and nothing is stored.
          </p>
          <a
            href="#calculator"
            className={`${link} rounded-full bg-[#7ee2c4] px-6 font-bold text-[#10212b]`}
          >
            Start calculating
          </a>
        </div>
      </header>
      <ul className={`${wrap} grid gap-4 py-10 sm:grid-cols-3`}>
        {FEATURES.map(([title, text]) => (
          <li key={title} className="rounded-2xl bg-white p-6">
            <h2 className="text-lg font-bold">{title}</h2>
            <p className="mt-2 text-[#52616d]">{text}</p>
          </li>
        ))}
      </ul>
      <main id="calculator" className={wrap}>
        <Estimator />
      </main>
      <section id="guide" className={`${wrap} py-10`}>
        <Guide />
      </section>
      <footer className={`${wrap} pb-8 text-[13px] text-[#52616d]`}>
        An estimate, not tax advice. Never enter your tax file number. Not
        affiliated with Uber or DiDi.
      </footer>
    </div>
  );
}
