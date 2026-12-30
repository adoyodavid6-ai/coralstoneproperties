import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/account/PasswordResetForms";
import { privateMeta } from "@/lib/seo";

export const metadata: Metadata = privateMeta("Reset your password");

export default function ForgotPasswordPage() {
  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md">
        <h1 className="mb-6 font-serif text-2xl font-semibold text-primary">Reset your password</h1>
        <p className="-mt-5 mb-6 text-sm text-ink-soft">Enter your email and we will send you a link to set a new password.</p>
        <ForgotPasswordForm />
        <p className="mt-6 text-center text-sm">
          <Link href="/account/sign-in" className="font-medium text-accent hover:brightness-90">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
