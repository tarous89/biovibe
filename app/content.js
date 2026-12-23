// Stage 1 text and numbers. Amounts, times and odds mirror docs/v1/balance.json. app/check.js compares them.
const CONTENT = {
  version: 'stage1-v1',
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

  background: [['Self-taught', 0, 0], ['Local university', 200, 2], ['Harvard', 1400, 6], ['Stanford', 1920, 8], ['Stanford dropout', 2400, 10]],
  city: [['Kraków', 0, 0, 1], ['Berlin', 400, 3, 1.01], ['London', 1000, 6, 1.02], ['Zurich', 1400, 8, 1.03], ['Boston', 2000, 13, 1.03], ['San Francisco', 2400, 16, 1.035]],
  asset: [['Small molecule', 0, 0], ['Novel target', 1000, 4], ['Antibody platform', 1320, 5], ['ADC platform', 1640, 6], ['RNA platform', 1960, 8], ['Cell therapy', 2320, 9], ['Gene therapy', 2600, 10]],
  names: ['Placebo Domingo', 'Series Eh', 'Mostly Mice', 'Phase Zero', 'Pivotal Mistake', 'Trust Me Bio', 'Not A Cult Bio', 'Cash Runaway', 'Two Mice Therapeutics', 'Statistically Me', 'Pending Therapeutics', 'Orphan Budget', 'Mild Side Effects', 'Garage Biologics', 'Almost Significant'],

  leads: {
    founder: { name: 'You', note: 'Free. You were going to worry about it anyway.', time: 1, fee: 0, risk: 6, sup: false, face: -1 },
    team: { name: 'Service provider', note: 'Affordable. Has other clients. Mentions them.', time: 0.7, fee: 0.4, risk: 16, sup: false, face: 7 },
    expert: { name: 'Expert', note: 'Fast, right and aware of both.', time: 0.45, fee: 1, risk: 7, sup: true, face: 8 }
  },
  people: [
    { id: 'leo', name: 'Leo Park', role: 'PhD student', kind: 'team', face: 0, quote: 'I can start Monday. Pfister said Tuesday.', catch: 'Excellent hands. Writing his thesis during your meetings.', hired: 'He asked if “runway” is a metaphor.' },
    { id: 'amara', name: 'Amara Cole', role: 'Scientist', kind: 'team', face: 1, quote: 'I have experience in three labs. All on Monday.', catch: 'Very good. Two other startups think so too.', hired: 'She fixed the freezer. You had not mentioned the freezer.' },
    { id: 'weiss', name: 'Dr Weiss', role: 'Senior expert', kind: 'expert', face: 2, quote: 'I have seen this fail four times. I know the way.', catch: 'Faster than anyone. Bills like it.', hired: 'He has already corrected the sign on the garage.' }
  ],

  jobs: [
    {
      id: '1.1', title: 'Everyone is not an indication', task: 'Choose who you are building for',
      ask: 'Who are we building for?',
      brief: 'In Lumen syndrome, broken sleep leaves people exhausted for years. One clinic will talk to you now. A second one would, if you had the money to keep two clinics happy.',
      options: [
        ['A', 'Start with one sleep clinic', 'Track nights without waking. Do it properly.'],
        ['B', 'Bring in a second clinic', 'Two places, two sets of habits, a wider picture.']],
      result: 'You finally asked a patient. The advisory board is taking it personally.',
      why: { A: 'With less than $2,000 in the bank, one clinic is all you can run.', B: 'With $2,000 or more in the bank, a second clinic protects you from one clinic’s habits.' }
    },
    {
      id: '1.2', title: 'Half a pitch deck', task: 'Find out what you actually own',
      ask: 'What do you need to secure first?',
      brief: 'You own an idea and a domain name. Before anyone writes a check, you need to know if the idea fits the disease.',
      options: [
        ['A', 'Search the public evidence', 'Papers, registries and one very long weekend.'],
        ['B', 'Pay an outside team', 'They challenge the fit. They also bring a slide template.'],
        ['C', 'Buy coffee for three critics', 'People who disagree with you, in one room, with cake.']],
      result: 'The deck now has a second slide. Both use the same diagram.',
      why: { A: 'Public evidence answers the first question. Outside advice is worth more once there is a target to challenge.', C: 'Informed disagreement is cheap at this point and finds the same holes.' }
    },
    {
      id: '1.3', title: 'Your spreadsheet cured everyone', task: 'Count the people you can reach',
      ask: 'Where will the first participants come from?',
      brief: 'The clinic says it sees “plenty of patients.” Your spreadsheet has turned that into 40,000. A number is needed for the deck.',
      options: [
        ['A', 'Use the clinic’s own referrals', 'Small, close and already on the phone.'],
        ['B', 'Map referrals across the region', 'Pay someone to call every clinic and write it down.'],
        ['C', 'Take the published prevalence', 'The national figure from a respected paper.']],
      clue: { report: 0, text: 'The waiting lists overlap, and nobody has counted the region.' },
      result: 'Your reachable market fits on a bus. The other slide needed a continent.',
      why: { B: 'One clinic says little about a region. Prevalence counts who has the condition, not who you can reach.' }
    },
    {
      id: '1.4', title: 'You invented it second', task: 'Read the rival’s patent',
      ask: 'A rival filed first. Now what?',
      brief: 'The title of their patent sounds exactly like your company. Nobody on your team has read past the title. Your team is you.',
      options: [
        ['A', 'Set the idea aside for now', 'Work on a version that is clearly different.'],
        ['B', 'Pay a lawyer to read the claims', 'All 46 of them. Billed by the claim, apparently.'],
        ['C', 'License the patent early', 'Pay once and remove the question.']],
      clue: { report: 2, text: 'A similar title settles nothing. The claims cover something narrower.' },
      result: 'The lawyer found the word “potentially” and billed you for each syllable.',
      why: { B: 'A title does not settle the rights. Someone has to read the claims before you drop the idea or pay for it.' }
    },
    {
      id: '1.5', title: 'Friday was ambitious', task: 'Decide what the money is for',
      ask: 'What should the first real round fund?',
      brief: 'You have one team and two drug ideas: the lead and the runner-up. Investors want a plan by Friday. They have not said which Friday.',
      options: [
        ['A', 'Everything on the lead', 'One drug, one story, one thing to be nervous about.'],
        ['B', 'Keep the runner-up alive', 'Costs a little now. Useful if the lead has a problem.']],
      clue: { report: 1, fact: true, yes: 'People on drugs like your lead quit because of morning fatigue. The lead has a weak spot.', no: 'Fatigue did not explain who quit. Nothing points to a problem with the lead.' },
      result: 'The investors love focus. They also want to know why you have only one product.',
      why: { A: 'No report found a weakness in the lead, so a second drug only splits a very small team.', B: 'The interviews flagged a weakness in the lead. A backup is cheap insurance now.' }
    }
  ],

  reports: [
    {
      name: 'Market count', cost: 350, hype: 3, helps: '1.3',
      brief: 'Two clinics share a waiting list. One reports 80 eligible people, the other reports 60.',
      ask: 'What goes in the forecast?',
      options: ['At least 80, up to 140', '140, since both clinics checked their lists', '80, the larger clinic only'], right: 0,
      joke: 'You nearly sold two subscriptions to the same insomnia patient.',
      why: 'The overlap could be anything from nobody to all 60. A range is honest until someone compares the lists.'
    },
    {
      name: 'Patient interviews', cost: 450, hype: 3, helps: '1.5',
      brief: { yes: 'You spoke to 80 people who took a drug like your lead, picked at random. Of 40 who quit, 31 blame morning fatigue. Of 40 who stayed, 6 mention it.', no: 'You spoke to 80 people who took a drug like your lead, picked at random. Of 40 who quit, 14 mention morning fatigue. Of 40 who stayed, 13 do.' },
      ask: 'What did you learn?',
      options: ['Fatigue is clearly linked to quitting', 'Fatigue does not explain who quits', 'Nothing yet, 80 people is too few'], right: { yes: 0, no: 1 },
      joke: { yes: 'The drug helps people sleep. Then it keeps helping.', no: 'Everyone is tired. It is a sleep study.' },
      why: { yes: '31 of 40 against 6 of 40 is far too large a gap to be chance. It shows a link, and your lead may share the problem.', no: '14 of 40 and 13 of 40 are practically the same. Both groups are tired, so fatigue is not why people left.' }
    },
    {
      name: 'Patent search', cost: 650, hype: 3, helps: '1.4',
      brief: 'A rival’s patent mentions sleep in the title. Its claims cover one use, in shift workers, and it was granted in two countries.',
      ask: 'Can you keep going?',
      options: ['Yes, while a lawyer compares the claims with your use', 'No, the title covers your whole field', 'Yes, you will simply avoid those two countries'], right: 0,
      joke: 'For one afternoon, somebody owned every bedroom on Earth.',
      why: 'Rights come from the claims, not the title. Related filings can appear in more countries, so geography alone is no plan.'
    }
  ],

  investors: [
    { name: 'Your parents', face: 4, line: 'We believe in you. We would also like to see the lease.', ask: 'If we put in $1,500, when do we get it back?', options: ['Maybe never. You would own a small part of the company', 'When the drug is approved', 'With the next round of investors'], right: 0, yes: 'Your father asked for that in writing. He has framed it.', no: 'They signed anyway. Your sister has started a spreadsheet.', why: 'Investors buy a share. It is not a loan, and most early companies never pay anything back.' },
    { name: 'Aunt Renate', face: 3, line: 'I sold a yoga studio. I understand healthcare.', ask: 'One in 200 people has this. So that is how many customers?', options: ['About half of them, to be conservative', 'Far fewer: diagnosed, reachable and suitable', 'All of them, once word gets around'], right: 1, yes: 'She has told her tennis group that you are “refreshingly bleak.”', no: 'She wrote half a check. Half, to be conservative.', why: 'Each step removes people: diagnosis, access, eligibility and choice.' },
    { name: 'Uncle Bogdan', face: 7, line: 'I was early in crypto. I was also late in crypto.', ask: 'Is anyone else doing this?', options: ['Yes, but they are years behind', 'Nobody does exactly this', 'Three companies. Here is where we differ'], right: 2, yes: 'He respects competition. He used to be some.', no: 'He found them on his phone while you were still talking.', why: 'No competition usually means nobody looked, or nobody wants it. Investors will search anyway.' },
    { name: 'Cousin at a bank', face: 8, line: 'I can only do this as a private person. A nervous one.', ask: 'What kills this company?', options: ['The drug may simply not work in people', 'Running out of money', 'Somebody larger moving faster'], right: 0, yes: 'She nodded for nine seconds. In her world that is applause.', no: 'She asked what happens before that.', why: 'All three happen. Most drugs fail because they do not work well enough, and the rest often follows from that.' },
    { name: 'Your former boss', face: 2, line: 'You told me you were leaving to rest.', ask: 'What do the animal data show?', options: ['Early signals are encouraging', 'There are none yet. The next round pays for them', 'I can share that under an NDA'], right: 1, yes: 'He invested on the spot. He has never heard that answer before.', no: 'He taught you that sentence. He knows what it means.', why: 'At this point there are no data. Saying so is normal, and investors find out either way.' }
  ],

  guests: [
    { name: 'The woman with no badge', face: 8, line: 'She is eating a sandwich and nobody is talking to her.' },
    { name: 'The keynote speaker', face: 4, line: 'There is a line. It has its own line.' },
    { name: 'A man called Clive', face: 7, line: 'He says he knows everyone. Everyone looks away.' }
  ],
  intros: ['She runs a fund. She came for the sandwich. You may redo one missed pitch.', 'He remembered your name. It was on your shirt. You may redo one missed pitch.', 'Clive does know everyone. You have apologized internally. You may redo one missed pitch.'],
  duds: ['Card: “Strategic Visionary.” The phone number is a fax.', 'You were told to “stay in touch.” You were not told how.', 'You exchanged cards. His is yours, from last year.'],
  posts: [
    ['We are starting a company to help people sleep.', 'Eleven likes. Nine are related to you.'],
    ['Thrilled, humbled and honored to announce.', 'Forty people are thrilled for you. Nobody asked what it is.'],
    ['We are disrupting sleep.', 'People with the condition have replied that it is already disrupted.']],

  everyday: [
    { id: 'everyday.01', title: 'Your adviser is an adviser', copy: 'He has joined your advisory board. He is now on thirty-one advisory boards. He asked which one this is.', fact: 'Early biotechs borrow credibility from well-known scientific advisers.', face: 2 },
    { id: 'everyday.02', title: 'The deck has a 2x2', copy: 'You are in the top right corner. You drew the axes.', fact: 'Positioning slides show the founder’s view of competitors, not evidence.', face: -1 },
    { id: 'everyday.03', title: 'The investor loved it', copy: 'He is going to sit with it. He has been sitting with another one since 2021.', fact: 'A warm meeting is not a commitment. Only a signed agreement and a transfer count.', face: 4 },
    { id: 'everyday.04', title: 'Legal reviewed your NDA', copy: 'They returned it with 43 comments. It was their template.', fact: 'Confidentiality agreements often take weeks before any science is discussed.', face: 8 },
    { id: 'everyday.37', title: 'The professor replied', copy: 'It took five weeks. He wrote “Interesting.” His signature is eleven lines long.', fact: 'Academic experts are busy and unpaid for this. Short, specific questions get better answers.', face: 2 },
    { id: 'everyday.38', title: 'You have a logo', copy: 'It is a leaf inside a double helix inside a circle. So is everyone’s.', fact: 'Young companies often polish the brand before the science. Neither investors nor regulators test the logo.', face: 3 }
  ],
  mishaps: {
    founder: { id: 'everyday.39', title: 'You reorganized the folders', copy: 'There are now eleven. One is called “Misc.” It contains the company.', fact: 'Founders lose real time to tasks that feel like progress.', fix: 'Close the folders' },
    team: { id: 'everyday.40', title: 'He is available Thursday', copy: 'He did not say which Thursday. His assistant did not either. She is new.', fact: 'Service providers juggle several clients. Agree on dates before you agree on the price.', fix: 'Send a calendar invite' },
    expert: { id: 'everyday.41', title: 'The expert improved your question', copy: 'He answered a better one. It was not the one you asked.', fact: 'Senior people reframe problems. Often they are right, and the original answer is still due.', fix: 'Ask for both answers' },
    agents: { id: 'everyday.42', title: 'The citation is beautiful', copy: 'It names a journal, a year and an author. None of them have met.', fact: 'AI tools can invent convincing references. Someone has to open the source.', fix: 'Open the source' }
  },

  badges: {
    first_job: ['You own a company', 'It has one employee, who is already behind.'],
    first_check: ['Technically funded', 'Your mother would like a board seat. She has the votes.'],
    first_hire: ['Somebody believed you', 'There is a mortgage involved. No pressure.'],
    first_no: ['They passed politely', '“Too early.” The next one will say “too late.” There is a day in between.'],
    reader: ['You read the appendix', 'Management is concerned about the precedent.'],
    no_hype: ['Nobody has heard of you', 'They invested because you were the only one who didn’t say platform.'],
    supervised: ['Adult supervision', 'The expert deleted eleven AI references. Two of them were real.'],
    stage_1: ['A strategy exists', 'It has five parts and one of them is true.']
  },

  stages: [
    ['Research strategy', '4 min', 0], ['Discovery', '20 min', 0], ['Candidate development', '1 h', 0], ['Preclinical', '2 h', 6], ['CMC and supply', '2 h', 0],
    ['Trial authorization', '3 h', 0], ['Phase I', '4.5 h', 6], ['Phase II', '6 h', 12], ['Phase III', '9 h', 8], ['Approval', '12 h', 0]]
};
if (typeof module !== 'undefined') module.exports = CONTENT;
