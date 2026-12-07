"use client";
import Link from "next/link";

/** Shown in place of a Pro feature when Pro gating is switched on. */
export default function ProGate({ feature }: { feature: string }) {
  return (
    <div className="rounded-2xl border border-hat/40 bg-hat/10 p-5 text-center">
      <span className="rounded-md bg-hat px-2.5 py-1 text-xs font-extrabold text-black">PRO</span>
      <p className="mt-3 font-semibold">{feature} are part of Hard Hat Estimator Pro.</p>
      <Link href="/pro" className="mt-3 inline-block font-bold text-hat-ink underline underline-offset-4">See Pro</Link>
    </div>
  );
}
