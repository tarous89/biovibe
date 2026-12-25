-- The competition landscape: ten companies for each disease. The game's own fill the seats that players leave free.
create table rival (disease text not null, seat int not null, company text not null, founder text not null, drug text not null, stage int not null check (stage between 1 and 9), part real not null, primary key (disease, seat));
-- How far a program is inside its stage, and since when it is there. Players in the same place are ordered by who came first.
alter table program add column part real, add column stage_at timestamptz not null default now();
update program set stage_at = created_at;
-- landscape: the player's own switch. told_at: when they saw that others can see them. Nobody is shown before that.
alter table player add column landscape boolean not null default true, add column told_at timestamptz, add column show_founder boolean not null default false;
-- Like name_ok, for a founder name somebody typed: null is waiting, true is fine, false stays hidden
alter table company add column founder_ok boolean;
