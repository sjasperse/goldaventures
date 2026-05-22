create table poll_dates (
  id uuid primary key default gen_random_uuid(),
  trip_id text not null,
  date date not null,
  label text default ''
);

create table poll_responses (
  id uuid primary key default gen_random_uuid(),
  trip_id text not null,
  name text not null,
  selected_dates uuid[] not null,
  created_at timestamptz default now()
);

alter table poll_dates enable row level security;
alter table poll_responses enable row level security;

create policy "public read dates" on poll_dates for select using (true);
create policy "public read responses" on poll_responses for select using (true);
create policy "public insert responses" on poll_responses for insert with check (true);
