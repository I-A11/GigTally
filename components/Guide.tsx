const TOPICS = [
  { title: "How rideshare GST works", body: ["Your fares include GST, so one eleventh of them belongs to the ATO. Count the full fare, including surge and tolls paid back to you, before platform fees.", "Example: $4,400 of DiDi fares contains $400 of GST."] },
  { title: "Uber, DiDi and other platforms", body: ["Add up every platform you drive for. Taxi travel, including rideshare, needs GST registration from your first fare. The $75,000 threshold does not apply to it."] },
  { title: "Your BAS each quarter", body: ["G1 is total sales including GST. 1A is the GST on those sales. G10 and G11 are capital and non-capital purchases. 1B is your GST credits. You pay 1A minus 1B, or receive a refund."] },
  { title: "Work out your GST step by step", body: ["1. Download your platform statements and tax invoices.", "2. Divide total income by 11.", "3. Gather expense invoices and note the GST on each.", "4. Keep only the business share: $200 of GST at 80% business use is a $160 credit.", "5. Subtract your credits from the GST on income."] },
];

export default function Guide() {
  return (
    <div className="flex flex-col gap-3">
      <h2 className="text-3xl font-bold">Rideshare GST guide</h2>
      {TOPICS.map((t) => (
        <details key={t.title} className="rounded-2xl bg-white p-5">
          <summary className="cursor-pointer text-lg font-semibold">{t.title}</summary>
          {t.body.map((p) => <p key={p} className="mt-3 max-w-prose text-[#52616d]">{p}</p>)}
        </details>
      ))}
    </div>
  );
}
