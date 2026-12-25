-- Every company and drug name in a plain spelling, each one once. Names of the game's own companies have no company_id.
create table name_taken (key text primary key, kind text not null check (kind in ('company', 'drug', 'rival')), company_id uuid references company (id) on delete cascade, drug int, at timestamptz not null default now());
create index name_taken_company on name_taken (company_id);
-- Typed names are looked at before other players see them: null is waiting, true is fine, false stays hidden.
alter table company add column name_ok boolean;
