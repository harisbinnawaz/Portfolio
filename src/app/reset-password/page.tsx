"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  adminButtonPrimaryClass,
  adminInputClass,
  adminLabelClass,
} from "@/components/admin/admin-styles";

export default function PasswordPage() {
  const [mode, setMode] = useState<"checking" | "request" | "change" | "done">(
    "checking",
  );
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const coolingDown = mode === "request" && remaining > 0;

  // A second recovery request replaces the verifier for the last link.
  useEffect(() => {
    if (!coolingDown) return;
    const timer = window.setInterval(() => {
      setRemaining((seconds) => Math.max(0, seconds - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [coolingDown]);

  useEffect(() => {
    let active = true;
    const callback = /[?#&](code|error|access_token)=/.test(
      window.location.href,
    );
    // The Supabase browser client processes the PKCE callback before getUser resolves.
    createClient()
      .auth.getUser()
      .then(({ data }) => {
        if (!active) return;
        if (data.user?.app_metadata?.portfolio_admin === true)
          setMode("change");
        else {
          setMode("request");
          if (callback)
            setMessage(
              "This link could not be verified. Request another link and open it in the same browser.",
            );
        }
      })
      .catch(() => {
        if (active) {
          setMode("request");
          setMessage("Unable to verify your session. Try again.");
        }
      });
    return () => {
      active = false;
    };
  }, []);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || coolingDown) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    setBusy(true);
    setMessage("");
    try {
      const auth = createClient().auth;
      if (mode === "request") {
        const { error } = await auth.resetPasswordForEmail(
          String(fields.get("email")).trim(),
          { redirectTo: window.location.origin + "/reset-password" },
        );
        if (
          error?.status === 429 ||
          error?.code === "over_email_send_rate_limit"
        ) {
          const seconds = error.message.match(/after (\d+) seconds?/i)?.[1];
          setRemaining(seconds ? Number(seconds) : 60);
          setMessage(
            "Too many reset requests. This attempt did not send an email. Wait before trying again. Email delivery limits may last longer.",
          );
          return;
        }
        if (error) {
          setMessage(
            "Unable to send a link right now. Please try again later.",
          );
          return;
        }
        setRemaining(60);
        setMessage(
          "If the account is eligible, open the newest email link in this same browser. Check spam before requesting another link.",
        );
      } else if (mode === "change") {
        const password = String(fields.get("password"));
        if (password !== fields.get("confirm"))
          return setMessage("The passwords do not match.");
        const { data } = await auth.getUser();
        if (data.user?.app_metadata?.portfolio_admin !== true) {
          setMode("request");
          return setMessage("Please request a fresh link.");
        }
        const { error } = await auth.updateUser({ password });
        if (error) return setMessage(error.message);
        form.reset();
        setMode("done");
        setMessage("Password updated. Sign in with your new password.");
        await auth.signOut({ scope: "local" });
      }
    } catch {
      setMessage("Connection interrupted. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="min-h-screen grid place-items-center px-6 bg-charcoal-950">
      <div className="w-full max-w-md border border-charcoal-600 bg-charcoal-900 p-8">
        <h1 className="font-serif text-3xl text-luxury-ivory mb-6">
          Administrator password
        </h1>
        {mode === "checking" && <p role="status">Checking your session…</p>}
        {(mode === "request" || mode === "change") && (
          <form onSubmit={submit} className="space-y-5">
            {mode === "request" ? (
              <div>
                <label className={adminLabelClass} htmlFor="email">
                  Administrator email
                </label>
                <input
                  required
                  type="email"
                  id="email"
                  name="email"
                  autoComplete="email"
                  className={adminInputClass}
                />
              </div>
            ) : (
              <>
                <p>Use at least 12 characters.</p>
                {["password", "confirm"].map((key) => (
                  <div key={key}>
                    <label className={adminLabelClass} htmlFor={key}>
                      {key === "password"
                        ? "New password"
                        : "Confirm new password"}
                    </label>
                    <input
                      type="password"
                      minLength={12}
                      required
                      id={key}
                      name={key}
                      autoComplete="new-password"
                      className={adminInputClass}
                    />
                  </div>
                ))}
              </>
            )}
            <button
              disabled={busy || coolingDown}
              className={adminButtonPrimaryClass}
            >
              {busy
                ? "Please wait…"
                : coolingDown
                  ? `Retry in ${remaining}s`
                  : mode === "request"
                    ? "Email me a link"
                    : "Save password"}
            </button>
          </form>
        )}
        <p role="status" className="my-4">
          {message}
        </p>
        <Link href="/login" className="text-luxury-gold underline">
          Back to sign in
        </Link>
      </div>
    </main>
  );
}
