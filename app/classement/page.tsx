import { PageSite } from "@/components/page-site";
import { ChargementScores, TableauScores } from "@/components/tableau-scores";
import { meilleursScores } from "@/lib/scores";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Classement" };

async function Top20() {
  return (
    <TableauScores
      scores={meilleursScores(20)}
      avecPseudo
      vide="Aucun score pour l'instant. À toi d'ouvrir le classement !"
    />
  );
}

export default function Page() {
  return (
    <PageSite>
      <section className="flex flex-col gap-4">
        <h1 className="text-3xl font-bold">Classement</h1>
        <p className="text-muted-foreground">Les 20 meilleurs scores.</p>
        <Suspense fallback={<ChargementScores />}>
          <Top20 />
        </Suspense>
      </section>
    </PageSite>
  );
}
