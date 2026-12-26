// The people who can be hired by the hour. The pool is finite: whoever was let go or went away never comes back.
// wage: dollars per real hour in the base city. pts: work they bring to every step, half as much again at the steps in good. from: the stage that has to be reached.
// no: what they say when they turn the offer down. fired: what they say when they are let go. loyal: never turns an offer down.
(C => {
  const m = Object.fromEntries(C.crew.map(x => [x.id, x])), on = (id, x) => Object.assign(m[id], x);
  on('enzo', { type: 'Lab helper, Tony’s cousin', wage: 100, pts: 1, loyal: true, no: 'Tony says no.', fired: 'Tony will hear about this. Tony hears about everything.' });
  on('hania', { type: 'PhD student', wage: 200, pts: 2, loyal: true, no: 'My professor says Tuesday. He did not say which.', fired: 'Really? I can finish my thesis. I can sleep. Thank you. I mean it.' });
  on('tomasz', { type: 'Project manager', wage: 700, pts: 3, no: 'I looked at your plan. There was no plan.', fired: 'I had this in the plan. Page one, line four.' });
  on('zofia', { type: 'Clinical operations', wage: 1500, pts: 5, no: 'I asked the nurses about you. They went quiet.', fired: 'Fine. You call Site 12 from now on.' });
  on('weiss', { type: 'Drug hunter, retired twice', wage: 3000, pts: 6, no: 'I have retired twice. This would make it look like a hobby.', fired: 'This is the fifth time I see this mistake.' });
  on('obi', { type: 'Head of chemistry', wage: 2600, pts: 6, no: 'I smelled your fume hood. No.', fired: 'I am taking the good molecules. In my head.' });
  on('halloran', { type: 'Head of toxicology', wage: 2800, pts: 6, no: 'I read your risk section. It was a smiley.', fired: 'The dose makes the poison. You have reached the dose.' });
  on('ingrid', { type: 'Head of manufacturing', wage: 3000, pts: 7, no: 'You do not own a scale. I asked twice.', fired: 'The pump on the left will fail in May. Goodbye.' });
  on('gwen', { type: 'Head of regulatory affairs', wage: 3200, pts: 7, no: 'Your job ad has two exclamation marks. I can’t.', fired: 'I will put this in writing. With an appendix.' });
  on('moreau', { type: 'Clinical pharmacologist', wage: 3000, pts: 6, no: 'You wrote “fast-paced.” I am slow on purpose.', fired: 'Very well. Please reduce the dose of yourself.' });
  on('priya', { type: 'Head of statistics', wage: 3500, pts: 7, no: 'The probability was low. I did calculate it.', fired: 'I give this decision a p-value of 0.8.' });

  // id, name, type, from, wage, pts, face, good, line, says no, when let go
  C.crew.push(...[
    ['mo', 'Mo', 'Lab assistant', 1, 150, 1, ['1.5', '2.1', '2.2'], 'I label things. I once labeled a label.', 'Your freezer has no labels. I would never sleep again.', 'I have a mortgage. And a cat. The cat has a mortgage.'],
    ['fern', 'Fern', 'Office manager', 1, 200, 1, ['1.3', '6.3', '10.2'], 'I know where the stapler is. I always know.', 'You keep the milk next to the samples. I saw it.', 'Please. I just taught the printer my name.'],
    ['bao', 'Bao', 'Junior scientist', 1, 300, 2, ['1.5', '2.1', '2.4'], 'I read your paper. I have a question about figure one.', 'I read your paper. I have a question about figure one.', 'So it was figure one.'],
    ['lotte', 'Lotte', 'Patient liaison', 1, 400, 2, ['1.3', '6.2', '7.1', '8.1'], 'I ask people how they are. Then I wait.', 'I asked three patients about you. They want a parking lot first.', 'Who will call Mrs. Adler on Thursdays? She expects a call.'],
    ['dev', 'Dev', 'Data analyst', 1, 500, 3, ['1.1', '2.2', '2.3', '8.3'], 'I found a pattern. It was a coffee stain.', 'Your spreadsheet has merged cells. My doctor advised against it.', 'I exported everything. I mean my feelings. To a file.'],
    ['petra', 'Petra', 'Literature scout', 1, 350, 2, ['1.1', '1.2', '1.4'], 'I read the supplement. Somebody has to.', 'I found an earlier company like yours. On page nine of a bankruptcy.', 'I knew it. It was in the footnotes.'],
    ['ozan', 'Ozan', 'Patent paralegal', 1, 450, 2, ['1.4', '3.3'], 'Your idea is new. I checked until 1911.', 'My previous employer claims to have invented me.', 'I will be reading the claims of this conversation.'],
    ['mia', 'Mia', 'Intern, second year', 1, 100, 1, ['1.1', '2.4'], 'They said it would be three months. That was in spring.', 'I have an unpaid offer with a better view.', 'Does this mean I am finally not an intern?'],
    ['hiro', 'Hiro', 'Assay scientist', 2, 900, 4, ['2.1', '2.2', '2.4'], 'It glows when it works. It also glows when it does not.', 'I only work with labs that own a second pipette.', 'Turn off the plate reader. It gets lonely. So do I.'],
    ['sasha', 'Sasha', 'Medicinal chemist', 2, 1200, 4, ['2.3', '2.5', '3.1'], 'I can make it. I can’t make it smell good.', 'You called a molecule “cute.” We are done here.', 'Fine. But the flask in the sink is not a vase.'],
    ['ines', 'Inés', 'Cell biologist', 2, 1000, 4, ['1.5', '2.1', '2.4', '3.2'], 'I feed the cells on Sundays. They know my voice.', 'Your cells look unhappy. I do not want to know why.', 'And the cells? Who tells the cells?'],
    ['kofi', 'Kofi', 'Computational chemist', 2, 1500, 5, ['2.2', '2.3', '2.5'], 'It fits perfectly. In the computer.', 'My simulation of us ended after eight minutes.', 'In 40% of my models you regret this.'],
    ['bea', 'Bea', 'Lab manager', 2, 600, 3, ['2.1', '2.2', '3.2'], 'I ordered gloves. In your size. I guessed.', 'You store pizza at minus 80. I will not discuss it.', 'I am leaving. The gloves are also leaving.'],
    ['luca', 'Luca', 'Protein scientist', 2, 1100, 4, ['2.1', '2.3', '3.1'], 'My protein is folded. My laundry is not.', 'Your centrifuge hums in B flat. I have an ear.', 'I am unfolding. Slowly. In front of everybody.'],
    ['noor', 'Noor', 'Pharmacologist', 2, 1600, 5, ['2.4', '3.1', '3.2'], 'Every curve is beautiful until somebody repeats it.', 'I plotted your cash against time. It was steep.', 'Then I take my curve and go.'],
    ['greta', 'Greta', 'Animal scientist', 3, 1100, 4, ['3.2', '4.1', '4.2'], 'The mice are fine. They asked about you.', 'I introduced your plan to the mice. They voted.', 'The mice will be told that you travel a lot.'],
    ['ravi', 'Ravi', 'Formulation scientist', 3, 1300, 4, ['3.1', '3.3', '5.2'], 'It dissolves. That took me four years.', 'You want a pill the size of a pill. Dreamer.', 'I am not crying. I am slowly releasing.'],
    ['olga', 'Olga', 'Patent counsel', 3, 2400, 5, ['3.3', '9.3'], 'Say nothing. Now sign here.', 'I represent the person who had this idea first.', 'I wrote your contract. Read clause nine again.'],
    ['theo', 'Theo', 'Business development', 3, 1400, 3, ['3.3', '9.3', '10.3'], 'I had lunch with everybody. Twice.', 'Another company bought me a better lunch.', 'Let us stay in touch. I say that to everybody.'],
    ['yuki', 'Yuki', 'Metabolism scientist', 3, 1500, 5, ['3.1', '4.1', '4.3'], 'I know where it goes. You will not like where it goes.', 'I passed on your company. So did my liver.', 'I will be out of your system in six half-lives.'],
    ['anton', 'Anton', 'Process chemist', 3, 1600, 5, ['3.1', '5.1', '5.2'], 'You made a gram. I need a bucket.', 'Your yield is 4%. My enthusiasm is similar.', 'I scale up. You scale down. I see.'],
    ['salome', 'Salome', 'Quality manager', 4, 1500, 5, ['4.3', '5.2', '5.3', '10.2'], 'If it is not written down, it did not happen.', 'I asked for your records. You showed me a whiteboard photo.', 'Please write down why. Sign it. Date it. Again, in blue.'],
    ['ike', 'Ike', 'Pathologist', 4, 2200, 5, ['4.2', '4.3'], 'I look at small things and frown.', 'I looked at your company under the microscope. Sorry.', 'I have seen this tissue before. It is called regret.'],
    ['wanda', 'Wanda', 'Study director', 4, 1700, 5, ['4.1', '4.2', '4.3'], 'Day 28 is day 28. Not day 27.', 'You said “roughly 28 days.” I hung up.', 'My last day will be day 28. Not day 27.'],
    ['caspar', 'Caspar', 'Supply planner', 4, 1000, 4, ['5.1', '5.3', '9.1'], 'It is on a truck. The truck is on a ship.', 'I am delayed at customs. For your entire project.', 'My things will be shipped. Expect them in twelve weeks.'],
    ['linnea', 'Linnea', 'Bioprocess engineer', 4, 1800, 5, ['5.1', '5.2'], 'The tank is happy at 37 degrees. I am happy at 21.', 'You asked if the tank is dishwasher safe.', 'Somebody has to stir. I just want that to be clear.'],
    ['boris', 'Boris', 'Cold chain manager', 4, 900, 3, ['5.3', '7.1', '9.1'], 'Minus 70. No warmer. No jokes.', 'I came to the interview. The room was 22 degrees.', 'That was cold. I respect it.'],
    ['uma', 'Uma', 'Analytical scientist', 4, 1400, 4, ['5.2', '5.3', '8.3'], 'There is a second peak. There is always a second peak.', 'I found an impurity in the offer letter.', 'So I was the second peak.'],
    ['felix', 'Felix', 'Automation engineer', 4, 1900, 5, ['2.2', '4.1', '5.1'], 'I taught the robot to wave. It costs us a day a week.', 'I sent my robot to the interview. It did not like you.', 'The robot waves at you. I did not program that.'],
    ['nadia', 'Nadia', 'Regulatory writer', 6, 1800, 5, ['6.1', '6.3', '10.1'], 'I turn “it works” into eleven pages.', 'Pursuant to section four, no.', 'I will need 90 days to respond to this comment.'],
    ['emil', 'Emil', 'Ethics coordinator', 6, 900, 3, ['6.2', '7.1'], 'Could you explain that to my grandmother? She is here.', 'My grandmother read your consent form. She said no.', 'My grandmother would like a word.'],
    ['carmen', 'Carmen', 'Trial manager', 6, 2000, 6, ['7.1', '8.2', '9.1'], 'I have eleven spreadsheets and one feeling.', 'Your timeline starts yesterday. So did my last three jobs.', 'You are in tab eleven now. Nobody opens tab eleven.'],
    ['jonas', 'Jonas', 'Clinical data manager', 6, 1500, 5, ['7.3', '8.3', '9.3'], 'Patient 14 is minus three years old. I am on it.', 'You typed the offer into the comments field.', 'I will mark myself as lost to follow-up.'],
    ['aisha', 'Aisha', 'Site monitor', 6, 1300, 4, ['7.1', '8.2', '9.1', '9.2'], 'I read other people’s handwriting for a living.', 'I visited your office. I filed eleven findings.', 'I have a train at six anyway. I always have a train at six.'],
    ['piotr', 'Piotr', 'Study nurse', 6, 800, 4, ['7.1', '7.2', '7.3', '8.1'], 'This will hurt a little. I am talking about the paperwork.', 'I felt your pulse in the interview. You should lie down.', 'Drink some water. Both of us.'],
    ['mei', 'Mei', 'Safety officer', 6, 2200, 6, ['7.2', '7.3', '9.2'], 'A headache is a headache until I say so.', 'I would have to report the coffee.', 'I am recording this as an adverse event. Severe. Related.'],
    ['oskar', 'Oskar', 'Trial physician', 7, 3200, 6, ['7.2', '8.1', '8.2'], 'Take two of these and call the ethics board.', 'I took an oath. It covers this.', 'The prognosis for you is guarded.'],
    ['leila', 'Leila', 'Biomarker scientist', 7, 2100, 5, ['7.3', '8.1', '8.3'], 'The marker went up. Or down. Both are exciting.', 'My markers for good judgment stayed low.', 'I had a signal for this. I ignored it as noise.'],
    ['hugo', 'Hugo', 'Statistical programmer', 7, 1700, 5, ['8.3', '9.2', '9.3'], 'It runs. Please do not ask how.', 'Error in line one: you.', 'I leave you 9,000 lines of code. One comment. It says “sorry.”'],
    ['rosa', 'Rosa', 'Patient recruiter', 7, 1200, 5, ['7.1', '8.2', '9.1'], 'I talk to strangers. They join. It is a gift.', 'I recruit people. I recognize the technique.', 'I found 400 people for you. I can’t find words.'],
    ['simon', 'Simon', 'Medical writer', 7, 1600, 5, ['8.3', '9.3', '10.1'], 'The results are “encouraging.” I have 30 other words for that.', 'I am declining with cautious optimism.', 'Further research into this decision is needed.'],
    ['harvard', 'Prof. Whitcombe', 'Harvard professor', 7, 5000, 8, ['8.1', '8.3', '9.2', '9.3'], 'At Harvard we would do it the same way, but at Harvard.', 'I would have to park off campus.', 'I have never been let go. I will write a case study about you.'],
    ['anika', 'Anika', 'Head of clinical operations', 8, 3400, 7, ['8.2', '9.1', '9.2'], 'I have run trials during two volcanoes.', 'I have seen volcanoes better organized.', 'Two volcanoes and now this. I liked the volcanoes.'],
    ['gideon', 'Gideon', 'Country manager', 8, 1800, 5, ['8.2', '9.1'], 'In my country we do it on Fridays. Except this Friday.', 'My country has a holiday. For the rest of the year.', 'In my country this is a sign of respect. I checked. It is not.'],
    ['vera', 'Vera', 'Epidemiologist', 8, 2600, 6, ['8.1', '9.2', '10.3'], 'It spreads. I mean the rumor.', 'I traced the source of your data. It was you.', 'I wash my hands of this. For twenty seconds.'],
    ['dario', 'Dario', 'Market access lead', 8, 2400, 5, ['9.3', '10.3'], 'The price is fine. The people who pay are the problem.', 'I compared you with the standard of care. Not cost-effective.', 'I was worth it. I have a model.'],
    ['tilda', 'Tilda', 'Submission manager', 8, 1900, 6, ['10.1', '10.2'], 'It is 400,000 pages. I know them by first name.', 'Your file is called “final_final_2.” I can’t help you.', 'I will save this conversation as “final.”'],
    ['bruno', 'Bruno', 'Inspection coach', 8, 2300, 6, ['10.2', '5.3', '9.2'], 'Answer the question. Only the question. Stop talking.', 'I asked one question. You are still answering it.', 'No further comments.'],
    ['ximena', 'Ximena', 'Data scientist', 8, 2800, 6, ['8.3', '9.2', '9.3'], 'I trained a model on your meetings. It fell asleep.', 'My model recommended somebody else. I trained it on you.', 'The model saw this coming. It did not want to say anything.']
  ].map(([id, name, type, from, wage, pts, good, line, no, fired], k) => ({ id, name, type, from, wage, pts, face: 107 + k, kind: wage >= 2200 ? 'expert' : 'team', good, line, no, fired, idle: C.idles[k % C.idles.length], joined: C.arrivals[k % C.arrivals.length] })));

  // Where everybody sits once the company has a building: id, name, the line on the wall, who. You sit in the front office.
  C.rooms = [
    ['front', 'Front office', 'The plan is on the wall. It is last year’s plan.', 'you fern mia tomasz theo caspar'],
    ['lab', 'Discovery lab', 'Something is growing. It is meant to.', 'enzo hania weiss obi mo bao petra hiro sasha ines kofi bea luca noor'],
    ['mice', 'Animal studies', 'The mice are on a schedule. So is everybody else.', 'halloran greta yuki ike wanda'],
    ['plant', 'Manufacturing', 'Please do not lean on the tank.', 'ingrid ravi anton salome linnea boris uma felix'],
    ['clinic', 'Clinical trials', 'The waiting room has three chairs and one magazine.', 'zofia moreau lotte emil carmen aisha piotr mei oskar rosa anika gideon'],
    ['data', 'Data and statistics', 'Nobody here may tell you how it is going.', 'priya dev jonas leila hugo harvard vera ximena'],
    ['legal', 'Regulatory and legal', 'Quiet, please. Somebody is reading.', 'gwen ozan olga nadia simon dario tilda bruno']
  ].map(([id, name, line, who]) => ({ id, name, line, who: who.split(' ') }));

  // Datasets, technology and firms: hired for one step, all of them to cut the risk.
  C.crew.push(...[
    ['atlas', 'The Cell Atlas', 'Dataset, 60 million cells', 2, 'book', 'Cells', ['2.1', '2.2'], 'Shows which cells carry your target, and which ones should not', 'You are here. So are 60 million others.', 'The Human Cell Atlas is a real project. It maps which genes are active in which cells of the body.'],
    ['again', 'Once More, Please', 'Lab that repeats experiments', 1, 'papers', 'Again', ['1.5', '2.4', '2.5'], 'Repeats your key experiment without knowing what you hope for', 'We got something else. Twice.', 'In 2012 one company reported that it could confirm only 6 of 53 landmark cancer studies.'],
    ['frost', 'The Cold Look', 'Cryo microscope, by the day', 2, 'scope', 'Cryo', ['2.3', '3.1'], 'Shows how your drug sits in its target, almost atom by atom', 'It fits. Your slide showed it upside down.', 'Cryo-electron microscopy takes pictures of frozen proteins. Its developers won the Nobel Prize in 2017.'],
    ['regrets', 'The Library of Regrets', 'Dataset of failed drugs', 3, 'folder', 'Regrets', ['3.1', '4.2', '4.3'], 'Compares your molecule with the ones that hurt somebody', 'Shelf nine looks a lot like you.', 'The FDA keeps a public list of drugs, ranked by how much they can harm the liver.'],
    ['nose', 'The Nosy Sensor', 'Technology, sits in the tank', 4, 'bell', 'Sensor', ['5.1', '5.2', '5.3'], 'Checks every batch while it is made, not after', 'Something changed. Was that you?', 'Agencies encourage makers to measure quality during production and not only at the end.'],
    ['registry', 'Everybody Before You', 'Patient registry', 6, 'people', 'Registry', ['6.1', '8.1', '9.1'], 'Shows how the disease goes without a new drug', 'We remember every patient. Mostly by postcode.', 'Registries show the natural course of a disease. Companies use them to plan how long a trial must run.'],
    ['rehearsal', 'Dress Rehearsal', 'Pretend agency meeting', 6, 'horn', 'Rehearsal', ['6.3', '9.3', '10.2'], 'Asks you every hard question before the agency does', 'We have one question. It has nine parts.', 'Companies often rehearse a meeting with an agency in front of former reviewers.'],
    ['wrist', 'Watches for Everyone', 'Sensors that patients wear', 7, 'clock', 'Watches', ['7.2', '8.2'], 'Measures patients at home, day and night', 'Patient 9 slept well. Patient 9 was in a meeting.', 'The European agency accepts a sensor worn on the ankle to measure walking in Duchenne disease.'],
    ['board', 'The Quiet Table', 'Independent safety board', 8, 'lock', 'Board', ['8.3', '9.2'], 'Looks at the results while the trial runs, and tells you nothing', 'We can’t say. We also can’t say why.', 'An independent board may see the results early. It can stop a trial to protect the patients.'],
    ['opinions', 'Eight Second Opinions', 'Panel of doctors and lawyers', 1, 'chat', 'Panel', ['1.3', '1.4', '1.5'], 'Eight people who owe you nothing read your plan', 'We agree on one thing. It is lunch.', 'Drug companies pay doctors for advice. In the US these payments are public, name by name.', true],
    ['worst', 'Worst Case Labs', 'Lab that looks for trouble', 2, 'glass', 'Trouble', ['2.1', '2.2', '2.3', '2.4', '2.5', '3.1', '3.2'], 'Tests your molecule on everything it should leave alone', 'Good news. It also works on the heart.', 'In 2012 four large drug companies published a list of 44 proteins that a new drug should better not touch.', true],
    ['braces', 'Belt and Braces', 'Inspectors for hire', 3, 'check', 'Inspectors', ['3.3', '4.2', '5.1', '5.2', '5.3', '6.1', '6.2', '6.3', '9.3', '10.1', '10.2'], 'They inspect you before somebody with a badge does', 'We found nothing. We will come back.', 'Companies often pay for a practice inspection before the real one.', true],
    ['eyes', 'Four Hundred Eyes', 'Trial monitoring firm', 7, 'eye', 'Monitors', ['7.1', '7.2', '7.3', '8.1', '8.2', '8.3', '9.1', '9.2'], 'Reads the data every day and calls when a number looks too nice', 'Nobody has a blood pressure of exactly 120 forty times.', 'The FDA encourages companies to watch trial data centrally, and not only by visiting every hospital.', true]
  ].map(([id, name, type, from, icon, tag, good, does, line, real, firm]) => ({ id, name, type, from, icon, tag, good, does, line, real, ...(firm && { firm }), kind: 'team', aim: 'risk', idle: 'Not here', joined: does + '.', fired: line })));

  // Freelancers: one step, one invoice. Every step offers at least one of them (offers in engine.js).
  C.crew.push(...[
    ['russ', 'Russ Hour', 'Freelancer, already late for the next job', 1, 65, 'time', ['1.3', '2.2', '3.1', '6.1', '8.1'], 'I am here. I am almost gone. What is it?', 'He started before you said yes.'],
    ['paige', 'Paige Turner', 'Freelance reader, finishes your pile', 1, 83, 'time', ['1.4', '3.3', '6.1', '10.1', '10.3'], 'I read it on the stairs. It gets better on page 90.', 'She has read your contract, your mail and the back of your mug.'],
    ['pete', 'Pete Ridish', 'Freelancer, sleeps in the lab', 1, 63, 'time', ['1.5', '2.1', '2.3', '2.4'], 'Do not open that one. That one is my lunch.', 'He brought his own pillow. It has a lid.'],
    ['owl', 'Owlbert', 'Freelancer, nights only', 2, 27, 'time', ['2.2', '2.5', '4.3', '6.3', '8.3', '9.2'], 'Who? No, really. Who ordered this?', 'He starts when you leave. The mice have asked for a different arrangement.'],
    ['justin', 'Justin Time', 'Freelancer, arrives at the last second', 2, 82, 'time', ['2.3', '2.5', '3.1', '5.3', '9.1', '10.2'], 'Never late. Never early. Never relaxing.', 'He came through the door as it closed. He always does.'],
    ['hedge', 'Hedda Hogg', 'Freelance animal keeper, slightly biased', 3, 73, 'time', ['3.2', '4.1', '4.2'], 'The mice trust me. The gloves do not.', 'She introduced herself to every cage. Three asked for her number.'],
    ['bill', 'Bill Able', 'Freelancer, charges for blinking', 5, 58, 'time', ['5.1', '6.2', '6.3', '10.2', '10.3'], 'That was a good question. It was also an hour.', 'He has invoiced you for finding the entrance.'],
    ['cole', 'Cole Storage', 'Freelancer, owns eleven freezers', 5, 59, 'time', ['5.1', '5.2', '5.3', '7.2'], 'I keep my drinks at minus 80. I keep my jokes there too.', 'He shook your hand. Your hand is now stable for two years.'],
    ['dee', 'Dee Tour', 'Freelance driver, knows a shortcut', 7, 80, 'time', ['7.1', '8.2', '9.1', '9.2'], 'We save nine minutes. Please do not look out of the window.', 'She picked up all the volunteers. One of them was just waiting for a bus.'],
    ['twice', 'Sam and Sam', 'Two freelancers, one invoice', 7, 69, 'time', ['7.1', '7.3', '8.1', '8.2'], 'We finish each other’s. That is the service.', 'You hired one. Nobody can say which.'],
    ['ella', 'Ella Phant', 'Freelancer, never forgets a number', 7, 77, 'time', ['7.3', '8.3', '9.3', '10.1'], 'Patient 212, Tuesday, 14:06. He sneezed.', 'She remembered your password. You never told her.'],
    ['polly', 'Polly Graph', 'Freelance lie detector', 1, 79, 'risk', ['1.5', '2.2', '5.1', '7.2'], 'You said “promising.” I heard you blink.', 'She repeated your best result. In your voice. It sounded worse.'],
    ['otto', 'Dr Otto Doubt', 'Freelancer, believes nothing', 2, 9, 'risk', ['2.1', '2.3', '2.4', '2.5', '3.1', '4.3', '8.3', '9.2'], 'Very nice. Now show me the ones you left out.', 'He asked if this is really the office. He would like to see proof.'],
    ['hugh', 'Hugh Midity', 'Freelance inspector, not in a hurry', 5, 66, 'risk', ['5.2', '5.3', '10.2'], 'I will look at every vial. Bring a chair.', 'He is on his way to your desk. He should be there by Thursday.'],
    ['penny', 'Penny Comma', 'Freelance editor, one pen, all red', 6, 13, 'risk', ['6.1', '6.3', '9.3'], 'You wrote “safe.” Did you mean “safe so far”?', 'She corrected her own contract before she signed it.'],
    ['sid', 'Dr Sid Effect', 'Freelancer, asks everybody how they feel', 7, 14, 'risk', ['7.2', '7.3', '8.1', '8.2', '9.1'], 'A headache? Tell me everything. Start with breakfast.', 'He asked the whole office about their sleep. He has a table now.']
  ].map(([id, name, type, from, face, aim, good, line, joined]) => ({ id, name, type, from, face, aim, good, line, joined, kind: 'team', fx: [1, -1], idle: 'Working for somebody else', fired: line })));

  // Firms and machines work on one task at a time.
  // A firm is never shown as a person. The face is only for the one who calls when something goes wrong.
  for (const [id, icon] of Object.entries({ sen: 'scope', jan: 'flask', wells: 'dish', whisker: 'mouse', bucket: 'factory', globalish: 'map', value: 'tag' })) Object.assign(m[id], { firm: true, icon });
  for (const id of ['whisker', 'value']) m[id].aim = 'risk';
  C.crew.splice(C.crew.indexOf(m.agi), 1); on('lin', { name: 'Dr Nina Minutes', type: 'Freelance doctor, free between two patients' }); on('marta', { name: 'Marta Fineprint', type: 'Freelance lawyer, reads footnotes for fun' }); on('pilar', { name: 'Pilar Cheesewright', type: 'Freelance mouse whisperer' }); on('agnes', { name: 'Sister Agnes Nightly', type: 'Freelance nurse, notices everything' }); on('violet', { name: 'Dame Violet Nope', type: 'Freelancer, used to say no for a living' });
  // What each of them does for the step, in plain words. The jokes stand next to it, never instead of it.
  for (const [id, does] of Object.entries({
    lin: 'Reads your plan as a doctor and marks what no patient would do',
    marta: 'Looks for the sentence that could cost you the patent',
    sen: 'His students run your experiment on the university’s machines',
    jan: 'Runs your experiments in its own labs, by the hundred',
    wells: 'Tests thousands of molecules at once, in very small wells',
    pilar: 'Keeps the animals calm, so that the numbers mean something',
    whisker: 'Runs the animal safety studies by the rules agencies ask for',
    bucket: 'Makes your drug in tanks that already run',
    agnes: 'Watches the volunteers and writes down what others miss',
    globalish: 'Opens hospitals and visits them for you',
    violet: 'Reads your file the way the agency will',
    value: 'Works out a price that insurers can live with',
    kevin: 'Reads, sorts and drafts while you sleep',
    gary: 'Does the paperwork and checks it twice',
    brenda: 'Writes the first version of every document',
    summa: 'Turns 400 pages into one you can use',
    oracle9: 'Does all the small tasks at the same time',
    russ: 'Makes the calls and appointments you keep putting off',
    paige: 'Reads everything there is and marks the pages that matter',
    pete: 'Runs experiments day and night, so nothing has to wait',
    owl: 'Carries on with the work while everybody sleeps',
    justin: 'Takes over whatever would be late',
    hedge: 'Feeds and weighs the animals, so your team can measure',
    bill: 'Fills in the forms and sends them off',
    cole: 'Has cold storage free today, not in three weeks',
    dee: 'Drives samples and volunteers where they need to be',
    twice: 'Two people do the work of one, at the same time',
    ella: 'Checks the data by heart, without looking anything up',
    polly: 'Asks everybody how sure they really are of the result',
    otto: 'Tries to prove you wrong before somebody else does',
    hugh: 'Looks at every batch before it leaves the building',
    penny: 'Finds every claim that you can’t prove',
    sid: 'Asks patients about side effects nobody has mentioned'
  })) { const x = m[id] || C.crew.find(c => c.id === id); x.does = does; }
})(typeof module !== 'undefined' ? require('./content.js') : CONTENT);
