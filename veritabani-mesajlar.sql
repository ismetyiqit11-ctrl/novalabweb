-- Teklif formu mesajları, mesaj fotoğrafları ve panelden yüklenen video/görseller için bölümler.
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 80),
  contact text not null check (char_length(contact) between 3 and 120),
  kind text not null check (kind in ('tasarim','baski','uygulama','diger')),
  body text not null check (char_length(body) between 5 and 2000),
  is_read boolean not null default false
);
create index messages_created_at_idx on public.messages (created_at desc);
alter table public.messages enable row level security;
revoke all on public.messages from anon, authenticated;
grant select, update (is_read), delete on public.messages to authenticated;
create policy "admin read messages" on public.messages for select to authenticated using ((select private.is_admin()));
create policy "admin update messages" on public.messages for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin delete messages" on public.messages for delete to authenticated using ((select private.is_admin()));

-- Kötüye kullanım sınırı: IP'nin kendisi değil özeti tutulur, 1 gün sonra silinir.
create table private.message_log (at timestamptz not null default now(), ip text not null);
create index message_log_idx on private.message_log (ip, at);
alter table private.message_log enable row level security;
revoke all on private.message_log from anon, authenticated;

create function public.message_send(p_name text, p_contact text, p_kind text, p_body text) returns uuid
language plpgsql security definer set search_path to '' as $$
declare h text; v uuid;
begin
  h := md5('nova-lab:' || coalesce(split_part(current_setting('request.headers', true)::json->>'x-forwarded-for', ',', 1), '-'));
  delete from private.message_log where at < now() - interval '1 day';
  if (select count(*) from private.message_log where ip = h and at > now() - interval '1 hour') >= 5
     or (select count(*) from private.message_log where at > now() - interval '1 hour') >= 60 then
    raise exception 'too_many';
  end if;
  insert into public.messages (name, contact, kind, body)
  values (btrim(p_name), btrim(p_contact), p_kind, btrim(p_body)) returning id into v;
  insert into private.message_log (ip) values (h);
  return v;
end $$;
revoke all on function public.message_send(text,text,text,text) from public;
grant execute on function public.message_send(text,text,text,text) to anon, authenticated;

-- Mesaja eklenen fotoğraflar: gizli depo, mesajdan sonra 10 dakika içinde en fazla 3 dosya.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('message-images','message-images', false, 4194304, '{image/jpeg}'),
       ('site-media','site-media', true, 52428800, '{image/jpeg,image/png,image/webp,video/mp4,video/webm}')
on conflict (id) do nothing;

create function private.message_upload_ok(p text) returns boolean
language sql stable security definer set search_path to '' as $$
  select p ~ '^[0-9a-f-]{36}/[1-3]\.jpg$'
    and exists (select 1 from public.messages m where m.id::text = split_part(p,'/',1) and m.created_at > now() - interval '10 minutes')
    and (select count(*) from storage.objects o where o.bucket_id = 'message-images' and o.name like split_part(p,'/',1) || '/%') < 3
$$;
grant execute on function private.message_upload_ok(text) to anon, authenticated;
create policy "visitor add message images" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'message-images' and private.message_upload_ok(name));
create policy "admin manage message images" on storage.objects for all to authenticated
  using (bucket_id = 'message-images' and private.is_admin()) with check (bucket_id = 'message-images' and private.is_admin());
create policy "admin manage site media" on storage.objects for all to authenticated
  using (bucket_id = 'site-media' and private.is_admin()) with check (bucket_id = 'site-media' and private.is_admin());
