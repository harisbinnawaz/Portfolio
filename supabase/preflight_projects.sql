-- Read-only. Review with the owner before scheduling migration 003.
begin read only;
select table_name,column_name,data_type,is_nullable
 from information_schema.columns
 where table_schema='public' and table_name in
 ('mechanics_videos','experience','technical_categories','technical_skills','site_settings','portfolio_profile','achievements')
 order by table_name,ordinal_position;
select schemaname,tablename,policyname,permissive,roles,cmd,qual,with_check
 from pg_policies where schemaname='public' or (schemaname='storage' and tablename='objects');
select id,public,allowed_mime_types from storage.buckets;
select count(*) as legacy_projects from public.mechanics_videos;
select count(*) as assigned_admins from auth.users
 where raw_app_meta_data->'portfolio_admin'='true'::jsonb;
select n.nspname,c.relname,c.relrowsecurity,c.relforcerowsecurity
 from pg_class c join pg_namespace n on n.oid=c.relnamespace
 where n.nspname in ('public','storage') and c.relkind='r';
-- Query effective privileges even when the inspection role is not the grantor.
select n.nspname as schema_name, c.relname, r.rolname,
 array(select priv from unnest(array['SELECT','INSERT','UPDATE','DELETE',
 'TRUNCATE','TRIGGER','REFERENCES']) as priv
 where has_table_privilege(r.oid,c.oid,priv)) as rights
 from pg_class c join pg_namespace n on c.relnamespace=n.oid
 cross join pg_roles r
 where (n.nspname='public' or (n.nspname='storage' and c.relname in ('objects','buckets')))
 and c.relkind='r' and r.rolname in ('anon','authenticated') order by 1,2,3;
select to_regprocedure('public.portfolio_admin()') as existing_admin_function;
select (select count(*) from public.portfolio_profile) profiles,
 (select count(*) from public.experience) experience_rows,
 (select count(*) from public.technical_categories) categories,
 (select count(*) from public.technical_skills) skills,
 (select count(*) from public.achievements) awards;
select bucket_id,count(*) as objects from storage.objects group by bucket_id;
rollback;
