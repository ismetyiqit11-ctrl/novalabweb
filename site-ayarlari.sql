create table if not exists public.site_settings (
  id int primary key check (id = 1),
  data jsonb not null default '{}'
);
alter table public.site_settings enable row level security;
drop policy if exists "Public read settings" on public.site_settings;
create policy "Public read settings" on public.site_settings for select using (true);
drop policy if exists "Admin write settings" on public.site_settings;
create policy "Admin write settings" on public.site_settings for all to authenticated using (true) with check (true);
