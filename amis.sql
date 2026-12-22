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

-- Code ami : #123456, unique par joueur, généré automatiquement.
alter table public.profiles add column if not exists fcode text;
create unique index if not exists profiles_fcode_key on public.profiles (fcode);

create or replace function public._newcode()
returns text language plpgsql volatile as $$
declare c text;
begin
  loop
    c := lpad((floor(random() * 900000) + 100000)::int::text, 6, '0');
    exit when not exists (select 1 from public.profiles where fcode = c);
  end loop;
  return c;
end $$;
revoke execute on function public._newcode() from public, anon, authenticated;

create or replace function public._setcode()
returns trigger language plpgsql as $$
begin
  if new.fcode is null then new.fcode := public._newcode(); end if;
  return new;
end $$;
drop trigger if exists profiles_setcode on public.profiles;
create trigger profiles_setcode before insert on public.profiles for each row execute function public._setcode();

update public.profiles set fcode = public._newcode() where fcode is null;

create or replace function public.my_fcode()
returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if auth.uid() is null then return null; end if;
  select fcode into c from public.profiles where user_id = auth.uid();
  if c is null and exists (select 1 from public.profiles where user_id = auth.uid()) then
    c := public._newcode();
    update public.profiles set fcode = c where user_id = auth.uid();
  end if;
  return c;
end $$;
revoke execute on function public.my_fcode() from public, anon;
grant execute on function public.my_fcode() to authenticated;

-- Retrouve un joueur par pseudo exact OU par code (#123456).
create or replace function public._pid(p text)
returns uuid language sql stable security definer set search_path = public as $$
  select user_id from public.profiles
   where case when btrim(coalesce(p, '')) ~ '^#[0-9]{6}$'
              then fcode = substr(btrim(p), 2)
              else lower(pseudo) = lower(btrim(coalesce(p, ''))) end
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

-- Discussion entre amis (messages privés).
create table if not exists public.friend_msgs (
  id bigint generated always as identity primary key,
  a uuid not null references auth.users(id) on delete cascade,
  b uuid not null references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now()
);
create index if not exists friend_msgs_ab on public.friend_msgs (a, b, id);
create index if not exists friend_msgs_ba on public.friend_msgs (b, a, id);
alter table public.friend_msgs add column if not exists sys boolean not null default false;
alter table public.friend_msgs enable row level security;
revoke all on public.friend_msgs from anon, authenticated;

create or replace function public.msg_send(p_pseudo text, p_body text)
returns void language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid(); t uuid := public._pid(p_pseudo); v_body text := btrim(coalesce(p_body, ''));
begin
  if me is null or t is null then raise exception 'not_found'; end if;
  if char_length(v_body) < 1 or char_length(v_body) > 500 then raise exception 'bad_body'; end if;
  if not exists (select 1 from public.friend_links where status = 'accepted' and ((a = me and b = t) or (a = t and b = me))) then raise exception 'not_friends'; end if;
  if (select count(*) from public.friend_msgs where a = me and created_at > now() - interval '10 seconds') >= 8 then raise exception 'too_fast'; end if;
  insert into public.friend_msgs (a, b, body) values (me, t, v_body);
end $$;

drop function if exists public.msg_list(text, bigint);
create or replace function public.msg_list(p_pseudo text, p_after bigint default 0)
returns table (id bigint, mine boolean, body text, created_at timestamptz, sys boolean) language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid(); t uuid := public._pid(p_pseudo);
begin
  if me is null or t is null then return; end if;
  if not exists (select 1 from public.friend_links where status = 'accepted' and ((a = me and b = t) or (a = t and b = me))) then return; end if;
  return query
    select * from (
      select m.id, (m.a = me) as mine, m.body, m.created_at, m.sys from public.friend_msgs m
       where ((m.a = me and m.b = t) or (m.a = t and m.b = me)) and m.id > coalesce(p_after, 0)
       order by m.id desc limit 100) x
    order by x.id;
end $$;

revoke execute on function public.msg_send(text, text) from public, anon;
revoke execute on function public.msg_list(text, bigint) from public, anon;
grant execute on function public.msg_send(text, text) to authenticated;
grant execute on function public.msg_list(text, bigint) to authenticated;

-- Notifications de messages (non lus) : qui a lu quoi.
create table if not exists public.friend_reads (
  me uuid not null references auth.users(id) on delete cascade,
  other uuid not null references auth.users(id) on delete cascade,
  last_id bigint not null default 0,
  primary key (me, other)
);
alter table public.friend_reads enable row level security;
revoke all on public.friend_reads from anon, authenticated;

create or replace function public.msg_unread()
returns table (pseudo text, avatar int, n bigint, last_body text, last_at timestamptz) language sql stable security definer set search_path = public as $$
  select p.pseudo, p.avatar, count(*)::bigint,
         (array_agg(m.body order by m.id desc))[1], max(m.created_at)
    from public.friend_msgs m
    join public.profiles p on p.user_id = m.a
    left join public.friend_reads r on r.me = auth.uid() and r.other = m.a
   where m.b = auth.uid()
     and m.id > coalesce(r.last_id, 0)
     and not m.sys
     and exists (select 1 from public.friend_links l where l.status = 'accepted' and ((l.a = m.a and l.b = m.b) or (l.a = m.b and l.b = m.a)))
   group by p.pseudo, p.avatar
   order by max(m.id) desc
$$;

create or replace function public.msg_read(p_pseudo text)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_t uuid := public._pid(p_pseudo); v_mx bigint;
begin
  if v_me is null or v_t is null then return; end if;
  select max(m.id) into v_mx from public.friend_msgs m where m.a = v_t and m.b = v_me;
  if v_mx is null then return; end if;
  insert into public.friend_reads as r (me, other, last_id) values (v_me, v_t, v_mx)
  on conflict on constraint friend_reads_pkey do update set last_id = greatest(r.last_id, excluded.last_id);
end $$;

revoke execute on function public.msg_unread() from public, anon;
revoke execute on function public.msg_read(text) from public, anon;
grant execute on function public.msg_unread() to authenticated;
grant execute on function public.msg_read(text) to authenticated;

-- Thème de discussion (permanent, partagé entre les deux amis, modifiable).
create table if not exists public.friend_themes (
  lo uuid not null references auth.users(id) on delete cascade,
  hi uuid not null references auth.users(id) on delete cascade,
  theme text not null check (theme ~ '^[a-z]{1,16}$'),
  updated_at timestamptz not null default now(),
  primary key (lo, hi)
);
alter table public.friend_themes enable row level security;
revoke all on public.friend_themes from anon, authenticated;

create or replace function public.chat_theme_get(p_pseudo text)
returns text language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid(); t uuid := public._pid(p_pseudo); r text;
begin
  if me is null or t is null then return null; end if;
  select theme into r from public.friend_themes where lo = least(me, t) and hi = greatest(me, t);
  return r;
end $$;

drop function if exists public.chat_theme_set(text, text);
create or replace function public.chat_theme_set(p_pseudo text, p_theme text, p_label text default null)
returns void language plpgsql security definer set search_path = public as $$
declare v_me uuid := auth.uid(); v_t uuid := public._pid(p_pseudo); v_name text; v_old text; v_lab text := left(btrim(coalesce(p_label, p_theme)), 30);
begin
  if v_me is null or v_t is null then raise exception 'not_found'; end if;
  if not exists (select 1 from public.friend_links l where l.status = 'accepted' and ((l.a = v_me and l.b = v_t) or (l.a = v_t and l.b = v_me))) then raise exception 'not_friends'; end if;
  select f.theme into v_old from public.friend_themes f where f.lo = least(v_me, v_t) and f.hi = greatest(v_me, v_t);
  if v_old is not distinct from p_theme then return; end if;
  insert into public.friend_themes (lo, hi, theme) values (least(v_me, v_t), greatest(v_me, v_t), p_theme)
  on conflict on constraint friend_themes_pkey do update set theme = excluded.theme, updated_at = now();
  select pseudo into v_name from public.profiles where user_id = v_me;
  insert into public.friend_msgs (a, b, body, sys) values (v_me, v_t, left(coalesce(v_name, 'Un joueur') || ' a changé le thème en ' || v_lab, 500), true);
end $$;

revoke execute on function public.chat_theme_get(text) from public, anon;
revoke execute on function public.chat_theme_set(text, text, text) from public, anon;
grant execute on function public.chat_theme_get(text) to authenticated;
grant execute on function public.chat_theme_set(text, text, text) to authenticated;
