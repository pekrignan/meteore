"use client";

import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

const SCORE_MAX = 100000;

type Etat = "attente" | "envoi" | "enregistre" | "deconnecte" | "erreur";

// Renvoie le score si le message a la forme attendue, sinon null.
function lireScore(data: unknown): number | null {
  if (typeof data !== "object" || data === null) return null;
  const { type, score } = data as { type?: unknown; score?: unknown };
  if (type !== "meteore:fin" || !Number.isInteger(score)) return null;
  const valeur = score as number;
  return valeur >= 0 && valeur <= SCORE_MAX ? valeur : null;
}

async function enregistrer(score: number): Promise<Etat> {
  const supabase = createClient();
  const { data } = await supabase.auth.getSession();
  if (!data.session) return "deconnecte";

  // La base ajoute elle-même le joueur et la date.
  const { error, status } = await supabase.from("scores").insert({ score });
  if (!error) return "enregistre";
  return status === 401 ? "deconnecte" : "erreur";
}

export function JeuMeteore() {
  const cadre = useRef<HTMLIFrameElement>(null);
  const partie = useRef(0);
  const [score, setScore] = useState<number | null>(null);
  const [etat, setEtat] = useState<Etat>("attente");

  const envoyer = useCallback(async (nouveauScore: number) => {
    const numero = ++partie.current;
    setScore(nouveauScore);
    setEtat("envoi");
    const resultat = await enregistrer(nouveauScore).catch(
      (): Etat => "erreur",
    );
    // Une partie plus récente a pu se terminer entre-temps.
    if (numero === partie.current) setEtat(resultat);
  }, []);

  useEffect(() => {
    const recevoir = (event: MessageEvent) => {
      // Seul notre jeu, servi par notre site, peut envoyer un score.
      if (event.origin !== window.location.origin) return;
      if (event.source !== cadre.current?.contentWindow) return;
      const recu = lireScore(event.data);
      if (recu !== null) void envoyer(recu);
    };
    window.addEventListener("message", recevoir);
    return () => window.removeEventListener("message", recevoir);
  }, [envoyer]);

  // Donne le clavier au jeu dès l'ouverture, sans clic préalable.
  const donnerClavier = () => cadre.current?.contentWindow?.focus();
  useEffect(donnerClavier, []);

  return (
    <>
      {/* Hauteur fixe : le message ne doit pas redimensionner le jeu. */}
      <p
        role="status"
        className="flex h-12 shrink-0 [@media(max-height:500px)]:h-8 items-center justify-center gap-2 px-4 text-center text-sm"
      >
        {etat === "attente" && (
          <span className="text-muted-foreground">
            Termine une partie pour enregistrer ton score.
          </span>
        )}
        {etat === "envoi" && <span>Enregistrement du score...</span>}
        {etat === "enregistre" && (
          <strong className="text-primary">
            Score enregistré ! ({score} points)
          </strong>
        )}
        {etat === "deconnecte" && (
          <span>
            <Link
              href="/auth/login"
              className="font-semibold text-primary underline underline-offset-4"
            >
              Connecte-toi
            </Link>{" "}
            pour enregistrer ton score
          </span>
        )}
        {etat === "erreur" && (
          <span>
            Ton score n&apos;a pas pu être enregistré.{" "}
            <button
              type="button"
              onClick={() => {
                if (score !== null) void envoyer(score);
                donnerClavier();
              }}
              className="font-semibold text-primary underline underline-offset-4"
            >
              Réessayer
            </button>
          </span>
        )}
      </p>
      <iframe
        ref={cadre}
        src="/jeu/index.html"
        title="Jeu Météore"
        onLoad={donnerClavier}
        className="min-h-0 w-full flex-1 border-0"
      />
    </>
  );
}
