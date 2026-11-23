-- =====================================================
--  حائط البصمات | Fingerprint Wall — Supabase setup
--  الصق هذا الكود كاملاً في: SQL Editor ثم اضغط Run
-- =====================================================

-- 1) الجدول
create table if not exists public.fingerprints (
  id          bigint generated always as identity primary key,
  name        text not null check (char_length(trim(name)) between 2 and 30),
  message     text not null default '' check (char_length(message) <= 120),
  created_at  timestamptz not null default now()
);

-- 2) الحماية: تفعيل Row Level Security
alter table public.fingerprints enable row level security;

-- أي زائر يقدر يشوف البصمات
drop policy if exists "Anyone can read prints" on public.fingerprints;
create policy "Anyone can read prints"
  on public.fingerprints for select
  to anon, authenticated
  using (true);

-- أي زائر يقدر يضيف بصمة (بدون روابط)
drop policy if exists "Anyone can add a print" on public.fingerprints;
create policy "Anyone can add a print"
  on public.fingerprints for insert
  to anon, authenticated
  with check (
    char_length(trim(name)) between 2 and 30
    and char_length(message) <= 120
    and (name || ' ' || message) !~* '(https?:|www\.|\.com|\.net)'
  );
-- ملاحظة: ما في policy للتعديل أو الحذف، يعني محدش يقدر يعدّل أو يمسح بصمة غيرك.
-- أنت بتقدر تحذف أي بصمة من Table Editor في لوحة Supabase.

-- 3) حماية من السبام: حد أقصى 10 بصمات بالدقيقة على كل الموقع، ومنع التكرار
create or replace function public.fingerprints_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from public.fingerprints where created_at > now() - interval '1 minute') >= 10 then
    raise exception 'Too many prints, try again later';
  end if;
  if exists (select 1 from public.fingerprints
             where lower(name) = lower(new.name) and message = new.message
               and created_at > now() - interval '1 day') then
    raise exception 'Duplicate print';
  end if;
  new.created_at := now();
  return new;
end $$;

drop trigger if exists fingerprints_guard on public.fingerprints;
create trigger fingerprints_guard
  before insert on public.fingerprints
  for each row execute function public.fingerprints_guard();

-- 4) الصلاحيات
grant select, insert on public.fingerprints to anon, authenticated;
