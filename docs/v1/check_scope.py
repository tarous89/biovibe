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
    add('store_pack', sku=pk['sku'], label=pk['name'], stripe_price='p', currency='usd', price_minor=pk['priceMinor'], game_cash=pk['cash'])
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
    up, team, tasks, wages = lambda a: a == sorted(a), bal['team'], bal['tasks'], bal['wages']
    assert up(wages['city']) and up(bal['networking']['ticket']) and up(bal['marketing']['cost']) and (wages['min'], wages['max']) == (100, 5000), 'the owner set 100 to 5,000 dollars an hour'
    assert len(sim._crew) == 60 and min(w for w, _ in sim._crew) == wages['min'], 'a pool that can run out'
    assert all(wages['min'] <= w <= wages['max'] for w, _ in sim._crew)
    # The owner's rules of 26 December 2026: everybody else has a contract for one step. Later steps need many more people, or expensive help.
    for kind, t in tasks.items():
        assert up(t['price']) and len(t['price']) == 10 and any(k in t for k in ('risk', 'time')) and all(0 < t[k] <= 1 for k in ('risk', 'time') if k in t), kind
    span = lambda k: (min(tasks[k]['price']), max(tasks[k]['price']))
    assert span('solo') == (10000, 500000) and span('agent')[1] < span('solo')[1] and span('firm')[0] == 100000 and span('house') == (100000, 50000000) and span('big')[1] == 80000000
    for i in range(10):
        solo, firm, house, big = (tasks[k]['price'][i] for k in ('solo', 'firm', 'house', 'big'))
        assert solo < firm <= house < big and 1.5 <= big/house <= 5, ('big tickets cost several times a firm', i + 1)
    faster = [tasks[k]['time'] for k in ('agent', 'firm', 'house', 'big')]
    assert faster == sorted(faster) and faster[-1] == .95, 'a big ticket saves about 95%'
    # The owner, later that day: a minimal team for every step, one person early, at most twenty at approval. Equipment has a price and an hourly cost.
    assert team['crew'][0] == 1 and team['crew'][-1] == 20 and all(a < b for a, b in zip(team['crew'], team['crew'][1:])) and up(team['work'])
    assert all(t['price'] >= 10000 and 0 < t['hour'] <= t['price']/100 for t in bal['tools'].values()) and 0 < bal['resale'] < 1, 'equipment'
    assert [o['from'] for o in team['offices']] == [0, 4, 11, 31] and up([o['lease'] for o in team['offices']]) and team['offices'][0]['lease'] == 0, 'more than 3 people need an office, more than 10 a bigger one'
    f = bal['firing']
    assert f['hype'] > 0 and up(f['risk']) and f['risk'][0] > 0 and not any(k in f for k in ('pay', 'days')), 'letting go costs hype, never money'
    per_job = [sum(stages[n]['studyCost'])/3 for n in (3, 4, 5, 6, 7, 8, 9)]
    assert per_job == sorted(per_job) and sum(stages[10]['studyCost']) < sum(stages[9]['studyCost']), 'work costs more every stage, and Phase III is the most expensive part'
    # The owner, 26 December 2026: risk counts in full. What everybody together pays for when nobody has cut the risk: far too little in stage 2, where the one grant is needed, about the work and a bit more from stage 3 on.
    cover = [r['max']*(1 - stages[ks[0]]['odds']['medium']/100)/sum(sum(stages[k]['studyCost']) for k in ks) for ks in ((2,), (3,), (4, 5), (6,), (7,), (8,), (9,), (10,)) for r in [stages[ks[0]]['round']]]
    assert cover[0] < .55 and all(1 < x < 1.45 for x in cover[1:]) and max(cover) == cover[2] and min(cover[2:]) == cover[-1], ('tight, then possible', cover)
    grants = bal['grant']['signup']
    assert grants == [500000, 750000] + [1000000]*8 and bal['resale'] == .1, 'the owner set these'
    back = bal['risk']['backstory']
    assert back == sorted(back) and back[0] > 0 and back[3] <= .1 and back[-1] > .5, 'an expensive backstory helps a little early and a lot late'
    assert [p['priceMinor'] for p in bal['packages']] == [499, 999, 1999, 4999, 9999]
    value = [p['cash']/p['priceMinor'] for p in bal['packages']]
    assert value == sorted(value)
    for s in bal['stages']:
        assert 'sharedWith' in s['round'] or s['id'] == 1 or 1.3 < s['round']['max']/s['round']['min'] <= 1.51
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
        assert f"${p['cash']:,}" in eco, ('pack in ECONOMY.md', p['sku'])
    for i in range(10):
        t = bal['tasks']
        assert f"| {i+1} | {bal['team']['crew'][i]} | " + ' | '.join(f"${t[k]['price'][i]:,}" for k in ('solo', 'agent', 'firm', 'house', 'big')) + ' |' in team, ('team and prices in TEAMS.md', i + 1)
    for o in bal['team']['offices'][1:]:
        assert f"${o['lease']:,}" in team, ('leases in TEAMS.md', o['id'])
    risk = (HERE/'RISK.md').read_text()
    for name, t in bal['tools'].items():
        assert f"| ${t['price']:,} | ${t['hour']:,} |" in risk, ('equipment in RISK.md', name)
    print('Documents: odds, costs, rounds, packs, teams, contract prices, equipment and leases match balance.json.')


def check_money():
    e = sim.exact(700)
    c = lambda k, who='careful': e[who, k]
    # Risk counts in full since full-v32, the owner's decision of 26 December 2026: harder, and hardest with a free backstory, which these players have.
    # Since the same evening there is one grant per company instead of one per stage, so a stage that starts again hurts more.
    # The model signs fewer contracts than the bots in app/check.js, who win about twice as often with this backstory.
    assert c('nothing goes wrong') >= .45 and c('1 medium') >= .33 and c('2 medium') >= .25
    assert .03 <= c('1 bad') <= .4 and .08 <= c('1 dead drug') <= .4 and c('2 bad') <= .1
    assert c('nothing goes wrong', 'average + $9.99') > c('nothing goes wrong', 'average') + .02, 'a small pack helps, it does not save'
    s = {k: sim.summary(v) for k, v in sim.simulate(1200, 3).items()}
    assert .08 <= s['careful, free']['approved'] <= .4 and .01 <= s['average, free']['approved'] <= .2
    assert s['reckless, free']['approved'] < .16
    assert s['careful, free, borrows from shortcuts and confesses']['approved'] <= s['careful, free']['approved'] + .09, 'confessing must not be a free loan'
    # Salaries run at night since 26 December 2026: staying away costs something, and never the game.
    assert -.12 < s['careful, free, checks a few times a day']['approved'] - s['careful, free']['approved'] < .03, 'staying away must not decide the game'
    assert 12 <= s['careful, free']['timer_hours'] <= 24
    assert s['careful, free, only the must-haves']['approved'] > .12, 'possible without any contract'
    # Who owns the company (owner, 26 December 2026)
    q = bal['equity']; assert (q['employee'], q['employees'], q['floor'], q['control'], q['gap']) == (1, 10, 10, 50, 10) and q['leave'] == {'perPoint': 20000, 'least': 500000} and q['investors']['market'] == 10
    assert bal['sale']['maxPerCompany'] == 0, 'selling the drug is switched off'
    # Selling the drug pays less than the grants, so it does not replace them.
    free = None
    for start in ((0, 0, 0), (4, 0, 0), (0, 5, 0), (1, 0, 6), (2, 3, 0)):
        got = [sim.Run('careful', sim.random.Random(i), staffing='safe', start=start).play().end for i in range(1500)]
        share = got.count('approved')/1500
        free = share if free is None else free
        assert share < .85 and (start == (0, 0, 0) or share > free + .2), ('an expensive backstory pays off, and never guarantees anything', start, share, free)
    fast = s['average, a big ticket on every step, buys $99.99']
    assert fast['timer_hours'] > 1, 'money must never make it instant'
    assert fast['first_asset'] < .75, 'money must never buy better biology'
    print(f"Money: careful free {s['careful, free']['approved']:.0%}, average free {s['average, free']['approved']:.0%}, reckless {s['reckless, free']['approved']:.0%}. One bad event leaves a careful player at {c('1 bad'):.0%}, two at {c('2 bad'):.0%}.")


if __name__ == '__main__':
    check_schema(); check_balance(); check_content(); check_documents(); check_money()
