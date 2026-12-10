"use client";
/**
 * Timecard photos and videos. They're far too big for localStorage, so they live in the
 * browser's IndexedDB, keyed by MediaRef.id. In v2 this file uploads to cloud storage instead.
 */
import { useEffect, useState } from "react";
import { newId } from "../jobs";
import type { MediaRef } from "./types";

const DB = "hh-media", STORE = "files";
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const MAX_PHOTO_EDGE = 1600;

let dbp: Promise<IDBDatabase> | null = null;
function db(): Promise<IDBDatabase> {
  if (!dbp) {
    dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => { dbp = null; reject(req.error); };
    });
  }
  return dbp;
}

async function tx<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const r = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(r.result);
    t.onerror = () => reject(t.error);
    t.onabort = () => reject(t.error);
  });
}

export const putMedia = (id: string, blob: Blob) => tx("readwrite", (s) => s.put(blob, id)).then(() => undefined);
export const getMedia = (id: string) => tx<Blob | undefined>("readonly", (s) => s.get(id) as IDBRequest<Blob | undefined>);
export const deleteMedia = (id: string) => tx("readwrite", (s) => s.delete(id)).then(() => undefined).catch(() => undefined);

/** Shrink a photo to a sensible size (a 12 MP phone photo becomes ~300 KB) before saving. */
async function shrinkPhoto(file: File): Promise<Blob> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, MAX_PHOTO_EDGE / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas");
    c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
    bmp.close();
    return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error("photo"))), "image/jpeg", 0.82));
  } catch {
    return file; // a format the browser can't draw (e.g. HEIC on some phones): keep the original
  }
}

/** Save picked files. Returns the refs it saved and a message for any it skipped. */
export async function addMediaFiles(files: FileList | File[]): Promise<{ refs: MediaRef[]; skipped: string[] }> {
  const refs: MediaRef[] = [], skipped: string[] = [];
  for (const f of Array.from(files)) {
    const video = f.type.startsWith("video/");
    if (!video && !f.type.startsWith("image/")) { skipped.push(`${f.name} isn't a photo or video`); continue; }
    if (video && f.size > MAX_VIDEO_BYTES) { skipped.push(`${f.name} is over ${MAX_VIDEO_BYTES / 1024 / 1024} MB; trim it to a shorter clip`); continue; }
    const blob = video ? f : await shrinkPhoto(f);
    const id = newId();
    try {
      await putMedia(id, blob);
      refs.push({ id, kind: video ? "video" : "photo", type: blob.type || f.type, name: f.name.slice(0, 200), size: blob.size });
    } catch {
      skipped.push(`${f.name}: this device is out of space for the app`);
    }
  }
  return { refs, skipped };
}

/** An object URL for a stored file, revoked when the component goes away. */
export function useMediaUrl(id: string): string | null | undefined {
  const [url, setUrl] = useState<string | null | undefined>(undefined);
  useEffect(() => {
    let u: string | null = null, live = true;
    getMedia(id).then((b) => { if (!live) return; u = b ? URL.createObjectURL(b) : null; setUrl(u); }).catch(() => live && setUrl(null));
    return () => { live = false; if (u) URL.revokeObjectURL(u); };
  }, [id]);
  return url;
}

export const blobToDataUrl = (b: Blob) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(b); });
export function dataUrlToBlob(s: string): Blob {
  const comma = s.indexOf(",");
  const type = /^data:([^;,]+)/.exec(s)?.[1] ?? "application/octet-stream";
  const bin = atob(s.slice(comma + 1));
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type });
}
