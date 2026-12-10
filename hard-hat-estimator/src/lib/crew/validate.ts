/** Shape checks for crew records coming back from a backup file. */
import type { CrewSettings, Payment } from "./types";
import { isYmd } from "./pay";

const num = (x: unknown) => typeof x === "number" && Number.isFinite(x) && x >= 0 && x < 1e9;
const str = (x: unknown, max = 5000) => typeof x === "string" && x.length <= max;

export function isPayment(p: unknown): p is Payment {
  const o = p as Payment;
  return !!o && typeof o === "object" && str(o.id, 100) && str(o.workerId, 100) && str(o.workerName, 300) && isYmd(o.periodStart) && isYmd(o.periodEnd)
    && Array.isArray(o.entryIds) && o.entryIds.length <= 1000 && o.entryIds.every((x) => str(x, 100))
    && [o.regHours, o.otHours, o.dtHours, o.gross, o.laborCost].every(num) && str(o.method, 20) && (o.reference === undefined || str(o.reference, 100))
    && (o.note === undefined || str(o.note, 2000)) && isYmd(o.paidOn) && str(o.createdAt, 40) && str(o.updatedAt, 40);
}

export function isCrewSettings(s: unknown): s is CrewSettings {
  const o = s as CrewSettings;
  return !!o && typeof o === "object" && ["federal", "california", "none"].includes(o.overtimeRule) && Number.isInteger(o.weekStartsOn) && o.weekStartsOn >= 0 && o.weekStartsOn <= 6
    && (o.payPeriod === "weekly" || o.payPeriod === "biweekly") && isYmd(o.periodAnchor) && num(o.burdenPct) && o.burdenPct <= 200;
}
