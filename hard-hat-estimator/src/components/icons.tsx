/** Original line icons (24px grid, no brand marks). */
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const s = (p: P) => ({
  viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8,
  strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true, ...p,
});

export const ChevronLeft = (p: P) => <svg {...s(p)}><path d="m15 18-6-6 6-6" /></svg>;
export const ChevronRight = (p: P) => <svg {...s(p)}><path d="m9 18 6-6-6-6" /></svg>;
export const ChevronDown = (p: P) => <svg {...s(p)}><path d="m6 9 6 6 6-6" /></svg>;
export const Plus = (p: P) => <svg {...s(p)}><path d="M12 5v14M5 12h14" /></svg>;
export const Minus = (p: P) => <svg {...s(p)}><path d="M5 12h14" /></svg>;
export const Close = (p: P) => <svg {...s(p)}><path d="M18 6 6 18M6 6l12 12" /></svg>;
export const Info = (p: P) => <svg {...s(p)}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></svg>;
export const Check = (p: P) => <svg {...s(p)}><path d="M20 6 9 17l-5-5" /></svg>;
export const Share = (p: P) => <svg {...s(p)}><path d="M12 3v12M8 7l4-4 4 4" /><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7" /></svg>;
export const Download = (p: P) => <svg {...s(p)}><path d="M12 3v12M8 11l4 4 4-4" /><path d="M5 19h14" /></svg>;
export const Eye = (p: P) => <svg {...s(p)}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></svg>;
export const Reset = (p: P) => <svg {...s(p)}><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>;
export const Trash = (p: P) => <svg {...s(p)}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></svg>;
export const Grid = (p: P) => <svg {...s(p)}><rect x="4" y="4" width="7" height="7" rx="1.5" /><rect x="13" y="4" width="7" height="7" rx="1.5" /><rect x="4" y="13" width="7" height="7" rx="1.5" /><rect x="13" y="13" width="7" height="7" rx="1.5" /></svg>;
export const Briefcase = (p: P) => <svg {...s(p)}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></svg>;
export const Tag = (p: P) => <svg {...s(p)}><path d="M3 12V4a1 1 0 0 1 1-1h8l9 9-9 9z" /><circle cx="8" cy="8" r="1.5" /></svg>;
export const Users = (p: P) => <svg {...s(p)}><circle cx="9" cy="8" r="3.2" /><path d="M3 20c.6-3.4 3-5.5 6-5.5s5.4 2.1 6 5.5" /><circle cx="17" cy="9" r="2.6" /><path d="M16.5 14.6c2.3.2 4 1.9 4.5 4.9" /></svg>;
export const Phone = (p: P) => <svg {...s(p)}><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>;
export const Message = (p: P) => <svg {...s(p)}><path d="M4 5h16v11H9l-5 4z" /></svg>;
export const Mail = (p: P) => <svg {...s(p)}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>;
export const Globe = (p: P) => <svg {...s(p)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></svg>;
export const Pin = (p: P) => <svg {...s(p)}><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>;
export const Clipboard = (p: P) => <svg {...s(p)}><rect x="5" y="4" width="14" height="17" rx="2" /><path d="M9 4V3h6v1M9 10h6M9 14h6M9 18h3" /></svg>;
export const Copy = (p: P) => <svg {...s(p)}><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>;
export const Search = (p: P) => <svg {...s(p)}><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4.2-4.2" /></svg>;
export const Shield = (p: P) => <svg {...s(p)}><path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z" /><path d="m9 12 2 2 4-4" /></svg>;
export const External = (p: P) => <svg {...s(p)}><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" /></svg>;
export const Building = (p: P) => <svg {...s(p)}><rect x="4" y="3" width="16" height="18" rx="1.5" /><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3" /></svg>;
export const Heart = (p: P) => <svg {...s(p)}><path d="M12 20s-7.5-4.6-9.3-9.3C1.5 7.4 3.7 4.5 6.9 4.5c2 0 3.4 1.1 4.1 2.4l1 1.6 1-1.6c.7-1.3 2.1-2.4 4.1-2.4 3.2 0 5.4 2.9 4.2 6.2C19.5 15.4 12 20 12 20z" /></svg>;
export const Star = (p: P) => <svg {...s(p)}><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" /></svg>;
export const Camera = (p: P) => <svg {...s(p)}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>;
export const Sliders = (p: P) => <svg {...s(p)}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>;

export const Drywall = (p: P) => <svg {...s(p)}><rect x="3" y="4" width="8" height="16" rx="1" /><rect x="13" y="4" width="8" height="16" rx="1" /><path d="M5.5 7h.01M5.5 17h.01M18.5 7h.01M18.5 17h.01" /></svg>;
export const Paint = (p: P) => <svg {...s(p)}><rect x="4" y="3" width="13" height="6" rx="1.5" /><path d="M17 6h3v5h-8v3" /><rect x="10.5" y="14" width="3" height="7" rx="1" /></svg>;
export const Concrete = (p: P) => <svg {...s(p)}><path d="M5 9h14l-1.5 11h-11z" /><path d="M7 9a5 5 0 0 1 10 0" /><path d="M9 13h6M8.5 16.5h7" /></svg>;
export const Framing = (p: P) => <svg {...s(p)}><path d="M3 4h18M3 20h18M3 6h18" /><path d="M5 6v14M10 6v14M14 6v14M19 6v14" /></svg>;
export const Roofing = (p: P) => <svg {...s(p)}><path d="m2 12 10-8 10 8" /><path d="M5 10v10h14V10" /><path d="M8 14h8M8 17h8" /></svg>;

export const HatMark = (p: P) => (
  <svg viewBox="0 0 64 64" aria-hidden {...p}>
    <path d="M9 43c0-14 10.3-25 23-25s23 11 23 25z" fill="currentColor" />
    <path d="M32 18v25M22 22c-2.5 5-3.5 12-3.5 21M42 22c2.5 5 3.5 12 3.5 21" stroke="#F5B700" strokeOpacity="0.35" strokeWidth="2.5" fill="none" />
    <rect x="4" y="42" width="56" height="8" rx="4" fill="currentColor" />
  </svg>
);

export const CALC_ICONS = { drywall: Drywall, paint: Paint, concrete: Concrete, framing: Framing, roofing: Roofing };
