// The instruction card of every small game, shown over the lower half of the field before it starts (games.js, api.card).
//   do    what the player does, a verb first, at most 24 characters. It stays at the top of the screen while they play.
//   rows  two or three lines: [kind, picture, text]. kind is a gesture (tap, drag, hold, swipe) or y = right, n = wrong, i = a fact.
//         The picture is the very thing the player will see in the game.
//   win   what three stars take. Keep it in step with the game's own rule. Left out where knowing it would give the answer away.
// Plain instructions only. The jokes wait until the game is over. app/scenes.js checks the lengths.
const HOWTO = (() => {
  const INK = '#172e47', I = n => () => Art.icon(n, 36), F = i => () => Stage.face(i, 42), W = l => () => Art.walker(l, 46, 1);
  const chip = (t, c = '#ffffff', cls = '') => () => `<i class="hs ${cls}" style="--c:${c}">${t}</i>`, dot = c => chip('', c, 'o'), bar = c => chip('', c, 'b');
  const cell = small => () => `<i class="hs o" style="--c:radial-gradient(circle at 58% 58%,#c14c7a 0 27%,#ff9ec2 29%);${small ? 'scale:.6' : ''}"></i>`;
  const vial = (k, w = 44) => `<svg viewBox="0 0 30 52" width="${w}" height="${w * 1.73}" ${k === 'down' ? 'style="transform:rotate(180deg)"' : ''}><rect x="8" y="2" width="14" height="8" fill="#f4573f" stroke="${INK}" stroke-width="2"/><path d="M9 10h12v6l5 6v26H4V22l5-6z" fill="#eafaff" stroke="${INK}" stroke-width="2"/>${k === 'empty' ? '' : '<path d="M5 30h20v17H5z" fill="#ffcf47"/>'}<rect x="7" y="33" width="16" height="9" fill="#fff" stroke="${INK}"/>${k === 'crack' ? `<path d="M10 16l5 7-5 6 6 7-4 8" fill="none" stroke="${INK}" stroke-width="2.5"/>` : ''}</svg>`;
  const beat = (c, wild) => () => `<svg viewBox="0 0 48 34" width="48" height="34"><rect width="48" height="34" rx="6" fill="#0f1f33"/><path d="${wild === 2 ? 'M4 18H44' : wild ? 'M4 20l4-12 4 18 5-20 4 22 5-18 4 14 5-20 4 18 5-8' : 'M4 20h12l3-12 4 18 3-6h18'}" fill="none" stroke="${c}" stroke-width="2.5"/></svg>`;
  const twins = [{ s: 0, h: 5, t: 1 }, { s: 0, h: 1, t: 1 }];
  const T = {
    torch: { do: 'Find 9 folders', win: 'find 8 folders', rows: [['drag', null, 'Move your finger. The light follows it.'], ['y', I('folder'), 'Hold the light on a folder to open it.']] },
    dates: { do: 'Ask 7 questions', rows: [['tap', chip('?', '#dbd1ff'), 'Tap a “?” to ask that disease that question.'], ['i', chip('7'), 'You have 7 questions for 12 boxes. Afterwards you choose one disease.']] },
    listen: { do: 'Catch medical problems', win: 'miss 1 at most, tap no small talk', rows: [['y', I('pill'), 'Tap every sentence about a problem a drug could fix.'], ['n', I('cup'), 'Let small talk float by.']] },
    claims: { do: 'Dodge the red bars', win: 'touch no bar', rows: [['drag', I('pill'), 'Slide your finger left and right to move the pill.'], ['y', chip('↕', '#e8f6f4'), 'Go through the gaps.'], ['n', bar('#cf3a22'), 'Do not touch the red bars.']] },
    pipette: { do: 'Fill to the red line', win: 'stop very close to the line', rows: [['hold', null, 'Hold the button. The tube fills up.'], ['y', bar('#f4573f'), 'Let go when the liquid reaches the red line. Do it 5 times.']] },
    twins: { do: 'Find 4 people twice', win: '1 mistake at most', rows: [['tap', W(twins[0]), 'Tap a person on the right who is also on the left.'], ['n', W(twins[1]), 'Hair, face and shirt must all match. Similar is wrong.']] },
    stamp: { do: 'Stamp the copies', win: 'no mistake', rows: [['tap', I('papers'), 'Tap a paper to see where its samples come from.'], ['y', chip('×2', '#ffd9d2'), 'Same source as another? Tap it a second time to stamp it. Keep one paper per source.']] },
    mark: { do: 'Mark claims about you', win: 'mark those and no others', rows: [['i', I('papers'), 'Read your plan at the top.'], ['tap', chip('', '#ffe45c', 'b'), 'Mark every claim that covers your target or your disease. Then press Send.']] },
    pitch: { do: 'Talk when they listen', rows: [['tap', bar('#66e8a7'), 'Press “Say it” while the white marker is in the green part. 3 times.'], ['i', chip('?'), 'Then answer one question.']] },
    badges: { do: 'Remember who is who', win: 'all 3 right', rows: [['i', W({ s: 1, h: 0, t: 3, long: 1 }), 'Look at four people and their jobs.'], ['tap', chip('?'), 'The badges turn dark. Tap the person you are asked for. 3 rounds.']] },
    swipe: { do: 'Keep or shred 5 CVs', win: 'no wrong decision', rows: [['swipe', null, 'Swipe right to keep, left to shred. The buttons do the same.'], ['y', I('letter'), 'Read the reference at the bottom. It is more honest than the CV.']] },
    legal: { do: 'Fix the red words', win: 'fix all, answer 4 people, no bot', rows: [['tap', bar('#ffb5a9'), 'Tap a red word to change it.'], ['y', I('check'), 'Go on until the post says only what is true. Then press Publish.']] },
    legal2: { do: 'Answer the real people', rows: [['y', F(12), 'Tap messages from people with a real question.'], ['n', F(18), 'Leave the bots. They sell something or shout.']] },
    impostor: { do: 'Find the odd cell', win: 'find 3, no wrong tap', rows: [['i', cell(1), 'The switch goes on and off. The cells shrink and grow with it.'], ['tap', cell(), 'Tap the one cell that does something else. 3 rounds.']] },
    plates: { do: 'Tap the green wells', win: 'all 8, no dust', rows: [['y', dot('#3ddc7b'), 'Tap wells that glow green without a break.'], ['n', () => '<i class="hs o w dust" style="--c:#fff6de"></i>', 'Leave wells that blink. That is dust.']] },
    lock: { do: 'Make the piece fit', win: '5 pieces, no wrong try', rows: [['tap', chip('↻', '#ffcf47'), 'Press Turn until the lower edge of the yellow piece fits the green pocket.'], ['y', I('lock'), 'Then press Dock. 5 pieces.']] },
    repeat: { do: 'Repeat the steps', win: 'all 4 rounds, no mistake', rows: [['i', I('scope'), 'Watch which buttons light up.'], ['tap', chip('1 2 3', '#bce6ff'), 'Then tap them in the same order. Every round adds one step.']] },
    balance: { do: 'Keep the pill centered', win: 'centered 75% of the time', rows: [['i', I('pill'), 'The pill rolls to one side. Bring it back to the middle.'], ['tap', chip('◀ ▶', '#a8e7d4'), 'Tap the left half to push it left, the right half to push it right.']] },
    sliders: { do: 'Get 3 needles in green', win: 'done in 32 seconds', rows: [['drag', null, 'Move the three sliders. Each one also moves another needle.'], ['y', bar('#4cc38a'), 'Hold all three needles in the green parts. 3 times.']] },
    shells: { do: 'Follow the pill mouse', win: '3 of 3', rows: [['i', I('pill'), 'One mouse got the pill. Remember its box.'], ['tap', bar('#c98a52'), 'The boxes swap places. Then tap the box with that mouse. 3 rounds.']] },
    runner: { do: 'Jump over the boxes', win: 'trip over nothing', rows: [['tap', null, 'Tap anywhere to jump.'], ['n', chip('Lunch'), 'Do not run into the white boxes.']] },
    slides: { do: 'Find 5 differences', win: '1 wrong tap at most', rows: [['i', I('scope'), 'Compare the two pictures.'], ['tap', cell(), 'Tap 5 cells in the lower picture that look different.']] },
    wires: { do: 'Follow the gray wire', win: '4 of 4', rows: [['i', chip('!', '#ff7259'), 'Start at the red box and follow its gray wire down.'], ['tap', chip('A'), 'Tap the box where it ends. 4 rounds.']] },
    corridor: { do: 'Stay in the green', win: 'inside 85% of the time', rows: [['hold', I('pill'), 'Hold to go up. Let go to go down.'], ['y', bar('#a1edc6'), 'Stay in the green, between too much and too little.']] },
    conveyor: { do: 'Tap the bad vials', win: '1 mistake at most', rows: [['y', () => ['empty', 'crack', 'down'].map(k => vial(k, 19)).join(''), 'Tap vials that are empty, cracked or upside down.'], ['n', () => vial('ok', 21), 'Leave the good ones.']] },
    cold: { do: 'Close the open doors', win: 'no fridge gets warm', rows: [['tap', chip('', 'repeating-linear-gradient(#8fe3ff 0 10px,#fff 10px 13px)'), 'Tap a fridge as soon as its door opens.'], ['n', chip('8°', '#ff7259'), 'Above 8° it is too warm.']] },
    pallets: { do: 'Stack 8 crates', win: 'stay wide to the top', rows: [['tap', chip('', '#ffcf47', 'b'), 'Tap to drop the moving crate.'], ['y', I('check'), 'Drop it exactly on top. Whatever hangs over is cut off.']] },
    sort: { do: 'Sort 12 papers', win: 'all 12, no mistake', rows: [['i', I('papers'), 'Read the title of the paper.'], ['tap', I('folder'), 'Tap the folder it belongs in: Factory, Animals or People.']] },
    door: { do: 'Check who may join', win: 'check 10 people, no mistake', rows: [['i', I('badge'), 'Compare each badge with the three rules at the top.'], ['y', chip('✓', '#a1edc6'), 'All three fit: press “Come in.”'], ['n', chip('✕', '#ffb3a8'), 'One does not fit: press “Not today.”']] },
    words: { do: 'Build the answer', win: '3 answers, 2 mistakes at most', rows: [['i', chip('“?”'), 'Read the question at the top.'], ['tap', chip('We', '#ffcf47'), 'Tap the words in the right order to answer it.']] },
    memory: { do: 'Find 6 pairs', win: '10 tries or fewer', rows: [['i', I('star'), 'All cards show their picture for a moment. Remember them.'], ['tap', () => Art.icon('flask', 28) + Art.icon('flask', 28), 'Turn over two cards with the same picture.']] },
    climb: { do: 'Tap doses, small to big', win: '3 rounds, no mistake', rows: [['tap', chip('10 µg'), 'Start with the smallest dose, then the next one up.'], ['i', chip('µg<br>mg'), '1,000 µg = 1 mg. 1,000 mg = 1 g.']] },
    monitor: { do: 'Catch wild heartbeats', win: '1 mistake at most', rows: [['y', beat('#ff7a5e', 1), 'Tap a bed when its line turns red and wild.'], ['n', beat('#7dff9a', 2), 'Leave a flat line with “No signal.” That is a loose cable.']] },
    tune: { do: 'Find 4 clear pictures', win: 'done in 30 seconds', rows: [['drag', null, 'Move the dial slowly.'], ['y', F(14), 'Stop where the picture is clear and wait a moment. 4 times.']] },
    arms: { do: 'Tap on the yellow line', win: '85% on time', rows: [['i', I('pill'), 'Pills fall in two lanes.'], ['tap', bar('#ffcf47'), 'Tap the lane at the moment its pill is on the yellow line.']] },
    noise: { do: 'Which group is higher?', win: '6 of 6', rows: [['i', () => ['#8fc7ff', '#c9b6ff'].map(c => `<i class="hs o" style="--c:${c};width:22px;height:22px"></i>`).join(''), 'Every dot is a patient. Higher is better.'], ['tap', chip('A B'), 'Tap the group that is higher as a whole, or “No difference.” 6 rounds.']] },
    route: { do: 'Drive to 6 hospitals', win: '2 maps in 32 seconds', rows: [['drag', I('truck'), 'Pull the truck from square to square. Visit every hospital.'], ['n', I('papers'), 'Stacks of paper block the road. Pull back to undo.']] },
    peek: { do: 'Carry 3 boxes unseen', win: 'never get caught', rows: [['hold', bar('#d9a45a'), 'Hold to carry the box to the vault.'], ['n', F(9), 'Let go when the investor says “Hm.” They are about to look.']] },
    defend: { do: 'Block the questions', win: 'lose no word', rows: [['drag', bar('#ffcf47'), 'Slide the yellow bar under the falling questions.'], ['n', chip('Why?', '#ff9a85'), 'A question that gets through takes a word from your claim.']] },
    pages: { do: 'Catch the missing page', win: 'find 4, no false alarm', rows: [['i', chip('681<br>682'), 'Watch the page numbers count up.'], ['tap', chip('684', '#ffb8a6'), 'Press Stop when a number is skipped, like 681, 682, 684.']] },
    sums: { do: 'Find the wrong sum', win: '5 of 5, no wrong tap', rows: [['i', chip('3+4<br>=7'), 'In each row the first two numbers add up to the third.'], ['tap', chip('3+4<br>=8', '#ffb3a8'), 'Tap the one row that is wrong. 5 tables.']] },
    price: { do: 'Find the right price', win: '4 offers or fewer', rows: [['drag', I('coin'), 'Set a price with the slider and press Offer.'], ['i', F(49), 'Listen: too high or too low? You have 6 offers.']] },
    report: { do: 'Find the key line', win: 'right the first time', rows: [['tap', chip('', '#ffe45c', 'b'), 'Read the report. Tap the one line that decides the matter.'], ['i', chip('?'), 'Then choose what it means.']] }
  };
  return Object.assign(T, { vial });
})();
if (typeof module !== 'undefined') module.exports = HOWTO;
