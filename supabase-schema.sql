-- ============================================================================
-- Asheem Malek — Personal Portfolio CMS
-- Supabase database schema (Database + Auth + Storage + RLS)
--
-- How to use:
--   1. Create a Supabase project and an Auth user (Authentication > Users).
--   2. Run this entire file once in the Supabase SQL Editor.
--   3. Grant the Auth user administrator rights:
--        insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');
--   4. Configure assets/js/supabase/config.js with the project URL + anon key.
--
-- The script is idempotent: it can be re-run safely on the same project.
-- Never put a service_role or secret key in the frontend or in this repository.
-- ============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 1. Administrator allow-list
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- SECURITY DEFINER helper avoids recursive RLS policies on admin_users.
create or replace function public.is_portfolio_admin()
returns boolean language sql stable security definer
set search_path = public
as $$ select exists (select 1 from public.admin_users where user_id = auth.uid()); $$;

revoke all on function public.is_portfolio_admin() from public;
grant execute on function public.is_portfolio_admin() to anon, authenticated;

-- Helper used by Storage policies.
create or replace function public.is_admin_bucket(bucketid text)
returns boolean language sql stable security definer
set search_path = public
as $$
  select public.is_portfolio_admin()
    and bucketid in ('profile', 'projects', 'certificates', 'resumes', 'articles');
$$;

revoke all on function public.is_admin_bucket(text) from public;
grant execute on function public.is_admin_bucket(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Content tables
-- ---------------------------------------------------------------------------

-- Single-row profile (id is always true).
create table if not exists public.profiles (
  id boolean primary key default true check (id = true),
  full_name text not null default 'Asheem Malek',
  title_en text not null default '',
  title_ar text not null default '',
  tagline_en text not null default '',
  tagline_ar text not null default '',
  bio_short_en text not null default '',
  bio_short_ar text not null default '',
  bio_en text not null default '',
  bio_ar text not null default '',
  location_en text not null default '',
  location_ar text not null default '',
  email text not null default '',
  phone text not null default '',
  github_url text not null default '',
  linkedin_url text not null default '',
  website_url text not null default '',
  photo_url text not null default '',
  photo_path text not null default '',
  photo_original_url text not null default '',
  photo_original_path text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.profiles (id) values (true) on conflict (id) do nothing;

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution_en text not null default '',
  institution_ar text not null default '',
  faculty_en text not null default '',
  faculty_ar text not null default '',
  field_en text not null default '',
  field_ar text not null default '',
  degree_en text not null default '',
  degree_ar text not null default '',
  start_year integer,
  end_year integer,
  grade_en text not null default '',
  grade_ar text not null default '',
  gpa text not null default '',
  description_en text not null default '',
  description_ar text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.experiences (
  id uuid primary key default gen_random_uuid(),
  title_en text not null default '',
  title_ar text not null default '',
  org_en text not null default '',
  org_ar text not null default '',
  location_en text not null default '',
  location_ar text not null default '',
  start_date date,
  end_date date,
  date_label_en text not null default '',
  date_label_ar text not null default '',
  is_current boolean not null default false,
  description_en text not null default '',
  description_ar text not null default '',
  skills text[] not null default '{}',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.skills (
  id uuid primary key default gen_random_uuid(),
  name_en text not null default '',
  name_ar text not null default '',
  category text not null default '',
  level text not null default '',
  icon text not null default '',
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null,
  title_ar text not null default '',
  summary_en text not null default '',
  summary_ar text not null default '',
  description_en text not null default '',
  description_ar text not null default '',
  technologies text[] not null default '{}',
  category text not null default '',
  github_url text not null default '',
  demo_url text not null default '',
  project_date date,
  status text not null default 'completed' check (status in ('completed', 'in_progress')),
  is_published boolean not null default true,
  cover_image_url text not null default '',
  cover_image_path text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.project_images (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  image_url text not null default '',
  image_path text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists project_images_project_idx
  on public.project_images (project_id, sort_order);

create table if not exists public.certificates (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_ar text not null default '',
  issuer_en text not null default '',
  issuer_ar text not null default '',
  issue_date date,
  date_label_en text not null default '',
  date_label_ar text not null default '',
  summary_en text not null default '',
  summary_ar text not null default '',
  credential_id text not null default '',
  verify_url text not null default '',
  category text not null default '',
  file_url text not null default '',
  file_path text not null default '',
  file_type text not null default '',
  file_name text not null default '',
  file_size bigint not null default 0,
  is_published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One CV per language. Uploading a new file replaces the active record.
create table if not exists public.resumes (
  id uuid primary key default gen_random_uuid(),
  language text not null check (language in ('ar', 'en')),
  file_url text not null,
  file_path text not null default '',
  file_name text not null default '',
  file_type text not null default '',
  file_size bigint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (language)
);

create table if not exists public.articles (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title_en text not null,
  title_ar text not null default '',
  excerpt_en text not null default '',
  excerpt_ar text not null default '',
  content_en text not null default '',
  content_ar text not null default '',
  cover_url text not null default '',
  cover_path text not null default '',
  category_key text not null default '',
  category_en text not null default '',
  category_ar text not null default '',
  tags text[] not null default '{}',
  is_published boolean not null default false,
  published_at date,
  meta_title_en text not null default '',
  meta_title_ar text not null default '',
  meta_description_en text not null default '',
  meta_description_ar text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id boolean primary key default true check (id = true),
  site_title text not null default '',
  site_description text not null default '',
  site_title_en text not null default '',
  site_title_ar text not null default '',
  site_description_en text not null default '',
  site_description_ar text not null default '',
  contact_email text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (true) on conflict (id) do nothing;

-- Columns added after the first release (safe to re-run on existing projects).
alter table public.profiles add column if not exists photo_original_url text not null default '';
alter table public.profiles add column if not exists photo_original_path text not null default '';
alter table public.profiles add column if not exists created_at timestamptz not null default now();
alter table public.profiles add column if not exists updated_at timestamptz not null default now();
alter table public.project_images add column if not exists updated_at timestamptz not null default now();
alter table public.experiences add column if not exists date_label_en text not null default '';
alter table public.experiences add column if not exists date_label_ar text not null default '';
alter table public.certificates add column if not exists date_label_en text not null default '';
alter table public.certificates add column if not exists date_label_ar text not null default '';
alter table public.resumes add column if not exists file_type text not null default '';
alter table public.resumes add column if not exists file_size bigint not null default 0;
alter table public.resumes add column if not exists created_at timestamptz not null default now();
alter table public.resumes add column if not exists updated_at timestamptz not null default now();
alter table public.certificates add column if not exists file_size bigint not null default 0;
alter table public.site_settings add column if not exists created_at timestamptz not null default now();
alter table public.site_settings add column if not exists updated_at timestamptz not null default now();
alter table public.site_settings add column if not exists site_title_en text not null default '';
alter table public.site_settings add column if not exists site_title_ar text not null default '';
alter table public.site_settings add column if not exists site_description_en text not null default '';
alter table public.site_settings add column if not exists site_description_ar text not null default '';

-- Indexes for the repeated public/admin queries.
create index if not exists projects_published_order_idx on public.projects (is_published, sort_order);
create index if not exists certificates_published_order_idx on public.certificates (is_published, sort_order);
create index if not exists education_published_order_idx on public.education (is_published, sort_order);
create index if not exists experiences_published_order_idx on public.experiences (is_published, sort_order);
create index if not exists skills_published_order_idx on public.skills (is_published, sort_order);
create index if not exists articles_published_date_idx on public.articles (is_published, published_at);

-- ---------------------------------------------------------------------------
-- 3. Automatic updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql
as $$ begin new.updated_at := now(); return new; end; $$;

do $$
declare t text;
begin
  foreach t in array array[
    'profiles', 'education', 'experiences', 'skills', 'projects', 'project_images',
    'certificates', 'resumes', 'articles', 'site_settings'
  ] loop
    execute format('drop trigger if exists set_updated_at_on_%s on public.%s', t, t);
    execute format(
      'create trigger set_updated_at_on_%s before update on public.%s
       for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- 4. Row Level Security
-- ---------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.profiles enable row level security;
alter table public.education enable row level security;
alter table public.experiences enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.project_images enable row level security;
alter table public.certificates enable row level security;
alter table public.resumes enable row level security;
alter table public.articles enable row level security;
alter table public.site_settings enable row level security;

-- Admin identity is private; a user may only see their own row.
drop policy if exists "Admins can read admin list" on public.admin_users;
create policy "Admins can read admin list" on public.admin_users
  for select to authenticated using (user_id = auth.uid());

-- Profile ------------------------------------------------------------------
drop policy if exists "Public can read profile" on public.profiles;
create policy "Public can read profile" on public.profiles
  for select to anon, authenticated using (true);

drop policy if exists "Admins manage profile" on public.profiles;
create policy "Admins manage profile" on public.profiles
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Education ----------------------------------------------------------------
drop policy if exists "Public read published education" on public.education;
create policy "Public read published education" on public.education
  for select to anon, authenticated using (is_published = true);

drop policy if exists "Admins manage education" on public.education;
create policy "Admins manage education" on public.education
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Experience --------------------------------------------------------------
drop policy if exists "Public read published experiences" on public.experiences;
create policy "Public read published experiences" on public.experiences
  for select to anon, authenticated using (is_published = true);

drop policy if exists "Admins manage experiences" on public.experiences;
create policy "Admins manage experiences" on public.experiences
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Skills -------------------------------------------------------------------
drop policy if exists "Public read published skills" on public.skills;
create policy "Public read published skills" on public.skills
  for select to anon, authenticated using (is_published = true);

drop policy if exists "Admins manage skills" on public.skills;
create policy "Admins manage skills" on public.skills
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Projects -----------------------------------------------------------------
drop policy if exists "Public read published projects" on public.projects;
create policy "Public read published projects" on public.projects
  for select to anon, authenticated using (is_published = true);

drop policy if exists "Admins manage projects" on public.projects;
create policy "Admins manage projects" on public.projects
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

drop policy if exists "Public read published project images" on public.project_images;
create policy "Public read published project images" on public.project_images
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.projects p
      where p.id = project_id and p.is_published = true
    )
  );

drop policy if exists "Admins manage project images" on public.project_images;
create policy "Admins manage project images" on public.project_images
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Certificates -------------------------------------------------------------
drop policy if exists "Public read published certificates" on public.certificates;
create policy "Public read published certificates" on public.certificates
  for select to anon, authenticated using (is_published = true);

drop policy if exists "Admins manage certificates" on public.certificates;
create policy "Admins manage certificates" on public.certificates
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Resumes ------------------------------------------------------------------
drop policy if exists "Public read resumes" on public.resumes;
create policy "Public read resumes" on public.resumes
  for select to anon, authenticated using (true);

drop policy if exists "Admins manage resumes" on public.resumes;
create policy "Admins manage resumes" on public.resumes
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Articles -----------------------------------------------------------------
drop policy if exists "Public read published articles" on public.articles;
create policy "Public read published articles" on public.articles
  for select to anon, authenticated using (is_published = true);

drop policy if exists "Admins manage articles" on public.articles;
create policy "Admins manage articles" on public.articles
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- Site settings ------------------------------------------------------------
drop policy if exists "Public read site settings" on public.site_settings;
create policy "Public read site settings" on public.site_settings
  for select to anon, authenticated using (true);

drop policy if exists "Admins manage site settings" on public.site_settings;
create policy "Admins manage site settings" on public.site_settings
  for all to authenticated
  using (public.is_portfolio_admin()) with check (public.is_portfolio_admin());

-- ---------------------------------------------------------------------------
-- 5. Storage buckets and policies
-- ---------------------------------------------------------------------------
-- Private buckets are required: a public bucket bypasses object RLS for its
-- public URL. The browser therefore uses short-lived signed URLs. This
-- function checks the owning row's publication state instead of trusting a
-- filename or a user-supplied URL.
create or replace function public.is_public_storage_object(bucketid text, object_path text)
returns boolean language sql stable security definer
set search_path = public, storage
as $$
  select case bucketid
    when 'profile' then exists (
      select 1 from public.profiles where photo_path = object_path
    )
    when 'resumes' then exists (
      select 1 from public.resumes where file_path = object_path
    )
    when 'projects' then exists (
      select 1 from public.projects
      where is_published = true and cover_image_path = object_path
    ) or exists (
      select 1 from public.project_images i
      join public.projects p on p.id = i.project_id
      where p.is_published = true and i.image_path = object_path
    )
    when 'certificates' then exists (
      select 1 from public.certificates
      where is_published = true and file_path = object_path
    )
    when 'articles' then exists (
      select 1 from public.articles
      where is_published = true and cover_path = object_path
    )
    else false
  end;
$$;

revoke all on function public.is_public_storage_object(text, text) from public;
grant execute on function public.is_public_storage_object(text, text) to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('profile',      'profile',      false, 15728640, array['image/jpeg', 'image/png', 'image/webp']),
  ('projects',     'projects',     false, 15728640, array['image/jpeg', 'image/png', 'image/webp']),
  ('certificates', 'certificates', false, 15728640, array['image/jpeg', 'image/png', 'image/webp', 'application/pdf']),
  ('resumes',      'resumes',      false, 15728640, array['application/pdf']),
  ('articles',     'articles',     false, 15728640, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public read media" on storage.objects;
drop policy if exists "Public read published media" on storage.objects;
create policy "Public read published media" on storage.objects
  for select to anon, authenticated
  using (public.is_public_storage_object(bucket_id, name));

drop policy if exists "Admins read media" on storage.objects;
create policy "Admins read media" on storage.objects
  for select to authenticated
  using (public.is_admin_bucket(bucket_id));

drop policy if exists "Admins insert media" on storage.objects;
create policy "Admins insert media" on storage.objects
  for insert to authenticated
  with check (public.is_admin_bucket(bucket_id));

drop policy if exists "Admins update media" on storage.objects;
create policy "Admins update media" on storage.objects
  for update to authenticated
  using (public.is_admin_bucket(bucket_id))
  with check (public.is_admin_bucket(bucket_id));

drop policy if exists "Admins delete media" on storage.objects;
create policy "Admins delete media" on storage.objects
  for delete to authenticated
  using (public.is_admin_bucket(bucket_id));

-- ============================================================================
-- 6. Next step: create your administrator
-- ============================================================================
-- After creating the Auth user in Supabase (Authentication > Users), run:
--
--   insert into public.admin_users (user_id) values ('YOUR-AUTH-USER-UUID');
--
-- See SUPABASE-SETUP.md for the full setup checklist.
-- ============================================================================
