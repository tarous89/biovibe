-- One mail when a finished job waits for a player who left an address. Off for everybody who signed up before the sign-in page said so.
-- mail_once: one single mail, although the switch is off.
alter table player add column mail boolean not null default false, add column mail_once boolean not null default false, add column mailed_at timestamptz;
