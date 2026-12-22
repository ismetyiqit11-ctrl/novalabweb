-- NOVA LAB: Supabase SQL Editor içinde bir kez çalıştır.
-- Önce Supabase Dashboard > Storage bölümünde "project-images" adında PUBLIC bucket oluştur.
create extension if not exists pgcrypto;

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text default '',
  category text not null default '3d' check (category in ('3d','baski','diger')),
  cover_url text not null,
  image_urls text[] not null default '{}',
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.projects enable row level security;

drop policy if exists "Public can view published projects" on public.projects;
create policy "Public can view published projects"
on public.projects for select
using (published = true);

drop policy if exists "Authenticated admins can view all projects" on public.projects;
create policy "Authenticated admins can view all projects"
on public.projects for select to authenticated
using (true);

drop policy if exists "Authenticated admins can insert projects" on public.projects;
create policy "Authenticated admins can insert projects"
on public.projects for insert to authenticated
with check (true);

drop policy if exists "Authenticated admins can update projects" on public.projects;
create policy "Authenticated admins can update projects"
on public.projects for update to authenticated
using (true) with check (true);

drop policy if exists "Authenticated admins can delete projects" on public.projects;
create policy "Authenticated admins can delete projects"
on public.projects for delete to authenticated
using (true);

-- Public visitors can read project images. Authenticated admins can upload images.
drop policy if exists "Public can view project images" on storage.objects;
create policy "Public can view project images"
on storage.objects for select
using (bucket_id = 'project-images');

drop policy if exists "Authenticated users can upload project images" on storage.objects;
create policy "Authenticated users can upload project images"
on storage.objects for insert to authenticated
with check (bucket_id = 'project-images');

drop policy if exists "Authenticated users can update project images" on storage.objects;
create policy "Authenticated users can update project images"
on storage.objects for update to authenticated
using (bucket_id = 'project-images') with check (bucket_id = 'project-images');

drop policy if exists "Authenticated users can delete project images" on storage.objects;
create policy "Authenticated users can delete project images"
on storage.objects for delete to authenticated
using (bucket_id = 'project-images');
