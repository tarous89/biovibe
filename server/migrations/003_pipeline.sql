-- A company can own several drugs (assets), and every drug can be developed for several diseases (programs), all at the same time.
create table asset (
  id uuid primary key default gen_random_uuid(), company_id uuid not null references company on delete cascade, no int not null check (no > 0),
  name text not null, technology text not null, target text, backup boolean not null default false,
  status text not null default 'active' check (status in ('active', 'dead', 'sold', 'approved', 'stopped')), created_at timestamptz not null default now(), ended_at timestamptz,
  unique (company_id, no), unique (company_id, name), unique (id, company_id)
);
create table program (
  id uuid primary key default gen_random_uuid(), asset_id uuid not null references asset on delete cascade, no int not null check (no > 0),
  indication text, stage int not null default 1 check (stage between 1 and 10),
  status text not null default 'active' check (status in ('active', 'dead', 'sold', 'approved', 'stopped')), created_at timestamptz not null default now(), ended_at timestamptz,
  unique (asset_id, no), unique (asset_id, indication)
);
create index on asset (status); create index on program (indication, status);
-- Every result belongs to a program, so two programs of one drug can succeed and fail separately.
alter table readout add column program_id uuid references program on delete cascade;
create index on readout (program_id);
create view report_programs as select a.technology, a.target, p.indication, p.status, count(*) as programs, round(avg(p.stage), 1) as stage from program p join asset a on a.id = p.asset_id join company c on c.id = a.company_id where not c.tool group by 1, 2, 3, 4 order by 5 desc;
