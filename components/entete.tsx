import { AuthButton } from "@/components/auth-button";
import { LienMenu } from "@/components/lien-menu";
import Link from "next/link";
import { Suspense } from "react";

export function Entete() {
  return (
    <header className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-x-6 px-4 py-1 text-sm">
      <Link href="/" className="whitespace-nowrap py-2 font-semibold">
        Météore Arena
      </Link>
      <nav
        aria-label="Menu principal"
        className="order-last flex w-full gap-6 sm:order-none sm:mr-auto sm:w-auto"
      >
        <LienMenu href="/jouer">Jouer</LienMenu>
        <LienMenu href="/classement">Classement</LienMenu>
      </nav>
      {/* La place est réservée pour que la page ne bouge pas au chargement. */}
      <Suspense fallback={<div className="h-10 w-44" />}>
        <AuthButton />
      </Suspense>
    </header>
  );
}
