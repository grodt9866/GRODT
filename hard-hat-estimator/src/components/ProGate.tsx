"use client";
/** Shown in place of a Pro feature when Pro gating is switched on (v2). */
export default function ProGate({ feature }: { feature: string }) {
  return (
    <div className="rounded-2xl border border-hat/30 bg-hat/5 p-5 text-center">
      <span className="rounded-full bg-hat px-2.5 py-1 text-xs font-bold text-black">PRO</span>
      <p className="mt-3 font-semibold">{feature} are part of Hard Hat Estimator Pro.</p>
      <p className="mt-1 text-sm text-mute">Subscriptions are coming soon.</p>
    </div>
  );
}
