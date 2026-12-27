import type { Metadata } from "next";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Connexion" };

export default function Page() {
  return (
    <div className="w-full max-w-sm">
      <LoginForm />
    </div>
  );
}
