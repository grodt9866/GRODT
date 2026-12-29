import type { RecordType } from "./types";

export type Tone = "neutral" | "hat" | "good" | "bad";

/** Status choices and how each one looks, per record type. */
export const STATUSES: Partial<Record<RecordType, { value: string; label: string; tone: Tone; done?: boolean }[]>> = {
  rfi: [{ value: "open", label: "Open", tone: "hat" }, { value: "answered", label: "Answered", tone: "good" }, { value: "closed", label: "Closed", tone: "neutral", done: true }],
  submittal: [
    { value: "draft", label: "Draft", tone: "neutral" }, { value: "submitted", label: "In review", tone: "hat" },
    { value: "approved", label: "Approved", tone: "good", done: true }, { value: "noted", label: "Approved as noted", tone: "good", done: true },
    { value: "revise", label: "Revise & resubmit", tone: "bad" }, { value: "rejected", label: "Rejected", tone: "bad", done: true },
  ],
  task: [{ value: "todo", label: "To do", tone: "hat" }, { value: "doing", label: "Doing", tone: "hat" }, { value: "done", label: "Done", tone: "good", done: true }],
  punch: [{ value: "open", label: "Open", tone: "hat" }, { value: "ready", label: "Ready to check", tone: "good" }, { value: "closed", label: "Closed", tone: "neutral", done: true }],
  document: [{ value: "draft", label: "Draft", tone: "neutral" }, { value: "review", label: "In review", tone: "hat" }, { value: "approved", label: "Approved", tone: "good", done: true }, { value: "rejected", label: "Rejected", tone: "bad" }],
};

export const isDone = (type: RecordType, status: string) => Boolean(STATUSES[type]?.find((s) => s.value === status)?.done);
export const statusOf = (type: RecordType, status: string) => STATUSES[type]?.find((s) => s.value === status);

export const DISCIPLINES = [
  { value: "A", label: "Architectural" }, { value: "S", label: "Structural" }, { value: "M", label: "Mechanical" }, { value: "E", label: "Electrical" },
  { value: "P", label: "Plumbing" }, { value: "C", label: "Civil" }, { value: "L", label: "Landscape" }, { value: "G", label: "General" }, { value: "O", label: "Other" },
] as const;

export const COMPANY_KINDS = [
  { value: "gc", label: "General contractor" }, { value: "sub", label: "Subcontractor" }, { value: "supplier", label: "Supplier" },
  { value: "owner", label: "Owner / client" }, { value: "design", label: "Architect / engineer" }, { value: "other", label: "Other" },
] as const;

/** Workspace sections, in menu order. */
export const SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "drawing", label: "Drawings", type: "drawing" },
  { id: "document", label: "Documents", type: "document" },
  { id: "rfi", label: "RFIs", type: "rfi" },
  { id: "submittal", label: "Submittals", type: "submittal" },
  { id: "task", label: "Tasks", type: "task" },
  { id: "dailylog", label: "Daily logs", type: "dailylog" },
  { id: "punch", label: "Punch list", type: "punch" },
  { id: "meeting", label: "Meetings", type: "meeting" },
  { id: "photo", label: "Photos", type: "photo" },
  { id: "team", label: "Team", type: "member" },
  { id: "activity", label: "Activity" },
] as const;
export type SectionId = (typeof SECTIONS)[number]["id"];

export const SINGULAR: Record<RecordType, string> = {
  member: "person", company: "company", drawing: "drawing", document: "document", rfi: "RFI", submittal: "submittal", task: "task",
  dailylog: "daily log", punch: "punch item", meeting: "meeting", photo: "photo",
};
