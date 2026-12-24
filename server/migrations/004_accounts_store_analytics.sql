-- Accounts, purchases and the numbers behind the dashboard.
-- "Player 1042" on the dashboard. Nothing else in there says who somebody is.
alter table player add column no int generated always as identity (start with 1001) unique, add column signed_at timestamptz, add column signed_with text, add column adult_at timestamptz, add column staff boolean not null default false, add column kept_rounds numeric not null default 0 check (kept_rounds >= 0);
-- email: the address in small letters. x: X's own number for the account. label is what the settings page shows.
alter table identity add column label text, add column seen_at timestamptz not null default now();
create index on identity (player_id);
create table login_code (email text primary key, code_hash text not null, tries int not null default 0, sent int not null default 1, sent_at timestamptz not null default now(), expires_at timestamptz not null);
-- Two companies, one account: the player picks which one goes on.
create table merge_ticket (key_hash text primary key, guest_id uuid not null references player on delete cascade, player_id uuid not null references player on delete cascade, provider text not null, expires_at timestamptz not null);
-- Orders. The amount of game cash is fixed before the payment.
alter table purchase add column cash int not null default 0, add column rounds numeric not null default 0, add column country text, add column intent_id text, add column session_url text, add column reversed numeric not null default 0, add column taken numeric not null default 0, add column why text, add column paid_at timestamptz, add column updated_at timestamptz not null default now(), add column expires_at timestamptz;
create index on purchase (player_id, created_at desc); create index on purchase (status, created_at); create index on purchase (intent_id);
create table stripe_event (id text primary key, type text not null, at timestamptz not null default now());
-- Two boards: Bootstrapped without a cent of bought cash, Open for everybody.
alter table finish_result add column paid boolean not null default false;
alter table finish_result drop constraint finish_result_pkey, add primary key (player_id, season, paid);
-- One row per visit, kept up to date while records arrive, so the dashboard never has to count them.
create table visit (sid text primary key, player_id uuid references player on delete cascade, first_at timestamptz not null, last_at timestamptz not null, active_ms bigint not null default 0, records int not null default 0, device text, source text, screen text, founding int not null default 0);
create index on visit (player_id); create index on visit (first_at);
insert into visit (sid, player_id, first_at, last_at, records, founding) select sid, (array_agg(player_id) filter (where player_id is not null))[1], min(at), max(at), count(*), coalesce(max(case when name = 'company_founded' then 7 when name = 'founding_step' then 1 + (data->>'step')::int when name = 'guest_started' then 1 end), 0) from play_event where sid is not null group by sid;
-- Where a company stands, readable without opening its state
alter table company add column step text, add column step_at timestamptz not null default now(), add column wait_until timestamptz, add column paid boolean not null default false;
create index on play_event (player_id, at);
create index on command_log (created_at);
insert into setting (key, value) values ('signin_from', '3'), ('store', 'true') on conflict do nothing;
