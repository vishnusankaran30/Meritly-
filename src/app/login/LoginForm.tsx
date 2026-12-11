"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { toE164 } from "@/lib/phone";
import { createClient } from "@/lib/supabase/client";
import { isGoogleEnabled } from "@/lib/supabase/providers";

const RESEND_SECONDS = 60;

export function LoginForm({ initialError }: { initialError: string | null }) {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(initialError);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  /** Runs an auth call with shared busy and error handling. */
  async function run(action: () => Promise<{ error: unknown }>, failure: string) {
    setBusy(true);
    setError(null);
    try {
      const { error } = await action();
      if (error) throw error;
      return true;
    } catch (cause) {
      console.error(cause);
      setError(failure);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function sendCode(number: string) {
    const ok = await run(
      () => createClient().auth.signInWithOtp({ phone: number }),
      "We could not send the code. Check the number and try again in a minute.",
    );
    if (ok) {
      setSentTo(number);
      setCode("");
      setCooldown(RESEND_SECONDS);
    }
  }

  function onPhoneSubmit(event: FormEvent) {
    event.preventDefault();
    const number = toE164(phone);
    if (!number) {
      setError("Enter a 10-digit mobile number.");
      return;
    }
    void sendCode(number);
  }

  async function onCodeSubmit(event: FormEvent) {
    event.preventDefault();
    if (!sentTo) return;
    const ok = await run(
      () => createClient().auth.verifyOtp({ phone: sentTo, token: code, type: "sms" }),
      "That code is wrong or has expired.",
    );
    if (ok) {
      router.replace("/home");
      router.refresh();
    }
  }

  const signInWithGoogle = () =>
    run(
      async () => {
        if (!(await isGoogleEnabled())) return { error: new Error("Google provider is off") };
        return createClient().auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo: `${window.location.origin}/auth/callback` },
        });
      },
      "Google sign-in is not available right now.",
    );

  return (
    <div className="flex flex-col gap-4">
      {sentTo ? (
        <form onSubmit={onCodeSubmit} className="flex flex-col gap-3">
          <label htmlFor="code" className="text-sm">
            Enter the 6-digit code sent to {sentTo}
          </label>
          <input
            id="code"
            className="input text-center text-xl tracking-[0.4em]"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))}
            autoFocus
            required
          />
          <button type="submit" className="btn-primary" disabled={busy || code.length !== 6}>
            {busy ? "Checking…" : "Verify and sign in"}
          </button>
          <div className="flex justify-between text-sm">
            <button
              type="button"
              className="min-h-11 text-secondary underline"
              onClick={() => {
                setSentTo(null);
                setError(null);
              }}
            >
              Change number
            </button>
            <button
              type="button"
              className="min-h-11 text-secondary underline disabled:text-muted disabled:no-underline"
              disabled={busy || cooldown > 0}
              onClick={() => void sendCode(sentTo)}
            >
              {cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={onPhoneSubmit} className="flex flex-col gap-3">
          <label htmlFor="phone" className="text-sm">
            Mobile number
          </label>
          <input
            id="phone"
            className="input"
            type="tel"
            autoComplete="tel"
            placeholder="98765 43210"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            required
          />
          <button type="submit" className="btn-primary" disabled={busy}>
            {busy ? "Sending…" : "Send code"}
          </button>
        </form>
      )}

      {error && (
        <p role="alert" className="rounded-control bg-error-bg p-3 text-sm text-error">
          {error}
        </p>
      )}

      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      <button type="button" className="btn-outline" onClick={signInWithGoogle} disabled={busy}>
        Continue with Google
      </button>
    </div>
  );
}
