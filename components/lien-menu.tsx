"use client";

import { cn } from "@/lib/utils";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Lien du menu, souligné en doré sur la page en cours.
export function LienMenu({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  const actif = usePathname() === href;
  return (
    <Link
      href={href}
      aria-current={actif ? "page" : undefined}
      className={cn(
        "border-b-2 py-2 hover:text-foreground",
        actif
          ? "border-primary text-foreground"
          : "border-transparent text-muted-foreground",
      )}
    >
      {children}
    </Link>
  );
}
