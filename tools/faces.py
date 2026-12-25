"""python3 tools/faces.py — writes faces 29 and up to app/assets/actors2.webp.

Faces 0 to 28 are in app/assets/actors.webp and stay as they were drawn. People after that are the same drawings with
other hair, skin, clothes and one thing to wear. Founders (0 to 5) are never used. Animals and objects are drawn here.
Each row has three frames: calm, eyes closed, talking. Needs Pillow.
"""
import colorsys
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).parent
base = Image.open(HERE / '../app/assets/actors.webp').convert('RGBA')
N, INK = 76, (23, 27, 46, 255)
hexa = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)


def ramp(target, v, lo=.25):
    """The target color, as bright or dark as the pixel it replaces."""
    h, s, val = colorsys.rgb_to_hsv(*[x / 255 for x in hexa(target)[:3]])
    return tuple(int(255 * x) for x in colorsys.hsv_to_rgb(h, s, max(0, min(1, val * (lo + (1.15 - lo) * v))))) + (255,)


def person(src, hair=None, skin=None, top=None, flip=False, wear=(), split=57):
    frames = []
    for f in range(3):
        im = base.crop((f * N, src * N, f * N + N, src * N + N)); px = im.load()
        vs = [max(px[x, y][:3]) / 255 for x in range(N) for y in range(split) if px[x, y][3] > 200 and kind(px[x, y], y, split) == 'hair'] or [1]
        top_v = sorted(vs)[int(len(vs) * .95)]
        ts = [max(px[x, y][:3]) / 255 for x in range(N) for y in range(split, N) if px[x, y][3] > 200 and kind(px[x, y], y, split) == 'top'] or [1]
        top_t = max(.35, sorted(ts)[int(len(ts) * .9)])
        for x in range(N):
            for y in range(N):
                p = px[x, y]
                if p[3] < 60: continue
                k, v = kind(p, y, split), max(p[:3]) / 255
                if k == 'hair' and hair: px[x, y] = ramp(hair, v / top_v)
                elif k == 'skin' and skin: px[x, y] = ramp(skin, v, .1)
                elif k == 'top' and top: px[x, y] = ramp(top, v / top_t, .35)
        d = ImageDraw.Draw(im)
        for w in wear: WEAR[w](d, src, f, box(im))
        frames.append(im.transpose(Image.FLIP_LEFT_RIGHT) if flip else im)
    return frames


def kind(p, y, split):
    h, s, v = colorsys.rgb_to_hsv(*[c / 255 for c in p[:3]]); h *= 360
    if v < .2: return 'ink'
    if 4 <= h <= 33 and .22 < s < .78 and v > .74 or (h < 20 or h > 340) and .4 < s < .75 and .55 < v < .95 and y > 22: return 'skin'
    if 170 < h < 250 and s > .45 and v > .5: return 'glass'
    return 'hair' if y < split else 'top'


def box(im):
    a = im.getchannel('A').load(); rows = [[x for x in range(N) if a[x, y] > 200] for y in range(N)]
    t = next(y for y in range(N) if len(rows[y]) > 6); w = [x for y in range(t, t + 22) for x in rows[y]]
    return t, min(w), max(w)


EYES = {9: (24, 28), 10: (22, 31), 11: (56, 29), 12: (22, 31), 13: (18, 29), 14: (52, 30), 15: (22, 30), 16: (54, 30), 17: (20, 28), 20: (30, 34), 21: (50, 30), 22: (52, 32), 24: (54, 30)}
r_ = lambda d, x, y, w, h, c: d.rectangle((x, y, x + w - 1, y + h - 1), fill=hexa(c) if isinstance(c, str) else c)


def boxed(d, x, y, w, h, c): r_(d, x - 1, y - 1, w + 2, h + 2, INK); r_(d, x, y, w, h, c)


def glasses(c):
    def f(d, src, fr, b):
        x, y = EYES[src]
        for k in (-7, 5): d.rectangle((x + k, y - 4, x + k + 8, y + 4), outline=hexa(c), width=2)
    return f


def hat(shape):
    def f(d, src, fr, b):
        t, l, r = b; m, w = (l + r) // 2, r - l
        if shape == 'top': boxed(d, m - w // 3, max(1, t - 12), w * 2 // 3, 18, '#2b2350'); r_(d, m - w // 3, t + 1, w * 2 // 3, 4, '#f4573f'); boxed(d, l, t + 6, w, 4, '#2b2350')
        if shape == 'nurse': boxed(d, m - 13, max(1, t - 5), 26, 12, '#ffffff'); r_(d, m - 1, max(2, t - 3), 3, 9, '#f4573f'); r_(d, m - 4, max(2, t - 3) + 3, 9, 3, '#f4573f')
        if shape == 'band': r_(d, l + 1, t + 11, w - 1, 7, INK); r_(d, l + 2, t + 12, w - 3, 5, '#f4573f'); r_(d, l + 2, t + 13, w - 3, 1, '#ffffff')
        if shape == 'net':
            for y in range(max(0, t - 2), t + 17):
                for x in range(l, r):
                    if (x + y) % 5 == 0 or (x - y) % 5 == 0: d.point((x, y), hexa('#d8f0ff'))
            r_(d, l + 1, t + 17, w - 1, 3, '#d8f0ff')
        if shape == 'caps':
            for k in range(3): boxed(d, m - 17 + k * 2, max(1, t - 2) + (2 - k) * 5, 34 - k * 4, 3, '#34455f')
            r_(d, m + 16, max(2, t), 2, 16, '#ffcf47')
        if shape == 'moon': r_(d, l + 1, t + 12, w - 1, 6, INK); r_(d, l + 2, t + 13, w - 3, 4, '#8062d6'); d.ellipse((m - 7, t + 5, m + 7, t + 19), fill=hexa('#ffe063'), outline=INK); d.ellipse((m - 2, t + 5, m + 8, t + 15), fill=hexa('#8062d6'))
        if shape == 'cap': boxed(d, l + 3, t, w - 6, 12, '#f4573f'); boxed(d, r - 14, t + 9, 18, 4, '#b8322a')
        if shape == 'flame':
            for k, h in ((-9, 9), (-2, 14), (6, 8)): d.polygon([(m + k - 5, t + 5), (m + k, max(0, t + 5 - h)), (m + k + 5, t + 5)], fill=hexa('#ff7a2d'), outline=INK); r_(d, m + k - 1, t + 1, 3, 4, '#ffe063')
    return f


def headset(d, src, fr, b):
    t, l, r = b; d.arc((l + 2, t - 3, r - 2, t + 50), 180, 360, fill=INK, width=4); m = (l + r) // 2; boxed(d, m - 5, t + 24, 9, 13, '#5aa9f0')
    x, y = EYES[src]; d.line((m, t + 37, x + (6 if x < m else -6), y + 17), fill=INK, width=2); boxed(d, x + (4 if x < m else -8), y + 15, 5, 4, '#f4573f')


def monocle(d, src, fr, b): x, y = EYES[src]; d.ellipse((x - 5, y - 6, x + 7, y + 6), outline=hexa('#ffcf47'), width=2); d.line((x + 5, y + 6, x + 7, y + 26), fill=hexa('#ffcf47'))
def pearls(d, src, fr, b):
    for k in range(7): d.ellipse((24 + k * 5, 59 + abs(k - 3) * -1 + 4, 28 + k * 5, 63 + abs(k - 3) * -1 + 4), fill=hexa('#ffffff'), outline=INK)
def scope(d, src, fr, b): d.arc((24, 44, 54, 74), 20, 160, fill=hexa('#34455f'), width=3); boxed(d, 36, 69, 6, 6, '#d6dfea')
def badge(d, src, fr, b): d.line((30, 58, 38, 70), fill=hexa('#4cc38a'), width=2); d.line((48, 58, 40, 70), fill=hexa('#4cc38a'), width=2); boxed(d, 34, 68, 11, 7, '#ffffff')


WEAR = {'glasses': glasses('#2b2350'), 'red glasses': glasses('#f4573f'), 'gold glasses': glasses('#ffcf47'), 'headset': headset, 'monocle': monocle, 'pearls': pearls, 'scope': scope, 'badge': badge, **{'hat:' + k: hat(k) for k in ('top', 'nurse', 'band', 'net', 'caps', 'moon', 'cap', 'flame')}}


# ---------- animals and things, drawn on a 38 x 38 grid like the mouse, the pigeon and the owl ----------
class Thing:
    def __init__(self, draw, eyes, mouth, eye=3, white=True, tie=None):
        self.f = []
        for fr in range(3):
            im = Image.new('RGBA', (38, 38)); d = ImageDraw.Draw(im); draw(d, fr)
            a = im.getchannel('A').load(); out = im.copy(); q = out.load()
            for x in range(38):
                for y in range(38):
                    if not a[x, y] and any(0 <= x + i < 38 and 0 <= y + j < 38 and a[x + i, y + j] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))): q[x, y] = INK
            d = ImageDraw.Draw(out)
            for x, y in eyes:
                if fr == 1: r_(d, x, y + eye // 2 + 1, eye + 1, 1, INK)
                elif white: r_(d, x, y, eye + 1, eye + 1, INK); r_(d, x, y, eye, eye, '#ffffff'); r_(d, x + 1, y + 1, 2, 2, INK)
                else: r_(d, x, y, 2, 3, INK)
            if mouth:
                x, y, w = mouth
                if fr == 2: r_(d, x, y, w, 3, INK); r_(d, x + 1, y + 1, w - 2, 1, '#f4573f')
                else: r_(d, x, y, w, 1, INK); r_(d, x - 1, y - 1, 1, 1, INK); r_(d, x + w, y - 1, 1, 1, INK)
            if tie: r_(d, tie[0] - 1, tie[1], 3, 2, '#f4573f'); r_(d, tie[0], tie[1] + 2, 1, 5, '#f4573f'); r_(d, tie[0] - 1, tie[1] + 4, 3, 2, '#b8322a')
            self.f.append(out.resize((N, N), 0))


E_ = lambda d, x, y, a, b, c: d.ellipse((x, y, a, b), fill=hexa(c))
P_ = lambda d, pts, c: d.polygon(pts, fill=hexa(c))
suit = lambda d, c='#34455f', y=30: (r_(d, 7, y, 24, 38 - y, c), r_(d, 16, y, 6, 8, '#ffffff'))
def bot(body, eye, extra=None):
    def f(d, fr):
        r_(d, 18, 2, 2, 5, '#93a4ba'); r_(d, 17, 1, 4, 3, extra or '#f4573f'); r_(d, 6, 8, 26, 20, body); r_(d, 9, 11, 20, 14, '#1b2140'); r_(d, 3, 14, 3, 7, '#93a4ba'); r_(d, 32, 14, 3, 7, '#93a4ba'); r_(d, 10, 31, 18, 7, body); r_(d, 14, 33, 3, 2, '#ffffff'); r_(d, 20, 33, 3, 2, '#ffcf47')
        for x in (12, 22): r_(d, x, 15 if fr != 1 else 17, 4, 4 if fr != 1 else 1, eye)
        r_(d, 15, 22, 8, 1 if fr != 2 else 2, eye)
    return f
def gary(d, fr): bot('#8fd0c0', '#ffe063')(d, fr); r_(d, 11, 12, 5, 1, '#ffffff'); r_(d, 22, 12, 5, 1, '#ffffff'); r_(d, 11, 13, 2, 1, '#ffffff'); r_(d, 25, 13, 2, 1, '#ffffff'); r_(d, 33, 9, 2, 3, '#5aa9f0')
def brenda(d, fr): bot('#ffa9c9', '#ffffff', '#ffcf47')(d, fr); r_(d, 27, 4, 3, 4, '#b8322a'); r_(d, 33, 4, 3, 4, '#b8322a'); r_(d, 30, 5, 3, 2, '#f4573f'); r_(d, 30, 27, 6, 9, '#ffffff'); [r_(d, 31, 29 + k * 2, 4, 1, '#93a4ba') for k in range(3)]
def agi(d, fr):
    for r, c in ((17, '#3d2b7a'), (14, '#6a4fd0'), (11, '#a995e6'), (8, '#e9e0ff')): E_(d, 19 - r, 19 - r, 18 + r, 18 + r, c)
    r_(d, 15, 16 if fr != 1 else 18, 2, 5 if fr != 1 else 1, INK); r_(d, 21, 16 if fr != 1 else 18, 2, 5 if fr != 1 else 1, INK); r_(d, 17, 24, 4, 1 if fr != 2 else 3, INK); r_(d, 8, 1, 22, 2, '#ffe063')
def summa(d, fr): r_(d, 13, 20, 12, 10, '#ffcf47'); r_(d, 14, 21, 10, 7, '#1b2140'); r_(d, 16, 23 if fr != 1 else 25, 2, 2 if fr != 1 else 1, '#ffffff'); r_(d, 20, 23 if fr != 1 else 25, 2, 2 if fr != 1 else 1, '#ffffff'); r_(d, 14, 32, 10, 6, '#e89a1c'); r_(d, 18, 17, 2, 3, '#93a4ba'); (fr == 2 and r_(d, 17, 26, 4, 1, '#ffffff'))
def intern(d, fr): bot('#9cc6ff', '#7dff9a')(d, fr); r_(d, 5, 5, 22, 5, '#f4573f'); r_(d, 24, 9, 11, 2, '#b8322a'); r_(d, 16, 1, 5, 4, '#f4573f'); r_(d, 17, 31, 1, 4, '#4cc38a'); r_(d, 15, 34, 6, 4, '#ffffff')
def plate(d, fr): r_(d, 4, 5, 30, 24, '#eaf3fb'); [E_(d, 6 + x * 5, 7 + y * 5, 9 + x * 5, 10 + y * 5, ('#ff9a85', '#7fe6bb', '#8fc7ff', '#ffcf47')[(x * 3 + y * 2) % 4]) for x in range(6) for y in range(4) if not (y in (1, 2) and x in (1, 2, 3, 4))]; r_(d, 10, 11, 18, 12, '#eaf3fb'); suit(d, '#5aa9f0', 31)
def rat(d, fr): E_(d, 4, 4, 14, 14, '#c4a0a8'); E_(d, 23, 4, 33, 14, '#c4a0a8'); E_(d, 6, 7, 31, 30, '#8f8798'); E_(d, 14, 19, 23, 27, '#b9b0c0'); r_(d, 17, 20, 4, 2, '#ffaf9f'); r_(d, 17, 25, 3, 3, '#ffffff'); suit(d, '#7d4f2b')
def buckets(d, fr):
    for x, y, c in ((2, 12, '#5aa9f0'), (20, 8, '#f4573f')): P_(d, [(x, y), (x + 15, y), (x + 12, y + 20), (x + 3, y + 20)], c); r_(d, x - 1, y - 1, 18, 3, '#ffffff'); d.arc((x + 1, y - 8, x + 14, y + 6), 180, 360, fill=INK)
def globe(d, fr): E_(d, 5, 2, 32, 29, '#5aa9f0'); P_(d, [(9, 7), (17, 4), (20, 10), (13, 14)], '#4cc38a'); P_(d, [(22, 20), (30, 15), (28, 24), (23, 27)], '#4cc38a'); suit(d)
def tagp(d, fr): P_(d, [(8, 12), (19, 2), (30, 12), (30, 37), (8, 37)], '#ffcf47'); E_(d, 17, 6, 21, 10, '#ffffff'); r_(d, 12, 29, 14, 5, '#fff6de'); [r_(d, 13 + k * 3, 31, 2, 1, INK) for k in range(4)]
def venn(d, fr): E_(d, 1, 6, 24, 29, '#8fc7ff'); E_(d, 13, 6, 36, 29, '#ff9ec2'); E_(d, 14, 9, 23, 26, '#c9b6ff'); r_(d, 10, 32, 18, 6, '#34455f')
def clip(d, fr): r_(d, 6, 6, 26, 31, '#b9804a'); r_(d, 9, 10, 20, 25, '#ffffff'); r_(d, 14, 3, 10, 6, '#d6dfea'); [r_(d, 11, 27 + k * 3, 16, 1, '#93a4ba') for k in range(3)]
def tooth(d, fr): E_(d, 6, 4, 21, 20, '#ffffff'); E_(d, 16, 4, 31, 20, '#ffffff'); r_(d, 8, 12, 22, 12, '#ffffff'); P_(d, [(8, 22), (17, 22), (12, 36)], '#ffffff'); P_(d, [(20, 22), (29, 22), (25, 36)], '#ffffff'); r_(d, 9, 8, 2, 6, '#d8f0ff')
def ball(d, fr): E_(d, 5, 4, 32, 31, '#d8ee5a'); d.arc((-8, 6, 13, 30), 300, 60, fill=hexa('#ffffff'), width=2); d.arc((24, 6, 45, 30), 120, 240, fill=hexa('#ffffff'), width=2); r_(d, 6, 9, 26, 4, '#ff9ec2'); r_(d, 6, 10, 26, 1, '#ffffff')
def mugp(d, fr): r_(d, 7, 9, 21, 23, '#f4573f'); r_(d, 7, 9, 21, 3, '#7d4f2b'); d.arc((24, 13, 35, 26), 270, 90, fill=hexa('#f4573f'), width=3); r_(d, 12, 3, 2, 4, '#ffffff'); r_(d, 19, 1, 2, 5, '#ffffff'); r_(d, 4, 33, 28, 3, '#d6dfea')
def petri(d, fr): E_(d, 2, 7, 35, 32, '#d8f0ff'); E_(d, 5, 10, 32, 29, '#ffe9b0'); [E_(d, x, y, x + r, y + r, c) for x, y, r, c in ((8, 21, 4, '#f4573f'), (25, 22, 3, '#4cc38a'), (17, 25, 3, '#8062d6'), (23, 11, 3, '#5aa9f0'), (10, 13, 2, '#4cc38a'))]
def office(d, fr): r_(d, 8, 5, 22, 32, '#9fb6cc'); [r_(d, 11 + x * 6, 21 + y * 5, 4, 3, '#ffe58a' if (x, y) == (1, 1) else '#4a5f7d') for x in range(3) for y in range(2)]; r_(d, 16, 32, 6, 5, '#7d4f2b'); r_(d, 6, 3, 26, 3, '#5e7690')
def turtle(d, fr): E_(d, 14, 12, 37, 36, '#1f8a55'); [r_(d, x, y, 4, 4, '#4cc38a') for x, y in ((20, 17), (27, 17), (18, 24), (25, 25), (31, 23))]; E_(d, 2, 6, 20, 24, '#9bd67a'); r_(d, 10, 22, 8, 12, '#9bd67a'); r_(d, 9, 30, 4, 3, '#f4573f'); r_(d, 15, 30, 4, 3, '#f4573f')
def bridge(d, fr): r_(d, 0, 22, 38, 5, '#e2503f'); r_(d, 5, 3, 6, 33, '#e2503f'); r_(d, 27, 3, 6, 33, '#e2503f'); r_(d, 11, 10, 16, 12, '#f27a62'); r_(d, 0, 33, 38, 5, '#5aa9f0'); [r_(d, 3 + k * 7, 34 + k % 2, 4, 1, '#ffffff') for k in range(5)]
def bat(d, fr): P_(d, [(0, 12), (12, 18), (12, 30), (4, 27)], '#5a4a8a'); P_(d, [(37, 12), (25, 18), (25, 30), (33, 27)], '#5a4a8a'); P_(d, [(9, 1), (16, 9), (9, 13)], '#7a66b0'); P_(d, [(28, 1), (21, 9), (28, 13)], '#7a66b0'); E_(d, 8, 7, 29, 27, '#7a66b0'); r_(d, 11, 27, 16, 11, '#2b2350'); r_(d, 16, 27, 6, 8, '#ffffff'); r_(d, 15, 22, 2, 3, '#ffffff'); r_(d, 21, 22, 2, 3, '#ffffff')
def watch(d, fr): r_(d, 16, 1, 6, 5, '#93a4ba'); E_(d, 4, 5, 33, 34, '#d6dfea'); E_(d, 7, 8, 30, 31, '#ffffff'); r_(d, 18, 9, 2, 3, '#f4573f'); r_(d, 27, 19, 3, 2, INK); r_(d, 8, 19, 3, 2, INK); P_(d, [(29, 4), (34, 8), (31, 10)], '#93a4ba')
def hog(d, fr): [P_(d, [(19, 20), (x, y), (x + 5, y + 4)], '#7d4f2b') for x, y in ((0, 16), (0, 9), (4, 3), (10, 0), (17, 0), (24, 0), (30, 3), (33, 9), (33, 16))]; E_(d, 5, 6, 32, 32, '#7d4f2b'); E_(d, 8, 12, 29, 32, '#f6d9b0'); E_(d, 16, 21, 21, 25, INK_H); suit(d, '#1f8a55', 32)
INK_H = '#171b2e'
def fox(d, fr): P_(d, [(4, 2), (15, 10), (6, 17)], '#ff8a3d'); P_(d, [(33, 2), (22, 10), (31, 17)], '#ff8a3d'); P_(d, [(4, 13), (33, 13), (19, 32)], '#ff8a3d'); r_(d, 8, 9, 22, 7, '#ff8a3d'); P_(d, [(6, 19), (19, 32), (14, 20)], '#ffffff'); P_(d, [(32, 19), (19, 32), (24, 20)], '#ffffff'); r_(d, 18, 28, 3, 3, INK_H); r_(d, 11, 33, 16, 5, '#34455f')
def camel(d, fr): E_(d, 18, 16, 37, 38, '#d9a45a'); r_(d, 8, 14, 8, 24, '#e8b86a'); E_(d, 3, 3, 21, 20, '#e8b86a'); E_(d, 0, 11, 13, 21, '#f4cd8a'); r_(d, 17, 1, 3, 5, '#d9a45a'); r_(d, 8, 26, 9, 3, '#f4573f'); r_(d, 6, 1, 12, 3, '#ffffff'); r_(d, 6, 4, 12, 1, '#f4573f')
def phant(d, fr): E_(d, 0, 4, 15, 26, '#8ea2bb'); E_(d, 22, 4, 37, 26, '#8ea2bb'); E_(d, 7, 3, 30, 27, '#a9bbd0'); r_(d, 16, 20, 7, 16, '#a9bbd0'); r_(d, 16, 25, 7, 1, '#8ea2bb'); r_(d, 16, 29, 7, 1, '#8ea2bb'); r_(d, 11, 24, 3, 6, '#ffffff'); r_(d, 25, 24, 3, 6, '#ffffff'); r_(d, 6, 32, 9, 6, '#34455f'); r_(d, 24, 32, 8, 6, '#34455f')
def clock(d, fr): P_(d, [(8, 8), (19, 0), (30, 8)], '#7d4f2b'); r_(d, 9, 8, 20, 30, '#9a6236'); E_(d, 11, 8, 26, 23, '#fff6de'); r_(d, 15, 26, 8, 12, '#5a3320'); x = (17, 19, 18)[fr]; r_(d, 18, 26, 1, 6, '#ffcf47'); E_(d, x - 1, 31, x + 2, 34, '#ffcf47')
def parrot(d, fr): E_(d, 7, 3, 30, 27, '#4cc38a'); r_(d, 9, 20, 20, 18, '#4cc38a'); P_(d, [(26, 12), (36, 15), (28, 22)], '#ffcf47'); r_(d, 12, 0, 3, 5, '#f4573f'); r_(d, 16, 0, 3, 4, '#ffcf47'); r_(d, 5, 24, 6, 13, '#f4573f'); r_(d, 14, 28, 10, 8, '#ffcf47'); E_(d, 17, 8, 27, 18, '#ffffff')
def bull(d, fr): P_(d, [(0, 2), (4, 1), (6, 9), (12, 9), (8, 14), (2, 11)], '#fff6de'); P_(d, [(37, 2), (33, 1), (31, 9), (25, 9), (29, 14), (35, 11)], '#fff6de'); E_(d, 8, 7, 29, 30, '#b0563a'); E_(d, 11, 18, 26, 31, '#f0bfa0'); r_(d, 14, 22, 2, 2, INK_H); r_(d, 21, 22, 2, 2, INK_H); suit(d, '#1f8a55', 32)
def sheet_(d, fr): r_(d, 7, 2, 24, 33, '#ffffff'); r_(d, 10, 5, 18, 2, '#5aa9f0'); [r_(d, 10, 24 + k * 3, 14 + k % 2 * 3, 1, '#93a4ba') for k in range(3)]; r_(d, 13, 35, 4, 3, '#34455f'); r_(d, 21, 35, 4, 3, '#34455f')
def glass(d, fr): r_(d, 7, 2, 24, 4, '#9a6236'); r_(d, 7, 33, 24, 4, '#9a6236'); P_(d, [(10, 6), (27, 6), (27, 13), (20, 19), (27, 26), (27, 33), (10, 33), (10, 26), (17, 19), (10, 13)], '#d8f0ff'); P_(d, [(12, 33), (19, 27), (26, 33)], '#ffcf47'); r_(d, 18, 19, 2, 8, '#ffcf47')


def twins(src, **kw):
    a = person(src, **kw); out = []
    for f in a:
        im = Image.new('RGBA', (N, N)); s = f.resize((44, 44), 0); im.alpha_composite(s.transpose(Image.FLIP_LEFT_RIGHT), (-0, 6)); im.alpha_composite(s, (32, 32)); out.append(im)
    return out


FACES = {
    29: Thing(gary, [], None).f, 30: Thing(brenda, [], None).f, 31: Thing(agi, [], None).f, 32: Thing(summa, [], None).f, 33: Thing(intern, [], None).f,
    34: person(16, '#2b2138', '#8a5230', '#ffcf47', wear=['gold glasses']), 35: person(13, '#5a2f22', '#e0a272', '#1f8a55'), 36: person(15, '#c8843a', None, '#3f7fd0', wear=['badge']), 37: person(14, '#d8d8e4', '#ffc9a8', '#7d5a34', flip=True),
    38: person(13, '#e8e2d2', '#ffd9c0', '#7fc9dc', wear=['glasses']), 39: person(11, '#a8382f', '#ffd9c0', '#34455f', wear=['gold glasses']), 40: person(16, '#d0562a', '#ffd0b0', '#4cc38a', flip=True), 41: person(16, '#c9ccd8', '#ffc9a8', '#ffffff', flip=True, wear=['hat:nurse']),
    42: person(9, '#2b2138', '#d99a66', '#8fd0ff', flip=True, wear=['scope']), 43: person(11, '#1f1a33', '#b5733f', '#c93a7c', flip=True, wear=['red glasses']), 44: person(13, '#a78be0', '#ffd9c0', '#5a3f8f', flip=True, wear=['pearls']), 45: person(21, '#d8361f', None, '#f4573f', flip=True, wear=['hat:flame']),
    46: person(14, '#8f7f70', '#ffc9a8', '#5e6b86', wear=['hat:caps', 'badge']), 47: person(12, '#e9e0d0', '#e0a272', '#8062d6', wear=['hat:moon']),
    48: Thing(plate, [(12, 13), (22, 13)], (16, 20, 6)).f, 49: Thing(rat, [(11, 14), (23, 14)], None, tie=(18, 31)).f, 50: Thing(buckets, [(5, 18), (11, 18), (23, 14), (29, 14)], (8, 25, 4)).f, 51: Thing(globe, [(12, 12), (22, 12)], (16, 21, 6), tie=(18, 31)).f, 52: Thing(tagp, [(12, 14), (22, 14)], (16, 23, 6)).f,
    53: Thing(venn, [(8, 14), (26, 14)], (16, 22, 5), tie=(18, 32)).f, 54: person(24, '#ff8a3d', None, '#5fe0b8', flip=True), 55: Thing(clip, [(12, 13), (22, 13)], (15, 21, 8)).f, 56: person(20, '#3a2a55', None, '#b89a3a', flip=True, wear=['hat:top']),
    57: Thing(tooth, [(12, 12), (22, 12)], (15, 20, 8)).f, 58: person(14, '#b9bec9', '#ffb79a', '#6b4a7a', wear=['hat:top', 'monocle']), 59: person(10, '#7d6a55', None, '#8a8f5a', flip=True, wear=['glasses', 'badge']), 60: Thing(ball, [(12, 15), (22, 15)], (15, 23, 8)).f,
    61: Thing(mugp, [(11, 16), (20, 16)], (14, 25, 6)).f, 62: Thing(petri, [(11, 15), (22, 15)], (16, 22, 5)).f, 63: person(15, '#6b3d22', '#c98a5a', '#4cc38a', flip=True, wear=['hat:band']), 64: Thing(office, [(13, 11), (21, 11)], (16, 18, 5)).f,
    65: person(12, '#4a3a2a', '#ffd9c0', '#34455f', flip=True, wear=['hat:cap']), 66: Thing(turtle, [(6, 12), (13, 12)], (7, 19, 5)).f, 67: person(11, '#c8843a', '#ffc9a8', '#b8322a'), 68: Thing(bridge, [(12, 13), (22, 13)], (16, 19, 6)).f,
    69: twins(9, hair='#6b3d22', top='#ffffff', wear=['scope']), 70: person(11, '#9aa0b0', '#ffd0b0', '#5e6b86', flip=True, wear=['glasses']), 71: Thing(bat, [(12, 14), (22, 14)], (16, 21, 5)).f, 72: Thing(watch, [(12, 15), (22, 15)], (15, 24, 8)).f,
    73: Thing(hog, [(11, 16), (23, 16)], (16, 28, 5)).f, 74: Thing(fox, [(10, 15), (24, 15)], None).f, 75: Thing(camel, [(7, 8), (13, 8)], (3, 17, 6)).f, 76: twins(13, hair='#3a2f4a', top='#2b2350'),
    77: Thing(phant, [(10, 13), (24, 13)], None).f, 78: Thing(clock, [(14, 12), (21, 12)], (16, 19, 6)).f, 79: Thing(parrot, [(21, 11)], (29, 18, 4)).f, 80: person(16, '#7a3b2a', '#f0b890', '#f4573f'),
    81: Thing(bull, [(11, 13), (23, 13)], (15, 28, 7)).f, 82: person(12, '#2b2138', '#b5733f', '#5aa9f0', wear=['badge']), 83: person(13, '#c8843a', '#ffd9c0', '#4aa0a8', flip=True, wear=['red glasses']), 84: Thing(sheet_, [(12, 10), (22, 10)], (15, 18, 8)).f, 85: Thing(glass, [(13, 9), (21, 9)], None, eye=2, white=False).f,
}


# 86 to 106: the investors and the in-laws, drawn from scratch in tools/investors.py
import investors
FACES.update({86 + i: investors.frames(n) for i, n in enumerate(investors.ORDER)})


# 107 and up: the employees of app/staff.js, in the same order. src: 9, 10, 12, 14, 15, 20 are men, 11, 13, 16 are women.
STAFF = [
    (15, '#2b2138', '#b5733f', '#4cc38a', ['badge']), (13, '#4a7a3a', '#ffd9c0', '#ffcf47', ['glasses']), (10, '#1f1a33', '#f0c8a0', '#8fd0ff', ['glasses']), (16, '#e9c46a', '#ffd9c0', '#ff9ec2', []), (12, '#1f1a33', '#a8673a', '#8062d6', ['headset']), (11, '#7a3b2a', '#ffd0b0', '#7d5a34', ['glasses']),
    (20, '#3a2a1f', '#d99a66', '#34455f', ['glasses']), (16, '#8a4b2a', '#ffc9a8', '#5fe0b8', ['headset']), (9, '#1f1a33', '#f0c8a0', '#ffffff', ['glasses']), (13, '#d8d8e4', '#ffd9c0', '#3f7fd0', ['badge']), (11, '#2b2138', '#e0a272', '#1f8a55', []), (15, '#1f1a33', '#7a4a2a', '#ff8a3d', ['gold glasses']),
    (16, '#a8382f', '#ffd9c0', '#8fd0ff', ['badge']), (12, '#5a2f22', '#e8b088', '#c93a7c', []), (13, '#1f1a33', '#c98a5a', '#ffcf47', ['pearls']), (11, '#e9e0d0', '#ffd9c0', '#8a8f5a', ['hat:band']), (10, '#1f1a33', '#a8673a', '#b8322a', []), (13, '#6b3d22', '#ffc9a8', '#2b2350', ['pearls', 'glasses']),
    (15, '#d0562a', '#ffd0b0', '#5aa9f0', []), (16, '#1f1a33', '#f0c8a0', '#8062d6', ['red glasses']), (14, '#5e4a3a', '#ffc9a8', '#e89a1c', []), (11, '#1f1a33', '#8a5230', '#ffffff', ['gold glasses']), (12, '#1f1a33', '#7a4a2a', '#7fc9dc', ['glasses']), (16, '#c9ccd8', '#ffc9a8', '#b89a3a', ['badge']),
    (9, '#c8843a', '#ffd0b0', '#4aa0a8', ['hat:cap']), (13, '#f0d890', '#ffd9c0', '#1f8a55', ['hat:net']), (20, '#8f7f70', '#ffc9a8', '#5e6b86', []), (16, '#2b2138', '#7a4a2a', '#ff9ec2', ['glasses']), (15, '#4a3a2a', '#ffd9c0', '#93a4ba', ['headset']), (11, '#1f1a33', '#c98a5a', '#5a3f8f', ['red glasses']),
    (10, '#e9c46a', '#ffd9c0', '#6b4a7a', ['badge']), (16, '#1f1a33', '#d99a66', '#f4573f', ['headset']), (9, '#5a2f22', '#ffc9a8', '#3f7fd0', []), (13, '#2b2138', '#a8673a', '#4cc38a', ['badge']), (12, '#d0a050', '#ffd0b0', '#8fd0ff', ['scope']), (11, '#1f1a33', '#f0c8a0', '#ffffff', ['scope']),
    (14, '#b9bec9', '#ffc9a8', '#ffffff', ['scope']), (13, '#3a2a1f', '#d99a66', '#c93a7c', ['glasses']), (10, '#3a2f4a', '#ffd0b0', '#2b2350', ['headset']), (16, '#5a2f22', '#c98a5a', '#ffcf47', []), (15, '#93a4ba', '#ffd9c0', '#7d4f2b', ['glasses']), (14, '#e9e0d0', '#ffd0b0', '#b8322a', ['hat:caps', 'monocle']),
    (11, '#f0d890', '#ffd9c0', '#34455f', ['headset']), (12, '#2b2138', '#8a5230', '#1f8a55', ['badge']), (16, '#93a4ba', '#e0a272', '#4aa0a8', ['gold glasses']), (20, '#1f1a33', '#e0a272', '#8062d6', ['gold glasses']), (13, '#c8843a', '#ffd0b0', '#e89a1c', ['red glasses']), (14, '#6b3d22', '#e8b088', '#34455f', ['badge']),
    (11, '#5a3f8f', '#d99a66', '#5fe0b8', ['glasses'])]
FACES.update({107 + i: person(src, hair, skin, top, flip=i % 3 == 1, wear=wear) for i, (src, hair, skin, top, wear) in enumerate(STAFF)})


def build():
    out = Image.new('RGBA', (N * 3, N * len(FACES)))
    for k, fs in FACES.items():
        strip = Image.new('RGBA', (N * 3, N)); [strip.paste(im, (f * N, 0)) for f, im in enumerate(fs)]
        strip.putalpha(strip.getchannel('A').point(lambda a: 255 if a > 110 else 0)); out.paste(strip.quantize(36, Image.Quantize.FASTOCTREE).convert('RGBA'), (0, (k - 29) * N))
    out.save(HERE / '../app/assets/actors2.webp', lossless=True, method=6); return out


if __name__ == '__main__':
    im = build(); print(im.size, (HERE / '../app/assets/actors2.webp').stat().st_size, 'bytes')
