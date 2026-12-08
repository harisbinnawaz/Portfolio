begin;
create table public.portfolio_profile (
  id integer primary key check (id = 1),
  display_name text not null default '',
  initials text not null default '',
  role text not null default 'Associate Software Engineer at Finz Games',
  intro text not null default 'I build and optimise games for mobile and web using Unity, C# and TypeScript.',
  resume_url text not null default '' check (resume_url = '' or resume_url ~* '^https?://[^[:space:]]+$'),
  degree text not null default 'BS Software Engineering',
  university text not null default 'COMSATS University Islamabad, Lahore Campus',
  cgpa text not null default '',
  github_url text not null default 'https://github.com/harisbinnawaz' check (github_url = '' or github_url ~* '^https?://[^[:space:]]+$'),
  linkedin_url text not null default '' check (linkedin_url = '' or linkedin_url ~* '^https?://[^[:space:]]+$'),
  contact_email text not null default '',
  work_heading text not null default 'Experience',
  mechanics_heading text not null default 'Mechanics & Systems',
  mechanics_intro text not null default '',
  achievements_heading text not null default 'Recognition',
  skills_heading text not null default 'Technical Skills'
);
insert into public.portfolio_profile (id) values (1);
alter table public.portfolio_profile enable row level security;
revoke all on public.portfolio_profile from anon, authenticated;
grant select on public.portfolio_profile to anon, authenticated;
grant update on public.portfolio_profile to authenticated;
create policy "Read public profile" on public.portfolio_profile for select using (true);
create policy "Edit profile" on public.portfolio_profile for update to authenticated
  using (true) with check (id = 1);

update public.site_settings set site_title = 'Engineering Portfolio'
where site_title = '[Your Full Name] — Senior Software & Game Tools Engineer';
update public.site_settings set seo_description = 'Mobile and web game engineering portfolio.'
where seo_description = 'Portfolio of a seasoned Software & Game Tools Engineer specializing in real-time systems and architecture.';
commit;
