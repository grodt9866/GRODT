"use client";
import { useEffect, useState, type ReactNode } from "react";
import { Button, Label, Modal, NumberField, SelectField, TextField, money } from "@/components/ui";
import { Trash } from "@/components/icons";
import { blank, currentRev, manHours, nextRevName, backlinks, staleRevision } from "@/lib/pm/logic";
import { pm, newId, titleOf, ValidationError, type Draft } from "@/lib/pm/store";
import { COMPANY_KINDS, DISCIPLINES, SINGULAR, STATUSES } from "@/lib/pm/schema";
import { ROLE_SUMMARY } from "@/lib/pm/permissions";
import type { ProjectData } from "@/lib/pm/hooks";
import type { Action } from "@/lib/pm/permissions";
import { ROLES, type Activity, type Member, type PMRecord, type RecordOf, type RecordType, type Response } from "@/lib/pm/types";
import { jobsRepo, newId as jobId } from "@/lib/jobs";
import { Comments, FileButton, FileRow, PersonField, Problems, StatusPill, Thumb, VersionHistory, fmtDate, fmtTime, sendTo } from "./kit";

export interface Ctx {
  projectId: string;
  data: ProjectData;
  me: Member | undefined;
  name: string;
  can: (a: Action, t?: RecordType, r?: PMRecord) => boolean;
  open: (r: PMRecord | { type: RecordType; preset?: Partial<PMRecord> }) => void;
}

type AnyDraft = Draft<RecordType> & { id?: string };

/** The sheet that creates or edits one record. */
export function RecordSheet({ target, ctx, onClose }: { target: PMRecord | { type: RecordType; preset?: Partial<PMRecord> } | null; ctx: Ctx; onClose: () => void }) {
  const [draft, setDraft] = useState<AnyDraft | null>(null);
  const [problems, setProblems] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setProblems([]);
    if (!target) { setDraft(null); return; }
    if ("id" in target) setDraft(structuredClone(target) as AnyDraft);
    else setDraft({ ...blank(target.type), projectId: ctx.projectId, type: target.type, ...(target.preset ?? {}) } as AnyDraft);
  }, [target, ctx.projectId]);

  if (!target || !draft) return null;
  const isNew = !draft.id;
  const rec = draft as unknown as PMRecord;
  const editable = isNew ? ctx.can("create", draft.type) : ctx.can("edit", draft.type, rec);
  const set = (patch: Partial<PMRecord>) => setDraft((d) => (d ? ({ ...d, ...patch } as AnyDraft) : d));

  /** Save now (also used by buttons like "Approve" that save straight away). */
  const save = async (patch: Partial<PMRecord> = {}, opts: { action?: Activity["action"]; note?: string; close?: boolean } = {}) => {
    setBusy(true); setProblems([]);
    try {
      const saved = await pm.save({ ...draft, ...patch } as AnyDraft, ctx.name, opts);
      if (opts.close === false) setDraft(structuredClone(saved) as AnyDraft); else onClose();
      return saved;
    } catch (e) {
      setProblems(e instanceof ValidationError ? e.problems : ["Couldn't save. This device may be out of space."]);
      return null;
    } finally { setBusy(false); }
  };
  const remove = async () => {
    if (!draft.id || !confirm(`Delete this ${SINGULAR[draft.type]}? It stays in the activity history.`)) return;
    await pm.remove(draft.id, ctx.name, ctx.projectId);
    onClose();
  };

  const title = isNew ? `New ${SINGULAR[draft.type]}` : titleOf(rec);
  const body = <Body draft={draft} set={set} save={save} ctx={ctx} editable={editable} />;
  return (
    <Modal open onClose={onClose} title={title}>
      <div className="flex flex-col gap-4">
        {!editable && <p className="rounded-xl bg-surface-2 px-3 py-2 text-xs text-mute">View only: your role on this project can&apos;t change this {SINGULAR[draft.type]}.</p>}
        <fieldset disabled={!editable || busy} className="flex min-w-0 flex-col gap-3">{body}</fieldset>
        <Problems list={problems} />
        {editable && (
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => save()} disabled={busy}>{isNew ? `Add ${SINGULAR[draft.type]}` : "Save"}</Button>
            {!isNew && ctx.can("delete", draft.type, rec) && <Button variant="danger" onClick={remove} disabled={busy}><Trash className="h-5 w-5" />Delete</Button>}
          </div>
        )}
        {!isNew && (
          <>
            <div>
              <Label>Comments</Label>
              <Comments comments={rec.comments} by={ctx.name} disabled={!ctx.can("view", draft.type)}
                onAdd={(c) => save({ comments: [...(rec.comments ?? []), c] }, { action: "commented", note: `“${c.text.slice(0, 80)}”`, close: false })} />
            </div>
            <Linked id={draft.id!} ctx={ctx} />
            <VersionHistory record={rec} />
          </>
        )}
      </div>
    </Modal>
  );
}

/** Records that point at this one, e.g. RFIs and punch items on a drawing. */
function Linked({ id, ctx }: { id: string; ctx: Ctx }) {
  const links = backlinks(id, ctx.data.records).filter((r) => r.type !== "member");
  if (!links.length) return null;
  return (
    <div>
      <Label>Linked to this</Label>
      <ul className="flex flex-col divide-y divide-line rounded-xl border border-line">
        {links.map((r) => (
          <li key={r.id}><button type="button" onClick={() => ctx.open(r)} className="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm active:bg-surface-2">
            <span className="flex-1 truncate">{titleOf(r)}</span>{"status" in r && <StatusPill type={r.type} status={r.status} />}
          </button></li>
        ))}
      </ul>
    </div>
  );
}

type BodyProps = { draft: AnyDraft; set: (p: Partial<PMRecord>) => void; save: (p?: Partial<PMRecord>, o?: { action?: Activity["action"]; note?: string; close?: boolean }) => Promise<PMRecord | null>; ctx: Ctx; editable: boolean };

function Body(p: BodyProps) {
  switch (p.draft.type) {
    case "drawing": return <DrawingBody {...p} />;
    case "document": return <DocumentBody {...p} />;
    case "rfi": return <RfiBody {...p} />;
    case "submittal": return <SubmittalBody {...p} />;
    case "task": return <TaskBody {...p} />;
    case "dailylog": return <DailyLogBody {...p} />;
    case "punch": return <PunchBody {...p} />;
    case "meeting": return <MeetingBody {...p} />;
    case "photo": return <PhotoBody {...p} />;
    case "member": return <MemberBody {...p} />;
    case "company": return <CompanyBody {...p} />;
  }
}

const Row = ({ children }: { children: ReactNode }) => <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>;
const str = (v: unknown) => (v === undefined || v === null ? "" : String(v));
const num = (v: string) => (v === "" ? 0 : Number(v));

function StatusField({ type, value, onChange }: { type: RecordType; value: string; onChange: (v: string) => void }) {
  return <SelectField label="Status" value={value} onChange={onChange} options={(STATUSES[type] ?? []).map((s) => ({ value: s.value, label: s.label }))} />;
}

function DrawingField({ ctx, value, onChange }: { ctx: Ctx; value: string; onChange: (v: string) => void }) {
  const drawings = ctx.data.of("drawing").sort((a, b) => a.sheet.localeCompare(b.sheet, undefined, { numeric: true }));
  return <SelectField label="Drawing" value={value} onChange={onChange} options={[{ value: "", label: "None" }, ...drawings.map((d) => ({ value: d.id, label: `${d.sheet} ${d.title}` }))]} />;
}

/* ---------- Drawings ---------- */
function DrawingBody({ draft, set, save, ctx }: BodyProps) {
  const d = draft as unknown as RecordOf<"drawing">;
  const cur = currentRev(d);
  const [rev, setRev] = useState("");
  const [note, setNote] = useState("");
  const mayRevise = ctx.can("revise", "drawing");
  const rfis = ctx.data.of("rfi").filter((r) => r.drawingId === d.id && r.status !== "closed");
  return (
    <>
      <Row>
        <TextField label="Sheet number" value={d.sheet} onChange={(v) => set({ sheet: v })} placeholder="A-101" />
        <SelectField label="Discipline" value={d.discipline} onChange={(v) => set({ discipline: v })} options={DISCIPLINES.map((x) => ({ value: x.value, label: x.label }))} />
      </Row>
      <TextField label="Sheet title" value={d.title} onChange={(v) => set({ title: v })} placeholder="First floor plan" />
      <div>
        <Label>Revisions{cur ? ` · current: ${cur.rev}` : ""}</Label>
        {d.revisions.length ? (
          <div className="divide-y divide-line">
            {[...d.revisions].reverse().map((r, i) => (
              <FileRow key={r.id} file={r} label={<>Rev {r.rev}{i === 0 && <span className="ml-2 text-xs font-semibold text-good">Current</span>} <span className="font-normal text-subtle">· {fmtDate(r.issuedAt)} · {r.by}</span>{r.note && <span className="block font-normal text-mute">{r.note}</span>}</>} />
            ))}
          </div>
        ) : <p className="text-sm text-mute">No sheet uploaded yet.</p>}
        {mayRevise && (
          <div className="mt-3 flex flex-col gap-2 rounded-xl border border-line p-3">
            <Row>
              <TextField label="Revision" value={rev} onChange={setRev} placeholder={nextRevName(cur?.rev)} />
              <TextField label="What changed" value={note} onChange={setNote} placeholder="Issued for construction" />
            </Row>
            <FileButton projectId={ctx.projectId} label={cur ? "Upload new revision" : "Upload sheet"} accept="application/pdf,image/*,.dwg,.dxf"
              onFiles={([f]) => {
                const name = (rev || nextRevName(cur?.rev)).trim();
                const revisions = [...d.revisions, { ...f, id: newId(), rev: name, issuedAt: new Date().toISOString().slice(0, 10), note, by: ctx.name }];
                setRev(""); setNote("");
                if (d.id) save({ revisions } as Partial<PMRecord>, { action: "revised", note: `Rev ${name} issued`, close: false });
                else set({ revisions } as Partial<PMRecord>);
              }} />
            {rfis.length > 0 && cur && <p className="text-xs text-mute">{rfis.length} open RFI{rfis.length > 1 ? "s" : ""} on this sheet will show that the drawing was revised since they were asked.</p>}
          </div>
        )}
      </div>
    </>
  );
}

/* ---------- Documents and approvals ---------- */
function DocumentBody({ draft, set, save, ctx }: BodyProps) {
  const d = draft as unknown as RecordOf<"document">;
  const [note, setNote] = useState("");
  const decide = (decision: "approved" | "rejected" | "submitted") => {
    const status = decision === "submitted" ? "review" : decision;
    save({ status, approvals: [...d.approvals, { id: newId(), at: new Date().toISOString(), by: ctx.name, decision, note }] } as Partial<PMRecord>, { action: decision, note: note || undefined, close: false });
    setNote("");
  };
  const latest = d.versions[d.versions.length - 1];
  return (
    <>
      <TextField label="Document name" value={d.name} onChange={(v) => set({ name: v })} placeholder="Geotech report" />
      <Row>
        <TextField label="Folder" value={d.folder} onChange={(v) => set({ folder: v })} placeholder="Contracts, Permits, Specs…" />
        <div><span className="mb-1.5 block text-[13px] font-medium text-mute">Approval</span><div className="flex h-14 items-center"><StatusPill type="document" status={d.status} /></div></div>
      </Row>
      <div>
        <Label>Versions</Label>
        {d.versions.length ? <div className="divide-y divide-line">{[...d.versions].reverse().map((v, i) => <FileRow key={v.id} file={v} label={<>Version {d.versions.length - i} <span className="font-normal text-subtle">· {fmtDate(v.at)} · {v.by}</span></>} />)}</div> : <p className="text-sm text-mute">No file yet.</p>}
        <div className="mt-2"><FileButton projectId={ctx.projectId} label={latest ? "Upload new version" : "Upload file"} onFiles={([f]) => {
          const versions = [...d.versions, { ...f, id: newId(), at: new Date().toISOString(), by: ctx.name, note: "" }];
          // A new version needs approving again.
          const status = d.status === "approved" || d.status === "rejected" ? "draft" : d.status;
          if (d.id) save({ versions, status } as Partial<PMRecord>, { action: "revised", note: `Version ${versions.length} uploaded`, close: false }); else set({ versions } as Partial<PMRecord>);
        }} /></div>
      </div>
      {d.id && latest && (
        <div className="flex flex-col gap-2 rounded-xl border border-line p-3">
          <Label>Approval</Label>
          {d.approvals.map((a) => <p key={a.id} className="text-sm"><b className="capitalize">{a.decision}</b> by {a.by} · {fmtTime(a.at)}{a.note && <span className="block text-mute">{a.note}</span>}</p>)}
          <TextField label="Note" value={note} onChange={setNote} placeholder="Optional" />
          <div className="flex flex-wrap gap-2">
            {d.status === "draft" && <Button size="md" variant="secondary" onClick={() => decide("submitted")}>Send for approval</Button>}
            {ctx.can("approve", "document") && d.status !== "approved" && <Button size="md" onClick={() => decide("approved")}>Approve</Button>}
            {ctx.can("approve", "document") && d.status !== "rejected" && <Button size="md" variant="danger" onClick={() => decide("rejected")}>Reject</Button>}
          </div>
        </div>
      )}
      <TextField label="Notes" value={d.notes} onChange={(v) => set({ notes: v })} multiline />
    </>
  );
}

/* ---------- RFIs ---------- */
function Responses({ list, onAdd, canOfficial, by, officialLabel }: { list: Response[]; onAdd: (r: Response) => void; canOfficial: boolean; by: string; officialLabel: string }) {
  const [text, setText] = useState("");
  const [official, setOfficial] = useState(canOfficial);
  return (
    <div className="flex flex-col gap-2">
      {list.map((r) => (
        <div key={r.id} className={`rounded-xl px-3 py-2 text-sm ${r.official ? "border border-good/40 bg-good/10" : "bg-surface-2"}`}>
          <div className="text-xs text-subtle">{r.official ? `${officialLabel} · ` : ""}{r.by} · {fmtTime(r.at)}</div>
          <div className="whitespace-pre-wrap">{r.text}</div>
        </div>
      ))}
      <TextField label="Response" value={text} onChange={setText} multiline placeholder="Write a response" />
      <div className="flex flex-wrap items-center gap-3">
        {canOfficial && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={official} onChange={(e) => setOfficial(e.target.checked)} className="h-5 w-5 accent-[var(--color-hat)]" />{officialLabel}</label>}
        <Button size="md" variant="secondary" disabled={!text.trim()} onClick={() => { onAdd({ id: newId(), at: new Date().toISOString(), by, text: text.trim(), official: canOfficial && official }); setText(""); }}>Add response</Button>
      </div>
    </div>
  );
}

function RfiBody({ draft, set, save, ctx }: BodyProps) {
  const r = draft as unknown as RecordOf<"rfi">;
  const members = ctx.data.of("member");
  const drawing = ctx.data.byId(r.drawingId) as RecordOf<"drawing"> | undefined;
  const newer = staleRevision(r, drawing);
  const money$ = ctx.can("viewMoney");
  const job = jobsRepo.get(ctx.projectId);
  const co = job?.changeOrders?.find((c) => c.id === r.changeOrderId);
  const makeCO = () => {
    const j = jobsRepo.get(ctx.projectId);
    if (!j) { alert("This project's job was deleted."); return; }
    const number = (j.changeOrders ?? []).reduce((m, c) => Math.max(m, c.number), 0) + 1;
    const id = jobId();
    jobsRepo.save({ ...j, changeOrders: [...(j.changeOrders ?? []), { id, number, title: `RFI ${r.number}: ${r.subject}`.slice(0, 300), description: [r.question, ...r.responses.filter((x) => x.official).map((x) => `Answer: ${x.text}`)].join("\n\n").slice(0, 20000), amount: r.costImpact, createdAt: new Date().toISOString() }] });
    save({ changeOrderId: id } as Partial<PMRecord>, { note: `Change order ${number} made (${money(r.costImpact)})`, close: false });
  };
  return (
    <>
      <TextField label="Subject" value={r.subject} onChange={(v) => set({ subject: v })} placeholder="Header size at kitchen opening" />
      <TextField label="Question" value={r.question} onChange={(v) => set({ question: v })} multiline />
      <Row>
        <DrawingField ctx={ctx} value={r.drawingId} onChange={(v) => { const dr = ctx.data.byId(v) as RecordOf<"drawing"> | undefined; set({ drawingId: v, drawingRev: dr ? currentRev(dr)?.rev ?? "" : "" } as Partial<PMRecord>); }} />
        {drawing && <SelectField label="Revision asked about" value={r.drawingRev} onChange={(v) => set({ drawingRev: v } as Partial<PMRecord>)} options={[{ value: "", label: "Pick one" }, ...drawing.revisions.map((x) => ({ value: x.rev, label: `Rev ${x.rev}` }))]} />}
      </Row>
      {newer && <p className="rounded-xl bg-hat/15 px-3 py-2 text-sm text-hat-ink">Asked on Rev {r.drawingRev}; the drawing is now on Rev {newer}. Check whether the new revision answers it.</p>}
      {drawing && currentRev(drawing) && <FileRow file={drawing.revisions.find((x) => x.rev === r.drawingRev) ?? currentRev(drawing)} label={`${drawing.sheet} ${drawing.title}`} />}
      <Row>
        <PersonField label="Ball in court" value={r.assigneeId} onChange={(v) => set({ assigneeId: v })} members={members} />
        <TextField label="Answer needed by" type="date" value={r.due} onChange={(v) => set({ due: v })} />
      </Row>
      <Row>
        <StatusField type="rfi" value={r.status} onChange={(v) => set({ status: v } as Partial<PMRecord>)} />
        <NumberField label="Schedule impact" unit="days" value={str(r.scheduleDays || "")} onChange={(v) => set({ scheduleDays: num(v) } as Partial<PMRecord>)} />
      </Row>
      {money$ && <NumberField label="Cost impact" prefix="$" value={str(r.costImpact || "")} onChange={(v) => set({ costImpact: num(v) } as Partial<PMRecord>)} hint="Use a negative number for a credit." />}
      {r.id && (
        <div><Label>Responses</Label>
          <Responses list={r.responses} by={ctx.name} canOfficial={ctx.can("answer", "rfi")} officialLabel="Official answer"
            onAdd={(x) => save({ responses: [...r.responses, x], ...(x.official && r.status === "open" ? { status: "answered" } : {}) } as Partial<PMRecord>, { action: x.official ? "answered" : "commented", note: `“${x.text.slice(0, 80)}”`, close: false })} />
        </div>
      )}
      {r.id && money$ && r.costImpact !== 0 && (co
        ? <p className="text-sm text-mute">On the job as change order {co.number} ({money(co.amount)}).</p>
        : <Button variant="secondary" onClick={makeCO}>Make change order for {money(r.costImpact)}</Button>)}
      {r.id && <Button variant="ghost" onClick={() => sendTo(members.find((m) => m.id === r.assigneeId), `RFI ${r.number}: ${r.subject}`, `${r.question}\n\n${drawing ? `Drawing: ${drawing.sheet} ${drawing.title}, Rev ${r.drawingRev}\n` : ""}${r.due ? `Answer needed by ${fmtDate(r.due)}\n` : ""}— ${ctx.name}`)}>Send to ball in court</Button>}
    </>
  );
}

/* ---------- Submittals ---------- */
function SubmittalBody({ draft, set, save, ctx }: BodyProps) {
  const s = draft as unknown as RecordOf<"submittal">;
  const members = ctx.data.of("member");
  const companies = ctx.data.of("company");
  const review = (status: string, label: string) => save({ status } as Partial<PMRecord>, { action: status === "rejected" || status === "revise" ? "rejected" : "approved", note: label, close: false });
  return (
    <>
      <TextField label="Title" value={s.title} onChange={(v) => set({ title: v })} placeholder="Window shop drawings" />
      <Row>
        <TextField label="Spec section" value={s.specSection} onChange={(v) => set({ specSection: v } as Partial<PMRecord>)} placeholder="08 51 13" />
        <SelectField label="From company" value={s.companyId} onChange={(v) => set({ companyId: v } as Partial<PMRecord>)} options={[{ value: "", label: "Pick one" }, ...companies.map((c) => ({ value: c.id, label: c.name }))]} />
      </Row>
      <Row>
        <PersonField label="Reviewer" value={s.reviewerId} onChange={(v) => set({ reviewerId: v } as Partial<PMRecord>)} members={members} />
        <TextField label="Review due" type="date" value={s.due} onChange={(v) => set({ due: v })} />
      </Row>
      <StatusField type="submittal" value={s.status} onChange={(v) => set({ status: v } as Partial<PMRecord>)} />
      <div>
        <Label>Files</Label>
        {s.versions.length ? <div className="divide-y divide-line">{[...s.versions].reverse().map((v, i) => <FileRow key={v.id} file={v} label={<>Submission {s.versions.length - i} <span className="font-normal text-subtle">· {fmtDate(v.at)} · {v.by}</span></>} />)}</div> : <p className="text-sm text-mute">Nothing uploaded yet.</p>}
        <div className="mt-2"><FileButton projectId={ctx.projectId} label={s.versions.length ? "Upload resubmittal" : "Upload submittal"} onFiles={([f]) => {
          const versions = [...s.versions, { ...f, id: newId(), at: new Date().toISOString(), by: ctx.name, note: "" }];
          if (s.id) save({ versions, status: "submitted" } as Partial<PMRecord>, { action: "submitted", note: `Submission ${versions.length}`, close: false }); else set({ versions } as Partial<PMRecord>);
        }} /></div>
      </div>
      {s.id && ctx.can("answer", "submittal") && s.versions.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Button size="md" onClick={() => review("approved", "Approved")}>Approve</Button>
          <Button size="md" variant="secondary" onClick={() => review("noted", "Approved as noted")}>As noted</Button>
          <Button size="md" variant="secondary" onClick={() => review("revise", "Revise and resubmit")}>Revise &amp; resubmit</Button>
          <Button size="md" variant="danger" onClick={() => review("rejected", "Rejected")}>Reject</Button>
        </div>
      )}
      {s.id && <div><Label>Review notes</Label><Responses list={s.responses} by={ctx.name} canOfficial={ctx.can("answer", "submittal")} officialLabel="Reviewer's note"
        onAdd={(x) => save({ responses: [...s.responses, x] } as Partial<PMRecord>, { action: "commented", note: `“${x.text.slice(0, 80)}”`, close: false })} /></div>}
      <TextField label="Notes" value={s.notes} onChange={(v) => set({ notes: v } as Partial<PMRecord>)} multiline />
    </>
  );
}

/* ---------- Tasks ---------- */
function TaskBody({ draft, set, ctx }: BodyProps) {
  const t = draft as unknown as RecordOf<"task">;
  const linked = ctx.data.byId(t.link?.id);
  return (
    <>
      <TextField label="Task" value={t.title} onChange={(v) => set({ title: v })} placeholder="Order windows" />
      <Row>
        <PersonField label="Assigned to" value={t.assigneeId} onChange={(v) => set({ assigneeId: v })} members={ctx.data.of("member")} />
        <TextField label="Due" type="date" value={t.due} onChange={(v) => set({ due: v })} />
      </Row>
      <StatusField type="task" value={t.status} onChange={(v) => set({ status: v } as Partial<PMRecord>)} />
      <TextField label="Notes" value={t.notes} onChange={(v) => set({ notes: v } as Partial<PMRecord>)} multiline />
      {linked && <p className="text-sm text-mute">From: <button type="button" className="font-semibold text-hat-ink underline" onClick={() => ctx.open(linked)}>{titleOf(linked)}</button></p>}
      {t.id && <Button variant="ghost" onClick={() => sendTo(ctx.data.of("member").find((m) => m.id === t.assigneeId), `Task: ${t.title}`, `${t.notes}\n${t.due ? `Due ${fmtDate(t.due)}\n` : ""}— ${ctx.name}`)}>Send to assignee</Button>}
    </>
  );
}

/* ---------- Photos (shared by daily logs and punch items) ---------- */
function PhotoStrip({ ids, ctx, onAdd, onRemove, editable }: { ids: string[]; ctx: Ctx; onAdd: (ids: string[]) => void; onRemove: (id: string) => void; editable: boolean }) {
  const photos = ids.map((id) => ctx.data.byId(id)).filter(Boolean) as RecordOf<"photo">[];
  return (
    <div>
      <Label>Photos</Label>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {photos.map((ph) => (
          <div key={ph.id} className="relative">
            <button type="button" onClick={() => ctx.open(ph)} className="block w-full" aria-label={`Open photo ${ph.caption || ph.name}`}><Thumb fileId={ph.fileId} alt={ph.caption || ph.name} className="aspect-square w-full rounded-xl" /></button>
            {editable && <button type="button" aria-label="Remove photo" onClick={() => onRemove(ph.id)} className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white"><Trash className="h-4 w-4" /></button>}
          </div>
        ))}
      </div>
      {editable && <div className="mt-2"><FileButton projectId={ctx.projectId} label="Add photos" accept="image/*" multiple capture onFiles={async (files) => {
        const saved = await Promise.all(files.map((f) => pm.save({ ...blank("photo"), ...f, projectId: ctx.projectId, type: "photo", caption: "", takenAt: new Date().toISOString().slice(0, 10) }, ctx.name)));
        onAdd(saved.map((s) => s.id));
      }} /></div>}
    </div>
  );
}

/* ---------- Daily logs ---------- */
function DailyLogBody({ draft, set, ctx, editable }: BodyProps) {
  const l = draft as unknown as RecordOf<"dailylog">;
  const companies = ctx.data.of("company");
  const crew = (i: number, patch: Partial<RecordOf<"dailylog">["crews"][number]>) => set({ crews: l.crews.map((c, j) => (j === i ? { ...c, ...patch } : c)) } as Partial<PMRecord>);
  const previous = ctx.data.of("dailylog").filter((x) => x.date < l.date && x.crews.length).sort((a, b) => b.date.localeCompare(a.date))[0];
  return (
    <>
      <Row>
        <TextField label="Date" type="date" value={l.date} onChange={(v) => set({ date: v } as Partial<PMRecord>)} />
        <TextField label="Weather" value={l.weather} onChange={(v) => set({ weather: v } as Partial<PMRecord>)} placeholder="Sunny, light wind" />
      </Row>
      <div>
        <Label right={<span className="tnum text-sm font-semibold">{manHours(l)} man-hours</span>}>Crews on site</Label>
        <div className="flex flex-col gap-2">
          {l.crews.map((c, i) => (
            <div key={c.id} className="flex flex-col gap-2 rounded-xl border border-line p-3">
              <div className="flex gap-2">
                <div className="flex-1"><SelectField label="Company" value={c.companyId} onChange={(v) => crew(i, { companyId: v, name: companies.find((x) => x.id === v)?.name ?? c.name })}
                  options={[{ value: "", label: "Our crew" }, ...companies.map((x) => ({ value: x.id, label: x.name }))]} /></div>
                {editable && <button type="button" aria-label="Remove crew" onClick={() => set({ crews: l.crews.filter((_, j) => j !== i) } as Partial<PMRecord>)} className="mt-6 flex h-14 w-12 items-center justify-center text-mute"><Trash className="h-5 w-5" /></button>}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <NumberField compact label="Workers" value={str(c.workers || "")} onChange={(v) => crew(i, { workers: num(v) })} />
                <NumberField compact label="Hours each" value={str(c.hours || "")} onChange={(v) => crew(i, { hours: num(v) })} />
              </div>
              <TextField label="Work done" value={c.work} onChange={(v) => crew(i, { work: v })} placeholder="Hung board, 2nd floor" />
            </div>
          ))}
        </div>
        {editable && <div className="mt-2 flex flex-wrap gap-2">
          <Button size="md" variant="secondary" onClick={() => set({ crews: [...l.crews, { id: newId(), companyId: "", name: "", workers: 1, hours: 8, work: "" }] } as Partial<PMRecord>)}>Add crew</Button>
          {!l.crews.length && previous && <Button size="md" variant="ghost" onClick={() => set({ crews: previous.crews.map((c) => ({ ...c, id: newId(), work: "" })) } as Partial<PMRecord>)}>Same crews as {fmtDate(previous.date)}</Button>}
        </div>}
      </div>
      <TextField label="Work completed today" value={l.workDone} onChange={(v) => set({ workDone: v } as Partial<PMRecord>)} multiline />
      <TextField label="Delays or problems" value={l.delays} onChange={(v) => set({ delays: v } as Partial<PMRecord>)} multiline placeholder="Inspection moved, material late…" />
      <TextField label="Safety" value={l.safety} onChange={(v) => set({ safety: v } as Partial<PMRecord>)} placeholder="Toolbox talk, incidents, near misses" />
      <TextField label="Other notes" value={l.notes} onChange={(v) => set({ notes: v } as Partial<PMRecord>)} multiline />
      <PhotoStrip ids={l.photoIds} ctx={ctx} editable={editable} onAdd={(ids) => set({ photoIds: [...l.photoIds, ...ids] } as Partial<PMRecord>)} onRemove={(id) => set({ photoIds: l.photoIds.filter((x) => x !== id) } as Partial<PMRecord>)} />
    </>
  );
}

/* ---------- Punch list ---------- */
function PunchBody({ draft, set, save, ctx, editable }: BodyProps) {
  const p = draft as unknown as RecordOf<"punch">;
  return (
    <>
      <TextField label="Item" value={p.title} onChange={(v) => set({ title: v })} placeholder="Nail pop above door" />
      <Row>
        <TextField label="Location" value={p.location} onChange={(v) => set({ location: v } as Partial<PMRecord>)} placeholder="Unit 2, bedroom" />
        <DrawingField ctx={ctx} value={p.drawingId} onChange={(v) => set({ drawingId: v } as Partial<PMRecord>)} />
      </Row>
      <Row>
        <PersonField label="Assigned to" value={p.assigneeId} onChange={(v) => set({ assigneeId: v })} members={ctx.data.of("member")} />
        <TextField label="Due" type="date" value={p.due} onChange={(v) => set({ due: v })} />
      </Row>
      <StatusField type="punch" value={p.status} onChange={(v) => set({ status: v } as Partial<PMRecord>)} />
      {p.id && p.status === "open" && editable && <Button variant="secondary" onClick={() => save({ status: "ready" } as Partial<PMRecord>, { close: false })}>Mark fixed, ready to check</Button>}
      <TextField label="Notes" value={p.notes} onChange={(v) => set({ notes: v } as Partial<PMRecord>)} multiline />
      <PhotoStrip ids={p.photoIds} ctx={ctx} editable={editable} onAdd={(ids) => set({ photoIds: [...p.photoIds, ...ids] } as Partial<PMRecord>)} onRemove={(id) => set({ photoIds: p.photoIds.filter((x) => x !== id) } as Partial<PMRecord>)} />
    </>
  );
}

/* ---------- Meetings ---------- */
function MeetingBody({ draft, set, save, ctx, editable }: BodyProps) {
  const m = draft as unknown as RecordOf<"meeting">;
  const members = ctx.data.of("member");
  const item = (i: number, patch: Partial<RecordOf<"meeting">["items"][number]>) => set({ items: m.items.map((x, j) => (j === i ? { ...x, ...patch } : x)) } as Partial<PMRecord>);
  const makeTask = async (i: number) => {
    const it = m.items[i];
    if (!m.id) { alert("Add the meeting first, then make tasks from its items."); return; }
    const task = await pm.save({ ...blank("task"), projectId: ctx.projectId, type: "task", title: it.topic, notes: it.notes, assigneeId: it.ownerId, due: it.due, link: { type: "meeting", id: m.id } }, ctx.name);
    save({ items: m.items.map((x, j) => (j === i ? { ...x, taskId: task.id } : x)) } as Partial<PMRecord>, { note: `Task made: ${it.topic}`, close: false });
  };
  return (
    <>
      <TextField label="Meeting" value={m.title} onChange={(v) => set({ title: v })} placeholder="Weekly OAC meeting" />
      <Row>
        <TextField label="Date" type="date" value={m.date} onChange={(v) => set({ date: v } as Partial<PMRecord>)} />
        <TextField label="Where" value={m.location} onChange={(v) => set({ location: v } as Partial<PMRecord>)} placeholder="Site trailer" />
      </Row>
      <div>
        <Label>Who was there</Label>
        <div className="flex flex-wrap gap-2">
          {members.map((p) => {
            const on = m.attendeeIds.includes(p.id);
            return <button key={p.id} type="button" aria-pressed={on} onClick={() => set({ attendeeIds: on ? m.attendeeIds.filter((x) => x !== p.id) : [...m.attendeeIds, p.id] } as Partial<PMRecord>)}
              className={`h-10 rounded-full border px-3 text-sm font-semibold ${on ? "border-hat bg-hat text-black" : "border-line text-mute"}`}>{p.name}</button>;
          })}
        </div>
      </div>
      <div>
        <Label>Items discussed</Label>
        <div className="flex flex-col gap-2">
          {m.items.map((it, i) => (
            <div key={it.id} className="flex flex-col gap-2 rounded-xl border border-line p-3">
              <div className="flex gap-2">
                <div className="flex-1"><TextField label={`Item ${i + 1}`} value={it.topic} onChange={(v) => item(i, { topic: v })} /></div>
                {editable && <button type="button" aria-label="Remove item" onClick={() => set({ items: m.items.filter((_, j) => j !== i) } as Partial<PMRecord>)} className="mt-6 flex h-12 w-12 items-center justify-center text-mute"><Trash className="h-5 w-5" /></button>}
              </div>
              <TextField label="Notes / decision" value={it.notes} onChange={(v) => item(i, { notes: v })} />
              <Row>
                <PersonField label="Who" value={it.ownerId} onChange={(v) => item(i, { ownerId: v })} members={members} />
                <TextField label="By" type="date" value={it.due} onChange={(v) => item(i, { due: v })} />
              </Row>
              {it.taskId ? <button type="button" className="text-left text-sm font-semibold text-hat-ink underline" onClick={() => { const t = ctx.data.byId(it.taskId); if (t) ctx.open(t); }}>Open its task</button>
                : editable && <Button size="md" variant="ghost" onClick={() => makeTask(i)}>Make it a task</Button>}
            </div>
          ))}
        </div>
        {editable && <div className="mt-2"><Button size="md" variant="secondary" onClick={() => set({ items: [...m.items, { id: newId(), topic: "", notes: "", ownerId: "", due: "", done: false, taskId: "" }] } as Partial<PMRecord>)}>Add item</Button></div>}
      </div>
      <TextField label="Other notes" value={m.notes} onChange={(v) => set({ notes: v } as Partial<PMRecord>)} multiline />
    </>
  );
}

function PhotoBody({ draft, set, ctx }: BodyProps) {
  const p = draft as unknown as RecordOf<"photo">;
  return (
    <>
      {p.fileId ? <Thumb fileId={p.fileId} alt={p.caption || p.name} className="max-h-[50dvh] w-full rounded-xl object-contain" />
        : <FileButton projectId={ctx.projectId} label="Pick photo" accept="image/*" capture variant="primary" onFiles={([f]) => set({ ...f } as Partial<PMRecord>)} />}
      <TextField label="Caption" value={p.caption} onChange={(v) => set({ caption: v } as Partial<PMRecord>)} placeholder="Footing rebar before pour" />
      <Row>
        <TextField label="Taken" type="date" value={p.takenAt} onChange={(v) => set({ takenAt: v } as Partial<PMRecord>)} />
        <TextField label="Where" value={p.location} onChange={(v) => set({ location: v } as Partial<PMRecord>)} placeholder="North wall" />
      </Row>
    </>
  );
}

/* ---------- Team ---------- */
function MemberBody({ draft, set, ctx }: BodyProps) {
  const m = draft as unknown as RecordOf<"member">;
  const companies = ctx.data.of("company");
  const manage = ctx.can("manageTeam");
  return (
    <>
      <TextField label="Name" value={m.name} onChange={(v) => set({ name: v } as Partial<PMRecord>)} />
      <Row>
        {manage ? <SelectField label="Role on this project" value={m.role} onChange={(v) => set({ role: v } as Partial<PMRecord>)} options={ROLES} />
          : <TextField label="Role" value={ROLES.find((r) => r.value === m.role)?.label ?? ""} onChange={() => undefined} />}
        <SelectField label="Company" value={m.companyId} onChange={(v) => set({ companyId: v } as Partial<PMRecord>)} options={[{ value: "", label: "None" }, ...companies.map((c) => ({ value: c.id, label: c.name }))]} />
      </Row>
      <p className="-mt-1 text-xs text-subtle">{ROLE_SUMMARY[m.role]}</p>
      <TextField label="Job title" value={m.title} onChange={(v) => set({ title: v } as Partial<PMRecord>)} placeholder="Foreman" />
      <Row>
        <TextField label="Phone" type="tel" value={m.phone} onChange={(v) => set({ phone: v } as Partial<PMRecord>)} />
        <TextField label="Email" type="email" value={m.email} onChange={(v) => set({ email: v } as Partial<PMRecord>)} />
      </Row>
    </>
  );
}

function CompanyBody({ draft, set }: BodyProps) {
  const c = draft as unknown as RecordOf<"company">;
  const lapsed = c.insuranceExpires && c.insuranceExpires < new Date().toISOString().slice(0, 10);
  return (
    <>
      <TextField label="Company name" value={c.name} onChange={(v) => set({ name: v } as Partial<PMRecord>)} />
      <Row>
        <SelectField label="Type" value={c.kind} onChange={(v) => set({ kind: v } as Partial<PMRecord>)} options={COMPANY_KINDS.map((k) => ({ value: k.value, label: k.label }))} />
        <TextField label="Trade" value={c.trade} onChange={(v) => set({ trade: v } as Partial<PMRecord>)} placeholder="Drywall" />
      </Row>
      <Row>
        <TextField label="Contact" value={c.contact} onChange={(v) => set({ contact: v } as Partial<PMRecord>)} />
        <TextField label="Phone" type="tel" value={c.phone} onChange={(v) => set({ phone: v } as Partial<PMRecord>)} />
      </Row>
      <TextField label="Email" type="email" value={c.email} onChange={(v) => set({ email: v } as Partial<PMRecord>)} />
      <Row>
        <TextField label="License #" value={c.license} onChange={(v) => set({ license: v } as Partial<PMRecord>)} />
        <TextField label="Insurance expires" type="date" value={c.insuranceExpires} onChange={(v) => set({ insuranceExpires: v } as Partial<PMRecord>)} />
      </Row>
      {lapsed && <p className="text-sm font-semibold text-bad">Insurance certificate has expired. Get a new one before they&apos;re back on site.</p>}
      <TextField label="Notes" value={c.notes} onChange={(v) => set({ notes: v } as Partial<PMRecord>)} multiline />
    </>
  );
}
