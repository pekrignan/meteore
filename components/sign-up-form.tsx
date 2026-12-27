"use client";

import { cn } from "@/lib/utils";
import { messageErreur } from "@/lib/auth-messages";
import {
  messagePseudoPris,
  pseudoEstPris,
  PSEUDO_MAX,
  PSEUDO_MIN,
  verifierPseudo,
} from "@/lib/pseudo";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function SignUpForm({
  className,
  ...props
}: React.ComponentPropsWithoutRef<"div">) {
  const [pseudo, setPseudo] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [repeatPassword, setRepeatPassword] = useState("");
  const [pseudoError, setPseudoError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setPseudoError(null);

    const pseudoPropre = pseudo.trim();
    const pseudoInvalide = verifierPseudo(pseudoPropre);
    if (pseudoInvalide) {
      setPseudoError(pseudoInvalide);
      return;
    }
    if (password !== repeatPassword) {
      setError("Les deux mots de passe ne sont pas identiques.");
      return;
    }

    const supabase = createClient();
    setIsLoading(true);
    try {
      if (await pseudoEstPris(supabase, pseudoPropre)) {
        setPseudoError(messagePseudoPris(pseudoPropre));
        return;
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { pseudo: pseudoPropre },
          emailRedirectTo: `${window.location.origin}/auth/confirm?next=/`,
        },
      });
      if (error) {
        // Quelqu'un a pu prendre le pseudo entre la vérification et l'inscription.
        // Supabase ne renvoie alors qu'une erreur générale : on revérifie.
        if (await pseudoEstPris(supabase, pseudoPropre).catch(() => false)) {
          setPseudoError(messagePseudoPris(pseudoPropre));
          return;
        }
        throw error;
      }
      // Adresse déjà inscrite : Supabase répond sans erreur, mais sans identité.
      if (data.user && data.user.identities?.length === 0) {
        setError(
          "Un compte existe déjà avec cette adresse e-mail. Connecte-toi.",
        );
        return;
      }
      // Une session n'est ouverte que si la confirmation par e-mail est désactivée.
      router.push(data.session ? "/" : "/auth/sign-up-success");
      router.refresh();
    } catch (error: unknown) {
      setError(messageErreur(error));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Inscription</CardTitle>
          <CardDescription>
            Crée ton compte pour enregistrer tes scores
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSignUp}>
            <div className="flex flex-col gap-6">
              <div className="grid gap-2">
                <Label htmlFor="pseudo">Pseudo</Label>
                <Input
                  id="pseudo"
                  type="text"
                  autoComplete="nickname"
                  required
                  value={pseudo}
                  onChange={(e) => {
                    setPseudo(e.target.value);
                    setPseudoError(null);
                  }}
                  aria-invalid={pseudoError !== null}
                  aria-describedby="pseudo-aide"
                />
                <p
                  id="pseudo-aide"
                  role={pseudoError ? "alert" : undefined}
                  className={cn(
                    "text-sm",
                    pseudoError ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  {pseudoError ??
                    `De ${PSEUDO_MIN} à ${PSEUDO_MAX} caractères, visible dans le classement.`}
                </p>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">E-mail</Label>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="toi@exemple.fr"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Mot de passe</Label>
                <Input
                  id="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="repeat-password">
                  Répète le mot de passe
                </Label>
                <Input
                  id="repeat-password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)}
                />
              </div>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Création du compte..." : "Créer mon compte"}
              </Button>
            </div>
            <div className="mt-4 text-center text-sm">
              Déjà un compte ?{" "}
              <Link href="/auth/login" className="underline underline-offset-4">
                Connecte-toi
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
