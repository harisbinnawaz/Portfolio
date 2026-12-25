-- Run in a disposable test database after 003, as the local database owner.
begin;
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
 begin
 insert into public.mechanics_videos(title,slug) values ('Not allowed','not-allowed');
 raise exception 'Non-admin write';
 exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claims','{"app_metadata":{"portfolio_admin":true}}',true);
do $$ begin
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
