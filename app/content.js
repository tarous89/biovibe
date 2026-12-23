// Stage 1 text and numbers. Amounts, times, odds and effects mirror docs/v1/balance.json. app/check.js compares them.
// {tech} {drug} {target} {ind} are filled in from what the player has chosen so far.
const CONTENT = {
  version: 'stage1-v3',
  grant: 3000,
  seconds: [15, 30, 45, 60, 90],
  study: [0, 100, 150, 250, 400],
  months: [1, 1, 1, 1, 2],
  labor: 420,
  fundedShare: 0.25,
  round: { min: 1500, max: 3000, seats: [0, 20, 40, 60, 75], seatCost: 5, missed: 0.5 },
  early: [[35, 500, 1], [45, 750, 2], [55, 1500, 5]], // investors from later stages who call early: hype, check, risk
  agents: { fee: 0.10, mult: [1, 0.85, 0.76, 0.71, 0.68, 0.66], risk: 2 },
  mishap: { delay: 0.20, hype: 1 },
  minTime: 0.10,
  // Every choice moves hype now and risk later. Players never see this before they choose. [hype, risk, supported]
  effects: { smart: [3, -1, 1], careful: [-1, -2, 1], flashy: [4, 12, 0], dull: [-3, 12, 0] },
  moves: { pitchYes: [1, -1], pitchNo: [-1, 2], reportOk: [3, -2], reportRough: [1, 1], networkOk: [1, -1], networkNo: [1, 1], postTrue: [2, -1], postFalse: [2, 3], done: [3, 0], press: [3, 1] },
  risk: { base: 14, min: 7, max: 60 }, // chance in % that the next stage goes wrong, before and after every cause
  hire: { retainer: 0.5, fee: 0.6, hype: [[25, 5], [50, 10], [75, 15]] }, // hype: at this much hype, people join for this % less
  network: { cost: 0.1, intro: 50 },
  play: { cut: [0, 0.05, 0.10, 0.15], good: 0.85, calm: 0.5, wild: 3, night: 0.2 },

  background: [['Self-taught', 0, 0], ['Local university', 200, 2], ['Harvard', 1400, 6], ['Stanford', 1920, 8], ['Stanford dropout', 2400, 10]],
  city: [['Warsaw', 0, 0, 1], ['Berlin', 400, 3, 1.01], ['London', 1000, 6, 1.02], ['Zurich', 1400, 8, 1.03], ['Boston', 2000, 13, 1.03], ['San Francisco', 2400, 16, 1.035]],
  asset: [['Small molecule', 0, 0], ['Novel target', 1000, 4], ['Antibody platform', 1320, 5], ['ADC platform', 1640, 6], ['RNA platform', 1960, 8], ['Cell therapy', 2320, 9], ['Gene therapy', 2600, 10]],
  blurbs: {
    background: ['Several browser tabs and one long winter.', 'They have a very good canteen.', 'You mention it in the first minute.', 'You mention it before your name.', 'You mention not finishing it even earlier.'],
    city: ['Great scientists, great dumplings, normal prices.', 'The lab opens at noon. So does breakfast.', 'Everyone is two trains away from everyone.', 'Everything works. Everything costs.', 'You can throw a stone and hit a biotech. Please don’t.', 'Your garage is smaller here and costs more. It is called a campus.']
  },
  names: ['Placebo Domingo', 'Series Eh', 'Mostly Mice', 'Phase Zero', 'Pivotal Mistake', 'Trust Me Bio', 'Not A Cult Bio', 'Cash Runaway', 'Two Mice Therapeutics', 'Statistically Me', 'Pending Therapeutics', 'Orphan Budget', 'Mild Side Effects', 'Garage Biologics', 'Almost Significant',
    'P-Value Meal', 'Gene Hackers Anonymous', 'Lab Rats United', 'It Worked In Mice', 'The Mouse Is Fine', 'The Mouse Was Fine', 'Cell Me Maybe', 'Petri Dish Effect', 'Plan B Cells', 'T Cell Phone Plan', 'Dose Of Reality', 'Double Blind Date', 'Lost To Follow-Up', 'Nausea And Sons', 'Rash Decisions',
    'May Cause Drowsiness', 'Ask Your Doctor Bio', 'Do Not Refrigerate', 'Shake Well Before Use', 'Child-Proof Cap', 'Expiry Date Pharma', 'Twice Daily Bio', 'Take With Food', 'Off-Label Behavior', 'Consult A Pharmacist', 'Side Hustle Effects', 'Placebo Effective', 'Control Freaks', 'Outliers Removed', 'N Equals One',
    'N Equals My Cousin', 'Trending Towards', 'Numerically Superior', 'Correlation Inc', 'Causation Pending', 'Reviewer Two', 'Further Research Needed', 'Data On File', 'Data On Fire', 'Figure Not Shown', 'Supplementary Table Nine', 'Results May Vary', 'Peer Pressure Review', 'Preprint And Pray', 'Et Al. And Friends',
    'Seed Round And Round', 'Series B Negative', 'Bridge Loan To Nowhere', 'Runway? What Runway', 'Six Weeks Of Cash', 'Burn Rate Bio', 'Term Sheet Happens', 'Diluted Therapeutics', 'Exit Strategy Bio', 'Valuation Station', 'Down Round Diner', 'My Parents’ Money Bio', 'Uncle Funded', 'Still In Stealth', 'Stealth, But Loudly',
    'Pivot Therapeutics', 'Pivot Again Therapeutics', 'Formerly A Podcast', 'AI-Ish Bio', 'Kevin And Partners', 'The Good Lab', 'The Other Lab', 'Bench Pressed', 'Pipette Dreams', 'Pipe Dream Pipeline', 'Centrifugal Farce', 'Vortex Of Regret', 'Buffer State', 'Freezer Four', 'Minus Eighty Problems',
    'Gel Yeah', 'Incubator Baby', 'Culture Shock Cells', 'Contaminated Again', 'Agar And Agar', 'Beaker Street', 'Bunsen Burnout', 'Glove Story', 'Fume Hood Rats', 'Spin Class Science', 'Molar Express', 'Base Pair Of Socks', 'Intron And Out', 'Genes And T-Shirts', 'Helix Yeah',
    'Double Helix Trouble', 'Mutant And Proud', 'Knockout Mouse Club', 'Wild Type Things', 'Receptor Deceptor', 'Ligand Of The Free', 'Kinase Be Friends', 'Protein Shakespeare', 'Folding Under Pressure', 'Enzyme To Go', 'No Adverse Comments', 'Serious Adverse Vibes', 'Investigator Uninitiated', 'Protocol Deviation', 'Amendment Fourteen',
    'Site 12 Is Sorry', 'Enrollment Is Slow', 'Screen Failure', 'Blinded And Confused', 'Interim Panic', 'Futility Therapeutics', 'Clinical Hold Me', 'Complete Response Letter', 'Warning Letter Bio', 'Fast Track To Nowhere', 'Breakthrough-Ish', 'Me Too Pharma', 'Me Three Pharma', 'Biosimilar To Yours', 'Generic Sounding Bio'],

  // What each starting technology is and what it can do, true or false in real life.
  assets: [
    { tech: 'a small molecule', drug: 'your pill', what: 'A molecule small enough to swallow and to slip inside a cell.',
      facts: [[1, 'It can be swallowed as a pill.'], [1, 'It can get inside cells.'], [0, 'It cannot replace a missing gene.']],
      targets: [
        { n: 'NLRP3', style: 'smart', place: 'in', r: [[3, 'It sits inside immune cells. A pill gets there.'], [3, 'People born with an overactive version have fevers for life.'], [2, 'Blocking it may slightly raise infections.']], inds: [['caps', 3, 'Caused by an overactive NLRP3 gene.', 'smart'], ['gout', 2, 'Crystals switch NLRP3 on.', 'dull'], ['alz', 1, 'Inflammation is involved. Cause is unproven.', 'flashy']] },
        { n: 'TNF', style: 'dull', place: 'out', r: [[1, 'It is a smooth protein. A pill finds little to hold on to.'], [3, 'Injections against it already work for millions.'], [2, 'Infection risk is known and managed.']], inds: [['crohn', 3, 'Blocking TNF calms the gut in many patients.', 'careful'], ['ra', 3, 'Proven here for more than 25 years.', 'dull'], ['alz', 1, 'A few small studies, no clear answer.', 'flashy']] },
        { n: 'MYC', style: 'flashy', place: 'in', r: [[1, 'Its shape keeps changing. Nothing fits for long.'], [2, 'It drives many tumors, and many healthy cells.'], [1, 'Healthy tissue uses it to renew itself.']], inds: [['burkitt', 3, 'A broken chromosome locks MYC on.', 'smart'], ['lung', 2, 'High in some tumors, along with much else.', 'dull'], ['panc', 2, 'It helps these tumors grow.', 'flashy']] }] },
    { tech: 'a novel target', drug: 'your drug', what: 'A short list of targets nobody has made a drug for. Nobody has explained why.',
      facts: [[1, 'It could make you first in class.'], [1, 'It can still be wrong, however elegant.'], [0, 'It does not let you skip safety studies.']],
      targets: [
        { n: 'the scar receptor', style: 'smart', place: 'out', r: [[3, 'It sits on the outside of scar-forming cells.'], [3, 'People who lack it scar less.'], [2, 'Wounds may heal a little slower.']], inds: [['ipf', 3, 'High in lung scars from many patients.', 'smart'], ['mash', 2, 'Found in liver scars, less often.', 'flashy'], ['keloid', 1, 'Seen in two samples from one clinic.', 'dull']] },
        { n: 'the appetite switch', style: 'flashy', place: 'far', r: [[1, 'It sits deep in the brain, behind a barrier.'], [2, 'Mice without it stop eating. Mice are not people.'], [1, 'The same switch affects mood and blood pressure.']], inds: [['hypo', 3, 'The injury jams exactly this switch.', 'smart'], ['obesity', 2, 'One of many switches involved.', 'flashy'], ['t2d', 1, 'Only through weight loss.', 'dull']] },
        { n: 'the orphan enzyme', style: 'dull', place: 'in', r: [[3, 'It has a deep pocket. Drugs would love it.'], [1, 'Known from one mouse. It was a nice mouse.'], [2, 'Nobody has looked very hard.']], inds: [['asthma', 2, 'Higher in some airways during attacks.', 'careful'], ['migraine', 1, 'Mentioned once, in a footnote.', 'flashy'], ['ra', 1, 'No link that anybody can repeat.', 'dull']] }] },
    { tech: 'an antibody', drug: 'your antibody', what: 'A protein that grips one thing on the outside of a cell and does not let go.',
      facts: [[1, 'It can grip one target very precisely.'], [1, 'It can stay in the blood for weeks.'], [0, 'It does not easily reach targets inside cells.']],
      targets: [
        { n: 'IGF-1R', style: 'smart', place: 'out', r: [[3, 'It sits on the outside of cells.'], [3, 'Blocking it already helps patients in one disease.'], [2, 'Watch hearing and blood sugar.']], inds: [['ted', 3, 'The receptor sits on cells behind the eye.', 'smart'], ['lung', 1, 'Earlier antibodies like yours failed here.', 'flashy'], ['ra', 1, 'Only weak hints from the lab.', 'dull']] },
        { n: 'amyloid beta', style: 'flashy', place: 'far', r: [[2, 'Only a little of an antibody enters the brain.'], [2, 'Clearing it slows decline slightly.'], [1, 'It can cause brain swelling and bleeding.']], inds: [['dsad', 3, 'An extra gene copy makes too much of it, from birth.', 'smart'], ['alz', 2, 'Clearing it helps a little.', 'flashy'], ['hd', 1, 'A different protein is the problem here.', 'dull']] },
        { n: 'KRAS', style: 'dull', place: 'in', r: [[1, 'It sits inside the cell. Your antibody stays outside.'], [3, 'It drives many deadly tumors.'], [2, 'Healthy cells use it too.']], inds: [['panc', 3, 'About nine in ten of these tumors carry the mutation.', 'careful'], ['lung', 2, 'About a quarter of the common type carry it.', 'flashy'], ['ra', 1, 'No good reason to look here.', 'dull']] }] },
    { tech: 'an antibody-drug conjugate', drug: 'your ADC', what: 'An antibody with a toxin in its luggage. It delivers to cells that show the right address.',
      facts: [[1, 'It can carry a toxin to cells that show the target.'], [1, 'It can lose some toxin on the way.'], [0, 'It cannot find a tumor that lacks the target.']],
      targets: [
        { n: 'FRα', style: 'smart', place: 'out', r: [[3, 'It sits outside the cell and pulls cargo in.'], [3, 'An ADC against it already helps patients.'], [2, 'Eye problems are common. They can be managed.']], inds: [['ovarian', 3, 'Many of these tumors show the target.', 'smart'], ['tnbc', 2, 'Some tumors show it, many do not.', 'flashy'], ['ra', 1, 'A cell-killing toxin is hard to justify here.', 'dull']] },
        { n: 'HER2', style: 'careful', place: 'out', r: [[3, 'It sits outside the cell, sometimes in huge numbers.'], [3, 'Several drugs against it work.'], [2, 'Lung inflammation needs watching.']], inds: [['gastric', 3, 'About one in five of these tumors is full of it.', 'smart'], ['lung', 2, 'A few percent carry a HER2 change.', 'flashy'], ['tnbc', 1, 'The word “negative” includes HER2.', 'dull']] },
        { n: 'CD44v6', style: 'flashy', place: 'out', r: [[3, 'It sits outside the cell.'], [2, 'Many aggressive tumors show it.'], [1, 'Skin shows it too. An earlier ADC was stopped for that.']], inds: [['hnscc', 3, 'Most of these tumors show it.', 'careful'], ['gastric', 1, 'Patchy, and different in every biopsy.', 'dull'], ['tnbc', 2, 'Found in some of them.', 'flashy']] }] },
    { tech: 'an RNA drug', drug: 'your RNA drug', what: 'A short RNA that switches down the message of one gene. It travels best to the liver.',
      facts: [[1, 'It can switch down the message of one gene.'], [1, 'One injection can work for months.'], [0, 'It does not reach every organ equally.']],
      targets: [
        { n: 'HAO1', style: 'smart', place: 'in', r: [[3, 'A liver gene. Your drug goes straight to the liver.'], [3, 'People born without the enzyme are healthy.'], [3, 'Lowering it looks well tolerated.']], inds: [['ph1', 3, 'Switching off this liver enzyme lowers oxalate.', 'smart'], ['stones', 1, 'Most oxalate comes from food here, not from this gene.', 'flashy'], ['t2d', 1, 'No link between the two.', 'dull']] },
        { n: 'LPA', style: 'careful', place: 'in', r: [[3, 'A liver gene. Your drug goes straight there.'], [3, 'People with less of it have fewer heart attacks.'], [2, 'It looks safe so far. People would take it for decades.']], inds: [['lpa', 3, 'Made in the liver, set by one gene.', 'careful'], ['avs', 2, 'Linked in genetics, not yet in a trial.', 'flashy'], ['alz', 1, 'Wrong organ, thin evidence.', 'dull']] },
        { n: 'huntingtin', style: 'flashy', place: 'far', r: [[1, 'The brain is far from the liver. Yours goes to the liver.'], [3, 'One faulty gene causes the disease.'], [1, 'Lowering it too much may harm. A large trial was stopped.']], inds: [['hd', 3, 'The faulty gene is the cause.', 'careful'], ['als', 1, 'A different set of genes.', 'dull'], ['alz', 1, 'A different protein.', 'flashy']] }] },
    { tech: 'a cell therapy', drug: 'your cell therapy', what: 'A patient’s own immune cells, retrained to hunt cells that show one marker.',
      facts: [[1, 'It can multiply inside the body.'], [1, 'It can cause a dangerous immune storm.'], [0, 'It does not easily get into solid tumors.']],
      targets: [
        { n: 'CD19', style: 'smart', place: 'out', r: [[3, 'It sits on the outside of B cells, in the blood.'], [3, 'Cell therapies against it work in blood cancer.'], [2, 'Patients lose B cells for a while. Many get them back.']], inds: [['lupus', 3, 'Removes the B cells that drive it.', 'smart'], ['ball', 3, 'Proven. This is where it all started.', 'dull'], ['panc', 1, 'These tumors do not show CD19.', 'flashy']] },
        { n: 'BCMA', style: 'careful', place: 'out', r: [[3, 'It sits on the cells that make antibodies.'], [3, 'Two cell therapies against it are approved.'], [2, 'Infections need watching for months.']], inds: [['mg', 3, 'Removes the cells that make the harmful antibodies.', 'smart'], ['mm', 3, 'Proven here, twice.', 'dull'], ['lung', 1, 'These tumors do not show it.', 'flashy']] },
        { n: 'mesothelin', style: 'flashy', place: 'far', r: [[1, 'It sits on solid tumors. Your cells struggle to get in.'], [2, 'Many tumors show it. Early trials mostly disappointed.'], [1, 'The lining of the lung shows it too.']], inds: [['meso', 3, 'Most of these tumors are covered in it.', 'careful'], ['panc', 2, 'Many show it, behind a wall of scar tissue.', 'flashy'], ['ball', 1, 'Blood cancers rarely show it.', 'dull']] }] },
    { tech: 'a gene therapy', drug: 'your gene therapy', what: 'A harmless virus that delivers a working copy of one gene.',
      facts: [[1, 'It can deliver a working copy of a gene.'], [1, 'One dose can last for years.'], [0, 'It cannot carry a gene of any length.']],
      targets: [
        { n: 'one retina gene', style: 'smart', place: 'in', r: [[3, 'The eye is small, closed and easy to dose.'], [3, 'Replacing a gene has already restored some sight.'], [2, 'The eye can become inflamed.']], inds: [['ird', 3, 'One broken gene in one small organ.', 'smart'], ['amd', 1, 'Many genes, age and smoking.', 'flashy'], ['glau', 1, 'Mostly pressure, rarely one gene.', 'dull']] },
        { n: 'dystrophin', style: 'flashy', place: 'far', r: [[1, 'The full gene does not fit in the virus.'], [3, 'Missing dystrophin causes the disease.'], [1, 'Muscle needs huge doses. Patients have died.']], inds: [['dmd', 3, 'The missing gene is the cause.', 'careful'], ['bmd', 1, 'Patients already make a shortened version.', 'dull'], ['als', 1, 'Nerves fail here, not muscle.', 'flashy']] },
        { n: 'factor IX', style: 'careful', place: 'in', r: [[3, 'The liver can make it from a small gene that fits.'], [3, 'One dose has worked for years.'], [2, 'The liver can protest. Doctors know how to calm it.']], inds: [['hemb', 3, 'The missing gene is the cause.', 'smart'], ['hema', 1, 'Right idea, wrong number. That is factor VIII.', 'dull'], ['t2d', 1, 'Hundreds of genes, plus daily life.', 'flashy']] }] }
  ],
  tests: ['Can your drug reach it?', 'Does it matter in people?', 'Is it safe to hit?'],
  // Diseases are real, ratings are simplified. Ratings here: need, measurable, room. The biology rating sits with the target.
  criteria: ['Does the biology fit?', 'Do patients lack something?', 'Can you measure it soon?', 'Is there room for you?'],
  diseases: {
    caps: ['CAPS, a rare inherited fever syndrome', 'CAPS', 'I would like one week without a fever.', [2, 'Injections exist. A pill would be easier.'], [3, 'Blood markers can fall within days.'], [2, 'Few patients, few rivals.']],
    gout: ['Gout flares', 'gout flares', 'I need it to work the night it starts.', [1, 'Old pills already calm most flares.'], [3, 'Pain is scored within days.'], [1, 'The rivals cost almost nothing.']],
    alz: ['Alzheimer’s disease', 'Alzheimer’s', 'I want to stay independent for longer.', [3, 'Millions need something better.'], [1, 'Trials take years.'], [1, 'Large companies, large trials.']],
    crohn: ['Crohn’s disease', 'Crohn’s', 'I know every public toilet in this city.', [2, 'Drugs exist. They stop working for many.'], [2, 'Symptom scores and a camera, within months.'], [2, 'Busy, but good pills are still few.']],
    ra: ['Rheumatoid arthritis', 'arthritis', 'I want to open a jar.', [1, 'Many good treatments exist.'], [2, 'Joint scores within months.'], [1, 'Very crowded.']],
    burkitt: ['Burkitt lymphoma', 'Burkitt lymphoma', 'The first treatment did not hold.', [3, 'Few options if it comes back.'], [3, 'Scans show it within weeks.'], [3, 'Rare. Hardly anyone is trying.']],
    lung: ['Lung cancer', 'lung cancer', 'I need more good months.', [3, 'Many patients still need better options.'], [2, 'Scans show tumor size.'], [1, 'One of the busiest fields there is.']],
    panc: ['Pancreatic cancer', 'pancreatic cancer', 'I need something that works at all.', [3, 'Very few good options.'], [2, 'Scans within months.'], [2, 'Many tries, little progress.']],
    ipf: ['Lung fibrosis (IPF)', 'lung fibrosis', 'I want to climb the stairs without stopping.', [3, 'Drugs slow it. None stop it.'], [2, 'Lung capacity, followed over months.'], [2, 'Rivals exist, on other targets.']],
    mash: ['Liver fibrosis (MASH)', 'liver fibrosis', 'I would rather not have another biopsy.', [2, 'First drugs exist. Many still get worse.'], [1, 'Scarring often needs biopsies and time.'], [1, 'Crowded with large companies.']],
    keloid: ['Keloid scars', 'keloid scars', 'It came back after surgery. Twice.', [2, 'They often return after surgery.'], [2, 'You can photograph and measure them.'], [3, 'Few companies.']],
    hypo: ['Hypothalamic obesity, after a brain injury', 'hypothalamic obesity', 'I am always hungry. Nobody believes me.', [3, 'Diets do little against it.'], [3, 'A scale and a hunger diary, within months.'], [2, 'Rare, with very few rivals.']],
    obesity: ['Obesity', 'obesity', 'I have tried everything with a subscription.', [1, 'Strong injections already exist.'], [3, 'The scale answers within weeks.'], [1, 'Every large company is here.']],
    t2d: ['Type 2 diabetes', 'diabetes', 'I want fewer pills, not more.', [1, 'Many good drugs exist.'], [3, 'Blood sugar changes in weeks.'], [1, 'Very crowded.']],
    asthma: ['Severe asthma', 'severe asthma', 'I plan my day around stairs.', [2, 'Injections help many, not all.'], [3, 'Breathing tests within months.'], [2, 'Busy, but patients differ a lot.']],
    migraine: ['Migraine', 'migraine', 'I cancel more plans than I make.', [2, 'Newer drugs help about half.'], [3, 'Patients count the days.'], [1, 'It filled up quickly.']],
    ted: ['Thyroid eye disease', 'thyroid eye disease', 'I would like to recognize myself in photos.', [2, 'Treatment exists. Side effects leave room.'], [3, 'Eye bulging is measured in millimeters.'], [2, 'A few rivals, still early.']],
    dsad: ['Alzheimer’s in people with Down syndrome', 'Alzheimer’s in Down syndrome', 'My brother is forgetting our names.', [3, 'Most people with Down syndrome develop it.'], [2, 'Scans show the first changes early.'], [3, 'They were left out of most trials.']],
    hd: ['Huntington’s disease', 'Huntington’s', 'I want time with my children.', [3, 'Nothing stops it yet.'], [1, 'Slow decline means long trials.'], [2, 'Few approaches have worked.']],
    ovarian: ['Ovarian cancer that resists platinum', 'ovarian cancer', 'I have run out of standard options.', [3, 'Few good options after platinum fails.'], [3, 'Scans can show shrinkage in months.'], [2, 'Rivals exist. Room for a better one.']],
    tnbc: ['Triple-negative breast cancer', 'breast cancer', 'I need something after the second relapse.', [3, 'A hard cancer to treat.'], [2, 'Scans within months.'], [1, 'Strong ADCs are already approved.']],
    gastric: ['Stomach cancer', 'stomach cancer', 'Eating became a project.', [3, 'Many cases are found late.'], [3, 'Scans can show shrinkage in months.'], [2, 'Busy in Asia, less so elsewhere.']],
    hnscc: ['Head and neck cancer', 'head and neck cancer', 'I would like to taste food again.', [3, 'Relapses are hard to treat.'], [2, 'Scans within months.'], [2, 'Busy, with room for better.']],
    ph1: ['Primary hyperoxaluria, a rare kidney disease', 'hyperoxaluria', 'I want to stay off dialysis.', [2, 'Very rare. The first RNA drugs exist.'], [3, 'Oxalate shows up in urine.'], [2, 'A small field.']],
    stones: ['Common kidney stones', 'kidney stones', 'Once was enough.', [2, 'They return for about half of patients.'], [1, 'Waiting for the next stone takes years.'], [3, 'Few companies.']],
    lpa: ['High lipoprotein(a)', 'high lipoprotein(a)', 'My father had his heart attack at 50.', [3, 'Common, inherited and hard to lower.'], [2, 'A blood test shows it. Heart attacks take years to count.'], [1, 'Very large trials came first.']],
    avs: ['Narrowing of the aortic valve', 'valve narrowing', 'The stairs got steeper.', [3, 'No drug slows it. Only a new valve helps.'], [1, 'It narrows over years.'], [2, 'Few companies.']],
    als: ['ALS', 'ALS', 'I want to keep my voice.', [3, 'Patients urgently need more.'], [1, 'Decline differs from person to person.'], [2, 'Active, with few successes.']],
    lupus: ['Severe lupus', 'severe lupus', 'I have tried everything on the list.', [3, 'Some patients have run out of options.'], [2, 'Antibodies and symptoms, within months.'], [2, 'Busy, but early.']],
    ball: ['B-cell leukemia', 'leukemia', 'I need it before the next relapse.', [1, 'Several cell therapies are approved.'], [3, 'Blood shows the answer in weeks.'], [1, 'The leaders have factories.']],
    mg: ['Myasthenia gravis', 'myasthenia gravis', 'By evening I can’t hold my eyes open.', [2, 'Drugs control it. Many take them for life.'], [3, 'Strength is scored in one visit.'], [2, 'Rivals, but nothing that lasts.']],
    mm: ['Multiple myeloma', 'myeloma', 'I have had five kinds of treatment.', [2, 'Many drugs. It still comes back.'], [3, 'Blood markers fall within weeks.'], [1, 'Strong products are approved.']],
    meso: ['Mesothelioma', 'mesothelioma', 'I worked with asbestos for nine years.', [3, 'Few options after the first.'], [2, 'Scans, although the shape is awkward.'], [3, 'Rare. Little competition.']],
    ird: ['Inherited blindness from one gene', 'inherited blindness', 'I want to find the door in the dark.', [3, 'Most gene types have no treatment.'], [2, 'Light sensitivity can be tested.'], [2, 'Room, gene by gene.']],
    amd: ['Age-related macular degeneration', 'macular degeneration', 'The middle of every face is missing.', [2, 'Injections help. They never end.'], [2, 'Eye scans and letter charts.'], [1, 'Large companies, good drugs.']],
    glau: ['Glaucoma', 'glaucoma', 'I noticed it when I hit the door frame.', [2, 'Drops work for people who remember them.'], [1, 'Sight is lost slowly, over years.'], [2, 'Moderately busy.']],
    dmd: ['Duchenne muscular dystrophy', 'Duchenne', 'I want my son to keep walking.', [3, 'Families need much more.'], [2, 'Timed tests, while children still grow.'], [1, 'A first one exists. Safety is watched closely.']],
    bmd: ['Becker muscular dystrophy', 'Becker', 'I can still climb stairs. Slowly.', [2, 'Milder, and often overlooked.'], [1, 'It changes slowly, over years.'], [3, 'Few companies.']],
    hemb: ['Hemophilia B', 'hemophilia B', 'I know my pharmacist better than my cousins.', [2, 'Regular injections work, for life.'], [3, 'A blood test shows the missing factor.'], [1, 'Gene therapies exist. Few are sold.']],
    hema: ['Hemophilia A', 'hemophilia A', 'I carry ice everywhere.', [1, 'Good injections exist.'], [3, 'A blood test shows the missing factor.'], [2, 'Fairly busy.']]
  },

  leads: { // the three kinds of labor in the balance sheet
    founder: { time: 1, fee: 0, risk: 6, sup: false },
    team: { time: 0.7, fee: 0.4, risk: 16, sup: false },
    expert: { time: 0.45, fee: 1, risk: 7, sup: true }
  },
  // Everybody and everything that can work for the company. Nobody appears before you hire them.
  // good: jobs they are made for. fx: hype and risk when they join. says: when kept, when passed.
  crew: [
    { id: 'you', name: 'You', type: 'Founder', kind: 'founder', face: -1, good: [], line: 'Free. You were going to worry about it anyway.', idle: 'Refreshing the inbox' },
    { id: 'enzo', name: 'Enzo', type: 'Freelancer, Tony’s cousin', kind: 'team', face: 10, good: [], fx: [1, 2], line: 'Tony said you need a guy. I am the guy. You do not know a Tony.', idle: 'On the phone. Possibly with Tony', cv: 'Does lab work. Also does kitchens.', ref: 'Two labs, reluctantly. And Tony.', joined: 'He brought his own gloves. One is an oven glove.', says: ['Tony says congratulations.', 'Fine. Tony will hear about this.'] },
    { id: 'kevin', name: 'Kevin', type: 'AI agent', kind: 'agent', face: 18, good: [], fx: [3, 1], line: 'I have read 40 million papers. I agree with all of them.', idle: 'Generating enthusiasm', cv: 'Read 40 million papers. Remembers some of them correctly.', ref: 'A scientist who now checks every source.', joined: '', says: ['I agree with this decision.', 'I agree with this decision too.'] },
    { id: 'weiss', name: 'Dr Weiss', type: 'Expert, retired twice', kind: 'expert', face: 6, good: [0, 1], fx: [2, -2], line: 'I have seen this fail four times. I know the way.', idle: 'Correcting the sign on the garage', cv: 'Took two drugs to approval. Remembers both dates.', ref: 'Three former colleagues. All picked up.', joined: 'He has already corrected the sign on the garage.', says: ['Good. Where is the blackboard?', 'I have been rejected by better journals.'] },
    { id: 'lin', name: 'Dr Lin', type: 'Principal investigator', kind: 'team', face: 11, good: [2], fx: [1, -2], line: 'I have nine minutes between patients. Go.', idle: 'With patients', cv: 'Treats patients twice a week. Runs trials the other three.', ref: 'Her study nurse, who runs everything.', joined: 'She answered in one minute. She has eight left.', says: ['Great. I have four minutes left.', 'No problem. My next patient is here.'] },
    { id: 'marta', name: 'Marta Kowal', type: 'Patent attorney', kind: 'expert', face: 8, good: [3], fx: [1, -2], line: 'It depends. That was the free part.', idle: 'Reading a footnote', cv: 'Reads claims for pleasure. Has opinions on commas.', ref: 'A rival who lost to her. He was very polite.', joined: 'She invoiced you for “hello.” It was itemized.', says: ['That yes was legally binding.', 'That will be one consultation.'] },
    { id: 'sen', name: 'Dr Sen’s lab', type: 'Academic partner', kind: 'team', face: 15, good: [4], fx: [1, -1], line: 'We are free of charge and of deadlines.', idle: 'Writing a grant', cv: 'Published the method you plan to use. Kept the notebooks.', ref: 'Two labs that repeated his work.', joined: 'The agreement took four minutes. The university needs eleven weeks.', says: ['Wonderful. Who pays?', 'I will put this in a grant.'] },
    { id: 'jan', name: 'Precisely-ish Labs', type: 'CRO', kind: 'team', face: 12, good: [4], fx: [-1, -1], line: 'Your project is our priority. I have forty priorities.', idle: 'In a kickoff about the kickoff', cv: 'Runs the assay weekly. Shows raw data without being asked.', ref: 'Two clients. One came back.', joined: 'You have an account manager. He has an account manager.', says: ['Let me schedule a call about this call.', 'I will circle back. Forever.'] },
    { id: 'hania', name: 'Hania', type: 'PhD student, your first employee', kind: 'team', face: 17, good: [0, 4], hire: true, fx: [1, -1], line: 'I can start Monday. My professor thinks Tuesday.', idle: 'Writing her thesis at your desk', cv: 'Ran 200 plates last year. Labeled all of them.', ref: 'Her professor, who tried to talk you out of it.', joined: 'She fixed the freezer. You had not mentioned the freezer.', says: ['I already started.', 'I had already started, though.'] }
  ],
  duds: [
    { name: 'Chad Vance', type: 'Interim Chief Vision Officer', face: 21, cv: 'Led three companies to their pivot.', ref: 'Himself, from a second phone.', says: ['Let’s pivot.', 'You just passed on vision.'] },
    { name: 'Prof. Grand', type: 'Professor, pending', face: 22, cv: 'Thirty papers submitted. Since 2009.', ref: 'The journals declined to comment.', says: ['I accept, pending.', 'I decline to be declined.'] },
    { name: 'Agency of Agencies', type: 'Staffing partner', face: 23, cv: 'Finds the people who find people.', ref: 'Another agency.', says: ['We will find someone to thank you.', 'We know an agency for that.'] },
    { name: 'Skye', type: 'Science influencer', face: 24, cv: 'Explained CRISPR in nine seconds.', ref: '40,000 followers. One is a scientist.', says: ['I am already live.', 'I am going live about this.'] },
    { name: 'Gordon', type: 'Fractional CEO', face: 25, cv: 'Available 4% of the time for 100% of the salary.', ref: 'Six companies. None remembers him.', says: ['You get my Tuesday. Part of it.', 'I was barely here anyway.'] },
    { name: 'Tony', type: 'Enzo’s cousin', face: 20, cv: 'Enzo said you need a guy.', ref: 'Enzo.', says: ['Enzo says congratulations.', 'Say hi to Enzo.'] }],

  // One decision per job. A, B, C and their style from effects. The last value marks the paid option.
  jobs: [
    { id: '1.1', title: 'Pick a target', task: 'Choose what your drug should hit', game: 'torch', good: 'reading',
      ask: 'What should {drug} hit?', brief: 'A target is the part of the body a drug acts on. Pick the wrong one and everything after it is wrong too.',
      options: [], result: 'Eleven people tried something similar. Nine of them have a podcast now.', scene: 'podcast',
      fact: 'Drugs whose target is backed by human genetics reach approval more than twice as often.' },
    { id: '1.2', title: 'Everyone is not an indication', task: 'Choose the disease', game: 'dates', good: 'judgment',
      ask: 'Who gets a second date?', brief: 'An “indication” is the disease a drug is approved for. You only get to pick one first.',
      options: [], result: 'You told everyone it is a “beachhead.” Your mother asked if you are moving to the sea.', scene: 'beach',
      fact: 'Companies often start with a small disease where the biology is clear, then move on to larger ones.' },
    { id: '1.3', title: 'Someone finally asked a patient', task: 'Define what the drug must do', game: 'listen', good: 'patients',
      ask: 'Who decides what a good drug for {ind} looks like?', brief: 'You need one page that says who it is for, how it is taken and what it must improve.',
      options: [['A', 'Copy the closest label', 'Regulators accepted it once.', 0, 'dull', 'copier'], ['B', 'Patients and their doctors', 'Ask what the current treatment does not do.', 1, 'smart', 'ask'], ['C', 'Ask the investors', 'They know what would sell.', 0, 'flashy', 'cashrain']],
      clue: { report: 0, text: 'The same people sit on several waiting lists. Nobody had asked them anything.' },
      result: 'Page one said “improve lives.” A patient crossed it out and wrote “before work.”', scene: 'cross',
      why: 'Labels show what was accepted before. Only patients and their doctors know what is missing.',
      fact: 'This page is called a target product profile. It is written before the expensive trials.' },
    { id: '1.4', title: 'You invented it second', task: 'Check if you are free to operate', game: 'claims', good: 'patents',
      ask: 'A rival has a patent on {target}. Now what?', brief: 'The title sounds exactly like your company. Nobody on your team has read past the title.',
      options: [['A', 'Pick another disease', 'Avoid the problem and start over.', 0, 'dull', 'run'], ['B', 'Pay a lawyer to read it', 'All 46 claims, one by one.', 1, 'careful', 'lawyer'], ['C', 'License it right away', 'Pay once and remove the question.', 1, 'flashy', 'pay']],
      clue: { report: 2, text: 'Two claims come close to you. The title was never the problem.' },
      result: 'The lawyer found the word “potentially” and billed you for each syllable.', scene: 'invoice',
      why: 'A title does not settle the rights. The claims do. Read them before you give up or pay up.',
      fact: 'Only the claims of a patent define what it covers. The title and the summary do not count.' },
    { id: '1.5', title: 'The experiment that could kill it', task: 'Run the first discovery experiment', game: 'pipette', good: 'lab work',
      ask: 'You can afford one experiment. Which one?', brief: 'It should be the one that could prove you wrong. That is cheaper now than in Phase II.',
      options: [['A', 'Repeat the key published result', 'Same cells, same method, your own hands.', 0, 'careful', 'twin'], ['B', 'Test {target} in patient cells', 'A new question, closer to {ind}.', 1, 'smart', 'cells']],
      clue: { report: 1, fact: true, yes: 'Independent labs have already repeated the key result.', no: 'Every paper leads back to the same lab. Nobody else has repeated the key result.' },
      result: 'The curve goes up. You have looked at it from several angles and it still goes up.', scene: 'curve',
      why: { A: 'Everything rests on one lab’s result. Repeat it before you build on it.', B: 'Others had already repeated the result. Cells from patients were the open question.' },
      fact: 'In 2012, one company tried to repeat 53 landmark cancer studies. It confirmed six.' }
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

  // The first five sit in the friends and family round. The next three belong to later rounds but call early if you are famous enough.
  investors: [
    { name: 'Your parents', face: 7, line: 'We believe in you. We would also like to see the lease.', ask: 'If we put in $1,500, when do we get it back?', options: ['Maybe never. You would own a small part of the company', 'When the drug is approved', 'With the next round of investors'], right: 0, yes: 'Your father asked for that in writing. He has framed it.', no: 'They signed anyway. Your sister has started a spreadsheet.', why: 'Investors buy a share. It is not a loan, and most early companies never pay anything back.' },
    { name: 'Aunt Renate', face: 13, line: 'I sold a yoga studio. I understand healthcare.', ask: 'One in 200 people has this. So that is how many customers?', options: ['About half of them, to be conservative', 'Far fewer: diagnosed, reachable and suitable', 'All of them, once word gets around'], right: 1, yes: 'She has told her tennis group that you are “refreshingly bleak.”', no: 'She wrote half a check. Half, to be conservative.', why: 'Each step removes people: diagnosis, access, eligibility and choice.' },
    { name: 'Uncle Bogdan', face: 9, line: 'I was early in crypto. I was also late in crypto.', ask: 'Is anyone else working on this?', options: ['Yes, but they are years behind', 'Nobody does exactly this', 'Three companies. Here is where we differ'], right: 2, yes: 'He respects competition. He used to be some.', no: 'He found them on his phone while you were still talking.', why: 'No competition usually means nobody looked, or nobody wants it. Investors will search anyway.' },
    { name: 'Cousin at a bank', face: 16, line: 'I can only do this as a private person. A nervous one.', ask: 'What kills this company?', options: ['The drug may simply not work in people', 'Running out of money', 'Somebody larger moving faster'], right: 0, yes: 'She nodded for nine seconds. In her world that is applause.', no: 'She asked what happens before that.', why: 'All three happen. Most drugs fail because they do not work well enough, and the rest often follows from that.' },
    { name: 'Your former boss', face: 14, line: 'You told me you were leaving to rest.', ask: 'What do the animal data show?', options: ['Early signals are encouraging', 'There are none yet. The next round pays for them', 'I can share that under an NDA'], right: 1, yes: 'He invested on the spot. He has never heard that answer before.', no: 'He taught you that sentence. He knows what it means.', why: 'At this point there are no animal data. Saying so is normal, and investors find out either way.' },
    { name: 'Angela Coo', face: 26, line: 'I write small checks and very long emails.', ask: 'What will my $500 actually prove?', options: ['That investors believe in us', 'That patients would buy it', 'Whether our first experiment holds up'], right: 2, yes: 'She sent the money and eleven suggestions. Nine are about fonts.', no: 'She flew off in the middle of your answer.', why: 'Early money should buy one answer. Investors fund the next proof, not the whole drug.' },
    { name: 'Hoot & Sons', face: 27, line: 'We read your deck at 3 a.m. We read everything at 3 a.m.', ask: 'What would make you stop?', options: ['Nothing. We never give up', 'If the key result does not repeat', 'A better offer'], right: 1, yes: 'They blinked, slowly. That is the highest rating.', no: 'Their head turned away. All the way.', why: 'Funds like a clear stop rule. It shows you will not spend years on a drug that does not work.' },
    { name: 'Shiny Horn Capital', face: 28, line: 'We invest in people. Are you available as a person?', ask: 'How does this become a very large company?', options: ['If it works here, three related diseases open up', 'We only need 1% of a huge market', 'We will add AI'], right: 0, yes: 'They wired it before lunch. They now own your lunch.', no: 'They called you “one to watch.” They are not watching.', why: 'Large funds live on a few very large wins. A real path from the first disease to the next beats 1% of anything.' }
  ],
  // Everyone who might fund you one day. early: position in investors when they can call in stage 1.
  groups: [
    { name: 'Friends and family', stage: 1, round: 'Now', seats: [0, 1, 2, 3, 4] },
    { name: 'Angels', stage: 2, round: 'Pre-seed', seats: [5], later: [['The Dentists’ Syndicate', 'Eleven dentists. One of them read the deck.', 21], ['Sir Reginald', 'Made his money in gravel. Misses gravel.', 14]] },
    { name: 'Seed funds', stage: 3, round: 'Seed', seats: [6], later: [['Second Breakfast Ventures', 'Decides within a week. Which week is open.', 13], ['Petri & Dish', 'Two partners. They vote. It is always a tie.', 23]] },
    { name: 'Tier-1 funds', stage: 4, round: 'Series A', seats: [7], later: [['a15z', 'Sixteen was taken.', 9], ['Sequel Capital', 'They only fund the second one.', 24]] },
    { name: 'Crossover funds', stage: 7, round: 'Series B and C', seats: [], later: [['Impatient Capital', 'Asks for the readout before the trial.', 20], ['Hedge & Hog', 'Buys on Monday. Regrets on Thursday.', 25]] },
    { name: 'Large pharma', stage: 8, round: 'Partnering', seats: [], later: [['Enormous Pharma AG', 'Eleven committees love you. The twelfth meets in spring.', 7], ['Grandfather & Sons', 'Will buy you as soon as you do not need them.', 22]] },
    { name: 'Public markets', stage: 9, round: 'IPO', seats: [], later: [['The stock market', 'Reads the headline. Reacts before the end of it.', 16]] }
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
    ['We are building', ['a cure', 'a movement', 'a company'], 'around {tech}. It is', ['proven', 'revolutionary', 'an early idea'], '. Patients can', ['order now', 'join next week', 'expect years of work'], '.'],
    ['We are working on', ['everything', 'human potential', '{ind}'], '. Our drug', ['works', 'is nearly approved', 'does not exist yet'], '. So far we have', ['happy patients', 'human data', 'published evidence'], '.'],
    ['Our first experiment', ['cured {ind}', 'confirmed everything', 'starts now'], '. It uses', ['patients', 'our intuition', 'cells in a dish'], '. A result would be', ['a breakthrough', 'a Nobel Prize', 'one early clue'], '.']],
  readers: ['My sister has this. What stage?', 'Which cells do you use?', 'Is there a paper?', 'We run a patient group. Call us?', 'How is this different from the rival?', 'Good luck. We failed at this in 2014.'],
  bots: ['Great insight!!!', 'So true. DM me for crypto', 'I turned $5 into a yacht', 'Congrats on the exit', 'This. So much this.', 'AI will replace mice', 'Follow for follow', 'I am a prince with a lab'],
  noise: ['Nice logo.', 'Is there parking?', 'My neighbor swears by celery.', 'Will there be an app?', 'My cousin also has a startup.', 'You look tired.', 'Is this being recorded?', 'I came for the sandwiches.'],
  needs: ['The current treatment stops working after a while.', 'I quit because of the nausea.', 'I drive three hours for every visit.', 'My doctor measures one thing. I feel another.', 'I can’t take it with my other pills.'],
  posts: ['Eleven likes. Nine are related to you.', 'Forty people are thrilled for you. Nobody asked what it is.'],
  boast: ['It is popular. Legal has replied with one word. The word was “no.”', 'A journalist asked for the data. You asked for her number. Neither of you got anything.'],

  wilds: {
    intro: { name: 'Warm introduction', icon: 'letter', text: 'Pitch one investor again who said no.' },
    night: { name: 'Night shift', icon: 'cup', text: 'Cut a fifth of the time left on the running job.' },
    second: { name: 'Second opinion', icon: 'glass', text: 'Cross out one weak option in your next decision.' },
    press: { name: 'Good press', icon: 'horn', text: 'Raise your hype. The article spells your name almost right.' }
  },
  // The real-life line on cards that do not bring their own.
  facts: {
    hire: 'Small biotechs run on a mix of employees, consultants and service companies. Few can afford a full team.',
    agent: 'AI tools read quickly and make things up with confidence. Someone has to check.',
    network: 'Many first investors and first hires come through someone you already know.',
    post: 'Regulators watch what companies say in public. Claims about an unapproved drug can become a legal problem.',
    round: 'Rounds close on a date. Money that arrives later usually waits for the next one.',
    early: 'Funds sometimes invest far ahead of their usual stage when a company is talked about. They expect fast progress in return.'
  },

  everyday: [
    { id: 'everyday.01', title: 'Your adviser is an adviser', copy: 'He has joined your advisory board. He is now on thirty-one advisory boards. He asked which one this is.', fact: 'Early biotechs borrow credibility from well-known scientific advisers.', scene: 'boards' },
    { id: 'everyday.02', title: 'The deck has a 2x2', copy: 'You are in the top right corner. You drew the axes.', fact: 'Positioning slides show the founder’s view of competitors, not evidence.', scene: 'quadrant' },
    { id: 'everyday.03', title: 'The investor loved it', copy: 'He is going to sit with it. He has been sitting with another one since 2021.', fact: 'A warm meeting is not a commitment. Only a signed agreement and a transfer count.', scene: 'sit' },
    { id: 'everyday.04', title: 'Legal reviewed your NDA', copy: 'They returned it with 43 comments. It was their template.', fact: 'Confidentiality agreements often take weeks before any science is discussed.', scene: 'nda' },
    { id: 'everyday.37', title: 'The professor replied', copy: 'It took five weeks. He wrote “Interesting.” His signature is eleven lines long.', fact: 'Academic experts are busy and unpaid for this. Short, specific questions get better answers.', scene: 'snail' },
    { id: 'everyday.38', title: 'You have a logo', copy: 'It is a leaf inside a double helix inside a circle. So is everyone’s.', fact: 'Young companies often polish the brand before the science. Neither investors nor regulators test the logo.', scene: 'logo' },
    { id: 'everyday.43', title: 'Between jobs', copy: 'You are now a founder. Your mother says “between jobs.”', fact: 'Most founders go without a salary at first. It is a real cost that never shows up in the deck.', scene: 'mom' },
    { id: 'everyday.44', title: 'The microscope has a sticker', copy: 'It is from a school. The sticker says “Well done, Tomek.”', fact: 'Young labs run on second-hand equipment. It works if someone checks and calibrates it.', scene: 'scope' },
    { id: 'everyday.45', title: 'The neighbors think it is a band', copy: 'They asked when you play. You said it depends on the cells.', fact: 'Real lab work needs approved space. Garages are for planning, not for cells.', scene: 'band' }
  ],
  opening: { title: 'You have a garage', copy: 'It has a drain in the floor and a workbench. The workbench has three legs.', fact: 'Several large biotechs really did start in borrowed rooms. Real lab work still needs approved space.', scene: 'desk' },
  mishaps: {
    founder: { id: 'everyday.39', title: 'You reorganized the folders', copy: 'There are now eleven. One is called “Misc.” It contains the company.', fact: 'Founders lose real time to tasks that feel like progress.', fix: 'Tap the folders shut', scene: 'folders' },
    team: { id: 'everyday.40', title: 'Available Thursday', copy: 'They did not say which Thursday. Their assistant did not either. The assistant is new.', fact: 'Contractors juggle several clients. Agree on dates before you agree on the price.', fix: 'Tap to pin down a date', scene: 'thursday' },
    expert: { id: 'everyday.41', title: 'The expert improved your question', copy: 'You got a better answer. It was not to the question you asked.', fact: 'Senior people reframe problems. Often they are right, and the original answer is still due.', fix: 'Tap to ask again', scene: 'question' },
    agents: { id: 'everyday.42', title: 'The citation is beautiful', copy: 'It names a journal, a year and an author. None of them have met.', fact: 'AI tools can invent convincing references. Someone has to open the source.', fix: 'Tap to shake the source', scene: 'cite' }
  },

  // title, text, icon, scene, real life
  badges: {
    first_job: ['You own a company', 'It has one employee, who is already behind.', 'trophy', 'rope', 'Many biotechs are one person and a lawyer for the first year.'],
    first_check: ['Technically funded', 'Your mother would like a board seat. She has the votes.', 'check', 'check', 'The first money often comes from people who love you. Tell them clearly that they may lose it.'],
    first_hire: ['Somebody believed you', 'There is a mortgage involved. No pressure.', 'people', 'mortgage', 'Early employees usually trade part of their salary for shares.'],
    first_no: ['They passed politely', '“Too early.” The next one will say “too late.” There is a day in between.', 'letter', 'door', 'Founders often hear dozens of noes before a first yes.'],
    reader: ['You read the appendix', 'Management is concerned about the precedent.', 'papers', 'appendix', 'Many failed drugs had their warning sign in a table nobody opened.'],
    no_hype: ['Nobody has heard of you', 'They invested because you were the only one who didn’t say platform.', 'horn', 'tumble', 'Plenty of good companies stay quiet until they have data.'],
    supervised: ['Adult supervision', 'The expert deleted eleven AI references. Two of them were real.', 'robot', 'cite', 'AI drafts save time. A named person still answers for every line.'],
    first_ai: ['An AI has joined you', 'Kevin has read 40 million papers and agrees with all of them.', 'robot', 'kevin', 'AI tools read quickly and make things up with confidence. Someone has to check.'],
    steady: ['Steady hands', 'Five wells, one line. Somebody in Boston pays a robot for this.', 'flask', 'pipette', 'Small pipetting errors add up. Labs repeat each point at least three times.'],
    stage_1: ['A strategy exists', 'It has five parts and one of them is true.', 'trophy', 'trophy', 'Most first strategies change. Writing one down shows you which part was wrong.']
  },

  steps: [5, 5, 3, 3, 3, 3, 3, 3, 3, 3], // decisions per stage
  // Roadmap. name, time it takes real companies, share of drugs lost in the game, what it includes, what goes wrong, real-life fact, short name
  stages: [
    ['Research strategy', 'Months', 0, ['Choose what your drug should hit', 'Choose the disease', 'Define what the drug must do', 'Check if you are free to operate', 'Run the first discovery experiment'], 'You pick the disease with the best logo.', 'Every later year depends on this choice, and it is the cheapest one to change.', 'Strategy'],
    ['Discovery', '2–3 years', 0, ['Confirm the target in relevant cells', 'Test many starting points', 'Turn the best hits into leads', 'Check that they hit little else'], 'The best hit turns out to be soap.', 'Finding the first hits takes about a year. Turning them into leads takes longer.', 'Discovery'],
    ['Candidate', 'About 2 years', 0, ['Improve strength, stability and dosing', 'Test it in a disease model', 'Name one candidate and one backup', 'File your own patents'], 'The backup is better. Nobody wants to say it.', 'Teams often make hundreds of versions to find one worth testing in people.', 'Candidate'],
    ['Preclinical', 'About 1 year', 6, ['Safety studies in animals', 'Check heart, lungs and brain', 'Work out a safe first dose'], 'The rat has a finding. The rat had it before.', 'Before the first person gets a drug, it is usually tested for safety in two animal species.', 'Preclinical'],
    ['CMC and supply', '1–1.5 years', 0, ['Make it the same way twice', 'Prove it is pure and stays stable', 'Produce the batch for people'], 'Batch two disagrees with batch one.', 'CMC means chemistry, manufacturing and controls. It runs next to the safety studies.', 'CMC'],
    ['Trial authorization', '1–4 months', 0, ['Write the protocol and consent form', 'File a CTA in Europe or an IND in the US', 'Get the ethics committee’s opinion', 'Answer every question in time'], 'They have 30 days to answer. They use 29.', 'The FDA has 30 days to object. In the EU the review can take up to 106 days.', 'Trial filing'],
    ['Phase I', 'About 1 year', 6, ['First people, small groups', 'Raise the dose step by step', 'Measure safety and drug levels'], 'The clinic is ready. The freezer is in customs.', 'Usually 20 to 100 people. The main question is whether it is safe.', 'Phase I'],
    ['Phase II', 'Up to 2 years', 12, ['Patients, for the first time at scale', 'Compare with a control group', 'Choose the dose, or stop'], 'Most drugs that fail, fail here.', 'Up to several hundred patients. No phase stops more drugs.', 'Phase II'],
    ['Phase III', '1–4 years', 8, ['Hundreds or thousands of patients', 'Many hospitals, one main question', 'Lock the data, then look'], 'Forty sites open. Eleven enroll.', 'Usually 300 to 3,000 patients. This is the most expensive part.', 'Phase III'],
    ['Approval', 'About 1 year', 0, ['Submit the full dossier', 'Pass inspections', 'Agree on the label', 'Talk about the price'], 'A committee reads all of it. Somebody has to.', 'A standard FDA review takes about a year. In the EU it is 210 days, not counting the time you need to answer.', 'Approval']]
};
if (typeof module !== 'undefined') module.exports = CONTENT;
