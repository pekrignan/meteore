import type { LigneScore } from "@/lib/scores";

const nombre = new Intl.NumberFormat("fr-FR");
const date = new Intl.DateTimeFormat("fr-FR", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Europe/Paris",
});

export async function TableauScores({
  scores,
  avecPseudo = false,
  vide,
}: {
  scores: Promise<LigneScore[] | null>;
  avecPseudo?: boolean;
  vide: string;
}) {
  const lignes = await scores;

  if (!lignes) {
    return (
      <p className="text-muted-foreground">
        Les scores sont indisponibles pour le moment. Réessaie plus tard.
      </p>
    );
  }
  if (lignes.length === 0) {
    return <p className="text-muted-foreground">{vide}</p>;
  }

  return (
    <table className="w-full text-left text-sm sm:text-base">
      <thead className="text-muted-foreground">
        <tr className="border-b">
          <th scope="col" className="w-10 py-2 font-normal">
            <span className="sr-only">Rang</span>
          </th>
          {avecPseudo && (
            <th scope="col" className="py-2 font-normal">
              Pseudo
            </th>
          )}
          <th scope="col" className="py-2 text-right font-normal">
            Score
          </th>
          <th scope="col" className="py-2 pl-4 text-right font-normal">
            Date
          </th>
        </tr>
      </thead>
      <tbody>
        {lignes.map((ligne, i) => (
          <tr key={ligne.id} className="border-b">
            <td className="py-2 tabular-nums text-muted-foreground">{i + 1}</td>
            {avecPseudo && (
              <td className="break-all py-2 font-semibold">{ligne.pseudo}</td>
            )}
            <td className="py-2 text-right font-semibold tabular-nums text-primary">
              {nombre.format(ligne.score)}
            </td>
            <td className="whitespace-nowrap py-2 pl-4 text-right text-muted-foreground">
              <time dateTime={ligne.created_at}>
                {date.format(new Date(ligne.created_at))}
              </time>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function ChargementScores() {
  return <p className="text-muted-foreground">Chargement des scores...</p>;
}
