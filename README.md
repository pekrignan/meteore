# Météore Arena

Le site de Météore, un petit jeu d'arcade : évite les météores, attrape les
étoiles et grimpe au classement.

- **Site :** Next.js
- **Comptes et scores :** Supabase (tables et règles d'accès dans `supabase/migrations/`)
- **Jeu :** HTML, CSS et JavaScript simples, dans `public/jeu/`

## Lancer le site

1. Copie `.env.example` sous le nom `.env.local` et remplis les deux valeurs
   avec celles de ton projet Supabase.
2. Applique le SQL de `supabase/migrations/` à ce projet.
3. Lance :

```
npm install
npm run dev
```

Le site s'ouvre sur http://localhost:3000.
