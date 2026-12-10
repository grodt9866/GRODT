"use client";
import { newId } from "./jobs";
import { planFiles, sheetsRepo } from "./plans";
import { MAX_FILE_BYTES, MAX_PAGES, closePdf, imageInfo, imageThumb, isImage, isPdf, openPdf, pdfPageInfo, renderPdfPage } from "./planRender";
import { stemOf, type Sheet } from "./sheets";

export interface UploadResult { added: Sheet[]; revised: { sheet: Sheet; old: Sheet }[]; skipped: string[] }

/**
 * Add plan files to the plan room: one sheet per PDF page, one per photo. Sheet numbers
 * are read from the title block where the PDF has text; a number already in the job
 * becomes a new revision of that sheet.
 */
export async function addPlanFiles(files: File[], jobId: string | undefined, onProgress: (msg: string) => void): Promise<UploadResult> {
  const out: UploadResult = { added: [], revised: [], skipped: [] };
  const batch = new Set<string>();
  for (const file of files) {
    if (file.size > MAX_FILE_BYTES) { out.skipped.push(`${file.name} is over 150 MB`); continue; }
    const pdf = isPdf(file);
    if (!pdf && !isImage(file)) { out.skipped.push(`${file.name} isn't a PDF or image`); continue; }
    const fileId = newId();
    try {
      await planFiles.put(`file:${fileId}`, file);
      if (pdf) {
        onProgress(`Opening ${file.name}…`);
        const doc = await openPdf(file);
        const pages = Math.min(doc.numPages, MAX_PAGES);
        if (doc.numPages > MAX_PAGES) out.skipped.push(`${file.name}: only the first ${MAX_PAGES} pages were added`);
        for (let i = 0; i < pages; i++) {
          onProgress(`Reading ${file.name}: sheet ${i + 1} of ${pages}`);
          const info = await pdfPageInfo(doc, i);
          const number = info.number ?? (pages > 1 ? `${stemOf(file.name)} p${i + 1}` : stemOf(file.name));
          const { sheet, replaced } = sheetsRepo.add({ jobId, number, title: info.title ?? "", fileId, fileName: file.name, page: i, kind: "pdf", width: info.width, height: info.height }, batch);
          batch.add(sheet.id);
          await planFiles.put(`thumb:${sheet.id}`, await renderPdfPage(doc, i, 360)).catch(() => undefined);
          if (replaced) out.revised.push({ sheet, old: replaced }); else out.added.push(sheet);
        }
        await closePdf(doc);
      } else {
        onProgress(`Adding ${file.name}…`);
        const { width, height } = await imageInfo(file);
        const { sheet, replaced } = sheetsRepo.add({ jobId, number: stemOf(file.name), title: "", fileId, fileName: file.name, page: 0, kind: "image", width, height }, batch);
        batch.add(sheet.id);
        await planFiles.put(`thumb:${sheet.id}`, await imageThumb(file)).catch(() => undefined);
        if (replaced) out.revised.push({ sheet, old: replaced }); else out.added.push(sheet);
      }
    } catch (e) {
      const used = sheetsRepo.list().some((s) => s.fileId === fileId);
      if (!used) await planFiles.remove(`file:${fileId}`);
      const quota = e instanceof DOMException && e.name === "QuotaExceededError";
      out.skipped.push(quota ? `${file.name}: this device is out of room for plans. Delete old sheets and try again.`
        : `${file.name}: ${e instanceof Error && /password/i.test(e.message) ? "it's password-protected" : "couldn't be read"}`);
    }
  }
  return out;
}
