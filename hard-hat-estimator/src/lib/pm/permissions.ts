import type { RecordType, Role } from "./types";

/**
 * Who may do what on a project. One table, used by every screen.
 *
 * v1 has no accounts, so the role is the one picked for "I am" on this device:
 * this keeps a sub's or field worker's phone simple and stops slips, but it is
 * not security. With accounts (v2) the server checks the same table.
 */
export type Action =
  | "view" | "create" | "edit" | "delete"
  | "answer"        // official RFI answer / submittal review
  | "approve"       // document approval
  | "revise"        // publish a new drawing revision
  | "manageTeam"    // add people and companies, change roles
  | "viewMoney";    // budget, change order amounts, cost impact

type Grant = Partial<Record<Action, boolean | "own">>;
const ALL: Grant = { view: true, create: true, edit: true, delete: true, answer: true, approve: true, revise: true, manageTeam: true, viewMoney: true };

const FIELD_TYPES: RecordType[] = ["dailylog", "photo", "punch", "task"];

/** What each role may do to each record type. "own" = only records they made or are assigned to. */
const MATRIX: Record<Role, (t: RecordType) => Grant> = {
  owner: () => ALL,
  admin: () => ALL,
  pm: () => ALL,
  super: (t) => {
    if (t === "member" || t === "company") return { view: true };
    if (t === "drawing" || t === "document") return { view: true, create: true, edit: "own" };
    if (t === "submittal") return { view: true };
    return { view: true, create: true, edit: true, delete: "own" };
  },
  sub: (t) => {
    if (t === "member" || t === "company" || t === "drawing" || t === "document" || t === "meeting") return { view: true };
    if (t === "rfi" || t === "submittal") return { view: true, create: true, edit: "own" };
    if (FIELD_TYPES.includes(t)) return { view: true, create: true, edit: "own" };
    return { view: true };
  },
  field: (t) => {
    if (t === "dailylog" || t === "photo") return { view: true, create: true, edit: "own" };
    if (t === "punch" || t === "task") return { view: true, edit: "own" };
    if (t === "drawing" || t === "rfi" || t === "meeting" || t === "member") return { view: true };
    return {};
  },
};

/** Project-wide actions (not tied to one record type). */
const PROJECT: Record<Role, Partial<Record<"manageTeam" | "viewMoney", boolean>>> = {
  owner: { manageTeam: true, viewMoney: true },
  admin: { manageTeam: true, viewMoney: true },
  pm: { manageTeam: true, viewMoney: true },
  super: {},
  sub: {},
  field: {},
};

export function can(role: Role, action: Action, type?: RecordType, own = false): boolean {
  if (action === "manageTeam" || action === "viewMoney") return Boolean(PROJECT[role]?.[action]);
  if (!type) return false;
  const g = MATRIX[role]?.(type)?.[action];
  return g === true || (g === "own" && own);
}

export const ROLE_SUMMARY: Record<Role, string> = {
  owner: "Everything, including the team and the money.",
  admin: "Everything, including the team and the money.",
  pm: "Everything, including the team and the money.",
  super: "Runs the field: logs, punch, tasks, RFIs, meetings. No costs or team changes.",
  sub: "Sees drawings; makes RFIs, submittals, logs and photos; edits only their own.",
  field: "Daily logs and photos; updates the punch items and tasks they're given.",
};
