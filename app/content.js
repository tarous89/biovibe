// Stage 1 text and numbers. Amounts, times and odds mirror docs/v1/balance.json. app/check.js compares them.
// {target} {drug} {tech} {ind} are filled in from the player's asset and chosen disease.
const CONTENT = {
  version: 'stage1-v2',
  grant: 3000,
  seconds: [15, 30, 45, 60, 90],
  study: [0, 100, 150, 250, 400],
  months: [1, 1, 1, 1, 2],
  labor: 420,
  fundedShare: 0.25,
  misfit: 10,
  round: { min: 1500, max: 3000, seats: [0, 20, 40, 60, 75], seatCost: 5, missed: 0.5 },
  agents: { fee: 0.10, mult: [1, 0.85, 0.76, 0.71, 0.68, 0.66], risk: 2 },
  mishap: { delay: 0.20, hype: 1 },
  minTime: 0.10,
  hype: { decision: 1, marketing: 2, done: 3, second: 0.33 },
  hire: { retainer: 0.5, fee: 0.6 },
  network: { cost: 0.1, intro: 50 },
  play: { cut: [0, 0.05, 0.10, 0.15], good: 0.85, calm: 0.5, wild: 3, night: 0.2, press: 3 },

  background: [['Self-taught', 0, 0], ['Local university', 200, 2], ['Harvard', 1400, 6], ['Stanford', 1920, 8], ['Stanford dropout', 2400, 10]],
  city: [['Warsaw', 0, 0, 1], ['Berlin', 400, 3, 1.01], ['London', 1000, 6, 1.02], ['Zurich', 1400, 8, 1.03], ['Boston', 2000, 13, 1.03], ['San Francisco', 2400, 16, 1.035]],
  asset: [['Small molecule', 0, 0], ['Novel target', 1000, 4], ['Antibody platform', 1320, 5], ['ADC platform', 1640, 6], ['RNA platform', 1960, 8], ['Cell therapy', 2320, 9], ['Gene therapy', 2600, 10]],
  names: ['Placebo Domingo', 'Series Eh', 'Mostly Mice', 'Phase Zero', 'Pivotal Mistake', 'Trust Me Bio', 'Not A Cult Bio', 'Cash Runaway', 'Two Mice Therapeutics', 'Statistically Me', 'Pending Therapeutics', 'Orphan Budget', 'Mild Side Effects', 'Garage Biologics', 'Almost Significant'],

  // What each starting asset is, what it can do (true or false in real life) and three diseases: best fit, second, poor.
  // Ratings run from 1 to 3 in this order: biology, need, measurable, room.
  criteria: ['Does the biology fit?', 'Do patients lack something?', 'Can you measure it soon?', 'Is there room for you?'],
  assets: [
    { tech: 'a small molecule', drug: 'your pill', target: 'NLRP3', what: 'A pill that blocks NLRP3, a sensor inside immune cells. When it gets stuck on, it drives inflammation.',
      facts: [[1, 'It can be swallowed as a pill.'], [1, 'It can get inside cells.'], [1, 'It can hit other proteins by accident.'], [0, 'It cannot replace a missing gene.'], [0, 'It rarely stays in the body for months.']],
      inds: [
        { n: 'CAPS, a rare inherited fever syndrome', s: 'CAPS', need: 'I would like one week without a fever.', r: [[3, 'Caused by an overactive NLRP3 gene.'], [2, 'Injections exist. A pill would be easier.'], [3, 'Blood markers can fall within days.'], [2, 'Few patients, few rivals.']], why: 'NLRP3 is the cause here, so a small study can show if the pill works. Larger diseases can follow.' },
        { n: 'Gout flares', s: 'gout flares', need: 'I need it to work the night it starts.', r: [[2, 'Crystals switch NLRP3 on.'], [1, 'Old pills already calm most flares.'], [3, 'Pain is scored within days.'], [1, 'The rivals cost almost nothing.']], why: 'The biology is fair. You would have to beat old, cheap drugs first.' },
        { n: 'Alzheimer’s disease', s: 'Alzheimer’s', need: 'I want to stay independent for longer.', r: [[1, 'Inflammation is involved. Cause is unproven.'], [3, 'Millions need something better.'], [1, 'Trials take years.'], [1, 'Large companies, large trials.']], why: 'A great need does not make it testable. You would wait years to learn if the idea is right.' }] },
    { tech: 'a novel target', drug: 'your drug', target: 'the scar receptor', what: 'A receptor on scar-forming cells that nobody has made a drug against. Nobody has explained why.',
      facts: [[1, 'It could make you first in class.'], [1, 'It can still be wrong, however elegant.'], [1, 'Patient genetics can support it.'], [0, 'No approved drug proves it works.'], [0, 'Being new does not let you skip safety studies.']],
      inds: [
        { n: 'Lung fibrosis (IPF)', s: 'lung fibrosis', need: 'I want to climb the stairs without stopping.', r: [[3, 'High in lung scars from many patients.'], [3, 'Drugs slow it. None stop it.'], [2, 'Lung capacity, followed over months.'], [2, 'Rivals exist, on other targets.']], why: 'The target is in the diseased tissue, the need is clear and regulators accept lung capacity as a measure.' },
        { n: 'Liver fibrosis (MASH)', s: 'liver fibrosis', need: 'I would rather not have another biopsy.', r: [[2, 'Found in liver scars, less often.'], [2, 'First drugs exist. Many still get worse.'], [1, 'Scarring often needs biopsies and time.'], [1, 'Crowded with large companies.']], why: 'Possible, but slow to measure and full of companies with more freezers than you have employees.' },
        { n: 'Keloid scars', s: 'keloid scars', need: 'It came back after surgery. Twice.', r: [[1, 'Seen in two samples from one clinic.'], [2, 'They often return after surgery.'], [2, 'You can photograph and measure them.'], [3, 'Few companies.']], why: 'Lots of room, but two samples are not evidence that the target matters there.' }] },
    { tech: 'an antibody', drug: 'your antibody', target: 'IGF-1R', what: 'An antibody that blocks IGF-1R, a receptor on the outside of cells.',
      facts: [[1, 'It can grip one target very precisely.'], [1, 'It can stay in the blood for weeks.'], [1, 'The body can form antibodies against it.'], [0, 'It cannot be swallowed like a normal pill. You would digest it.'], [0, 'It does not easily reach targets inside cells.']],
      inds: [
        { n: 'Thyroid eye disease', s: 'thyroid eye disease', need: 'I would like to recognize myself in photos.', r: [[3, 'The receptor sits on cells behind the eye.'], [2, 'One is approved. Side effects leave room.'], [3, 'Eye bulging is measured in millimeters.'], [2, 'Several followers, still early.']], why: 'The target is proven here, sits outside the cell and the effect can be measured with a ruler.' },
        { n: 'Lung cancer', s: 'lung cancer', need: 'I need more good months.', r: [[1, 'Earlier antibodies like yours failed here.'], [3, 'Many patients still need better options.'], [2, 'Scans show tumor size.'], [1, 'One of the busiest fields there is.']], why: 'Others tested this idea in large trials and it failed. Reading that is cheaper than repeating it.' },
        { n: 'Huntington’s disease', s: 'Huntington’s', need: 'I want time with my children.', r: [[1, 'The problem sits inside brain cells.'], [3, 'Nothing slows it yet.'], [1, 'Slow decline means long trials.'], [2, 'Few approaches have worked.']], why: 'Antibodies barely enter the brain and do not easily get inside cells. This needs both.' }] },
    { tech: 'an antibody-drug conjugate', drug: 'your ADC', target: 'FRα', what: 'An antibody that carries a toxin to cells showing FRα, a folate receptor.',
      facts: [[1, 'It can carry a toxin to cells that show the target.'], [1, 'It can harm healthy cells that show the same target.'], [1, 'It can lose some toxin on the way.'], [0, 'It cannot find a tumor that lacks the target.'], [0, 'It is not a daily pill. It is an infusion.']],
      inds: [
        { n: 'Ovarian cancer that resists platinum', s: 'ovarian cancer', need: 'I have run out of standard options.', r: [[3, 'Many of these tumors show the target.'], [3, 'Few good options after platinum fails.'], [3, 'Scans can show shrinkage in months.'], [2, 'One approved. Room for a better one.']], why: 'The tumors carry the address your drug needs, and a small trial can show if they shrink.' },
        { n: 'Triple-negative breast cancer', s: 'breast cancer', need: 'I need something after the second relapse.', r: [[2, 'Some tumors show the target, many do not.'], [3, 'A hard cancer to treat.'], [2, 'You must test every tumor first.'], [1, 'Strong ADCs are already approved.']], why: 'It could work in some patients. You would need a test to find them and a result that beats approved ADCs.' },
        { n: 'Rheumatoid arthritis', s: 'arthritis', need: 'I want to open a jar.', r: [[1, 'Cell-killing toxins are hard to justify here.'], [1, 'Many good treatments exist.'], [2, 'Joint scores within months.'], [1, 'Very crowded.']], why: 'A toxin is a high price for a disease that people live with for decades and can already treat.' }] },
    { tech: 'an RNA drug', drug: 'your RNA drug', target: 'one liver gene', what: 'A short RNA that switches down the message of one gene. It travels best to the liver.',
      facts: [[1, 'It can switch down the message of one gene.'], [1, 'It reaches the liver well.'], [1, 'One injection can work for months.'], [0, 'It does not change your DNA.'], [0, 'It does not reach every organ equally.']],
      inds: [
        { n: 'Primary hyperoxaluria, a rare kidney disease', s: 'hyperoxaluria', need: 'I want to stay off dialysis.', r: [[3, 'Switching off one liver enzyme lowers oxalate.'], [2, 'Very rare. The first RNA drugs exist.'], [3, 'Oxalate shows up in urine.'], [2, 'A small field.']], why: 'The liver makes the problem, one gene controls it and a urine test shows if you were right.' },
        { n: 'High lipoprotein(a)', s: 'high lipoprotein(a)', need: 'My father had his heart attack at 50.', r: [[3, 'Made in the liver, set by one gene.'], [2, 'Common, inherited and hard to lower.'], [1, 'Proving fewer heart attacks takes thousands.'], [1, 'Very large trials came first.']], why: 'Great biology. The proof is a heart attack trial with thousands of people, which is slightly above $3,000.' },
        { n: 'ALS', s: 'ALS', need: 'I want to keep my voice.', r: [[1, 'Your RNA goes to the liver, not to nerves.'], [3, 'Patients urgently need more.'], [1, 'Decline differs from person to person.'], [2, 'Active, with few successes.']], why: 'The need is real, but your drug travels to the wrong organ. Reaching nerves is a different technology.' }] },
    { tech: 'a cell therapy', drug: 'your cell therapy', target: 'CD19', what: 'A patient’s own immune cells, retrained to remove B cells that show CD19.',
      facts: [[1, 'It can be made from the patient’s own cells.'], [1, 'It can multiply inside the body.'], [1, 'It can cause a dangerous immune storm.'], [0, 'It is not ready the same day. Making it takes weeks.'], [0, 'It does not easily get into solid tumors.']],
      inds: [
        { n: 'Severe lupus', s: 'severe lupus', need: 'I have tried everything on the list.', r: [[3, 'Removes the B cells that drive it.'], [3, 'Some patients have run out of options.'], [2, 'Antibodies and symptoms, within months.'], [2, 'Busy, but early.']], why: 'The target cells drive the disease, small academic studies looked strong and some patients have nothing left to try.' },
        { n: 'B-cell leukemia', s: 'leukemia', need: 'I need it before the next relapse.', r: [[3, 'Proven. This is where it all started.'], [1, 'Several cell therapies are approved.'], [3, 'Blood shows the answer in weeks.'], [1, 'The leaders have factories.']], why: 'It works, which is the problem. You would compete with approved products and actual factories.' },
        { n: 'Pancreatic cancer', s: 'pancreatic cancer', need: 'I need something that works at all.', r: [[1, 'These tumors do not show CD19.'], [3, 'Very few good options.'], [2, 'Scans within months.'], [2, 'Many tries, little progress.']], why: 'Your cells look for CD19 and the tumor does not have it. They would arrive and find nobody home.' }] },
    { tech: 'a gene therapy', drug: 'your gene therapy', target: 'one missing gene', what: 'A harmless virus that delivers a working copy of one gene.',
      facts: [[1, 'It can deliver a working copy of a gene.'], [1, 'One dose can last for years.'], [1, 'An old infection can block it.'], [0, 'It cannot carry a gene of any length.'], [0, 'It usually cannot be repeated.']],
      inds: [
        { n: 'Inherited blindness from one gene', s: 'inherited blindness', need: 'I want to find the door in the dark.', r: [[3, 'One broken gene in one small organ.'], [3, 'Most gene types have no treatment.'], [2, 'Light sensitivity can be tested.'], [2, 'Room, gene by gene.']], why: 'One gene, a small dose and a closed organ. It is where this technology has its clearest success.' },
        { n: 'Duchenne muscular dystrophy', s: 'Duchenne', need: 'I want my son to keep walking.', r: [[2, 'The full gene does not fit in the virus.'], [3, 'Families need much more.'], [1, 'Children grow while muscles weaken.'], [1, 'One is approved. Safety is watched closely.']], why: 'You would need a shortened gene and very high doses. That is a brave first project.' },
        { n: 'Type 2 diabetes', s: 'diabetes', need: 'I want fewer pills, not more.', r: [[1, 'Hundreds of genes, plus daily life.'], [1, 'Many good drugs exist.'], [3, 'Blood sugar changes in weeks.'], [1, 'Very crowded.']], why: 'A therapy that replaces one gene cannot fix a disease shaped by hundreds.' }] }
  ],

  leads: { // the three kinds of labor in the balance sheet
    founder: { time: 1, fee: 0, risk: 6, sup: false },
    team: { time: 0.7, fee: 0.4, risk: 16, sup: false },
    expert: { time: 0.45, fee: 1, risk: 7, sup: true }
  },
  // Everybody and everything that can work for the company. good: jobs they are made for.
  crew: [
    { id: 'you', name: 'You', type: 'Founder', kind: 'founder', face: -1, good: [], line: 'Free. You were going to worry about it anyway.', idle: 'Refreshing the inbox', cv: '', ref: '' },
    { id: 'enzo', name: 'Enzo', type: 'Freelancer, Tony’s cousin', kind: 'team', face: 10, good: [], line: 'Tony said you need a guy. I am the guy. You do not know a Tony.', idle: 'On the phone. Possibly with Tony', cv: 'Does lab work. Also does kitchens.', ref: 'Tony.' },
    { id: 'kevin', name: 'Kevin', type: 'AI agent', kind: 'agent', face: 18, good: [], line: 'I have read 40 million papers. I agree with all of them.', idle: 'Generating enthusiasm', cv: '', ref: '' },
    { id: 'weiss', name: 'Dr Weiss', type: 'Expert, retired twice', kind: 'expert', face: 6, good: [0, 1], line: 'I have seen this fail four times. I know the way.', idle: 'Correcting the sign on the garage', cv: 'Took two drugs to approval. Remembers both dates.', ref: 'Three former colleagues. All picked up.', joined: 'He has already corrected the sign on the garage.' },
    { id: 'lin', name: 'Dr Lin', type: 'Principal investigator', kind: 'team', face: 11, good: [2], line: 'I have nine minutes between patients. Go.', idle: 'With patients', cv: 'Treats the disease twice a week. Runs trials the other three.', ref: 'Her study nurse, who runs everything.', joined: 'She answered in one minute. She has eight left.' },
    { id: 'marta', name: 'Marta Kowal', type: 'Patent attorney', kind: 'expert', face: 8, good: [3], line: 'It depends. That was the free part.', idle: 'Reading a footnote', cv: 'Reads claims for pleasure. Has opinions on commas.', ref: 'A rival who lost to her. He was very polite.', joined: 'She invoiced you for “hello.” It was itemized.' },
    { id: 'sen', name: 'Dr Sen’s lab', type: 'Academic partner', kind: 'team', face: 15, good: [4], line: 'We are free of charge and of deadlines.', idle: 'Writing a grant', cv: 'Published the method you plan to use. Kept the notebooks.', ref: 'Two labs that repeated his work.', joined: 'The agreement took four minutes. The university needs eleven weeks.' },
    { id: 'jan', name: 'Precisely-ish Labs', type: 'CRO', kind: 'team', face: 12, good: [4], line: 'Your project is our priority. I have forty priorities.', idle: 'In a kickoff about the kickoff', cv: 'Runs the assay weekly. Shows raw data without being asked.', ref: 'Two clients. One came back.', joined: 'You have an account manager. He has an account manager.' },
    { id: 'hania', name: 'Hania', type: 'PhD student, your first employee', kind: 'team', face: 17, good: [0, 4], hire: true, line: 'I can start Monday. My professor thinks Tuesday.', idle: 'Writing her thesis at your desk', cv: 'Ran 200 plates last year. Labeled all of them.', ref: 'Her professor, who tried to talk you out of it.', joined: 'She fixed the freezer. You had not mentioned the freezer.' }
  ],
  duds: [
    { name: 'Chad Vance', type: 'Interim Chief Vision Officer', cv: 'Led three companies to their pivot.', ref: 'Himself, from a second phone.' },
    { name: 'Prof. Grand', type: 'Professor, pending', cv: 'Thirty papers submitted. Since 2009.', ref: 'The journals declined to comment.' },
    { name: 'Agency of Agencies', type: 'Staffing partner', cv: 'Finds the people who find people.', ref: 'Another agency.' },
    { name: 'Skye', type: 'Science influencer', cv: 'Explained CRISPR in nine seconds.', ref: '40,000 followers. One is a scientist.' },
    { name: 'Gordon', type: 'Fractional CEO', cv: 'Available 4% of the time for 100% of the salary.', ref: 'Six companies. None remembers him.' },
    { name: 'Tony', type: 'Enzo’s cousin', cv: 'Enzo said you need a guy.', ref: 'Enzo.' }],

  // One decision per job. A, B, C: sound answers have a "why" and ok. The last value marks the paid option.
  jobs: [
    { id: '1.1', title: 'You own an idea', task: 'Learn what your asset can do', game: 'torch', good: 'reading',
      ask: 'You have {tech}. What do you study first?',
      brief: '{what}',
      options: [['A', 'The failures', 'Papers, patient genetics and the trials that stopped.'], ['B', 'The biggest market', 'Find the most patients, then see if the drug fits.'], ['C', 'Three critics', 'Buy coffee for people who disagree with you.']],
      ok: { A: 1, C: 1 }, result: 'Eleven people tried something similar. Nine of them have a podcast now.',
      why: 'Start with what the asset can and cannot do. The disease has to fit the biology, not the other way round.' },
    { id: '1.2', title: 'Everyone is not an indication', task: 'Choose the disease', game: 'dates', good: 'judgment',
      ask: 'Which disease do you go after first?',
      brief: 'An “indication” is the disease a drug is approved for. You only get to pick one first.',
      options: [], ok: { A: 1 }, result: 'You told everyone it is a “beachhead.” Your mother asked if you are moving to the sea.', why: '' },
    { id: '1.3', title: 'Someone finally asked a patient', task: 'Define what the drug must do', game: 'listen', good: 'patients',
      ask: 'Who decides what a good drug for {ind} looks like?',
      brief: 'You need a target product profile. It is one page that says who the drug is for, how it is taken and what it must improve.',
      options: [['A', 'Copy the closest label', 'Regulators accepted it once.'], ['B', 'Patients and their doctors', 'Ask what the current treatment does not do.', 1], ['C', 'Ask the investors', 'They know what would sell.']],
      ok: { B: 1 }, clue: { report: 0, text: 'The same people sit on several waiting lists. Nobody had asked them anything.' },
      result: 'Page one said “improve lives.” A patient crossed it out and wrote “before work.”',
      why: 'A label shows what was accepted and investors know prices. Only patients and their doctors can tell you what is still missing.' },
    { id: '1.4', title: 'You invented it second', task: 'Check if you are free to operate', game: 'claims', good: 'patents',
      ask: 'A rival has a patent on {target}. Now what?',
      brief: 'The title sounds exactly like your company. Nobody on your team has read past the title. Your team is mostly you.',
      options: [['A', 'Pick another disease', 'Avoid the problem and start over.'], ['B', 'Pay a lawyer to read it', 'All 46 claims, one by one.', 1], ['C', 'License it right away', 'Pay once and remove the question.', 1]],
      ok: { B: 1 }, clue: { report: 2, text: 'Two claims come close to you. The title was never the problem.' },
      result: 'The lawyer found the word “potentially” and billed you for each syllable.',
      why: 'A title does not settle the rights. The claims do. Read them before you give up or pay up.' },
    { id: '1.5', title: 'The experiment that could kill it', task: 'Run the first discovery experiment', game: 'pipette', good: 'lab work',
      ask: 'What is your first experiment?',
      brief: 'You can afford one. It should be the one that could prove you wrong, because that is cheaper now than in Phase II.',
      options: [['A', 'Repeat the key published result', 'Same cells, same method, your own hands.'], ['B', 'Test {target} in patient cells', 'A new question, closer to {ind}.', 1]],
      clue: { report: 1, fact: true, yes: 'Independent labs have already repeated the key result.', no: 'Every paper leads back to the same lab. Nobody else has repeated the key result.' },
      result: 'The curve goes up. You have looked at it from several angles and it still goes up.',
      why: { A: 'Everything rests on one lab’s result. If you cannot repeat it, nothing after it matters.', B: 'Independent labs had already repeated the result. The open question was whether it holds in cells from patients.' } }
  ],

  reports: [
    { name: 'Count the patients', cost: 350, hype: 3, helps: '1.3', game: 'twins', icon: 'people', pitch: 'Two clinics sent their waiting lists. Some names feel familiar.',
      joke: 'You nearly sold two subscriptions to the same person.', why: 'Lists overlap. Counting patients twice is one of the most common mistakes in a forecast.' },
    { name: 'Trace the evidence', cost: 450, hype: 3, helps: '1.5', game: 'stamp', icon: 'papers', pitch: 'Six papers support your target. Find out how many of them met each other.',
      joke: { yes: 'They really are different people. One of them sounded annoyed.', no: 'Six papers. One freezer.' },
      why: { yes: 'Several labs with their own samples got the same answer. That is what makes a finding believable.', no: 'Papers that reuse the same samples count as one piece of evidence, however many there are.' } },
    { name: 'Read the patent', cost: 650, hype: 3, helps: '1.4', game: 'mark', icon: 'check', pitch: 'Mark the claims that would cover your company. Ignore the title. It is trying to scare you.',
      joke: 'For one afternoon, somebody owned your entire personality.', why: 'Each claim stands alone. Broad claims on your target or your use matter. Narrow ones on something else do not.' }
  ],
  claims: [ // 1 = covers you
    [1, 'Any compound that blocks {target}.'], [1, 'Use of such a compound to treat {ind}.'], [0, 'The compound of claim 1 in a blue tablet, for horses.'], [0, 'A software method for remembering appointments.'],
    [0, 'A device that measures room temperature, politely.'], [0, 'A method of manufacturing an unrelated vaccine.']],

  investors: [
    { name: 'Your parents', face: 7, line: 'We believe in you. We would also like to see the lease.', ask: 'If we put in $1,500, when do we get it back?', options: ['Maybe never. You would own a small part of the company', 'When the drug is approved', 'With the next round of investors'], right: 0, yes: 'Your father asked for that in writing. He has framed it.', no: 'They signed anyway. Your sister has started a spreadsheet.', why: 'Investors buy a share. It is not a loan, and most early companies never pay anything back.' },
    { name: 'Aunt Renate', face: 13, line: 'I sold a yoga studio. I understand healthcare.', ask: 'One in 200 people has this. So that is how many customers?', options: ['About half of them, to be conservative', 'Far fewer: diagnosed, reachable and suitable', 'All of them, once word gets around'], right: 1, yes: 'She has told her tennis group that you are “refreshingly bleak.”', no: 'She wrote half a check. Half, to be conservative.', why: 'Each step removes people: diagnosis, access, eligibility and choice.' },
    { name: 'Uncle Bogdan', face: 9, line: 'I was early in crypto. I was also late in crypto.', ask: 'Is anyone else working on this?', options: ['Yes, but they are years behind', 'Nobody does exactly this', 'Three companies. Here is where we differ'], right: 2, yes: 'He respects competition. He used to be some.', no: 'He found them on his phone while you were still talking.', why: 'No competition usually means nobody looked, or nobody wants it. Investors will search anyway.' },
    { name: 'Cousin at a bank', face: 16, line: 'I can only do this as a private person. A nervous one.', ask: 'What kills this company?', options: ['The drug may simply not work in people', 'Running out of money', 'Somebody larger moving faster'], right: 0, yes: 'She nodded for nine seconds. In her world that is applause.', no: 'She asked what happens before that.', why: 'All three happen. Most drugs fail because they do not work well enough, and the rest often follows from that.' },
    { name: 'Your former boss', face: 14, line: 'You told me you were leaving to rest.', ask: 'What do the animal data show?', options: ['Early signals are encouraging', 'There are none yet. The next round pays for them', 'I can share that under an NDA'], right: 1, yes: 'He invested on the spot. He has never heard that answer before.', no: 'He taught you that sentence. He knows what it means.', why: 'At this point there are no animal data. Saying so is normal, and investors find out either way.' }
  ],
  // Networking: who should you ask? The question follows the next job.
  asks: [
    [0, 'Which drugs like yours already failed?', 'Retired trial doctor', 'She ran two of them. She brought the reasons.'],
    [0, 'Does your target matter in people?', 'Human geneticist', 'He knows a family tree that answers it.'],
    [0, 'What does your target do in a cell?', 'Cell biologist', 'She drew it on a napkin. It is better than your deck.'],
    [1, 'Who counts how many people have the disease?', 'Epidemiologist', 'He gave you a range. You asked for a number. He gave you a wider range.'],
    [1, 'How is this disease treated today?', 'Hospital specialist', 'She has nine minutes and used four of them well.'],
    [1, 'What would regulators accept as a benefit?', 'Former FDA reviewer', 'She answered with a guideline number. You wrote it on your hand.'],
    [2, 'What do patients actually complain about?', 'Patient group lead', 'He has a list. Your logo is on it.'],
    [2, 'Could people take this drug at home?', 'Hospital pharmacist', 'She asked where the fridge goes. Nobody had thought of the fridge.'],
    [2, 'Who sees patients between visits?', 'Study nurse', 'She runs the clinic. The professor runs the photo.'],
    [3, 'Does that patent actually block you?', 'Patent attorney', 'She said “it depends” and gave you a card. The card also depends.'],
    [3, 'Could you license the rival’s patent?', 'Tech transfer officer', 'He can discuss it. In the fourth quarter. Of something.'],
    [3, 'Has this idea been published before?', 'Patent examiner', 'He found it in a 1987 thesis. He was happy for you.'],
    [4, 'How many wells do you need to trust a result?', 'Biostatistician', 'More. The answer is always more.'],
    [4, 'Where do you get cells from patients?', 'Biobank manager', 'She has 40,000 tubes and one form. The form is longer.'],
    [4, 'Why does the control well keep moving?', 'Lab technician', 'It is the pipette. It was always the pipette.']],
  bystanders: ['Brand strategist', 'Podcast host', 'Crypto investor', 'Keynote speaker', 'Growth hacker', 'Executive coach', 'Drone consultant', 'Recruiter', 'Man looking for the toilet', 'NFT archivist', 'Event photographer', 'Serial panelist'],

  // Marketing: every blank starts wrong. The last choice is the accurate one.
  drafts: [
    ['We are building', ['a cure', 'a movement', 'a company'], 'around {target}. It is', ['proven', 'revolutionary', 'an early idea'], '. Patients can', ['order now', 'join next week', 'expect years of work'], '.'],
    ['We are working on', ['everything', 'human potential', '{ind}'], '. Our drug', ['works', 'is nearly approved', 'does not exist yet'], '. So far we have', ['happy patients', 'human data', 'published evidence'], '.'],
    ['Our first experiment', ['cured {ind}', 'confirmed everything', 'starts now'], '. It uses', ['patients', 'our intuition', 'cells in a dish'], '. A result would be', ['a breakthrough', 'a Nobel Prize', 'one early clue'], '.']],
  readers: ['My sister has this. What stage?', 'Which cells do you use?', 'Is there a paper?', 'We run a patient group. Call us?', 'How is this different from the rival?', 'Good luck. We failed at this in 2014.'],
  bots: ['Great insight!!!', 'So true. DM me for crypto', 'I turned $5 into a yacht', 'Congrats on the exit', 'This. So much this.', 'AI will replace mice', 'Follow for follow', 'I am a prince with a lab'],
  noise: ['Nice logo.', 'Is there parking?', 'My neighbor swears by celery.', 'Will there be an app?', 'My cousin also has a startup.', 'You look tired.', 'Is this being recorded?', 'I came for the sandwiches.'],
  needs: ['The current treatment stops working after a while.', 'I quit because of the nausea.', 'I drive three hours for every visit.', 'My doctor measures one thing. I feel another.', 'I can’t take it with my other pills.'],
  posts: ['Eleven likes. Nine are related to you.', 'Forty people are thrilled for you. Nobody asked what it is.'],

  wilds: {
    intro: { name: 'Warm introduction', icon: 'letter', text: 'Pitch one investor again who said no.' },
    night: { name: 'Night shift', icon: 'cup', text: 'Cut a fifth of the time left on the running job.' },
    second: { name: 'Second opinion', icon: 'glass', text: 'Cross out one weak option in your next decision.' },
    press: { name: 'Good press', icon: 'horn', text: 'Get 3 hype. The article spells your name almost right.' }
  },

  everyday: [
    { id: 'everyday.01', title: 'Your adviser is an adviser', copy: 'He has joined your advisory board. He is now on thirty-one advisory boards. He asked which one this is.', fact: 'Early biotechs borrow credibility from well-known scientific advisers.', prop: 'badge', scene: 'conference' },
    { id: 'everyday.02', title: 'The deck has a 2x2', copy: 'You are in the top right corner. You drew the axes.', fact: 'Positioning slides show the founder’s view of competitors, not evidence.', prop: 'star', scene: 'pitch' },
    { id: 'everyday.03', title: 'The investor loved it', copy: 'He is going to sit with it. He has been sitting with another one since 2021.', fact: 'A warm meeting is not a commitment. Only a signed agreement and a transfer count.', prop: 'phone', scene: 'pitch' },
    { id: 'everyday.04', title: 'Legal reviewed your NDA', copy: 'They returned it with 43 comments. It was their template.', fact: 'Confidentiality agreements often take weeks before any science is discussed.', prop: 'papers', scene: 'attic' },
    { id: 'everyday.37', title: 'The professor replied', copy: 'It took five weeks. He wrote “Interesting.” His signature is eleven lines long.', fact: 'Academic experts are busy and unpaid for this. Short, specific questions get better answers.', prop: 'letter', scene: 'attic' },
    { id: 'everyday.38', title: 'You have a logo', copy: 'It is a leaf inside a double helix inside a circle. So is everyone’s.', fact: 'Young companies often polish the brand before the science. Neither investors nor regulators test the logo.', prop: 'logo', scene: 'conference' },
    { id: 'everyday.43', title: 'Between jobs', copy: 'You are now a founder. Your mother says “between jobs.”', fact: 'Most founders go without a salary at first. It is a real cost that never shows up in the deck.', prop: 'phone', scene: 'attic' },
    { id: 'everyday.44', title: 'The microscope has a sticker', copy: 'It is from a school. The sticker says “Well done, Tomek.”', fact: 'Young labs run on second-hand equipment. It works if someone checks and calibrates it.', prop: 'scope', scene: 'lab' },
    { id: 'everyday.45', title: 'The neighbors think it is a band', copy: 'They asked when you play. You said it depends on the cells.', fact: 'Real lab work needs approved space. Garages are for planning, not for cells.', prop: 'horn', scene: 'garage' }
  ],
  opening: { title: 'You have a garage', copy: 'It has a drain in the floor and a workbench. The car used to be here.', prop: 'home', scene: 'garage' },
  mishaps: {
    founder: { id: 'everyday.39', title: 'You reorganized the folders', copy: 'There are now eleven. One is called “Misc.” It contains the company.', fact: 'Founders lose real time to tasks that feel like progress.', fix: 'Tap the folders shut', prop: 'folder', scene: 'attic' },
    team: { id: 'everyday.40', title: 'Available Thursday', copy: 'They did not say which Thursday. Their assistant did not either. The assistant is new.', fact: 'Contractors juggle several clients. Agree on dates before you agree on the price.', fix: 'Tap to pin down a date', prop: 'calendar', scene: 'conference' },
    expert: { id: 'everyday.41', title: 'The expert improved your question', copy: 'You got a better answer. It was not to the question you asked.', fact: 'Senior people reframe problems. Often they are right, and the original answer is still due.', fix: 'Tap to ask again', prop: 'glass', scene: 'pitch' },
    agents: { id: 'everyday.42', title: 'The citation is beautiful', copy: 'It names a journal, a year and an author. None of them have met.', fact: 'AI tools can invent convincing references. Someone has to open the source.', fix: 'Tap to shake the source', prop: 'robot', scene: 'attic' }
  },

  badges: {
    first_job: ['You own a company', 'It has one employee, who is already behind.', 'trophy'],
    first_check: ['Technically funded', 'Your mother would like a board seat. She has the votes.', 'check'],
    first_hire: ['Somebody believed you', 'There is a mortgage involved. No pressure.', 'people'],
    first_no: ['They passed politely', '“Too early.” The next one will say “too late.” There is a day in between.', 'letter'],
    reader: ['You read the appendix', 'Management is concerned about the precedent.', 'papers'],
    no_hype: ['Nobody has heard of you', 'They invested because you were the only one who didn’t say platform.', 'horn'],
    supervised: ['Adult supervision', 'The expert deleted eleven AI references. Two of them were real.', 'robot'],
    first_ai: ['An AI has joined you', 'Kevin has read 40 million papers and agrees with all of them. He starts now. He started before now.', 'robot'],
    steady: ['Steady hands', 'Five wells, one line. Somebody in Boston pays a robot for this.', 'flask'],
    stage_1: ['A strategy exists', 'It has five parts and one of them is true.', 'trophy']
  },

  // Roadmap. name, waiting, share of drugs lost, what it includes, what goes wrong
  stages: [
    ['Research strategy', '4 min', 0, ['Learn what your asset can do', 'Choose the disease', 'Define what the drug must do', 'Check if you are free to operate', 'Run the first discovery experiment'], 'You pick the disease with the best logo.'],
    ['Discovery', '20 min', 0, ['Confirm the target in relevant cells', 'Test many starting points', 'Turn the best hits into leads', 'Check that they hit little else'], 'The best hit turns out to be soap.'],
    ['Candidate', '1 h', 0, ['Improve strength, stability and dosing', 'Test it in a disease model', 'Name one candidate and one backup', 'File your own patents'], 'The backup is better. Nobody wants to say it.'],
    ['Preclinical', '2 h', 6, ['Safety studies in animals', 'Check heart, lungs and brain', 'Work out a safe first dose'], 'The rat has a finding. The rat had it before.'],
    ['CMC and supply', '2 h', 0, ['Make it the same way twice', 'Prove it is pure and stays stable', 'Produce the batch for people'], 'Batch two disagrees with batch one.'],
    ['Trial authorization', '3 h', 0, ['Write the protocol and consent form', 'File a CTA in Europe or an IND in the US', 'Get the ethics committee’s opinion', 'Answer every question in time'], 'They have 30 days to answer. They use 29.'],
    ['Phase I', '4.5 h', 6, ['First people, small groups', 'Raise the dose step by step', 'Measure safety and drug levels'], 'The clinic is ready. The freezer is in customs.'],
    ['Phase II', '6 h', 12, ['Patients, for the first time at scale', 'Compare with a control group', 'Choose the dose, or stop'], 'Most drugs that fail, fail here.'],
    ['Phase III', '9 h', 8, ['Hundreds or thousands of patients', 'Many hospitals, one main question', 'Lock the data, then look'], 'Forty sites open. Eleven enroll.'],
    ['Approval', '12 h', 0, ['Submit the full dossier', 'Pass inspections', 'Agree on the label', 'Talk about the price'], 'A committee reads all of it. Somebody has to.']]
};
if (typeof module !== 'undefined') module.exports = CONTENT;
