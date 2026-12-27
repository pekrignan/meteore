import type { SupabaseClient } from "@supabase/supabase-js";

export const PSEUDO_MIN = 3;
export const PSEUDO_MAX = 20;

// Mêmes règles que la table profiles. Renvoie un message, ou null si tout va bien.
export function verifierPseudo(pseudo: string): string | null {
  const longueur = [...pseudo].length;
  if (longueur < PSEUDO_MIN || longueur > PSEUDO_MAX) {
    return `Ton pseudo doit faire entre ${PSEUDO_MIN} et ${PSEUDO_MAX} caractères.`;
  }
  return null;
}

export function messagePseudoPris(pseudo: string) {
  return `Le pseudo « ${pseudo} » est déjà pris. Choisis-en un autre.`;
}

// Sans tenir compte des majuscules, comme l'index unique de la base.
export async function pseudoEstPris(supabase: SupabaseClient, pseudo: string) {
  const motif = pseudo.replace(/[\\%_]/g, "\\$&");
  const { data, error } = await supabase
    .from("profiles")
    .select("pseudo")
    .ilike("pseudo", motif);
  if (error) throw error;
  return data.some((p) => p.pseudo.toLowerCase() === pseudo.toLowerCase());
}
