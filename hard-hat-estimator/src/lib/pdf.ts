"use client";
import type { BusinessInfo } from "./business";
import type { ChangeOrder, Job } from "./jobs";
import type { QuoteMaterial } from "./quote";
import { pluralUnit } from "./units";
import { BRAND } from "./brand";

const money = (x: number) => x.toLocaleString("en-US", { style: "currency", currency: "USD" });

export interface QuoteData {
  job: Job;
  business: BusinessInfo;
  scope: string;
  total: number;
  materials: QuoteMaterial[];
  depositPct: number;
  deposit: number;
  balance: number;
  /** Payment rows (deposit, progress payments, final). When set, replaces the deposit / balance lines. */
  schedule?: { name: string; pct: number; amount: number }[];
  /** Optional materials vs labor split shown above the total. */
  split?: { materials: number; rest: number };
}

export function quoteNumber(job: Job) {
  const d = new Date(job.createdAt);
  return `Q-${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}-${job.id.replace(/-/g, "").slice(0, 4).toUpperCase()}`;
}

type Doc = InstanceType<typeof import("jspdf").jsPDF>;

/** Footer credit with a tappable link back to the free app (every quote is a referral). */
function madeWith(doc: Doc, W: number) {
  const url = BRAND.siteUrl ? BRAND.siteUrl + "/" : "";
  const text = `Made with Hard Hat Estimator${url ? " · " + url.replace(/^https?:\/\//, "") : ""} · free from @hardhat9956`;
  doc.setFont("helvetica", "normal"); doc.setFontSize(7.5); doc.setTextColor(150, 150, 150);
  if (url) doc.textWithLink(text, W / 2 - doc.getTextWidth(text) / 2, 764, { url });
  else doc.text(text, W / 2, 764, { align: "center" });
}

/** Brand bar + logo + business details. Returns the y to continue from. */
function drawHeader(doc: Doc, business: BusinessInfo, placeholder = true): number {
  const W = 612, M = 50, R = W - M;
  const grey = (v: number) => doc.setTextColor(v, v, v);
  const font = (style: "normal" | "bold", size: number) => { doc.setFont("helvetica", style); doc.setFontSize(size); };
  const q = { business };
  let y = 0;
  // Brand bar
  doc.setFillColor(245, 183, 0); doc.rect(0, 0, W, 6, "F");
  y = 44;

  // Header: logo (or placeholder) + business details
  if (q.business.logo) {
    try {
      const props = doc.getImageProperties(q.business.logo);
      const s = Math.min(120 / props.width, 56 / props.height);
      doc.addImage(q.business.logo, /^data:image\/jpe?g/i.test(q.business.logo) ? "JPEG" : "PNG", M, y, props.width * s, props.height * s);
    } catch { /* ignore bad image */ }
  } else if (placeholder) {
    doc.setDrawColor(200); doc.setLineDashPattern([3, 3], 0); doc.roundedRect(M, y, 100, 56, 4, 4);
    doc.setLineDashPattern([], 0); font("normal", 8); grey(160);
    doc.text("YOUR LOGO", M + 50, y + 31, { align: "center" });
  }
  grey(20); font("bold", 15);
  doc.text(q.business.name || "Your Business Name", R, y + 12, { align: "right" });
  font("normal", 9); grey(90);
  [q.business.phone, q.business.email, q.business.license && `Lic. # ${q.business.license}`].filter(Boolean)
    .forEach((c, i) => doc.text(String(c), R, y + 27 + i * 12, { align: "right" }));
  return y + 100;
}

/** "How to pay" block from the business profile, if set. Returns the y to continue from. */
function payInfo(doc: Doc, business: BusinessInfo, y: number, M: number, CW: number): number {
  const text = (business.payInfo ?? "").trim();
  if (!text) return y;
  doc.setFont("helvetica", "bold"); doc.setFontSize(8); doc.setTextColor(130, 130, 130);
  doc.text("HOW TO PAY", M, y); y += 12;
  doc.setFont("helvetica", "normal"); doc.setFontSize(9.5); doc.setTextColor(30, 30, 30);
  const lines = (doc.splitTextToSize(text, CW) as string[]).slice(0, 4);
  doc.text(lines, M, y);
  return y + lines.length * 12 + 12;
}

/** Client quote: one page, or more when the scope or materials list is long. jsPDF is loaded only when needed. */
export async function makeQuotePdf(q: QuoteData): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const W = 612, M = 50, R = W - M, CW = W - 2 * M;
  const grey = (v: number) => doc.setTextColor(v, v, v);
  const font = (style: "normal" | "bold", size: number) => { doc.setFont("helvetica", style); doc.setFontSize(size); };
  let y = 0;
  // Start a new page when the next block would run into the footer.
  const need = (h: number) => { if (y + h > 715) { doc.addPage(); y = 60; } };

  y = drawHeader(doc, q.business);

  // Title + meta
  grey(15); font("bold", 28); doc.text("Quote", M, y);
  const date = new Date();
  const valid = new Date(date.getTime() + 30 * 864e5);
  const meta: [string, string][] = [["Quote #", quoteNumber(q.job)], ["Date", date.toLocaleDateString("en-US")], ["Valid until", valid.toLocaleDateString("en-US")]];
  meta.forEach(([k, v], i) => {
    font("normal", 9); grey(120); doc.text(k, R - 90, y - 22 + i * 13, { align: "right" });
    grey(20); doc.text(v, R, y - 22 + i * 13, { align: "right" });
  });
  y += 14;
  doc.setDrawColor(225); doc.setLineWidth(0.75); doc.line(M, y, R, y);
  y += 22;

  // Parties
  const col2 = M + CW / 2;
  font("bold", 8); grey(130); doc.text("PREPARED FOR", M, y); doc.text("PROJECT", col2, y);
  font("normal", 10.5); grey(20);
  const forLines: string[] = [q.job.client || "—", ...(q.job.address ? doc.splitTextToSize(q.job.address, CW / 2 - 12) : [])];
  forLines.forEach((t, i) => doc.text(t, M, y + 15 + i * 13));
  const projLines: string[] = doc.splitTextToSize(q.job.name, CW / 2);
  projLines.forEach((t, i) => doc.text(t, col2, y + 15 + i * 13));
  y += 22 + Math.max(forLines.length, projLines.length) * 13 + 8;

  // Scope
  font("bold", 8); grey(130); doc.text("SCOPE OF WORK", M, y); y += 14;
  font("normal", 10); grey(30);
  const scopeLines: string[] = doc.splitTextToSize(q.scope || "See project details.", CW);
  scopeLines.forEach((t) => { need(14); doc.text(t, M, y); y += 13.5; });
  y += 12;

  // Materials table
  if (q.materials.length) {
    need(60);
    font("bold", 8); grey(130); doc.text("MATERIALS INCLUDED", M, y); y += 8;
    doc.setFillColor(244, 244, 244); doc.rect(M, y, CW, 18, "F");
    font("bold", 8.5); grey(80);
    doc.text("Item", M + 8, y + 12); doc.text("Qty", R - 90, y + 12, { align: "right" }); doc.text("Unit", R - 8, y + 12, { align: "right" });
    y += 18;
    font("normal", 9.5); grey(25); doc.setDrawColor(232);
    q.materials.forEach((m) => {
      if (y + 18 > 715) { doc.addPage(); y = 60; font("normal", 9.5); grey(25); doc.setDrawColor(232); }
      doc.text(m.name, M + 8, y + 13);
      doc.text(String(m.qty), R - 90, y + 13, { align: "right" });
      doc.text(pluralUnit(m.unit, m.qty), R - 8, y + 13, { align: "right" });
      y += 18; doc.line(M, y, R, y);
    });
    y += 18;
  }

  // Total block, terms and signature stay together.
  const onePage = doc.getNumberOfPages() === 1;
  const pay = q.schedule ?? (q.depositPct > 0 ? [
    { name: `Deposit due on acceptance`, pct: q.depositPct, amount: q.deposit },
    { name: "Balance due on completion", pct: 100 - q.depositPct, amount: q.balance },
  ] : []);
  // Longer payment schedules start the total block higher so a short quote stays on one page.
  if (onePage) y = Math.max(y, (q.split ? 470 : 500) - Math.max(0, pay.length - 2) * 14 - (q.business.payInfo?.trim() ? 60 : 0));
  const payH = q.business.payInfo?.trim() ? 24 + Math.min(4, (doc.splitTextToSize(q.business.payInfo.trim(), CW) as string[]).length) * 12 : 0;
  need((q.split ? 26 : 0) + 168 + (pay.length ? 18 + pay.length * 14 : 0) + payH);
  if (q.split) {
    font("normal", 9.5); grey(40);
    doc.text("Materials (incl. tax)", M + 2, y); doc.text(money(q.split.materials), R - 2, y, { align: "right" });
    y += 14; doc.text("Labor, equipment & other costs", M + 2, y); doc.text(money(q.split.rest), R - 2, y, { align: "right" });
    y += 12;
  }
  doc.setFillColor(12, 12, 12); doc.roundedRect(M, y, CW, 58, 6, 6, "F");
  font("bold", 10); doc.setTextColor(255, 255, 255); doc.text("TOTAL PRICE", M + 18, y + 25);
  font("normal", 8.5); grey(170); doc.text("Materials, labor and listed costs", M + 18, y + 39);
  font("bold", 24); doc.setTextColor(245, 183, 0); doc.text(money(q.total), R - 18, y + 37, { align: "right" });
  y += 58;
  if (pay.length) {
    y += 4; font("normal", 9.5); grey(40);
    pay.forEach((r) => { y += 14; doc.text(`${r.name} (${+r.pct.toFixed(2)}%)`, M + 2, y); doc.text(money(r.amount), R - 2, y, { align: "right" }); });
  }
  y += 22;
  y = payInfo(doc, q.business, y, M, CW);

  // Terms
  font("normal", 8.5); grey(110);
  const terms = doc.splitTextToSize(
    "This quote covers the scope above. Changes to the scope, hidden conditions or code-required work may change the price and will be agreed in writing before work proceeds. Valid for 30 days from the date above.",
    CW,
  );
  doc.text(terms, M, y); y += terms.length * 11 + 30;

  // Acceptance
  if (doc.getNumberOfPages() === 1) y = Math.min(Math.max(y, 660), 700);
  doc.setDrawColor(60); doc.setLineWidth(0.6);
  doc.line(M, y, M + 230, y); doc.line(M + 260, y, M + 400, y); doc.line(M + 420, y, R, y);
  font("normal", 8); grey(110);
  doc.text("Client signature", M, y + 11); doc.text("Printed name", M + 260, y + 11); doc.text("Date", M + 420, y + 11);

  // Footer
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    font("normal", 7.5); grey(150);
    doc.text("Estimates for planning only. Check plans, local code and manufacturer instructions before ordering or building.", W / 2, 752, { align: "center" });
    if (pages > 1) doc.text(`Page ${p} of ${pages}`, R, 30, { align: "right" });
    madeWith(doc, W);
  }

  return doc.output("blob");
}

export function quoteFileName(job: Job) {
  return `Quote ${quoteNumber(job)} - ${job.name.replace(/[^\w\- ]+/g, "").trim() || "Job"}.pdf`;
}

/** Use the phone's share sheet (with the PDF if supported), else download. */
export async function shareQuote(blob: Blob, job: Job, total: number): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], quoteFileName(job), { type: "application/pdf" });
  const text = `Quote for ${job.name}: ${money(total)}`; // the PDF itself links back to the app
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

export interface BidPackage {
  job: Job;
  /** Project name bidders see (not the job name). */
  title: string;
  business: BusinessInfo;
  trade: string;
  area: string;
  due: string;
  scope: string;
  notes: string;
  materials: QuoteMaterial[];
}

export function rfbNumber(job: Job) {
  return quoteNumber(job).replace(/^Q-/, "RFB-");
}

/** One-page Request for Bid: scope and quantities, never prices. */
export async function makeBidRequestPdf(b: BidPackage): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const W = 612, M = 50, R = W - M, CW = W - 2 * M;
  const grey = (v: number) => doc.setTextColor(v, v, v);
  const font = (style: "normal" | "bold", size: number) => { doc.setFont("helvetica", style); doc.setFontSize(size); };
  let y = drawHeader(doc, b.business);
  const need = (h: number) => { if (y + h > 715) { doc.addPage(); y = 60; } };

  grey(15); font("bold", 26); doc.text("Request for Bid", M, y);
  const meta: [string, string][] = [["RFB #", rfbNumber(b.job)], ["Date", new Date().toLocaleDateString("en-US")], ["Bids due", b.due ? new Date(b.due + "T12:00").toLocaleDateString("en-US") : "ASAP"]];
  meta.forEach(([k, v], i) => {
    font("normal", 9); grey(120); doc.text(k, R - 90, y - 22 + i * 13, { align: "right" });
    grey(20); doc.text(v, R, y - 22 + i * 13, { align: "right" });
  });
  y += 14; doc.setDrawColor(225); doc.setLineWidth(0.75); doc.line(M, y, R, y); y += 22;

  const col2 = M + CW / 2;
  font("bold", 8); grey(130); doc.text("PROJECT", M, y); doc.text("TRADE / LOCATION", col2, y);
  font("normal", 10.5); grey(20);
  const proj: string[] = doc.splitTextToSize(b.title, CW / 2 - 12);
  proj.forEach((t, i) => doc.text(t, M, y + 15 + i * 13));
  const where = [b.trade || "General", b.area || "Location on request"];
  where.forEach((t, i) => doc.text(t, col2, y + 15 + i * 13));
  y += 22 + Math.max(proj.length, where.length) * 13 + 8;

  font("bold", 8); grey(130); doc.text("SCOPE OF WORK", M, y); y += 14;
  font("normal", 10); grey(30);
  const scope: string[] = doc.splitTextToSize(b.scope || "See quantities below.", CW);
  scope.forEach((t) => { need(14); doc.text(t, M, y); y += 13.5; });
  if (b.notes.trim()) {
    y += 6; font("bold", 8); grey(130); doc.text("NOTES", M, y); y += 14; font("normal", 10); grey(30);
    (doc.splitTextToSize(b.notes.trim(), CW) as string[]).forEach((t) => { need(14); doc.text(t, M, y); y += 13.5; });
  }
  y += 12;

  if (b.materials.length) {
    need(60);
    font("bold", 8); grey(130); doc.text("ESTIMATED QUANTITIES (VERIFY ON SITE)", M, y); y += 8;
    doc.setFillColor(244, 244, 244); doc.rect(M, y, CW, 18, "F");
    font("bold", 8.5); grey(80);
    doc.text("Item", M + 8, y + 12); doc.text("Qty", R - 90, y + 12, { align: "right" }); doc.text("Unit", R - 8, y + 12, { align: "right" });
    y += 18; font("normal", 9.5); grey(25); doc.setDrawColor(232);
    b.materials.forEach((m) => {
      if (y + 18 > 715) { doc.addPage(); y = 60; font("normal", 9.5); grey(25); doc.setDrawColor(232); }
      doc.text(m.name, M + 8, y + 13); doc.text(String(m.qty), R - 90, y + 13, { align: "right" });
      doc.text(pluralUnit(m.unit, m.qty), R - 8, y + 13, { align: "right" });
      y += 18; doc.line(M, y, R, y);
    });
    y += 18;
  }

  // What to include (kept together with the reply line and fine print)
  if (doc.getNumberOfPages() === 1) y = Math.max(y, 520);
  need(190);
  doc.setFillColor(12, 12, 12); doc.roundedRect(M, y, CW, 96, 6, 6, "F");
  font("bold", 10); doc.setTextColor(245, 183, 0); doc.text("PLEASE INCLUDE WITH YOUR BID", M + 18, y + 24);
  font("normal", 9.5); doc.setTextColor(235, 235, 235);
  ["Total price (labor + materials, or labor only if stated)", "Earliest start date and number of working days", "Contractor license # and proof of liability insurance", "What is excluded"]
    .forEach((t, i) => doc.text(`•  ${t}`, M + 18, y + 44 + i * 13));
  y += 120;

  font("normal", 9.5); grey(40);
  const reply = [b.business.name, b.business.phone, b.business.email].filter(Boolean).join("  ·  ");
  if (reply) { doc.text(`Send bids to: ${reply}`, M, y); y += 16; }
  font("normal", 8.5); grey(110);
  doc.text(doc.splitTextToSize("Quantities are estimates for bidding only. Bidders should verify measurements and conditions on site. This request is not a contract or a promise to award work.", CW), M, y);

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    font("normal", 7.5); grey(150);
    if (pages > 1) doc.text(`Page ${p} of ${pages}`, R, 30, { align: "right" });
    madeWith(doc, W);
  }
  return doc.output("blob");
}

export function bidRequestFileName(job: Job, title: string) {
  return `Request for Bid ${rfbNumber(job)} - ${title.replace(/[^\w\- ]+/g, "").trim() || "Project"}.pdf`;
}

/** Share any PDF (plus text) through the phone's share sheet, else download it. */
export async function sharePdf(blob: Blob, name: string, title: string, text: string): Promise<"shared" | "downloaded" | "cancelled"> {
  const file = new File([blob], name, { type: "application/pdf" });
  try {
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title, text });
      return "shared";
    }
  } catch (e) {
    if ((e as Error).name === "AbortError") return "cancelled";
  }
  downloadBlob(blob, name);
  return "downloaded";
}

export interface ChangeOrderData {
  job: Job;
  business: BusinessInfo;
  co: ChangeOrder;
  /** The original quote total. */
  original: number;
  /** Sum of change orders numbered before this one. */
  prior: number;
}

export function changeOrderFileName(job: Job, co: ChangeOrder) {
  return `Change Order ${co.number} - ${quoteNumber(job)} - ${job.name.replace(/[^\w\- ]+/g, "").trim() || "Project"}.pdf`;
}

/** One-page change order: what changes, the price change, and the new contract total, with a signature line. */
export async function makeChangeOrderPdf(c: ChangeOrderData): Promise<Blob> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const W = 612, M = 50, R = W - M, CW = W - 2 * M;
  const grey = (v: number) => doc.setTextColor(v, v, v);
  const font = (style: "normal" | "bold", size: number) => { doc.setFont("helvetica", style); doc.setFontSize(size); };
  let y = drawHeader(doc, c.business);
  const need = (h: number) => { if (y + h > 715) { doc.addPage(); y = 60; } };

  grey(15); font("bold", 26); doc.text(`Change Order #${c.co.number}`, M, y);
  const meta: [string, string][] = [["For quote #", quoteNumber(c.job)], ["Date", new Date(c.co.createdAt).toLocaleDateString("en-US")]];
  meta.forEach(([k, v], i) => {
    font("normal", 9); grey(120); doc.text(k, R - 90, y - 16 + i * 13, { align: "right" });
    grey(20); doc.text(v, R, y - 16 + i * 13, { align: "right" });
  });
  y += 14; doc.setDrawColor(225); doc.setLineWidth(0.75); doc.line(M, y, R, y); y += 22;

  const col2 = M + CW / 2;
  font("bold", 8); grey(130); doc.text("CLIENT", M, y); doc.text("PROJECT", col2, y);
  font("normal", 10.5); grey(20);
  const forLines: string[] = [c.job.client || "—", ...(c.job.address ? doc.splitTextToSize(c.job.address, CW / 2 - 12) : [])];
  forLines.forEach((t, i) => doc.text(t, M, y + 15 + i * 13));
  const projLines: string[] = doc.splitTextToSize(c.job.name, CW / 2);
  projLines.forEach((t, i) => doc.text(t, col2, y + 15 + i * 13));
  y += 22 + Math.max(forLines.length, projLines.length) * 13 + 8;

  font("bold", 8); grey(130); doc.text("CHANGE", M, y); y += 15;
  font("bold", 11); grey(20);
  (doc.splitTextToSize(c.co.title || "Change to scope", CW) as string[]).forEach((t) => { need(15); doc.text(t, M, y); y += 15; });
  font("normal", 10); grey(30);
  (doc.splitTextToSize(c.co.description || "", CW) as string[]).forEach((t) => { need(14); doc.text(t, M, y); y += 13.5; });
  y += 18;

  need(240);
  const row = (k: string, v: string, bold = false) => {
    font(bold ? "bold" : "normal", 10); grey(bold ? 15 : 40);
    doc.text(k, M + 2, y); doc.text(v, R - 2, y, { align: "right" }); y += 18;
  };
  row("Original quote", money(c.original));
  if (c.prior !== 0) row("Earlier change orders", money(c.prior));
  row(`This change order${c.co.amount < 0 ? " (credit)" : ""}`, money(c.co.amount), true);
  y += 2;
  doc.setFillColor(12, 12, 12); doc.roundedRect(M, y, CW, 52, 6, 6, "F");
  font("bold", 10); doc.setTextColor(255, 255, 255); doc.text("NEW CONTRACT TOTAL", M + 18, y + 31);
  font("bold", 22); doc.setTextColor(245, 183, 0); doc.text(money(c.original + c.prior + c.co.amount), R - 18, y + 33, { align: "right" });
  y += 74;

  y = payInfo(doc, c.business, y, M, CW);
  font("normal", 8.5); grey(110);
  const terms = doc.splitTextToSize("By signing, both parties agree to this change to the scope and price. All other terms of the original quote stay the same. Work on this change starts once it is signed.", CW);
  doc.text(terms, M, y); y += terms.length * 11 + 44;

  doc.setDrawColor(60); doc.setLineWidth(0.6);
  doc.line(M, y, M + 230, y); doc.line(M + 260, y, M + 400, y); doc.line(M + 420, y, R, y);
  font("normal", 8); grey(110);
  doc.text("Client signature", M, y + 11); doc.text("Printed name", M + 260, y + 11); doc.text("Date", M + 420, y + 11);

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    if (pages > 1) { font("normal", 7.5); grey(150); doc.text(`Page ${p} of ${pages}`, R, 30, { align: "right" }); }
    madeWith(doc, W);
  }
  return doc.output("blob");
}

// ---------- Invoice ----------

export interface InvoicePdfData {
  job: Job;
  business: BusinessInfo;
  invoice: import("./invoice").Invoice;
  /** Contract so far, for the summary box. */
  billing?: { total: number; invoiced: number; paid: number };
}

const fmtDate = (d: string) => (d ? new Date(d + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");

/** A client invoice: header, bill-to, line items, payments, balance due, how to pay. */
export async function makeInvoicePdf(d: InvoicePdfData): Promise<Blob> {
  const { invoiceTotals, lineAmount, TERMS } = await import("./invoice");
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  // Layout follows a Canva reference: dark header band, yellow accent, striped items, yellow balance bar.
  const W = 612, M = 46, R = W - M, CW = W - 2 * M;
  const INK: [number, number, number] = [28, 30, 33];
  const YEL: [number, number, number] = [245, 183, 0];
  const PANEL: [number, number, number] = [236, 238, 241];
  const grey = (v: number) => doc.setTextColor(v, v, v);
  const font = (style: "normal" | "bold", size: number) => { doc.setFont("helvetica", style); doc.setFontSize(size); };
  const label = (s: string, x: number, yy: number, w: number) => {
    font("bold", 9.5); doc.setTextColor(...INK); doc.text(s.toUpperCase(), x, yy);
    doc.setDrawColor(...INK); doc.setLineWidth(0.9); doc.line(x, yy + 6, x + w, yy + 6);
  };
  const inv = d.invoice;
  const t = invoiceTotals(inv);
  const biz = d.business;
  const BOTTOM = 712;
  let y = 0;
  const need = (h: number) => { if (y + h > BOTTOM) { doc.addPage(); y = 56; } };

  // Header band: logo + business name on the left, INVOICE on the right
  const BAND = 78;
  doc.setFillColor(...INK); doc.rect(0, 0, W, BAND, "F");
  let nameX = M;
  if (biz.logo) {
    try {
      const props = doc.getImageProperties(biz.logo);
      const s = Math.min(90 / props.width, 46 / props.height);
      const w = props.width * s, h = props.height * s;
      doc.setFillColor(255, 255, 255); doc.roundedRect(M - 4, (BAND - h) / 2 - 4, w + 8, h + 8, 4, 4, "F");
      doc.addImage(biz.logo, /^data:image\/jpe?g/i.test(biz.logo) ? "JPEG" : "PNG", M, (BAND - h) / 2, w, h);
      nameX = M + w + 16;
    } catch { /* ignore bad image */ }
  }
  doc.setTextColor(255, 255, 255); font("bold", 22);
  const nameLines = doc.splitTextToSize(biz.name || "Your Business Name", R - 190 - nameX) as string[];
  doc.text(nameLines.slice(0, 2), nameX, nameLines.length > 1 ? 36 : 48);
  doc.setTextColor(...YEL); font("bold", 32); doc.text("INVOICE", R, 51, { align: "right" });

  // Contact details (left) and invoice meta (right)
  y = BAND + 26;
  font("normal", 9); grey(85);
  const contact = [biz.phone, biz.email, biz.license && `Lic. # ${biz.license}`].filter(Boolean) as string[];
  contact.forEach((c, i) => doc.text(c, M, y + i * 13));
  const meta: [string, string][] = [["Invoice #", inv.number], ["Date", fmtDate(inv.issued)], ["Due date", inv.terms === "receipt" ? "On receipt" : fmtDate(inv.due)], ["Quote #", quoteNumber(d.job)]];
  meta.forEach(([k, v], i) => {
    font("bold", 9); doc.setTextColor(...INK); doc.text(`${k}:`, R - 150, y + i * 13);
    font("normal", 9); grey(40); doc.text(v, R, y + i * 13, { align: "right" });
  });
  if (t.total > 0 && t.balance <= 0) {
    const sx = M + (contact.length ? 200 : 0);
    doc.setDrawColor(30, 140, 70); doc.setLineWidth(1.8); doc.roundedRect(sx, y - 12, 74, 30, 4, 4);
    font("bold", 15); doc.setTextColor(30, 140, 70); doc.text("PAID", sx + 37, y + 8, { align: "center" });
  }
  y += Math.max(contact.length, meta.length) * 13 + 22;

  // Bill to / Project
  const colW = CW / 2 - 18, col2 = M + CW / 2 + 18;
  label("Bill to", M, y, colW); label("Project", col2, y, colW);
  y += 24;
  font("normal", 10); grey(30);
  const forLines: string[] = [d.job.client || "—", ...(d.job.address ? doc.splitTextToSize(d.job.address, colW) as string[] : [])];
  forLines.forEach((s, i) => doc.text(s, M, y + i * 13.5));
  font("bold", 10); doc.setTextColor(...INK);
  const projLines: string[] = doc.splitTextToSize(d.job.name, colW);
  projLines.forEach((s, i) => doc.text(s, col2, y + i * 13.5));
  if (d.job.address) {
    font("normal", 10); grey(30);
    (doc.splitTextToSize(d.job.address, colW) as string[]).forEach((s, i) => doc.text(s, col2, y + (projLines.length + i) * 13.5));
  }
  const projCount = projLines.length + (d.job.address ? (doc.splitTextToSize(d.job.address, colW) as string[]).length : 0);
  y += Math.max(forLines.length, projCount) * 13.5 + 18;

  // Line items: grey header, zebra rows
  const cQty = R - 190, cRate = R - 95;
  const head = () => {
    doc.setFillColor(...PANEL); doc.rect(M, y, CW, 24, "F");
    font("bold", 9); doc.setTextColor(...INK);
    doc.text("Description", M + 10, y + 15.5); doc.text("Qty", cQty, y + 15.5, { align: "right" });
    doc.text("Rate", cRate, y + 15.5, { align: "right" }); doc.text("Amount", R - 10, y + 15.5, { align: "right" });
    y += 24;
  };
  head();
  inv.lines.forEach((l, idx) => {
    font("normal", 9.5);
    const desc: string[] = doc.splitTextToSize(l.description || "—", cQty - M - 60);
    const h = Math.max(24, desc.length * 12 + 12);
    if (y + h > BOTTOM) { doc.addPage(); y = 56; head(); font("normal", 9.5); }
    if (idx % 2 === 1) { doc.setFillColor(248, 249, 250); doc.rect(M, y, CW, h, "F"); }
    grey(30); desc.forEach((s, i) => doc.text(s, M + 10, y + 15.5 + i * 12));
    doc.text(String(+l.qty.toFixed(2)), cQty, y + 15.5, { align: "right" });
    doc.text(money(l.rate), cRate, y + 15.5, { align: "right" });
    doc.text(money(lineAmount(l)), R - 10, y + 15.5, { align: "right" });
    y += h;
    doc.setDrawColor(226, 228, 231); doc.setLineWidth(0.6); doc.line(M, y, R, y);
  });
  y += 22;

  // Totals + yellow balance bar
  const paid = inv.payments.filter((x) => x.amount > 0);
  need(70 + paid.length * 16);
  const TX = M + CW / 2 + 10;
  const totalRow = (k: string, v: string) => {
    font("bold", 9.5); doc.setTextColor(...INK); doc.text(k, TX, y);
    font("normal", 9.5); grey(40); doc.text(v, R - 10, y, { align: "right" }); y += 17;
  };
  totalRow("Subtotal", money(t.total));
  if (paid.length) paid.forEach((p) => totalRow(`Paid ${fmtDate(p.date)}${p.method ? ` (${p.method})` : ""}`, `-${money(p.amount)}`));
  else totalRow("Payments received", money(0));
  y += 2;
  doc.setFillColor(...YEL); doc.rect(TX - 10, y, R - TX + 10, 36, "F");
  font("bold", 12); doc.setTextColor(...INK);
  doc.text("BALANCE DUE", TX, y + 22.5);
  font("bold", 15); doc.text(money(Math.max(0, t.balance)), R - 10, y + 23.5, { align: "right" });
  y += 36 + 13;
  font("normal", 8.5); grey(110);
  doc.text(inv.terms === "receipt" ? "Due on receipt" : `Due by ${fmtDate(inv.due)}`, R - 10, y, { align: "right" });
  y += 24;

  // Contract summary panel
  if (d.billing && d.billing.total > 0) {
    const rows: [string, number][] = [["Contract incl. change orders", d.billing.total], ["Invoiced to date", d.billing.invoiced], ["Paid to date", d.billing.paid], ["Remaining on contract", Math.max(0, d.billing.total - d.billing.paid)]];
    const ph = 38 + rows.length * 14 + 10;
    need(ph + 10);
    doc.setFillColor(...PANEL); doc.rect(M, y, CW, ph, "F");
    font("bold", 12); doc.setTextColor(...INK); doc.text("Contract Summary", M + 16, y + 24);
    doc.setDrawColor(...INK); doc.setLineWidth(0.6); doc.line(M + 16, y + 31, M + 260, y + 31);
    font("normal", 9.5); grey(40);
    rows.forEach(([k, v], i) => { doc.text(k, M + 16, y + 46 + i * 14); doc.text(money(v), M + 260, y + 46 + i * 14, { align: "right" }); });
    y += ph + 24;
  }

  // Payment instructions | Terms
  const termText = TERMS.find((x) => x.value === inv.terms)?.label ?? "";
  const payLines = (biz.payInfo ?? "").trim() ? (doc.splitTextToSize((biz.payInfo ?? "").trim(), colW) as string[]).slice(0, 6) : [];
  const termLines = doc.splitTextToSize(`${termText}. Please include invoice ${inv.number} with your payment.${[biz.phone, biz.email].some(Boolean) ? ` Questions? ${[biz.phone, biz.email].filter(Boolean).join(" · ")}` : ""}`, colW) as string[];
  const notes = inv.notes.trim() ? (doc.splitTextToSize(inv.notes.trim(), CW) as string[]).slice(0, 8) : [];
  need(40 + Math.max(payLines.length, termLines.length) * 12);
  doc.setDrawColor(200, 203, 207); doc.setLineWidth(0.6); doc.line(M, y, R, y);
  y += 18;
  const leftTitle = payLines.length ? "Payment instructions" : "";
  if (leftTitle) { font("bold", 10); doc.setTextColor(...INK); doc.text(leftTitle, M, y); doc.setLineWidth(0.6); doc.setDrawColor(...INK); doc.line(M, y + 5, M + colW, y + 5); }
  const tx = payLines.length ? col2 : M, tw = payLines.length ? colW : CW;
  font("bold", 10); doc.setTextColor(...INK); doc.text("Terms", tx, y); doc.line(tx, y + 5, tx + tw, y + 5);
  font("normal", 9); grey(50);
  payLines.forEach((s, i) => doc.text(s, M, y + 20 + i * 12));
  (payLines.length ? termLines : doc.splitTextToSize(termLines.join(" "), CW) as string[]).forEach((s, i) => doc.text(s, tx, y + 20 + i * 12));
  y += 20 + Math.max(payLines.length, termLines.length) * 12 + 14;
  if (notes.length) {
    need(24 + notes.length * 12);
    font("bold", 10); doc.setTextColor(...INK); doc.text("Notes", M, y); y += 15;
    font("normal", 9); grey(50); doc.text(notes, M, y); y += notes.length * 12 + 10;
  }

  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p);
    font("bold", 11); doc.setTextColor(...INK);
    doc.text(`Thank you for your business${biz.name ? `, from ${biz.name}` : ""}.`, M, 742);
    if (pages > 1) { font("normal", 7.5); grey(150); doc.text(`Page ${p} of ${pages}`, R, p === 1 ? BAND + 14 : 30, { align: "right" }); }
    madeWith(doc, W);
  }
  return doc.output("blob");
}

export function invoiceFileName(job: Job, number: string) {
  return `Invoice ${number} - ${job.name.replace(/[^\w\- ]+/g, "").trim() || "Job"}.pdf`;
}
