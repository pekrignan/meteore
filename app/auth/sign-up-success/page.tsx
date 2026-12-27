import type { Metadata } from "next";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = { title: "Bienvenue" };

export default function Page() {
  return (
    <div className="w-full max-w-sm">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Bienvenue !</CardTitle>
          <CardDescription>Il reste une étape</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Ton compte est créé. Clique sur le lien que tu viens de recevoir
            par e-mail pour confirmer ton adresse. Ouvre-le dans ce
            navigateur, et regarde aussi dans les indésirables.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
