import { PageSite } from "@/components/page-site";
import { ChargementScores, TableauScores } from "@/components/tableau-scores";
import { Button } from "@/components/ui/button";
import { meilleursScores } from "@/lib/scores";
import Link from "next/link";
import { Suspense } from "react";

async function Top5() {
  return (
    <TableauScores
      scores={meilleursScores(5)}
      avecPseudo
      vide="Aucun score pour l'instant. À toi d'ouvrir le classement !"
    />
  );
}

export default function Page() {
  return (
    <PageSite>
      <section className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-4xl font-bold sm:text-5xl">Météore Arena</h1>
        <p className="max-w-md text-balance text-muted-foreground">
          Pilote ton vaisseau, évite les météores et attrape les étoiles. Tu as
          3 vies, et tout s&apos;accélère toutes les 15 secondes.
        </p>
        <Button asChild size="lg">
          <Link href="/jouer">Jouer</Link>
        </Button>
      </section>
      <section className="flex flex-col gap-4">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-semibold">Top 5</h2>
          <Link
            href="/classement"
            className="text-sm underline underline-offset-4"
          >
            Voir le classement
          </Link>
        </div>
        <Suspense fallback={<ChargementScores />}>
          <Top5 />
        </Suspense>
      </section>
    </PageSite>
  );
}
