"use client";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Button, Pill, SelectField } from "@/components/ui";
import { Download, Plus } from "@/components/icons";
import { pm, newId } from "@/lib/pm/store";
import { statusOf } from "@/lib/pm/schema";
import type { Comment, FileRef, Member, PMRecord, RecordType } from "@/lib/pm/types";

/** The project on screen: lets file views fetch a shared project's files from the cloud. */
export const ProjectIdContext = createContext("");

/** An object URL for a stored file, released when the screen no longer shows it. */
export function useFileUrl(fileId?: string): string {
  const projectId = useContext(ProjectIdContext);
  const [url, setUrl] = useState("");
  useEffect(() => {
    if (!fileId) return;
    let u = "", live = true;
    pm.getFile(fileId, projectId).then((f) => { if (f && live) { u = URL.createObjectURL(f.blob); setUrl(u); } }).catch(() => undefined);
    return () => { live = false; if (u) URL.revokeObjectURL(u); setUrl(""); };
  }, [fileId, projectId]);
  return url;
}

export async function openFile(fileId: string, projectId?: string) {
  // Open the tab first (same tap), then point it at the file, so pop-up blockers allow it.
  const w = window.open("", "_blank");
  const f = await pm.getFile(fileId, projectId);
  if (!f) { w?.close(); alert("That file isn't on this device any more."); return; }
  const url = URL.createObjectURL(f.blob);
  if (w) w.location.href = url;
  else { const a = document.createElement("a"); a.href = url; a.download = f.name; a.click(); }
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

export const MAX_FILE = 100 * 1024 * 1024;
export const size = (n: number) => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

/** Pick files, store them, hand back references. */
export function FileButton({ projectId, label, accept, multiple, capture, onFiles, variant = "secondary" }: {
  projectId: string; label: string; accept?: string; multiple?: boolean; capture?: boolean; variant?: "primary" | "secondary";
  onFiles: (files: FileRef[]) => void;
}) {
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  return (
    <>
      <input ref={ref} type="file" hidden accept={accept} multiple={multiple} {...(capture ? { capture: "environment" } : {})}
        onChange={async (e) => {
          const list = [...(e.target.files ?? [])];
          e.target.value = "";
          const tooBig = list.filter((f) => f.size > MAX_FILE);
          if (tooBig.length) alert(`${tooBig.map((f) => f.name).join(", ")}: files over 100 MB can't be stored on this device.`);
          const ok = list.filter((f) => f.size <= MAX_FILE);
          if (!ok.length) return;
          setBusy(true);
          try {
            const saved = await Promise.all(ok.map((f) => pm.putFile(projectId, f)));
            onFiles(saved.map((f) => ({ fileId: f.id, name: f.name, mime: f.mime, size: f.size })));
          } catch { alert("Couldn't store that file. This device may be out of space."); }
          finally { setBusy(false); }
        }} />
      <Button size="md" variant={variant} onClick={() => ref.current?.click()} disabled={busy}><Plus className="h-5 w-5" />{busy ? "Saving…" : label}</Button>
    </>
  );
}

export function FileRow({ file, label, right }: { file: FileRef; label?: ReactNode; right?: ReactNode }) {
  const projectId = useContext(ProjectIdContext);
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-semibold">{label ?? file.name}</div>
        <div className="truncate text-xs text-subtle">{file.name} · {size(file.size)}</div>
      </div>
      {right}
      <OpenLink onOpen={() => openFile(file.fileId, projectId)} label={`Open ${file.name}`}
        className="flex h-11 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold active:bg-surface-2"><Download className="h-4 w-4" />Open</OpenLink>
    </div>
  );
}

/**
 * A control that only opens or shows something. It's a link, not a button, so it
 * keeps working inside a view-only (disabled) form: people who can't edit can still look.
 */
export function OpenLink({ onOpen, label, className = "", children }: { onOpen: () => void; label?: string; className?: string; children: ReactNode }) {
  return (
    <a href="#" role="button" aria-label={label} className={className}
      onClick={(e) => { e.preventDefault(); onOpen(); }}
      onKeyDown={(e) => { if (e.key === " ") { e.preventDefault(); onOpen(); } }}>{children}</a>
  );
}

export function Thumb({ fileId, alt, className = "" }: { fileId: string; alt: string; className?: string }) {
  const url = useFileUrl(fileId);
  // eslint-disable-next-line @next/next/no-img-element
  return url ? <img src={url} alt={alt} className={`object-cover ${className}`} /> : <div className={`bg-surface-2 ${className}`} />;
}

export function StatusPill({ type, status }: { type: RecordType; status: string }) {
  const s = statusOf(type, status);
  if (!s) return null;
  if (s.tone === "bad") return <span className="inline-flex items-center rounded-full bg-bad/12 px-2 py-0.5 text-xs font-semibold text-bad">{s.label}</span>;
  return <Pill tone={s.tone}>{s.label}</Pill>;
}

export function PersonField({ label, value, onChange, members, none = "Nobody yet" }: { label: string; value: string; onChange: (v: string) => void; members: Member[]; none?: string }) {
  return <SelectField label={label} value={value} onChange={onChange} options={[{ value: "", label: none }, ...members.map((m) => ({ value: m.id, label: m.name }))]} />;
}

export function Problems({ list }: { list: string[] }) {
  if (!list.length) return null;
  return <div role="alert" className="rounded-xl border border-bad/40 bg-bad/10 px-3 py-2 text-sm text-bad">{list.map((p) => <div key={p}>{p}</div>)}</div>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-dashed border-line px-4 py-8 text-center text-sm text-mute">{children}</p>;
}

export const fmtDate = (iso: string) => (iso ? new Date(iso.length === 10 ? iso + "T12:00:00" : iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "");
export const fmtTime = (iso: string) => new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

/** Notes thread on any record. */
export function Comments({ comments = [], by, onAdd, disabled }: { comments?: Comment[]; by: string; onAdd: (c: Comment) => void; disabled?: boolean }) {
  const [text, setText] = useState("");
  return (
    <div className="flex flex-col gap-2">
      {comments.map((c) => (
        <div key={c.id} className="rounded-xl bg-surface-2 px-3 py-2 text-sm">
          <div className="text-xs text-subtle">{c.by} · {fmtTime(c.at)}</div>
          <div className="whitespace-pre-wrap">{c.text}</div>
        </div>
      ))}
      {!disabled && (
        <div className="flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment" aria-label="Add a comment"
            className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-ink px-3 text-base outline-none focus:shadow-[0_0_0_3px_var(--hh-focus)]" />
          <Button size="md" variant="secondary" disabled={!text.trim()} onClick={() => { onAdd({ id: newId(), at: new Date().toISOString(), by, text: text.trim() }); setText(""); }}>Post</Button>
        </div>
      )}
    </div>
  );
}

/** Earlier saved versions of a record (who changed it and when). */
export function VersionHistory({ record }: { record: PMRecord }) {
  const [rows, setRows] = useState<{ version: number; savedAt: string; replacedBy: string; updatedAt: string; createdBy: string }[] | null>(null);
  return (
    <details className="text-sm" onToggle={(e) => { if (e.currentTarget.open && !rows) pm.history(record.id).then(setRows).catch(() => setRows([])); }}>
      <summary className="cursor-pointer py-2 text-xs text-subtle">Version {record.version} · made by {record.createdBy} {fmtDate(record.createdAt)} · last saved {fmtTime(record.updatedAt)}</summary>
      {rows && (rows.length ? (
        <ul className="flex flex-col gap-1 pb-2 text-xs text-mute">
          {rows.map((r) => <li key={r.version}>Version {r.version}: saved {fmtTime(r.updatedAt)}, replaced by {r.replacedBy} {fmtTime(r.savedAt)}</li>)}
        </ul>
      ) : <p className="pb-2 text-xs text-subtle">No earlier versions.</p>)}
    </details>
  );
}

/** Share text with a person (email if we have it, else the phone's share sheet). */
export async function sendTo(person: Member | undefined, subject: string, body: string) {
  if (person?.email) { window.location.href = `mailto:${encodeURIComponent(person.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; return; }
  if (navigator.share) { await navigator.share({ title: subject, text: body }).catch(() => undefined); return; }
  await navigator.clipboard?.writeText(`${subject}\n\n${body}`);
  alert("Copied. Paste it into a text or email.");
}
