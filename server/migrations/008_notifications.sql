-- Notifications. One row per browser that said yes. The player's three switches are kept with it.
create table push_sub (endpoint text primary key, player_id uuid not null references player on delete cascade, p256dh text not null, auth text not null, kinds jsonb not null default '{"job":true,"event":true,"offer":true}', created_at timestamptz not null default now(), sent_at timestamptz, sent int not null default 0);
create index on push_sub (player_id);
-- When the next thing in a company happens by itself, and when its player was last told. Three at most while the player stays away.
alter table company add column due_at timestamptz, add column nudged_at timestamptz, add column nudges int not null default 0;
create index on company (due_at) where closed_at is null and ended_at is null and due_at is not null;
