// The rules of BioVibe. No screen code here: the browser runs this file to answer at once and the server runs it to decide.
// Every chance is a draw with a name, so nothing can be rolled twice. The draws that decide a drug's fate need the server's secret.
const Engine = ((C, B, EV) => {
  const sum = a => a.reduce((x, y) => x + y, 0), ABC = 'ABC', clamp = (x, a, b) => Math.max(a, Math.min(b, x)), H = 3600e3;
  const event = Object.fromEntries(EV.map(e => [e.id, e])), member = id => C.crew.find(c => c.id === id) || C.big.find(c => c.id === id), ST = n => B.stages[n - 1], LAST = 10;
  const need = (ok, why) => { if (!ok) throw Error(why); };
  function hash(str) { // cyrb53
    let a = 0xdeadbeef, b = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
    a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
    return 4294967296 * (2097151 & b) + (a >>> 0);
  }
  const chance = (seed, key) => hash(seed + '|' + key) / 9007199254740992, draw = (s, key) => chance(s.seed, key);
  const shuffle = (s, key, a) => a.map((x, i) => [draw(s, key + '.' + i), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);

  /* ---------- the company ---------- */
  const fresh = () => ({ posts: 0, meets: 0, i: 0, tries: 0, rep: false, redo: false, ready: 0, done: 0, choices: [], played: [], notes: {}, reports: {}, met: null, post: null });
  // again: what a founder who was fired by the board starts with. School and city are paid for already.
  function found(o, now, seed, past = [], again = null) {
    if (again) o = { ...o, background: again.background, city: again.city };
    const pick = (k, i) => { need(B.start[k][i], 'Pick one of the options.'); return B.start[k][i]; };
    const b = pick('background', o.background), c = pick('city', o.city), a = pick('asset', o.asset), purse_ = again ? again.cash : B.openingGrant, cost = again ? a[1] : b[1] + c[1] + a[1], name = String(o.name || '').trim().replace(/\s+/g, ' ').slice(0, 34);
    need(cost <= purse_, 'That backstory costs more than you have.'); need(name.length > 1 && !badName(name), 'That name is taken, or should be.'); need([0, 1, 2, 3, 4, 5].includes(o.face), 'Pick a founder.');
    const me = String(o.me || '').trim().replace(/\s+/g, ' ').slice(0, 18); need(!me || !badName(me), 'That name is taken, or should be.');
    const s = {
      v: 4, unit: UNIT, seed, name, ...(me ? { me } : {}), prefix: drugCode(name), face: o.face, pick: [o.background, o.city, o.asset], city: c[3], cash: purse_ - cost, hype: b[2] + c[2] + a[2], born: now, clock: now, fade: 0, month: 0,
      drug: { no: 1, code: `${drugCode(name)}-101`, name: `${drugCode(name)}-101`, tgt: null, ind: null, from: 1, at: now, month: 0, backup: false, lite: false }, old: [], limbo: null, end: null, st: { 1: fresh() }, jobs: {}, rounds: {}, best: 0, peak: 1, frac: 0,
      causes: {}, closet: [], bites: 0, sold: 0, wind: 0, hist: {}, tests: null, seen: null, cuts: 0, true: 0, gold: 0, crew: { you: {} }, gone: {}, nope: {}, wilds: [], badges: {}, past, feed: [], n: 0, used: [], books: [], tool: 0, hourly: 1, loose: 1, tools: {}, cap: { inv: {}, team: [] }
    };
    s.books.push([again ? 'From your last company' : 'Your savings', purse_]); if (cost) s.books.push([again ? 'The technology' : 'Your backstory', -cost]);
    feed(s, now, 'open', 'opening');
    return s;
  }
  const blocked = /\b(pfizer|novartis|roche|moderna|bayer|merck|sanofi|astrazeneca|theranos|genentech|eli lilly|novo nordisk|biontech|gilead|amgen|abbvie|johnson & johnson|nazis?|rape|rapist|hitler|fags?|faggots?|cunts?|isis|kkk)\b|fuck|shit|nigg/i, badName = n => blocked.test(n) || /[<>{}]/.test(n);

  /* ---------- the player's own drug ---------- */
  // Every drug starts as a code from the company name: Placebo & Sons makes PLS-101. A backup is PLS-102, a new idea PLS-201.
  // After Phase I it gets a name of its own, built like real generic names: domasiran. The server makes sure that no two companies share a prefix and no two drugs a name.
  const FILLER = /^(the|a|an|of|and|for|to|in|bio|biotech|labs?|inc|ltd|llc|gmbh|therapeutics|pharma|sciences|company|co)$/i, RUDE = /^(ass|cum|die|fag|fat|fuc|fuk|gay|god|gun|hiv|jew|jiz|kkk|nig|ngr|naz|ped|pis|poo|rap|sex|sht|slt|tit|vag|wtf|cnt|dik|dck|hoe|std)$/i;
  function drugCode(name) {
    const words = String(name).replace(/[łŁ]/g, 'l').replace(/[øØ]/g, 'o').replace(/ß/g, 'ss').replace(/[æÆ]/g, 'ae').normalize('NFD').replace(/[^A-Za-z0-9 &.\-]/g, '').split(/[^A-Za-z]+/).filter(Boolean), main = words.filter(w => !FILLER.test(w)), w = main.length ? main : words;
    const all = [w.length > 2 ? w[0][0] + w[1][0] + w[2][0] : '', w.length > 1 ? w[0].slice(0, 2) + w[1][0] : '', w[0] ? w[0][0] + w[0].slice(1).replace(/[aeiou]/gi, '').slice(0, 2) : '', (w[0] || '').slice(0, 3)];
    return (all.find(c => c.length === 3 && !RUDE.test(c)) || 'BVX').toUpperCase();
  }
  // Other prefixes for the same company, when somebody has the first one already
  const drugCodes = name => { const l = String(name).normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase(), out = new Set(); for (let i = 1; i < l.length; i++) for (let k = i + 1; k < l.length; k++) out.add(l[0] + l[i] + l[k]); return [...out].filter(c => !RUDE.test(c)); };
  const prefix = s => s.prefix || drugCode(s.name);
  const drugName = (s, no = s.drug.no) => (no === s.drug.no ? s.drug.name : s.old.find(o => o.no === no)?.name) || `${prefix(s)}-${no}01`;
  const codeOf = s => s.drug.code || (/-\d+$/.test(drugName(s)) ? drugName(s) : `${prefix(s)}-${s.drug.no}01`);
  const nextName = (s, backup) => backup ? codeOf(s).replace(/\d+$/, d => +d + 1) : `${prefix(s)}-${Math.floor(+/\d+$/.exec(codeOf(s))[0] / 100) + 1}01`;
  // The ending tells the technology, as in real life. The front takes its sound from the company. roll: how often another name was asked for.
  const ENDING = { small: 'stat', novel: 'ant', antibody: 'tug', adc: 'tug', rna: 'siran', cell: 'cel', gene: 'gene' }, CON = [...'bdfglmnrstvz'], VOW = [...'aeiou'];
  const UGLY = /cum|fag|fuc|fuk|shi?t|nig|rap[ei]|tit|slut|cunt|di[ck]k?|pis|poo|sex|jew|naz|hiv|gay|anus|anal|porn|kil|dead|die|coc|pus|vag|ped|fat|hoe|ass|bum|god|mor[ot]|cancer|tum/;
  function generic(s, roll = s.drug.roll || 0) {
    const kind = tech(s), words = s.name.normalize('NFD').replace(/[^A-Za-z ]/g, '').toLowerCase().split(' ').filter(w => w.length > 2 && !FILLER.test(w) && !/^(not|my|and|did|who|was|et|al)$/.test(w));
    for (let k = 0; ; k++) {
      const at = q => draw(s, `name${s.drug.no}.${roll}.${k}.${q}`), pick = (q, a) => a[Math.floor(at(q) * a.length)], w = words.length && k < 40 ? pick('w', words) : 'biovibe', x = (/^[^aeiou]{0,2}[aeiou][^aeiou]?/.exec(w) || ['bi'])[0].replace(/[^a-z]/g, '');
      const front = x + (/[aeiou]$/.test(x) ? pick('a', CON) : '') + pick('b', VOW) + (at('c') < 0.45 || x.length < 3 ? pick('d', CON) + pick('e', VOW) : ''), name = front + ENDING[kind]; if (UGLY.test(name) || s.old.some(o => o.name?.split(' ')[0] === name)) continue;
      return kind === 'gene' ? `${name} ${pick('f', CON)}${pick('g', VOW)}${pick('h', CON)}avec` : kind === 'adc' ? name + ' vedotin' : name;
    }
  }
  // A drug keeps its code until Phase I is done. From then on the player can name it, once and for good.
  const PHASE1 = 7, christened = s => !!s.st[PHASE1]?.done || Object.keys(s.st).some(n => n > PHASE1);
  const nameless = s => !s.end && !s.limbo && s.drug.name === s.drug.code && christened(s), TRIES = 60;
  // The shorter the front of a name, the easier it is to say: 0 catchy, 1 all right, 2 a mouthful
  const mouthful = name => { const n = name.split(' ')[0].replace(new RegExp(`(${Object.values(ENDING).join('|')})$`), '').length; return n < 5 ? 0 : n < 6 ? 1 : 2; };
  // Three names to pick from, one of each kind if possible. free: which names nobody has, known to the server.
  function nameIdeas(s, free = () => true) {
    const all = Array.from({ length: TRIES }, (_, roll) => ({ roll, name: generic(s, roll) })).filter((o, i, a) => free(o.name) && a.findIndex(x => x.name.split(' ')[0] === o.name.split(' ')[0]) === i), one = all.filter((o, i) => all.findIndex(x => mouthful(x.name) === mouthful(o.name)) === i);
    return [...one, ...all.filter(o => !one.includes(o))].slice(0, 3).sort((a, b) => a.roll - b.roll);
  }
  function christen(s, now, roll) {
    need(nameless(s), 'This drug can’t get a name now.'); need(Number.isInteger(roll) && roll >= 0 && roll < TRIES, 'Pick one of the names.'); s.drug.roll = roll; s.drug.name = generic(s); const k = mouthful(s.drug.name), h = gain(s, B.naming.hype[k]);
    return { h, r: 0, out: [feed(s, now, 'named', 'drug', { was: s.drug.code, k, h })] };
  }
  const asset = s => C.assets[s.pick[2]], tech = s => C.tech[s.pick[2]], story = s => (s.drug.no - 1) % 3;
  const target = s => s.drug.tgt === null ? null : asset(s).targets[s.drug.tgt];
  const illness = ([id, score, text, style]) => { const d = C.diseases[id], m = C.measures[id]; return { id, n: d[0], s: d[1], need: d[2], r: [[score, text], d[3], d[4], d[5]], style, feel: m[0], marker: m[1], std: m[2], cancer: m[3] === 'c', who: m[4] }; };
  const diseases = s => (target(s) || asset(s).targets[0]).inds.map(illness), disease = s => s.drug.ind === null ? null : diseases(s)[s.drug.ind];
  const fact = (s, key) => draw(s, `fact:${s.drug.no}:${key}`) < 0.5;
  // What a decision depends on: a fact from a report, an earlier choice, or the disease itself.
  function known(s, d) {
    if (!d) return false;
    if (typeof d === 'string') return fact(s, d);
    if (d.eq) return s.hist[d.eq[0]]?.choice === d.eq[1];
    if (d.std) return !!disease(s)?.std;
    if (d.sick) return !!disease(s)?.cancer || ['adc', 'cell', 'gene'].includes(tech(s)); // risks only patients should take
    return false;
  }
  // Texts may differ by technology: {small: …, antibody: …, else: …}
  // rare: a small trial for a rare disease, or a living drug made for few people. young: the patients are children.
  const rare = s => C.rare.includes(disease(s)?.id) || ['cell', 'gene'].includes(tech(s)), young = s => disease(s)?.id === 'dmd';
  const variant = (s, t) => t && typeof t === 'object' && !Array.isArray(t) ? ('rare' in t && rare(s) ? t.rare : 'young' in t && young(s) ? t.young : undefined) ?? t[tech(s)] ?? (tech(s) === 'novel' ? t.small : undefined) ?? t.else : t;
  function fill(s, t, more = {}) {
    const d = disease(s), a = asset(s), few = rare(s), v = { many: few ? 'a hundred' : 'a thousand', all: few ? 60 : 200, known: few ? 15 : 60, total: few ? 104 : 804, more: few ? 105 : 805, dose: ['cell', 'gene'].includes(tech(s)) ? 'units' : 'mg', ind: d?.s || 'the disease', target: target(s)?.n || 'your target', feel: d?.feel || 'what patients feel', marker: d?.marker || 'a lab number', std: d?.std || 'nothing', who: d?.who || 'adults with the disease', name: s.name, tech: a.tech, drug: a.drug, code: drugName(s), short: drugCode(s.name), no: s.drug.no, years: Math.max(1, Math.round(s.month / 12)), drugs: s.drug.no === 1 ? 'one drug' : `${s.drug.no} drugs`, ...more };
    return String(variant(s, t)).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '').replace(/^[a-z]/, c => /^\{/.test(String(variant(s, t))) ? c.toUpperCase() : c);
  }

  /* ---------- stages and steps ---------- */
  const steps = (s, n) => n === 1 ? C.jobs : C.stories[story(s)][n], reports = (s, n) => n === 1 ? C.reports : C.cases[story(s)][n];
  const active = s => s.end || s.limbo ? [] : Object.keys(s.st).map(Number).filter(n => !s.st[n].done), focus = s => active(s)[0] || 0;
  const step = (s, n) => steps(s, n)[s.st[n].i], roundAt = n => n === 5 ? 4 : n, round = (s, n) => s.rounds[roundAt(n)] || { seats: [] };
  const everyone = s => sum(Object.keys(s.st).map(n => s.st[n].done ? steps(s, +n).length : s.st[n].i));
  // One option: key, name, line, paid, style, scene, ratings, note, what it can cause later, icon
  function options(s, n, i) {
    const o = n === 1 && i === 0 ? asset(s).targets.map((t, k) => [ABC[k], t.n, '', 0, t.style, 'dock', t.r]) : n === 1 && i === 1 ? diseases(s).map((d, k) => [ABC[k], d.s, d.n, 0, d.style, 'date', d.r]) : null;
    if (o) return o;
    const j = steps(s, n)[i], yes = +known(s, j.dep), v = x => { x = Array.isArray(x) ? x[yes] : x; x = variant(s, x); return Array.isArray(x) ? x[yes] : x; };
    return j.options.map((x, k) => [ABC[k], fill(s, v(x[0])), fill(s, v(x[1])), x[2], v(x[3]), fill(s, v(x[4])), null, x[5] ? fill(s, v(x[5])) : '', x[7] ? fill(s, v(x[7])) : '', v(j.icons[k])]);
  }
  // The order on the screen. It differs from company to company, so no position is the good one.
  const shown = (s, n, i) => shuffle(s, `opt${s.drug.no}.${n}.${i}`, options(s, n, i));
  const effect = (style, n = 1) => { const e = B.decisions.effects[style]; return e && !e.sound ? { ...e, risk: B.decisions.weakRisk[n - 1] } : e; }, sound = style => !!effect(style)?.sound;
  const best = (s, n, i) => options(s, n, i).filter(o => sound(o[4])).sort((a, b) => (b[4] === 'smart') - (a[4] === 'smart'))[0]?.[0];
  function why(s, n, i, k) {
    const j = steps(s, n)[i];
    if (n > 1 || i > 1) { const w = j.why; return fill(s, Array.isArray(w) ? w[+known(s, j.dep)] : w); }
    const o = options(s, n, i).find(x => x[0] === k), r = o[6], low = [...r].sort((a, b) => a[0] - b[0])[0];
    if (sound(o[4])) return 'The evidence is on your side.';
    return i === 1 && r[0][0] === 1 ? `The biology does not fit. ${r[0][1]}` : `Tempting, but there is a problem. ${low[1]}`;
  }
  // The joke of the same card. A weak choice has its own where the usual one would not fit (sour).
  function joke(s, n, i, ok) { const j = steps(s, n)[i], x = !ok && j.sour || j.result; return fill(s, Array.isArray(x) ? x[+known(s, j.dep)] : x); }
  // The sentence a failure card uses when this choice was the cause.
  function later(s, n, i, o) {
    if (o[8]) return o[8];
    const low = o[6] && [...o[6]].sort((a, b) => a[0] - b[0])[0];
    return low ? `You knew this in stage 1: ${low[1].charAt(0).toLowerCase() + low[1].slice(1)}` : '';
  }

  /* ---------- money ---------- */
  // Bought cash (paid) is part of cash and is spent last. paidR is the same money in millions, for the next company and for refunds.
  const PART = 1e6, dip = (s, left) => { s.paid = left; s.paidR = left / PART; };
  // Until 24 December 2026 every amount was a hundredth of what it is now. Companies from before are converted once, when they are opened.
  // Until 26 December 2026 people and firms were paid once for a whole stage. Whoever was paid for an open stage works on in it, on every step they fit, without paying again.
  // After that they are free to be hired by the hour like everybody else.
  const hourly = s => {
    if (!s || s.hourly) return s; const old = s.crew || {}, all = !s.deals, had = (n, id) => all || old[id].deal?.[n]; s.hourly = 1; s.frac = 0; s.nope = {}; s.crew = { you: {} }; s.gone ||= {};
    for (const n of active(s)) { const st = s.st[n], j = s.jobs[n], big = [...(st.heavy ? ['heavy'] : []), ...Object.keys(st.big || {})], ids = Object.keys(old).filter(id => id !== 'you' && had(n, id)); if (ids.length + big.length) st.paid = [...ids, ...big]; delete st.heavy; delete st.big;
      if (j) { j.with = [...new Set([j.who, ...(j.help || []), ...(j.big || (j.heavy ? ['heavy'] : []))])].filter(id => id && id !== 'you'); for (const k of ['who', 'help', 'big', 'heavy']) delete j[k]; } }
    if (s.limbo) { const ids = Object.keys(old).filter(id => id !== 'you' && had(s.limbo.restart, id)); if (ids.length) s.limbo.paid = ids; }
    for (const j of Object.values(s.jobs || {})) { j.with ||= []; j.power = power(s, j.n, j.i); }; for (const k of ['owe', 'deals', 'slots', 'desks']) delete s[k]; return s;
  };
  // For two hours on 25 December 2026 drugs got their names with the disease. Those go back to their code.
  const named = s => {
    if (!s) return s; const code = /-\d+$/; s.drug.code ||= codeOf(s); s.prefix ||= s.drug.code.replace(code, '');
    if (!christened(s)) { if (s.drug.name !== s.drug.code) { s.drug.name = s.drug.code; delete s.drug.roll; s.feed = s.feed.filter(f => f.kind !== 'named' || f.key !== 'drug' || f.no !== s.drug.no); } }
    for (const o of s.old) if (o.stage <= PHASE1 && !code.test(o.name || '')) { o.name = o.no === s.drug.no ? s.drug.code : `${prefix(s)}-${o.no}01`; s.feed = s.feed.filter(f => f.kind !== 'named' || f.key !== 'drug' || f.no !== o.no); }
    return s;
  };
  // On 25 December 2026 fixed rounds went away. Money that was raised stays, and whoever invested in an open stage counts for its five places.
  const loose = s => { if (s && !s.loose) { for (const r of Object.values(s.rounds || {})) { const had = (r.seats || []).map((x, i) => x && { ...x, ...(i ? {} : { lead: 1 }), old: 1 }).filter(Boolean); r.seats = [...Array(INV.length).fill(null), ...had]; r.k ??= 1; delete r.closed; delete r.total; } if (s.paid) s.paidR = s.paid / PART; s.loose = 1; } return s; };
  const renamed = s => { for (const b of s?.books || []) if (b[0] === 'Foundation for Unlikely Medicines') b[0] = GIVER; return s; };
  // A company from before instruments were for sale owns those of the stages it has reached.
  // For an hour on that day the bonus of a small game shared its field with the stage the stock market has paid for.
  const equipped = s => { if (s?.ahead < 1) { s.early = s.ahead; delete s.ahead; } if (s && !s.tools) s.tools = Object.fromEntries(C.instruments.filter(t => t.n <= Math.max(s.peak || 1, ...Object.keys(s.st || {}))).map(t => [t.id, 1])); return s; };
  const UNIT = 100, upgrade = s => {
    if (!s || s.unit === UNIT) return equipped(renamed(loose(named(hourly(s))))); const up = (o, ...keys) => { if (o) for (const k of keys) if (typeof o[k] === 'number') o[k] *= UNIT; };
    up(s, 'cash', 'paid'); s.books.forEach(b => up(b, 1)); s.feed.forEach(f => up(f, 'cash', 'total', 'sum')); (s.closet || []).forEach(c => up(c, 'gift')); Object.values(s.crew || {}).forEach(c => up(c, 'paid'));
    Object.values(s.jobs || {}).forEach(j => up(j, 'spent', 'fee', 'cash')); Object.values(s.st || {}).forEach(x => (x.choices || []).forEach(c => up(c, 'cash'))); Object.values(s.rounds || {}).forEach(r => { up(r, 'total'); (r.seats || []).forEach(x => up(x, 'amount')); });
    s.unit = UNIT; return equipped(renamed(loose(named(hourly(s)))));
  }, load = text => upgrade(JSON.parse(text));
  const purse = s => s.cash - (s.keep ? s.paid || 0 : 0);
  const add = (s, label, x) => { s.cash += x; if (s.paid > s.cash) { dip(s, Math.max(0, s.cash)); s.paidUsed = 1; } if (label === null) return; s.books.push([label, x]); if (s.books.length > 400) { const [a, b] = s.books.splice(0, 2); s.books.unshift(['Earlier', a[1] + b[1]]); } };
  // Pay, rent and equipment run by the hour and stand in the books as one line.
  const PAY = 'Running costs', drain = (s, x) => { const b = s.books.find(b => b[0] === PAY); if (!b) return add(s, PAY, -x); add(s, null, -x); b[1] -= x; };
  // The more hype there is, the less anything adds: from B.hype.hard.from on every point counts for less, and at B.hype.hard.top for nothing. Losses count in full.
  // Returns what the player sees: by how much the number on the screen moves.
  const gain = (s, x) => {
    if (x <= 0) { s.hype = clamp(s.hype + x, 0, 100); return x; } const { from, top } = B.hype.hard, was = Math.round(s.hype);
    for (; x > 0; x--) s.hype += Math.min(1, x) * clamp((top - s.hype) / (top - from), 0, 1); s.hype = clamp(Math.round(s.hype * 100) / 100, 0, 100); return Math.round(s.hype) - was;
  };
  const lite = (s, n) => s.drug.lite && n === 3 ? B.backup.stage3 : 1;
  const study = (s, n, i, extra) => Math.ceil(ST(n).studyCost[i] * s.city * lite(s, n) * (s.st[n]?.redo && s.st[n].i === i ? B.setbacks.medium.cost : 1)) + (extra ? Math.ceil(ST(n).studyCost[i] * B.decisions.fundedShare) : 0);
  const funded = (s, n, i, k) => !(n === 1 && i < 2) && !!options(s, n, i).find(o => o[0] === k)?.[3];
  // What the steps left in the open stages still cost. Extras may not touch that money.
  // Between two drugs it is the whole stage the next one starts in, so nobody can hire themselves broke while choosing an idea.
  const reserve = (s, skip) => s.limbo ? sum(ST(s.limbo.restart).studyCost.map(c => Math.ceil(c * s.city))) : sum(active(s).map(n => { const st = s.st[n], from = st.ready ? 99 : st.i + (s.jobs[n] || skip === n ? 1 : 0); return sum(steps(s, n).map((_, i) => i >= from ? study(s, n, i) : 0)); })) + gearLeft(s, active(s).flatMap(n => { const st = s.st[n], from = st.ready ? 99 : st.i + (s.jobs[n] || skip === n ? 1 : 0); return steps(s, n).map((_, i) => [n, i]).filter(x => x[1] >= from); }));
  /* ---------- what a step must have: its expenses, a piece of equipment and a minimal team ---------- */
  // Equipment is bought once, comes with somebody who runs it, costs money every hour, and is used in several steps, also for the next drug. It can be sold for a part of its price.
  const toolAt = (n, i) => C.instruments.find(t => t.steps.includes(`${n}.${i + 1}`)), tool = id => C.instruments.find(t => t.id === id), toolPrice = t => B.tools[t.id].price, toolValue = t => Math.round(toolPrice(t) * B.resale), lacks = (s, n, i = s.st[n].i) => { const t = toolAt(n, i); return t && !s.tools?.[t.id] ? t : null; };
  // What the equipment costs an hour. A 1 stands for equipment of companies from before it had running costs.
  const upkeep = s => sum(Object.keys(s.tools || {}).map(id => s.tools[id] === 1 ? 0 : B.tools[id].hour));
  // Everybody a stage needs, the founder included. Never more than can still be found.
  const crewFor = (s, n) => Math.max(1, Math.min(T.crew[n - 1], 1 + staff(s).length + pool(s).length)), missing = (s, n) => Math.max(0, crewFor(s, n) - 1 - staff(s).length);
  const gearLeft = (s, list) => sum([...new Set(list.map(([n, i]) => lacks(s, n, i)).filter(Boolean))].map(toolPrice)), gearCost = (s, n, i = s.st[n].i) => gearLeft(s, [[n, i]]);
  // The first hour of the cheapest people who are missing
  const crewCost = (s, n) => { const k = missing(s, n); return k ? burn(s) + sum(pool(s).map(m => wage(s, m.id)).sort((a, b) => a - b).slice(0, k)) : 0; };
  const least = (s, n, i = s.st[n].i) => study(s, n, i) + gearCost(s, n, i) + crewCost(s, n);
  const deliver = (s, now, t) => { add(s, t.name, -toolPrice(t)); (s.tools ||= {})[t.id] = Math.max(2, now); };
  // Would this price leave the rest of the stage unpaid? The equipment the step still needs comes on top. The step itself is always allowed.
  const tight = (s, n, cost, i = s.st[n].i) => { const t = lacks(s, n, i); return cost > study(s, n, i) && purse(s) - cost - (t ? toolPrice(t) : 0) < reserve(t ? { ...s, tools: { ...s.tools, [t.id]: 1 } } : s, n) - coming(s); };
  function equip(s, now, id) {
    const t = tool(id), n = active(s).find(n => !s.st[n].ready && !s.jobs[n] && lacks(s, n) === t); need(t && n, 'Nothing needs that right now.');
    const cost = toolPrice(t); need(cost + study(s, n, s.st[n].i) <= purse(s), 'Not enough cash for it and the step.');
    deliver(s, now, t); return { id, cost };
  }
  const inUse = (s, id) => Object.values(s.jobs).some(j => toolAt(j.n, j.i)?.id === id);
  function scrap(s, now, id) {
    const t = tool(id); need(t && s.tools?.[id], 'You do not own that.'); need(!inUse(s, id), 'A running step needs it.'); const cash = toolValue(t); delete s.tools[id]; add(s, `Sold: ${t.name}`, cash); return { id, cash };
  }

  /* ---------- investors ---------- */
  // Evidence is 10 for every finished stage. The score is the average of evidence and hype, and every investor has a level where they unlock.
  const INV = C.investors, MARKET = INV.findIndex(i => i.market), finished = s => { if (s.end?.kind === 'approved') return LAST; const a = active(s), top = Math.max(1, s.limbo?.restart || 1, ...a); let k = 0; for (let n = 1; n < top; n++) if (!a.includes(n)) k++; return k; };
  const evidence = s => 10 * finished(s), score = s => (evidence(s) + Math.round(s.hype)) / 2, level = i => INV[i].level;
  // What a stage is worth to investors: the first one brings min, each further one the same share of the rest. No new money for a stage the stock market has paid in advance.
  const factor = (s, n) => s.rounds[roundAt(n)]?.k ?? (s.ahead === roundAt(n) ? 0 : (roundAt(n) <= s.best ? B.rounds.repeatMilestone : 1) * (s.ipo && s.hype < B.ipo.cold ? B.ipo.coldPays : 1));
  // Risk takes its whole share of every check: with 90% risk a tenth is left. In stage 1 everybody signs the same small check, never under SEED.least or over SEED.most.
  // Stages 4 and 5 share their investors, who look at the riskier one.
  const SEED = B.investors.seed, places = n => n === 1 ? SEED.places : B.investors.perStage, seedCheck = s => Math.round(clamp(SEED.full * (100 - risk(s, 1)) / 100, SEED.least, SEED.most) / 100) * 100;
  // What the backstory did cost, as a share of B.late.full. It lowers the inherited risk a little from the first stage on, and from B.late.from to B.late.to it brings bigger checks and cheaper people, more with every stage.
  const back = s => ['background', 'city', 'asset'].reduce((k, x, i) => k + B.start[x][s.pick[i]][1], 0) / B.late.full, late = n => clamp((n - B.late.from) / (B.late.to - B.late.from), 0, 1), fame = (s, n) => 1 + B.late.checks * back(s) * late(roundAt(n)), kin = s => B.late.wages * back(s) * late(focus(s) || 1);
  const inherited = (s, n) => (n === 1 ? SEED.risk : ST(n).odds.medium) * (1 - B.risk.backstory[n - 1] * back(s));
  const shy = (s, n) => Math.max(...[n, ...active(s).filter(k => k > 1 && roundAt(k) === roundAt(n))].map(k => s.st[k] ? risk(s, k) : inherited(s, k))) / 100;
  const terms = (s, n) => { const r = ST(roundAt(n)).round, k = factor(s, n), c = n === 1 && k * seedCheck(s), q = n === 1 || k * fame(s, n) * (1 - shy(s, n)); return n === 1 ? { min: c, max: c } : { min: Math.round(r.min * q), max: Math.round(r.max * q) }; };
  const taken = (s, n) => round(s, n).seats.filter(Boolean).length, led = (s, n) => round(s, n).seats.some(x => x?.lead);
  // Everybody who would invest now, the first one with the big check: never more than five in a stage. Those who are too small for the company have left, but one investor always says yes, whatever the hype.
  function table(s, n) {
    if (!n || !active(s).some(a => roundAt(a) === roundAt(n)) || factor(s, n) === 0) return []; const r = round(s, n), free_ = i => i !== MARKET && !r.seats[i], base = INV.reduce((b, v, i) => i !== MARKET && v.level <= 5 * (roundAt(n) - 1) ? i : b, 0);
    const near = INV.map((_, i) => i).filter(i => i >= base && free_(i)), open_ = near.filter(i => level(i) <= score(s)).reverse(), lead = led(s, n) ? null : s.ipo && !r.seats[MARKET] ? MARKET : roundAt(n) === 1 && !r.seats[0] ? 0 : open_[0] ?? near[0] ?? null;
    return [...(lead === null ? [] : [lead]), ...open_.filter(i => i !== lead).slice(0, Math.max(0, places(roundAt(n)) - taken(s, n) - (lead === null ? 0 : 1)))];
  }
  const isLead = (s, n, i) => !led(s, n) && table(s, n)[0] === i;
  const coming = s => s.limbo ? terms(s, s.limbo.restart).min : sum([...new Set(active(s).map(roundAt))].filter(n => !led(s, n)).map(n => terms(s, n).min)); // the first investor is guaranteed
  const free = s => purse(s) - Math.max(0, reserve(s) - coming(s));
  const seatValue = (s, n, i) => { const t = terms(s, n), x = round(s, n).seats[i]; return roundAt(n) === 1 || (x ? x.lead : isLead(s, n, i)) ? t.min : Math.round((t.max - t.min) * B.investors.share); };
  const seatOpen = (s, n, i) => table(s, n).includes(i);
  // What a grant and a sale are measured in.
  // What all investors of a stage bring together when nobody has cut its risk.
  const mediumRound = (s, n) => ST(roundAt(n)).round.max * fame(s, n) * (1 - inherited(s, n) / 100);
  function openRound(s, n) { n = roundAt(n); return s.rounds[n] ||= { seats: [], k: factor(s, n) }; }
  // Going public: possible from a score, at any stage after the first. It pays the next stage's money today, all of it from B.ipo.full on, and that stage brings no new money. In the last stage it is a smaller extra.
  const nextRound = n => roundAt(n) === 4 ? 6 : roundAt(n) + 1;
  function offer(s, at = score(s)) {
    const n = focus(s); if (!n || n < 2 || s.ipo || s.end) return null; const last = roundAt(n) >= LAST, m = nextRound(n), share = clamp(B.ipo.least + (at - B.ipo.level) / (B.ipo.full - B.ipo.level) * (1 - B.ipo.least), B.ipo.least, 1);
    return { n, last, cash: Math.round(last ? mediumRound(s, LAST) * B.ipo.last : mediumRound(s, m) * (m <= s.best ? B.rounds.repeatMilestone : 1) * share) };
  }
  const canList = s => !!offer(s) && score(s) >= B.ipo.level;
  function goPublic(s, now) {
    need(canList(s), `The stock market wants a score of ${B.ipo.level}.`); const o = offer(s); s.ipo = { n: o.n, cash: o.cash }; if (!o.last) s.ahead = nextRound(o.n); add(s, 'Going public', o.cash); const eq = dilute(s, MARKET);
    return [feed(s, now, 'listed', 'listed', { cash: o.cash, stage: o.n, last: o.last || undefined, ...eq }), badge(s, now, 'ipo')].filter(Boolean);
  }
  // The wedding gift: once, while the company is in its first stage.
  const gift = s => !s.gift && !!s.st[1] && !s.st[1].done && active(s).includes(1) && !s.end ? B.investors.gift : 0;
  function wedding(s, now) { const cash = gift(s); need(cash, 'They gave already.'); s.gift = 1; add(s, 'Your in-laws', cash); return [feed(s, now, 'gift', 'gift', { cash })]; }

  /* ---------- who owns the company ---------- */
  // The founder starts with everything. The first employees and every investment take a fixed part for good, and nobody takes the founder below the floor. Grants and bought cash take nothing.
  // Below B.equity.control the board can fire the founder. Companies from before 27 December 2026 have no cap table (cap), so nothing of this applies to them.
  const Q = B.equity, stake = s => s.cap ? 100 - s.cap.team.length * Q.employee - sum(Object.values(s.cap.inv).map(x => x[1])) : null, part = (s, x) => Math.max(0, Math.min(x, stake(s) - Q.floor)), cutOf = (s, i) => s.cap ? part(s, Q.investors[INV[i].id]) : 0;
  function dilute(s, i) { if (!s.cap) return {}; const eq = cutOf(s, i), x = s.cap.inv[INV[i].id] ||= [0, 0]; x[0]++; x[1] += eq; return { eq, own: stake(s) }; }
  function share_(s, ids) { if (s.cap) for (const id of ids) if (s.cap.team.length < Q.employees && !s.cap.team.includes(id) && part(s, Q.employee)) s.cap.team.push(id); }
  // The board looks when a step is done: hype has to be B.equity.gap points above risk. It does so from stage B.equity.from on: before that a drug has not met a person, and nobody expects more of it. A dead drug clears a warning. The first time is a warning. Whoever is still below after a step started later than that is out.
  const margin = s => Math.round(s.hype) - risk(s), shaky = s => !!s.cap && !s.end && focus(s) >= Q.from && stake(s) < Q.control && margin(s) < Q.gap, payoff = s => Math.max(Q.leave.least, stake(s) * Q.leave.perPoint);
  function board(s, at, j) {
    if (!s.cap || s.end || !focus(s)) return []; const now_ = { own: stake(s), hype: Math.round(s.hype), risk: risk(s) };
    if (!shaky(s)) { if (!s.board) return []; delete s.board; return [feed(s, at, 'board', 'calm', now_)]; }
    if (!s.board) { s.board = at; return [feed(s, at, 'board', 'warning', now_)]; } if (j.start < s.board) return [];
    const cash = payoff(s); s.end = { kind: 'fired', at, years: Math.round(s.month / 12), drugs: s.drug.no, cash, own: stake(s) }; s.jobs = {}; return [feed(s, at, 'ending', 'fired', { cash, own: stake(s) })];
  }

  /* ---------- risk ---------- */
  const at2 = n => Math.max(2, n), causes = (s, n) => s.causes[at2(n)] || [], cause = (s, n, label, r, more) => { if (r) (s.causes[at2(n)] ||= []).push([label, r, ...(more ? [more] : [])]); };
  // odds.medium is the risk a stage inherits, the most it can be before anybody makes a mistake. B.risk.bites of it is the chance of a medium setback. Whoever is signed to cut the risk takes away their share of the step, and all steps together up to B.risk.help.
  const cover = (s, n) => { const a = s.st[n]?.cov; return a ? sum(a.map(x => x || 0)) / steps(s, n).length : 0; };
  // What the risk would be with these contracts on the step
  const calmed = (s, n, i, ids) => { const cov = [...(s.st[n].cov || [])]; cov[i] = calms(ids); return risk({ ...s, st: { ...s.st, [n]: { ...s.st[n], cov } } }, n); };
  function risk(s, n = focus(s)) {
    if (!n) return 0; const base = inherited(s, n), help = n === 1 ? SEED.help : B.risk.help, k = s.st[n]?.rep ? B.setbacks.repeatOdds : 1;
    return Math.round(k * clamp(base * (1 - help * cover(s, n)) + sum(causes(s, n).map(c => c[1])), base * B.risk.floorShare, B.risk.max));
  }
  const odds = (s, n) => { const o = ST(n).odds, k = s.st[n].rep ? B.setbacks.repeatOdds : 1; return { medium: o.medium ? Math.round(risk(s, n) * B.risk.bites) : 0, bad: o.bad * k, kill: o.kill * k, risk: risk(s, n) }; };
  // Every move changes hype at once and leaves a named cause for later.
  function move(s, n, [h, r], label, more) { h = gain(s, h); cause(s, n, label, r, more); return { h, r }; }

  /* ---------- cards ---------- */
  function feed(s, now, kind, key, more = {}) {
    const f = { id: ++s.n, at: now, kind, key, no: s.drug.no, month: s.month, stage: focus(s) || undefined, ...more }; s.feed.unshift(f);
    if (s.feed.length > 260) { const i = s.feed.findLastIndex(x => ['memo', 'pitch', 'report', 'job', 'post', 'network', 'find'].includes(x.kind)); s.feed.splice(i, 1); }
    return f;
  }
  function badge(s, now, key, more) {
    if (s.badges[key] && !s.badges[key].lost) return; need(event['achievement.' + key] || event['ending.' + key], 'No badge ' + key);
    s.badges[key] = { at: now }; return feed(s, now, 'badge', key, more);
  }
  function wild(s, k) {
    k = k || shuffle(s, 'wild' + s.n + Object.keys(s.hist).length, ['night', 'second', 'press'].filter(x => !s.wilds.includes(x)))[0];
    if (!k || s.wilds.length >= C.play.wild + 1) { gain(s, 1); return null; }
    s.wilds.push(k); return k;
  }

  /* ---------- people ---------- */
  // Employees are paid by the real hour from the day they start, also while nobody plays. They all work on whatever is running.
  // Everybody and everything else is paid once, for one step, and does one of two things: cut the risk or save time (`aim`).
  // The team brings points. A step has work in it, and twice the points take half the time.
  const T = B.team, HOUR = 3600e3, staff = s => Object.keys(s.crew).filter(id => id !== 'you'), heavy = n => C.heavy[n - 1], bigOne = (n, id) => id === 'heavy' ? { id, kind: 'team', ...heavy(n) } : { kind: 'team', ...member(id) };
  const kindOf = id => { if (id === 'heavy') return 'house'; const m = member(id); return C.big.includes(m) ? 'big' : m.wage ? 'staff' : m.firm ? 'firm' : m.kind === 'agent' ? 'agent' : m.aim === 'time' ? 'gig' : 'solo'; };
  // Freelancers who save time cost as much as an AI agent and save as much. A person: not a data set, not a machine.
  const rate = id => B.tasks[{ staff: 'solo', gig: 'agent' }[kindOf(id)] || kindOf(id)], person = id => ['solo', 'gig'].includes(kindOf(id)) && !member(id).icon;
  const aim = id => id === 'heavy' ? 'time' : member(id).aim || (['agent', 'big', 'firm'].includes(kindOf(id)) ? 'time' : 'risk'), share = id => rate(id)[aim(id)] || 0;
  const calms = ids => Math.min(1, sum(ids.filter(id => aim(id) === 'risk').map(share))), hurry = ids => ids.filter(id => aim(id) === 'time').reduce((k, id) => k * (1 - share(id)), 1);
  const cut = s => (B.wages.hypeDiscount.filter(x => s.hype >= x[0]).pop() || [0, 0])[1], wage = (s, id) => clamp(Math.round(member(id).wage * B.wages.city[s.pick[1]] * (1 - kin(s)) * (100 - cut(s)) / 100 / B.wages.roundTo) * B.wages.roundTo, B.wages.min, B.wages.max);
  const officeFor = k => T.offices.filter(o => k >= o.from).at(-1), office = s => officeFor(staff(s).length), pay = s => sum(staff(s).map(id => s.crew[id].wage)), burn = s => s.end ? 0 : pay(s) + office(s).lease + upkeep(s);
  // The moment the money is gone, if nothing else happens.
  const dryAt = s => { const b = burn(s); return b ? s.clock + Math.max(0, Math.ceil((Math.max(0, purse(s)) * HOUR - s.frac) / b)) : Infinity; };
  const fitsStep = (n, i, id) => id === 'heavy' || (member(id).steps || member(id).good || []).includes(`${n}.${i + 1}`);
  // The first two steps are for the founder alone. After that the company can hire and sign contracts.
  const open_ = (s, n = 1, i = s.st[1]?.i ?? 9) => s.peak > 1 || n > 1 || i > 1;
  // Whoever can be signed for one step. Paid already (from before pay by the hour) or bought for good: they help without another fee.
  const own = (s, n, i, id) => !!(s.st[n]?.paid?.includes(id) || s.own?.[id]) && (kindOf(id) !== 'big' || fitsStep(n, i, id));
  // At most three ways to save time and three to cut the risk: a small, a medium and a big one. A bigger price always does more.
  const size = id => ({ solo: 0, gig: 0, agent: 0, firm: 1, house: 1, big: 2 })[kindOf(id)], AIMS = ['risk', 'time'];
  function offers(s, n, i = s.st[n].i) {
    if (!open_(s, n, i)) return [];
    const all = ['heavy', ...C.crew.filter(m => m.id !== 'you' && !m.wage && (m.from || 1) <= n && (m.kind === 'agent' || fitsStep(n, i, m.id))).map(m => m.id), ...C.big.filter(b => fitsStep(n, i, b.id)).map(b => b.id)];
    // Every step has at least one freelancer: if nobody of them cuts the risk, one of them saves time. Otherwise the dice decide, three to one against an AI agent.
    let met = false; const pick = (a, k) => { const key = `offer${n}.${i}${a}${k}`; let L = all.filter(id => aim(id) === a && size(id) === k); if (a === 'time' && !k) { const P = L.filter(person); if (P.length && (!met || draw(s, key) < .75)) L = P; else L = L.filter(id => !person(id)); }
      if (L.length > 1) L = shuffle(s, key, L); const id = L.find(x => own(s, n, i, x)) || L[0]; met ||= !!id && person(id); return id || []; };
    const ids = AIMS.flatMap(a => [0, 1, 2].flatMap(k => pick(a, k)));
    return [...new Set([...ids, ...free4(s, n, i)])];
  }
  const price = (s, n, i, id) => own(s, n, i, id) ? 0 : rate(id).price[n - 1], points = (n, i, id) => member(id).pts * (fitsStep(n, i, id) ? T.fits : 1);
  const free4 = (s, n, i) => open_(s, n, i) ? [...(s.st[n]?.paid || []), ...Object.keys(s.own || {})].filter(id => own(s, n, i, id)) : [], team = (s, n, i, with_) => [...new Set([...free4(s, n, i), ...with_])];
  // What the team brings to a step. Two steps at the same time share it.
  const power = (s, n, i) => (T.founder + sum(staff(s).map(id => points(n, i, id)))) / (Object.values(s.jobs).filter(j => j.n !== n).length + 1);
  // Whoever joins or leaves changes the speed of everything that runs.
  function repace(s, now) {
    for (const j of Object.values(s.jobs)) { const p = power(s, j.n, j.i), k = j.power / p; if (k === 1) continue; j.power = p; for (const x of ['hit', 'card', 'due']) if (j[x] > now) j[x] = now + Math.max(1, Math.round((j[x] - now) * k)); j.total = Math.max(1, (j.due - j.start) / 1000); }
  }
  function quote(s, n, choice, with_ = [], i = s.st[n].i) {
    const on = team(s, n, i, with_), st = s.st[n], quick = steps(s, n)[i].fast && known(s, steps(s, n)[i].fast) ? C.play.asked : 1, p = st.played[i], done = p === undefined || st.redo ? 0 : C.play.cut[p], pts = power(s, n, i);
    const calm = staff(s).some(id => fitsStep(n, i, id)) || on.some(id => aim(id) === 'risk');
    return {
      seconds: Math.max(T.minSeconds, Math.round(ST(n).seconds[i] * lite(s, n) * quick * T.work[n - 1] * T.founder / pts * hurry(on) * (1 - done) * (1 - (s.early || 0)))), on, points: pts,
      study: study(s, n, i, !st.redo && funded(s, n, i, choice)), fee: sum(on.map(id => price(s, n, i, id))), risk: Math.round(T.mishap * (calm ? C.play.calm : 1))
    };
  }
  const now_ = s => focus(s) || s.limbo?.restart || 1;
  const isLast = (s, n, i = s.st[n].i) => i === steps(s, n).length - 1;
  // Whoever never asked gets the first check with the last booking of the stage, so no company loses it. Stages 4 and 5 share their investors.
  const closes = (s, n) => isLast(s, n) && !led(s, n) && terms(s, n).min > 0 && !active(s).some(m => m !== n && roundAt(m) === roundAt(n) && !(s.st[m].ready || s.jobs[m]?.last));
  const sign = (s, n, i, ids) => sum(ids.map(id => { const x = price(s, n, i, id); if (x) add(s, `${bigOne(n, id).name}, ${steps(s, n)[i].id}`, -x); if (x && member(id)?.hype) gain(s, member(id).hype); return x; }));
  // Badges for unusual teams
  function crowd(s, now, with_) {
    const bots = with_.filter(id => member(id)?.kind === 'agent').length, pro = staff(s).some(id => member(id).kind === 'expert') || with_.some(id => member(id)?.kind === 'expert');
    if (bots) badge(s, now, 'first_ai'); if (bots && pro) badge(s, now, 'supervised'); if (bots > 1 && pro) badge(s, now, 'expert_ai'); if (bots > 1) badge(s, now, 'ai_five'); if (with_.includes('agi')) badge(s, now, 'agi');
  }
  function book(s, now, n, choice, ids = []) {
    const st = s.st[n]; need(active(s).includes(n) && !st.ready, 'That stage is not open.'); need(!s.jobs[n], 'One job at a time in each stage.');
    const i = st.i, redo = st.redo, J = steps(s, n)[i], id = J.id, may = offers(s, n, i); need(new Set(ids).size === ids.length && ids.every(x => may.includes(x)), 'They can’t help with this step.');
    if (redo) choice = st.choices[i].choice;
    if (n === 1 && i === 0) need(s.tests, 'Look at the tests first.'); if (n === 1 && i === 1) need(s.seen, 'Meet them first.');
    const o = options(s, n, i).find(x => x[0] === choice); need(o, 'Pick one of the options.');
    // The equipment it still needs is a part of the price of the step. People have to be hired before.
    const q = quote(s, n, choice, ids), cost = q.study + q.fee, t = lacks(s, n, i); need(cost + (t ? toolPrice(t) : 0) <= purse(s), 'Not enough cash.'); need(!tight(s, n, cost), 'That would leave the rest of the stage unpaid.');
    { const k = missing(s, n); need(!k, `This step needs ${k} more ${k > 1 ? 'people' : 'person'}.`); } if (t) deliver(s, now, t);
    if (closes(s, n)) unasked(s, now, n); delete s.early;
    if (n === 1 && i === 0) s.drug.tgt = ABC.indexOf(choice); if (n === 1 && i === 1) { s.drug.ind = ABC.indexOf(choice); }
    if (q.study) add(s, `${id} ${C.items[n - 1][i]}`, -q.study);
    (st.cov ||= [])[i] = calms(q.on);
    const fee = sign(s, n, i, q.on);
    let got = {}, ok = true, bill = 0;
    if (redo) ok = st.choices[i].ok;
    else if (o[4] === 'short') { // looks great, pays now, goes into the closet
      const e = event[J.cut]; bill = Math.round(ST(n).studyCost[i] * B.shortcuts.saves); ok = null;
      add(s, `${id} shortcut`, bill); const up = gain(s, B.shortcuts.hype); s.cuts++; s.closet.push({ id: J.cut, step: id, stage: e.bite.stage, sev: e.bite.severity, gift: bill, label: o[1] }); got = { h: up, r: 0, closet: true, cash: bill };
    } else { const fx = effect(o[4], n), l = later(s, n, i, o); ok = fx.sound; got = move(s, n, [st.rep ? 0 : fx.hype, fx.risk], `${id} You chose “${o[1]}”`, fx.risk > 0 ? { step: id, later: l } : null); }
    if (!redo) { st.choices[i] = { choice, ok, style: o[4], ...got }; s.hist[id] = { choice, ok, style: o[4] }; if (J.flag?.[choice]) s.drug[J.flag[choice]] = true; }
    const key = `${s.drug.no}.${id}.${st.tries}`, hit = draw(s, 'hit' + key) * 100 < q.risk, ms = q.seconds * 1000, last = isLast(s, n);
    s.jobs[n] = { n, i, choice, ok, with: q.on, power: q.points, start: now, due: now + ms, total: q.seconds, spent: cost, fee, hit: hit ? now + Math.round(ms * 0.45) : 0, card: now + Math.round(ms * 0.3), key, last, redo, ...got };
    crowd(s, now, q.on); repace(s, now);
    if (last && ST(n).odds.medium) s.jobs[n].odds = odds(s, n);
    if (s.jobs[4] && s.jobs[5]) badge(s, now, 'two_tracks'); if (s.closet.length > 2) badge(s, now, 'closet');
    if (J.star?.[choice]) badge(s, now, J.star[choice]); if (s.drug.backup) badge(s, now, 'insured'); if (n > 1 && s.cash < terms(s, n).min / 100) badge(s, now, 'dusty');
    return s.jobs[n];
  }
  // What saves time can also be signed while the step runs, one or several at once. It is for this step, like every contract.
  function joinQuote(s, now, n, who) {
    const j = s.jobs[n], ids = [who].flat(); if (!j || !ids.length || new Set(ids).size < ids.length || ids.some(id => j.with.includes(id) || !offers(s, n, j.i).includes(id) || aim(id) !== 'time')) return null; const left = Math.max(0, j.due - now);
    return { ids, cost: sum(ids.map(id => price(s, n, j.i, id))), left: Math.min(left, Math.max(T.minSeconds * 1000, Math.round(left * hurry(ids)))) };
  }
  function join(s, now, n, who) {
    const q = joinQuote(s, now, n, who), j = s.jobs[n]; need(q, 'They can’t speed this one up.'); need(q.cost <= free(s) && q.cost <= purse(s), 'Not enough spare cash.'); const left = Math.max(1, j.due - now);
    sign(s, n, j.i, q.ids); j.with.push(...q.ids); j.spent += q.cost; j.fee += q.cost; for (const x of ['hit', 'card', 'due']) if (j[x] > now) j[x] = now + Math.max(1, Math.round((j[x] - now) * q.left / left)); j.total = Math.max(1, (j.due - j.start) / 1000); crowd(s, now, j.with);
    return q;
  }
  // A small game that was open when its job or its stage ended still counts, at the price that was shown before it started.
  const OPEN = 6e5, justOver = (s, now) => !!s.last && now - s.last < OPEN;
  function spend(s, now, st, cost) {
    const late = st?.done && justOver(s, now); need(st && (!st.done || late), 'Not now.');
    need(cost <= purse(s) && (late || cost <= free(s)), 'That would leave the rest of the stage unpaid.');
  }
  // The player's own part of a job. A good hand saves time and can win a wildcard. It never changes the science.
  function play(s, now, n, i, stars) {
    const st = s.st[n]; need(st && (!st.done && i === st.i || justOver(s, now) && (i === st.i || i === st.i - 1)), 'That step is over.'); if (st.played[i] !== undefined) return { saved: 0, ahead: 0, wild: null, out: [] };
    stars = clamp(Math.round(+stars) || 0, 0, 3); st.played[i] = stars; if (stars === 3) s.gold++; let saved = 0; const j = s.jobs[n], cut = C.play.cut[stars], over = st.done || i < st.i;
    if (j && j.i === i) { saved = Math.round(Math.min(Math.max(0, j.due - now), j.total * 1000 * cut)); j.due -= saved; j.total -= saved / 1000; }
    else if (over) s.early = Math.max(s.early || 0, cut); // the work was done before the game was: the next job in any stage is that much shorter
    return { saved, ahead: j && j.i === i ? 0 : cut, wild: stars === 3 ? wild(s) : null, out: stars < 3 ? [] : [n === 1 && i === 4 && badge(s, now, 'steady'), s.gold > 4 && badge(s, now, 'golden_hands')].filter(Boolean) };
  }

  /* ---------- time ---------- */
  // Hype fades by one point for every B.hype.fadeHours since the player's last action, whether or not work is running or the player is there. fade: the time since then that has not cost a point yet.
  function pass(s, to) {
    if (to <= s.clock) return; if (!s.end) s.fade += to - s.clock;
    const due = burn(s) * (to - s.clock) + s.frac, x = Math.floor(due / HOUR); s.frac = burn(s) ? due % HOUR : 0; s.clock = to; if (x) drain(s, x);
    const per = B.hype.fadeHours * H, lost = Math.floor(s.fade / per); if (lost) { s.fade -= lost * per; gain(s, -lost); }
  }
  const fits = (s, e, n) => e.stages[0] <= n && n <= e.stages[1] && (!e.modalities || e.modalities.includes(tech(s) === 'novel' ? 'small' : tech(s)));
  function daily(s, n) { // an everyday card the player has not seen lately
    const all = EV.filter(e => e.kind === 'everyday' && !e.mishap && fits(s, e, n)), left = all.filter(e => !s.used.includes(e.id)), e = shuffle(s, 'day' + s.n, left.length ? left : all)[0];
    if (e) { s.used.push(e.id); if (s.used.length > 60) s.used.shift(); } return e;
  }
  // Bring the company up to the current time. Everything that happened is handled in the order it happened.
  function tick(s, now) {
    const out = []; if (!s.end && now - s.clock > 30 * 24 * H) out.push(badge(s, now, 'zombie'));
    for (;;) {
      const next = Object.values(s.jobs).flatMap(j => [j.card && [j.card, 'card', j], j.hit && [j.hit, 'hit', j], [j.due, 'due', j]].filter(Boolean)).concat(s.grant ? [[s.grant.due, 'grant', s.grant]] : []).concat(burn(s) ? [[dryAt(s), 'dry', { n: 0 }]] : [], s.visit ? [[s.visit.at, 'visit', { n: 0 }]] : []).filter(x => x[0] <= now).sort((a, b) => a[0] - b[0] || a[2].n - b[2].n)[0];
      if (!next) break; const [t, what, j] = next, n = j.n, at = Math.max(t, s.clock); pass(s, t);
      if (what === 'grant') { delete s.grant; add(s, 'Innovation grant', j.cash); out.push(feed(s, at, 'grant', 'grant', { cash: j.cash, stage: n })); }
      else if (what === 'dry') out.push(...leave(s, at));
      else if (what === 'visit') { const v = s.visit; delete s.visit; if (v.kind === 'poach' && s.crew[v.who]) { s.bid = v.who; out.push(feed(s, at, 'poach', v.who, { face: member(v.who).face })); } else if (v.kind === 'call') out.push(feed(s, at, 'call', v.who, { face: C.investors.find(i => i.id === v.who).face })); }
      else if (what === 'card') { j.card = 0; const e = !(n === 1 && j.i === 0) && !j.redo && daily(s, n); if (e) out.push(feed(s, at, 'memo', e.id, { stage: n })); }
      else if (what === 'hit') {
        // The trouble happens to somebody who works on it: an AI agent as often as everybody else together
        const all = [...staff(s), ...j.with].map(id => bigOne(n, id)), bots = all.filter(m => ['agent', 'agi'].includes(m.kind)), rest = all.filter(m => !bots.includes(m)), from = bots.length && (!rest.length || draw(s, 'ai' + j.key) < 0.5) ? bots : rest.length ? rest : [member('you')], m = from[Math.floor(draw(s, 'whose' + j.key) * from.length)], kind = m.kind === 'agent' || m.kind === 'agi' && n < 4 ? 'agents' : m.kind, extra = Math.round(j.total * B.mishap.delayShare * 1000);
        const e = shuffle(s, 'mis' + j.key, EV.filter(x => x.mishap === kind && x.stages[0] <= n && n <= x.stages[1]))[0]; j.hit = 0; j.due += extra; j.total += extra / 1000; gain(s, -B.mishap.hype);
        const f = feed(s, at, 'mishap', e.id, { face: m.face ?? 12, extra, h: -B.mishap.hype, stage: n }); j.fix = f.id; out.push(f);
      } else out.push(...finish(s, at, j));
      if (s.end) break;
    }
    pass(s, now);
    if (s.hype >= 75 && s.peak <= 4 && !s.end) out.push(badge(s, now, 'paper'));
    return out.filter(Boolean);
  }
  function finish(s, at, j) {
    const n = j.n, st = s.st[n], J = steps(s, n)[j.i], out = []; delete s.jobs[n]; s.month += ST(n).months[j.i]; s.last = at;
    if (!j.redo) out.push(feed(s, at, 'job', J.id, { ok: j.ok, choice: j.choice, h: j.h, r: j.r, no: s.drug.no, stage: n, closet: j.closet }));
    repace(s, at);
    if (J.id === '1.1') out.push(badge(s, at, 'first_job')); if (s.month >= 120) out.push(badge(s, at, 'ten_years')); if (s.month >= 60) out.push(badge(s, at, 'five_years'));
    if (!j.last) st.i++; else if (ST(n).odds.medium) { st.ready = at; st.odds = j.odds; } else out.push(...clear(s, at, n));
    out.push(...board(s, at, j)); return out;
  }
  const openStage = (s, n) => { s.st[n] = fresh(); s.peak = Math.max(s.peak, n); };
  function clear(s, at, n) {
    const st = s.st[n], out = [], h = gain(s, ST(n).completionHype); st.done = at; st.ready = 0; delete s.causes[at2(n) === n ? n : 0];
    if (n === LAST) return win(s, at, h);
    const key = 'stage_' + n; out.push(s.badges[key] && !s.badges[key].lost ? feed(s, at, 'clear', key, { h, stage: n }) : badge(s, at, key, { h, stage: n }));
    if (n === 4 && s.drug.no > 1) out.push(badge(s, at, 'phoenix'));
    if (n === 3) { openStage(s, 4); openStage(s, 5); } else if (n === 4 || n === 5) { if (s.st[4].done && s.st[5].done) openStage(s, 6); } else openStage(s, n + 1);
    return out.filter(Boolean);
  }
  function win(s, at, h) {
    s.end = { kind: 'approved', at, ms: at - s.born, years: Math.round(s.month / 12), drugs: s.drug.no };
    if (!s.cuts) badge(s, at, 'clean_win');
    return [feed(s, at, 'ending', s.drug.no === 1 ? 'approved_first' : s.drug.no > 2 ? 'approved_third' : 'approved', { h })];
  }
  function fix(s, now, n) {
    const j = s.jobs[n], f = j && s.feed.find(x => x.id === j.fix); if (!f || f.fixed) return 0;
    const back = Math.round(Math.min(f.extra / 2, Math.max(0, j.due - now))); f.fixed = true; j.due -= back; j.total -= back / 1000; return back;
  }

  /* ---------- readouts: what biology, choices and the closet have to say ---------- */
  // roll(key) comes from the server's secret. The result was fixed when the last job was booked: same company, same drug, same attempt, same answer.
  function open(s, now, n, roll) {
    const st = s.st[n]; need(st && st.ready && active(s).includes(n), 'There is nothing to open yet.');
    const key = `${s.drug.no}.${n}.${st.tries}`, r = k => roll(key + '.' + k), out = [], o = st.odds, was = causes(s, n); st.ready = 0; st.tries++;
    const pick = (kind, k) => { const all = EV.filter(e => e.kind === kind && fits(s, e, n)), left = all.filter(e => !s.used.includes(e.id)), a = left.length ? left : all; const e = a[Math.floor(r(k) * a.length)]; s.used.push(e.id); return e; };
    for (const c of s.closet.filter(c => c.stage <= n)) {
      s.closet.splice(s.closet.indexOf(c), 1);
      if (r('bite' + c.id) * 100 < B.shortcuts.biteOdds) {
        s.bites++; if (s.bites >= B.shortcuts.theranopeBites) { s.end = { kind: 'theranope', at: now, years: Math.round(s.month / 12), drugs: s.drug.no }; s.jobs = {}; return { result: 'theranope', out: [feed(s, now, 'bite', c.id, { stage: n, sev: c.sev, label: c.label, step: c.step, cause: 'closet' }), feed(s, now, 'ending', 'theranope')] }; }
        return { result: c.sev, out: setback(s, now, n, c.sev, 'bite', c.id, { label: c.label, step: c.step, cause: 'closet' }) };
      }
    }
    let x = r('fate') * 100;
    if (x < o.kill) return { result: 'kill', out: setback(s, now, n, 'kill', 'kill', pick('kill', 'ev').id, { cause: 'biology' }) }; x -= o.kill;
    if (x < o.bad) return { result: 'bad', out: setback(s, now, n, 'bad', 'bad', pick('bad', 'ev').id, { cause: 'biology' }) }; x -= o.bad;
    if (x < o.medium) { // biology and the player's own choices share the blame in proportion
      const mine = was.filter(c => c[1] > 0), all = ST(n).odds.medium + sum(mine.map(c => c[1])); let y = r('blame') * all - ST(n).odds.medium, c = null;
      if (y >= 0) for (const m of mine) { if (y < m[1]) { c = m; break; } y -= m[1]; }
      return { result: 'medium', out: setback(s, now, n, 'medium', 'medium', pick('medium', 'ev').id, c ? { cause: c[0], later: c[2]?.later, step: c[2]?.step } : { cause: 'biology' }) };
    }
    out.push(...clear(s, now, n)); if (!s.end) out.push(...luck(s, now, n, r, pick));
    return { result: 'clear', out: out.filter(Boolean) };
  }
  function luck(s, now, n, r, pick) {
    const out = [], hired = staff(s);
    if (n >= B.windfalls.fromStage && s.wind <= n - B.windfalls.maxPerStages && r('wind') * 100 < B.windfalls.chancePerStage && EV.some(e => e.kind === 'windfall' && fits(s, e, n))) {
      s.wind = n; const e = pick('windfall', 'gift'), j = Object.values(s.jobs)[0];
      if (j && r('half') < 0.5) { const back = Math.round(Math.max(0, j.due - now) * B.windfalls.waitCut); j.due -= back; j.total -= back / 1000; out.push(feed(s, now, 'windfall', e.id, { saved: back, stage: n })); }
      else { const [a, b] = B.windfalls.hype, h = gain(s, a + Math.floor(r('much') * (b - a + 1))); out.push(feed(s, now, 'windfall', e.id, { h, stage: n })); }
    }
    if (hired.length && r('leave') * 100 < T.leaveChancePerStage) { const id = hired[Math.floor(r('who') * hired.length)]; delete s.crew[id]; s.gone[id] = 1; repace(s, now); out.push(feed(s, now, 'left', id, { face: member(id).face })); }
    return out;
  }
  function setback(s, now, n, sev, kind, key, more) {
    const st = s.st[n], h = -Math.round(B.setbacks[sev].hype * (s.ipo ? B.ipo.fall : 1)), out = [feed(s, now, kind, key, { h, sev, stage: n, no: s.drug.no, ...more })]; gain(s, h); delete s.causes[at2(n)];
    if (sev === 'medium') { st.redo = true; st.rep = true; }
    if (sev === 'bad') { s.st[n] = { ...fresh(), tries: st.tries, rep: true, reports: st.reports, met: st.met, post: st.post, posts: st.posts, meets: st.meets, notes: st.notes, ...(st.paid ? { paid: st.paid } : {}), side: st.side, finds: st.finds }; out.push(badge(s, now, 'back_to_start')); }
    if (sev === 'kill') { bury(s, now, 'dead', n, key); out.push(badge(s, now, 'buried')); } else out.push(badge(s, now, 'first_setback'));
    return out.filter(Boolean);
  }
  // A drug ends: its closet closes with it, running work goes too, the team stays.
  function bury(s, now, how, n, key) {
    s.old.push({ no: s.drug.no, name: drugName(s), end: how, stage: n, tgt: s.drug.tgt, ind: s.drug.ind, year: Math.round(s.month / 12), from: Math.round(s.drug.month / 12), key });
    for (const k of Object.keys(s.badges)) if (/^stage_[2-9]$/.test(k)) s.badges[k].lost = true;
    s.limbo = { how, stage: n, restart: how === 'sold' ? B.sale.restartStage : B.setbacks.kill.restartStage, idea: !!event[key]?.idea };
    s.jobs = {}; s.st = {}; delete s.grant; delete s.early; delete s.ahead; delete s.board; s.closet = []; s.causes = {}; s.rounds = {};
  }
  // After a dead or sold drug: three new ideas for the same technology, and the backup if there is one.
  function ideas(s) {
    if (!s.limbo) return []; const a = asset(s), used = [...s.old.map(o => o.tgt + '.' + o.ind), s.drug.tgt + '.' + s.drug.ind], full = x => sound(x.t.style) && sound(x.d.style);
    const all = a.targets.flatMap((t, i) => t.inds.map((d, k) => ({ tgt: i, ind: k, t, d: illness(d) }))), left = all.filter(x => !used.includes(x.tgt + '.' + x.ind)), mixed = shuffle(s, 'idea' + s.drug.no, left.length > 2 ? left : all);
    // There is always one sound idea. If none is left without a weakness, it is the one with the best evidence on a target this technology can reach.
    const worth = x => (x.t.r[0][0] > 1 ? 100 : 0) + x.t.r.reduce((q, r) => q + r[0], 0) + 2 * x.d.r[0][0], top = mixed.find(full) || [...mixed].sort((x, y) => worth(y) - worth(x))[0], ok = x => x === top || full(x);
    const rest = mixed.filter(x => x !== top), three = [top, ...rest.filter(x => !ok(x)), ...rest.filter(ok)].slice(0, 3), style = x => full(x) ? 'smart' : x === top ? 'careful' : sound(x.t.style) ? x.d.style : x.t.style;
    const list = shuffle(s, 'order' + s.drug.no, three).map((x, k) => ({ ...x, key: ABC[k], style: style(x) }));
    if (s.drug.backup && s.limbo.how === 'dead') { const x = a.targets[s.drug.tgt]; list.push({ tgt: s.drug.tgt, ind: s.drug.ind, t: x, d: illness(x.inds[s.drug.ind]), key: 'D', backup: true, style: s.limbo.idea ? 'dull' : 'careful' }); }
    return list;
  }
  function restart(s, now, key) {
    const o = ideas(s).find(x => x.key === key); need(o, 'Pick one of the ideas.'); const from = s.limbo.restart, paid = s.limbo.paid, fx = effect(o.style, from);
    s.drug = { no: s.drug.no + 1, code: nextName(s, o.backup), tgt: o.tgt, ind: o.ind, from, at: now, month: s.month, backup: false, lite: !!o.backup }; s.drug.name = s.drug.code; s.limbo = null; s.wind = 0; openStage(s, from); if (paid) s.st[from].paid = paid;
    const low = [...o.t.r, o.d.r[0]].sort((a, b) => a[0] - b[0])[0], late = o.backup ? 'The backup hit the same target. The target was the problem.' : `The first test already said it: ${low[1].charAt(0).toLowerCase() + low[1].slice(1)}`;
    const got = move(s, from, [fx.hype, fx.risk], `Drug ${s.drug.no}: you chose ${o.backup ? 'the backup' : `${o.t.n} for ${o.d.s}`}`, fx.risk > 0 ? { step: 'the restart', later: late } : null);
    return { ...got, out: [feed(s, now, 'drug', 'new_drug', { no: s.drug.no, ...got, backup: o.backup })] };
  }

  /* ---------- running out ---------- */
  const seatLeft = (s, n) => table(s, n).length > 0, canRaise = (s, n) => seatLeft(s, n) || canList(s) || gift(s) > 0;
  const broke = s => { const a = active(s); return !!a.length && !Object.keys(s.jobs).length && a.every(n => !s.st[n].ready && least(s, n) > purse(s) && !canRaise(s, n)); };
  const worth = s => Math.round(Math.max(B.sale.floor, B.sale.share * mediumRound(s, Math.max(2, ...active(s))))), canSell = s => broke(s) && s.sold < B.sale.maxPerCompany;
  function sell(s, now) {
    need(canSell(s), 'Nobody is buying today.'); const got = worth(s), n = Math.max(...active(s)); s.sold++; add(s, `Sold drug ${s.drug.no}`, got); gain(s, -B.sale.hype); bury(s, now, 'sold', n);
    return [feed(s, now, 'ending', 'sold', { cash: got, h: -B.sale.hype })];
  }
  // The slow way out: a grant pays the steps left in the open stages. It costs hours and never leaves anything over, so it can't be saved up.
  const canApply = s => broke(s) && !s.grant && (s.grants || 0) < B.grant.maxPerCompany && Math.max(...active(s)) <= B.grant.hours.length;
  const grant = s => { const n = Math.max(...active(s)); return { cash: Math.ceil((reserve(s) - purse(s)) / B.grant.roundTo) * B.grant.roundTo, ms: B.grant.hours[n - 1] * H, n }; };
  function apply(s, now) {
    need(canApply(s), 'No grant is open for you today.'); const { cash, ms, n } = grant(s);
    s.grants = (s.grants || 0) + 1; s.grant = { n, cash, start: now, due: now + ms, total: ms / 1000 }; gain(s, -B.grant.hype); return s.grant;
  }
  // The grant for whoever has an account, from a foundation. Once per company, from the first minute on, and worth more in later stages. s.foundation is an old name for a grant that was taken. The server checks the player.
  // n: the stage it is for, the one that is short of money first. short: its next step costs more than there is. left: what stays after that step.
  const GIVER = 'Foundation for Hopeless Molecules';
  const foundation = s => { const a = active(s); if (!a.length || s.end || s.given || s.foundation) return null; const poor = a.find(n => !s.jobs[n] && !s.st[n].ready && least(s, n) > purse(s)), n = poor || a[0], cash = B.grant.signup[n - 1]; return { n, cash, short: !!poor, left: poor ? purse(s) + cash - least(s, n) : null }; };
  function signup(s, now) { const g = foundation(s); need(g, 'The foundation has nothing for you right now.'); (s.given ||= {})[g.n] = 1; add(s, GIVER, g.cash); return [feed(s, now, 'grant', 'signup', { cash: g.cash, stage: g.n })]; }
  function fold(s, now) { need(!s.end, 'It is already over.'); s.end = { kind: 'folded', at: now, years: Math.round(s.month / 12), drugs: s.drug.no }; s.jobs = {}; return [feed(s, now, 'ending', 'folded')]; }
  function clean(s, now, id) { // tell them before they find out
    const c = s.closet.find(x => x.id === id); need(c, 'That is not in your closet.'); const st = s.st[c.stage]; need(!(st && (st.ready || s.jobs[c.stage]?.last)), 'Too late. The results are on their way.');
    const owed = Math.round(c.gift * B.shortcuts.confessRepay); need(owed <= purse(s) && owed <= free(s), 'You can’t pay it back without starving the next steps.');
    add(s, `Came clean about ${c.step}`, -owed); gain(s, -B.shortcuts.confessHype); s.closet.splice(s.closet.indexOf(c), 1);
    return [s.badges.honest ? feed(s, now, 'clean', c.id, { cash: -owed, h: -B.shortcuts.confessHype }) : badge(s, now, 'honest', { cash: -owed, h: -B.shortcuts.confessHype })];
  }

  /* ---------- activities ---------- */
  // A new investor first says yes or half a yes (hear). The player sees what they take and signs (pitch), or leaves it. What was said stays for the stage, so asking again changes nothing.
  function hear(s, n, seat, answer, hits = 3) {
    n = roundAt(n); need(INV[seat] && s.cap && seatOpen(s, n, seat), 'That investor is not open to you now.'); const r = openRound(s, n), was = r.heard?.[seat]; if (!was) { const right = answer === question(s, n, seat).right; (r.heard ||= {})[seat] = { right, good: right && hits > 0 }; } return deal(s, n, seat);
  }
  const deal = (s, n, seat) => { n = roundAt(n); const h = round(s, n).heard?.[seat]; if (!h) return null; const full = seatValue(s, n, seat), eq = cutOf(s, seat); return { ...h, cash: !isLead(s, n, seat) && !h.good ? half(n, full) : full, eq, own: stake(s) - eq }; };
  const half = (n, full) => Math.max(n === 1 ? SEED.least : 0, Math.round(full * B.rounds.missedPitch));
  function pitch(s, now, n, seat, answer, hits = 3) {
    n = roundAt(n); const inv = INV[seat]; need(inv, 'Nobody sits there.'); const old = round(s, n).seats[seat], q = question(s, n, seat), h_ = !old && round(s, n).heard?.[seat], right = h_ ? h_.right : answer === q.right, good_ = h_ ? h_.good : right && hits > 0, again = s.wilds.indexOf('intro');
    need(active(s).some(a => roundAt(a) === n), 'That stage is over.'); need(old ? again >= 0 && canRetry(s, n, seat) : seatOpen(s, n, seat), 'That investor is not open to you now.');
    const lead = !old && isLead(s, n, seat), full = seatValue(s, n, seat), amount = !lead && !good_ ? half(n, full) : full, r = openRound(s, n), eq = old ? {} : dilute(s, seat); let got = amount, news_ = 0;
    if (old) { s.wilds.splice(again, 1); got = good_ ? Math.max(0, full - old.amount) : 0; /* more risk since then never takes money back */ if (good_) badge(s, now, 'second_meeting'); if (got) add(s, `${inv.name}, second meeting`, got); r.seats[seat] = { ...old, good: good_, amount: old.amount + got, again: true }; }
    else { r.seats[seat] = { good: good_, amount, q: taken(s, n), ...(lead ? { lead: 1 } : {}) }; for (let i = 0; i < seat; i++) r.seats[i] ??= null; add(s, inv.name, amount); s.best = Math.max(s.best, n); if (!lead) news_ = gain(s, B.hype.investor); }
    const fx = move(s, focusOf(s, n), good_ ? B.moves.pitchYes : B.moves.pitchNo, good_ ? `Honest answer to ${seat ? inv.name : 'your parents'}` : `A question left open: ${inv.name}`), back = (s.met ||= {})[seat] || 0; if (!old) s.met[seat] = back + 1; if (!old && !lead) fx.h = (fx.h || 0) + news_;
    const out = [feed(s, now, 'pitch', `${n}.${seat}`, { by: inv.id, q: r.seats[seat].q, lead: r.seats[seat].lead, back, good: good_, right, face: inv.face, cash: got, again: q.again, ...eq, ...fx })];
    if (n === 1 && !seat) { out.push(badge(s, now, 'first_check', { face: inv.face, sum: got })); if (s.hype < 2) out.push(badge(s, now, 'no_hype')); }
    if (!good_) out.push(badge(s, now, 'first_no', { face: inv.face })); if (taken(s, n) >= places(n)) out.push(badge(s, now, 'full_table'));
    return { good: good_, right, amount: got, lead, out: out.filter(Boolean) };
  }
  // An introduction gets a second meeting with somebody who paid half.
  const canRetry = (s, n, i) => { const x = round(s, n).seats[i]; return i < INV.length && !!x && !x.good && !x.lead && !x.old && active(s).some(a => roundAt(a) === roundAt(n)); };
  const focusOf = (s, n) => active(s).find(a => roundAt(a) === roundAt(n)) || n;
  // Every stage has its questions, asked in order. After a dead drug the same stage brings a different question.
  const question = (s, n, seat) => { n = roundAt(n); const L = C.rounds[n], x = round(s, n).seats[seat]?.q ?? taken(s, n), k = x && 1 + (x - 1 + hash(s.seed + 'ask' + n) % (L.length - 1)) % (L.length - 1); return s.drug.no > 1 && n > 1 && (s.rounds[n]?.k ?? factor(s, n)) < 1 && n <= (s.old.at(-1)?.stage || 0) ? { ...C.again[(n * 5 + k + s.drug.no) % C.again.length], again: (n * 5 + k + s.drug.no) % C.again.length } : L[k % L.length]; };
  function unasked(s, now, n) {
    n = roundAt(n); const i = table(s, n)[0], v = seatValue(s, n, i), r = openRound(s, n); r.seats[i] = { good: true, amount: v, auto: true, lead: 1, q: taken(s, n) }; for (let k = 0; k < i; k++) r.seats[k] ??= null;
    add(s, INV[i].name, v); s.best = Math.max(s.best, n); feed(s, now, 'sent', `${n}.${i}`, { by: INV[i].id, face: INV[i].face, cash: v, ...dilute(s, i) }); if (n === 1) badge(s, now, 'first_check', { face: INV[i].face, sum: v });
  }
  function buyReport(s, n, i) {
    const st = s.st[n], c = ST(n).reports[i]; need(st && !st.done && !st.ready && c, 'Not for sale now.'); if (st.reports[i]) return;
    need(c[0] <= purse(s) && c[0] <= free(s), 'That would leave the rest of the stage unpaid.'); add(s, reports(s, n)[i].name, -c[0]); st.reports[i] = {};
  }
  function report(s, now, n, i, ok) {
    const st = s.st[n]; need(st?.reports[i] && st.reports[i].ok === undefined, 'Already filed.'); ok = !!ok; st.reports[i] = { ok };
    const r = reports(s, n)[i], fx = move(s, n, ok ? B.moves.reportOk : B.moves.reportRough, `${r.name}: ${ok ? 'checked' : 'half checked'}`), out = [feed(s, now, 'report', `${n}.${i}`, { ok, yes: known(s, r.dep), no: s.drug.no, ...fx })];
    if (ST(n).reports.every((_, k) => st.reports[k]?.ok !== undefined)) out.push(badge(s, now, 'reader')); if (ok) out.push(lucky(s, now, n, 'lab'));
    return { ok, out: out.filter(Boolean) };
  }
  /* ---------- on the side: free, small, always there. Whoever keeps moving is lucky now and then ---------- */
  // Shows when an activity is open again. Each one rests for a moment after it was done.
  const sideAt = (s, k) => s.side?.[k] || 0, sideOk = (s, n, k) => Object.hasOwn(C.side, k) && active(s).includes(n) && n >= B.side.fromStage;
  function side(s, now, n, k, stars) {
    need(sideOk(s, n, k), 'Not now.'); need(now >= sideAt(s, k), 'Give it a moment.'); const st = s.st[n], out = []; (s.side ||= {})[k] = now + B.side.waitSeconds * 1000; stars = clamp(Math.round(+stars) || 0, 0, 3); let h = 0;
    if ((st.side || 0) < B.side.hypePerStage) { h = gain(s, B.side.hype); st.side = (st.side || 0) + 1; }
    if (stars >= B.side.stars) { s.dry = (s.dry || 0) + 1; const f = s.dry >= B.side.sureAfter || draw(s, 'find' + s.n + '.' + s.dry) * 100 < B.side.findChance ? find(s, now, n, C.side[k].luck) : null; if (f) out.push(f); }
    return { h, find: !!out.length, out };
  }
  // A lucky find: a true story of drug development happens to the player in small. It saves part of a wait or brings a wildcard, never a scientific answer.
  function find(s, now, n, luck) {
    const st = s.st[n]; if (!st || (st.finds || 0) >= B.side.findsPerStage) return null; const all = EV.filter(e => e.kind === 'find' && e.luck === luck), left = all.filter(e => !s.used.includes(e.id)), e = shuffle(s, 'luck' + s.n, left.length ? left : all)[0]; if (!e) return null;
    s.dry = 0; st.finds = (st.finds || 0) + 1; s.used.push(e.id); const j = Object.values(s.jobs).sort((a, b) => b.due - a.due)[0], wait = j ? Math.max(0, j.due - now) : 0;
    if (wait > 6e4 && draw(s, 'half' + s.n) < 0.5) { const saved = Math.round(wait * B.side.waitCut); j.due -= saved; j.total -= saved / 1000; return feed(s, now, 'find', e.id, { saved, stage: n }); }
    const w = wild(s); return feed(s, now, 'find', e.id, w ? { wild: w, stage: n } : { h: 1, stage: n });
  }
  const lucky = (s, now, n, luck) => n >= B.side.fromStage && draw(s, 'extra' + s.n) * 100 < B.side.extraChance ? find(s, now, n, luck) : null;
  // Two quick questions per decision. Each one turns over what people know about one option.
  function note(s, n, k) {
    const st = s.st[n]; need(st && !st.done && options(s, n, st.i).find(o => o[0] === k)?.[7], 'Nobody knows more about that.'); const a = st.notes[st.i] ||= []; if (a.includes(k)) return; need(a.length < C.play.calls, 'You have used both calls.'); a.push(k);
  }
  // The pool is finite. Whoever was let go or went away never comes back. Whoever said no can be asked again in the next stage.
  const when = s => `${s.drug.no}.${now_(s)}`, canHire = s => !s.end && open_(s), pool = s => canHire(s) ? C.crew.filter(m => m.wage && !s.crew[m.id] && !s.gone[m.id] && !(s.st[now_(s)]?.paid || []).includes(m.id) && s.nope[m.id] !== when(s) && (m.from || 1) <= s.peak) : [];
  const refuses = (s, id) => !member(id).loyal && draw(s, `offer.${id}.${when(s)}`) * 100 < Math.max(T.refuse.least, T.refuse.most - T.refuse.perHype * s.hype);
  function hire(s, now, ids) {
    ids = Array.isArray(ids) ? ids : []; const P = pool(s); need(ids.length && new Set(ids).size === ids.length && ids.every(id => P.some(m => m.id === id)), 'They are not available today.'); need(purse(s) >= burn(s) + sum(ids.map(id => wage(s, id))), 'There is not enough money for the first hour.');
    const n = now_(s), no = ids.filter(id => refuses(s, id)), yes = ids.filter(id => !no.includes(id)), was = office(s), out = []; for (const id of no) s.nope[id] = when(s); for (const id of yes) s.crew[id] = { wage: wage(s, id), at: now }; share_(s, yes);
    let h = 0, r = 0; for (const id of yes) if (member(id).fx) { const fx = move(s, n, member(id).fx, `${member(id).name} joined`); h += fx.h; r += fx.r; } repace(s, now);
    if (yes.length) { out.push(feed(s, now, 'hire', yes[0], { face: member(yes[0]).face, h, r, ...(yes.length > 1 ? { also: yes.slice(1) } : {}) }), badge(s, now, 'first_hire', { face: member(yes[0]).face })); if (office(s).lease > was.lease) out.push(feed(s, now, 'moved', office(s).id, { lease: office(s).lease })); if (was.id === 'garage' && office(s) !== was) out.push(badge(s, now, 'full_desks')); }
    return { yes, no, out: out.filter(Boolean) };
  }
  // Letting somebody go costs nothing and is final. People talk about it, and if the next steps were theirs, the work gets riskier.
  const needed = (s, id) => { const a = active(s), next = a.length ? Math.max(...a) + 1 : s.limbo?.restart; return (member(id).good || []).some(g => { const [n, i] = g.split('.').map(Number); return n === next || a.includes(n) && i - 1 >= s.st[n].i; }); };
  const soleExpert = (s, id) => needed(s, id) && !staff(s).some(x => x !== id && member(x).good?.some(g => member(id).good.includes(g)));
  function fire(s, now, id) {
    const m = member(id); need(m && id !== 'you' && s.crew[id], 'They do not work here.'); const n = now_(s), r = soleExpert(s, id) ? B.firing.risk[n - 1] : 0;
    delete s.crew[id]; s.gone[id] = 1; repace(s, now); const fx = move(s, n, [-(m.fx ? B.firing.hype : B.firing.others), r], `${m.name} was let go`, r ? { step: 'the team', later: `${m.name} knew how to do this. ${m.name} no longer works here.` } : null);
    return [feed(s, now, 'fired', id, { face: m.face, ...fx })];
  }
  // While the player was away another company made somebody an offer. The server puts it into s.visit and writes a mail about it (server/push.js).
  // Nobody leaves before the player has answered.
  const bid = s => s.bid && s.crew[s.bid] ? s.bid : null, match = s => Math.min(B.wages.max, Math.ceil(s.crew[bid(s)].wage * B.wages.match / B.wages.roundTo) * B.wages.roundTo);
  function answer(s, now, yes) {
    const id = bid(s); need(id, 'They have stopped waiting for an answer.'); if (yes) { s.crew[id].wage = match(s); delete s.bid; return { who: id, wage: s.crew[id].wage, out: [] }; }
    delete s.bid; delete s.crew[id]; s.gone[id] = 1; repace(s, now); return { who: id, out: [feed(s, now, 'left', id, { face: member(id).face })] };
  }
  // The money is gone: everybody leaves at once, and the equipment that costs money every hour is sold. Nobody was let go, so they can be asked again when there is money.
  function leave(s, at) { const ids = staff(s), gear = Object.keys(s.tools || {}).filter(id => s.tools[id] !== 1), cash = sum(gear.map(id => toolValue(tool(id)))); s.crew = { you: {} }; s.frac = 0; for (const id of gear) delete s.tools[id]; if (cash) add(s, 'Equipment sold in a hurry', cash); repace(s, at); return [feed(s, at, 'dry', 'dry', { also: ids, ...(cash && { cash }) })]; }
  // Networking and marketing are there at any time. Every time in the same stage costs twice as much as the time before.
  const ticket = (s, n = focus(s)) => B.networking.ticket[n - 1] * B.networking.again ** (s.st[n]?.meets || 0), adCost = (s, n = focus(s)) => B.marketing.cost[n - 1] * B.marketing.again ** (s.st[n]?.posts || 0);
  function network(s, now, n, score, last) {
    const st = s.st[n], cost = ticket(s, n); spend(s, now, st, cost); st.meets = (st.meets || 0) + 1;
    add(s, 'Conference ticket', -cost); st.met = clamp(Math.round(+score) || 0, 0, 3); const good_ = st.met >= 2; if (good_) wild(s, 'intro'); last = clamp(Math.round(+last) || 0, 0, C.asks.length - 1);
    const fx = move(s, n, good_ ? B.moves.networkOk : B.moves.networkNo, good_ ? 'You asked the right people' : 'You asked a brand strategist about biology');
    return { good: good_, out: [feed(s, now, 'network', good_ ? 'intro' : 'card', { ask: last, face: 12, stage: n, ...fx }), lucky(s, now, n, 'people')].filter(Boolean) };
  }
  // wrong: how many false claims the player left in the post
  function post(s, now, n, quote_, wrong) {
    const st = s.st[n], cost = adCost(s, n); spend(s, now, st, cost); add(s, 'Marketing', -cost); st.posts = (st.posts || 0) + 1; wrong = clamp(Math.round(+wrong) || 0, 0, 3); st.post = wrong; const [h, r] = B.moves.postFalse;
    const fx = move(s, n, wrong ? [h * wrong + 1, r * wrong] : B.moves.postTrue, wrong ? `Your post had ${wrong} ${wrong === 1 ? 'claim' : 'claims'} you can’t prove` : 'Your post was true', wrong ? { step: 'the post', later: 'Somebody saved a screenshot and asked for the data.' } : null);
    s.true = wrong ? 0 : s.true + 1;
    return [wrong ? badge(s, now, 'screenshot') : s.true > 2 && badge(s, now, 'truthful'), feed(s, now, 'post', wrong ? 'boast.' + (wrong > 1 ? 1 : 0) : 'true.' + (n - 1) % C.posts.length, { words: (Array.isArray(quote_) ? quote_ : []).slice(0, 6).map(x => clamp(+x || 0, 0, 2)), d: n > 1 ? n + 1 : st.i < 2 ? 0 : st.i < 4 ? 1 : 2, stage: n, ...fx })].filter(Boolean).reverse();
  }
  function useWild(s, now, k, n) {
    const at = s.wilds.indexOf(k); need(at >= 0, 'You do not have that card.'); let fx = null;
    if (k === 'night') { const j = s.jobs[n] || Object.values(s.jobs)[0]; need(j, 'Nothing is running.'); const less = Math.round(Math.max(0, j.due - now) * C.play.night); j.due -= less; j.total -= less / 1000; }
    else if (k === 'press') fx = move(s, focus(s) || 2, B.moves.press, 'A journalist expects an update');
    else if (k === 'second') { const st = s.st[n]; need(st && !st.done && !s.jobs[n], 'Use it on your next decision.'); const o = shuffle(s, 'second' + s.n, options(s, n, st.i).filter(x => !sound(x[4])))[0]; st.cross = { i: st.i, k: o[0] }; }
    else need(false, 'Use it on an investor.');
    s.wilds.splice(at, 1); return fx;
  }

  /* ---------- the Rich In-Laws: bought cash. Only the server calls credit and debit ---------- */
  const worthAt = s => Math.max(0, ...active(s)) || s.limbo?.restart || 1;
  // From this stage on a company needs an account: asked once, before the first decision of a stage.
  const gated = (s, n, from) => from > 0 && n >= from && !!s.st[n] && s.st[n].i === 0 && !s.st[n].tries && !s.jobs[n];
  // What is left of bought cash is counted in millions (paidR, kept_rounds in the database), so a company or a refund can take its part.
  const packs = s => B.packages.map(p => ({ sku: p.sku, name: p.name, cents: p.priceMinor, cash: p.cash, rounds: p.cash / PART }));
  const credit = (s, now, key, cash, rounds) => { add(s, 'Rich In-Laws', cash); s.paid = (s.paid || 0) + cash; s.paidR = (s.paidR || 0) + rounds; return feed(s, now, 'bought', key, { cash }); };
  const debit = (s, cash) => { const x = Math.min(s.paid || 0, Math.max(0, Math.round(cash))); if (x) { dip(s, s.paid - x); add(s, 'Back to the in-laws', -x); } return x; };

  /* ---------- one door for every action, used by the browser and the server ---------- */
  const int = x => { need(Number.isInteger(x), 'That does not look right.'); return x; }, DO = {
    test(s, t, a) { need(s.st[1] && !s.jobs[1] && s.st[1].i < 2, 'Not now.'); const seen = [0, 1, 2].map(k => (Array.isArray(a.seen?.[k]) ? a.seen[k] : []).filter(q => [0, 1, 2, 3].includes(q))); if (s.st[1].i === 0) s.tests = seen; else s.seen = seen; return play(s, t, 1, s.st[1].i, a.stars); },
    game: (s, t, a) => play(s, t, int(a.n), int(a.i), a.stars), note: (s, t, a) => note(s, int(a.n), a.k), book: (s, t, a) => book(s, t, int(a.n), a.choice, Array.isArray(a.with) ? a.with : []), join: (s, t, a) => join(s, t, int(a.n), a.who),
    fix: (s, t, a) => fix(s, t, int(a.n)), offered: s => { const g = foundation(s); need(g, 'Nothing to offer.'); (s.offered ||= {})[g.n] = 1; }, hear: (s, t, a) => hear(s, int(a.n), int(a.seat), a.answer, a.hits), pitch: (s, t, a) => pitch(s, t, int(a.n), int(a.seat), a.answer, a.hits), buy: (s, t, a) => buyReport(s, int(a.n), int(a.i)), file: (s, t, a) => report(s, t, int(a.n), int(a.i), a.ok),
    equip: (s, t, a) => equip(s, t, a.id), scrap: (s, t, a) => scrap(s, t, a.id), ipo: (s, t) => ({ out: goPublic(s, t) }), gift: (s, t) => ({ out: wedding(s, t) }),
    hire: (s, t, a) => hire(s, t, a.ids), fire: (s, t, a) => ({ out: fire(s, t, a.who) }), network: (s, t, a) => network(s, t, int(a.n), a.score, a.last), side: (s, t, a) => side(s, t, int(a.n), a.k, a.stars), post: (s, t, a) => ({ out: post(s, t, int(a.n), a.words, a.wrong) }), wild: (s, t, a) => useWild(s, t, a.k, a.n),
    answer: (s, t, a) => answer(s, t, a.yes === true), seen(s, t, a) { const ids = Array.isArray(a.ids) ? a.ids : []; s.feed.forEach(f => { if (a.all || ids.includes(f.id)) f.seen = 1; }); }, clean: (s, t, a) => ({ out: clean(s, t, a.id) }),
    christen: (s, t, a) => christen(s, t, a.roll), keep(s, t, a) { s.keep = a.on ? 1 : 0; },
    apply: (s, t) => apply(s, t), signup: (s, t) => ({ out: signup(s, t) }), sell: (s, t) => ({ out: sell(s, t) }), fold: (s, t) => ({ out: fold(s, t) }), next: (s, t, a) => restart(s, t, a.k), open: (s, t, a, roll) => open(s, t, int(a.n), roll),
    tool(s, t, a, roll, on) { // playtest only, and the company leaves the rankings
      need(on, 'Not in this version.'); s.tool = 1; const j = s.jobs[a.n] || Object.values(s.jobs)[0];
      if (a.k === 'finish' && j) { j.hit = j.card = 0; j.total = Math.max(1, (t - j.start) / 1000); j.due = t; } else if (a.k === 'trouble' && j) j.hit = t; else if (a.k === 'hype') gain(s, 20); else if (a.k === 'cash') add(s, 'Playtest money', mediumRound(s, Math.max(2, focus(s) || 2)));
    }
  };
  // Reading, a card that shows itself and a setting are not actions: hype goes on fading.
  const QUIET = ['seen', 'offered', 'keep', 'tool'];
  // Returns what the action did. Throws a readable reason when it is not possible, and then nothing has changed.
  function run(s, now, name, args = {}, roll, tools) {
    need(Object.hasOwn(DO, name), 'Unknown action.'); need(!s.end || name === 'seen', 'This company has ended.'); const before = tick(s, now);
    const got = DO[name](s, now, args, roll || (k => chance('local' + s.seed, k)), tools); if (!QUIET.includes(name)) s.fade = 0; const after = tick(s, now); return { got, before, after };
  }
  const sorted = x => Array.isArray(x) ? x.map(sorted) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).sort().filter(k => x[k] !== undefined).map(k => [k, sorted(x[k])])) : x, digest = s => hash(JSON.stringify(sorted(s))).toString(36);

  return { BOARD: Q, stake, cutOf, margin, shaky, payoff, deal, bid, match, GIVER, places, upgrade, load, gated, purse, packs, credit, debit, mediumRound, PART, worthAt, drugCode, drugName, nextName, generic, drugCodes, christened, nameless, nameIdeas, mouthful, christen, found, badName, asset, tech, target, disease, diseases, illness, young, known, fact, fill, story, steps, step, reports, active, focus, focusOf, round, roundAt, terms, finished, evidence, score, table, isLead, canRetry, offer, canList, gift, MARKET, question, seatValue, seatOpen, seatLeft, canRaise, taken, led, options, shown, effect, sound, best, why, joke, study, least, toolAt, tool, toolPrice, toolValue, upkeep, lacks, tight, crewFor, missing, crewCost, inUse, aim, person, share, calms, hurry, equip, shy, cover, calmed, gearCost, funded, reserve, coming, free, back, kin, inherited, risk, causes, odds, staff, member, cut, wage, pay, burn, office, officeFor, dryAt, kindOf, offers, price, points, power, own, fitsStep, canHire, refuses, soleExpert, worth, adCost, heavy, bigOne, sideAt, sideOk, quote, isLast, closes, book, joinQuote, join, play, tick, fix, open, ideas, broke, canSell, canApply, grant, foundation, pool, ticket, everyone, run, digest, chance, hash, event, sum, ST, LAST };
})(...(typeof module !== 'undefined' ? [require('./content.js'), require('./data.js').BALANCE, require('./data.js').EVENTS] : [CONTENT, BALANCE, EVENTS]));
if (typeof module !== 'undefined') module.exports = Engine;
