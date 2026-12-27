import type { Metadata } from "next";
import { SignUpForm } from "@/components/sign-up-form";

export const metadata: Metadata = { title: "Inscription" };

export default function Page() {
  return (
    <div className="w-full max-w-sm">
      <SignUpForm />
    </div>
  );
}
