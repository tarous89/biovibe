// Share pictures. Each one has to be funny without the game around it.
const Cards = (() => {
  const ink = '#172e47', px = '"Jersey 15",monospace', body = '"DM Sans",sans-serif';
  function lines(g, text, width) {
    const out = []; let line = '';
    for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > width && line) { out.push(line); line = w; } else line = t; }
    return out.concat(line);
  }
  function text(g, str, x, y, width, size, font, weight, color, gap = 1.2, max = 9) {
    let ls; do { g.font = `${weight} ${size}px ${font}`; ls = lines(g, str, width); size -= 2; } while (ls.length > max && size > 20);
    size += 2; g.fillStyle = color; g.textBaseline = 'top'; ls.forEach((l, i) => g.fillText(l, x, y + i * size * gap)); return y + ls.length * size * gap;
  }
  // card: {title, copy, quote, company, scene, gag, stamp}. The picture is the best frame of the card's own scene.
  async function draw(card, tall) {
    await Promise.all([document.fonts?.load(`400 60px ${px}`), document.fonts?.load(`700 30px ${body}`)].map(p => p?.catch(() => {})));
    const W = tall ? 1080 : 1200, H = tall ? 1350 : 628, c = document.createElement('canvas'), g = c.getContext('2d'), pic = await Stage.still(card.scene, card.gag);
    c.width = W; c.height = H;
    const [ax, ay, aw, ah] = tall ? [0, 0, W, 760] : [698, 0, 502, H];
    g.fillStyle = '#fff6de'; g.fillRect(0, 0, W, H); 
    const s = Math.max(aw / pic.width, ah / pic.height), sw0 = aw / s, sh0 = ah / s; g.imageSmoothingEnabled = false; g.drawImage(pic, (pic.width - sw0) / 2, (pic.height - sh0) * .62, sw0, sh0, ax, ay, aw, ah);
    g.fillStyle = ink; tall ? g.fillRect(0, ah, W, 10) : g.fillRect(ax - 10, 0, 10, H);
    const x = 56, w = tall ? W - 112 : ax - 110; let y = tall ? ah + 48 : 48;
    y = text(g, card.company, x, y, w, tall ? 40 : 32, body, 700, '#44586a', 1.2, 1) + 12;
    y = text(g, card.title, x, y, w, tall ? 108 : 90, px, 400, ink, .92, 3) + (tall ? 22 : 18);
    if (card.quote) y = text(g, `“${card.quote}”`, x, y, w, tall ? 44 : 32, body, 700, '#2f67c4', 1.25, 3) + 12;
    text(g, card.copy, x, y, w, tall ? 44 : 38, body, 700, ink, 1.28, 5);
    // The lower left stays empty: X may put the link title there.
    g.textAlign = 'right'; g.textBaseline = 'alphabetic'; const rx = W - 40, ry = H - 40, t = 'BioVibe · satire'; g.font = `700 28px ${body}`; const tw = g.measureText(t).width; g.fillStyle = '#fff6de'; g.fillRect(rx - tw - 16, ry - 32, tw + 32, 48); g.fillStyle = ink; g.fillText(t, rx, ry);
    g.save(); g.translate(tall ? W - 60 : W - 40, tall ? H - 130 : 78); g.rotate(-.05); g.font = `400 ${tall ? 46 : 38}px ${px}`; const sw = g.measureText(card.stamp).width + 36; g.fillStyle = '#fff6de'; g.strokeStyle = '#b8322a'; g.lineWidth = 6; g.fillRect(-sw, -38, sw, 58); g.strokeRect(-sw, -38, sw, 58); g.fillStyle = '#b8322a'; g.fillText(card.stamp, -18, 4); g.restore();
    return c;
  }
  return { draw };
})();
