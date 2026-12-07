"use client";
/** Shown in place of a Pro feature when Pro gating is switched on (v2). */
export default function ProGate({ feature }: { feature: string }) {
  return (
    <div className="rounded-2xl border-2 border-hat p-4 text-center">
      <div className="display text-3xl text-hat">Pro</div>
      <p className="mt-2">{feature} are part of Hard Hat Estimator Pro.</p>
      <p className="mt-1 text-sm text-mute">Subscriptions are coming soon.</p>
    </div>
  );
}
