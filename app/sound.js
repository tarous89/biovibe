// Every sound in the game. They are made in code the moment they play, so there are no files to load.
// tone: a pitch that slides from f0 to f1. hiss: filtered noise, for paper, stamps and drums. t is the start in seconds.
const Sound = (() => {
  const make = (c, out, t0, level = 1) => {
    const gain = (t, d, v, soft) => { v *= level; const g = c.createGain(); g.gain.setValueAtTime(soft ? 0.0001 : v, t); if (soft) g.gain.linearRampToValueAtTime(v, t + soft); g.gain.exponentialRampToValueAtTime(0.0001, t + d); g.connect(out); return g; };
    const tone = (type, t, f0, f1, d, v = .05, soft = 0) => { t += t0; const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d); o.connect(gain(t, d, v, soft)); o.start(t); o.stop(t + d + .02); return o; };
    const hiss = (t, d, v, kind, f0, f1 = f0, q = 1, soft = 0) => { t += t0; const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = noise(c); s.loop = true; f.type = kind; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); s.connect(f).connect(gain(t, d, v, soft)); s.start(t, (t * 7) % .5); s.stop(t + d + .02); };
    return { tone, hiss, run: (notes, gap = .09, d = .12, v = .035, type = 'square', t = 0) => notes.forEach((f, i) => f && tone(type, t + i * gap, f, f, d, v)) };
  };
  const saved = new WeakMap(), noise = c => { let b = saved.get(c); if (!b) { b = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = b.getChannelData(0); let x = 1; for (let i = 0; i < d.length; i++) { x = x * 16807 % 2147483647; d[i] = x / 1073741824 - 1; } saved.set(c, b); } return b; };
  const thump = (k, t, v = .3) => { k.tone('triangle', t, 260, 70, .13, v); k.hiss(t, .06, v * .5, 'lowpass', 2400, 500); };
  const LIST = {
    // The lab
    drop: k => { k.tone('sine', 0, 480, 1500, .08, .2); k.tone('sine', .1, 900, 1900, .06, .12); },
    bubble: k => [420, 610, 500, 760, 560, 880, 700].forEach((f, i) => k.tone('sine', i * .075 + (i % 3) * .015, f, f * 1.7, .07, .12)),
    spin: k => { k.tone('sawtooth', 0, 90, 520, .5, .035, .1); k.hiss(0, .75, .09, 'bandpass', 300, 2600, 3, .3); k.tone('square', .72, 1568, 1568, .1, .03); k.tone('square', .86, 1568, 1568, .16, .03); },
    // The office
    stamp: k => { thump(k, 0, .4); k.hiss(.13, .07, .05, 'highpass', 3000); },
    paper: k => { k.hiss(0, .1, .15, 'bandpass', 2600, 5200, .8, .03); k.hiss(.12, .13, .18, 'bandpass', 5200, 2200, .8, .03); },
    type: k => [0, .07, .15, .2, .29].forEach((t, i) => { k.hiss(t, .03, .5, 'bandpass', 1900 + i % 3 * 500, 1900, 2); k.tone('square', t, 190 + i % 2 * 40, 120, .025, .06); }),
    buzz: k => [0, .3].forEach(t => { for (let i = 0; i < 6; i++) k.tone('square', t + i * .035, 165, 150, .034, .08); }),
    shred: k => { for (let i = 0; i < 11; i++) k.hiss(i * .032, .03, .36, 'bandpass', 1500 + i % 2 * 900, 1200, 1.5); k.tone('sawtooth', 0, 130, 85, .37, .08, .02); },
    hello: k => k.run([659, 523], .17, .32, .13, 'triangle'),
    door: k => { k.tone('sawtooth', 0, 210, 330, .22, .018, .08); thump(k, .26, .2); },
    // Money
    coin: k => { k.tone('square', 0, 988, 988, .07, .035); k.tone('square', .07, 1319, 1319, .26, .035); },
    register: k => { k.hiss(0, .04, .22, 'bandpass', 2600, 1800, 1.5); k.hiss(.08, .07, .16, 'bandpass', 1500, 900, 1.5); k.run([1568, 2093], 0, .5, .055, 'triangle', .17); k.tone('square', .17, 2093, 2093, .3, .018); for (let i = 0; i < 5; i++) k.tone('square', .36 + i * .055, 1319 + i % 2 * 440, 1319 + i % 2 * 440, .05, .018); },
    broke: k => { [1319, 1175, 1047, 880, 784, 659, 523].forEach((f, i) => k.tone('square', i * (.07 + i * .012), f, f * .94, .07, .035)); k.tone('triangle', 1.12, 220, 215, .09, .12); k.tone('triangle', 1.3, 165, 82, .4, .16); },
    // Choices and news
    yes: k => { k.tone('square', 0, 660, 660, .07, .03); k.tone('square', .07, 990, 990, .14, .03); },
    no: k => { k.tone('square', 0, 200, 150, .1, .04); k.tone('square', .11, 160, 110, .15, .04); },
    up: k => k.run([523, 659, 784], .06, .12, .035),
    down: k => k.run([392, 330, 262], .08, .13, .035),
    danger: k => [0, .13].forEach(t => k.tone('sawtooth', t, 233, 220, .11, .07)),
    safe: k => k.run([784, 1175], .08, .2, .09, 'sine'),
    setback: k => { k.run([330, 311, 262], .14, .2, .045); k.tone('triangle', .42, 131, 98, .4, .14); },
    crash: k => { k.hiss(0, .5, .45, 'lowpass', 3800, 180); k.tone('sawtooth', 0, 320, 60, .5, .07); [.28, .4, .49, .55].forEach((t, i) => k.tone('triangle', t, 900 - i * 140, 500, .05, .13)); },
    caught: k => { for (let i = 0; i < 3; i++) { k.tone('square', i * .3, 520, 780, .15, .035, .01); k.tone('square', i * .3 + .15, 780, 520, .15, .035, .01); } },
    // The big moments
    envelope: k => { k.hiss(0, .22, .32, 'bandpass', 1400, 6000, 1.2, .05); for (let i = 0; i < 17; i++) k.hiss(.25 + i * .038, .05, .12 + i * .03, 'bandpass', 900 + i % 2 * 160, 600, .9); },
    done: k => { thump(k, 0, .3); k.run([523, 659, 784], .08, .14, .035, 'square', .12); },
    badge: k => { k.run([1047, 1319, 1568, 2093], .055, .2, .07, 'triangle'); k.tone('sine', .24, 3136, 3136, .4, .03); },
    clear: k => { k.run([392, 523, 659, 784, 0, 659, 1047], .085, .13, .04); k.run([196, 0, 262, 0, 0, 262], .085, .2, .12, 'triangle'); [523, 659, 1047].forEach(f => k.tone('square', .6, f, f, .4, .018)); },
    fanfare: k => { const chord = (t, d, fs) => fs.forEach(f => { k.tone('square', t, f, f, d, .024); k.tone('triangle', t, f / 2, f / 2, d, .05); });
      chord(0, .12, [523, 659]); chord(.14, .12, [523, 659]); chord(.28, .12, [523, 659]); chord(.42, .4, [659, 784, 1047]); chord(.8, .22, [587, 698, 932]); chord(1.03, .22, [698, 880, 1175]); chord(1.28, 1.3, [784, 1047, 1319]); for (let i = 0; i < 8; i++) k.hiss(1.28 + i * .05, .06, .09, 'highpass', 5000); k.hiss(1.28, .9, .1, 'highpass', 6000); k.run([2093, 2637, 3136, 2637, 3136, 4186], .09, .15, .02, 'square', 1.5); },
    trombone: k => { [[0, 311, 294, .3], [.36, 294, 277, .3], [.72, 277, 262, .3]].forEach(([t, a, b, d]) => { k.tone('sawtooth', t, a, b, d, .06, .04); k.tone('triangle', t, a / 2, b / 2, d, .09, .04); });
      for (let i = 0; i < 9; i++) { const a = 262 - i * 7; k.tone('sawtooth', 1.08 + i * .12, a * 1.03, a * .96, .17, .07 - i * .005, .03); k.tone('triangle', 1.08 + i * .12, a / 2, a / 2.1, .17, .09 - i * .006, .03); } }
  };
  // Evens out how loud they are on a phone speaker, which hardly plays low notes: small sounds quiet, news louder, the ending loudest.
  const LEVEL = { drop: .85, bubble: .63, spin: 1.3, stamp: 2.4, paper: .63, type: .8, buzz: 1.7, hello: .6, door: 1.2, coin: 1.2, register: .6, broke: 2.4, yes: 1.6, no: 2.5, up: 1.3, down: 1.95, danger: 2, safe: .58, setback: 2.1, crash: .85, caught: 1.55, envelope: .9, done: 1.5, badge: .85, clear: 1.65, fanfare: .78, trombone: 2.3 };
  const sound = (name, c, out, t0) => LIST[name](make(c, out, t0, LEVEL[name]));
  // Which card makes which sound. A card with its own key wins over its kind.
  const CARD = { dry: 'broke', moved: 'fanfare', badge: 'badge', clear: 'clear', ending: 'fanfare', folded: 'broke', theranope: 'caught', board: 'buzz', sold: 'register', mishap: 'buzz', medium: 'setback', bad: 'crash', kill: 'trombone', bite: 'caught', job: 'done', pitch: 'coin', round: 'register', windfall: 'up', bought: 'register', grant: 'register', hire: 'hello', left: 'door', fired: 'door', report: 'bubble', network: 'hello', post: 'type', clean: 'stamp', drug: 'bubble', open: 'drop' };
  const card = f => (f.kind === 'ending' && (f.key === 'fired' ? 'trombone' : CARD[f.key])) || (f.key === 'calm' && 'safe') || (f.kind === 'pitch' && !f.good && 'no') || CARD[f.kind] || 'paper';

  let ctx, out;
  // Phones stop the sound when the player opens another app or takes a call. It has to be started again.
  const wake = () => { if (ctx && ctx.state !== 'running' && ctx.state !== 'closed' && !document.hidden) ctx.resume().catch(() => {}); };
  const play = notes => {
    if (document.hidden) return;
    if (!ctx) { ctx = new AudioContext(); out = ctx.createDynamicsCompressor(); out.connect(ctx.destination); }
    wake(); const t = ctx.currentTime + .005; typeof notes[0] === 'string' ? sound(notes[0], ctx, out, t) : make(ctx, out, t).run(notes);
  };
  const listen = () => { for (const e of ['pointerdown', 'pointerup', 'keydown']) addEventListener(e, wake, true); document.addEventListener('visibilitychange', wake); };
  return { play, listen, sound, card, CARD, LIST };
})();
if (typeof module !== 'undefined') module.exports = Sound;
