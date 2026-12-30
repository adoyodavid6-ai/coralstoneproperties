import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/dal";
import { NewPasswordForm } from "@/components/account/PasswordResetForms";
import { privateMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = privateMeta("Choose a new password");

export default async function ResetPasswordPage() {
  // The emailed link signs the person in first. Without that, there is nothing to change.
  if (!(await getCurrentUser())) redirect("/account/forgot-password");

  return (
    <div className="container-page flex justify-center py-16">
      <div className="w-full max-w-md">
        <h1 className="mb-6 font-serif text-2xl font-semibold text-primary">Choose a new password</h1>
        <NewPasswordForm />
      </div>
    </div>
  );
}
