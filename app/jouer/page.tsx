import { Entete } from "@/components/entete";
import { JeuMeteore } from "@/components/jeu-meteore";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Jouer",
};

export default function Page() {
  return (
    <main className="flex h-dvh flex-col">
      <Entete />
      <JeuMeteore />
    </main>
  );
}
