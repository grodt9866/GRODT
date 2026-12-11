/**
 * Crew timesheets and pay: the data model.
 *
 * v1 keeps all of this on the device (localStorage for records, IndexedDB for photos and videos).
 * Every record has a stable id and updatedAt so a v2 sync service (accounts + backend) can merge
 * records from several phones without changing these shapes.
 */

/** W-2 employee (overtime rules + employer burden apply) or 1099 subcontractor (paid as billed). */
export type WorkerKind = "employee" | "sub";

export interface Worker {
  id: string;
  name: string;
  kind: WorkerKind;
  /** Pay per hour (employees) or billed per hour (subs). */
  rate: number;
  /** Trade or role, e.g. "Drywall finisher". */
  role?: string;
  /** Subs: their company name. */
  company?: string;
  phone?: string;
  email?: string;
  /** How you usually pay them, and their handles for quick-pay links. */
  payMethod?: PayMethod;
  venmo?: string;
  cashApp?: string;
  zelle?: string;
  /** Off the active list (kept so old timecards still have a name). */
  inactive?: boolean;
  createdAt: string;
  updatedAt: string;
}

/**
 * draft: the worker is still filling it in.
 * submitted: sent to the contractor, waiting for approval.
 * approved: the contractor checked it; counts toward pay and job cost.
 * returned: the contractor flagged a problem (see reviewNote); not paid until fixed.
 * Paid is not a status: an entry is paid when payId is set.
 */
export type EntryStatus = "draft" | "submitted" | "approved" | "returned";

export interface MediaRef {
  id: string;
  kind: "photo" | "video";
  type: string;
  name: string;
  size: number;
}

/** One block of work on one day (a worker can have several a day, e.g. two jobs). */
export interface TimeEntry {
  id: string;
  workerId: string;
  /** Worker's name when the entry was made (for display if the worker record is missing). */
  workerName: string;
  /** Local calendar day the work started, YYYY-MM-DD. */
  date: string;
  /** Job this time is charged to (a Job id on the contractor's device). */
  jobId?: string;
  /** Job name as the worker saw it, or a free-text job. */
  jobName?: string;
  /** "07:00" style clock times. When both are set, hours = end - start - break. */
  start?: string;
  end?: string;
  breakMin?: number;
  /** Typed-in hours when no clock times are given. */
  hours?: number;
  /** Subs: a flat amount billed for this day/job (on top of any hours). */
  amount?: number;
  /** Daily log. */
  workDone: string;
  accomplished: string;
  notes?: string;
  media: MediaRef[];
  status: EntryStatus;
  reviewNote?: string;
  /** Pay rate frozen when the entry was approved, so a later raise doesn't change past pay. */
  rate?: number;
  /** Set when paid; points at a Payment. */
  payId?: string;
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
  approvedAt?: string;
}

export type PayMethod = "cash" | "check" | "zelle" | "venmo" | "cashapp" | "direct" | "payroll" | "other";

export const PAY_METHODS: { value: PayMethod; label: string }[] = [
  { value: "cash", label: "Cash" }, { value: "check", label: "Check" }, { value: "zelle", label: "Zelle" },
  { value: "venmo", label: "Venmo" }, { value: "cashapp", label: "Cash App" }, { value: "direct", label: "Direct deposit" },
  { value: "payroll", label: "Payroll service" }, { value: "other", label: "Other" },
];

/** A record that a worker was paid for a set of approved entries. */
export interface Payment {
  id: string;
  workerId: string;
  workerName: string;
  periodStart: string;
  periodEnd: string;
  entryIds: string[];
  regHours: number;
  otHours: number;
  dtHours: number;
  /** Gross pay (before any tax withholding). */
  gross: number;
  /** Gross + employer burden: what the work cost you. */
  laborCost: number;
  method: PayMethod;
  reference?: string;
  note?: string;
  paidOn: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * federal: over 40 hours in a workweek at 1.5x (Fair Labor Standards Act).
 * california: over 8 a day or 40 a week at 1.5x, over 12 a day at 2x, 7th straight day rules (Cal. Labor Code 510).
 * none: straight time (e.g. salaried or exempt crews).
 */
export type OvertimeRule = "federal" | "california" | "none";

export interface CrewSettings {
  overtimeRule: OvertimeRule;
  /** 0 = Sunday … 6 = Saturday. The workweek overtime is counted in. */
  weekStartsOn: number;
  payPeriod: "weekly" | "biweekly";
  /** A day that starts a pay period (biweekly periods count from it). */
  periodAnchor: string;
  /** Employer cost on top of gross pay for employees: payroll taxes, workers' comp, insurance. */
  burdenPct: number;
}

export const DEFAULT_CREW_SETTINGS: CrewSettings = {
  overtimeRule: "federal", weekStartsOn: 1, payPeriod: "weekly", periodAnchor: "2026-01-05", burdenPct: 7.65,
};

/** The worker's own profile on their phone (set from the contractor's invite link). */
export interface MyProfile {
  workerId: string;
  name: string;
  kind: WorkerKind;
  /** Who they work for, shown on the timesheet. */
  company?: string;
  /** Jobs the contractor shared in the invite link. */
  jobs: { id: string; name: string }[];
}
