-- TSENA MADA - Schema Supabase (PostgreSQL)
-- A exécuter dans Supabase SQL Editor (gratuit).

-- Profils (lié à auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  phone text not null default '',
  email text,
  city text not null default 'Antananarivo',
  avatar text,
  role text not null default 'user',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Annonces / produits
create table if not exists public.listings (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null default '',
  price numeric not null default 0,
  negotiable boolean not null default false,
  city text not null default '',
  category text not null default 'hafa',
  image_url text,
  images text[] not null default '{}',
  phone text not null default '',
  status text not null default 'approved',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Favoris
create table if not exists public.favorites (
  user_id uuid not null references public.profiles(id) on delete cascade,
  listing_id bigint not null references public.listings(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- RLS
alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.favorites enable row level security;

-- Profils: lecture publique (pour afficher le vendeur), modification par soi-même
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select using (true);
drop policy if exists "profiles_insert" on public.profiles;
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
drop policy if exists "profiles_update" on public.profiles;
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- Annonces: lecture publique, CRUD par propriétaire
drop policy if exists "listings_select" on public.listings;
create policy "listings_select" on public.listings for select using (true);
drop policy if exists "listings_insert" on public.listings;
create policy "listings_insert" on public.listings for insert with check (auth.uid() = user_id);
drop policy if exists "listings_update" on public.listings;
create policy "listings_update" on public.listings for update using (auth.uid() = user_id);
drop policy if exists "listings_delete" on public.listings;
create policy "listings_delete" on public.listings for delete using (auth.uid() = user_id);

-- Favoris: par propriétaire
drop policy if exists "favorites_select" on public.favorites;
create policy "favorites_select" on public.favorites for select using (auth.uid() = user_id);
drop policy if exists "favorites_insert" on public.favorites;
create policy "favorites_insert" on public.favorites for insert with check (auth.uid() = user_id);
drop policy if exists "favorites_delete" on public.favorites;
create policy "favorites_delete" on public.favorites for delete using (auth.uid() = user_id);

-- Trigger: créer profil automatiquement à l'inscription
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, name, phone, email, city, avatar)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Mpampiasa'),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    new.email,
    coalesce(new.raw_user_meta_data->>'city', 'Antananarivo'),
    coalesce(new.raw_user_meta_data->>'avatar', 'https://ui-avatars.com/api/?name=Mpampiasa&background=1877f2&color=fff')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Storage bucket pour images (à créer aussi via UI si besoin)
insert into storage.buckets (id, name, public)
values ('listing-images', 'listing-images', true)
on conflict (id) do nothing;

-- Policies storage
drop policy if exists "listing_images_public_read" on storage.objects;
create policy "listing_images_public_read" on storage.objects for select using (bucket_id = 'listing-images');
drop policy if exists "listing_images_auth_insert" on storage.objects;
create policy "listing_images_auth_insert" on storage.objects for insert with check (bucket_id = 'listing-images' and auth.role() = 'authenticated');
drop policy if exists "listing_images_owner_update" on storage.objects;
create policy "listing_images_owner_update" on storage.objects for update using (bucket_id = 'listing-images' and auth.uid()::text = (storage.foldername(name))[1]);
drop policy if exists "listing_images_owner_delete" on storage.objects;
create policy "listing_images_owner_delete" on storage.objects for delete using (bucket_id = 'listing-images' and auth.uid()::text = (storage.foldername(name))[1]);
