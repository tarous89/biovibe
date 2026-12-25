// What every card says. The company only stores a kind and a key. The browser shows the text and the server prints it on share pictures.
const Say = ((C, G) => {
  const E = G.event, full = n => (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'),
    // $900, $35K, $1.65M: three digits are enough everywhere except in the books and where money is short
    usd = n => { const a = Math.abs(Math.round(n)), [x, u] = a < 1e3 ? [a, ''] : a < 999500 ? [a / 1e3, 'K'] : a < 999.5e6 ? [a / 1e6, 'M'] : [a / 1e9, 'B'], t = u ? x.toFixed(x < 10 ? 2 : x < 100 ? 1 : 0) : String(x); return (n < 0 && a ? '−$' : '$') + (t.includes('.') ? t.replace(/\.?0+$/, '') : t) + u; }, two = (x, yes) => Array.isArray(x) ? x[+yes] : x && typeof x === 'object' && 'yes' in x ? x[yes ? 'yes' : 'no'] : x;
  const KIND = { open: 'Company', badge: 'Achievement', clear: 'Stage cleared', job: 'Step finished', memo: 'Daily life', mishap: 'Delay', pitch: 'Fundraising', round: 'Fundraising', report: 'Research', hire: 'Hiring', left: 'Hiring', fired: 'Team', network: 'Networking', post: 'Marketing', medium: 'Setback', bad: 'Bad setback', kill: 'End of a drug', bite: 'From the closet', windfall: 'Good news', find: 'Lucky find', ending: 'The end of a chapter', clean: 'The closet', drug: 'Next drug', bought: 'Money arrived', grant: 'Grant' };
  const LAYOUT = { badge: 'certificate', clear: 'certificate', medium: 'incident', bad: 'incident', mishap: 'incident', kill: 'obituary', bite: 'closet', ending: 'front' };
  // The company as it was with an earlier drug, so old cards keep their words.
  const view = (s, no) => { const o = no && no !== s.drug.no && s.old.find(x => x.no === no); return o ? { ...s, drug: { ...s.drug, no, name: G.drugName(s, no), tgt: o.tgt, ind: o.ind } } : s; };
  const name = (s, id) => id && G.member(id).name;
  // One report with every text settled for this company
  function report(s, n, i, no) {
    const v = view(s, no), r = G.reports(v, n)[i], yes = +G.known(v, r.dep), t = x => G.fill(v, two(x, yes));
    return { name: G.fill(v, r.name), helps: r.helps, pitch: t(r.pitch), icon: r.icon || ['papers', 'scope', 'glass', 'flask', 'people'][(n + i) % 5], joke: t(r.joke), why: t(r.why), ...(r.lines ? { lines: r.lines.map(t), hit: two(r.hit, yes), ask: t(r.ask), options: r.options.map(t), right: two(r.right, yes) } : { game: r.game }) };
  }
  // What a filed report says about the next decision
  function clue(s, n, i) {
    const id = G.steps(s, n)[i].id; if (n === 1) { const c = C.jobs[i].clue; if (!c) return null; const st = s.st[1].reports[c.report]; return { i: c.report, filed: st?.ok !== undefined, paid: !!st, ok: st?.ok, name: C.reports[c.report].name, icon: C.reports[c.report].icon, text: c.fact ? c[G.known(s, C.reports[c.report].dep) ? 'yes' : 'no'] : G.fill(s, c.text) }; }
    const k = G.reports(s, n).findIndex(r => r.helps === id); if (k < 0) return null; const r = report(s, n, k), st = s.st[n].reports[k]; return { i: k, filed: st?.ok !== undefined, paid: !!st, ok: st?.ok, name: r.name, icon: r.icon, text: `${r.name}: “${r.lines[r.hit].replace(/^“|”$/g, '')}”` };
  }
  const words = (d, w) => d.filter(Array.isArray).length && d.reduce((a, x) => { if (Array.isArray(x)) { a.s += ' ' + x[w?.[a.k++] ?? x.length - 1]; } else a.s += ' ' + x; return a; }, { s: '', k: 0 }).s.trim().replace(/ ([.,])/g, '$1');
  function text(s, f) {
    const v = view(s, f.no), e = E[f.key] || E['achievement.' + f.key] || E['ending.' + f.key], fill = t => G.fill(v, t, { assets: s.drug.no, step: f.step || '' }), of = x => ({ title: fill(x.title), copy: fill(x.copy).replace(/(\b1) years/, '$1 year'), fact: fill(x.fact), scene: fill(x.scene) }), n = f.stage || 1;
    switch (f.kind) {
      case 'open': return { title: 'You own a garage now', copy: 'It smells of paint and old decisions. The Wi-Fi is your neighbor’s.', scene: 'desk', fact: 'Several large biotech companies started in borrowed rooms.' };
      case 'job': { const i = +f.key.split('.')[1] - 1, J = G.steps(v, n)[i], o = G.options(v, n, i).find(x => x[0] === f.choice); return { title: fill(J.title), copy: fill(J.result), scene: fill(J.scene), fact: fill(J.fact), call: o[1][0].toUpperCase() + o[1].slice(1), real: f.closet ? `This one is in your closet now. ${fill(E[J.cut].fact)}` : G.why(v, n, i, f.choice), good: f.closet ? false : f.ok }; }
      case 'pitch': { const [r, seat] = f.key.split('.').map(Number), inv = f.again !== undefined ? { ...G.investors(s, r)[seat], ...C.again[f.again] } : G.investors(s, r)[seat]; return { title: f.good || !seat ? `${inv.name} said yes` : `${inv.name} hesitated`, copy: f.right && !f.good ? 'Right answer. They were on their phone when you gave it.' : fill(f.good ? inv.yes : inv.no), scene: f.good || !seat ? 'check' : 'phonecheck', fact: seat > 4 && f.good ? C.facts.early : fill(inv.why) }; }
      case 'round': { const r = +f.key.split('.')[1]; return { title: r === 1 ? 'The round is closed' : `${G.ST(r).round.name} is closed`, copy: r === 1 ? `${s.name} has raised ${usd(f.total)} from people who will be at Christmas.` : ROUND[r].replace('{sum}', usd(f.total)), scene: r === 9 ? 'rocket:We are public' : r > 5 ? 'cash:' + usd(f.total) : 'closed', fact: C.facts.round }; }
      case 'report': { const [r, i] = f.key.split('.').map(Number), c = report(s, r, i, f.no); return { title: `${c.name}: ${f.ok ? 'done' : 'done, roughly'}`, copy: c.joke, fact: c.why, scene: 'detective' }; }
      case 'hire': { const m = G.member(f.key); return { title: `${m.name} is in`, copy: m.joined, scene: 'chair', fact: C.facts[m.kind === 'agent' ? 'agent' : 'hire'] }; }
      case 'fired': { const m = G.member(f.key), bot = m.kind === 'agent' || m.kind === 'agi'; return { title: bot ? `${m.name} is switched off` : `${m.name} is gone`, copy: bot ? 'You pulled the plug. The last thing on the screen was an offer to help.' : `“${m.says[1]}” The desk was empty in four minutes. The mug is still there.`, scene: bot ? 'bus:Switched off' : 'bus:Bye', fact: bot ? 'Software is easy to cancel. What it learned about your project stays with the provider.' : 'When people leave a small biotech, much of what they know leaves with them. Good handovers are rare.' }; }
      case 'left': { const m = G.member(f.key); return { title: `${m.name} is leaving`, copy: 'There was cake. There was also a new job title with the word “global” in it.', scene: 'bus:New job', fact: 'Good people in biotech get called by recruiters every week. Most of them answer now and then.' }; }
      case 'network': return { title: f.key === 'intro' ? 'You got an introduction' : 'You have a new contact', copy: f.key === 'intro' ? `${fill(C.asks[f.ask]?.[3] || '')} Then somebody introduced you to somebody.` : 'You exchanged cards. Theirs is yours, from last year.', scene: 'cards', fact: C.facts.network };
      case 'post': { const [k, i] = f.key.split('.'); return { title: 'You posted', copy: k === 'boast' ? C.boast[i] : C.posts[i], scene: 'horn', fact: C.facts.post }; }
      case 'bite': return { title: fill(e.bite.title), copy: fill(e.bite.copy), scene: fill(e.bite.scene), fact: fill(e.fact), blame: `In step ${f.step} you chose “${f.label}”. This is the bill.` };
      case 'clean': return { title: 'You told them first', copy: 'They were quiet for a while. Then they asked for the invoice, the data and a coffee.', scene: 'chat:We must tell you~Thank you', fact: 'Reporting a problem yourself usually ends better than waiting until somebody else finds it.' };
      case 'drug': return { title: `Say hello to ${G.drugName(s, f.no)}`, copy: f.backup ? 'The backup has been waiting in a freezer for this moment. It is not smug. It is frozen.' : 'Same garage, same team, new molecule. Someone has crossed out the old name on the folder.', scene: f.backup ? 'freezer:Backup' : 'plant:Drug ' + f.no, fact: 'Most companies that reach approval had an earlier program that did not.' };
      case 'bought': { const c = C.inlaws.cards[f.key] || C.inlaws.cards.kept; return { title: c[0], copy: c[1], scene: 'cash:' + usd(f.cash), fact: C.inlaws.fact }; }
      case 'grant': if (f.key === 'signup') return { title: 'The foundation said yes', copy: `${usd(f.cash)} from the Foundation for Unlikely Medicines. No shares, no repayment. They would like a photo with a very large check.`, scene: 'check', fact: 'Non-profit foundations do pay for early drug research that investors find too risky. Some ask for a share of later royalties.' };
        return { title: 'The grant came through', copy: `${usd(f.cash)}, and a request for a report every quarter. One reviewer asked for more figures. The other asked for fewer.`, scene: 'check', fact: C.facts.grant };
      case 'memo': case 'mishap': return { ...of(e), fix: e.fix };
      case 'medium': case 'bad': case 'kill': return { ...of(e), blame: f.cause === 'biology' ? (f.kind === 'kill' ? 'Cause: biology. You did not do this.' : 'Cause: biology. Nobody’s fault.') : `Cause: ${f.cause.replace(/^(\S+) You/, 'in step $1 you')}. ${f.later || ''}`.trim() };
      default: return of(e);
    }
  }
  const ROUND = { 2: 'Angels have put in {sum}. One of them asked if the lab has a gong.', 3: '{sum} in seed money. You have been told what a seed is, twice.', 4: '{sum}. There is now a board, and the board has a favorite font.', 6: '{sum} more. The contract calls it an extension. Your mother calls it a habit.', 7: '{sum}. The new investors wear vests indoors.', 8: '{sum}. Large pharma is in the room and has brought its own water.', 9: '{sum}. You rang a bell. The share price heard it.', 10: '{sum}, one last time. Everybody has said “one last time” before.' };
  // Everything a screen or a picture needs
  function card(s, f) {
    const t = text(s, f), layout = f.kind === 'badge' && ['ipo', 'paper'].includes(f.key) ? 'front' : f.kind === 'ending' && f.key === 'sold' ? 'obituary' : LAYOUT[f.kind] || 'memo', m = f.cash ?? (f.kind === 'round' ? f.total : undefined);
    const quote = f.kind === 'post' && f.words ? words(C.drafts[f.d || 0].map(x => Array.isArray(x) ? x.map(w => G.fill(view(s, f.no), w)) : G.fill(view(s, f.no), x)), f.words) : '';
    const dead = layout === 'obituary' && (() => { const v = view(s, f.no), T = G.target(v), D = G.disease(v), b = s.feed.find(x => x.kind === 'drug' && x.no === f.no); return { who: `${G.drugName(s, f.no)}, ${C.assets?.[s.pick[2]]?.tech?.replace(/^an? /, '') || 'drug'}${T ? ' against ' + T.n : ''}${D ? ' for ' + D.s : ''}`, years: `Year ${Math.floor((b?.month || 0) / 12) + 1} to year ${Math.floor(f.month / 12) + 1}`, cause: f.key === 'sold' ? 'Cause: a strategic transaction' : f.cause === 'biology' ? 'Cause: biology' : `Cause: ${f.cause.replace(/^(\S+) You/, 'in step $1 you')}` }; })();
    return { ...t, ...(dead ? { dead } : {}), quote, kind: KIND[f.kind], layout, stamp: [f.stage ? C.stages[f.stage - 1][6] : 'Garage', `Year ${Math.floor(f.month / 12) + 1}`, m ? (m > 0 ? '+' : '') + usd(m) : f.h ? `${f.h > 0 ? '+' : '−'}${Math.abs(f.h)} hype` : ''].filter(Boolean).join(' · ') };
  }
  const gag = (s, f) => ({ who: s.face, face: f.face, sum: f.sum || f.cash ? usd(f.sum || f.cash) : undefined, hit: f.fixed ? 8 : 0 });
  const draft = (s, n) => C.drafts[n > 1 ? n + 1 : s.st[1].i < 2 ? 0 : s.st[1].i < 4 ? 1 : 2];
  return { card, gag, report, clue, view, draft, KIND, usd, full, name };
})(...(typeof module !== 'undefined' ? [require('./content.js'), require('./engine.js')] : [CONTENT, Engine]));
if (typeof module !== 'undefined') module.exports = Say;
