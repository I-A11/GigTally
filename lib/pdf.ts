import { jsPDF } from "jspdf";

export type Section = [title: string, rows: [string, string][]];

export function buildPdf(noun: string, sections: Section[]) {
  const doc = new jsPDF();
  let y = 20;
  const line = (left: string, right = "", bold = false, size = 11) => {
    if (y > 280) { doc.addPage(); y = 20; }
    doc.setFont("helvetica", bold ? "bold" : "normal").setFontSize(size);
    doc.text(left, 20, y);
    if (right) doc.text(right, 190, y, { align: "right" });
    y += 8;
  };
  line(`Rideshare GST summary (one ${noun})`, "", true, 16);
  line(`Created ${new Date().toLocaleDateString("en-AU")}. Period dates: ____________`);
  for (const [title, rows] of sections) {
    if (!rows.length) continue;
    y += 4;
    line(title, "", true, 13);
    rows.forEach(([label, value]) => line(label, value));
  }
  y += 6;
  line("An estimate, not tax advice. Excludes Medicare levy and tax offsets.", "", false, 9);
  return doc;
}

export const exportPdf = (noun: string, sections: Section[]) =>
  buildPdf(noun, sections).save(`gst-summary-${noun}.pdf`);
