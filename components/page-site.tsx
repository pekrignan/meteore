import { Entete } from "@/components/entete";

// Cadre commun aux pages de lecture : accueil, classement et profil.
export function PageSite({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <Entete />
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-10 px-4 py-10">
        {children}
      </main>
    </div>
  );
}
