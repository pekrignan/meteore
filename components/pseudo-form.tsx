"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ERREUR_INCONNUE } from "@/lib/auth-messages";
import {
  messagePseudoPris,
  PSEUDO_MAX,
  PSEUDO_MIN,
  verifierPseudo,
} from "@/lib/pseudo";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useState } from "react";

const DOUBLON = "23505"; // code Postgres : valeur unique déjà utilisée

export function PseudoForm({
  userId,
  pseudoActuel,
}: {
  userId: string;
  pseudoActuel: string;
}) {
  const [pseudo, setPseudo] = useState(pseudoActuel);
  const [message, setMessage] = useState<{
    texte: string;
    erreur: boolean;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const refuser = (texte: string) => setMessage({ texte, erreur: true });

  const enregistrer = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    const nouveau = pseudo.trim();
    const invalide = verifierPseudo(nouveau);
    if (invalide) return refuser(invalide);

    setMessage(null);
    setIsLoading(true);
    try {
      // La base refuse elle-même les doublons et le pseudo d'un autre joueur.
      const { data, error } = await createClient()
        .from("profiles")
        .update({ pseudo: nouveau })
        .eq("id", userId)
        .select("pseudo");
      if (error?.code === DOUBLON) return refuser(messagePseudoPris(nouveau));
      if (error || data.length === 0) return refuser(ERREUR_INCONNUE);

      setPseudo(nouveau);
      setMessage({ texte: "Pseudo enregistré !", erreur: false });
      router.refresh();
    } catch {
      refuser(ERREUR_INCONNUE);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={enregistrer} className="grid gap-2">
      <Label htmlFor="pseudo">Pseudo</Label>
      <div className="flex gap-2">
        <Input
          id="pseudo"
          type="text"
          autoComplete="nickname"
          required
          value={pseudo}
          onChange={(e) => {
            setPseudo(e.target.value);
            setMessage(null);
          }}
          aria-invalid={message?.erreur ?? false}
          aria-describedby="pseudo-aide"
        />
        <Button
          type="submit"
          disabled={isLoading || pseudo.trim() === pseudoActuel}
        >
          {isLoading ? "Enregistrement..." : "Enregistrer"}
        </Button>
      </div>
      <p
        id="pseudo-aide"
        role="status"
        className={cn(
          "text-sm",
          !message && "text-muted-foreground",
          message?.erreur && "text-destructive",
          message && !message.erreur && "text-primary",
        )}
      >
        {message?.texte ??
          `De ${PSEUDO_MIN} à ${PSEUDO_MAX} caractères, visible dans le classement.`}
      </p>
    </form>
  );
}
