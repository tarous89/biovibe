PRAGMA foreign_keys=ON;
PRAGMA journal_mode=WAL;
-- Mutable catalogue. Only frozen, validated snapshots are served.
CREATE TABLE IF NOT EXISTS collection(
 kind TEXT PRIMARY KEY, shape TEXT NOT NULL CHECK(shape IN ('array','object'))
);
CREATE TABLE IF NOT EXISTS definition(
 kind TEXT NOT NULL REFERENCES collection, ref TEXT NOT NULL, ordinal INTEGER NOT NULL,
 body TEXT NOT NULL CHECK(json_valid(body)), PRIMARY KEY(kind,ref), UNIQUE(kind,ordinal)
);
CREATE TABLE IF NOT EXISTS release(
 id TEXT PRIMARY KEY, created INTEGER NOT NULL DEFAULT (unixepoch()), bundle TEXT NOT NULL CHECK(json_valid(bundle))
);
CREATE TRIGGER IF NOT EXISTS no_edit BEFORE UPDATE ON release BEGIN SELECT RAISE(ABORT,'Publish a new release'); END;
CREATE TABLE IF NOT EXISTS live(
 slot INTEGER PRIMARY KEY CHECK(slot=1), version TEXT NOT NULL REFERENCES release
);
CREATE VIEW IF NOT EXISTS assignment_options AS
 SELECT j.ref task, json_extract(j.body,'$.stage') stage, r.key slot, r.value worker,
 json_extract(j.body,'$.base')*json_extract(w.body,'$.cost') base_fee,
 json_extract(j.body,'$.seconds')*json_extract(w.body,'$.factor') seconds,
 json_extract(w.body,'$.risk') risk_pct,json_extract(w.body,'$.event') incident
 FROM definition j, json_each(j.body,'$.routes') r JOIN definition w ON w.kind='workers' AND w.ref=r.value
 WHERE j.kind='jobs';
CREATE VIEW IF NOT EXISTS decisions AS SELECT ref task, json_extract(body,'$.choice[0]') question,
 json_extract(body,'$.choice[2]') lean, json_extract(body,'$.choice[4]') funded FROM definition WHERE kind='jobs';
-- Anonymous, opt-in telemetry. No identity, names, posts, IP addresses or raw keystrokes.
CREATE TABLE IF NOT EXISTS activity(
 session TEXT NOT NULL, seq INTEGER NOT NULL, run TEXT NOT NULL, version TEXT NOT NULL REFERENCES release,
 received INTEGER DEFAULT(unixepoch()), client_ms INTEGER NOT NULL, action TEXT NOT NULL, screen TEXT NOT NULL,
 stage INTEGER NOT NULL, task TEXT, worker TEXT, game INTEGER, cash INTEGER, hype INTEGER,
 detail TEXT NOT NULL CHECK(json_valid(detail)), PRIMARY KEY(session,seq)
);
CREATE INDEX IF NOT EXISTS by_run ON activity(version,run,client_ms);
CREATE INDEX IF NOT EXISTS by_step ON activity(version,stage,task,action,received);
CREATE INDEX IF NOT EXISTS by_age ON activity(received);
CREATE VIEW IF NOT EXISTS step_funnel AS
 WITH seen AS (
 SELECT version,run,stage,task, max(action='view' AND screen='stage') viewed,
 max(action='view' AND screen='assign') compared, max(action='job_start') started,
 max(action='job_issue') issue,max(action='job_complete') completed
 FROM activity WHERE task<>'' GROUP BY version,run,stage,task)
 SELECT version,stage,task,sum(viewed) viewed,sum(compared) compared,sum(started) started,
 sum(issue) incidents,sum(completed) completed,
 sum(viewed AND NOT started) viewed_without_start,sum(started AND NOT completed) pending
 FROM seen GROUP BY version,stage,task;
CREATE VIEW IF NOT EXISTS last_touch AS
 WITH ranked AS (SELECT *,row_number() OVER(PARTITION BY version,run ORDER BY client_ms DESC, seq DESC) pos
 FROM activity WHERE action NOT IN ('hidden','pagehide','visible','session_start'))
 SELECT version,run,stage,task,screen,action,received,cash,hype FROM ranked WHERE pos=1;
CREATE VIEW IF NOT EXISTS quiet_runs AS
 SELECT version,stage,task,screen,action,count(*) runs FROM last_touch t
 WHERE received<unixepoch()-86400 AND action<>'job_complete'
 AND NOT EXISTS (SELECT 1 FROM activity a WHERE a.run=t.run AND a.version=t.version AND a.action='job_start'
 AND NOT EXISTS(SELECT 1 FROM activity b WHERE b.run=a.run AND b.version=a.version AND b.task=a.task AND b.action='job_complete'))
 GROUP BY version,stage,task,screen,action;
CREATE VIEW IF NOT EXISTS first_answers AS
 WITH attempts AS (SELECT version,run,action,detail, json_extract(detail,'$.study') report,
 row_number() OVER(PARTITION BY version,run,json_extract(detail,'$.study') ORDER BY client_ms,seq) rn
 FROM activity WHERE action IN ('read0','read1'))
 SELECT version,report,count(*) attempts,sum(action='read1') first_errors FROM attempts WHERE rn=1 GROUP BY version,report;

-- Target server-authoritative runtime. Client saves locally during this playtest.
CREATE TABLE IF NOT EXISTS game_run(
 id TEXT PRIMARY KEY, version TEXT REFERENCES release NOT NULL, started INTEGER DEFAULT(unixepoch()),
 state TEXT CHECK(state IN ('setup','playing','won','retired')), founder TEXT CHECK(json_valid(founder)),
 settings TEXT CHECK(json_valid(settings)), revision INTEGER NOT NULL DEFAULT 0, last_decay INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS command(
 run TEXT REFERENCES game_run, request_id TEXT, expected_revision INTEGER NOT NULL,
 verb TEXT NOT NULL, target TEXT, input TEXT CHECK(json_valid(input)), outcome TEXT CHECK(json_valid(outcome)),
 at INTEGER DEFAULT(unixepoch()), PRIMARY KEY(run,request_id)
);
CREATE TABLE IF NOT EXISTS ledger(
 run TEXT, request_id TEXT, line INTEGER, asset TEXT CHECK(asset IN ('cash','hype')), change INTEGER NOT NULL,
 balance INTEGER NOT NULL CHECK(balance>=0), reason TEXT NOT NULL,
 PRIMARY KEY(run,request_id,line), FOREIGN KEY(run,request_id) REFERENCES command
);
CREATE TABLE IF NOT EXISTS inventory(
 run TEXT REFERENCES game_run, instance TEXT, kind TEXT, ref TEXT, status TEXT, uses INTEGER,
 acquired INTEGER, expires INTEGER, data TEXT CHECK(json_valid(data)), PRIMARY KEY(run,instance)
);
CREATE TABLE IF NOT EXISTS work(
 run TEXT REFERENCES game_run, task TEXT, stage INTEGER NOT NULL, decision INTEGER CHECK(decision IN(0,1)),
 owner TEXT NOT NULL, quote TEXT CHECK(json_valid(quote)), started INTEGER, due INTEGER, check_at INTEGER,
 roll REAL, pause_at INTEGER, completed INTEGER, status TEXT CHECK(status IN ('running','paused','issue','done')),
 PRIMARY KEY(run,task)
);
CREATE UNIQUE INDEX IF NOT EXISTS worker_lock ON work(run,owner) WHERE status<>'done';
CREATE UNIQUE INDEX IF NOT EXISTS stage_lock ON work(run,stage) WHERE status<>'done';
CREATE TABLE IF NOT EXISTS attempt(
 run TEXT REFERENCES game_run, id TEXT, kind TEXT, ref TEXT, stage INTEGER, seed TEXT,
 started INTEGER, finished INTEGER, paid INTEGER, score INTEGER, result TEXT, PRIMARY KEY(run,id)
);
CREATE TABLE IF NOT EXISTS response(
 run TEXT, attempt TEXT, turn INTEGER, prompt TEXT, offered TEXT CHECK(json_valid(offered)), picked TEXT,
 correct INTEGER, elapsed_ms INTEGER, PRIMARY KEY(run,attempt,turn), FOREIGN KEY(run,attempt) REFERENCES attempt
);
CREATE TABLE IF NOT EXISTS unlock(
 run TEXT REFERENCES game_run, kind TEXT, ref TEXT, earned INTEGER, command_id TEXT, PRIMARY KEY(run,kind,ref)
);
CREATE TABLE IF NOT EXISTS feed(
 run TEXT REFERENCES game_run, id INTEGER, template TEXT, source TEXT, body TEXT CHECK(json_valid(body)),
 seen INTEGER, at INTEGER, PRIMARY KEY(run,id)
);
CREATE TABLE IF NOT EXISTS share_intent(
 run TEXT REFERENCES game_run, id TEXT, source TEXT, channel TEXT, consent_at INTEGER, revoked_at INTEGER,
 remote_id TEXT UNIQUE, state TEXT CHECK(state IN ('draft','authorized','submitted','confirmed','unknown','failed','revoked')),
 PRIMARY KEY(run,id)
);
