-- The foundation pays every founder once, after sign-up.
alter table player add column granted_at timestamptz;
