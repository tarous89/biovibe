"""Monte Carlo economy model for BioVibe v1. Reads balance.json. Standard library only.

Usage: python3 docs/v1/simulate.py [--runs 3000] [--json out.json]
It models rules, not people. Player profiles are assumptions to be replaced by live data.
"""
import argparse, json, random, re, statistics as st
from collections import Counter, defaultdict
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

B = json.loads((Path(__file__).parent / 'balance.json').read_text())
S = {s['id']: s for s in B['stages']}
SHORT = [e for e in json.loads((Path(__file__).parent / 'events.json').read_text())['events'] if e['kind'] == 'shortcut']
LAST = max(S)
# The scores at which the investors unlock, smallest first. The stock market is not one of them.
LEVELS = [int(x) for x in re.findall(r"\{ id: '\w+', level: (\d+), name", (Path(__file__).parent / '../../app/content.js').read_text())]
# How often the written decisions use each style: flashy and dull among the weak options, smart and careful among the sound ones.
_d = [st for x in json.loads((Path(__file__).parent / 'decisions.json').read_text())['decisions'] for o in x['options'] for st in o['styles']]
STYLES = {True: (_d.count('smart'), _d.count('careful')), False: (_d.count('flashy'), _d.count('dull'))}
H = 3600

PROFILES = {
    # fit = picks the option the evidence supports, quiz = first-try answers, pitch = convinces an investor,
    # reports = share of studies bought, shortcuts = chance of taking an offered shortcut,
    # lag = minutes before a finished job is noticed while awake, awake = hours available per day
    'careful': dict(fit=.92, quiz=.90, pitch=.90, reports=1.0, shortcuts=0, lag=15, awake=16),
    'average': dict(fit=.72, quiz=.70, pitch=.70, reports=.6, shortcuts=.15, lag=60, awake=14),
    'reckless': dict(fit=.50, quiz=.45, pitch=.55, reports=.1, shortcuts=.75, lag=60, awake=14),
    # checks the game a few times a day
    'careful, relaxed': dict(fit=.92, quiz=.90, pitch=.90, reports=1.0, shortcuts=0, lag=240, awake=15),
    # tries to use every shortcut as a loan and confesses at the last moment
    'schemer': dict(fit=.92, quiz=.90, pitch=.90, reports=1.0, shortcuts=1, confess=True, lag=15, awake=16),
}


def round_name_stage(stage):  # stages 4 and 5 share one round
    return 4 if stage == 5 else stage


T = B['team']
# What one employee costs an hour and how many points they bring, on average over everybody who can be hired.
_src = (Path(__file__).parent / '../../app/staff.js').read_text()
_crew = [(int(w), float(p)) for w, p in re.findall(r"wage: (\d+), pts: ([\d.]+)", _src) + re.findall(r"^    \['\w+', '[^']+', '[^']+', \d+, (\d+), ([\d.]+),", _src, re.M)]
WAGE, PER_HEAD = sum(w for w, _ in _crew) / len(_crew), sum(p for _, p in _crew) / len(_crew)


def seconds(stage, i, points):
    """A step has work in it. Twice the points take half the time."""
    return max(T['minSeconds'], S[stage]['seconds'][i] * T['work'][stage - 1] * T['founder'] / points)


def heads(stage):
    """Employees a stage needs. The founder is one of the people it asks for."""
    return T['crew'][stage - 1] - 1


def points(stage):
    return T['founder'] + heads(stage) * PER_HEAD * 1.2     # somebody always knows the step, which counts half as much again


def burn(stage, tools, wages=1):
    """What the people and the equipment cost an hour, office included."""
    return heads(stage) * WAGE * .75 * wages + max(o['lease'] for o in T['offices'] if heads(stage) >= o['from']) + sum(B['tools'][t]['hour'] for t in tools)


# The steps that need each piece of equipment, as in app/content.js. app/check.js compares the two lists.
TOOL_STEPS = {'incubator': '2.1 2.2 2.4', 'hplc': '2.3 2.5 3.1', 'safe': '3.3', 'mice': '3.2 4.1 4.2 4.3', 'bioreactor': '5.1 5.3 10.2', 'freezer': '5.2 7.2', 'archive': '6.1 6.2 6.3', 'ecg': '7.1 7.3', 'scanner': '8.1 8.2 9.1', 'servers': '8.3 9.2 9.3', 'printer': '10.1 10.3'}
TOOL_AT = {(int(x.split('.')[0]), int(x.split('.')[1]) - 1): k for k, v in TOOL_STEPS.items() for x in v.split()}


class Broke(Exception):
    pass


class Run:
    def __init__(self, profile, rng, staffing='safe', buyer=None, max_buys=0, luck=None, sales=0, start=(0, 0, 0), grants=range(1, 11)):
        self.p, self.r = PROFILES[profile], rng
        self.staffing, self.buyer, self.max_buys, self.luck = staffing, buyer, max_buys, luck
        picks = [B['start'][k][i] for k, i in zip(('background', 'city', 'asset'), start)]
        self.cash, self.hype = B['openingGrant'] - sum(x[1] for x in picks), float(sum(x[2] for x in picks))
        assert self.cash >= 0
        self.where = start[1], start[2]
        self.city = picks[1][3]             # expensive cities raise every study cost
        self.clock = self.work = 0.0
        self.spent_usd, self.buys = 0.0, 0
        self.log = Counter()
        self.closet = []          # shortcut ids waiting to bite
        self.risk = defaultdict(float)   # avoidable medium risk per readout stage
        self.done_rounds, self.asset, self.months = set(), 1, 0
        self.cover, self.tools = defaultdict(dict), set()   # how much of the risk of each step is taken care of, and the equipment the company owns
        self.seats, self.signed, self.factor = {}, {}, {}
        self.listed, self.ahead = False, 0
        self.grants_left = set(grants)          # the stages whose grant the player takes, at the start of each
        self.back = sum(x[1] for x in picks) / B['late']['full']    # what the backstory did cost: less risk, and later bigger checks and cheaper people
        self.first_hits = []
        self.reached = 1
        self.best_round = 0
        self.now, self.grants, self.at = 1, 0, 0        # the stage, grants used, and the step being paid for
        self.sales, self.sold = sales, 0        # how often a broke player sells the asset and restarts
        self.plan = {}
        if isinstance(luck, dict):               # force an exact set of setbacks, placed by their real odds
            for kind, count in luck.items():
                open_ = [n for n in S if S[n]['odds'][kind] and n not in self.plan]
                for _ in range(count):
                    n = rng.choices(open_, [S[x]['odds'][kind] for x in open_])[0]
                    open_.remove(n)
                    self.plan[n] = kind
        self.hype_at = {}

    def gain(self, x):
        self.hype = max(0, min(100, self.hype + x))

    def move(self, stage, effect, factor=1):
        """Every choice changes hype at once and leaves risk for the next readout. Stage 1 counts in stage 2."""
        self.gain(effect[0] * factor)
        self.risk[max(2, stage)] += effect[1]

    def style(self, name, stage):
        e = B['decisions']['effects'][name]
        return e['hype'], e['risk'] if e['sound'] else B['decisions']['weakRisk'][stage - 1]

    def tick(self, seconds, lag=True):
        """Advance real time, including noticing lag and nights. Jobs keep running overnight."""
        self.work += seconds
        t = seconds + (self.p['lag'] * 60 * self.r.random() * 2 if lag and seconds > 300 else 20)
        end = self.clock + t
        day = 24 * H
        if (end % day) > self.p['awake'] * H:      # finished while asleep, continue in the morning
            end = (end // day + 1) * day
        self.pay_team((end - self.clock) / H)
        left = seconds / H                          # hype fades only while work is running, so sleep is free
        while left > 0 and self.hype > 0:           # the higher the hype, the faster people forget
            per = next(b['hoursPerPoint'] for b in reversed(B['hype']['decay']) if self.hype >= b['from'])
            step = min(left, per)
            self.gain(-step / per)
            left -= step
        self.clock = end

    def pay_team(self, hours):
        """Salaries, the lease and the equipment run day and night. At zero everybody leaves and the equipment is sold."""
        self.cash -= burn(self.now, self.tools, 1 - B['late']['wages'] * self.back * self.late(self.now)) * hours
        if self.cash < 0:
            self.cash = sum(B['tools'][t]['price'] * B['resale'] for t in self.tools)
            self.tools.clear()
            self.log['dry'] += 1

    def risk_now(self, n):
        """What the stage inherits, less what was paid to cut it, plus the player's own choices."""
        top, o = self.inherited(n), B['risk']
        work = sum(self.cover[n].values()) / len(S[n]['studyCost'])
        return max(top * o['floorShare'], min(o['max'], top * (1 - o['help'] * work) + self.risk.get(n, 0)))

    def risk_one(self):
        seed, top = B['investors']['seed'], self.inherited(1)
        work = sum(self.cover[1].values()) / len(S[1]['studyCost'])
        return max(top * B['risk']['floorShare'], min(B['risk']['max'], top * (1 - seed['help'] * work) + self.risk.get(2, 0)))

    def shy(self, n):
        """The share risk takes off every check."""
        return 0 if n < 2 else max(self.risk_now(k) for k in ((4, 5) if n in (4, 5) else (n,))) / 100

    @staticmethod
    def late(n):
        x = B['late']
        return min(1, max(0, (n - x['from']) / (x['to'] - x['from'])))

    def fame(self, n):
        return 1 + B['late']['checks'] * self.back * self.late(round_name_stage(n))

    def inherited(self, n):
        return (B['investors']['seed']['risk'] if n == 1 else S[n]['odds']['medium']) * (1 - B['risk']['backstory'][n - 1] * self.back)

    def usual(self, n):
        """What all investors of a stage bring together when nobody has cut its risk."""
        return S[n]['round']['max'] * self.fame(n) * (1 - self.inherited(n) / 100)

    def score(self, stage):
        return (10 * (stage - 1) + round(self.hype)) / 2

    def raise_money(self, stage):
        """Like the game: the next investor who would sign now, the biggest check first. At most five in a stage."""
        n = round_name_stage(stage)
        r, key = S[n]['round'], (self.asset, n)
        if self.ahead == n:                                 # the stock market has paid for this stage already
            return False
        k = self.factor.setdefault(key, (B['rounds']['repeatMilestone'] if n <= self.best_round else 1)
                                   * (B['ipo']['coldPays'] if self.listed and self.hype < B['ipo']['cold'] else 1))
        k *= (1 - self.shy(stage)) * (self.fame(stage) if n > 1 else 1)
        first = key not in self.done_rounds
        seed = B['investors']['seed']
        if n == 1:                                          # in stage 1 risk takes its whole share, and every check is the same
            c = min(seed['most'], max(seed['least'], seed['full'] * (1 - self.risk_one() / 100)))
            r = {'min': c, 'max': c + c / B['investors']['share']}
        if first:
            self.done_rounds.add(key)
            self.hype_at.setdefault(stage, self.hype)
            self.best_round = max(self.best_round, n)
            self.cash += r['min'] * k                       # one investor always says yes
            self.signed[key] = 1
            self.seats[key] = {max([v for v in LEVELS if v <= self.score(stage)] or [0])}
        else:
            low = max(v for v in LEVELS if v <= 5 * (n - 1))   # those who are too small for the company have left
            open_ = [v for v in LEVELS if low <= v <= self.score(stage) and v not in self.seats[key]]
            if not open_ or self.signed[key] >= (seed['places'] if n == 1 else B['investors']['perStage']):
                return False
            self.seats[key].add(open_[-1])
            self.signed[key] += 1
        ok = self.r.random() < self.p['pitch']
        if not first:
            self.cash += (r['max'] - r['min']) * k * B['investors']['share'] * (1 if ok else B['rounds']['missedPitch'])
        self.move(stage, B['moves']['pitchYes' if ok else 'pitchNo'])
        if ok and not first:
            self.gain(B['hype']['investor'])
        return True

    def go_public(self, stage):
        """Pays the next stage's money today. The model does it only when nothing else is left."""
        n, x = round_name_stage(stage), B['ipo']
        if self.listed or stage < 2 or self.score(stage) < x['level']:
            return False
        self.listed, m = True, 6 if n == 4 else n + 1
        share = min(1, x['least'] + (self.score(stage) - x['level']) / (x['full'] - x['level']) * (1 - x['least']))
        if n >= LAST:
            self.cash += self.usual(LAST) * x['last']
        else:
            self.ahead = m
            self.cash += self.usual(m) * (B['rounds']['repeatMilestone'] if m <= self.best_round else 1) * share
        return True

    def raise_all(self, stage):
        while self.raise_money(stage):
            pass

    def pay(self, amount, stage):
        while self.cash < amount:
            if self.raise_money(stage) or self.go_public(stage):
                continue
            if self.buyer is None and self.grants < B['grant']['maxPerCompany'] and stage <= len(B['grant']['hours']):
                self.grants += 1                        # slow way out: hours of waiting for the steps left in this stage
                left = S[stage]['studyCost'][self.at:] + (S[5]['studyCost'] if stage == 4 else [])
                self.cash = max(amount, sum(left) * self.city)
                self.gain(-B['grant']['hype'])
                self.tick(B['grant']['hours'][stage - 1] * H)
                continue
            if self.buyer is None or self.buys >= self.max_buys:
                raise Broke
            pack = next(p for p in B['packages'] if p['sku'] == self.buyer)
            self.cash += pack['cash']
            self.spent_usd += pack['priceMinor'] / 100
            self.buys += 1
        self.cash -= amount

    def job(self, stage, i, misfit=False, rerun=False, again=False):
        s, self.at = S[stage], i
        self.now, late = stage, (stage, i) > (1, 1)
        big = self.staffing == 'big' and late
        secs = seconds(stage, i, points(stage)) * (1 - B['tasks']['big']['time'] if big else 1)
        extra, base = 0, s['studyCost'][i] * self.city * (B['setbacks']['medium']['cost'] if again else 1) + (B['tasks']['big']['price'][stage - 1] if big else 0)   # a contract covers one step
        solo, self.cover[stage][i] = B['tasks']['solo'], 0
        if self.staffing != 'lean' and late and solo['price'][stage - 1] <= .06 * self.cash:     # like app/bot.js: somebody to cut the risk, if it is a small part of the money
            base += solo['price'][stage - 1]
            self.cover[stage][i] = solo['risk']
        tool = TOOL_AT.get((stage, i))
        if tool and tool not in self.tools:                 # bought once, and it costs money every hour
            base += B['tools'][tool]['price']
            self.tools.add(tool)
        if not rerun and self.r.random() < .35:     # a third of the supported options cost extra
            extra = B['decisions']['fundedShare'] * s['studyCost'][i]
            if self.cash < base + extra and (self.asset, round_name_stage(stage)) in self.done_rounds and not self.buyer:
                extra = 0                           # cannot afford it, so take the lean option and its risk
                self.risk[max(2, stage)] += B['decisions']['weakRisk'][stage - 1]
        self.pay(base + extra, stage)
        if self.r.random() * 100 < T['mishap']:
            secs *= 1 + B['mishap']['delayShare'] * (.5 if self.r.random() < .5 else 1)
            self.gain(-B['mishap']['hype'])
            self.log['mishap'] += 1
        self.tick(secs)
        self.months += s['months'][i]

    def stage(self, n, repeat=False):
        s = S[n]
        self.reached = max(self.reached, n)
        if n in self.grants_left:
            self.grants_left.remove(n)
            self.cash += B['grant']['signup'][n - 1]
        if not repeat:
            key = (self.asset, round_name_stage(n))
            to_come = 0 if key in self.done_rounds else S[round_name_stage(n)]['round']['min']
            # the game blocks optional spending that would eat the stage's own costs
            need = 1.15 * self.city * (sum(s['studyCost']) + (sum(S[5]['studyCost']) if n == 4 else 0))
            for cost, hype in s['reports']:
                wants = self.r.random() < self.p['reports']
                if wants and self.cash < cost * 1.5:        # like app/bot.js: whoever wants a report and is short asks everybody at once, while the risk is still high
                    self.raise_all(n)
                    to_come = 0
                if wants and self.cash >= cost and self.cash + to_come - cost > need:
                    self.cash -= cost
                    ok = self.r.random() < self.p['quiz']
                    self.move(n, B['moves']['reportOk' if ok else 'reportRough'])
                    self.tick(120, False)
            if self.cash >= B['marketing']['cost'][n - 1] and self.cash + to_come - B['marketing']['cost'][n - 1] > need:
                self.cash -= B['marketing']['cost'][n - 1]    # one honest post per stage, and it costs money now
                self.move(n, B['moves']['postTrue'])
        for i in range(len(s['studyCost'])):
            took = False
            for e in ([] if repeat or self.luck is not None else [x for x in SHORT if x['decision'] == f'{n}.{i+1}']):
                if self.r.random() < self.p['shortcuts']:
                    took = True                     # a shortcut replaces the choice
                    gift = B['shortcuts']['saves'] * s['studyCost'][i]
                    self.closet.append((e['bite']['stage'], e['bite']['severity'], gift))
                    self.gain(B['shortcuts']['hype'])
                    self.cash += gift
                    self.log['shortcut'] += 1
            if not (repeat or took):                    # both sound and both unsound options come in two styles
                fits = self.r.random() < self.p['fit']
                self.move(n, self.style(self.r.choices(('smart', 'careful') if fits else ('flashy', 'dull'), STYLES[fits])[0], n))
                self.log['misfit'] += not fits
            if self.p.get('confess') and i == len(s['studyCost']) - 1:
                for c in [c for c in self.closet if c[0] == n]:
                    owed = c[2] * B['shortcuts']['confessRepay']
                    if self.cash - owed > s['studyCost'][i] * 1.3:
                        self.cash -= owed
                        self.gain(-B['shortcuts']['confessHype'])
                        self.closet.remove(c)
            if i == len(s['studyCost']) - 1:
                self.raise_all(n)
            self.job(n, i, rerun=repeat)
        # readout
        while True:
            hit = self.readout(n, repeat)
            if hit != 'medium':
                return hit
            self.log['medium'] += 1
            self.gain(-B['setbacks']['medium']['hype'])
            self.job(n, len(s['studyCost']) - 1, rerun=True, again=True)
            repeat = True

    def readout(self, n, repeat):
        if self.luck is not None:
            return self.plan.pop(n, None)
        o = S[n]['odds']
        k = B['setbacks']['repeatOdds'] if repeat else 1
        due = [c for c in self.closet if c[0] <= n]
        for c in due:
            self.closet.remove(c)
            if self.r.random() * 100 < B['shortcuts']['biteOdds']:
                self.log['bite'] += 1
                if self.log['bite'] >= B['shortcuts']['theranopeBites']:
                    return 'theranope'
                return c[1]
        x = self.r.random() * 100
        if x < o['kill'] * k: return 'kill'
        x -= o['kill'] * k
        if x < o['bad'] * k: return 'bad'
        x -= o['bad'] * k
        if o['medium']:                                 # good work can halve the avoidable part, never remove it
            total = self.risk_now(n) * B['risk']['bites']
            self.risk.pop(n, 0)
            if x < total * k: return 'medium'
        return None

    def new_asset(self):
        self.asset += 1
        self.closet.clear()
        self.risk.clear()
        self.cover.clear()

    def play(self):
        n, repeat = 1, False
        self.end = 'approved'
        while n <= LAST:
            try:
                hit = self.stage(n, repeat)
            except Broke:
                if self.sold >= self.sales:
                    self.end = 'broke'
                    return self
                self.sold += 1                          # free way out: license the asset, keep the company
                self.cash += max(B['sale']['floor'], B['sale']['share'] * self.usual(round_name_stage(n)))
                self.gain(-B['sale']['hype'])
                self.new_asset()
                n, repeat = B['sale']['restartStage'], False
                continue
            if hit == 'theranope':
                self.end = hit
                return self
            repeat = hit == 'bad'
            if hit:
                self.log[hit] += 1
                self.gain(-B['setbacks'][hit]['hype'])
            if hit == 'kill':
                self.new_asset()
                n = B['setbacks']['kill']['restartStage']
            elif not hit:
                self.gain(S[n]['completionHype'])
                n += 1
        return self


def batch(args):
    name, kw, n, seed = args
    out = []
    for i in range(n):
        g = Run(rng=random.Random(seed * 1_000_003 + i), **kw).play()
        out.append((g.end, g.asset, dict(g.log), g.work / H, g.clock / 86400, g.spent_usd, g.buys, g.reached, g.cash, g.months / 12))
    return name, out


SCENARIOS = {
    'careful, free': dict(profile='careful'),
    'average, free': dict(profile='average'),
    'reckless, free': dict(profile='reckless'),
    'careful, free, may sell and restart twice': dict(profile='careful', sales=2),
    'average, free, may sell and restart twice': dict(profile='average', sales=2),
    'careful, free, checks a few times a day': dict(profile='careful, relaxed'),
    'careful, free, borrows from shortcuts and confesses': dict(profile='schemer'),
    'careful, up to 1 rescue pack ($9.99)': dict(profile='careful', buyer='office', max_buys=1),
    'average, up to 1 rescue pack ($9.99)': dict(profile='average', buyer='office', max_buys=1),
    'average, up to 3 rescue packs ($9.99)': dict(profile='average', buyer='office', max_buys=3),
    'careful, free, only the must-haves': dict(profile='careful', staffing='lean'),
    'average, free, only the must-haves': dict(profile='average', staffing='lean'),
    'average, a big ticket on every step, buys $99.99': dict(profile='average', staffing='big', buyer='estate', max_buys=99),
}


def simulate(runs=3000, seed=1):
    jobs = [(k, v, runs, seed) for k, v in SCENARIOS.items()]
    with ProcessPoolExecutor(max_workers=4) as ex:
        return dict(ex.map(batch, jobs))


EXACT = {'nothing goes wrong': {}, '1 medium': {'medium': 1}, '2 medium': {'medium': 2}, '3 medium': {'medium': 3},
         '1 bad': {'bad': 1}, '1 bad + 1 medium': {'bad': 1, 'medium': 1}, '2 bad': {'bad': 2}, '1 dead drug': {'kill': 1},
         '1 dead drug + 1 bad': {'kill': 1, 'bad': 1}}


def exact(runs=1500, seed=7):
    """Free play with an exact number of setbacks, so early bankruptcies cannot hide later ones."""
    who = {'careful': dict(profile='careful'), 'average': dict(profile='average'),
           'average + $9.99': dict(profile='average', buyer='office', max_buys=1)}
    jobs = [((w, k), dict(kw, luck=v), runs, seed) for w, kw in who.items() for k, v in EXACT.items()]
    with ProcessPoolExecutor(max_workers=4) as ex:
        return {k: sum(r[0] == 'approved' for r in rows) / len(rows) for k, rows in ex.map(batch, jobs)}


def summary(rows):
    win = [r for r in rows if r[0] == 'approved']
    med = lambda i, x=win: st.median(r[i] for r in x) if x else float('nan')
    return dict(approved=len(win) / len(rows), first_asset=sum(r[1] == 1 for r in win) / len(rows),
                timer_hours=med(3), days=med(4), usd=st.mean(r[5] for r in rows),
                usd_winner=med(5), years=med(9),
                setbacks=st.mean(sum(r[2].get(k, 0) for k in ('medium', 'bad', 'kill')) for r in rows))


if __name__ == '__main__':
    a = argparse.ArgumentParser()
    a.add_argument('--runs', type=int, default=3000)
    a.add_argument('--seed', type=int, default=1)
    a.add_argument('--json')
    o = a.parse_args()
    res = simulate(o.runs, o.seed)
    print(f"{'scenario':52} approved  1st asset  timer h  days  mean $  winner $  setbacks")
    out = {}
    for k, rows in res.items():
        s = out[k] = summary(rows)
        print(f"{k:52} {s['approved']:7.0%} {s['first_asset']:9.0%} {s['timer_hours']:9.1f} {s['days']:5.1f} {s['usd']:7.2f} {s['usd_winner']:8.2f} {s['setbacks']:8.2f}")
    e = exact(o.runs // 2)
    print('\nexact setbacks               careful  average  average + one $9.99 pack')
    for k in EXACT:
        print(f"  {k:26} {e['careful', k]:8.0%} {e['average', k]:8.0%} {e['average + $9.99', k]:8.0%}")
    out['exact'] = {f'{w}: {k}': v for (w, k), v in e.items()}
    print('\nreckless, free · endings', dict(Counter(r[0] for r in res['reckless, free'])))
    stuck = Counter(r[7] for r in res['average, free'] if r[0] == 'broke')
    print('\naverage, free · stage where cash ran out', dict(sorted(stuck.items())))
    if o.json:
        Path(o.json).write_text(json.dumps(out, indent=1))
