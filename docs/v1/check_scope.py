"""Repeatable checks for the v1 scope. Standard library only, about 15 seconds.

Covers table constraints, balance rules, event coverage and the money simulation.
It does not test PostgreSQL locking, live providers or how real people behave.
"""
from pathlib import Path
import json, sqlite3
import simulate as sim

HERE = Path(__file__).parent
bal = json.loads((HERE/'balance.json').read_text())
events = json.loads((HERE/'events.json').read_text())['events']
decisions = json.loads((HERE/'decisions.json').read_text())['decisions']
stages = {s['id']: s for s in bal['stages']}


def check_schema():
    db = sqlite3.connect(':memory:', isolation_level=None)
    db.execute('PRAGMA foreign_keys=ON')
    db.executescript((HERE/'schema.sql').read_text())

    def add(table, **v):
        db.execute(f"INSERT INTO {table}({','.join(v)}) VALUES({','.join('?'*len(v))})", list(v.values()))

    def reject(why, table, **v):
        try:
            add(table, **v)
        except sqlite3.IntegrityError:
            return
        raise AssertionError('Database accepted: ' + why)

    add('player', id='a', guest_key_hash='g', state='active', created_ms=0)
    add('player', id='b', auth_subject='sub', state='active', created_ms=0)
    reject('player without guest key or sign-in', 'player', id='x', state='active', created_ms=0)
    add('content_release', id='v1', campaign='c', schema_version=1, engine_version='1', digest='d', public_bundle='{}',
        private_rules='{}', simulation='{}', created_ms=1, publisher='e')
    for p in 'ab':
        add('company', id='co'+p, player_id=p, release_id='v1', name='Placebo Domingo', status='active', founder='{}', last_tick_ms=0, created_ms=1)
        add('balance', id='w'+p, player_id=p, asset='paid_cash')
        add('asset', company_id='co'+p, asset_no=1, scenario_set='lumen', modality='small', facts='{}', status='active', start_stage=1, started_ms=1)
    reject('second live company', 'company', id='z', player_id='a', release_id='v1', name='Again', status='active', founder='{}', last_tick_ms=0, created_ms=1)
    add('asset', company_id='coa', asset_no=9, scenario_set='x', modality='small', facts='{}', status='active', start_stage=3, started_ms=2)  # several live drugs
    for no, disease in ((1, 'arthritis'), (2, 'gout')):  # and several diseases per drug
        add('program', company_id='coa', asset_no=9, program_no=no, indication=disease, status='active', started_ms=2)
    reject('same disease twice for one drug', 'program', company_id='coa', asset_no=9, program_no=3, indication='gout', status='active', started_ms=2)
    reject('negative cash', 'balance', id='n', player_id='a', company_id='coa', asset='earned_cash', units=-1)

    for w in ('you', 'lab'):
        add('inventory', company_id='coa', instance=w, kind='lead', item_key=w, state='active', details='{}')

    def book(i, task, stage, who, attempt=1, fn=add, why=''):
        add('quote', company_id='coa', id=i, revision=0, asset_no=1, attempt_no=attempt, stage=stage, task=task, branch='A', expires_ms=9)
        add('offer', company_id='coa', quote_id=i, slot=0, executor=who, cost=1, seconds=60, risk_bps=0, breakdown='{}')
        args = dict(company_id='coa', id=i, asset_no=1, task=task, attempt_no=attempt, stage=stage, quote_id=i, slot=0,
                    booked_executor=who, executor=who, status='running', roll_bps=1, started_ms=0, due_ms=60)
        fn(why, 'job', **args) if fn is reject else fn('job', **args)
    book('1', '4.1', '4', 'you')
    book('2', '4.2', '4', 'lab', fn=reject, why='two jobs in one stage')
    book('3', '5.1', '5', 'you', fn=reject, why='one lead on two jobs')
    book('4', '5.1', '5', 'lab')
    db.execute("UPDATE job SET status='done'")
    book('5', '4.1', '4', 'you', attempt=2)            # a repeated job after a setback is a new attempt
    db.execute("UPDATE job SET status='done'")
    reject('setback without an event', 'readout', company_id='coa', asset_no=1, stage=4, attempt_no=1, odds='{}', roll_bps=1, result='bad', reveal_ms=1)
    add('readout', company_id='coa', asset_no=1, stage=4, attempt_no=1, odds='{}', roll_bps=1, result='kill', event_key='kill.01', cause='biology', reveal_ms=1)
    reject('second roll for one readout', 'readout', company_id='coa', asset_no=1, stage=4, attempt_no=1, odds='{}', roll_bps=9, result='clear', reveal_ms=1)
    db.execute("UPDATE asset SET status='dead',cause_event='kill.01'")
    add('asset', company_id='coa', asset_no=2, scenario_set='meridian', modality='cell', facts='{}', status='active', start_stage=3, started_ms=3)
    db.execute("UPDATE asset SET status='active' WHERE company_id='cob'")

    add('funding_round', company_id='coa', asset_no=1, round_key='seed', floor_units=10, cap_units=20, opened_ms=1)
    reject('same round twice', 'funding_round', company_id='coa', asset_no=1, round_key='seed', floor_units=10, cap_units=20, opened_ms=1)
    add('funding_seat', company_id='coa', asset_no=1, round_key='seed', seat=0, investor='a15z', hype_at=0, full_check=1, amount=10, signed_ms=1)
    reject('same investor seat twice', 'funding_seat', company_id='coa', asset_no=1, round_key='seed', seat=0, investor='x', hype_at=0, full_check=1, amount=10, signed_ms=1)
    reject('sixth investor', 'funding_seat', company_id='coa', asset_no=1, round_key='seed', seat=5, investor='x', hype_at=0, full_check=1, amount=10, signed_ms=1)

    add('feed_entry', company_id='coa', id='f', source_key='k', template='t', snapshot='{}', created_ms=1)
    add('share_card', code='7Kq2', company_id='coa', source_key='k', event_key='kill.01', template_version=1, state='drawing', created_ms=1)
    reject('card marked ready without a picture', 'share_card', code='x', company_id='coa', source_key='k', event_key='e', template_version=2, state='ready', created_ms=1)

    pk = bal['packages'][1]
    add('store_pack', sku=pk['sku'], label=pk['name'], stripe_price='p', currency='usd', price_minor=pk['priceMinor'], medium_round_bps=int(pk['mediumRounds']*10000))
    add('purchase', id='p', player_id='a', origin_company='coa', request_id='r', round_key='seed', country='US', sku=pk['sku'], stripe_price='p',
        currency='usd', price_minor=999, game_cash=15, mode='test', status='paid', created_ms=1)
    credit = dict(player_id='a', balance_id='wa', kind='purchase_credit', purchase_id='p', delta=15, at_ms=2)
    add('ledger_entry', id='l1', sequence_no=1, source_key='p', after_units=15, **credit)
    reject('double credit', 'ledger_entry', id='l2', sequence_no=2, source_key='q', after_units=30, **credit)
    reject('credit to another player', 'ledger_entry', id='l3', sequence_no=1, source_key='q', after_units=15, **{**credit, 'player_id': 'b', 'balance_id': 'wb'})
    reject('experiment running without approval', 'experiment', id='e', hypothesis='h', primary_metric='m', arms='{}', state='running')

    for p, end in (('a', 101), ('b', 101)):
        add('public_profile', player_id=p, alias='Alias'+p, visible=True, consent_ms=1, updated_ms=1)
        db.execute("UPDATE company SET status='won',ended_ms=? WHERE id=?", (end, 'co'+p))
        add('competition_state', company_id='co'+p, campaign='c', ruleset='v2')
        add('finish_result', company_id='co'+p, entry_id='e'+p, finished_ms=end, verified_ms=1, review_state='eligible', publish_open=True, publish_bootstrapped=True)
    ranks = lambda tr: db.execute('SELECT player_id,position_no FROM standings WHERE track=? ORDER BY 1', (tr,)).fetchall()
    assert ranks('open') == ranks('bootstrapped') == [('a', 1), ('b', 1)]
    add('ledger_entry', id='l4', player_id='a', balance_id='wa', sequence_no=2, source_key='s', kind='game_spend', company_id='coa', delta=-5, after_units=10, at_ms=3)
    assert ranks('bootstrapped') == [('b', 1)] and len(ranks('open')) == 2
    assert not db.execute('PRAGMA foreign_key_check').fetchall()
    print('Schema: guests, several drugs with several programs, repeat attempts, single rolls, closed rounds, payments and rankings hold on SQLite.')


def check_balance():
    secs = [x for s in bal['stages'] for x in s['seconds']]
    assert len(secs) == 34 and all(len(s['seconds']) == len(s['studyCost']) == len(s['months']) for s in bal['stages'])
    serial = [x for s in bal['stages'] if s['id'] != 5 for x in s['seconds']]
    assert serial == sorted(serial), 'waits must grow'
    assert sum(stages[1]['seconds']) <= 300 and 38 <= sum(secs)/3600 <= 42
    # The owner's rules of 25 December 2026: prices rise with the stages, experts most of all, and money gets scarcer little by little.
    x, up = bal['experts'], lambda a: a == sorted(a)
    fee = [s['rate']*x['stage'][s['id']-1] for s in bal['stages']]
    assert up(x['stage']) and up([s['rate'] for s in bal['stages']]) and up(fee) and up(x['asset']) and up(bal['wages']['city']) and up(bal['networking']['ticket']) and up(bal['marketing']['cost'])
    assert x['stage'][-1] > x['stage'][0] and x['signingShare'] > 0, 'experts always cost money and get more expensive than everything else'
    assert min(x['stage'])*x['signingShare']*bal['leads']['expert']['fee'] > bal['hires']['retainerShare']*bal['hires']['feeFactor']*bal['leads']['team']['fee'], 'signing an expert costs more than signing an employee'
    assert min(x['stage'])*bal['leads']['expert']['fee'] > 2*bal['leads']['team']['fee'], 'an expert costs more than twice a service provider'
    assert bal['networking']['again'] >= 2 and bal['marketing']['again'] >= 2, 'hype can be bought at any time, never without end'
    f = bal['firing']
    assert f['hype'] > f['machineHype'] > 0 and up(f['risk']) and f['risk'][0] > 0, 'letting people go is never free'
    per_job = [sum(stages[n]['studyCost'])/3 for n in (3, 4, 5, 6, 7, 8, 9)]
    assert per_job == sorted(per_job) and sum(stages[10]['studyCost']) < sum(stages[9]['studyCost']), 'work costs more every stage, and Phase III is the most expensive part'
    cover = [(r['min']+r['max'])/2/sum(sum(stages[k]['studyCost']) for k in ks) for ks in ((2,), (3,), (4, 5), (6,), (7,), (8,), (9,), (10,)) for r in [stages[ks[0]]['round']]]
    assert cover == sorted(cover, reverse=True) and cover[-1] > 1 and all(a-b < .2 for a, b in zip(cover[2:], cover[3:])), ('money gets scarcer step by step', cover)
    lead, mult = bal['leads'], bal['agents']['timeMultiplier']
    cuts = [mult[i]-mult[i+1] for i in range(5)]
    assert cuts == sorted(cuts, reverse=True) and cuts[-1] > 0, 'each agent helps less than the last'
    t = lambda who, n: max(bal['minTimeFactor'], lead[who]['time']*mult[n])
    assert lead['expert']['time'] < t('team', 5) < t('founder', 5), 'an expert alone beats a scientist with five agents'
    assert t('expert', 5) < lead['expert']['time'] and lead['agi']['time'] < t('expert', 5) and t('agi', 5) == bal['minTimeFactor']
    assert [p['priceMinor'] for p in bal['packages']] == [499, 999, 1999, 4999] and bal['packages'][1]['mediumRounds'] == 1
    value = [p['mediumRounds']/p['priceMinor'] for p in bal['packages']]
    assert value == sorted(value)
    for s in bal['stages']:
        assert 'sharedWith' in s['round'] or 1.5 < s['round']['max']/s['round']['min'] <= 2
    print(f'Balance: 34 jobs, {sum(stages[1]["seconds"])} seconds of stage 1 timers, {sum(secs)/3600:.1f} hours in total, {sum(m for s in bal["stages"] for m in s["months"])/12:.1f} company years.')


def check_content():
    ids = [e['id'] for e in events]
    assert len(events) >= 250 and len(ids) == len(set(ids)) and len({e['title'] for e in events if e['kind'] != 'shortcut'}) == sum(e['kind'] != 'shortcut' for e in events)
    drugs = ('small', 'antibody', 'adc', 'rna', 'cell', 'gene')
    for n, s in stages.items():
        for kind in ('medium', 'bad', 'kill'):
            for drug in drugs:
                have = sum(e['kind'] == kind and e['stages'][0] <= n <= e['stages'][1] and drug in e.get('modalities', [drug]) for e in events)
                assert have >= 2 or not s['odds'][kind], (n, kind, drug, have)
        for who in ('founder', 'team', 'expert'):
            assert any(e.get('mishap') == who and e['stages'][0] <= n <= e['stages'][1] for e in events), (n, who)
        for drug in drugs if n > 1 else ():
            assert sum(e['kind'] == 'everyday' and not e.get('mishap') and e['stages'][0] <= n <= e['stages'][1] and drug in e.get('modalities', [drug]) for e in events) >= 10, (n, drug, 'everyday cards')
    for e in events:
        assert len(e.get('copy', e.get('offer', ''))) <= 150 and '!' not in json.dumps(e, ensure_ascii=False), e['id']
        assert '<' not in json.dumps(e) and e['fact'] and (e.get('scene') or e['kind'] == 'shortcut'), e['id']
    jobs = [f"{s['id']}.{i + 1}" for s in bal['stages'] for i in range(len(s['seconds']))]
    of = lambda drug: [d for d in decisions if d['drug'] == drug]
    assert [d['id'] for d in of(1)] == jobs and [d['id'] for d in of(2)] == [d['id'] for d in of(3)] == [j for j in jobs if not j.startswith('1.')]
    for e in events:
        if e['kind'] == 'shortcut':
            assert e['decision'] in jobs and e['stage'] == int(e['decision'].split('.')[0]) < e['bite']['stage'] <= 10 and e['bite']['copy'] and e['bite']['scene']
            assert all(d['shortcut'] == e['id'] for d in decisions if d['id'] == e['decision'])
    styles = bal['decisions']['effects']
    weak, wait = bal['decisions']['weakRisk'], bal['grant']['hours']
    assert len(weak) == len(stages) and weak == sorted(weak) and weak[0] > 0 and weak[-1] > weak[0], 'mistakes cost more in later stages'
    assert wait == sorted(wait) and len(wait) < 7, 'grants take longer in later stages and end before the first trial in people'
    assert all(e['hype'] and ('risk' in e) == e['sound'] for e in styles.values()), 'every choice moves hype and risk'
    assert all(e['risk'] < 0 for e in styles.values() if e['sound']) and all(any(m) for m in bal['moves'].values())
    offered, right = 0, []
    for d in decisions:
        if d.get('perAsset'):
            continue
        for fact in (0, 1):
            now = [o['styles'][fact] for o in d['options']]
            sound = [st == 'short' or styles[st]['sound'] for st in now]
            assert any(st != 'short' and styles[st]['sound'] for st in now) and any(st == 'short' or not styles[st]['sound'] for st in now), (d['id'], d['drug'], 'needs a good and a weak option')
            assert ('short' in now) == ('shortcut' in d), (d['id'], d['drug'])
            assert len(d['options']) == 3 or d['id'] == '1.5', d['id']
            offered += 'short' in now
            right.append(tuple(k for k, st in enumerate(now) if st != 'short' and styles[st]['sound']))
    assert sum(len(r) > 1 for r in right) > 5, 'some decisions have more than one good answer'
    turned = sum(any(len(set(o['styles'])) > 1 for o in d['options']) for d in decisions if not d.get('perAsset'))
    assert turned >= len(decisions) * .3, 'the evidence has to change the answer often enough'
    print(f'Content: {len(events)} event cards, {len(decisions)} decisions for three drugs, {turned} of them depend on what the player found out.')


def check_documents():
    eco, setb, team = ((HERE/f).read_text() for f in ('ECONOMY.md', 'SETBACKS.md', 'TEAMS.md'))
    for n, s in stages.items():
        o = s['odds']
        assert f"| {n} | {o['medium']}% | {o['bad']}% | {o['kill']}% |" in setb, ('odds in SETBACKS.md', n)
        want = [f"${sum(s['studyCost']):,}", f"${sum(r[0] for r in s['reports']):,}"]
        if 'min' in s['round']:
            want += [f"${s['round']['min']:,}", f"${s['round']['max']:,}"]
        row = next(x for x in eco.splitlines() if x.startswith(f'| {n} '))
        assert all(w in row for w in want), ('amounts in ECONOMY.md', n)
    for p in bal['packages']:
        value = p['mediumRounds']*(stages[7]['round']['min']+stages[7]['round']['max'])/2
        assert f'${round(value):,}' in eco, ('pack in ECONOMY.md', p['sku'])
    for v in bal['leads'].values():
        row = ' | '.join(f"{int(100*max(bal['minTimeFactor'], v['time']*m)+.5)}%" for m in bal['agents']['timeMultiplier'])
        assert row in team, ('times in TEAMS.md', row)
    print('Documents: odds, costs, rounds, packs and team speeds match balance.json.')


def check_money():
    e = sim.exact(700)
    c = lambda k, who='careful': e[who, k]
    assert c('nothing goes wrong') >= .97 and c('1 medium') >= .95 and c('2 medium') >= .8
    assert .45 <= c('1 bad') <= .8 and .45 <= c('1 dead drug') <= .88
    assert c('2 bad') <= .16 and c('1 dead drug + 1 bad') <= .28
    assert c('1 bad', 'average') < .45 and c('1 bad', 'average + $9.99') > .9
    s = {k: sim.summary(v) for k, v in sim.simulate(1200, 3).items()}
    assert .4 <= s['careful, free']['approved'] <= .57 and .2 <= s['average, free']['approved'] <= .4
    assert s['reckless, free']['approved'] < .16
    assert s['careful, free, borrows from shortcuts and confesses']['approved'] <= s['careful, free']['approved'], 'confessing must not be a free loan'
    assert abs(s['careful, free, checks a few times a day']['approved'] - s['careful, free']['approved']) < .05, 'sleep must be free'
    assert 40 <= s['careful, free']['timer_hours'] <= 48
    assert s['careful, free, may sell and restart twice']['approved'] > s['careful, free']['approved'] + .08
    for start in ((0, 0, 0), (4, 0, 0), (0, 5, 0), (1, 0, 6), (2, 3, 0)):
        got = [sim.Run('careful', sim.random.Random(i), start=start).play().end for i in range(1500)]
        assert .4 <= got.count('approved')/1500 <= .58, ('unfair opening', start)
    fast = s['average, AGI + 5 agents, buys $49.99']
    assert fast['timer_hours'] > 8, 'money must never make it instant'
    assert fast['first_asset'] < .75, 'money must never buy better biology'
    print(f"Money: careful free {s['careful, free']['approved']:.0%}, average free {s['average, free']['approved']:.0%}, reckless {s['reckless, free']['approved']:.0%}. One bad event leaves a careful player at {c('1 bad'):.0%}, two at {c('2 bad'):.0%}.")


if __name__ == '__main__':
    check_schema(); check_balance(); check_content(); check_documents(); check_money()
