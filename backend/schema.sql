create table if not exists public.docs(
 user_id uuid not null default auth.uid() references auth.users on delete cascade,
 path text not null check(length(path)<120), data jsonb, at bigint not null, del boolean not null default false,
 srv timestamptz not null default clock_timestamp(), primary key(user_id,path));
create index if not exists docs_srv on public.docs(user_id,srv);
alter table public.docs enable row level security;
drop policy if exists own on public.docs;
create policy own on public.docs for all to authenticated using((select auth.uid())=user_id) with check((select auth.uid())=user_id);
revoke all on public.docs from anon;
grant select,insert,update,delete on public.docs to authenticated;
-- the newest edit wins, whichever device it reaches the server from first
create or replace function public.docs_newest() returns trigger language plpgsql set search_path='' as $$
begin if tg_op='UPDATE' and new.at<old.at then return null; end if; new.srv:=clock_timestamp(); return new; end$$;
drop trigger if exists newest on public.docs;
create trigger newest before insert or update on public.docs for each row execute function public.docs_newest();
-- one account only; rows in private.seed (optional) are copied into it
create schema if not exists private;
revoke all on schema private from anon,authenticated;
create table if not exists private.seed(path text primary key,data jsonb);
-- add your own code: insert into private.setup values('...'). Without one nobody can sign up.
create table if not exists private.setup(code text primary key);
create or replace function private.one_user() returns trigger language plpgsql security definer set search_path='' as $$
begin perform pg_advisory_xact_lock(42); if exists(select 1 from auth.users) then raise exception 'This app already has its owner'; end if;
 if new.raw_user_meta_data->>'code' is distinct from coalesce((select code from private.setup limit 1),gen_random_uuid()::text) then raise exception 'That setup code is not right'; end if; return new; end$$;
create or replace function private.add_seed() returns trigger language plpgsql security definer set search_path='' as $$
begin insert into public.docs(user_id,path,data,at) select new.id,path,data,1 from private.seed; return new; end$$;
drop trigger if exists one_user on auth.users;
create trigger one_user before insert on auth.users for each row execute function private.one_user();
drop trigger if exists add_seed on auth.users;
create trigger add_seed after insert on auth.users for each row execute function private.add_seed();
