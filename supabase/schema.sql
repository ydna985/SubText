create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null,
  phone text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  owner_id uuid not null references public.profiles (id) on delete cascade,
  share_token text unique,
  created_at timestamptz not null default now()
);

create table if not exists public.project_members (
  project_id uuid not null references public.projects (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  role text not null default 'viewer' check (role in ('viewer', 'editor')),
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create table if not exists public.boards (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.characters (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  name text not null,
  description text,
  objective text,
  emotion text,
  x_position numeric not null default 0,
  y_position numeric not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.relationships (
  id uuid primary key default gen_random_uuid(),
  board_id uuid not null references public.boards (id) on delete cascade,
  source_character_id uuid not null references public.characters (id) on delete cascade,
  target_character_id uuid not null references public.characters (id) on delete cascade,
  relationship_type text not null check (relationship_type in ('mentor', 'lover', 'enemy', 'family', 'friend', 'rival')),
  created_at timestamptz not null default now()
);

create unique index if not exists projects_share_token_unique on public.projects (share_token);
create unique index if not exists characters_board_name_unique on public.characters (board_id, lower(name));

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.boards enable row level security;
alter table public.characters enable row level security;
alter table public.relationships enable row level security;

drop policy if exists "profiles_select_authenticated" on public.profiles;
create policy "profiles_select_authenticated"
on public.profiles for select
to authenticated
using (true);

drop policy if exists "profiles_insert_authenticated" on public.profiles;
create policy "profiles_insert_authenticated"
on public.profiles for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "profiles_update_authenticated" on public.profiles;
create policy "profiles_update_authenticated"
on public.profiles for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "projects_all_authenticated" on public.projects;
create policy "projects_all_authenticated"
on public.projects for all
to authenticated
using (true)
with check (true);

drop policy if exists "project_members_all_authenticated" on public.project_members;
create policy "project_members_all_authenticated"
on public.project_members for all
to authenticated
using (true)
with check (true);

drop policy if exists "boards_all_authenticated" on public.boards;
create policy "boards_all_authenticated"
on public.boards for all
to authenticated
using (true)
with check (true);

drop policy if exists "characters_all_authenticated" on public.characters;
create policy "characters_all_authenticated"
on public.characters for all
to authenticated
using (true)
with check (true);

drop policy if exists "relationships_all_authenticated" on public.relationships;
create policy "relationships_all_authenticated"
on public.relationships for all
to authenticated
using (true)
with check (true);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', 'Collaborator'),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do update
    set name = excluded.name,
        phone = excluded.phone;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();