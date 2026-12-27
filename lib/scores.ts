import { createClient } from "@/lib/supabase/server";

export type LigneScore = {
  id: number;
  score: number;
  created_at: string;
  pseudo?: string;
};

function indisponible(raison: string) {
  console.error("Lecture des scores impossible :", raison);
  return null;
}

// Ces deux fonctions renvoient null si la base ne répond pas.

// Les meilleurs scores, tous joueurs confondus. À égalité, le plus ancien gagne.
export async function meilleursScores(limite: number): Promise<LigneScore[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("scores")
    .select("id, score, created_at, profiles(pseudo)")
    .order("score", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(limite)
    .overrideTypes<
      Array<{
        id: number;
        score: number;
        created_at: string;
        profiles: { pseudo: string };
      }>,
      { merge: false }
    >();
  if (error) return indisponible(error.message);
  return data.map(({ profiles, ...ligne }) => ({
    ...ligne,
    pseudo: profiles.pseudo,
  }));
}

export async function scoresDuJoueur(
  userId: string,
  limite: number,
): Promise<LigneScore[] | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("scores")
    .select("id, score, created_at")
    .eq("user_id", userId)
    .order("score", { ascending: false })
    .order("created_at", { ascending: true })
    .limit(limite);
  if (error) return indisponible(error.message);
  return data;
}
