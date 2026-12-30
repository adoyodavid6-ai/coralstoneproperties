"use client";

import { useActionState } from "react";
import {
  requestPasswordResetAction,
  updatePasswordAction,
  type AuthState,
} from "@/lib/auth/actions";
import { inputClass } from "@/components/admin/ui";
import { PasswordField } from "./AuthForm";

const buttonCls =
  "w-full rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ink-black transition-colors hover:bg-accent-hover disabled:opacity-60";

function Result({ state }: { state: AuthState }) {
  if (state?.error)
    return (
      <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
        {state.error}
      </p>
    );
  if (state?.message)
    return (
      <p role="status" className="rounded-lg bg-verified-soft px-3 py-2 text-sm text-verified">
        {state.message}
      </p>
    );
  return null;
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestPasswordResetAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Result state={state} />
      <label className="block">
        <span className="mb-1 block text-sm font-medium text-primary">Email</span>
        <input name="email" type="email" required autoComplete="email" className={inputClass} placeholder="you@example.com" />
      </label>
      <button type="submit" disabled={pending} className={buttonCls}>
        {pending ? "Sending…" : "Send reset link"}
      </button>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePasswordAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <Result state={state} />
      <PasswordField label="New password" name="password" autoComplete="new-password" placeholder="At least 8 characters" minLength={8} />
      <PasswordField label="Confirm new password" name="confirmPassword" autoComplete="new-password" placeholder="Re-enter your password" minLength={8} />
      <button type="submit" disabled={pending} className={buttonCls}>
        {pending ? "Saving…" : "Save new password"}
      </button>
    </form>
  );
}
