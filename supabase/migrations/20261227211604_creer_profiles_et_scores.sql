-- PROFILS : un par compte
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  pseudo text not null
    check (char_length(pseudo) between 3 and 20 and pseudo = btrim(pseudo)),
  created_at timestamptz not null default now()
);
-- Unique sans tenir compte des majuscules : « Kader » et « kader » sont le même pseudo
create unique index profiles_pseudo_unique on public.profiles (lower(pseudo));

-- SCORES
create table public.scores (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid()
    references public.profiles (id) on delete cascade,
  score integer not null check (score between 0 and 100000),
  created_at timestamptz not null default now()
);
create index scores_classement on public.scores (score desc, created_at);
create index scores_par_joueur on public.scores (user_id, score desc);

-- DROITS : on retire tout, puis on redonne le strict nécessaire
alter table public.profiles enable row level security;
alter table public.scores enable row level security;
revoke all on public.profiles, public.scores from anon, authenticated;
grant select on public.profiles, public.scores to anon, authenticated;
grant update (pseudo) on public.profiles to authenticated;
grant insert (user_id, score) on public.scores to authenticated;

-- RÈGLES D'ACCÈS
create policy "Profils lisibles par tous" on public.profiles
  for select to anon, authenticated using (true);
create policy "Modifier son propre profil" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "Scores lisibles par tous" on public.scores
  for select to anon, authenticated using (true);
create policy "Ajouter ses propres scores" on public.scores
  for insert to authenticated with check ((select auth.uid()) = user_id);
-- Aucune règle pour modifier ou supprimer un score : c'est donc interdit

-- PROFIL CRÉÉ AUTOMATIQUEMENT À L'INSCRIPTION
create function public.creer_profil() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, pseudo) values (
    new.id,
    coalesce(btrim(new.raw_user_meta_data ->> 'pseudo'),
             'joueur_' || left(new.id::text, 8))
  );
  return new;
end;
$$;
revoke execute on function public.creer_profil() from public, anon, authenticated;
create trigger creer_profil_a_l_inscription
  after insert on auth.users for each row execute function public.creer_profil();
