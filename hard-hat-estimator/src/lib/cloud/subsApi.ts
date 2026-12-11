"use client";
/** The local-subs marketplace's calls to the cloud (see supabase/migrations/*_subs.sql). */
import { supabase } from "./api";
import type { CloudListing, ListingDraft } from "../subs";

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const sb = await supabase();
  const { data, error } = await sb.rpc(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

export type Status = "pending" | "approved" | "rejected" | "hidden";
export interface Review { name: string; stars: number; body: string; at: string; mine: boolean; author?: string | null; hidden: boolean }
export interface ListingDetail extends CloudListing { status: Status | null; mine: boolean; reviewList: Review[] }
export interface MyListing extends CloudListing { status: Status; adminNote: string }
export interface AdminListing extends MyListing { accountEmail: string; updatedAt: string; createdAt: string; reports: { reason: string; at: string }[] }

export const subsApi = {
  browse: () => rpc<CloudListing[]>("sub_browse"),
  get: (id: string) => rpc<ListingDetail | null>("sub_get", { p_id: id }),
  mine: () => rpc<MyListing | null>("sub_mine"),
  save: (d: ListingDraft) => rpc<MyListing>("sub_save", { p: d }),
  remove: () => rpc<void>("sub_delete"),
  review: (id: string, stars: number, body: string, name: string) => rpc<void>("sub_review", { p_listing: id, p_stars: stars, p_body: body, p_name: name }),
  deleteReview: (id: string) => rpc<void>("sub_delete_review", { p_listing: id }),
  report: (id: string, reason: string) => rpc<void>("sub_report", { p_listing: id, p_reason: reason }),
  isAdmin: () => rpc<boolean>("sub_is_admin"),
  adminList: () => rpc<AdminListing[]>("sub_admin_list"),
  adminSet: (id: string, status: Status, note = "") => rpc<void>("sub_admin_set", { p_id: id, p_status: status, p_note: note }),
  adminReview: (id: string, author: string, hidden: boolean) => rpc<void>("sub_admin_review", { p_listing: id, p_author: author, p_hidden: hidden }),

  /** Shrink a photo on the device, then upload it to the signed-in user's folder. Returns its storage path. */
  async uploadPhoto(file: File): Promise<string> {
    const sb = await supabase();
    const uid = (await sb.auth.getUser()).data.user?.id;
    if (!uid) throw new Error("Sign in first.");
    const blob = await shrink(file);
    const path = `${uid}/${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}.jpg`;
    const { error } = await sb.storage.from("sub-photos").upload(path, blob, { contentType: "image/jpeg", upsert: false });
    if (error) throw new Error(error.message);
    return path;
  },
  async removePhotos(paths: string[]) {
    if (!paths.length) return;
    const sb = await supabase();
    await sb.storage.from("sub-photos").remove(paths);
  },
};

/** Longest side 1600 px, JPEG: phone photos go from ~5 MB to ~300 KB. */
async function shrink(file: File, max = 1600): Promise<Blob> {
  if (!file.type.startsWith("image/")) throw new Error("That isn't a photo.");
  const bmp = await createImageBitmap(file).catch(() => { throw new Error("Couldn't read that photo. Try a JPEG or PNG."); });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * k); canvas.height = Math.round(bmp.height * k);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const out = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.82));
  if (!out) throw new Error("Couldn't read that photo.");
  return out;
}
