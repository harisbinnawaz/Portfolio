-- Apply once after reviewing policies and assigning the administrator claim.
begin;
create function public.portfolio_admin() returns boolean
language sql stable set search_path = '' as $$
 select coalesce(auth.jwt()->'app_metadata'->'portfolio_admin' = 'true'::jsonb,false)
$$;

alter table public.mechanics_videos
 add column slug text,
 add column published boolean not null default false,
 add column details jsonb not null default '{}' check(jsonb_typeof(details)='object'),
 alter column thumbnail_url set default '',
 alter column video_url set default '',
 alter column description set default '',
 alter column category set default '';
-- Legacy items require editorial review before becoming public.
update public.mechanics_videos set slug='project-'||id;
alter table public.mechanics_videos alter column slug set not null,
 add constraint project_slug unique(slug),
 add constraint valid_slug check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(slug)<=100);

drop policy "Public read mechanics_videos" on public.mechanics_videos;
drop policy "Authenticated full access mechanics_videos" on public.mechanics_videos;
create policy "Published projects" on public.mechanics_videos for select using(published);
create policy "Manage projects" on public.mechanics_videos for all to authenticated
 using(public.portfolio_admin()) with check(public.portfolio_admin());
create policy "Protect drafts" on public.mechanics_videos as restrictive for select
 using(published or public.portfolio_admin());
-- Row-level policies do not govern TRUNCATE, TRIGGER or REFERENCES.
-- Keep the singleton profile update-only and anonymous access read-only.
revoke all privileges on public.experience, public.mechanics_videos,
 public.technical_skills, public.technical_categories, public.achievements,
 public.portfolio_profile, public.site_settings from anon, authenticated;
grant select on public.experience, public.mechanics_videos,
 public.technical_skills, public.technical_categories, public.achievements,
 public.portfolio_profile, public.site_settings to anon, authenticated;
grant insert, update, delete on public.experience, public.mechanics_videos,
 public.technical_skills, public.technical_categories, public.achievements,
 public.site_settings to authenticated;
grant update on public.portfolio_profile to authenticated;

-- Restrictive policies also cover existing permissive authenticated policies.
do $$
declare t text;
begin
 foreach t in array array['experience','mechanics_videos','technical_skills','technical_categories','achievements','portfolio_profile','site_settings'] loop
 execute format('create policy admin_insert on public.%I as restrictive for insert with check(public.portfolio_admin())',t);
 execute format('create policy admin_update on public.%I as restrictive for update using(public.portfolio_admin()) with check(public.portfolio_admin())',t);
 execute format('create policy admin_delete on public.%I as restrictive for delete using(public.portfolio_admin())',t);
 end loop;
end $$;

insert into storage.buckets(id,name,public,allowed_mime_types)
 values('project-media','project-media',false,array['image/jpeg','image/png','image/webp','video/mp4','application/pdf']);
create policy project_upload on storage.objects for insert to authenticated
 with check(bucket_id='project-media' and public.portfolio_admin());
-- A restrictive policy prevents an older broad read policy from exposing drafts.
create policy project_read on storage.objects for select using(bucket_id='project-media');
create policy protect_project_files on storage.objects as restrictive for select
 using(bucket_id <> 'project-media' or
 (public.portfolio_admin() or exists(select 1 from public.mechanics_videos p where p.published
 and p.details->'media' @> jsonb_build_array(jsonb_build_object('path',storage.objects.name)))));
-- All new objects use immutable random names. No client-side overwrite/delete.
do $$
declare guard text := $policy$bucket_id not in ('branding','thumbnails','videos','certificates','project-media') or public.portfolio_admin()$policy$;
begin
 execute 'create policy cms_insert on storage.objects as restrictive for insert with check ('||guard||')';
 execute 'create policy cms_update on storage.objects as restrictive for update using ('||guard||') with check ('||guard||')';
 execute 'create policy cms_delete on storage.objects as restrictive for delete using ('||guard||')';
end $$;
create policy project_immutable_update on storage.objects as restrictive for update
 using(bucket_id <> 'project-media') with check(bucket_id <> 'project-media');
create policy project_immutable_delete on storage.objects as restrictive for delete
 using(bucket_id <> 'project-media');
commit;
