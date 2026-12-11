/**
 * Project management data model. Every record belongs to one project (a Job's id)
 * and lives in the shared project database (see store.ts). Records point at each
 * other by id, so an RFI knows its drawing and revision, a punch item its drawing,
 * a task the meeting item it came from, and so on.
 */

export type Role = "owner" | "admin" | "pm" | "super" | "sub" | "field";
export const ROLES: { value: Role; label: string }[] = [
  { value: "owner", label: "Owner" }, { value: "admin", label: "Administrator" }, { value: "pm", label: "Project manager" },
  { value: "super", label: "Superintendent" }, { value: "sub", label: "Subcontractor" }, { value: "field", label: "Field worker" },
];

export type RecordType =
  | "member" | "company" | "drawing" | "document" | "rfi" | "submittal" | "task" | "dailylog" | "punch" | "meeting" | "photo";

/** Companies are shared by every project on this device. */
export const ORG = "_org";

/** A reference from one record to another. */
export interface Ref { type: RecordType; id: string }

export interface Comment { id: string; at: string; by: string; text: string }

interface Base<T extends RecordType> {
  id: string;
  projectId: string;
  type: T;
  createdAt: string;
  updatedAt: string;
  /** Name of the person who made it (no accounts yet: the "I am" person on this device). */
  createdBy: string;
  /** Goes up by one on every save; older versions are kept in history. */
  version: number;
  /** RFI 1, 2, 3… per project, for numbered types. */
  number?: number;
  comments?: Comment[];
}

export interface FileRef { fileId: string; name: string; mime: string; size: number }

export type CompanyKind = "gc" | "sub" | "supplier" | "owner" | "design" | "other";
export interface Company extends Base<"company"> {
  name: string; kind: CompanyKind; trade: string; contact: string; phone: string; email: string;
  license: string; insuranceExpires: string; notes: string;
}

export interface Member extends Base<"member"> {
  name: string; role: Role; companyId: string; email: string; phone: string; title: string;
}

export interface DrawingRevision extends FileRef { id: string; rev: string; issuedAt: string; note: string; by: string }
export type Discipline = "A" | "S" | "M" | "E" | "P" | "C" | "L" | "G" | "O";
export interface Drawing extends Base<"drawing"> {
  sheet: string; title: string; discipline: Discipline; revisions: DrawingRevision[];
}

export type ApprovalStatus = "draft" | "review" | "approved" | "rejected";
export interface DocVersion extends FileRef { id: string; at: string; by: string; note: string }
export interface Approval { id: string; at: string; by: string; decision: "approved" | "rejected" | "submitted"; note: string }
export interface DocumentRec extends Base<"document"> {
  name: string; folder: string; status: ApprovalStatus; versions: DocVersion[]; approvals: Approval[]; notes: string;
}

export interface Response { id: string; at: string; by: string; text: string; official: boolean }
export type RfiStatus = "open" | "answered" | "closed";
export interface Rfi extends Base<"rfi"> {
  subject: string; question: string; status: RfiStatus; assigneeId: string; due: string;
  drawingId: string; /** The revision the question was asked against. */ drawingRev: string;
  costImpact: number; scheduleDays: number; responses: Response[]; changeOrderId: string;
}

export type SubmittalStatus = "draft" | "submitted" | "approved" | "noted" | "revise" | "rejected";
export interface Submittal extends Base<"submittal"> {
  title: string; specSection: string; companyId: string; reviewerId: string; due: string; status: SubmittalStatus;
  versions: DocVersion[]; responses: Response[]; notes: string;
}

export type TaskStatus = "todo" | "doing" | "done";
export interface Task extends Base<"task"> {
  title: string; notes: string; assigneeId: string; due: string; status: TaskStatus; link?: Ref;
}

export interface Crew { id: string; companyId: string; name: string; workers: number; hours: number; work: string }
export interface DailyLog extends Base<"dailylog"> {
  date: string; weather: string; tempF: number; crews: Crew[]; workDone: string; delays: string; safety: string; notes: string; photoIds: string[];
}

export type PunchStatus = "open" | "ready" | "closed";
export interface Punch extends Base<"punch"> {
  title: string; location: string; assigneeId: string; due: string; status: PunchStatus; drawingId: string; notes: string; photoIds: string[];
}

export interface MeetingItem { id: string; topic: string; notes: string; ownerId: string; due: string; done: boolean; taskId: string }
export interface Meeting extends Base<"meeting"> {
  title: string; date: string; location: string; attendeeIds: string[]; items: MeetingItem[]; notes: string;
}

export interface Photo extends Base<"photo">, FileRef {
  caption: string; takenAt: string; location: string;
}

export type PMRecord = Company | Member | Drawing | DocumentRec | Rfi | Submittal | Task | DailyLog | Punch | Meeting | Photo;
export type RecordOf<T extends RecordType> = Extract<PMRecord, { type: T }>;

/** One line in a project's activity history (the audit trail). */
export interface Activity {
  id: string; projectId: string; at: string; by: string;
  action: "created" | "updated" | "deleted" | "commented" | "revised" | "answered" | "approved" | "rejected" | "submitted" | "imported";
  ref: Ref; title: string; changes: string[];
}

/** A stored file (drawing sheet, document, photo). */
export interface StoredFile { id: string; projectId: string; name: string; mime: string; size: number; blob: Blob; createdAt: string }
