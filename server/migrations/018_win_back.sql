-- Four mails to a player who stays away: after 1, 2, 3 and 7 days, then silence until they are back.
-- rate_at and rates from 017 now count these mails for every running company. said: what they were about, so that nothing is told twice in one absence.
alter table company add column said text[] not null default '{}';
-- news: signed up after the sign-in page said that we write about the company too. Everybody from before keeps the one mail about a finished job.
alter table player add column news boolean not null default false;
