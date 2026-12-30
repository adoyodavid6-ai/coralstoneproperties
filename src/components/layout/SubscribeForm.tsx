"use client";

import { useId, useState } from "react";
import { subscribe } from "@/lib/subscribers/actions";
import { cn } from "@/lib/cn";

/**
 * Compact email signup, used in the footer and the launch state. Double opt-in: on success the
 * visitor is told to check their inbox for a confirmation link (handled by the
 * `subscribe` server action). Includes a honeypot field for bot resistance.
 */
export function SubscribeForm({
  source = "footer",
  tone = "dark",
  cta = "Subscribe",
}: {
  source?: string;
  tone?: "dark" | "light";
  cta?: string;
}) {
  const id = useId();
  const light = tone === "light";
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState(""); // honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setMessage("");

    const res = await subscribe({ email, company, source });

    if (res.ok) {
      setStatus("done");
      setEmail("");
      setMessage(
        res.already
          ? "You're already subscribed — thanks!"
          : "Almost there — check your inbox to confirm your subscription.",
      );
    } else {
      setStatus("error");
      setMessage(res.error ?? "Something went wrong. Please try again.");
    }
  }

  return (
    <div className="w-full">
      {status === "done" ? (
        <p className={cn("rounded-xl px-4 py-3 text-sm", light ? "bg-surface-muted text-primary" : "bg-white/10 text-white")} role="status">
          {message}
        </p>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <div className="flex gap-2">
            <label className="sr-only" htmlFor={id}>
              Email address
            </label>
            <input
              id={id}
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={cn(
                "min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30",
                light
                  ? "border-line-strong bg-surface-raised text-primary placeholder:text-ink-soft"
                  : "border-white/15 bg-white/10 text-white placeholder:text-white/40",
              )}
            />
            {/* Honeypot — visually hidden, ignored by humans. */}
            <input
              type="text"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="hidden"
            />
            <button
              type="submit"
              disabled={status === "sending"}
              className="shrink-0 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-ink-black transition-colors hover:brightness-95 disabled:opacity-60"
            >
              {status === "sending" ? "…" : cta}
            </button>
          </div>
          {status === "error" && (
            <p className={cn("mt-2 text-xs", light ? "text-danger" : "text-accent")} role="alert">
              {message}
            </p>
          )}
          <p className={cn("mt-2 text-xs", light ? "text-ink-soft" : "text-white/50")}>
            We&apos;ll only email what&apos;s useful. Unsubscribe anytime.
          </p>
        </form>
      )}
    </div>
  );
}
