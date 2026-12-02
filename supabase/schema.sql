-- An Old Longing 2014: basic player profile table
-- Run this in Supabase SQL Editor. Auth users are created by Supabase Auth.
create table if not exists public.player_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  player_name text not null unique check (char_length(player_name) between 3 and 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.player_profiles enable row level security;
grant select, insert, update on public.player_profiles to authenticated;
drop policy if exists "Players can read their own profile" on public.player_profiles;
drop policy if exists "Players can insert their own profile" on public.player_profiles;
drop policy if exists "Players can update their own profile" on public.player_profiles;

create policy "Players can read their own profile"
  on public.player_profiles for select to authenticated using (auth.uid() = id);
create policy "Players can insert their own profile"
  on public.player_profiles for insert to authenticated with check (auth.uid() = id);
create policy "Players can update their own profile"
  on public.player_profiles for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
declare chosen_name text;
begin
  chosen_name := coalesce(nullif(trim(new.raw_user_meta_data->>'player_name'), ''), 'player_' || substr(new.id::text,1,8));
  insert into public.player_profiles (id, player_name)
  values (new.id, chosen_name)
  on conflict (id) do nothing;
  return new;
exception when unique_violation then
  raise exception 'Bu oyuncu adı kullanımda. Lütfen başka bir ad seçin.';
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();
