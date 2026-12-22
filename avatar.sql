-- Avatars de Kartopia. À lancer UNE fois dans Supabase : SQL Editor > New query > coller tout > Run.
-- (après classement.sql). Tu peux le relancer sans risque.

alter table public.profiles add column if not exists avatar int;

create or replace function public.set_avatar(p int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return; end if;
  if p is null or p < 0 or p > 255 then return; end if;
  update public.profiles set avatar = p where user_id = auth.uid();
end $$;

create or replace function public.my_avatar()
returns int language sql stable security definer set search_path = public as $$
  select avatar from public.profiles where user_id = auth.uid()
$$;

-- Les classements renvoient maintenant aussi l'avatar
drop function if exists public.top_scores(text, int);
create function public.top_scores(p_game text, p_n int default 5)
returns table (pseudo text, score bigint, avatar int) language sql stable security definer set search_path = public as $$
  select p.pseudo, s.score, p.avatar
    from public.scores s join public.profiles p on p.user_id = s.user_id
   where s.game = p_game
   order by s.score desc, s.updated_at asc
   limit least(greatest(coalesce(p_n, 5), 1), 50)
$$;

drop function if exists public.top_rich(int);
create function public.top_rich(p_n int default 10)
returns table (pseudo text, coins bigint, avatar int) language sql stable security definer set search_path = public as $$
  select p.pseudo, p.coins, p.avatar
    from public.profiles p
   order by p.coins desc, p.updated_at asc
   limit least(greatest(coalesce(p_n, 10), 1), 50)
$$;

revoke execute on function public.set_avatar(int) from public, anon;
revoke execute on function public.my_avatar() from public, anon;
revoke execute on function public.top_scores(text, int) from public;
revoke execute on function public.top_rich(int) from public;
grant execute on function public.set_avatar(int) to authenticated;
grant execute on function public.my_avatar() to authenticated;
grant execute on function public.top_scores(text, int) to anon, authenticated;
grant execute on function public.top_rich(int) to anon, authenticated;
