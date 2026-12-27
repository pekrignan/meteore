import type { Metadata } from "next";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { messageDepuisCode } from "@/lib/auth-messages";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Oups" };

type Props = { searchParams: Promise<{ code?: string | string[] }> };

async function ErrorContent({ searchParams }: Props) {
  const { code } = await searchParams;
  return (
    <p className="text-sm text-muted-foreground">
      {messageDepuisCode(typeof code === "string" ? code : null)}
    </p>
  );
}

export default function Page({ searchParams }: Props) {
  return (
    <div className="w-full max-w-sm">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl">Oups, ça n&apos;a pas marché</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <Suspense>
            <ErrorContent searchParams={searchParams} />
          </Suspense>
          <Button asChild className="w-full">
            <Link href="/auth/login">Aller à la connexion</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
