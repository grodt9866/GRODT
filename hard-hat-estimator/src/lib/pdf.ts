"use client";
import type { BusinessInfo } from "./business";
import type { Job } from "./jobs";
import type { QuoteMaterial } from "./quote";

const money = (x: number) => x.toLocaleString("en-US", { style: "currency", currency: "USD" });

export interface QuoteData {
  job: Job;
  business: BusinessInfo;
  scope: string;
  total: number;
  materials: QuoteMaterial[];
}

/** One-page client quote. jsPDF is loaded only when needed. */
export async function makeQuotePdf(q: QuoteData): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const W = 612, M = 48;
  let y = M;

  // Header: logo (or placeholder) + business details
  if (q.business.logo) {
    try {
      const props = doc.getImageProperties(q.business.logo);
      const s = Math.min(110 / props.width, 70 / props.height);
      doc.addImage(q.business.logo, "PNG", M, y, props.width * s, props.height * s);
    } catch { /* ignore bad image */ }
  } else {
    doc.setDrawColor(170); doc.setLineDashPattern([4, 3], 0); doc.rect(M, y, 110, 70);
    doc.setLineDashPattern([], 0); doc.setFontSize(10); doc.setTextColor(150);
    doc.text("YOUR LOGO", M + 55, y + 39, { align: "center" });
  }
  doc.setTextColor(0);
  doc.setFont("helvetica", "bold"); doc.setFontSize(16);
  doc.text(q.business.name || "Your Business Name", W - M, y + 14, { align: "right" });
  doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  const contact = [q.business.phone, q.business.email, q.business.license && `License # ${q.business.license}`].filter(Boolean) as string[];
  contact.forEach((c, i) => doc.text(c, W - M, y + 30 + i * 13, { align: "right" }));
  y += 86;

  doc.setFillColor(245, 183, 0); doc.rect(M, y, W - 2 * M, 5, "F");
  y += 34;

  doc.setFont("helvetica", "bold"); doc.setFontSize(26); doc.text("QUOTE", M, y);
  doc.setFont("helvetica", "normal"); doc.setFontSize(10);
  const date = new Date();
  const valid = new Date(date.getTime() + 30 * 864e5);
  doc.text(`Date: ${date.toLocaleDateString("en-US")}`, W - M, y - 14, { align: "right" });
  doc.text(`Quote #: ${q.job.id.slice(0, 8).toUpperCase()}`, W - M, y - 1, { align: "right" });
  doc.text(`Valid until: ${valid.toLocaleDateString("en-US")}`, W - M, y + 12, { align: "right" });
  y += 30;

  doc.setFont("helvetica", "bold"); doc.setFontSize(10); doc.text("PREPARED FOR", M, y); doc.text("PROJECT", W / 2, y);
  doc.setFont("helvetica", "normal"); doc.setFontSize(11);
  const forLines = [q.job.client || "—", ...(q.job.address ? doc.splitTextToSize(q.job.address, W / 2 - M - 10) : [])];
  forLines.forEach((t: string, i: number) => doc.text(t, M, y + 15 + i * 14));
  doc.splitTextToSize(q.job.name, W / 2 - M).forEach((t: string, i: number) => doc.text(t, W / 2, y + 15 + i * 14));
  y += 26 + Math.max(forLines.length, 1) * 14;

  // Scope
  doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.text("Scope of work", M, y); y += 16;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10.5);
  const scopeLines: string[] = doc.splitTextToSize(q.scope || "See project details.", W - 2 * M).slice(0, 14);
  scopeLines.forEach((t) => { doc.text(t, M, y); y += 14; });
  y += 10;

  // Materials included
  if (q.materials.length) {
    doc.setFont("helvetica", "bold"); doc.setFontSize(12); doc.text("Materials included", M, y); y += 16;
    doc.setFont("helvetica", "normal"); doc.setFontSize(10);
    const list = q.materials.slice(0, 20);
    const half = Math.ceil(list.length / 2);
    list.forEach((m, i) => {
      const col = i < half ? 0 : 1, row = i < half ? i : i - half;
      doc.text(`${m.qty} ${m.unit}${m.qty === 1 ? "" : "s"} — ${m.name}`, M + col * ((W - 2 * M) / 2), y + row * 13);
    });
    y += half * 13 + 14;
  }

  // Total
  y = Math.max(y, 520);
  doc.setFillColor(11, 11, 11); doc.rect(M, y, W - 2 * M, 54, "F");
  doc.setTextColor(255); doc.setFont("helvetica", "bold"); doc.setFontSize(14);
  doc.text("TOTAL PRICE", M + 16, y + 33);
  doc.setTextColor(245, 183, 0); doc.setFontSize(24);
  doc.text(money(q.total), W - M - 16, y + 35, { align: "right" });
  doc.setTextColor(0);
  y += 78;

  doc.setFont("helvetica", "normal"); doc.setFontSize(9);
  const terms = doc.splitTextToSize(
    "Price includes materials, labor and listed costs for the scope above. Changes to the scope, hidden conditions or code-required work may change the price. This quote is valid for 30 days.",
    W - 2 * M,
  );
  doc.text(terms, M, y); y += terms.length * 11 + 28;

  doc.setDrawColor(0);
  doc.line(M, y, M + 250, y); doc.line(W - M - 150, y, W - M, y);
  doc.text("Accepted by (signature)", M, y + 12); doc.text("Date", W - M - 150, y + 12);

  doc.setFontSize(8); doc.setTextColor(120);
  doc.text("Estimates for planning only. Check plans, local code and manufacturer instructions before ordering or building.", W / 2, 750, { align: "center" });
  doc.text("Made with Hard Hat Estimator · Hard Hat Facts · @hardhat9956", W / 2, 762, { align: "center" });

  return doc.output("blob");
}

export function quoteFileName(job: Job) {
  return `Quote - ${job.name.replace(/[^\w\- ]+/g, "").trim() || "Job"}.pdf`;
}

/** Use the phone's share sheet (with the PDF if supported), else download. */
export async function shareQuote(blob: Blob, job: Job, total: number): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], quoteFileName(job), { type: "application/pdf" });
  const text = `Quote for ${job.name}: ${money(total)}`;
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: `Quote – ${job.name}`, text });
      return "shared";
    }
  } catch (e) {
    if ((e as Error).name === "AbortError") return "cancelled";
  }
  downloadBlob(blob, quoteFileName(job));
  return "downloaded";
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}
