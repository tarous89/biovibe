-- Salaries and the lease run while nobody plays. Once a day the player is told what that costs, until they are back, the money is gone or two weeks have passed.
-- rate_at: when the next one is due. Empty as long as nothing runs. rates: how many were sent since the player last did something.
alter table company add column rate_at timestamptz, add column rates int not null default 0;
create index on company (rate_at) where closed_at is null and ended_at is null and rate_at is not null;
-- Waits and prices changed with this version, so the times start again (docs/v1/TEAMS.md, rankings). Older results stay stored under season 1.
update setting set value = '2' where key = 'season' and value = '1';
