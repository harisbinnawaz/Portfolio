-- Run in a disposable test database after 003, as the local database owner.
begin;
do $$
declare t text;
begin
 foreach t in array array['experience','mechanics_videos','technical_skills',
 'technical_categories','achievements','portfolio_profile','site_settings'] loop
  if has_table_privilege('anon','public.'||t,'INSERT,UPDATE,DELETE,TRUNCATE,TRIGGER,REFERENCES')
     or has_table_privilege('authenticated','public.'||t,'TRUNCATE,TRIGGER,REFERENCES') then
   raise exception 'Excess privileges on %',t;
  end if;
 end loop;
end $$;
-- Verify restrictive guards even when older bucket policies allow access.
create policy qa_broad_read on storage.objects for select using(true);
create policy qa_old_writes on storage.objects for all to authenticated using(true) with check(true);
grant select,insert,update,delete on storage.objects to authenticated;
grant select on storage.objects to anon;
insert into public.mechanics_videos(title,slug,details)
values ('Privacy test','draft-qa','{"media":[{"path":"qa.png"}]}');
insert into storage.objects(bucket_id,name) values ('project-media','qa.png');
set local role anon;
do $$ begin
 if exists(select from public.mechanics_videos where slug='draft-qa')
 or exists(select from storage.objects where name='qa.png') then raise exception 'Anonymous draft read'; end if;
end $$;
reset role;
set local role authenticated;
do $$ begin
 if exists(select from public.mechanics_videos where slug='draft-qa') then raise exception 'Non-admin draft read'; end if;
 if exists(select from storage.objects where name='qa.png') then raise exception 'Non-admin draft file'; end if;
 begin
 insert into storage.objects(bucket_id,name) values('project-media','forbidden.png');
 raise exception 'Non-admin upload';
 exception when insufficient_privilege then null; end;
 begin
 insert into public.mechanics_videos(title,slug) values ('Not allowed','not-allowed');
 raise exception 'Non-admin write';
 exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claims','{"app_metadata":{"portfolio_admin":true}}',true);
do $$ begin
 insert into storage.objects(bucket_id,name) values('project-media','new.png');
 update storage.objects set name='changed.png' where name='new.png';
 if found then raise exception 'Overwrote immutable file';end if;
 delete from storage.objects where name='new.png';
 if found then raise exception 'Deleted immutable file';end if;
 update public.mechanics_videos set published=true where slug='draft-qa';
 if not found then raise exception 'Admin publish failed'; end if;
end $$;
reset role;
select set_config('request.jwt.claims','{}',true);
set local role anon;
do $$ begin
 if not exists(select from public.mechanics_videos where slug='draft-qa')
 or not exists(select from storage.objects where name='qa.png') then raise exception 'Published content missing'; end if;
end $$;
reset role;
update public.mechanics_videos set published=false where slug='draft-qa';
set local role anon;
do $$ begin
 if exists(select from public.mechanics_videos where slug='draft-qa')
 or exists(select from storage.objects where name='qa.png') then raise exception 'Unpublish failed'; end if;
end $$;
rollback;
