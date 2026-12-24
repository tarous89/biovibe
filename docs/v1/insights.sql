-- The whole picture in one read-only query. Claude runs it through the Render connector and proposes changes from it.
-- Our own test games are left out. No names, addresses or X profiles. Player numbers only.
with p as (select * from biovibe.player where not staff),
  v as (select * from biovibe.visit where player_id is null or player_id in (select id from p)),
  c as (select * from biovibe.company where player_id in (select id from p)),
  e as (select * from biovibe.play_event where player_id is null or player_id in (select id from p)),
  who as (select distinct on (coalesce(player_id::text, sid)) coalesce(player_id::text, sid) as id, player_id, source, campaign, device from v order by 1, first_at),
  founding as (select coalesce(player_id::text, sid) as id, max(founding) as f from v group by 1),
  arrival as (select w.*, exists (select 1 from c where c.player_id = w.player_id) as founded, coalesce((select max(stage) from c where c.player_id = w.player_id), 0) as stage, p.signed_at is not null as signed,
    exists (select 1 from biovibe.visit x where x.player_id = w.player_id and x.first_at > p.created_at + interval '18 hours') as back, (select sum(active_ms) from v where coalesce(v.player_id::text, v.sid) = w.id) as ms,
    coalesce((select sum(cents) from biovibe.purchase b where b.player_id = w.player_id and b.status = 'paid'), 0) as cents from who w left join p on p.id = w.player_id)
select json_build_object(
  'at', now(), 'first_visit', (select min(first_at) from v),
  'totals', (select json_build_object('visitors', count(*), 'founded', count(*) filter (where founded), 'finished_stage_1', count(*) filter (where stage > 1), 'signed', count(*) filter (where signed), 'back_next_day', count(*) filter (where back), 'median_minutes', round((percentile_cont(.5) within group (order by ms) / 60000)::numeric, 1), 'cents', sum(cents)) from arrival),
  'arrivals', (select json_agg(t) from (select source, campaign, device, count(*) as visitors, count(*) filter (where founded) as founded, count(*) filter (where stage > 1) as finished_stage_1, count(*) filter (where signed) as signed, count(*) filter (where back) as back, sum(cents) as cents from arrival group by 1, 2, 3 order by 4 desc limit 60) t),
  'start_pages', (select json_agg(t) from (select a.page, count(distinct a.sid) as visitors, count(distinct a.sid) filter (where exists (select 1 from e where e.sid = a.sid and e.name = 'start_answer')) as answered, count(distinct a.sid) filter (where exists (select 1 from e where e.sid = a.sid and e.name = 'guest_started')) as started, count(distinct a.sid) filter (where exists (select 1 from e where e.sid = a.sid and e.name = 'company_founded')) as founded from (select sid, data->>'page' as page from e where name = 'landing_opened' and data ? 'page') a group by 1 order by 1) t),
  'founding_reached', (select json_agg(t) from (select f as screen, count(*) as people from founding group by 1 order by 1) t),
  'steps', (select json_agg(t) from (select c.step, count(*) as here, count(*) filter (where p.seen_at < now() - interval '3 days' and (c.wait_until is null or c.wait_until < now() - interval '3 days')) as gone from c join p on p.id = c.player_id where c.closed_at is null and c.ended_at is null group by 1 order by 1) t),
  'choices', (select json_agg(t) from (select data->>'job' as step, data->>'option' as option, max(data->>'label') as label, count(*) as n, count(*) filter (where data->>'ok' in ('1', 'true')) as supported from e where name = 'decided' group by 1, 2 order by 1, 4 desc limit 300) t),
  'screens', (select json_agg(t) from (select data->>'s' as screen, count(distinct sid) as visits, round(sum(least(1800000, (data->>'ms')::numeric)) / count(distinct sid) / 1000, 1) as seconds from e where name = 'screen' group by 1 order by 2 desc limit 60) t),
  'last_screen', (select json_agg(t) from (select coalesce(screen, 'none') as screen, count(*) as visits from v group by 1 order by 2 desc limit 30) t),
  'games', (select json_agg(t) from (select data->>'game' as game, count(*) filter (where name = 'game_opened') as opened, count(*) filter (where name = 'game') as finished, count(*) filter (where name = 'game_left') as left_early, round(avg((data->>'stars')::numeric) filter (where name = 'game'), 2) as stars from e where name in ('game', 'game_opened', 'game_left') and data ? 'game' group by 1 order by 2 desc) t),
  'actions', (select json_agg(t) from (select name, count(*) as n, count(distinct coalesce(player_id::text, sid)) as people from e group by 1 order by 2 desc limit 80) t),
  'store', (select json_agg(t) from (select data->>'from' as opened_from, count(*) as n, count(distinct player_id) as people from e where name = 'store_opened' group by 1 order by 2 desc) t),
  'orders', (select json_agg(t) from (select pack, status, country, count(*) as n, sum(cents) as cents from biovibe.purchase where player_id in (select id from p) group by 1, 2, 3 order by 4 desc) t),
  'results', (select json_agg(t) from (select r.stage, r.result, count(*) as n, round(avg(r.risk), 1) as risk from biovibe.readout r where r.company_id in (select id from c) group by 1, 2 order by 1, 3 desc) t),
  'endings', (select json_agg(t) from (select coalesce(end_kind, 'none') as ending, count(*) as n from c group by 1 order by 2 desc) t),
  'shares', (select json_agg(t) from (select card->>'kind' as kind, card->>'title' as title, count(*) as cards, sum(views) as visits from biovibe.share_card where company_id in (select id from c) group by 1, 2 order by 4 desc, 3 desc limit 30) t),
  'feedback', (select json_agg(t) from (select at::date as day, data->>'laugh' as laugh, data->>'more' as more, data->>'text' as text from e where name = 'feedback' order by at desc limit 30) t),
  'crashes', (select json_agg(t) from (select data->>'why' as why, version, count(*) as n, max(at) as last from e where name = 'crash' group by 1, 2 order by 3 desc limit 20) t)
) as insights
