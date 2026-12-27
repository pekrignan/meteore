import { Entete } from "@/components/entete";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-dvh">
      <Entete />
      <main className="flex justify-center px-4 py-8 sm:py-14">{children}</main>
    </div>
  );
}
