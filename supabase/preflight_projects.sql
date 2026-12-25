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
rollback;
