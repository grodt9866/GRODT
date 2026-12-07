/**
 * Calculator links that open pre-filled, e.g. for a video's "link in bio":
 *   /drywall/?l=12&w=12&h=8&ceiling=yes
 * Accepts each field's own key, plus short aliases. Unknown keys are ignored.
 */
export interface PrefillField {
  key: string;
  type: "number" | "toggle" | "segmented" | "select";
  options?: { value: string | number | boolean }[];
}

const ALIASES: Record<string, string> = {
  l: "length", len: "length", w: "width", h: "height", t: "thicknessIn", thick: "thicknessIn",
  d: "holeDiaIn", depth: "holeDepthIn", wall: "wallLength", oc: "spacing", waste: "wastePct",
};

export function parsePrefill(fields: PrefillField[], params: URLSearchParams): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const [rawKey, rawVal] of params) {
    const key = ALIASES[rawKey] ?? rawKey;
    const f = fields.find((x) => x.key === key);
    if (!f) continue;
    const v = rawVal.trim();
    if (f.type === "number") {
      // Plain decimals only (no "1e308"), within a sane size for a job site.
      if (/^\d{1,6}(\.\d{1,3})?$/.test(v)) {
        const num = parseFloat(v);
        if (num <= 100000) out[key] = String(num);
      }
    } else if (f.type === "toggle") {
      if (/^(1|y|yes|true|on)$/i.test(v)) out[key] = true;
      else if (/^(0|n|no|false|off)$/i.test(v)) out[key] = false;
    } else {
      const match = f.options?.find((o) => String(o.value).toLowerCase() === v.toLowerCase());
      if (match) out[key] = match.value;
    }
  }
  return out;
}

/** Build a share link for the current inputs (only values that differ from defaults). */
export function prefillQuery(raw: Record<string, unknown>, defaults: Record<string, unknown>): string {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(raw)) {
    if (v === undefined || String(v) === String(defaults[k])) continue;
    p.set(k, typeof v === "boolean" ? (v ? "yes" : "no") : String(v));
  }
  const s = p.toString();
  return s ? `?${s}` : "";
}
