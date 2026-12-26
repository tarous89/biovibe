#!/usr/bin/env python3
"""Writes app/themes.css from app/style.css: the dark theme of every style.

A theme changes colors only. It reads every rule of style.css and decides by its background:
paper (white and cream) becomes a dark card with light text, colored paper stays and keeps dark text.
Text colors follow the surface they sit on through --text and --soft. Run it after changing style.css:
    python3 tools/build-themes.py
"""
import re, pathlib, colorsys
ROOT = pathlib.Path(__file__).resolve().parent.parent / 'app'
css = (ROOT / 'style.css').read_text()

DARK = "--bg:#121c30;--chrome:#1a2842;--card:#22324f;--line:#3a4d74;--ink:#060c1a;--text:#eaf2ff;--soft:#a9bad2;--green:#5fd39a;--evid:#8cc6ff;--fire:#ffa24d;--risk:#ff8a92;--link:#9dbcff;--dim: "
ON_LIGHT = "--text:#172e47;--soft:#445769;--green:#0f6b36;--evid:#1d5f9e;--fire:#a63f00;--risk:#c2182b;--link:#2f4fb0;--dim:initial"
ON_DARK = "--text:#eaf2ff;--soft:#a9bad2;--green:#5fd39a;--evid:#8cc6ff;--fire:#ffa24d;--risk:#ff8a92;--link:#9dbcff;--dim: "
PASTEL = {'--sun', '--mint', '--sky', '--peach', '--lilac', '--c'}
THEMED = {'--card': 'card', '--bg': 'bg', '--chrome': 'chrome'}

def rgb(h):
    h = h.lstrip('#')
    if len(h) in (3, 4): h = ''.join(c * 2 for c in h)
    a = int(h[6:8], 16) / 255 if len(h) == 8 else 1
    return tuple(int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)), a

def kind(value):
    """paper, color, themed, dark or None for the first color of a background."""
    if 'url(' in value: return None
    m = re.search(r'#[0-9a-fA-F]{3,8}\b|var\((--[\w-]+)\)', value)
    if not m or value.strip() in ('none', 'transparent', 'inherit'): return None
    if m.group(1): return 'themed' if m.group(1) in THEMED else 'color' if m.group(1) in PASTEL else None
    (r, g, b), a = rgb(m.group(0))
    if a < .55: return None
    h, l, s = colorsys.rgb_to_hls(r, g, b)
    if l < .55: return 'dark'
    return 'paper' if (s < .5 and l > .8) or l > .93 else 'color'

def paper(value):
    """The dark stand-in for a paper color: lighter paper, lighter card."""
    (r, g, b), _ = rgb(re.search(r'#[0-9a-fA-F]{3,8}\b', value).group(0))
    l = colorsys.rgb_to_hls(r, g, b)[1]
    return '#2b3d5f' if l > .97 else '#22324f' if l > .93 else '#1b2941'

def rules(text, media=''):
    """Every plain rule with the @media it lives in."""
    i = 0
    while i < len(text):
        j = text.find('{', i)
        if j < 0: break
        head = text[i:j].strip(); depth = 1; k = j + 1
        while depth: depth += {'{': 1, '}': -1}.get(text[k], 0); k += 1
        body = text[j + 1:k - 1]; i = k
        head = re.sub(r'/\*.*?\*/', '', head, flags=re.S).strip()
        if head.startswith('@media'): yield from rules(body, head)
        elif head.startswith('@') or not head: continue
        else: yield media, head, body

def scope(sel):
    out = []
    for s in re.split(r',(?![^(]*\))', sel):
        s = s.strip()
        out.append('.night' + s[5:] if s.startswith(':root') else 'body.night' + s[4:] if s.startswith('body') else '.night ' + s)
    return ','.join(out)

out = {}
for media, sel, body in rules(css):
    if sel.startswith(':root'): continue
    d = dict((k.strip(), v.strip()) for k, v in (x.split(':', 1) for x in body.split(';') if ':' in x))
    bg = d.get('background', d.get('background-color')); own = d.get('color', ''); add = []
    k = kind(bg) if bg else None
    # Every rule that sets a background or a text color gets a twin here, in the same order,
    # so a later state such as "selected" still wins over its base exactly as it does in style.css.
    if k == 'paper' and re.fullmatch(r'#[0-9a-fA-F]{3,8}', bg): add += [f"{'background' if 'background' in d else 'background-color'}:{paper(bg)}", ON_DARK]; k = 'themed'
    elif bg: add += [f"{'background' if 'background' in d else 'background-color'}:{bg}"] + ([ON_LIGHT] if k in ('paper', 'color') else [ON_DARK] if k == 'themed' else [])
    if re.fullmatch(r'#[0-9a-fA-F]{3,6}', own):
        (r, g, b), _ = rgb(own); h, l, sat = colorsys.rgb_to_hls(r, g, b)
        # dark text written as a fixed color follows the surface it sits on instead
        add.append('color:' + (own if l >= .5 else 'var(--soft)' if sat < .45 else 'var(--risk)' if h < .06 or h > .94 else 'var(--green)' if .25 < h < .45 else 'var(--link)' if .55 < h < .72 else own))
    elif own: add.append('color:' + own)
    elif k in ('paper', 'color', 'themed'): add.append('color:var(--text)')
    for prop in ('border-color', 'border', 'border-top', 'border-bottom', 'outline'):
        v = d.get(prop, ''); m = re.search(r'#[0-9a-fA-F]{6}\b', v)
        if m and kind(m.group(0)) == 'paper': add.append(f"{prop}:{v.replace(m.group(0), '#3a4d74')}")
    if add: out.setdefault(media, []).append(f"{scope(sel)}{{{';'.join(add)}}}")

HAND = (ROOT / 'themes.hand.css').read_text() if (ROOT / 'themes.hand.css').exists() else ''
text = ["/* Made by tools/build-themes.py from style.css. Do not edit: change style.css or themes.hand.css and run the tool. */",
        f".night{{color-scheme:dark;{DARK}}}"]
for media, lines in out.items(): text += [media + '{'] * bool(media) + lines + ['}'] * bool(media)
text += ["/* ---- written by hand: themes.hand.css ---- */", HAND.strip()]
(ROOT / 'themes.css').write_text('\n'.join(text) + '\n')
print(f"themes.css: {sum(len(v) for v in out.values())} rules, {len(chr(10).join(text))} bytes")
