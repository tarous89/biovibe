-- BioVibe v1 reference DDL. Create in a new private schema, separate from game/schema.sql.
-- PostgreSQL target, portable relational subset for the SQLite contract checks.
-- IDs are opaque application-generated text. Clock values are UTC epoch milliseconds.
-- JSONB contains versioned data validated by the service. No secrets or provider tokens.
CREATE TABLE player (
 id TEXT PRIMARY KEY, auth_subject TEXT UNIQUE, state TEXT NOT NULL CHECK(state IN ('active','closing','closed','merged')),
 created_ms BIGINT NOT NULL, guest_key_hash TEXT UNIQUE, signed_up_ms BIGINT, terms_version TEXT, region TEXT,
 CHECK(state IN ('closed','merged') OR auth_subject IS NOT NULL OR guest_key_hash IS NOT NULL)
);
CREATE TABLE preference (
 player_id TEXT PRIMARY KEY REFERENCES player, revision BIGINT NOT NULL DEFAULT 0,
 options JSONB NOT NULL, extra_analytics TEXT NOT NULL DEFAULT 'on' CHECK(extra_analytics IN ('on','ask','off')), updated_ms BIGINT NOT NULL
);
CREATE TABLE permission_log (
 id TEXT PRIMARY KEY, player_id TEXT NOT NULL REFERENCES player, purpose TEXT NOT NULL,
 policy_version TEXT NOT NULL, allowed BOOLEAN NOT NULL, at_ms BIGINT NOT NULL
);
CREATE TABLE staff_role (
 player_id TEXT REFERENCES player, role TEXT CHECK(role IN ('editor','publisher','support','analyst','finance')),
 PRIMARY KEY(player_id,role)
);
CREATE TABLE audit_log (
 id TEXT PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, subject TEXT NOT NULL,
 before_ref TEXT, after_ref TEXT, reason TEXT NOT NULL, at_ms BIGINT NOT NULL
);
CREATE TABLE draft_item (
 campaign TEXT NOT NULL, kind TEXT NOT NULL, item_key TEXT NOT NULL, sort_order INTEGER NOT NULL,
 revision BIGINT NOT NULL, body JSONB NOT NULL, edited_by TEXT NOT NULL REFERENCES player,
 PRIMARY KEY(campaign,kind,item_key)
);
CREATE TABLE content_release (
 id TEXT PRIMARY KEY, campaign TEXT NOT NULL, schema_version INTEGER NOT NULL,
 engine_version TEXT NOT NULL, digest TEXT NOT NULL, public_bundle JSONB NOT NULL,
 private_rules JSONB NOT NULL, simulation JSONB NOT NULL, created_ms BIGINT NOT NULL, publisher TEXT NOT NULL,
 UNIQUE(campaign,digest), UNIQUE(campaign,id)
);
CREATE TABLE campaign_channel (
 campaign TEXT NOT NULL, channel TEXT NOT NULL, release_id TEXT NOT NULL,
 PRIMARY KEY(campaign,channel), FOREIGN KEY(campaign,release_id) REFERENCES content_release(campaign,id)
);
CREATE TABLE company (
 id TEXT PRIMARY KEY, player_id TEXT NOT NULL REFERENCES player, release_id TEXT NOT NULL REFERENCES content_release,
 name TEXT NOT NULL CHECK(length(name) BETWEEN 2 AND 28),
 status TEXT NOT NULL CHECK(status IN ('active','won','folded','theranope','retired')), founder JSONB NOT NULL,
 revision BIGINT NOT NULL DEFAULT 0, last_tick_ms BIGINT NOT NULL, created_ms BIGINT NOT NULL, ended_ms BIGINT,
 UNIQUE(player_id,id)
);
CREATE UNIQUE INDEX one_live_company ON company(player_id) WHERE status='active';
-- A company can outlive its drug. The name is made from the company name. Every job, round and badge belongs to one asset.
CREATE TABLE asset (
 company_id TEXT NOT NULL REFERENCES company, asset_no INTEGER NOT NULL CHECK(asset_no>0), name TEXT, scenario_set TEXT NOT NULL,
 modality TEXT NOT NULL CHECK(modality IN ('small','antibody','adc','rna','cell','gene')), facts JSONB NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('active','dead','sold','approved')), start_stage INTEGER NOT NULL,
 calendar_months INTEGER NOT NULL DEFAULT 0, cause_event TEXT, started_ms BIGINT NOT NULL, ended_ms BIGINT,
 PRIMARY KEY(company_id,asset_no)
);
-- A company can develop several drugs at once, and one drug for several diseases.
CREATE TABLE program (
 company_id TEXT NOT NULL, asset_no INTEGER NOT NULL, program_no INTEGER NOT NULL CHECK(program_no>0), indication TEXT,
 status TEXT NOT NULL CHECK(status IN ('active','dead','sold','approved')), stage INTEGER NOT NULL DEFAULT 1 CHECK(stage BETWEEN 1 AND 10),
 started_ms BIGINT NOT NULL, ended_ms BIGINT, PRIMARY KEY(company_id,asset_no,program_no), UNIQUE(company_id,asset_no,indication),
 FOREIGN KEY(company_id,asset_no) REFERENCES asset(company_id,asset_no)
);
CREATE TABLE command_log (
 player_id TEXT NOT NULL REFERENCES player, request_id TEXT NOT NULL, company_id TEXT,
 verb TEXT NOT NULL, input_digest TEXT NOT NULL, expected_revision BIGINT, response JSONB NOT NULL,
 at_ms BIGINT NOT NULL, PRIMARY KEY(player_id,request_id),
 FOREIGN KEY(player_id,company_id) REFERENCES company(player_id,id)
);
CREATE TABLE inventory (
 company_id TEXT NOT NULL REFERENCES company, instance TEXT NOT NULL, kind TEXT NOT NULL, item_key TEXT NOT NULL,
 state TEXT NOT NULL, uses_left INTEGER CHECK(uses_left>=0), expires_ms BIGINT, details JSONB NOT NULL,
 PRIMARY KEY(company_id,instance)
);
CREATE TABLE quote (
 company_id TEXT NOT NULL REFERENCES company, id TEXT NOT NULL, revision BIGINT NOT NULL,
 asset_no INTEGER NOT NULL, attempt_no INTEGER NOT NULL DEFAULT 1 CHECK(attempt_no>0),
 stage TEXT NOT NULL, task TEXT NOT NULL, branch TEXT NOT NULL, expires_ms BIGINT NOT NULL,
 PRIMARY KEY(company_id,id), UNIQUE(company_id,id,asset_no,task,attempt_no,stage),
 FOREIGN KEY(company_id,asset_no) REFERENCES asset(company_id,asset_no)
);
-- One row per possible lead: you, provider, expert, AGI and up to three hires.
-- cost and seconds are without agents. breakdown lists cost, seconds and risk for 0 to 5 agents.
CREATE TABLE offer (
 company_id TEXT NOT NULL, quote_id TEXT NOT NULL, slot INTEGER NOT NULL CHECK(slot BETWEEN 0 AND 6),
 executor TEXT NOT NULL, cost BIGINT NOT NULL CHECK(cost>=0), seconds INTEGER NOT NULL CHECK(seconds>0),
 risk_bps INTEGER NOT NULL CHECK(risk_bps BETWEEN 0 AND 10000), breakdown JSONB NOT NULL,
 PRIMARY KEY(company_id,quote_id,slot), UNIQUE(company_id,quote_id,slot,executor),
 FOREIGN KEY(company_id,quote_id) REFERENCES quote(company_id,id),
 FOREIGN KEY(company_id,executor) REFERENCES inventory(company_id,instance)
);
CREATE TABLE job (
 company_id TEXT NOT NULL REFERENCES company, id TEXT NOT NULL, asset_no INTEGER NOT NULL, task TEXT NOT NULL,
 attempt_no INTEGER NOT NULL, stage TEXT NOT NULL,
 quote_id TEXT NOT NULL, slot INTEGER NOT NULL, agents INTEGER NOT NULL DEFAULT 0 CHECK(agents BETWEEN 0 AND 5),
 cost BIGINT NOT NULL DEFAULT 0 CHECK(cost>=0), booked_executor TEXT NOT NULL, executor TEXT NOT NULL,
 status TEXT NOT NULL CHECK(status IN ('running','paused','review','done')),
 roll_bps INTEGER NOT NULL CHECK(roll_bps BETWEEN 0 AND 9999), checkpoint_ms BIGINT,
 started_ms BIGINT NOT NULL, due_ms BIGINT NOT NULL, paused_ms BIGINT, completed_ms BIGINT,
 PRIMARY KEY(company_id,id), UNIQUE(company_id,asset_no,task,attempt_no), UNIQUE(company_id,quote_id),
 FOREIGN KEY(company_id,quote_id,asset_no,task,attempt_no,stage) REFERENCES quote(company_id,id,asset_no,task,attempt_no,stage),
 FOREIGN KEY(company_id,executor) REFERENCES inventory(company_id,instance),
 FOREIGN KEY(company_id,quote_id,slot,booked_executor) REFERENCES offer(company_id,quote_id,slot,executor)
);
CREATE UNIQUE INDEX job_stage ON job(company_id,stage) WHERE status<>'done';
CREATE UNIQUE INDEX job_executor ON job(company_id,executor) WHERE status IN ('running','paused');
CREATE INDEX job_due ON job(due_ms) WHERE status='running';
CREATE INDEX job_check ON job(checkpoint_ms) WHERE status='running';
-- Everyday mishaps only. They delay a job and never stop its clock.
CREATE TABLE incident (
 company_id TEXT NOT NULL, job_id TEXT NOT NULL, checkpoint TEXT NOT NULL, event_key TEXT NOT NULL,
 raised_ms BIGINT NOT NULL, resolution TEXT, resolution_details JSONB, resolved_ms BIGINT, extra_seconds INTEGER CHECK(extra_seconds>=0),
 PRIMARY KEY(company_id,job_id,checkpoint), FOREIGN KEY(company_id,job_id) REFERENCES job(company_id,id)
);
-- One readout per stage attempt. The roll is stored when the last job is booked, never on reveal.
CREATE TABLE readout (
 company_id TEXT NOT NULL, asset_no INTEGER NOT NULL, stage INTEGER NOT NULL, attempt_no INTEGER NOT NULL,
 odds JSONB NOT NULL, roll_bps INTEGER NOT NULL CHECK(roll_bps BETWEEN 0 AND 9999),
 result TEXT NOT NULL CHECK(result IN ('clear','medium','bad','kill')), event_key TEXT, cause TEXT CHECK(cause IN ('biology','decision','shortcut')),
 hype_lost INTEGER NOT NULL DEFAULT 0, reveal_ms BIGINT NOT NULL, seen_ms BIGINT,
 PRIMARY KEY(company_id,asset_no,stage,attempt_no), FOREIGN KEY(company_id,asset_no) REFERENCES asset(company_id,asset_no),
 CHECK(result='clear' OR (event_key IS NOT NULL AND cause IS NOT NULL))
);
CREATE TABLE closet (
 company_id TEXT NOT NULL, asset_no INTEGER NOT NULL, shortcut TEXT NOT NULL, bite_stage INTEGER NOT NULL,
 roll_bps INTEGER NOT NULL CHECK(roll_bps BETWEEN 0 AND 9999),
 state TEXT NOT NULL CHECK(state IN ('open','bitten','disclosed','expired')), taken_ms BIGINT NOT NULL, settled_ms BIGINT,
 PRIMARY KEY(company_id,asset_no,shortcut), FOREIGN KEY(company_id,asset_no) REFERENCES asset(company_id,asset_no)
);
CREATE TABLE attempt (
 company_id TEXT NOT NULL REFERENCES company, id TEXT NOT NULL, asset_no INTEGER NOT NULL, activity TEXT NOT NULL, game_key TEXT NOT NULL,
 stage TEXT NOT NULL, target TEXT CHECK(activity<>'research' OR target IS NOT NULL), cost BIGINT NOT NULL CHECK(cost>=0), state TEXT NOT NULL,
 started_ms BIGINT NOT NULL, finished_ms BIGINT, result JSONB, PRIMARY KEY(company_id,id)
);
CREATE UNIQUE INDEX one_foreground ON attempt(company_id) WHERE state='playing';
CREATE UNIQUE INDEX one_study_fee ON attempt(company_id,asset_no,target) WHERE activity='research';
CREATE TABLE answer (
 company_id TEXT NOT NULL, attempt_id TEXT NOT NULL, turn INTEGER NOT NULL, question_key TEXT NOT NULL,
 option_order JSONB NOT NULL, selected TEXT, correct BOOLEAN, elapsed_ms BIGINT,
 PRIMARY KEY(company_id,attempt_id,turn), FOREIGN KEY(company_id,attempt_id) REFERENCES attempt(company_id,id)
);
CREATE TABLE award (
 company_id TEXT NOT NULL REFERENCES company, asset_no INTEGER NOT NULL, kind TEXT NOT NULL, item_key TEXT NOT NULL,
 source TEXT NOT NULL, earned_ms BIGINT NOT NULL, revoked_ms BIGINT, details JSONB NOT NULL, PRIMARY KEY(company_id,asset_no,kind,item_key)
);
-- A round opens once per milestone and asset, then closes for good.
CREATE TABLE funding_round (
 company_id TEXT NOT NULL, asset_no INTEGER NOT NULL, round_key TEXT NOT NULL,
 floor_units BIGINT NOT NULL CHECK(floor_units>0), cap_units BIGINT NOT NULL, repeated BOOLEAN NOT NULL DEFAULT FALSE,
 raised BIGINT NOT NULL DEFAULT 0, opened_ms BIGINT NOT NULL, closed_ms BIGINT,
 PRIMARY KEY(company_id,asset_no,round_key), CHECK(cap_units>=floor_units AND raised BETWEEN 0 AND cap_units),
 FOREIGN KEY(company_id,asset_no) REFERENCES asset(company_id,asset_no)
);
CREATE TABLE funding_seat (
 company_id TEXT NOT NULL, asset_no INTEGER NOT NULL, round_key TEXT NOT NULL, seat INTEGER NOT NULL CHECK(seat BETWEEN 0 AND 4),
 investor TEXT NOT NULL, hype_at INTEGER NOT NULL, full_check BOOLEAN NOT NULL, amount BIGINT NOT NULL CHECK(amount>0), signed_ms BIGINT NOT NULL,
 PRIMARY KEY(company_id,asset_no,round_key,seat),
 FOREIGN KEY(company_id,asset_no,round_key) REFERENCES funding_round(company_id,asset_no,round_key)
);
CREATE TABLE feed_entry (
 company_id TEXT NOT NULL REFERENCES company, id TEXT NOT NULL, source_key TEXT NOT NULL, template TEXT NOT NULL,
 snapshot JSONB NOT NULL, created_ms BIGINT NOT NULL, seen_ms BIGINT,
 PRIMARY KEY(company_id,id), UNIQUE(company_id,source_key)
);
CREATE INDEX feed_recent ON feed_entry(company_id,created_ms DESC);
-- One short code per card. The page at that code is the landing page with this card's picture in its preview tags.
CREATE TABLE share_card (
 code TEXT PRIMARY KEY, company_id TEXT NOT NULL REFERENCES company, source_key TEXT NOT NULL, event_key TEXT NOT NULL,
 template_version INTEGER NOT NULL, image_digest TEXT, state TEXT NOT NULL CHECK(state IN ('drawing','ready','hidden')),
 created_ms BIGINT NOT NULL, UNIQUE(company_id,source_key,template_version),
 FOREIGN KEY(company_id,source_key) REFERENCES feed_entry(company_id,source_key), CHECK(state<>'ready' OR image_digest IS NOT NULL)
);

-- Commercial data is independent from campaign releases. A paid balance survives a restart.
CREATE TABLE store_pack (
 sku TEXT PRIMARY KEY, label TEXT NOT NULL, stripe_price TEXT UNIQUE NOT NULL, currency TEXT NOT NULL,
 price_minor BIGINT NOT NULL CHECK(price_minor>0), medium_round_bps INTEGER NOT NULL CHECK(medium_round_bps>0),
 requires_award TEXT NOT NULL, active BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE purchase (
 id TEXT PRIMARY KEY, player_id TEXT NOT NULL REFERENCES player, origin_company TEXT NOT NULL,
 request_id TEXT NOT NULL, round_key TEXT NOT NULL, country TEXT NOT NULL, sku TEXT NOT NULL REFERENCES store_pack, stripe_price TEXT NOT NULL,
 currency TEXT NOT NULL, price_minor BIGINT NOT NULL CHECK(price_minor>0), game_cash BIGINT NOT NULL CHECK(game_cash>0),
 mode TEXT NOT NULL CHECK(mode IN ('test','live')), checkout_session TEXT UNIQUE, payment_intent TEXT UNIQUE,
 status TEXT NOT NULL CHECK(status IN ('created','pending','paid','expired','failed','review','disputed','refunded')),
 created_ms BIGINT NOT NULL, paid_ms BIGINT,
 UNIQUE(player_id,request_id), UNIQUE(player_id,id),
 FOREIGN KEY(player_id,origin_company) REFERENCES company(player_id,id)
);
CREATE TABLE provider_event (
 event_id TEXT PRIMARY KEY, event_type TEXT NOT NULL, object_id TEXT NOT NULL, purchase_id TEXT REFERENCES purchase,
 state TEXT NOT NULL CHECK(state IN ('queued','processing','done','review')), received_ms BIGINT NOT NULL,
 attempts INTEGER NOT NULL DEFAULT 0, retry_ms BIGINT, processed_ms BIGINT
);
CREATE TABLE adjustment (
 id TEXT PRIMARY KEY, purchase_id TEXT NOT NULL REFERENCES purchase, external_ref TEXT NOT NULL UNIQUE,
 reason TEXT NOT NULL, amount_minor BIGINT NOT NULL CHECK(amount_minor>=0),
 game_cash_reversed BIGINT NOT NULL CHECK(game_cash_reversed>=0), state TEXT NOT NULL, created_ms BIGINT NOT NULL
);
CREATE TABLE balance (
 id TEXT PRIMARY KEY, player_id TEXT NOT NULL REFERENCES player, company_id TEXT,
 asset TEXT NOT NULL CHECK(asset IN ('earned_cash','paid_cash','hype')),
 units BIGINT NOT NULL DEFAULT 0 CHECK(units>=0), revision BIGINT NOT NULL DEFAULT 0,
 CHECK((asset='paid_cash' AND company_id IS NULL) OR (asset<>'paid_cash' AND company_id IS NOT NULL)),
 CHECK(asset<>'hype' OR units<=100), UNIQUE(player_id,id),
 FOREIGN KEY(player_id,company_id) REFERENCES company(player_id,id)
);
CREATE UNIQUE INDEX paid_wallet ON balance(player_id) WHERE asset='paid_cash';
CREATE UNIQUE INDEX company_balances ON balance(company_id,asset) WHERE company_id IS NOT NULL;
CREATE TABLE ledger_entry (
 id TEXT PRIMARY KEY, player_id TEXT NOT NULL, balance_id TEXT NOT NULL, sequence_no BIGINT NOT NULL,
 source_key TEXT NOT NULL, kind TEXT NOT NULL, purchase_id TEXT, company_id TEXT,
 delta BIGINT NOT NULL CHECK(delta<>0), after_units BIGINT NOT NULL CHECK(after_units>=0), at_ms BIGINT NOT NULL,
 UNIQUE(balance_id,sequence_no), UNIQUE(balance_id,source_key),
 CHECK(kind<>'game_spend' OR (company_id IS NOT NULL AND delta<0)),
 CHECK(kind<>'purchase_credit' OR (purchase_id IS NOT NULL AND delta>0)),
 FOREIGN KEY(player_id,balance_id) REFERENCES balance(player_id,id),
 FOREIGN KEY(player_id,purchase_id) REFERENCES purchase(player_id,id),
 FOREIGN KEY(player_id,company_id) REFERENCES company(player_id,id)
);
CREATE UNIQUE INDEX credit_once ON ledger_entry(purchase_id) WHERE kind='purchase_credit';
CREATE TABLE payment_hold (
 adjustment_id TEXT PRIMARY KEY REFERENCES adjustment, player_id TEXT NOT NULL REFERENCES player,
 units BIGINT NOT NULL CHECK(units>=0), opened_ms BIGINT NOT NULL, released_ms BIGINT
);
CREATE TABLE outbox (
 id TEXT PRIMARY KEY, effect_key TEXT NOT NULL UNIQUE, kind TEXT NOT NULL, payload JSONB NOT NULL,
 due_ms BIGINT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, delivered_ms BIGINT
);
CREATE INDEX pending_effects ON outbox(due_ms) WHERE delivered_ms IS NULL;
CREATE TABLE play_event (
 session_key TEXT NOT NULL, seq INTEGER NOT NULL, visit_key TEXT NOT NULL, run_key TEXT,
 version_key TEXT NOT NULL, variant TEXT, basis TEXT NOT NULL CHECK(basis IN ('service','extra')), screen TEXT NOT NULL, action TEXT NOT NULL, task TEXT, activity TEXT,
 attrs JSONB NOT NULL, client_ms BIGINT NOT NULL, received_ms BIGINT NOT NULL, PRIMARY KEY(session_key,seq)
);
CREATE INDEX play_funnel ON play_event(version_key,action,received_ms);
CREATE INDEX play_visit ON play_event(visit_key,received_ms);
CREATE TABLE experiment (
 id TEXT PRIMARY KEY, hypothesis TEXT NOT NULL, primary_metric TEXT NOT NULL, arms JSONB NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('draft','running','stopped')), approved_by TEXT, started_ms BIGINT, ended_ms BIGINT, decision TEXT,
 CHECK(state='draft' OR approved_by IS NOT NULL)
);
CREATE TABLE experiment_assignment (
 experiment_id TEXT NOT NULL REFERENCES experiment, player_id TEXT NOT NULL REFERENCES player, arm TEXT NOT NULL,
 assigned_ms BIGINT NOT NULL, exposed_ms BIGINT, PRIMARY KEY(experiment_id,player_id)
);
CREATE TABLE live_setting (
 setting_key TEXT PRIMARY KEY, body JSONB NOT NULL, revision BIGINT NOT NULL, updated_by TEXT NOT NULL, updated_ms BIGINT NOT NULL
);
-- Rebuilt hourly from events and authoritative tables. Reporting role reads this, never identities.
CREATE TABLE metric_daily (
 day TEXT NOT NULL, version_key TEXT NOT NULL, arm TEXT NOT NULL, source TEXT NOT NULL, stage INTEGER NOT NULL, metric TEXT NOT NULL,
 numerator BIGINT NOT NULL, denominator BIGINT NOT NULL, PRIMARY KEY(day,version_key,arm,source,stage,metric)
);


-- v1 additions. Provider credentials and verified identity links belong to managed auth.
CREATE TABLE public_profile (
 player_id TEXT PRIMARY KEY REFERENCES player, alias TEXT NOT NULL CHECK(length(alias) BETWEEN 2 AND 24),
 visible BOOLEAN NOT NULL DEFAULT FALSE, consent_ms BIGINT, updated_ms BIGINT NOT NULL,
 CHECK(NOT visible OR consent_ms IS NOT NULL)
);
CREATE TABLE competition_state (
 company_id TEXT PRIMARY KEY REFERENCES company, campaign TEXT NOT NULL, ruleset TEXT NOT NULL,
 earned_only BOOLEAN NOT NULL DEFAULT FALSE, first_paid_spend_ms BIGINT, excluded_reason TEXT
);
CREATE TABLE job_progress (
 company_id TEXT NOT NULL, job_id TEXT NOT NULL, revision BIGINT NOT NULL,
 base_ms BIGINT NOT NULL CHECK(base_ms>0), lead_bps INTEGER NOT NULL CHECK(lead_bps BETWEEN 1000 AND 10000),
 effective_bps INTEGER NOT NULL CHECK(effective_bps BETWEEN 1000 AND lead_bps),
 completed_ppb BIGINT NOT NULL CHECK(completed_ppb BETWEEN 0 AND 1000000000),
 measured_ms BIGINT NOT NULL, PRIMARY KEY(company_id,job_id),
 FOREIGN KEY(company_id,job_id) REFERENCES job(company_id,id)
);
-- One active reservation per instance across every type of work, including lead roles.
CREATE TABLE resource_reservation (
 company_id TEXT NOT NULL, instance TEXT NOT NULL, job_id TEXT, attempt_id TEXT,
 duty TEXT NOT NULL CHECK(duty IN ('lead','reviewer')), since_ms BIGINT NOT NULL,
 PRIMARY KEY(company_id,instance),
 CHECK((job_id IS NOT NULL AND attempt_id IS NULL AND duty='lead')
    OR (attempt_id IS NOT NULL AND job_id IS NULL AND duty='reviewer')),
 FOREIGN KEY(company_id,instance) REFERENCES inventory(company_id,instance),
 FOREIGN KEY(company_id,job_id) REFERENCES job(company_id,id),
 FOREIGN KEY(company_id,attempt_id) REFERENCES attempt(company_id,id)
);
CREATE UNIQUE INDEX one_reserved_lead ON resource_reservation(company_id,job_id) WHERE duty='lead';
-- AI agents are rented per job and are never reserved.
CREATE TABLE support_quote (
 company_id TEXT NOT NULL, id TEXT NOT NULL, job_id TEXT NOT NULL, revision BIGINT NOT NULL,
 agents INTEGER NOT NULL CHECK(agents BETWEEN 1 AND 5), ceiling_units BIGINT NOT NULL CHECK(ceiling_units>=0),
 cash_split JSONB NOT NULL, expires_ms BIGINT NOT NULL, PRIMARY KEY(company_id,id),
 FOREIGN KEY(company_id,job_id) REFERENCES job(company_id,id)
);
CREATE TABLE staffing_change (
 company_id TEXT NOT NULL, job_id TEXT NOT NULL, sequence_no INTEGER NOT NULL, request_id TEXT NOT NULL,
 agents INTEGER NOT NULL CHECK(agents BETWEEN 0 AND 5), charged BIGINT NOT NULL CHECK(charged>=0), completed_ppb BIGINT NOT NULL
 CHECK(completed_ppb BETWEEN 0 AND 1000000000), new_bps INTEGER NOT NULL CHECK(new_bps BETWEEN 1000 AND 10000),
 at_ms BIGINT NOT NULL, PRIMARY KEY(company_id,job_id,sequence_no), UNIQUE(company_id,request_id),
 FOREIGN KEY(company_id,job_id) REFERENCES job(company_id,id)
);
CREATE TABLE finish_result (
 company_id TEXT PRIMARY KEY REFERENCES company, entry_id TEXT UNIQUE NOT NULL, finished_ms BIGINT NOT NULL,
 verified_ms BIGINT, review_state TEXT NOT NULL CHECK(review_state IN ('pending','eligible','excluded')),
 publish_open BOOLEAN NOT NULL DEFAULT FALSE, publish_bootstrapped BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE board_report (
 id TEXT PRIMARY KEY, entry_id TEXT NOT NULL REFERENCES finish_result(entry_id),
 reporter TEXT NOT NULL REFERENCES player, reason_key TEXT NOT NULL, state TEXT NOT NULL,
 created_ms BIGINT NOT NULL, UNIQUE(entry_id,reporter)
);
-- Private view. Expose alias and position via an allowlisted server projection only.
CREATE VIEW eligible_finish AS
 SELECT c.id AS company_id, c.player_id, r.entry_id, t.campaign, t.ruleset, p.alias,
        r.finished_ms, r.finished_ms-c.created_ms AS elapsed_ms, r.publish_open,
        (r.publish_bootstrapped AND t.first_paid_spend_ms IS NULL AND NOT EXISTS (
          SELECT 1 FROM ledger_entry l JOIN balance b ON b.id=l.balance_id
          WHERE l.company_id=c.id AND b.asset='paid_cash' AND l.kind='game_spend' AND l.delta<0
        )) AS boot_ok
 FROM company c JOIN player a ON a.id=c.player_id JOIN public_profile p ON p.player_id=c.player_id
 JOIN competition_state t ON t.company_id=c.id JOIN finish_result r ON r.company_id=c.id
 WHERE a.state='active' AND p.visible AND t.excluded_reason IS NULL AND c.status='won'
 AND r.review_state='eligible' AND r.verified_ms IS NOT NULL AND r.finished_ms>c.created_ms;
CREATE VIEW standings AS
 WITH tracks AS (
   SELECT 'open' AS track, e.* FROM eligible_finish e WHERE publish_open
   UNION ALL
   SELECT 'bootstrapped' AS track, e.* FROM eligible_finish e WHERE boot_ok
 ), best AS (
   SELECT tracks.*,ROW_NUMBER() OVER(PARTITION BY campaign,ruleset,track,player_id
     ORDER BY elapsed_ms,finished_ms,entry_id) AS pick FROM tracks
 )
 SELECT campaign,ruleset,track,entry_id,player_id,alias,elapsed_ms,finished_ms,
 RANK() OVER(PARTITION BY campaign,ruleset,track ORDER BY elapsed_ms) AS position_no
 FROM best WHERE pick=1;

