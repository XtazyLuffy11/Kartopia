-- Règles de pseudo Kartopia : pas de « admin » dans le pseudo, pas deux pseudos identiques
-- (seule la casse compte : « Alain Proviste » = « alain proviste », mais « Alain_Proviste » est différent),
-- pas de pseudo qui copie exactement un joueur fictif. À lancer dans Supabase : SQL Editor > New query > coller > Run.

create table if not exists public.admins (user_id uuid primary key references auth.users(id) on delete cascade);

create or replace function public._pnorm(p text) returns text
language sql immutable as $$
  select translate(regexp_replace(lower(coalesce(p,'')), '[ _.\-]', '', 'g'), '4310@$5', 'aeioass'::text)
$$;

create or replace function public.set_pseudo(p text)
returns void language plpgsql security definer set search_path = public as $$
declare
  v text := btrim(coalesce(p, ''));
  n text := public._pnorm(v);
  fakes text[] := array['mira_88','lucien','tomtom','aya.k','zélie','bastien_c','pixelpaul','noor','capucine','dédé','inès','ravi','léna_b','oscar','kaïs','mélo','sacha_l','jul1ette','gaspard','novax','yuna','théo.r','lola_g','max77'];
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if v !~ '^[A-Za-z0-9À-ÿ _-]{3,16}$' then raise exception 'invalid_pseudo'; end if;
  if (n like '%admin%' or n like '%administrateur%' or n like '%moderat%') and not exists (select 1 from public.admins where user_id = auth.uid())
    then raise exception 'reserved_pseudo'; end if;
  if lower(v) = any (fakes)
    then raise exception 'duplicate_pseudo'; end if;
  if exists (select 1 from public.profiles o where o.user_id <> auth.uid()
               and lower(o.pseudo) = lower(v)) then raise exception 'duplicate_pseudo'; end if;
  insert into public.profiles (user_id, pseudo) values (auth.uid(), v)
  on conflict (user_id) do update set pseudo = excluded.pseudo, updated_at = now();
end $$;
revoke execute on function public.set_pseudo(text) from public, anon;
grant execute on function public.set_pseudo(text) to authenticated;
