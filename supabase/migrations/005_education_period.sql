-- Optional display range. Existing profiles omit the date until it is entered.
alter table public.portfolio_profile
  add column education_period text not null default '';
