/** "2 sheets", "1.75 cu yd", "3 boxes" — abbreviations never get an "s". */
const ABBREV = /^(ft|sq ft|lf|lin ft|cu yd|cu ft|yd|lb|lbs|oz|in|gal|qt|sq|pc|pcs|ea)$/i;

export function pluralUnit(unit: string, qty: number): string {
  const u = unit.trim();
  if (qty === 1 || ABBREV.test(u) || /s$/i.test(u)) return u;
  if (/(x|ch|sh)$/i.test(u)) return u + "es";
  return u + "s";
}
