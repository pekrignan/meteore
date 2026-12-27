import { PageSite } from "@/components/page-site";
import { PseudoForm } from "@/components/pseudo-form";
import { ChargementScores, TableauScores } from "@/components/tableau-scores";
import { scoresDuJoueur } from "@/lib/scores";
import { createClient } from "@/lib/supabase/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Mon profil" };

async function Profil() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) redirect("/auth/login");
  const userId = data.claims.sub;

  const { data: profil } = await supabase
    .from("profiles")
    .select("pseudo")
    .eq("id", userId)
    .maybeSingle();

  return (
    <>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Mon pseudo</h2>
        {profil ? (
          <PseudoForm userId={userId} pseudoActuel={profil.pseudo} />
        ) : (
          <p className="text-muted-foreground">
            Ton profil est indisponible pour le moment. Réessaie plus tard.
          </p>
        )}
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-xl font-semibold">Mes 10 meilleurs scores</h2>
        <Suspense fallback={<ChargementScores />}>
          <TableauScores
            scores={scoresDuJoueur(userId, 10)}
            vide="Tu n'as pas encore de score. Lance une partie !"
          />
        </Suspense>
      </section>
    </>
  );
}

export default function Page() {
  return (
    <PageSite>
      <h1 className="text-3xl font-bold">Mon profil</h1>
      <Suspense
        fallback={<p className="text-muted-foreground">Chargement...</p>}
      >
        <Profil />
      </Suspense>
    </PageSite>
  );
}
