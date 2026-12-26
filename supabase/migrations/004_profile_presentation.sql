-- Optional profile presentation fields. Existing profile values stay intact.
begin;
alter table public.portfolio_profile
  add column portrait_url text not null default '' check (portrait_url = '' or portrait_url ~* '^https?://[^[:space:]]+$'),
  add column contact_heading text not null default 'Contact';
commit;
