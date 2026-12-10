"use client";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { SIGNUP, buttondownAction, looksLikeEmail } from "@/lib/signup";
import { useStored } from "@/lib/storage";
import { Button } from "./ui";
import { Check, Mail } from "./icons";

/**
 * Email sign-up that posts straight to Buttondown (no backend). Buttondown asks
 * that its embed endpoint be a real form post, not fetch, so it opens in a new
 * tab where Buttondown confirms (and shows a check if it needs one); Buttondown
 * then emails a confirmation link. Renders nothing until a Buttondown user is set.
 */
export default function EmailSignup({ kind, tags, label = "Email", cta, note, children, valid = true, onJoined }: {
  /** Remembers that this device signed up, per kind (e.g. "waitlist", "alerts-nyc"). */
  kind: string;
  tags: string[];
  label?: string;
  cta: string;
  note?: ReactNode;
  /** Extra fields shown above the email box (they are not sent; use tags). */
  children?: ReactNode;
  /** False blocks sending (e.g. no trade picked yet). */
  valid?: boolean;
  onJoined?: () => void;
}) {
  const id = useId();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [joined, setJoined] = useStored<string>(`signup-${kind}`, "");
  if (!SIGNUP.buttondownUser) return null;

  const submit = (e: FormEvent<HTMLFormElement>) => {
    if (!looksLikeEmail(email)) { e.preventDefault(); setError("Check the email address."); return; }
    if (!valid) { e.preventDefault(); return; }
    setError("");
    // Let the browser post the form to Buttondown in a new tab, then show the next step here.
    setTimeout(() => { setJoined(new Date().toISOString().slice(0, 10)); onJoined?.(); }, 0);
  };

  if (joined) {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-good/40 bg-good/10 p-3 text-sm" role="status">
        <Check className="mt-0.5 h-4 w-4 shrink-0 text-good" />
        <span><b>Almost done.</b> Open the email from Buttondown and tap the link to confirm. Didn&apos;t get it? Check spam, or{" "}
          <button type="button" className="font-semibold underline underline-offset-2" onClick={() => setJoined("")}>sign up again</button>.</span>
      </div>
    );
  }
  return (
    <form action={buttondownAction(SIGNUP.buttondownUser)} method="post" target="_blank" onSubmit={submit} noValidate className="flex flex-col gap-3">
      {children}
      <input type="hidden" name="embed" value="1" />
      {SIGNUP.tagging && tags.map((t) => <input key={t} type="hidden" name="tag" value={t} />)}
      <label className="block" htmlFor={id}>
        <span className="mb-1.5 block text-[13px] font-medium text-mute">{label}</span>
        <input id={id} name="email" type="email" inputMode="email" autoComplete="email" required value={email}
          onChange={(e) => { setEmail(e.target.value); setError(""); }} placeholder="you@yourcompany.com"
          aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-err` : undefined}
          className="h-12 w-full rounded-xl border border-line bg-ink px-3 text-base text-fg outline-none transition placeholder:text-subtle focus:border-transparent focus:shadow-[0_0_0_3px_var(--hh-focus)]" />
        {error && <span id={`${id}-err`} className="mt-1.5 block text-xs font-semibold text-bad">{error}</span>}
      </label>
      <Button type="submit" disabled={!valid}><Mail className="h-5 w-5" />{cta}</Button>
      {note && <p className="text-xs leading-relaxed text-subtle">{note}</p>}
    </form>
  );
}
