alter table public.myth_stories
  add column if not exists hidden boolean not null default false;

notify pgrst, 'reload schema';
