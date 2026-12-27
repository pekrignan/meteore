import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export const metadata: Metadata = { title: "Mot de passe oublié" };

export default function Page() {
  return (
    <div className="w-full max-w-sm">
      <ForgotPasswordForm />
    </div>
  );
}
