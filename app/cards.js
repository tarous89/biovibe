// Share pictures. Each one has to be funny without the game around it. Runs in the browser and on the server.
// Six layouts: memo, incident report, obituary, certificate, front page and closet.
const Cards = (() => {
  const ink = '#172e47', red = '#b8322a', paper = '#fff6de', px = '"Jersey 15",monospace', body = '"DM Sans",sans-serif';
  let g, W, H, tall;
  function lines(text, width) {
    const out = []; let line = '';
    for (const w of String(text).split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > width && line) { out.push(line); line = w; } else line = t; }
    return out.concat(line);
  }
  // Text that shrinks until it fits its lines. Returns where the next text starts.
  function text(str, x, y, width, size, o = {}) {
    if (!str) return y; const { font = body, weight = 700, color = ink, gap = 1.26, max = 9, align = 'left' } = o; let ls;
    for (;; size -= 2) { g.font = `${weight} ${size}px ${font}`; ls = lines(str, width); if (ls.length <= max && ls.every(l => g.measureText(l).width <= width + 1) || size < 20) break; }
    g.fillStyle = color; g.textBaseline = 'top'; g.textAlign = align; ls.forEach((l, i) => g.fillText(l, align === 'center' ? x + width / 2 : x, y + i * size * gap)); g.textAlign = 'left'; return y + ls.length * size * gap;
  }
  const big = (str, x, y, w, size, o = {}) => text(str, x, y, w, size, { font: px, weight: 400, gap: .9, max: 3, ...o });
  const box = (c, x, y, w, h, line, lw = 8) => { g.fillStyle = c; g.fillRect(x, y, w, h); if (line) { g.strokeStyle = line; g.lineWidth = lw; g.strokeRect(x, y, w, h); } };
  const photo = (pic, x, y, w, h, up = .62) => { const s = Math.max(w / pic.width, h / pic.height), a = w / s, b = h / s; g.imageSmoothingEnabled = false; g.drawImage(pic, (pic.width - a) / 2, (pic.height - b) * up, a, b, x, y, w, h); };
  const turned = (x, y, r, f) => { g.save(); g.translate(x, y); g.rotate(r); f(); g.restore(); };
  // The lower left corner stays empty, because X writes the title of the link there.
  const sign = (dark, back) => { const t = 'BioVibe · satire', x = W - 40, y = H - 34; g.font = `700 26px ${body}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; const w = g.measureText(t).width; if (back) { g.fillStyle = back; g.fillRect(x - w - 14, y - 30, w + 28, 44); } g.fillStyle = dark || ink; g.fillText(t, x, y); g.textAlign = 'left'; };
  const stamp = (t, x, y, c = red, back = paper) => turned(x, y, -.05, () => { g.font = `400 ${tall ? 46 : 38}px ${px}`; const w = g.measureText(t).width + 36; box(back, -w, -38, w, 58, c, 6); g.fillStyle = c; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillText(t, -18, 4); g.textAlign = 'left'; });

  const LAYOUT = {
    memo(c, pic) { // everyday life, on company paper
      box(paper, 0, 0, W, H); if (tall) { photo(pic, 0, 0, W, 750); box(ink, 0, 750, W, 10); } else { photo(pic, 698, 0, 502, H); box(ink, 688, 0, 10, H); }
      const x = 56, w = tall ? W - 112 : 588; let y = tall ? 798 : 46; y = text(`Memo · ${c.company}`, x, y, w, tall ? 38 : 30, { color: '#44586a', max: 1 }) + 12; y = big(c.title, x, y, w, tall ? 106 : 88) + 18;
      if (c.quote) y = text(`“${c.quote}”`, x, y, w, tall ? 42 : 31, { color: '#2f67c4', max: 4 }) + 12; text(c.copy, x, y, w, tall ? 44 : 37, { max: c.quote ? 3 : 5 }); sign(ink, paper); stamp(c.stamp, W - 40, 82);
    },
    incident(c, pic) { // hazard tape, a form, a cause
      box('#ffe1d6', 0, 0, W, H); const tape = y => { g.save(); g.beginPath(); g.rect(0, y, W, 34); g.clip(); box('#ffcf47', 0, y, W, 34); g.fillStyle = ink; for (let i = -1; i < W / 44; i++) { g.beginPath(); g.moveTo(i * 44, y + 34); g.lineTo(i * 44 + 22, y + 34); g.lineTo(i * 44 + 44, y); g.lineTo(i * 44 + 22, y); g.fill(); } g.restore(); }; tape(0);
      const x = 56, w = tall ? W - 112 : 600; let y = tall ? 772 : 60; turned(tall ? W / 2 : 938, tall ? 402 : 316, tall ? -.015 : .025, () => { const a = tall ? 940 : 420, b = tall ? 650 : 470; box('#fff', -a / 2 - 14, -b / 2 - 14, a + 28, b + 28, ink, 6); photo(pic, -a / 2, -b / 2, a, b); });
      y = big('Incident report', x, y, w, tall ? 54 : 44, { color: red }) + 8; y = big(c.title, x, y, w, tall ? 98 : 80, { max: 2 }) + 16; y = text(c.copy, x, y, w, tall ? 40 : 34, { max: 5 }) + 16; if (c.blame) text(c.blame, x, y, w, tall ? 32 : 26, { color: red, max: 3 }); sign(); stamp(c.stamp, W - 40, tall ? 86 : 104, red, '#fff');
    },
    obituary(c, pic) { // a dead drug, a black frame, the invoices
      box('#1c2636', 0, 0, W, H); g.strokeStyle = '#93a4ba'; g.lineWidth = 3; g.strokeRect(20, 20, W - 40, H - 40); const d = c.dead || {}, a = tall ? 560 : 380, b = tall ? 640 : 470, cx = tall ? W / 2 : 950, cy = tall ? 390 : 300; g.save(); g.beginPath(); g.ellipse(cx, cy, a / 2, b / 2, 0, 0, 7); g.fillStyle = '#93a4ba'; g.fill(); g.clip(); photo(pic, cx - a / 2, cy - b / 2, a, b); g.fillStyle = '#1c263655'; g.fillRect(cx - a / 2, cy - b / 2, a, b); g.restore(); g.beginPath(); g.ellipse(cx, cy, a / 2, b / 2, 0, 0, 7); g.lineWidth = 12; g.strokeStyle = '#d9c08a'; g.stroke();
      const x = 64, w = tall ? W - 128 : 640, o = tall ? { align: 'center' } : {}; let y = tall ? 742 : 56; y = text('In loving memory', x, y, w, tall ? 36 : 30, { color: '#d9c08a', ...o }) + 8; y = big(c.title, x, y, w, tall ? 92 : 76, { color: '#fff', max: 2, ...o }) + 10; y = text([d.who && d.who[0].toUpperCase() + d.who.slice(1), d.years].filter(Boolean).join('. '), x, y, w, tall ? 34 : 27, { color: '#cfd8e4', max: 2, ...o }) + 16; y = text(c.copy, x, y, w, tall ? 40 : 33, { color: '#fff', max: 5, ...o }) + 14;
      text(`${d.cause ? d.cause.replace(/\.$/, '') + '. ' : ''}Survived by ${c.company} and the invoices.`, x, y, w, tall ? 31 : 25, { color: '#d9c08a', max: 3, ...o }); sign('#cfd8e4');
    },
    certificate(c, pic) { // gold border, a seal, nobody signed
      box('#fffbea', 0, 0, W, H); g.strokeStyle = '#d99a1c'; g.lineWidth = 14; g.strokeRect(22, 22, W - 44, H - 44); g.lineWidth = 4; g.strokeRect(42, 42, W - 84, H - 84); for (const [a, b] of [[34, 34], [W - 34, 34], [34, H - 34], [W - 34, H - 34]]) { g.fillStyle = '#d99a1c'; g.fillRect(a - 20, b - 20, 40, 40); g.fillStyle = '#ffcf47'; g.fillRect(a - 11, b - 11, 22, 22); }
      const px0 = tall ? W / 2 - 330 : 748, py = tall ? 92 : 84, pw = tall ? 660 : 370, ph = tall ? 610 : 430; box('#d99a1c', px0 - 12, py - 12, pw + 24, ph + 24, ink, 5); photo(pic, px0, py, pw, ph);
      const sx = tall ? W / 2 + 320 : 748, sy = tall ? 690 : 430; g.fillStyle = red; for (const k of [-1, 1]) { g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx + k * 34 - 16, sy + 92); g.lineTo(sx + k * 34 + 16, sy + 92); g.lineTo(sx + 14 * k, sy); g.fill(); } g.fillStyle = '#ffcf47'; g.beginPath(); for (let i = 0; i < 32; i++) { const r = i % 2 ? 46 : 56, q = i * Math.PI / 16; g.lineTo(sx + Math.cos(q) * r, sy + Math.sin(q) * r); } g.fill(); g.strokeStyle = ink; g.lineWidth = 4; g.stroke(); g.fillStyle = ink; g.font = `400 54px ${px}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('★', sx, sy + 2); g.textAlign = 'left';
      const x = tall ? 96 : 84, w = tall ? W - 192 : 610, o = { align: 'center' }; let y = tall ? 766 : 84; y = text('This certifies that', x, y, w, tall ? 32 : 27, { color: '#7a6a3a', ...o }) + 6; y = big(c.company, x, y, w, tall ? 60 : 50, { color: '#a86c00', max: 1, ...o }) + 10; y = text('has earned', x, y, w, tall ? 28 : 24, { color: '#7a6a3a', ...o }) + 8; y = big(c.title, x, y, w, tall ? 100 : 84, { max: 2, ...o }) + 18; text(c.copy, x, y, w, tall ? 40 : 33, { max: 4, ...o });
      g.font = `700 25px ${body}`; g.textAlign = 'right'; g.textBaseline = 'alphabetic'; g.fillStyle = ink; g.fillText(`${c.stamp}  ·  BioVibe, satire`, W - 74, H - 64); g.textAlign = 'left';
    },
    front(c, pic) { // the newspaper nobody ordered
      box('#f4efe2', 0, 0, W, H); const m = tall ? 48 : 40; let y = tall ? 34 : 22; big('The Daily Placebo', m, y, W - 2 * m, tall ? 104 : 78, { align: 'center', max: 1 }); y += tall ? 104 : 76; box(ink, m, y, W - 2 * m, 4); y = text(`${c.stamp} · Late edition · Satire`, m, y + 12, W - 2 * m, tall ? 27 : 23, { align: 'center', color: '#44586a', max: 1 }) + 4; box(ink, m, y, W - 2 * m, 4); y += tall ? 24 : 20;
      if (tall) { y = big(c.title, m, y, W - 2 * m, 112, { max: 2, align: 'center' }) + 20; const h = 560; box(ink, m - 5, y - 5, W - 2 * m + 10, h + 10); photo(pic, m, y, W - 2 * m, h); y += h + 28; text(`${c.company}. ${c.copy}`, m, y, W - 2 * m, 42, { max: 5 }); sign(ink, '#f4efe2'); }
      else { const pw = 440, x = W - m - pw, h = H - y - 74; box(ink, x - 5, y - 5, pw + 10, h + 10); photo(pic, x, y, pw, h); const w = W - 2 * m - pw - 36; let q = big(c.title, m, y - 6, w, 84, { max: 3 }) + 14; q = text(`${c.company}. ${c.copy}`, m, q, w, 33, { max: 6 }) + 14; g.fillStyle = '#17304722'; for (let r = q + 6; r < H - 150; r += 20) for (let k = 0; k < 3; k++) g.fillRect(m + k * (w / 3 + 4), r, w / 3 - 16 - (r + k * 7) % 3 * 16, 9); sign(ink, '#f4efe2'); }
    },
    closet(c, pic) { // the door did not hold
      box('#2c2140', 0, 0, W, H); const dx = tall ? 170 : 720, dy = tall ? 50 : 36, dw = tall ? 740 : 400, dh = tall ? 690 : 540; box('#6b4a2e', dx - 26, dy - 26, dw + 52, dh + 52, '#1b1430', 8); photo(pic, dx, dy, dw, dh); g.fillStyle = '#8a6038'; g.beginPath(); g.moveTo(dx, dy); g.lineTo(dx - (tall ? 110 : 78), dy + 34); g.lineTo(dx - (tall ? 110 : 78), dy + dh + 20); g.lineTo(dx, dy + dh); g.fill(); g.strokeStyle = '#1b1430'; g.lineWidth = 7; g.stroke(); g.fillStyle = '#ffcf47'; g.beginPath(); g.arc(dx - (tall ? 82 : 60), dy + dh * .55, 11, 0, 7); g.fill();
      const x = 50, w = tall ? W - 100 : 570; let y = tall ? 806 : 44; y = text(`Found in the closet of ${c.company}`, x, y, w, tall ? 34 : 28, { color: '#cbb8ff', max: 2 }) + 12; y = big(c.title, x, y, w, tall ? 100 : 82, { color: '#ffcf47' }) + 18; y = text(c.copy, x, y, w, tall ? 42 : 34, { color: '#fff', max: 5 }) + 16; text(c.blame, x, y, w, tall ? 32 : 26, { color: '#ffb8a0', max: 3 }); sign('#cbb8ff', '#2c2140');
    }
  };
  // card: {title, copy, quote, blame, dead, layout, company, scene, gag, stamp}. The picture is the best frame of the card's own scene.
  async function draw(card, high) {
    await Promise.all([document.fonts?.load(`400 60px ${px}`), document.fonts?.load(`700 30px ${body}`)].map(p => p?.catch(() => {})));
    const pic = await Stage.still(card.scene, card.gag), c = document.createElement('canvas'); tall = !!high; W = c.width = tall ? 1080 : 1200; H = c.height = tall ? 1350 : 628; g = c.getContext('2d'); g.lineJoin = 'miter';
    (LAYOUT[card.layout] || LAYOUT.memo)(card, pic); return c;
  }
  return { draw, names: Object.keys(LAYOUT) };
})();
if (typeof module !== 'undefined') module.exports = Cards;
