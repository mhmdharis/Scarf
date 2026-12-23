"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

type Mode = "login" | "register" | "forgot" | "reset";

const headings: Record<Mode, string> = {
  login: "Sign in", register: "Create an account", forgot: "Reset your password", reset: "Set your password",
};
const buttons: Record<Mode, string> = {
  login: "Sign in", register: "Email me an account link", forgot: "Send password link", reset: "Save password",
};

export function AccountForm({ initialMode = "login", afterLogin = "/account" }: { initialMode?: Mode; afterLogin?: "/account" | "/checkout" }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ message: string; error: boolean } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = event.currentTarget;
    const input = Object.fromEntries(new FormData(form));
    const link = mode === "reset" ? new URLSearchParams(window.location.hash.slice(1)) : null;
    if (link && (!link.get("key") || !link.get("login"))) {
      setFeedback({ error: true, message: "Open the password link from your email, or request a new one." });
      return;
    }
    if (mode === "reset" && input.password !== input.confirmation) {
      setFeedback({ error: true, message: "The passwords do not match." });
      return;
    }
    setFeedback(null);
    setBusy(true);
    try {
      const response = await fetch("/api/account", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: mode, email: input.email, password: input.password, website: input.website, key: link?.get("key"), login: link?.get("login") }),
      });
      const result = await response.json();
      setFeedback({ message: result.message, error: !response.ok });
      if (response.ok && mode === "login") {
        router.replace(afterLogin);
        router.refresh();
      } else if (response.ok && mode === "reset") {
        window.history.replaceState(null, "", "/account/reset");
        router.replace("/account?password=updated");
      }
    } catch {
      setFeedback({ error: true, message: "We couldn't connect. Please try again." });
    } finally {
      setBusy(false);
    }
  }

  function switchMode(next: Mode) {
    setFeedback(null);
    setMode(next);
  }

  const reset = mode === "reset";
  return <section className="mx-auto max-w-md rounded-xl border border-brand-gold-line bg-white p-6 sm:p-9">
    <h2 className="font-heading text-2xl">{headings[mode]}</h2>
    {mode === "register" ? <p className="mt-2 text-sm text-[#71695d]">We’ll email you a link to verify your address and set a password.</p> : null}
    <form key={mode} onSubmit={submit} className="mt-6 grid gap-4 [&_label]:grid [&_label]:gap-2 [&_label]:text-sm [&_input]:min-h-12 [&_input]:min-w-0 [&_input]:rounded-md [&_input]:border [&_input]:border-brand-gold-line [&_input]:px-3">
      {reset ? null : <label>Email address<input name="email" type="email" autoComplete="email" maxLength={100} required /></label>}
      {reset || mode === "login" ? <label>{reset ? "New password (at least 12 characters)" : "Password"}<input name="password" type="password" autoComplete={reset ? "new-password" : "current-password"} minLength={reset ? 12 : undefined} maxLength={200} required /></label> : null}
      {reset ? <label>Confirm password<input name="confirmation" type="password" autoComplete="new-password" minLength={12} maxLength={200} required /></label> : null}
      <div hidden aria-hidden="true"><input name="website" autoComplete="off" tabIndex={-1} /></div>
      <button disabled={busy} className="min-h-12 rounded-md bg-brand-gold-ink px-4 font-heading text-white disabled:opacity-60">{busy ? "Please wait…" : buttons[mode]}</button>
    </form>
    {feedback ? <p role="status" className={`mt-4 text-sm ${feedback.error ? "text-[#8a3527]" : "text-brand-gold-ink"}`}>{feedback.message}</p> : null}
    {feedback && !feedback.error && (mode === "forgot" || mode === "register") ? (
      <p className="mt-3 text-sm leading-6">Still waiting? Check the address you entered or <Link className="underline" href="/pages/contact#contact-message">contact us</Link>. Never share your password or reset link. You can also check out as a guest.</p>
    ) : null}
    <div className="mt-6 flex flex-wrap gap-4 text-sm text-brand-gold-ink [&_a]:underline [&_button]:underline">
      {reset ? <Link href="/account?mode=forgot">Request another link</Link> : <>
        {mode !== "login" ? <button type="button" disabled={busy} onClick={() => switchMode("login")}>Back to sign in</button> : null}
        {mode !== "register" ? <button type="button" disabled={busy} onClick={() => switchMode("register")}>Create an account</button> : null}
        {mode !== "forgot" ? <button type="button" disabled={busy} onClick={() => switchMode("forgot")}>Forgot password?</button> : null}
      </>}
    </div>
  </section>;
}

export function SignOut() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  async function signOut() {
    setFailed(false);
    setBusy(true);
    try {
      const result = await fetch("/api/account", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "logout" }),
      });
      if (!result.ok) throw new Error();
      router.replace("/account");
      router.refresh();
    } catch {
      setFailed(true);
      setBusy(false);
    }
  }
  return <div><button type="button" onClick={signOut} disabled={busy} className="min-h-11 text-sm text-brand-gold-ink underline">{busy ? "Signing out…" : "Sign out"}</button>{failed ? <p role="status" className="text-sm text-[#8a3527]">Couldn’t sign out. Try again.</p> : null}</div>;
}
