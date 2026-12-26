// Texts of stage 1 and everything the stages share. Amounts, times, odds and effects live in docs/v1/balance.json (app/data.js).
// Stages 2 to 10: story1.js, story2.js, story3.js (first, second and third drug) and people.js.
// {tech} {drug} {target} {ind} are filled in from what the player has chosen so far.
const CONTENT = {
  version: 'full-v26',
  play: { cut: [0, 0.05, 0.10, 0.15], good: 0.85, calm: 0.5, wild: 3, night: 0.2, calls: 2, asked: 0.75 }, // asked: 7.1 goes faster when patients were asked in 1.3

  blurbs: {
    background: ['Several browser tabs and one long winter.', 'They have a very good canteen.', 'You mention it in the first minute.', 'You mention it before your name.', 'You mention not finishing it even earlier.'],
    city: ['Great scientists, great dumplings, normal prices.', 'The lab opens at noon. So does breakfast.', 'Everyone is two trains away from everyone.', 'Everything works. Everything costs.', 'You can throw a stone and hit a biotech. Please don’t.', 'Your garage is smaller here and costs more. It is called a campus.']
  },
  // Founder names the game suggests. Other players may see these, a typed one only if its owner agrees.
  titles: ['Dr. Almost', 'Prof. Maybe', 'Dr. Pending', 'Dr. Unfunded', 'Prof. Outlier', 'Dr. Footnote', 'Dr. Reviewer 2', 'Prof. Leftover', 'Dr. No Tenure', 'Dr. Control Group'],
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
        { n: 'LPA', style: 'flashy', place: 'in', r: [[3, 'A liver gene. Your drug goes straight there.'], [1, 'Blood levels fell by three quarters in a large trial. Heart attacks did not.'], [2, 'It looks safe so far. People would take it for decades.']], inds: [['lpa', 3, 'Made in the liver, set by one gene.', 'careful'], ['avs', 2, 'Linked in genetics, not yet in a trial.', 'flashy'], ['alz', 1, 'Wrong organ, thin evidence.', 'dull']] },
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
  // Diseases whose last trial has about a hundred people, not a thousand
  rare: ['caps', 'burkitt', 'hypo', 'ted', 'dsad', 'hd', 'ph1', 'lupus', 'mg', 'meso', 'ird', 'dmd', 'bmd', 'hemb', 'hema', 'ball', 'als'],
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
    hypo: ['Hypothalamic obesity, after a brain injury', 'hypothalamic obesity', 'I am always hungry. Nobody believes me.', [3, 'Diets do little against it.'], [3, 'A scale and a hunger diary, within months.'], [2, 'Rare. The first drug for it was approved in 2026.']],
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
    lpa: ['High lipoprotein(a)', 'high lipoprotein(a)', 'My father had his heart attack at 50.', [3, 'Common, inherited, and no drug is approved for it.'], [2, 'A blood test shows it. Heart attacks take years to count.'], [1, 'A very large trial came first. It missed its goal.']],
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

  // Everybody and everything that can work for the company. Nobody appears before you hire them.
  // good: jobs they are made for. fx: hype and risk when they join. says: when kept, when passed.
  // One big house for each stage. The player can sign it for any step, and it takes most of the wait away. Times and fees: balance.json, heavy.
  heavy: [
    { name: 'Institute of Knowing', tag: 'Experts', type: 'Experts, a patent lawyer, a small lab', icon: 'book', does: 'They read, check and test at the same time', line: 'We wrote the book. Then we wrote the review of the book.' },
    { name: 'Forty Arms', tag: 'Robots', type: 'Robot lab', icon: 'robot', does: 'Robots test all night, without lunch', line: 'The robots do not get tired. They do get stuck.' },
    { name: 'Moonlight Chemistry', tag: 'Chemists', type: 'Discovery CRO, three time zones', icon: 'flask', does: 'Chemistry, animals and the data for your patent', line: 'When you wake up, somebody has made it. Or made it worse.' },
    { name: 'Noah and Daughters', tag: 'Safety lab', type: 'Full-service safety CRO', icon: 'scope', does: 'Every safety study in one building', line: 'We have a room for that. We have a building for that.' },
    { name: 'Stainless', tag: 'Factory', type: 'Drug factory with a free line', icon: 'truck', does: 'A whole production line, only for you', line: 'You can see your face in it. Please do not touch it.' },
    { name: 'Comma and Partners', tag: 'Writers', type: 'Regulatory house', icon: 'folder', does: 'Doctors and writers who have done this before', line: 'We have filed four hundred of these. We miss trees.' },
    { name: 'Hotel Phase One', tag: 'Clinic', type: 'Clinic with 120 beds', icon: 'home', does: 'Volunteers check in tomorrow', line: 'Breakfast is at seven. So is the blood test.' },
    { name: 'Everywhere Clinical', tag: 'CRO', type: 'Global CRO', icon: 'map', does: 'Hospitals, data and statistics from one desk', line: 'We are in your time zone. We are in all of them.' },
    { name: 'The Whole Army', tag: 'CRO', type: 'The largest CRO there is', icon: 'team', does: 'Nine thousand people know your drug’s name', line: 'You will meet a new project manager every Tuesday.' },
    { name: 'The War Room', tag: 'War room', type: 'Filing team, 60 people', icon: 'trophy', does: 'Rehearses the inspection, answers within the hour', line: 'We rented the hotel. All of it.' }
  ],
  // The other big ones. steps: where they help in real life. own: bought for good. real: checked against sources in docs/v1/REFERENCES.md
  big: [
    { id: 'lab', tag: 'Robot lab', own: true, steps: ['2.1', '2.2', '2.3', '2.5', '3.1'], name: 'Arms and Brains', type: 'AI company with a robot lab', icon: 'robot', does: 'Computers guess, robots check, all night', line: 'The AI is very confident. The robot has notes.', real: 'One AI drug company reports 12 to 18 months to a candidate, instead of 2.5 to 4 years. Such companies do get bought whole.' },
    { id: 'mice', tag: 'Animals', steps: ['3.2'], name: 'The Mouse Hotel', type: 'Animal colony, already grown', icon: 'home', does: 'The right animals, ready to start', line: 'Checkout is a sensitive subject.', real: 'Even a line that waits in a breeder’s freezer takes about 14 weeks to become living mice.' },
    { id: 'rooms', tag: 'Study rooms', steps: ['4.1', '4.2'], name: 'The Whole Corridor', type: 'Reserved study rooms and animals', icon: 'lock', does: 'You start now, not next spring', line: 'Please do not knock. They are fasting.', real: 'Rooms and the right animals can be the bottleneck. In 2022 some companies waited up to a year.' },
    { id: 'plant', tag: '2nd factory', steps: ['5.1', '5.3'], name: 'The Other Factory', type: 'A second plant at the same time', icon: 'truck', does: 'Two factories learn to make it at once', line: 'They have never met. They already disagree.', real: 'One large contract maker had a second plant running its first batch after 90 days, because both sites worked in parallel.' },
    { id: 'formers', tag: 'Reviewers', steps: ['6.1', '6.3'], name: 'The Formers', type: 'Retired agency reviewers', icon: 'glass', does: 'They find the holes before the agency does', line: 'They kept the red pens.', real: 'Companies do pay for a mock review before they file. It finds gaps. It does not change the agency’s clock.' },
    { id: 'cro', tag: 'Our CRO', own: true, steps: ['7.1', '7.2', '7.3', '8.1', '8.2', '8.3', '9.1', '9.2', '9.3'], name: 'Yours Truly Clinical', type: 'A whole CRO', icon: 'team', does: 'Its nurses and data people work only for you', line: 'They still send you an invoice. It is a habit.', real: 'Some drug companies run all their trials with their own people. A study of 133 trials found neither way clearly faster.' },
    { id: 'records', tag: 'Records', steps: ['8.2'], name: 'The Long Memory', type: 'Real-world control arm', icon: 'papers', does: 'Matched patient records join your own control group', line: 'Eleven million records. Nine spellings of aspirin.', real: 'Agencies prefer such records beside a randomized control group, not instead of one. Then a trial needs fewer new patients.' },
    { id: 'flags', tag: 'Countries', steps: ['9.1'], name: 'Six More Flags', type: 'More countries', icon: 'map', does: 'Experienced hospitals where care is the same', line: 'It is always a holiday somewhere.', real: 'One vaccine trial enrolled 44,000 people in four months, at 150 sites in six countries.' },
    { id: 'voucher', tag: 'Voucher', steps: ['10.1'], name: 'The Golden Ticket', type: 'Priority review voucher', icon: 'star', does: 'The agency aims for 6 months, not 10', line: 'It is one page. It is your most expensive page.', real: 'These vouchers can be sold from one company to another. Recent prices were 150 to 205 million dollars.' }
  ],
  // Free things to do while something runs. games: which small games stand for it. luck: which lucky finds it can bring.
  side: {
    coffee: { name: 'Have coffee with somebody', icon: 'cup', luck: 'people', text: 'Free. You never know who sits next to you', games: ['listen', 'badges', 'memory'] },
    bench: { name: 'Try something at the bench', icon: 'flask', luck: 'lab', text: 'Free. There are leftovers in the fridge', games: ['pipette', 'plates', 'lock', 'impostor', 'repeat', 'sliders', 'slides', 'shells', 'balance'] },
    paper: { name: 'Work on a paper', icon: 'papers', luck: 'lab', text: 'Free. One more figure and it is done', games: ['claims', 'sums', 'pages', 'noise', 'sort'] }
  },
  crew: [
    { id: 'you', name: 'You', type: 'Founder', kind: 'founder', face: -1, good: [], line: 'Free. You were going to worry about it anyway.', idle: 'Refreshing the inbox' },
    { id: 'enzo', name: 'Enzo', type: 'Freelancer, Tony’s cousin', kind: 'team', face: 10, good: [], fx: [1, 2], line: 'Tony said you need a guy. I am the guy. You do not know a Tony.', idle: 'On the phone. Possibly with Tony', cv: 'Does lab work. Also does kitchens.', ref: 'Two labs, reluctantly. And Tony.', joined: 'He brought his own gloves. One is an oven glove.', says: ['Tony says congratulations.', 'Fine. Tony will hear about this.'] },
    { id: 'kevin', name: 'Kevin', type: 'AI agent', kind: 'agent', face: 18, good: [], fx: [3, 1], line: 'I have read 40 million papers. I agree with all of them.', idle: 'Generating enthusiasm', cv: 'Read 40 million papers. Remembers some of them correctly.', ref: 'A scientist who now checks every source.', joined: 'He introduced himself to the printer. They agree on everything.', says: ['I agree with this decision.', 'I agree with this decision too.'] },
    { id: 'weiss', name: 'Dr Weiss', type: 'Expert, retired twice', kind: 'expert', face: 6, good: [], fx: [2, -2], line: 'I have seen this fail four times. I know the way.', idle: 'Correcting the sign on the garage', cv: 'Took two drugs to approval. Remembers both dates.', ref: 'Three former colleagues. All picked up.', joined: 'He has already corrected the sign on the garage.', says: ['Good. Where is the blackboard?', 'I have been rejected by better journals.'] },
    { id: 'lin', name: 'Dr Lin', type: 'Principal investigator', kind: 'team', face: 11, good: [], fx: [1, -2], line: 'I have nine minutes between patients. Go.', idle: 'With patients', cv: 'Treats patients twice a week. Runs trials the other three.', ref: 'Her study nurse, who runs everything.', joined: 'She answered in one minute. She has eight left.', says: ['Great. I have four minutes left.', 'No problem. My next patient is here.'] },
    { id: 'marta', name: 'Marta Kowal', type: 'Patent attorney', kind: 'expert', face: 8, good: [], fx: [1, -2], line: 'It depends. That was the free part.', idle: 'Reading a footnote', cv: 'Reads claims for pleasure. Has opinions on commas.', ref: 'A rival who lost to her. He was very polite.', joined: 'She invoiced you for “hello.” It was itemized.', says: ['That yes was legally binding.', 'That will be one consultation.'] },
    { id: 'sen', name: 'Dr Sen’s lab', type: 'Academic partner', kind: 'team', face: 15, good: [], fx: [1, -1], line: 'We are free of charge and of deadlines.', idle: 'Writing a grant', cv: 'Published the method you plan to use. Kept the notebooks.', ref: 'Two labs that repeated his work.', joined: 'The agreement took four minutes. The university needs eleven weeks.', says: ['Wonderful. Who pays?', 'I will put this in a grant.'] },
    { id: 'jan', name: 'Precisely-ish Labs', type: 'CRO', kind: 'team', face: 12, good: [], fx: [-1, -1], line: 'Your project is our priority. I have forty priorities.', idle: 'In a kickoff about the kickoff', cv: 'Runs the assay weekly. Shows raw data without being asked.', ref: 'Two clients. One came back.', joined: 'You have an account manager. He has an account manager.', says: ['Let me schedule a call about this call.', 'I will circle back. Forever.'] },
    { id: 'hania', name: 'Hania', type: 'PhD student, your first employee', kind: 'team', face: 17, good: [], hire: true, fx: [1, -1], line: 'I can start Monday. My professor thinks Tuesday.', idle: 'Writing her thesis at your desk', cv: 'Ran 200 plates last year. Labeled all of them.', ref: 'Her professor, who tried to talk you out of it.', joined: 'She fixed the freezer. You had not mentioned the freezer.', says: ['I already started.', 'I had already started, though.'] }
  ],
  duds: [
    { name: 'Chad Vance', type: 'Interim Chief Vision Officer', face: 21, cv: 'Led three companies to their pivot.', ref: 'Himself, from a second phone.', says: ['Let’s pivot.', 'You just passed on vision.'] },
    { name: 'Prof. Grand', type: 'Professor, pending', face: 22, cv: 'Thirty papers submitted. Since 2009.', ref: 'The journals declined to comment.', says: ['I accept, pending.', 'I decline to be declined.'] },
    { name: 'Agency of Agencies', type: 'Staffing partner', face: 23, cv: 'Finds the people who find people.', ref: 'Another agency.', says: ['We will find someone to thank you.', 'We know an agency for that.'] },
    { name: 'Skye', type: 'Science influencer', face: 24, cv: 'Explained CRISPR in nine seconds.', ref: '40,000 followers. One is a scientist.', says: ['I am already live.', 'I am going live about this.'] },
    { name: 'Gordon', type: 'Fractional CEO', face: 25, cv: 'Available 4% of the time for 100% of the salary.', ref: 'Six companies. None remembers him.', says: ['You get my Tuesday. Part of it.', 'I was barely here anyway.'] },
    { name: 'Tony', type: 'Enzo’s cousin', face: 20, cv: 'Enzo said you need a guy.', ref: 'Enzo.', says: ['Enzo says congratulations.', 'Say hi to Enzo.'] }],

  // One decision per job. A, B, C and their style from effects. The last value marks the paid option.
  // The result card of a shortcut, after “This one is in your closet now.”
  hidden: ['Nobody has asked about it yet.', 'The door still closes.', 'It hardly makes a sound.', 'You have told nobody, twice.', 'It is dark in there, and very quiet.'],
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
      icons: ['book', 'heart', 'coin'], options: [['Copy the closest label', 'Regulators accepted it once.', 0, 'dull', 'copier', 0, 0, 'You copied an old label. Nobody asked patients what was missing.'], ['Patients and their doctors', 'Ask what today’s treatment does not do.', 1, 'smart', 'ask'], ['Ask the investors', 'They know what would sell.', 0, 'flashy', 'cashrain', 0, 0, 'You asked investors what patients need.']], star: { B: 'patient_first' },
      clue: { report: 0, text: 'The same people sit on several waiting lists. Nobody had asked them anything.' },
      result: 'Page one said “improve lives.” A patient made it “before work.”', sour: 'A patient read your page and asked who it was for.', scene: 'cross',
      why: 'Only patients and their doctors know what is missing.',
      fact: 'This page is called a target product profile. It is written before the expensive trials.' },
    { id: '1.4', title: 'You invented it second', task: 'Check if you are free to operate', game: 'claims', good: 'patents',
      ask: 'A rival has a patent on {target}. Now what?', brief: 'The title sounds exactly like your company. Nobody on your team has read past the title.',
      icons: ['door', 'glass', 'pen'], options: [['Pick another disease', 'Avoid the problem and start over.', 0, 'dull', 'run', 0, 0, 'You ran from a patent nobody had read.'], ['Pay a lawyer to read it', 'All 46 claims, one by one.', 1, 'careful', 'lawyer'], ['License it right away', 'Pay once and remove the question.', 1, 'flashy', 'pay', 0, 0, 'You paid for a patent before anyone had read the claims.']],
      clue: { report: 2, text: 'Two claims come close to you. The title was never the problem.' },
      result: 'The lawyer billed you for each syllable of “potentially.”', sour: 'Nobody read past the title. It was a good title.', scene: 'invoice',
      why: 'Titles prove nothing. Read the claims before you give up or pay up.',
      fact: 'Only the claims of a patent define what it covers. The title and the summary do not count.' },
    { id: '1.5', title: 'The experiment that could kill it', task: 'Run the first discovery experiment', game: 'pipette', good: 'lab work',
      ask: 'You can afford one experiment. Which one?', brief: 'It should be the one that could prove you wrong. That is cheaper now than in Phase II.',
      dep: 'repeated', icons: ['repeat', 'dish'], options: [['Repeat the key published result', 'Same cells, same method, your own hands.', 0, ['careful', 'dull'], 'twin', 0, 0, 'You repeated a result that others had already repeated.'], ['Test {target} in patient cells', 'A new question, closer to {ind}.', 1, ['flashy', 'smart'], 'cells', 0, 0, 'You built on a result that nobody else had ever repeated.']],
      clue: { report: 1, fact: true, yes: 'Independent labs have already repeated the key result.', no: 'Every paper leads back to the same lab. Nobody else has repeated the key result.' },
      result: 'The curve goes up. You have checked from several angles.', sour: 'The curve goes up. It answers a question nobody asked.', scene: 'curve',
      why: ['One lab’s result holds up everything. Repeat it first.', 'Others had already repeated it. Patient cells were the open question.'],
      fact: 'In 2012, one company tried to repeat 53 landmark cancer studies. It confirmed six.' }
  ],

  reports: [
    { name: 'Count the patients', helps: '1.3', game: 'twins', icon: 'people', pitch: 'Two clinics sent their waiting lists. Some names feel familiar.',
      joke: 'You nearly sold two subscriptions to the same person.', why: 'Lists overlap. Counting patients twice is one of the most common mistakes in a forecast.' },
    { name: 'Trace the evidence', helps: '1.5', dep: 'repeated', game: 'stamp', icon: 'papers', pitch: 'Six papers support your target. Find out how many of them met each other.',
      joke: { yes: 'They really are different people. One of them sounded annoyed.', no: 'Six papers. One freezer.' },
      why: { yes: 'Several labs with their own samples got the same answer. That is what makes a finding believable.', no: 'Papers that reuse the same samples count as one piece of evidence, however many there are.' } },
    { name: 'Read the patent', helps: '1.4', game: 'mark', icon: 'check', pitch: 'Mark the claims that would cover your company. Ignore the title. It is trying to scare you.',
      joke: 'For one afternoon, somebody owned your entire personality.', why: 'Each claim stands alone. Broad claims on your target or your use matter. Narrow ones on something else do not.' }
  ],
  claims: [ // 1 = covers you
    [1, 'Any compound that blocks {target}.'], [1, 'Use of such a compound to treat {ind}.'], [0, 'The compound of claim 1 in a blue tablet, for horses.'], [0, 'A software method for remembering appointments.'],
    [0, 'A device that measures room temperature, politely.'], [0, 'A method of manufacturing an unrelated vaccine.']],

  // Everybody with money, from the smallest level to the highest. level: the score (average of evidence and hype) where they unlock. The stock market is there after going public.
  // Each of them is a type of real investor, and has a small game of their own about what that type is known for (games3.js, sources in docs/v1/REFERENCES.md).
  // sub: the line in the list. line: how the meeting starts. end: how the game went, from bad to perfect. real: what is true about it. again: they meet again, without the game.
  // yes and no: the card after the first and after the next meetings.
  investors: [
    { id: 'parents', level: 0, name: 'Your parents', type: 'Family', face: 86, game: 'vcall', sub: 'They always say yes', line: 'We dressed up. Which button is the camera?',
      end: [['They saw a ceiling', 'They liked it. They have asked about the lamp.'], ['They saw most of you', 'And you saw most of a forehead. That is a family call.'], ['Both faces, right way up', 'They stayed on for forty minutes. They did not know how to leave.']],
      real: 'Many founders raise their first money from family. Families fund the person. Most of them never read the plan.', again: 'They are back. They can only see your forehead, but it is a good forehead.',
      yes: ['Your father asked for that in writing. He has framed it.', 'Your mother cried a little. Your father checked the footnotes. Then he cried a little.'], no: ['They signed anyway. Your sister has started a spreadsheet.', 'They invested anyway. They always do. You should call more.'] },
    { id: 'gwynna', level: 3, name: 'Gwynna Paltry', type: 'Wellness founder', face: 87, game: 'goop', sub: 'Felt your energy. Small check', line: 'I run a wellness shop. I understand healthcare.',
      end: [['You believe in people', 'That is lovely, and it is how her shop works.'], ['Hard to tell, is it not', 'Her lawyers have the same problem.'], ['You know the shelf by heart', 'She has offered you a job. In stickers.']],
      real: 'A real wellness company paid $145,000 in 2018 to settle a case about health claims for its eggs and a flower essence.', again: 'She remembered you. Her crystals did not.',
      yes: ['She has told her tennis group that you are “refreshingly bleak.”', 'She lit a candle for the company. It smells like a lab. She did that on purpose.'], no: ['She wrote half a check. Half, to be conservative.', 'She said your aura has an open question in it.'] },
    { id: 'cathie', level: 5, name: 'Cathie Would', type: 'Fund manager', face: 88, game: 'dips', sub: 'Buys the dip. Then the dip’s dip', line: 'It fell? Wonderful. I would like more of it.',
      end: [['You bought the top', 'Somebody has to. She sends her thanks.'], ['Some dips, some hills', 'She says it is all a dip if you look from 2031.'], ['You bought every bottom', 'She has emailed the world about it. She emails the world every evening.']],
      real: 'One well-known fund manager emails out every trade the same evening, and is famous for buying more when a stock falls.', again: 'You went down a little since last time. She is delighted.',
      yes: ['She has set a price target for 2031. It does not fit on the page.', 'It fell again, so she bought again. She has never been happier.'], no: ['She flew off in the middle of your answer. She left a feather.', 'She still would, just less.'] },
    { id: 'satoshi', level: 9, name: 'Satoshi Nakamaybe', type: 'Crypto angel', face: 89, game: 'hodl', sub: 'Nobody has seen him sell', line: 'I never sell. I forgot the password.',
      end: [['Paper hands', 'You sold at the bottom. The bottom has thanked you.'], ['You let go for a moment', 'He saw it. It is on the blockchain now.'], ['Hands of diamond', 'You lost 99 percent and did not blink. He calls that a strategy.']],
      real: '“Hodl” started in 2013 as a typo in a forum post. The author said he had been drinking whiskey.', again: 'He is still holding. He has not been to the bathroom.',
      yes: ['The money arrived from an address with 42 letters in it. It is real. You checked twice.', 'He nodded. It took nine confirmations.'], no: ['He looked at the price while you were talking. It was his answer too.', 'He sent half, and twelve words you will have to remember.'] },
    { id: 'why', level: 13, name: 'Why Combinator', type: 'Seed fund', face: 90, game: 'jargon', sub: 'Asks why. Then asks who', line: 'You have ten minutes. You have used one.',
      end: [['Still synergistic', 'They understood every word. Not together.'], ['Almost human language', 'One “holistic” got away. It is in your deck now.'], ['Three plain sentences', 'You could have said that in the first place. Nobody ever does.']],
      real: 'Interviews at a famous startup program last about ten minutes. Founders are told to explain it without jargon.', again: 'They have one more why.',
      yes: ['They blinked, slowly. That is the highest rating.', 'They blinked twice. The family is excited.'], no: ['Their head turned away. All the way.', 'They asked why. Then they left, so you could think about it.'] },
    { id: 'fee', level: 19, name: 'Mr. Wonderfee', type: 'TV investor', face: 91, game: 'offers', sub: 'Smells a royalty in the water', line: 'I will be kind. It is a lot cheaper than being generous.',
      end: [['Eaten', 'You own a small part of your company. It is the part with the desk.'], ['He got a bite', 'It could be worse. It could be forever.'], ['You can count', 'He has never seen that on television.']],
      real: 'Some investors ask for a royalty: a cut of every sale, often for years. On TV it is a joke. In biotech it is a large business.', again: 'He has been circling the building since your last meeting.',
      yes: ['He bit into the check to see if it was real. Then he signed it.', 'He swam past and dropped off a check. There was a tooth in it.'], no: ['He took a bite out of the check before he handed it over.', 'He said you are dead to him. He says that to everybody. He sent half.'] },
    { id: 'softbonk', level: 25, name: 'SoftBonk', type: 'Vision fund', face: 92, game: 'sling', sub: 'Has a plan for the next 300 years', line: 'You asked for one million. Would you mind a hundred?',
      end: [['They are all in the valley', 'The next slide has the same valley, but in green.'], ['Some of them flew', 'The others are “resting.” That is also a slide.'], ['Three unicorns, one valley', 'He cried a little. He has added wings to the logo.']],
      real: 'A real investor presentation in 2020 showed unicorns falling into a valley. One of them grew wings and flew out.', again: 'They have a new slide. You are on it. You are a goose.',
      yes: ['They wired it before lunch. They now own your lunch.', 'They have asked whether it could be ten times larger. You asked what. They said yes.'], no: ['They called you “one to watch.” They are not watching.', 'You are still one to watch. They have bought binoculars for it.'] },
    { id: 'a15z', level: 30, name: 'a15z', type: 'VC', face: 93, game: 'eats', sub: 'Has the headset on. Nodding', line: 'Software eats the world. You are the lunch.',
      end: [['Software is still hungry', 'It bit itself. He calls that a pivot.'], ['Half the world', 'The other half has asked for a demo.'], ['The world is eaten', 'It was a little dry. He has written a manifesto about it.']],
      real: '“Why software is eating the world” is a real essay from 2011, written by an investor. His firm later opened a bio fund.', again: 'He has written 9,000 words since you last met. You are in a footnote.',
      yes: ['He posted “bio is just software with mice.” The money is real, though.', 'He signed something in the air. It turned out to be binding.'], no: ['He asked if the drug has an API.', 'He nodded the whole time. It was at another meeting.'] },
    { id: 'sequel', level: 37, name: 'Sequel Capital', type: 'VC', face: 94, game: 'twojobs', sub: 'Falls in love during video calls', line: 'I love this founder. Who is this founder?',
      end: [['He heard the keyboard', 'He asked what you were typing. You said “notes.” It went “pew.”'], ['He is fairly in love', 'You said yes to something. You will find out what.'], ['I LOVE THIS FOUNDER', 'You saved a galaxy and raised money. He only noticed the money.']],
      real: 'In a real video pitch, partners wrote “I love this founder” in the chat. The founder was playing a video game. His company later collapsed.', again: 'He still loves you. He has asked how to spell you.',
      yes: ['He wrote “10 out of 10” in the chat. You were in the chat.', 'He is back. The check has a number after its title.'], no: ['He will wait for the reboot.', 'He liked the first meeting more. They usually do.'] },
    { id: 'tiger', level: 45, name: 'Paper Tiger Capital', type: 'Speed fund', face: 95, game: 'papers', sub: 'One deal a day. Reads them later', line: 'You had me at hello. Actually a little before.',
      end: [['You signed the small print', 'It says the tiger may keep the desk.'], ['A normal week', 'Some deals, some small print. Nobody will read it until 2031.'], ['A deal for every weekday', 'They do not want a board seat. They do not know where the board is.']],
      real: 'In 2021 one fund invested about once a day. It paid consultants for the homework and mostly did not want a board seat.', again: 'They have done 211 deals since. They called you “the pill one.”',
      yes: ['They wired it during your sentence.', 'They wired it before the meeting. The meeting was to ask who you are.'], no: ['They left before the question was over. It was their question.', 'They have already invested in somebody with a similar name.'] },
    { id: 'thrill', level: 52, name: 'Peter Thrill', type: 'Contrarian', face: 96, game: 'contrary', sub: 'Everybody likes him. He disagrees', line: 'What do you believe that nobody agrees with? Wrong.',
      end: [['You followed the crowd', 'It was going to lunch. He has never had lunch.'], ['Partly disagreeable', 'He disagrees that this is enough. You disagree. Good.'], ['Perfectly contrary', 'He hung his own portrait like this. Everybody said not to.']],
      real: 'One famous investor asks everybody what they believe that few people agree with. He also paid students to leave college.', again: 'You said you would not come back. He is impressed that you were wrong.',
      yes: ['He invested because his partners hated it. They are his favorite signal.', 'He says it is a terrible idea. That was the compliment. The check is upright.'], no: ['He agreed with you. It is the worst thing that can happen here.', 'He offered you more if you leave university. You left it years ago. He sent half.'] },
    { id: 'melinda', level: 59, name: 'Melinda Gives', type: 'Foundation', face: 97, game: 'bake', sub: 'Brought cookies and a contract', line: 'Every dollar goes to patients. Who ordered the swan?',
      end: [['A beautiful gala', 'It raised nine dollars. The swan has melted.'], ['Some cookies, some harp', 'The harpist was very good. The harpist was very expensive.'], ['Not one harp', 'She counted the cookies twice. Then she gave you one.']],
      real: 'A patient foundation paid for early work on a cystic fibrosis drug. In 2014 it sold its royalties for $3.3 billion.', again: 'The families asked how you are. All of them. She has a list.',
      yes: ['She sent the money and forty handwritten notes. You have read all forty.', 'More money, more notes. One of them is a drawing of your drug. It has a hat.'], no: ['She thanked you and asked you to call the families first.', 'She packed up half of the cookies.'] },
    { id: 'enormous', level: 66, name: 'Enormous Pharma AG', type: 'Big pharma', face: 98, game: 'align', sub: 'Fourteen people joined the call', line: 'We love it. We only need to align internally.',
      end: [['A follow-up was scheduled', 'It is to schedule the follow-up.'], ['Partly aligned', 'Legal is aligned with Finance. Finance has since left the company.'], ['Nine people, one opinion', 'Somebody took a picture. It will be shown to new employees.']],
      real: 'Many biotech drugs are bought or licensed by large companies. Getting there takes many departments, and often many months.', again: 'They have reorganized. You will present to the same nine people with new titles.',
      yes: ['The twelfth committee met early. Nobody can explain it.', 'All fourteen people said yes. It took them forty minutes to unmute.'], no: ['It has been sent to a thirteenth.', 'They would like to align internally. There is a lot of internally.'] },
    { id: 'barren', level: 73, name: 'Barren Wuffett', type: 'Billionaire', face: 100, game: 'change', sub: 'Pays for breakfast with exact change', line: 'I will hold it forever. First I need three cents.',
      end: [['He is still in the car', 'The breakfast is cold. He says it is cheaper that way.'], ['A little too generous', 'He noticed the extra cent. He will always have noticed it.'], ['Three breakfasts, to the cent', 'He has folded the receipt. He will leave it to his children.']],
      real: 'A famous billionaire chose one of three breakfasts by how the market was doing. The most expensive one cost $3.17, in exact change.', again: 'He kept your last report. It is under the short leg of the table.',
      yes: ['He tapped the footnote. “Solid,” he said. From him that is love.', 'He is holding forever. He has asked how long approval takes.'], no: ['He put the report back on the pile. The pile is his furniture.', 'He bought half. The other half he spent on lunch, for four dollars.'] },
    { id: 'dune', level: 80, name: 'Sovereign Dune Fund', type: 'Sovereign fund', face: 101, game: 'megaplan', sub: 'Funds anything that can be drawn', line: 'We have built the model. Now we need the building.',
      end: [['Very organic', 'Three architects have resigned. The model was already painted.'], ['Visionary from a distance', 'They will show it from a distance.'], ['A perfect plan', 'It will be ready in 2030. The year 2030 has been postponed.']],
      real: 'A real city was planned as one line, 170 km long. In 2024 it was reported that only 2.4 km would be ready by 2030.', again: 'Your last plan won a prize. Nobody has built it.',
      yes: ['The money arrived by helicopter. The helicopter was part of the presentation.', 'They have named an island after your drug. The island is planned for 2040.'], no: ['They have reduced your round from 170 kilometers to 2.4.', 'They sent half, and a very large book about the other half.'] },
    { id: 'market', level: 70, market: true, name: 'The stock market', type: 'IPO', face: 99, game: 'bells', sub: 'New shares for more strangers', line: 'I read the headline. I react before the end of it.',
      end: [['It went “dunk”', 'The price fell. Then it asked what the company does.'], ['One proud ding', 'The price rose by one ding.'], ['Trading is open', 'You were worth a billion for eleven minutes. There is a photo.']],
      real: 'Trading days in New York really start and end with a bell. Companies that go public are often invited to ring it.', again: 'The market has forgotten everything since last time. It feels wonderful.',
      yes: ['You rang a bell. The price went up, down and home.', 'They bought more of you. The price nodded and lay down.'], no: ['It fell four percent because of your tie.', 'They bought anyway and complained in the comments.'] }
  ],
  // Three investors were replaced on 26 December 2026. Old news in saved companies still carries their names.
  replaced: { anna: 'fee', impatient: 'tiger', crossover: 'thrill' },
  // The wedding gift of the first stage. The packs of the Rich In-Laws are further down.
  gift: { face: 102, name: 'Your in-laws', sub: 'A wedding gift. Free, once' },
  // Networking: who should you ask? The question follows the next job.
  asks: [
    ['1.1', 'Which drugs like yours already failed?', 'Retired trial doctor', 'She ran two of them. She brought the reasons.'],
    ['1.1', 'Does your target matter in people?', 'Human geneticist', 'He knows a family tree that answers it.'],
    ['1.1', 'What does your target do in a cell?', 'Cell biologist', 'She drew it on a napkin. It is better than your deck.'],
    ['1.2', 'Who counts how many people have the disease?', 'Epidemiologist', 'He gave you a range. You asked for a number. He gave you a wider range.'],
    ['1.2', 'How is this disease treated today?', 'Hospital specialist', 'She has nine minutes and used four of them well.'],
    ['1.2', 'What would regulators accept as a benefit?', 'Former FDA reviewer', 'She answered with a guideline number. You wrote it on your hand.'],
    ['1.3', 'What do patients actually complain about?', 'Patient group lead', 'He has a list. Your logo is on it.'],
    ['1.3', 'Could people take this drug at home?', 'Hospital pharmacist', 'She asked where the fridge goes. Nobody had thought of the fridge.'],
    ['1.3', 'Who sees patients between visits?', 'Study nurse', 'She runs the clinic. The professor runs the photo.'],
    ['1.4', 'Does that patent actually block you?', 'Patent attorney', 'She said “it depends” and gave you a card. The card also depends.'],
    ['1.4', 'Could you license the rival’s patent?', 'Tech transfer officer', 'He can discuss it. In the fourth quarter. Of something.'],
    ['1.4', 'Has this idea been published before?', 'Patent examiner', 'He found it in a 1987 thesis. He was happy for you.'],
    ['1.5', 'How many wells do you need to trust a result?', 'Biostatistician', 'More. The answer is always more.'],
    ['1.5', 'Where do you get cells from patients?', 'Biobank manager', 'She has 40,000 tubes and one form. The form is longer.'],
    ['1.5', 'Why does the control well keep moving?', 'Lab technician', 'It is the pipette. It was always the pipette.']],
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
    round: 'An investor who came in before usually gets asked first when the company raises again.',
    grant: 'Public grants pay for early biotech work and take no shares. From application to money often takes most of a year.',
    early: 'Funds sometimes invest far ahead of their usual stage when a company is talked about. They expect fast progress in return.'
  },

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
// Later stages. What each step is about, its game, and the shortcut that hides behind it.
CONTENT.base = {
  '2.1': ['Prove the target matters', 'impostor', 'shortcut.01'], '2.2': ['Search for a drug', 'plates'], '2.3': ['Choose the hit', 'lock'], '2.4': ['Have it repeated', 'repeat', 'shortcut.02'], '2.5': ['Choose the lead', 'balance'],
  '3.1': ['Improve the molecule', 'sliders'], '3.2': ['Test it in a disease model', 'shells', 'shortcut.03'], '3.3': ['Name it and file the patent', 'runner', 'shortcut.04'],
  '4.1': ['Run the safety studies', 'slides', 'shortcut.06'], '4.2': ['Deal with the finding', 'wires', 'shortcut.05'], '4.3': ['Set the first dose', 'corridor'],
  '5.1': ['Transfer it to a factory', 'conveyor'], '5.2': ['Pack it and keep it stable', 'cold', 'shortcut.07'], '5.3': ['Make the first batches', 'pallets', 'shortcut.08'],
  '6.1': ['Prepare the application', 'sort'], '6.2': ['Write the entry rules', 'door'], '6.3': ['Answer the agency', 'words', 'shortcut.09'],
  '7.1': ['Give the first doses', 'memory', 'shortcut.11'], '7.2': ['Raise the dose', 'climb', 'shortcut.10'], '7.3': ['Look after everyone', 'monitor'],
  '8.1': ['Measure what matters', 'tune', 'shortcut.12'], '8.2': ['Run the comparison', 'arms'], '8.3': ['Read the result', 'noise', 'shortcut.13'],
  '9.1': ['Open the hospitals', 'route'], '9.2': ['Keep the data blinded', 'peek'], '9.3': ['Write the claim', 'defend', 'shortcut.14'],
  '10.1': ['Send the application', 'pages'], '10.2': ['Pass the inspection', 'sums'], '10.3': ['Agree on label and price', 'price']
};
// The store. Prices and sizes are in docs/v1/balance.json.
CONTENT.inlaws = {
  // The box before every payment. The server keeps these words with the order and sends them in the confirmation
  agree: 'Deliver it right away. I agree that I then lose my right to cancel, including the 14 days in the EU. No refunds.',
  line: 'They passed on the science. They liked the wedding photos. A gift, so they take no shares.',
  // Who stands behind each pack: name, face, what the row says, what it says once it is picked. These names are for the game only. Stripe and the receipts use the plain pack names from balance.json.
  packs: { envelope: ['Kris Jenerous', 102, 'The envelope is mostly card', 'Slightly bent. Somebody has written “for the house” on it and crossed it out.'], office: ['The Family Office', 103, 'Three cousins in soft shoes', 'They manage it together. None of them asked about the molecule.'], favorite: ['Park Zuckerberg', 104, 'Eleven garages. Never parked', 'You now outrank an actual child. Nobody will say this at dinner.'], inheritance: ['Marie Antoinetworth', 105, 'Let them eat equity', 'She would like to see it spent while she can still comment.'], estate: ['Beff Jezos', 106, 'Delivers everything, even money', 'Comes by drone, in a box forty times too large. Please keep the box.'] },
  cards: { envelope: ['The envelope arrived', 'It came with a card. The card says “not a loan.” It is underlined twice.'], office: ['The family office has wired', 'The reference line says “hobby.” The amount says otherwise.'], favorite: ['You are the favorite now', 'The other one found out at brunch. There was a silence, and then a transfer.'], inheritance: ['You inherited early', 'Everybody is alive and well. They will be asking about it at every birthday.'], estate: ['It was left with a neighbor', 'The box took up the whole garage. The money was in the other box, inside the box.'], kept: ['The in-laws remembered', 'They kept what you had left from the last company. They also kept the receipt.'] },
  fact: 'Many small biotechs live on family offices and wealthy individuals before any fund calls back.'
};
CONTENT.stories = []; CONTENT.cases = [];
CONTENT.story = function (no, stages) {
  this.stories[no] = {}; this.cases[no] = {};
  for (const n in stages) {
    this.stories[no][n] = stages[n].steps.map((x, i) => { const id = `${n}.${i + 1}`, [task, game, cut] = this.base[id]; return { id, title: x.t, task, game, cut, ask: x.ask, brief: x.brief, options: x.o.map(o => [o[0], o[1], o[6] || 0, o[2], o[3], o[4], 0, o[5] || '']), result: x.r, scene: x.s, why: x.w, fact: x.f, dep: x.dep, sour: x.x, icons: x.i, fast: x.fast, flag: x.flag }; });
    // The answers are turned round by a fixed amount, so the good one is not always first or second.
    this.cases[no][n] = stages[n].cases.map((x, i) => { const by = (no + +n + i) % 3, turn = k => (k + by) % 3, a = []; x.a.forEach((t, k) => a[turn(k)] = t); return { ...x, a, c: Array.isArray(x.c) ? x.c.map(turn) : turn(x.c) }; }).map(x => ({ name: x.n, helps: x.h, dep: x.dep, pitch: x.p, lines: x.l, hit: x.i, ask: x.q, options: x.a, right: x.c, joke: x.j, why: x.w }));
  }
};
if (typeof module !== 'undefined') { module.exports = CONTENT; ['people', 'story1', 'story2', 'story3'].forEach(f => require(`./${f}.js`)); }
