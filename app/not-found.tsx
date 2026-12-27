import { PageSite } from "@/components/page-site";
import { Button } from "@/components/ui/button";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page introuvable" };

export default function NotFound() {
  return (
    <PageSite>
      <section className="flex flex-col items-center gap-6 text-center">
        <h1 className="text-3xl font-bold">Page introuvable</h1>
        <p className="text-muted-foreground">
          Cette page n&apos;existe pas, ou elle a été déplacée.
        </p>
        <Button asChild>
          <Link href="/">Retour à l&apos;accueil</Link>
        </Button>
      </section>
    </PageSite>
  );
}
