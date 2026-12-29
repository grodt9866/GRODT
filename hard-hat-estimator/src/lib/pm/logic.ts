import type { PMRecord, RecordOf, RecordType, Ref } from "./types";

/** Types that get a running number per project (RFI 1, RFI 2…). */
export const NUMBERED: Partial<Record<RecordType, string>> = { rfi: "RFI", submittal: "Submittal", punch: "Punch", meeting: "Meeting" };

export function nextNumber(existing: { number?: number }[]): number {
  return existing.reduce((m, r) => Math.max(m, r.number ?? 0), 0) + 1;
}

/** Blank fields for a new record of each type (everything a screen reads is always there). */
export function blank<T extends RecordType>(type: T, today = new Date().toISOString().slice(0, 10)): Omit<RecordOf<T>, "id" | "projectId" | "type" | "createdAt" | "updatedAt" | "createdBy" | "version"> {
  const d: Record<RecordType, object> = {
    company: { name: "", kind: "sub", trade: "", contact: "", phone: "", email: "", license: "", insuranceExpires: "", notes: "" },
    member: { name: "", role: "field", companyId: "", email: "", phone: "", title: "" },
    drawing: { sheet: "", title: "", discipline: "A", revisions: [] },
    document: { name: "", folder: "General", status: "draft", versions: [], approvals: [], notes: "" },
    rfi: { subject: "", question: "", status: "open", assigneeId: "", due: "", drawingId: "", drawingRev: "", costImpact: 0, scheduleDays: 0, responses: [], changeOrderId: "" },
    submittal: { title: "", specSection: "", companyId: "", reviewerId: "", due: "", status: "draft", versions: [], responses: [], notes: "" },
    task: { title: "", notes: "", assigneeId: "", due: "", status: "todo" },
    dailylog: { date: today, weather: "", tempF: 0, crews: [], workDone: "", delays: "", safety: "", notes: "", photoIds: [] },
    punch: { title: "", location: "", assigneeId: "", due: "", status: "open", drawingId: "", notes: "", photoIds: [] },
    meeting: { title: "", date: today, location: "", attendeeIds: [], items: [], notes: "" },
    photo: { fileId: "", name: "", mime: "", size: 0, caption: "", takenAt: today, location: "" },
  };
  return structuredClone(d[type]) as never;
}

/** What has to be filled in before a record can be saved. Returns problems, or [] when fine. */
export function validate(r: PMRecord, siblings: PMRecord[] = []): string[] {
  const p: string[] = [];
  const need = (v: string, label: string) => { if (!v?.trim()) p.push(`${label} is required.`); };
  const date = (v: string, label: string) => { if (v && !/^\d{4}-\d{2}-\d{2}$/.test(v)) p.push(`${label} must be a date.`); };
  switch (r.type) {
    case "company": need(r.name, "Company name"); if (r.email && !/^\S+@\S+\.\S+$/.test(r.email)) p.push("Email doesn't look right."); date(r.insuranceExpires, "Insurance expiry"); break;
    case "member": need(r.name, "Name"); if (r.email && !/^\S+@\S+\.\S+$/.test(r.email)) p.push("Email doesn't look right."); break;
    case "drawing":
      need(r.sheet, "Sheet number"); need(r.title, "Sheet title");
      if (siblings.some((s) => s.type === "drawing" && s.id !== r.id && s.sheet.trim().toLowerCase() === r.sheet.trim().toLowerCase())) p.push(`Sheet ${r.sheet} is already in the drawing set: add a revision to it instead.`);
      if (new Set(r.revisions.map((x) => x.rev.trim().toLowerCase())).size !== r.revisions.length) p.push("Two revisions have the same name.");
      break;
    case "document": need(r.name, "Document name"); break;
    case "rfi": need(r.subject, "Subject"); need(r.question, "Question"); date(r.due, "Due date");
      if (r.drawingId && !r.drawingRev) p.push("Pick the drawing revision the question is about.");
      if (!Number.isFinite(r.costImpact) || !Number.isFinite(r.scheduleDays)) p.push("Cost and schedule impact must be numbers.");
      break;
    case "submittal": need(r.title, "Title"); date(r.due, "Due date"); break;
    case "task": need(r.title, "Task"); date(r.due, "Due date"); break;
    case "dailylog": need(r.date, "Date"); date(r.date, "Date");
      if (siblings.some((s) => s.type === "dailylog" && s.id !== r.id && s.date === r.date)) p.push(`There's already a daily log for ${r.date}: add to that one.`);
      if (r.crews.some((c) => !(c.workers >= 0) || !(c.hours >= 0))) p.push("Crew workers and hours can't be negative.");
      break;
    case "punch": need(r.title, "Item"); date(r.due, "Due date"); break;
    case "meeting": need(r.title, "Meeting title"); need(r.date, "Date"); date(r.date, "Date"); break;
    case "photo": need(r.fileId, "Photo"); break;
  }
  return p;
}

const IGNORED = new Set(["id", "projectId", "type", "createdAt", "updatedAt", "createdBy", "version", "number", "comments"]);
const show = (v: unknown): string => {
  if (v === "" || v === undefined || v === null) return "blank";
  if (Array.isArray(v)) return `${v.length}`;
  if (typeof v === "object") return "changed";
  return String(v).length > 60 ? String(v).slice(0, 57) + "…" : String(v);
};
const LABELS: Record<string, string> = {
  status: "Status", assigneeId: "Assigned to", due: "Due", subject: "Subject", question: "Question", title: "Title", name: "Name",
  revisions: "Revisions", versions: "Versions", responses: "Responses", items: "Items", crews: "Crews", photoIds: "Photos", drawingRev: "Drawing revision",
  drawingId: "Drawing", costImpact: "Cost impact", scheduleDays: "Schedule impact (days)", role: "Role", approvals: "Approvals", attendeeIds: "Attendees",
};

/** Human list of what changed between two versions of a record, for the activity history. */
export function describeChanges(before: object | undefined, after: object, names: (key: string, v: unknown) => string = (_k, v) => show(v)): string[] {
  if (!before) return [];
  const b = before as Record<string, unknown>, a = after as Record<string, unknown>;
  const out: string[] = [];
  for (const k of new Set([...Object.keys(b), ...Object.keys(a)])) {
    if (IGNORED.has(k) || JSON.stringify(b[k]) === JSON.stringify(a[k])) continue;
    const label = LABELS[k] ?? k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
    if (Array.isArray(a[k]) && Array.isArray(b[k])) {
      const d = (a[k] as unknown[]).length - (b[k] as unknown[]).length;
      out.push(d > 0 ? `${label}: ${d} added` : d < 0 ? `${label}: ${-d} removed` : `${label}: edited`);
    } else if (typeof a[k] === "string" && String(a[k]).length > 60) out.push(`${label}: edited`);
    else out.push(`${label}: ${names(k, b[k])} → ${names(k, a[k])}`);
  }
  return out;
}

/** Every reference a record makes to other records. */
export function refsOf(r: PMRecord): Ref[] {
  const out: Ref[] = [];
  const add = (type: Ref["type"], id?: string) => { if (id) out.push({ type, id }); };
  switch (r.type) {
    case "member": add("company", r.companyId); break;
    case "rfi": add("drawing", r.drawingId); add("member", r.assigneeId); break;
    case "submittal": add("company", r.companyId); add("member", r.reviewerId); break;
    case "task": add("member", r.assigneeId); if (r.link) add(r.link.type, r.link.id); break;
    case "punch": add("drawing", r.drawingId); add("member", r.assigneeId); r.photoIds.forEach((p) => add("photo", p)); break;
    case "dailylog": r.photoIds.forEach((p) => add("photo", p)); r.crews.forEach((c) => add("company", c.companyId)); break;
    case "meeting": r.attendeeIds.forEach((m) => add("member", m)); r.items.forEach((i) => { add("member", i.ownerId); add("task", i.taskId); }); break;
  }
  return out;
}

/** Records that point at `id` (e.g. every RFI and punch item on a drawing). */
export function backlinks(id: string, all: PMRecord[]): PMRecord[] {
  return all.filter((r) => r.id !== id && refsOf(r).some((x) => x.id === id));
}

/** The latest revision of a drawing, and whether an RFI was asked against an older one. */
export const currentRev = (d: RecordOf<"drawing">) => d.revisions[d.revisions.length - 1];
export function staleRevision(rfi: { drawingRev: string }, drawing?: RecordOf<"drawing">): string | null {
  const cur = drawing && currentRev(drawing);
  return cur && rfi.drawingRev && cur.rev !== rfi.drawingRev ? cur.rev : null;
}

/** Suggest the next revision name: 0→1, A→B, Rev 3→Rev 4. */
export function nextRevName(prev?: string): string {
  if (!prev) return "0";
  const m = prev.match(/^(.*?)(\d+)$/);
  if (m) return m[1] + (Number(m[2]) + 1);
  if (/^[A-Y]$/i.test(prev)) return String.fromCharCode(prev.charCodeAt(0) + 1);
  return prev + "1";
}

export const isOverdue = (due: string, done: boolean, today = new Date().toISOString().slice(0, 10)) => Boolean(due) && !done && due < today;

/** Hours worked on a log (workers × hours, per crew). */
export const manHours = (log: RecordOf<"dailylog">) => log.crews.reduce((s, c) => s + (c.workers || 0) * (c.hours || 0), 0);
