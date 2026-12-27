import type { Metadata } from "next";
import { UpdatePasswordForm } from "@/components/update-password-form";

export const metadata: Metadata = { title: "Nouveau mot de passe" };

export default function Page() {
  return (
    <div className="w-full max-w-sm">
      <UpdatePasswordForm />
    </div>
  );
}
