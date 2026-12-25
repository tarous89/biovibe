-- The owner's decision of 25 December 2026: one single mail to the players who left an address before the job mail existed and then dropped.
-- Only those whose job is finished. due_at was not kept before migration 008, so it is taken from wait_until; it is never before they were last here.
with old as (select p.id, p.seen_at from player p join identity i on i.player_id = p.id and i.provider = 'email' where not p.mail and not p.staff and p.signed_at < '2026-12-25 18:51+00' and p.seen_at < now() - interval '30 minutes'),
  c as (update company set due_at = greatest(coalesce(due_at, wait_until), old.seen_at), nudged_at = null, nudges = 0 from old where company.player_id = old.id and closed_at is null and ended_at is null and wait_until < now() - interval '30 minutes' returning player_id)
update player set mail_once = true where id in (select player_id from c);
