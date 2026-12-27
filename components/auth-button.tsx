import Link from "next/link";
import { Button } from "./ui/button";
import { createClient } from "@/lib/supabase/server";
import { LogoutButton } from "./logout-button";

export async function AuthButton() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  if (!user) {
    return (
      <div className="flex gap-2">
        <Button asChild size="sm" variant="ghost">
          <Link href="/auth/login">Connexion</Link>
        </Button>
        <Button asChild size="sm" variant="outline">
          <Link href="/auth/sign-up">Inscription</Link>
        </Button>
      </div>
    );
  }

  const { data: profil } = await supabase
    .from("profiles")
    .select("pseudo")
    .eq("id", user.sub)
    .maybeSingle();

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Link href="/profil" className="min-w-0 truncate py-2 hover:underline">
        Salut, <strong>{profil?.pseudo ?? "joueur"}</strong>
      </Link>
      <LogoutButton />
    </div>
  );
}
