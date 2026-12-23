-- Everything lives in its own schema, so tables of an earlier app in the same database stay untouched.
create table player (id uuid primary key default gen_random_uuid(), created_at timestamptz not null default now(), seen_at timestamptz not null default now());
-- One row per browser. Only the hash of the cookie is stored.
create table session (key_hash text primary key, player_id uuid not null references player on delete cascade, created_at timestamptz not null default now(), seen_at timestamptz not null default now());
create index on session (player_id);
create table company (
  id uuid primary key default gen_random_uuid(), player_id uuid not null references player on delete cascade, name text not null, state text not null, secret text not null, content_version text not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), closed_at timestamptz, ended_at timestamptz, end_kind text, years int, stage int not null default 1, drug int not null default 1, tool boolean not null default false);
create index on company (player_id, created_at desc);
-- Every action once. The browser's id makes a repeated request harmless.
create table command_log (company_id uuid not null references company on delete cascade, id text not null, at timestamptz not null, name text not null, args jsonb not null default '{}', error text, got jsonb, created_at timestamptz not null default now(), primary key (company_id, id));
-- Results the server has drawn. The secret behind them never leaves the server.
create table readout (id bigint generated always as identity primary key, company_id uuid not null references company on delete cascade, at timestamptz not null, drug int not null, stage int not null, result text not null, risk int, cards jsonb not null);
create index on readout (company_id);
-- How the game is played. No names, no typed text except the feedback box.
create table play_event (id bigint generated always as identity primary key, at timestamptz not null default now(), player_id uuid references player on delete set null, company_id uuid references company on delete set null, sid text, n int, name text not null, source text not null default 'browser', version text, data jsonb not null default '{}');
create unique index on play_event (sid, n) where sid is not null;
create index on play_event (at); create index on play_event (company_id); create index on play_event (name, at);
create table share_card (code text primary key, company_id uuid not null references company on delete cascade, feed_id int not null, card jsonb not null, created_at timestamptz not null default now(), views int not null default 0, unique (company_id, feed_id));
create table finish_result (player_id uuid not null references player on delete cascade, season int not null, company_id uuid not null references company on delete cascade, alias text not null, ms bigint not null, drugs int not null, tech int not null, face int not null, hidden boolean not null default false, published_at timestamptz not null default now(), primary key (player_id, season));
create index on finish_result (season, ms) where not hidden;
create table handoff (code_hash text primary key, player_id uuid not null references player on delete cascade, expires_at timestamptz not null);
create table setting (key text primary key, value jsonb not null, updated_at timestamptz not null default now());
insert into setting (key, value) values ('season', '1'), ('sharing', 'true'), ('rankings', 'true');
-- Reserved for later: sign-in with X, Google or email, and purchases. Nothing writes here yet.
create table identity (provider text not null, subject text not null, player_id uuid not null references player on delete cascade, created_at timestamptz not null default now(), primary key (provider, subject));
create table purchase (id uuid primary key default gen_random_uuid(), player_id uuid references player on delete set null, company_id uuid references company on delete set null, provider_id text unique, pack text not null, cents int not null, currency text not null, status text not null, created_at timestamptz not null default now());
