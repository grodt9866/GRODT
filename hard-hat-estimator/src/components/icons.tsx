/** Simple original line icons (no brand marks). */
const base = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const Icons = {
  drywall: (
    <svg viewBox="0 0 48 48" {...base}><rect x="6" y="8" width="16" height="32" /><rect x="26" y="8" width="16" height="32" /><path d="M10 14h1M10 34h1M37 14h1M37 34h1" /></svg>
  ),
  paint: (
    <svg viewBox="0 0 48 48" {...base}><rect x="8" y="6" width="28" height="12" rx="2" /><path d="M36 12h4v10H22v6" /><rect x="19" y="28" width="6" height="14" rx="1" /></svg>
  ),
  concrete: (
    <svg viewBox="0 0 48 48" {...base}><path d="M10 18h28l-3 22H13z" /><path d="M14 18c0-6 4-10 10-10s10 4 10 10" /><path d="M18 26h12M17 32h14" /></svg>
  ),
  framing: (
    <svg viewBox="0 0 48 48" {...base}><path d="M6 8h36M6 40h36M6 12h36" /><path d="M10 12v28M20 12v28M30 12v28M40 12v28" /></svg>
  ),
  roofing: (
    <svg viewBox="0 0 48 48" {...base}><path d="M4 26 24 8l20 18" /><path d="M10 21v19h28V21" /><path d="M14 30h20M14 35h20" /></svg>
  ),
  jobs: (
    <svg viewBox="0 0 48 48" {...base}><rect x="8" y="10" width="32" height="32" rx="3" /><path d="M18 10V6h12v4M15 22h18M15 30h12" /></svg>
  ),
  prices: (
    <svg viewBox="0 0 48 48" {...base}><path d="M6 24 24 6h16v16L22 40z" /><circle cx="32" cy="14" r="3" /></svg>
  ),
  hat: (
    <svg viewBox="0 0 64 64" fill="currentColor"><path d="M8 44c0-14 10-26 24-26s24 12 24 26z" /><rect x="4" y="44" width="56" height="7" rx="3" /><rect x="28" y="14" width="8" height="12" rx="2" fill="#0B0B0B" /></svg>
  ),
};
