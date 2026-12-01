-- One-time setup for the optional image-contribution feature.
-- Paste into Supabase: SQL Editor > New query > Run.
-- Visitors (the public "anon" role) can only ADD rows and images. They cannot list,
-- read, change or delete anything. Only signed-in project admins can see contributions.

create table if not exists public.contributions (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  batch_id text not null,
  image_path text not null,
  original_filename text,
  model_result text check (model_result in ('fertile','infertile')),
  model_fertile_probability real,
  expert_label text check (expert_label in ('fertile','infertile','unclear')),
  species text not null,
  strain text,
  age_value real, age_unit text,
  origin text,
  generation text,
  setting text not null check (setting in ('lab','field','mixed')),
  compound text,
  dose_value text, dose_unit text,
  exposure_value real, exposure_unit text,
  days_to_dissection real,
  notes text,
  contributor_name text,
  institution text,
  email text,
  consent boolean not null check (consent),
  consent_text_version text not null,
  model_version text,
  constraint text_lengths check (
    length(coalesce(species,'')) <= 200 and length(coalesce(strain,'')) <= 200 and
    length(coalesce(origin,'')) <= 300 and length(coalesce(notes,'')) <= 4000 and
    length(coalesce(contributor_name,'')) <= 200 and length(coalesce(institution,'')) <= 300 and
    length(coalesce(email,'')) <= 320)
);

alter table public.contributions enable row level security;

-- Needed when "Grant API access to new tables automatically" is off.
grant usage on schema public to anon;
grant insert on public.contributions to anon;

drop policy if exists "anon can add contributions" on public.contributions;
create policy "anon can add contributions" on public.contributions
  for insert to anon with check (consent);

-- Private image bucket: 15 MB per file, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('contributions', 'contributions', false, 15728640,
        array['image/jpeg','image/png','image/tiff','image/bmp','image/webp','image/gif'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "anon can upload contribution images" on storage.objects;
create policy "anon can upload contribution images" on storage.objects
  for insert to anon with check (bucket_id = 'contributions');
