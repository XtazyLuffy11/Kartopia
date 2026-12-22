-- Amis de Kartopia : ajouter, accepter, refuser, retirer, bloquer.
-- À lancer UNE fois dans Supabase : SQL Editor > New query > coller tout > Run.
-- (après classement.sql et avatar.sql). Tu peux le relancer sans risque.

alter table public.profiles add column if not exists avatar int;

-- Une ligne par lien. status : 'pending' (a a envoyé une demande à b), 'accepted' (amis), 'blocked' (a a bloqué b).
create table if not exists public.friend_links (
  a uuid not null references auth.users(id) on delete cascade,
  b uuid not null references auth.users(id) on delete cascade,
  status text not null check (status in ('pending','accepted','blocked')),
  created_at timestamptz not null default now(),
  primary key (a, b),
  constraint not_self check (a <> b)
);
create index if not exists friend_links_b on public.friend_links (b);
alter table public.friend_links enable row level security;
revoke all on public.friend_links from anon, authenticated;

create or replace function public._pid(p text)
returns uuid language sql stable security definer set search_path = public as $$
  select user_id from public.profiles where lower(pseudo) = lower(btrim(coalesce(p, '')))
$$;
revoke execute on function public._pid(text) from public, anon, authenticated;

create or replace function public.friends_list()
returns table (pseudo text, avatar int, kind text) language sql stable security definer set search_path = public as $$
  select p.pseudo, p.avatar,
         case when l.status = 'accepted' then 'friend'
              when l.status = 'pending' and l.a = auth.uid() then 'outgoing'
              when l.status = 'pending' then 'incoming'
              else 'blocked' end
    from public.friend_links l
    join public.profiles p on p.user_id = case when l.a = auth.uid() then l.b else l.a end
   where (l.a = auth.uid() or l.b = auth.uid())
     and not (l.status = 'blocked' and l.b = auth.uid())
   order by lower(p.pseudo)
$$;

create or replace function public.friend_request(p_pseudo text)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); t uuid := public._pid(p_pseudo);
begin
  if me is null then raise exception 'not_authenticated'; end if;
  if not exists (select 1 from public.profiles where user_id = me) then raise exception 'no_profile'; end if;
  if t is null then raise exception 'not_found'; end if;
  if t = me then raise exception 'self'; end if;
  if exists (select 1 from public.friend_links where a = t and b = me and status = 'blocked') then raise exception 'not_found'; end if;
  if exists (select 1 from public.friend_links where a = me and b = t and status = 'blocked') then raise exception 'blocked_by_you'; end if;
  if exists (select 1 from public.friend_links where status = 'accepted' and ((a = me and b = t) or (a = t and b = me))) then raise exception 'already_friends'; end if;
  if exists (select 1 from public.friend_links where a = me and b = t and status = 'pending') then raise exception 'already_pending'; end if;
  if exists (select 1 from public.friend_links where a = t and b = me and status = 'pending') then
    update public.friend_links set status = 'accepted' where a = t and b = me;
    return 'accepted';
  end if;
  if (select count(*) from public.friend_links where a = me and status = 'pending') >= 50 then raise exception 'too_many'; end if;
  insert into public.friend_links (a, b, status) values (me, t, 'pending');
  return 'sent';
end $$;

create or replace function public.friend_accept(p_pseudo text)
returns void language plpgsql security definer set search_path = public as $$
declare t uuid := public._pid(p_pseudo);
begin
  if auth.uid() is null or t is null then raise exception 'not_found'; end if;
  update public.friend_links set status = 'accepted' where a = t and b = auth.uid() and status = 'pending';
  if not found then raise exception 'not_found'; end if;
end $$;

create or replace function public.friend_decline(p_pseudo text)
returns void language plpgsql security definer set search_path = public as $$
declare t uuid := public._pid(p_pseudo);
begin
  if auth.uid() is null or t is null then return; end if;
  delete from public.friend_links where a = t and b = auth.uid() and status = 'pending';
end $$;

create or replace function public.friend_cancel(p_pseudo text)
returns void language plpgsql security definer set search_path = public as $$
declare t uuid := public._pid(p_pseudo);
begin
  if auth.uid() is null or t is null then return; end if;
  delete from public.friend_links where a = auth.uid() and b = t and status = 'pending';
end $$;

create or replace function public.friend_remove(p_pseudo text)
returns void language plpgsql security definer set search_path = public as $$
declare t uuid := public._pid(p_pseudo); me uuid := auth.uid();
begin
  if me is null or t is null then return; end if;
  delete from public.friend_links where status = 'accepted' and ((a = me and b = t) or (a = t and b = me));
end $$;

create or replace function public.friend_block(p_pseudo text)
returns void language plpgsql security definer set search_path = public as $$
declare t uuid := public._pid(p_pseudo); me uuid := auth.uid();
begin
  if me is null or t is null or t = me then return; end if;
  delete from public.friend_links where (a = me and b = t) or (a = t and b = me);
  insert into public.friend_links (a, b, status) values (me, t, 'blocked');
end $$;

create or replace function public.friend_unblock(p_pseudo text)
returns void language plpgsql security definer set search_path = public as $$
declare t uuid := public._pid(p_pseudo);
begin
  if auth.uid() is null or t is null then return; end if;
  delete from public.friend_links where a = auth.uid() and b = t and status = 'blocked';
end $$;

revoke execute on function public.friends_list() from public, anon;
revoke execute on function public.friend_request(text) from public, anon;
revoke execute on function public.friend_accept(text) from public, anon;
revoke execute on function public.friend_decline(text) from public, anon;
revoke execute on function public.friend_cancel(text) from public, anon;
revoke execute on function public.friend_remove(text) from public, anon;
revoke execute on function public.friend_block(text) from public, anon;
revoke execute on function public.friend_unblock(text) from public, anon;
grant execute on function public.friends_list() to authenticated;
grant execute on function public.friend_request(text) to authenticated;
grant execute on function public.friend_accept(text) to authenticated;
grant execute on function public.friend_decline(text) to authenticated;
grant execute on function public.friend_cancel(text) to authenticated;
grant execute on function public.friend_remove(text) to authenticated;
grant execute on function public.friend_block(text) to authenticated;
grant execute on function public.friend_unblock(text) to authenticated;
