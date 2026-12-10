"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Button, Card, Label, Modal, NumberField, Page, Segmented, SelectField, TextField, TopBar, useToast } from "@/components/ui";
import { CALC_ICONS, Check, ChevronLeft, ChevronRight, Close, Download, Info, Minus, Plus, Reset, Ruler, Trash } from "@/components/icons";
import { useJobs, newId, type CalculatorId } from "@/lib/jobs";
import { planFiles, sheetsRepo, useSheets } from "@/lib/plans";
import { closePdf, openPdf, renderPdfPage, loadImage } from "@/lib/planRender";
import { DISCIPLINE_ORDER, compareSheetNo, history, type Sheet } from "@/lib/sheets";
import {
  CALC_TARGETS, SCALE_PRESETS, calcQuery, calibratedScale, dist, formatFtIn, formatTotal, measureTotals, parseFtIn, presetScale,
  round, snapAngle, takeoffCsv, toMeasured, type Measure, type MeasureKind, type MeasuredValue, type Pt,
} from "@/lib/takeoff";
import { downloadBlob } from "@/lib/pdf";
import { useStored } from "@/lib/storage";
import { SPECS } from "@/calculators/specs";

type Tool = "pan" | "length" | "area" | "count" | "scale";
const COLORS = ["#e11d48", "#2563eb", "#16a34a", "#d97706", "#7c3aed", "#0891b2", "#db2777", "#65a30d"];
const KIND_NAME: Record<MeasureKind, string> = { length: "Length", area: "Area", count: "Count" };
const NAME_IDEAS = ["Living room", "Kitchen", "Bedroom", "Bathroom", "Hallway", "Garage", "Slab", "Patio", "Walls", "Exterior walls", "Interior walls",
  "Eaves", "Rakes", "Ridge", "Hips", "Valleys", "Roof section", "Doors", "Windows", "Outside corners", "T-intersections", "Outlets", "Lights", "Post holes"];

function SheetLoader() {
  const id = useSearchParams().get("id") ?? "";
  const { sheets, loaded } = useSheets();
  const sheet = sheets.find((s) => s.id === id);
  if (!loaded) return <TopBar title="Sheet" back="/plans/" />;
  if (!sheet) {
    return (
      <>
        <TopBar title="Sheet not found" back="/plans/" />
        <Page bottom="none"><p className="text-mute">This sheet isn&apos;t on this device. <Link className="text-hat-ink" href="/plans/">Back to Plans</Link></p></Page>
      </>
    );
  }
  return <SheetView key={sheet.id} sheet={sheet} sheets={sheets} />;
}

/** The sheet as a picture: cached after the first time, so big PDF pages only render once. */
function usePageImage(sheet: Sheet) {
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true, made: string | null = null;
    (async () => {
      try {
        let blob = await planFiles.get(`page:${sheet.id}`);
        if (!blob) {
          const file = await planFiles.get(`file:${sheet.fileId}`);
          if (!file) throw new Error("missing");
          if (sheet.kind === "image") blob = file;
          else {
            const doc = await openPdf(file);
            blob = await renderPdfPage(doc, sheet.page);
            await closePdf(doc);
            await planFiles.put(`page:${sheet.id}`, blob).catch(() => undefined);
          }
        }
        if (!live) return;
        made = URL.createObjectURL(blob);
        setUrl(made);
      } catch (e) {
        if (live) setError(e instanceof Error && e.message === "missing"
          ? "The plan file isn't on this device anymore (it may have been cleared by the browser). Upload it again; the takeoff is still here."
          : "Couldn't open this sheet. Try again, or upload it again.");
      }
    })();
    return () => { live = false; if (made) URL.revokeObjectURL(made); };
  }, [sheet.id, sheet.fileId, sheet.kind, sheet.page]);
  return { url, error };
}

function SheetView({ sheet, sheets }: { sheet: Sheet; sheets: Sheet[] }) {
  const router = useRouter();
  const { jobs } = useJobs();
  const job = jobs.find((j) => j.id === sheet.jobId);
  const { url, error } = usePageImage(sheet);
  const W = sheet.width, H = sheet.height;
  const scroller = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const [fit, setFit] = useState(0);
  const [zoom, setZoom] = useState(0);
  const [tool, setTool] = useState<Tool>("pan");
  const [draft, setDraft] = useState<Pt[]>([]);
  const [hover, setHover] = useState<Pt | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [countId, setCountId] = useState<string | null>(null);
  const [snap, setSnap] = useStored<boolean>("plans-snap", true);
  const [scaleOpen, setScaleOpen] = useState(false);
  const [calib, setCalib] = useState<[Pt, Pt] | null>(null);
  const [details, setDetails] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [toast, showToast] = useToast();
  const measures = sheet.measures;
  const scale = sheet.scale;

  const saveMeasures = useCallback((fn: (m: Measure[]) => Measure[]) => sheetsRepo.update(sheet.id, (s) => ({ measures: fn(s.measures) })), [sheet.id]);

  // Fit the sheet to the screen width once it's on screen.
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !W) return;
    const f = (el.clientWidth - 2) / W;
    setFit(f); setZoom((z) => z || f);
  }, [W, url]);

  /* ---------- Zoom (buttons, ctrl/⌘ + wheel, two-finger pinch), anchored on a point ---------- */
  const anchor = useRef<{ fx: number; fy: number; sx: number; sy: number } | null>(null);
  const zoomTo = useCallback((next: number, clientX?: number, clientY?: number) => {
    const el = scroller.current;
    if (!el || !zoom) return;
    const z = Math.min(Math.max(next, fit * 0.5), fit * 24);
    const r = el.getBoundingClientRect();
    const sx = (clientX ?? r.left + r.width / 2) - r.left, sy = (clientY ?? r.top + r.height / 2) - r.top;
    anchor.current = { fx: (el.scrollLeft + sx) / (W * zoom), fy: (el.scrollTop + sy) / (H * zoom), sx, sy };
    setZoom(z);
  }, [zoom, fit, W, H]);
  useLayoutEffect(() => {
    const el = scroller.current, a = anchor.current;
    if (!el || !a) return;
    el.scrollLeft = a.fx * W * zoom - a.sx;
    el.scrollTop = a.fy * H * zoom - a.sy;
    anchor.current = null;
  }, [zoom, W, H]);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomTo(zoom * Math.exp(-e.deltaY * 0.01), e.clientX, e.clientY);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoom, zoomTo]);
  const pinch = useRef<{ d: number; z: number } | null>(null);
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const d = (t: TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
    const start = (e: TouchEvent) => { if (e.touches.length === 2) pinch.current = { d: d(e.touches), z: zoom }; };
    const move = (e: TouchEvent) => {
      if (e.touches.length !== 2 || !pinch.current) return;
      e.preventDefault();
      const mx = (e.touches[0].clientX + e.touches[1].clientX) / 2, my = (e.touches[0].clientY + e.touches[1].clientY) / 2;
      zoomTo(pinch.current.z * (d(e.touches) / pinch.current.d), mx, my);
    };
    const end = (e: TouchEvent) => { if (e.touches.length < 2) pinch.current = null; };
    el.addEventListener("touchstart", start, { passive: true });
    el.addEventListener("touchmove", move, { passive: false });
    el.addEventListener("touchend", end);
    return () => { el.removeEventListener("touchstart", start); el.removeEventListener("touchmove", move); el.removeEventListener("touchend", end); };
  }, [zoom, zoomTo]);

  /* ---------- Drawing ---------- */
  const toSheet = (clientX: number, clientY: number): Pt => {
    const r = svg.current!.getBoundingClientRect();
    return [((clientX - r.left) / r.width) * W, ((clientY - r.top) / r.height) * H];
  };
  const px = (units: number) => units * zoom; // sheet units -> screen px
  const withSnap = (p: Pt, pts: Pt[]) => (snap && pts.length ? snapAngle(pts[pts.length - 1], p) : p);

  const finish = useCallback((pts: Pt[] = draft) => {
    if (tool === "length" && pts.length >= 2 || tool === "area" && pts.length >= 3) {
      const kind = tool as MeasureKind;
      const n = measures.filter((m) => m.kind === kind).length + 1;
      const m: Measure = { id: newId(), kind, name: `${KIND_NAME[kind]} ${n}`, color: COLORS[measures.length % COLORS.length], points: pts };
      saveMeasures((all) => [...all, m]);
      setSelected(m.id);
    }
    setDraft([]);
  }, [draft, tool, measures, saveMeasures]);

  const onTap = (e: React.MouseEvent<SVGSVGElement>) => {
    if (tool === "pan") { setSelected(null); return; }
    const raw = toSheet(e.clientX, e.clientY);
    if (tool === "count") {
      const live = measures.find((m) => m.id === countId);
      if (live) saveMeasures((all) => all.map((m) => (m.id === live.id ? { ...m, points: [...m.points, raw] } : m)));
      else {
        const n = measures.filter((m) => m.kind === "count").length + 1;
        const m: Measure = { id: newId(), kind: "count", name: `Count ${n}`, color: COLORS[measures.length % COLORS.length], points: [raw] };
        saveMeasures((all) => [...all, m]);
        setCountId(m.id); setSelected(m.id);
      }
      return;
    }
    const p = withSnap(raw, draft);
    // A second tap on the same spot (or a double-click) finishes the line.
    if (draft.length && px(dist(p, draft[draft.length - 1])) < 6) { finish(); return; }
    // Tapping the first point closes an area.
    if (tool === "area" && draft.length >= 3 && px(dist(raw, draft[0])) < 16) { finish(); return; }
    const next = [...draft, p];
    if (tool === "scale" && next.length === 2) { setCalib([next[0], next[1]]); setDraft([]); return; }
    setDraft(next);
  };

  const undo = useCallback(() => {
    if (draft.length) { setDraft((d) => d.slice(0, -1)); return; }
    const live = measures.find((m) => m.id === countId);
    if (tool === "count" && live) saveMeasures((all) => all.map((m) => (m.id === live.id ? { ...m, points: m.points.slice(0, -1) } : m)).filter((m) => m.points.length));
  }, [draft.length, measures, countId, tool, saveMeasures]);

  const pickTool = (t: Tool) => {
    if (draft.length && (tool === "length" || tool === "area")) finish();
    else setDraft([]);
    setCountId(null);
    setTool(t);
    if ((t === "length" || t === "area") && !scale) showToast("Set the scale first so lengths and areas come out in feet");
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, textarea, select, [role=dialog]")) return;
      if (e.key === "Escape") { setDraft([]); setTool("pan"); }
      else if (e.key === "Enter") finish();
      else if (e.key === "Backspace" || (e.key === "z" && (e.metaKey || e.ctrlKey))) { e.preventDefault(); undo(); }
      else if (e.key === "+" || e.key === "=") zoomTo(zoom * 1.4);
      else if (e.key === "-") zoomTo(zoom / 1.4);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [finish, undo, zoom, zoomTo]);

  /* ---------- Sheets around this one ---------- */
  const set = useMemo(() => {
    const rank = (d: string) => { const i = DISCIPLINE_ORDER.indexOf(d); return i < 0 ? 99 : i; };
    return sheets.filter((s) => !s.supersededBy && (s.jobId ?? "") === (sheet.jobId ?? ""))
      .sort((a, b) => rank(a.discipline) - rank(b.discipline) || compareSheetNo(a.number, b.number));
  }, [sheets, sheet.jobId]);
  const sendSet = useMemo(() => (sheet.jobId ? set : [sheet]), [set, sheet]);
  const at = set.findIndex((s) => s.id === sheet.id);
  const prev = at > 0 ? set[at - 1] : null, next = at >= 0 && at < set.length - 1 ? set[at + 1] : null;
  const newer = sheet.supersededBy ? sheets.find((s) => s.id === sheet.supersededBy) : null;
  const older = history(sheets, sheet);
  // Same-size sheets line up, so the last revision's takeoff can carry over.
  const carry = older.find((o) => o.measures.length > 0 && Math.abs(o.width - W) < 1 && Math.abs(o.height - H) < 1);

  const back = sheet.jobId && job ? `/plans/?job=${sheet.jobId}` : "/plans/";
  const sel = measures.find((m) => m.id === selected);
  const z = zoom || 1;
  const hoverPt = hover && draft.length ? withSnap(hover, draft) : null;
  const draftFt = scale ? round(((draft.length > 1 ? draft.slice(1).reduce((s, p, i) => s + dist(draft[i], p), 0) : 0) + (hoverPt ? dist(draft[draft.length - 1], hoverPt) : 0)) * scale.ftPerUnit, 2) : 0;

  const exportImage = async () => {
    if (!url) return;
    const img = await loadImage(url);
    const k = img.naturalWidth / W;
    const c = document.createElement("canvas");
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const ctx = c.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    drawMarkup(ctx, measures, k, scale);
    c.toBlob((b) => { if (b) downloadBlob(b, `${sheet.number} takeoff.jpg`); c.width = c.height = 0; }, "image/jpeg", 0.9);
  };

  const exportCsv = () => {
    const scope = sheet.jobId ? set : [sheet];
    const rows = scope.flatMap((s) => s.measures.map((m) => ({ sheet: s.number, measure: m, totals: measureTotals(m, s.scale), scaleLabel: s.scale?.label ?? "No scale set" })));
    if (!rows.length) { showToast("Nothing measured yet"); return; }
    downloadBlob(new Blob([takeoffCsv(rows)], { type: "text/csv" }), `${job?.name ?? sheet.number} takeoff.csv`);
  };

  return (
    <>
      <TopBar title={`${sheet.number}${sheet.title ? ` · ${sheet.title}` : ""}`} back={back}
        action={<button type="button" onClick={() => setDetails(true)} className="h-11 rounded-full px-3 text-sm font-semibold text-hat-ink active:bg-surface-2">Details</button>} />
      <Page bottom="none">
        {newer && (
          <Link href={`/plans/sheet/?id=${newer.id}`} className="rounded-xl border border-hat bg-hat/10 px-3 py-2 text-sm font-semibold">
            This is an old revision (Rev {sheet.revision}). Open the current one, Rev {newer.revision} →
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-mute">Rev {sheet.revision} · {sheet.discipline}{job ? ` · ${job.name}` : ""}</span>
          <button type="button" onClick={() => setScaleOpen(true)}
            className={`ml-auto inline-flex h-9 items-center gap-1.5 rounded-full px-3 font-semibold ${scale ? "bg-surface-2 text-fg" : "bg-hat text-black"}`}>
            <Ruler className="h-4 w-4" />{scale ? scale.label : "Set scale"}
          </button>
        </div>

        <div role="toolbar" aria-label="Takeoff tools" className="sticky top-[calc(3.5rem+env(safe-area-inset-top))] z-10 -mx-4 flex items-center gap-0.5 border-b border-line bg-ink/95 px-3 py-2 backdrop-blur-md">
          {([["pan", "Move"], ["length", "Length"], ["area", "Area"], ["count", "Count"]] as const).map(([t, label]) => (
            <button key={t} type="button" aria-pressed={tool === t} onClick={() => pickTool(t)}
              className={`h-10 rounded-xl px-2.5 text-sm font-semibold ${tool === t ? "bg-hat text-black" : "text-mute active:bg-surface-2"}`}>{label}</button>
          ))}
          <span className="flex-1" />
          <button type="button" aria-label="Zoom out" onClick={() => zoomTo(z / 1.4)} className="flex h-10 w-9 items-center justify-center rounded-xl text-mute active:bg-surface-2"><Minus className="h-5 w-5" /></button>
          <button type="button" onClick={() => zoomTo(fit)} aria-label="Fit to screen" className="hidden h-10 rounded-xl px-2 text-xs font-semibold text-mute active:bg-surface-2 min-[400px]:inline">{fit ? `${Math.round((z / fit) * 100)}%` : "Fit"}</button>
          <button type="button" aria-label="Zoom in" onClick={() => zoomTo(z * 1.4)} className="flex h-10 w-9 items-center justify-center rounded-xl text-mute active:bg-surface-2"><Plus className="h-5 w-5" /></button>
        </div>

        {tool !== "pan" && (
          <div className="-mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-mute">
              {tool === "length" && (draft.length ? `${scale ? formatFtIn(draftFt) : "No scale"} · tap the same spot twice or Done to finish` : "Tap along the wall or edge, point by point.")}
              {tool === "area" && (draft.length ? "Keep tapping corners; tap the first point or Done to close." : "Tap each corner of the room or area.")}
              {tool === "count" && `Tap each one. ${measures.find((m) => m.id === countId)?.points.length ?? 0} counted.`}
              {tool === "scale" && (draft.length ? "Now tap the other end." : "Tap one end of a dimension you know.")}
            </span>
            <span className="flex-1" />
            {(tool === "length" || tool === "area") && (
              <label className="flex items-center gap-1.5 text-mute"><input type="checkbox" checked={snap} onChange={(e) => setSnap(e.target.checked)} className="h-4 w-4" />Straight lines</label>
            )}
            {(draft.length > 0 || tool === "count") && <Button size="md" variant="secondary" onClick={undo}><Reset className="h-4 w-4" />Undo</Button>}
            {tool === "count" && countId && <Button size="md" variant="secondary" onClick={() => setCountId(null)}>New count</Button>}
            {(tool === "length" || tool === "area") && draft.length > 0 && <Button size="md" onClick={() => finish()}><Check className="h-4 w-4" />Done</Button>}
          </div>
        )}

        <div ref={scroller} className="relative h-[64dvh] overflow-auto overscroll-contain rounded-2xl border border-line bg-[#cfcfcf]" style={{ touchAction: "pan-x pan-y" }}>
          {error ? <p className="p-6 text-sm text-black">{error}</p> : !url ? <p className="p-6 text-sm text-black">Opening the sheet… Big sheets take a few seconds the first time.</p> : (
            <div className="relative" style={{ width: W * z, height: H * z }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={url} alt={`${sheet.number} ${sheet.title}`} draggable={false} className="absolute inset-0 h-full w-full select-none" />
              <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className={`absolute inset-0 h-full w-full ${tool === "pan" ? "" : "cursor-crosshair"}`}
                onClick={onTap}
                onPointerMove={(e) => { if (e.pointerType === "mouse" && draft.length) setHover(toSheet(e.clientX, e.clientY)); }}
                onPointerLeave={() => setHover(null)}>
                <g style={{ pointerEvents: tool === "pan" ? "auto" : "none" }}>
                  {measures.map((m) => (
                    <MeasureShape key={m.id} m={m} z={z} scale={scale} selected={m.id === selected}
                      onSelect={() => setSelected(m.id)} />
                  ))}
                </g>
                {draft.length > 0 && (
                  <g style={{ pointerEvents: "none" }}>
                    <polyline points={[...draft, ...(hoverPt ? [hoverPt] : [])].map((p) => p.join(",")).join(" ")} fill={tool === "area" ? "rgba(255,200,0,0.15)" : "none"}
                      stroke={tool === "scale" ? "#111" : "#f59e0b"} strokeWidth={3} strokeDasharray={tool === "scale" ? "6 4" : undefined} vectorEffect="non-scaling-stroke" />
                    {draft.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={(i === 0 && tool === "area" ? 8 : 5) / z} fill="#fff" stroke="#f59e0b" strokeWidth={2} vectorEffect="non-scaling-stroke" />)}
                  </g>
                )}
              </svg>
            </div>
          )}
        </div>
        <p className="-mt-2 px-1 text-xs text-subtle">Pinch or use + and − to zoom; drag with one finger to move around. On a computer, Ctrl/⌘ + scroll zooms.</p>

        {measures.length === 0 && carry && (
          <Card className="flex items-center gap-3">
            <p className="flex-1 text-sm">Rev {carry.revision} of this sheet has {carry.measures.length} takeoff {carry.measures.length === 1 ? "item" : "items"}. Copy them here and adjust what changed?</p>
            <Button size="md" variant="secondary" onClick={() => saveMeasures(() => carry.measures.map((m) => ({ ...m, id: newId() })))}>Copy</Button>
          </Card>
        )}
        <Card flush>
          <div className="flex items-center justify-between px-4 pt-4"><Label>Takeoff on this sheet</Label></div>
          {measures.length === 0 ? (
            <p className="px-4 pb-4 text-sm text-mute">Nothing measured yet. Set the scale, then pick Length, Area or Count above and tap on the sheet.</p>
          ) : (
            <ul className="divide-y divide-line">
              {measures.map((m) => (
                <MeasureRow key={m.id} m={m} scale={scale} selected={m.id === selected} onSelect={() => setSelected(m.id === selected ? null : m.id)}
                  onChange={(patch) => saveMeasures((all) => all.map((x) => (x.id === m.id ? { ...x, ...patch } : x)))}
                  onDelete={() => { saveMeasures((all) => all.filter((x) => x.id !== m.id)); if (countId === m.id) setCountId(null); }}
                  onContinue={m.kind === "count" ? () => { setTool("count"); setCountId(m.id); setSelected(m.id); } : undefined} />
              ))}
            </ul>
          )}
          <datalist id="takeoff-names">{NAME_IDEAS.map((n) => <option key={n} value={n} />)}</datalist>
        </Card>
        {sel && <p className="-mt-2 px-1 text-xs text-subtle">Selected: {sel.name}. Tap a line on the sheet with Move to select it.</p>}

        <div className="grid grid-cols-1 gap-2">
          <Button onClick={() => setSendOpen(true)} disabled={!measures.length && !set.some((s) => s.measures.length)}>Send to a calculator</Button>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" size="md" onClick={exportCsv}><Download className="h-4 w-4" />Takeoff CSV</Button>
            <Button variant="secondary" size="md" onClick={exportImage} disabled={!url}><Download className="h-4 w-4" />Marked-up sheet</Button>
          </div>
        </div>

        {(prev || next) && (
          <div className="grid grid-cols-2 gap-2">
            {prev ? <Link href={`/plans/sheet/?id=${prev.id}`} className="flex items-center gap-1 rounded-xl border border-line bg-surface px-3 py-3 text-sm font-semibold"><ChevronLeft className="h-4 w-4" />{prev.number}</Link> : <span />}
            {next ? <Link href={`/plans/sheet/?id=${next.id}`} className="flex items-center justify-end gap-1 rounded-xl border border-line bg-surface px-3 py-3 text-sm font-semibold">{next.number}<ChevronRight className="h-4 w-4" /></Link> : <span />}
          </div>
        )}
        <p className="px-1 text-xs text-subtle">
          Measurements are only as good as the scale and the drawing. Check the scale against a printed dimension, and field-verify before you order.
        </p>
      </Page>

      <ScaleSheet open={scaleOpen} onClose={() => setScaleOpen(false)} sheet={sheet}
        onCalibrate={() => { setScaleOpen(false); setDraft([]); setTool("scale"); }} />
      <CalibrateSheet pts={calib} onClose={() => { setCalib(null); setTool("pan"); }}
        onSet={(s) => { sheetsRepo.update(sheet.id, { scale: s }); setCalib(null); setTool("pan"); showToast(`Scale set: ${s.label}`); }} />
      <DetailsSheet open={details} onClose={() => setDetails(false)} sheet={sheet} older={older}
        onDeleted={() => { setDetails(false); router.replace(back); }} />
      <SendSheet open={sendOpen} onClose={() => setSendOpen(false)} sheet={sheet} set={sendSet}
        onGo={(calc, q) => router.push(`/${calc}/${q}`)} />
      {toast}
    </>
  );
}

/* ---------- Drawing a measurement ---------- */

const centroid = (pts: Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];

function labelFor(m: Measure, scale: Sheet["scale"]): string {
  const t = measureTotals(m, scale);
  if (m.kind === "count") return `${m.name}: ${t.value}`;
  if (!scale) return m.name;
  return m.kind === "length" ? `${m.name}: ${formatFtIn(t.value)}` : `${m.name}: ${round(t.value, 0).toLocaleString("en-US")} sq ft`;
}

function labelPoint(m: Measure): Pt {
  if (m.kind === "area") return centroid(m.points);
  if (m.kind === "count") return m.points[0];
  // Middle of the longest run.
  let best = 0, at: Pt = m.points[0];
  for (let i = 1; i < m.points.length; i++) {
    const d = dist(m.points[i - 1], m.points[i]);
    if (d > best) { best = d; at = [(m.points[i - 1][0] + m.points[i][0]) / 2, (m.points[i - 1][1] + m.points[i][1]) / 2]; }
  }
  return at;
}

function MeasureShape({ m, z, scale, selected, onSelect }: { m: Measure; z: number; scale: Sheet["scale"]; selected: boolean; onSelect: () => void }) {
  const w = selected ? 5 : 3;
  const pick = (e: React.MouseEvent) => { e.stopPropagation(); onSelect(); };
  const [lx, ly] = labelPoint(m);
  const font = 13 / z;
  const label = (
    <text x={lx} y={ly - (m.kind === "count" ? 14 / z : 6 / z)} fontSize={font} fontWeight={700} textAnchor="middle" fill={m.color}
      stroke="#fff" strokeWidth={4 / z} paintOrder="stroke" style={{ pointerEvents: "none" }}>{labelFor(m, scale)}</text>
  );
  if (m.kind === "count") {
    return (
      <g onClick={pick}>
        {m.points.map((p, i) => (
          <g key={i}>
            <circle cx={p[0]} cy={p[1]} r={(selected ? 10 : 8) / z} fill={m.color} fillOpacity={0.85} stroke="#fff" strokeWidth={2} vectorEffect="non-scaling-stroke" />
            <text x={p[0]} y={p[1] + 3.5 / z} fontSize={10 / z} fontWeight={700} textAnchor="middle" fill="#fff" style={{ pointerEvents: "none" }}>{i + 1}</text>
          </g>
        ))}
        {label}
      </g>
    );
  }
  const pts = m.points.map((p) => p.join(",")).join(" ");
  return (
    <g onClick={pick}>
      {m.kind === "area"
        ? <polygon points={pts} fill={m.color} fillOpacity={selected ? 0.3 : 0.18} stroke={m.color} strokeWidth={w} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
        : <polyline points={pts} fill="none" stroke={m.color} strokeWidth={w} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" />}
      {/* Wider invisible line so it's easy to tap on a phone. */}
      {m.kind === "length" && <polyline points={pts} fill="none" stroke="transparent" strokeWidth={18} vectorEffect="non-scaling-stroke" />}
      {selected && m.points.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={4 / z} fill="#fff" stroke={m.color} strokeWidth={2} vectorEffect="non-scaling-stroke" />)}
      {label}
    </g>
  );
}

/** Same drawing, onto the exported picture. `k` = picture pixels per sheet unit. */
function drawMarkup(ctx: CanvasRenderingContext2D, measures: Measure[], k: number, scale: Sheet["scale"]) {
  const lw = Math.max(2, ctx.canvas.width / 900);
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  for (const m of measures) {
    const pts = m.points.map(([x, y]) => [x * k, y * k] as Pt);
    ctx.strokeStyle = m.color; ctx.fillStyle = m.color; ctx.lineWidth = lw;
    if (m.kind === "count") {
      pts.forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, lw * 3, 0, Math.PI * 2); ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1; });
    } else {
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      if (m.kind === "area") { ctx.closePath(); ctx.globalAlpha = 0.18; ctx.fill(); ctx.globalAlpha = 1; }
      ctx.stroke();
    }
    const [lx, ly] = labelPoint(m);
    ctx.font = `bold ${lw * 6}px sans-serif`; ctx.textAlign = "center";
    ctx.lineWidth = lw * 2; ctx.strokeStyle = "#fff";
    const text = labelFor(m, scale);
    ctx.strokeText(text, lx * k, ly * k - lw * 4); ctx.fillText(text, lx * k, ly * k - lw * 4);
  }
}

/* ---------- Takeoff list ---------- */

function MeasureRow({ m, scale, selected, onSelect, onChange, onDelete, onContinue }: {
  m: Measure; scale: Sheet["scale"]; selected: boolean; onSelect: () => void; onChange: (p: Partial<Measure>) => void; onDelete: () => void; onContinue?: () => void;
}) {
  const t = measureTotals(m, scale);
  return (
    <li className={`px-4 py-3 ${selected ? "bg-surface-2" : ""}`}>
      <div className="flex items-center gap-2">
        <button type="button" aria-label={`Select ${m.name}`} onClick={onSelect} className="h-5 w-5 shrink-0 rounded-full border-2 border-white/60" style={{ background: m.color }} />
        <input value={m.name} list="takeoff-names" onChange={(e) => onChange({ name: e.target.value.slice(0, 80) })} aria-label="Name"
          className="min-w-0 flex-1 rounded-lg bg-transparent px-1 py-1 font-semibold outline-none focus:bg-ink" />
        <button type="button" aria-label={`Delete ${m.name}`} onClick={onDelete} className="flex h-9 w-9 items-center justify-center rounded-full text-subtle active:bg-surface-2"><Trash className="h-4 w-4" /></button>
      </div>
      <div className="ml-7 text-sm text-mute">
        {m.kind !== "count" && !scale ? "Set the scale to get feet" : formatTotal(m, t)}
      </div>
      {(m.kind === "length" || onContinue) && (
        <div className="ml-7 mt-2 flex items-center gap-2">
          {m.kind === "length" && (
            <div className="w-44"><NumberField compact label="Wall height" hideLabel unit="ft high" placeholder="Height" value={m.heightFt ? String(m.heightFt) : ""}
              onChange={(v) => { const h = parseFloat(v); onChange({ heightFt: Number.isFinite(h) && h > 0 ? Math.min(h, 200) : undefined }); }} /></div>
          )}
          {onContinue && <Button size="md" variant="secondary" onClick={onContinue}><Plus className="h-4 w-4" />Add more</Button>}
        </div>
      )}
    </li>
  );
}

/* ---------- Scale ---------- */

function ScaleSheet({ open, onClose, sheet, onCalibrate }: { open: boolean; onClose: () => void; sheet: Sheet; onCalibrate: () => void }) {
  const [preset, setPreset] = useState(4);
  const [printPct, setPrintPct] = useState("100");
  const pdf = sheet.kind === "pdf";
  return (
    <Modal open={open} onClose={onClose} title="Set the scale">
      <div className="flex flex-col gap-4">
        {sheet.scale && <p className="text-sm">Now: <b>{sheet.scale.label}</b></p>}
        <Button onClick={onCalibrate}><Ruler className="h-5 w-5" />Measure a dimension I know</Button>
        <p className="text-sm text-mute">
          Most accurate: tap both ends of a long printed dimension (like 24&apos;-0&quot;) or a grid line spacing, then type its length.
          {pdf ? "" : " Photos of plans are only accurate if taken straight on, with the sheet flat."}
        </p>
        {pdf && (
          <>
            <div className="border-t border-line pt-4 text-sm font-semibold">Or use the scale printed on the sheet</div>
            <SelectField label="Drawing scale" value={preset} onChange={setPreset}
              options={SCALE_PRESETS.map((p, i) => ({ value: i, label: p.label }))} />
            <NumberField label="Printed at" unit="% of full size" value={printPct} onChange={setPrintPct}
              hint="100% for the architect's full-size PDF. A half-size set (11×17 from 22×34) is 50%. If unsure, measure a known dimension instead." />
            <Button variant="secondary" onClick={() => {
              const p = SCALE_PRESETS[preset];
              sheetsRepo.update(sheet.id, { scale: presetScale(p.ftPerInch, p.label, Math.min(400, Math.max(1, parseFloat(printPct) || 100))) });
              onClose();
            }}>Use {SCALE_PRESETS[preset].label}</Button>
          </>
        )}
        {sheet.scale && <Button variant="danger" size="md" onClick={() => { sheetsRepo.update(sheet.id, { scale: undefined }); onClose(); }}>Clear scale</Button>}
      </div>
    </Modal>
  );
}

function CalibrateSheet({ pts, onClose, onSet }: { pts: [Pt, Pt] | null; onClose: () => void; onSet: (s: NonNullable<Sheet["scale"]>) => void }) {
  const [text, setText] = useState("");
  const ft = parseFtIn(text);
  const s = pts && ft ? calibratedScale(pts[0], pts[1], ft) : null;
  return (
    <Modal open={!!pts} onClose={onClose} title="How long is that?">
      <div className="flex flex-col gap-4">
        <TextField label="Real length" value={text} onChange={setText} placeholder={"e.g. 24'-6\" or 24.5"}
          hint={text && !ft ? "Type feet and inches like 12'-6\", or feet like 12.5" : ft ? `= ${formatFtIn(ft)}` : "Feet and inches, decimal feet, inches (150\") or meters (3.8m)."} />
        <Button disabled={!s} onClick={() => s && onSet(s)}>Set scale</Button>
      </div>
    </Modal>
  );
}

/* ---------- Details, revisions, delete ---------- */

function DetailsSheet({ open, onClose, sheet, older, onDeleted }: { open: boolean; onClose: () => void; sheet: Sheet; older: Sheet[]; onDeleted: () => void }) {
  const { jobs } = useJobs();
  const [confirm, setConfirm] = useState(false);
  const up = (p: Partial<Sheet>) => sheetsRepo.update(sheet.id, p);
  return (
    <Modal open={open} onClose={() => { setConfirm(false); onClose(); }} title="Sheet details">
      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-3">
          <TextField label="Sheet number" value={sheet.number} onChange={(v) => up({ number: v.slice(0, 40) })} />
          <TextField label="Revision" value={sheet.revision} onChange={(v) => up({ revision: v.slice(0, 10) })} />
        </div>
        <TextField label="Title" value={sheet.title} onChange={(v) => up({ title: v.slice(0, 120) })} placeholder="First floor plan" />
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-mute">Discipline</span>
          <input list="disciplines" value={sheet.discipline} onChange={(e) => up({ discipline: e.target.value.slice(0, 40) || "Other" })}
            className="h-12 w-full rounded-xl border border-line bg-ink px-3 text-base outline-none" />
          <datalist id="disciplines">{DISCIPLINE_ORDER.map((d) => <option key={d} value={d} />)}</datalist>
        </label>
        <SelectField label="Job" value={sheet.jobId && jobs.some((j) => j.id === sheet.jobId) ? sheet.jobId : ""} onChange={(v) => up({ jobId: v || undefined })}
          options={[{ value: "", label: "Not in a job" }, ...jobs.map((j) => ({ value: j.id, label: j.name }))]} />
        <TextField label="Notes" multiline value={sheet.notes ?? ""} onChange={(v) => up({ notes: v.slice(0, 5000) })} placeholder="RFIs, things to check on site…" />
        <p className="text-xs text-subtle">From {sheet.fileName}{sheet.kind === "pdf" ? `, page ${sheet.page + 1}` : ""} · added {new Date(sheet.uploadedAt).toLocaleDateString()}</p>
        {older.length > 0 && (
          <div>
            <div className="mb-1 text-[13px] font-medium text-mute">Older revisions</div>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {older.map((o) => (
                <li key={o.id}><Link href={`/plans/sheet/?id=${o.id}`} onClick={onClose} className="flex items-center justify-between px-3 py-2.5 text-sm">
                  <span>Rev {o.revision} · {new Date(o.uploadedAt).toLocaleDateString()}{o.measures.length ? ` · ${o.measures.length} takeoff items` : ""}</span><ChevronRight className="h-4 w-4 text-subtle" />
                </Link></li>
              ))}
            </ul>
          </div>
        )}
        <Button variant="danger" size="md" onClick={async () => { if (!confirm) { setConfirm(true); return; } await sheetsRepo.remove(sheet.id); onDeleted(); }}>
          <Trash className="h-4 w-4" />{confirm ? "Tap again to delete this sheet and its takeoff" : "Delete sheet"}
        </Button>
      </div>
    </Modal>
  );
}

/* ---------- Send to a calculator ---------- */

const CALC_ORDER: CalculatorId[] = ["drywall", "paint", "framing", "concrete", "roofing"];

/** Good first guesses: rooms take every area, "Doors" goes to doors, "Eaves" to eaves… */
function guessPicks(calc: CalculatorId, items: (MeasuredValue & { label: string })[]): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const t of CALC_TARGETS[calc] ?? []) {
    const kind = t.kind === "rooms" ? "area" : t.kind;
    const ofKind = items.filter((m) => m.kind === kind);
    const word = t.key === "outsideCorners" || t.key === "corners" ? "corner" : t.key === "tees" ? "^t\\b|tee" : t.key === "openings" ? "opening|door|window" : t.key.replace(/s$/, "").toLowerCase();
    const named = ofKind.filter((m) => new RegExp(word, "i").test(m.name));
    if (t.kind === "rooms") out[t.key] = (calc === "roofing" ? ofKind.filter((m) => /roof/i.test(m.name)) : ofKind.filter((m) => !/roof|slab|patio/i.test(m.name))).map((m) => m.id);
    else if (t.kind === "area") out[t.key] = (named.length ? named : ofKind.filter((m) => /slab|patio|pad|footing/i.test(m.name))).map((m) => m.id);
    else if (t.key === "wallLength") out[t.key] = ofKind.filter((m) => /wall/i.test(m.name) || ofKind.length === 1).map((m) => m.id);
    else if (t.kind !== "height") out[t.key] = named.map((m) => m.id);
  }
  return out;
}

function SendSheet({ open, onClose, sheet, set, onGo }: { open: boolean; onClose: () => void; sheet: Sheet; set: Sheet[]; onGo: (c: CalculatorId, q: string) => void }) {
  const [calc, setCalc] = useState<CalculatorId>("drywall");
  const [height, setHeight] = useState("8");
  const scopes = useMemo(() => (set.some((s) => s.id === sheet.id) ? set : [sheet, ...set]), [set, sheet]);
  const items = useMemo(() => scopes.flatMap((s) => s.measures
    .filter((m) => m.kind === "count" || s.scale)
    .map((m) => ({ ...toMeasured(m, s.scale), label: `${scopes.length > 1 ? `${s.number} · ` : ""}${m.name}`, detail: formatTotal(m, measureTotals(m, s.scale)) }))), [scopes]);
  const unscaled = scopes.reduce((n, s) => n + (s.scale ? 0 : s.measures.filter((m) => m.kind !== "count").length), 0);
  const [picks, setPicks] = useState<Record<string, string[]>>({});
  useEffect(() => { if (open) setPicks(guessPicks(calc, items)); }, [open, calc, items]);
  const targets = CALC_TARGETS[calc] ?? [];
  const { query, notes } = calcQuery(calc, picks, items, parseFloat(height) || 8);
  const toggle = (key: string, id: string) => setPicks((p) => {
    const cur = p[key] ?? [];
    return { ...p, [key]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
  });
  const Icon = CALC_ICONS[calc as keyof typeof CALC_ICONS];
  const chosen = Object.values(picks).some((v) => v.length);

  return (
    <Modal open={open} onClose={onClose} title="Send to a calculator">
      <div className="flex flex-col gap-4">
        <Segmented label="Calculator" value={calc} onChange={setCalc} options={CALC_ORDER.map((c) => ({ value: c, label: SPECS[c].title }))} />
        {unscaled > 0 && <p className="flex gap-2 rounded-xl bg-hat/10 p-3 text-sm"><Info className="h-5 w-5 shrink-0" />{unscaled} length or area {unscaled === 1 ? "item is" : "items are"} on a sheet with no scale and can&apos;t be sent yet.</p>}
        {targets.map((t) => {
          if (t.kind === "height") return <NumberField key={t.key} label={t.label} unit="ft" value={height} onChange={setHeight} />;
          const kind = t.kind === "rooms" ? "area" : t.kind;
          const list = items.filter((m) => m.kind === kind);
          return (
            <fieldset key={t.key}>
              <legend className="mb-1.5 text-[13px] font-medium text-mute">{t.label}</legend>
              {t.hint && <p className="mb-1.5 text-xs text-subtle">{t.hint}</p>}
              {list.length === 0 ? <p className="text-sm text-subtle">No {kind === "area" ? "areas" : kind === "length" ? "lengths" : "counts"} measured yet.</p> : (
                <ul className="divide-y divide-line rounded-xl border border-line">
                  {list.map((m) => (
                    <li key={m.id}>
                      <label className="flex min-h-11 items-center gap-3 px-3 py-2 text-sm">
                        <input type="checkbox" className="h-5 w-5" checked={(picks[t.key] ?? []).includes(m.id)} onChange={() => toggle(t.key, m.id)} />
                        <span className="min-w-0 flex-1 truncate font-medium">{m.label}</span>
                        <span className="shrink-0 text-xs text-mute">{m.detail}</span>
                      </label>
                    </li>
                  ))}
                </ul>
              )}
            </fieldset>
          );
        })}
        {notes.map((n) => <p key={n} className="text-sm text-mute">{n}</p>)}
        <p className="text-xs text-subtle">Opens the calculator filled in with these numbers (it replaces what&apos;s there now). Check the other options there, then save it to the job as usual.</p>
        <Button disabled={!chosen} onClick={() => onGo(calc, query)}><Icon className="h-5 w-5" />Open {SPECS[calc].title}</Button>
        <button type="button" onClick={onClose} className="mx-auto inline-flex items-center gap-1 text-sm text-mute"><Close className="h-4 w-4" />Cancel</button>
      </div>
    </Modal>
  );
}

export default function SheetPage(): ReactNode {
  return <Suspense fallback={<TopBar title="Sheet" back="/plans/" />}><SheetLoader /></Suspense>;
}
