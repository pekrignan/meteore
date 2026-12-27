import { createClient } from "@/lib/supabase/server";
import { type EmailOtpType } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { type NextRequest } from "next/server";

// N'accepte qu'un chemin de ce site, jamais une adresse extérieure.
function cheminSur(next: string | null, origine: string) {
  if (!next?.startsWith("/")) return "/";
  const url = new URL(next, origine);
  return url.origin === origine ? url.pathname + url.search : "/";
}

function versErreur(code: string | undefined): never {
  redirect(`/auth/error?code=${encodeURIComponent(code ?? "inconnu")}`);
}

// Arrivée des liens reçus par e-mail (inscription et mot de passe oublié).
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const next = cheminSur(searchParams.get("next"), origin);
  const code = searchParams.get("code");
  const token_hash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  // Lien des e-mails standard de Supabase.
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      // Sans le cookie posé à l'inscription, le lien vient d'un autre navigateur.
      versErreur(
        error.name === "AuthPKCECodeVerifierMissingError"
          ? "bad_code_verifier"
          : error.code,
      );
    }
    redirect(next);
  }

  // Lien d'un modèle d'e-mail personnalisé.
  if (token_hash && type) {
    const supabase = await createClient();
    const { error } = await supabase.auth.verifyOtp({ type, token_hash });
    if (error) versErreur(error.code);
    redirect(next);
  }

  versErreur(searchParams.get("error_code") ?? undefined);
}
