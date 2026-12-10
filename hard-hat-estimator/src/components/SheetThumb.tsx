"use client";
import { useEffect, useState } from "react";
import { Blueprint } from "./icons";
import { planFiles } from "@/lib/plans";

/** Small preview of a sheet, loaded from this device's plan storage. */
export default function SheetThumb({ id, className = "" }: { id: string; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let u: string | null = null, live = true;
    planFiles.get(`thumb:${id}`).then((b) => { if (b && live) { u = URL.createObjectURL(b); setUrl(u); } });
    return () => { live = false; if (u) URL.revokeObjectURL(u); };
  }, [id]);
  return (
    <div className={`flex items-center justify-center overflow-hidden rounded-lg border border-line bg-white ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt="" className="h-full w-full object-contain" /> : <Blueprint className="h-6 w-6 text-[#999]" />}
    </div>
  );
}

