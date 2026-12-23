// Share pictures. Each layout has to be funny without the game around it.
const Cards = (() => {
  const ink = '#20233f', px = '"Jersey 15",monospace', body = 'Nunito,sans-serif';
  let sheet;
  async function faces() {
    if (sheet !== undefined) return sheet;
    try {
      const blob = await (await fetch('assets/faces.webp')).blob(), img = new Image();
      img.src = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });
      await img.decode(); sheet = img;
    } catch (e) { sheet = null; }
    return sheet;
  }
  function lines(g, text, width) {
    const out = []; let line = '';
    for (const w of text.split(' ')) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > width && line) { out.push(line); line = w; } else line = t; }
    return out.concat(line);
  }
  function text(g, str, x, y, width, size, font, weight, color, gap = 1.2, max = 9) {
    let ls; do { g.font = `${weight} ${size}px ${font}`; ls = lines(g, str, width); size -= 2; } while (ls.length > max && size > 20);
    size += 2; g.fillStyle = color; g.textBaseline = 'top';
    ls.forEach((l, i) => g.fillText(l, x, y + i * size * gap)); return y + ls.length * size * gap;
  }
  // card: {layout, title, copy, company, face, stamp, quote}
  async function draw(card, tall) {
    await document.fonts?.load(`400 60px ${px}`).catch(() => {}); await document.fonts?.load(`800 30px ${body}`).catch(() => {});
    const W = tall ? 1080 : 1200, H = tall ? 1350 : 628, c = document.createElement('canvas'), g = c.getContext('2d'), img = await faces();
    c.width = W; c.height = H; g.imageSmoothingEnabled = false;
    const look = { memo: ['#2f6fd6', '#fffaf0'], certificate: ['#ffc933', '#fffaf0'], front: ['#e0452f', '#fffaf0'] }[card.layout], m = tall ? 48 : 34;
    g.fillStyle = look[0]; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(32,35,63,.35)'; g.fillRect(m + 12, m + 12, W - 2 * m, H - 2 * m);
    g.fillStyle = look[1]; g.fillRect(m, m, W - 2 * m, H - 2 * m); g.strokeStyle = ink; g.lineWidth = 7; g.strokeRect(m, m, W - 2 * m, H - 2 * m);
    if (card.layout === 'certificate') { g.lineWidth = 3; g.strokeRect(m + 16, m + 16, W - 2 * m - 32, H - 2 * m - 32); }
    const x = m + 44, fs = tall ? 330 : 250, fx = tall ? x : W - m - 44 - fs, fy = tall ? m + 150 : m + 106, tw = tall ? W - 2 * x : fx - x - 40;
    g.fillStyle = ink;
    const head = { memo: 'INTERNAL MEMO', certificate: 'CERTIFICATE OF PROGRESS', front: 'THE DAILY PIPELINE' }[card.layout];
    text(g, head, x, m + 34, W - 2 * x, 46, px, 400, ink, 1.1, 1);
    g.fillRect(x, m + 86, W - 2 * x, 5);
    if (img) { const s = img.width / 3, f = Math.max(0, card.face); g.drawImage(img, (f % 3) * s, Math.floor(f / 3) * s, s, s, fx, fy, fs, fs); g.lineWidth = 7; g.strokeRect(fx, fy, fs, fs); }
    let y = tall ? fy + fs + 44 : m + 112;
    y = text(g, card.company, x, y, tw, tall ? 34 : 28, body, 800, '#5a5f7d', 1.2, 1) + 8;
    y = text(g, card.title, x, y, tw, tall ? 124 : 92, px, 400, ink, .95, 3) + (tall ? 24 : 14);
    if (card.quote) y = text(g, `“${card.quote}”`, x, y, tw, tall ? 50 : 36, body, 800, '#1e4ea3', 1.25, 3) + 10;
    text(g, card.copy, x, y, tw, tall ? 62 : 44, body, 700, ink, 1.28, tall ? 8 : 5);
    // lower left stays empty: X may put the link title there
    g.textAlign = 'right'; g.font = `800 25px ${body}`; g.fillStyle = '#5a5f7d'; g.fillText('BioVibe · satire', W - m - 44, H - m - 50);
    if (card.stamp) {
      g.save(); g.translate(W - m - 44, H - m - (tall ? 120 : 108)); g.rotate(-0.05); g.font = `400 ${tall ? 42 : 34}px ${px}`; const w = g.measureText(card.stamp).width + 32;
      g.fillStyle = look[1]; g.strokeStyle = '#c23a26'; g.lineWidth = 5; const h = tall ? 60 : 48; g.fillRect(-w, -10, w, h); g.strokeRect(-w, -10, w, h); g.fillStyle = '#c23a26'; g.fillText(card.stamp, -16, tall ? 2 : 0); g.restore();
    }
    return c;
  }
  return { draw };
})();
