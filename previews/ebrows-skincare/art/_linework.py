"""Line work for the final Ebrows design, adapted from direction B's generator (directions/b/_build.py):
the face map for /services/, the hair-stroke divider and the hair-stroke underline.
Writes packages/template/src/designs/esthetics-skincare/linework.js. Run: python3 art/_linework.py
The hair is redrawn here: it now has volume at the crown and falls past the jaw to the shoulders in loose
strands of different lengths, so it reads as long hair instead of a hood."""
import math, random, os, re, json, sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', '..', '..', 'packages', 'template', 'src', 'designs', 'esthetics-skincare', 'linework.js')
INK = '#3a2d26'; GOLD = '#b8892e'; ROSE = '#b9695c'


def ss(a, b, x):
    t = max(0, min(1, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def f(v):
    return f'{v:.1f}'


def brow(rnd, pts_fn, thick_fn, n, length=(5, 8), width=.95, stand=-72, flip=1, klass='s', delay_span=900, op=(.62, .96)):
    out = []
    for _ in range(n):
        t = rnd.random() ** .9
        v = rnd.uniform(-1, 1)
        x0, y0 = pts_fn(t)
        xa, ya = pts_fn(max(0, t - .01)); xb, yb = pts_fn(min(1, t + .01))
        slope = math.atan2(yb - ya, (xb - xa) * flip)
        py = y0 + v * thick_fn(t) * .92
        lean = ss(0, .24, t)
        ang = (1 - lean) * math.radians(stand) + lean * (slope - math.radians(15 + 9 * v))
        L = rnd.uniform(*length) * (1 - .42 * t)
        dx, dy = math.cos(ang) * L * flip, math.sin(ang) * L
        bend = rnd.uniform(-2, 2)
        mx, my = x0 + dx / 2 - dy * .12 * bend, py + dy / 2 + dx * .12 * bend
        d = int(t * delay_span + rnd.uniform(0, 140))
        out.append(f'<path class="{klass}" pathLength="1" style="--i:{d}" d="M{f(x0)},{f(py)} Q{f(mx)},{f(my)} {f(x0 + dx)},{f(py + dy)}" '
                   f'stroke-opacity="{rnd.uniform(*op):.2f}"/>')
    return f'<g fill="none" stroke="{INK}" stroke-width="{width}" stroke-linecap="round">' + ''.join(out) + '</g>'


def soft_brow(x_head, y_base, w, side, rise=14, tail=9, head=7.2, arch=.64):
    def c(t):
        if t < arch:
            y = y_base - rise * math.sin(t / arch * math.pi / 2)
        else:
            u = (t - arch) / (1 - arch); y = y_base - rise + tail * u ** 1.5
        return x_head + side * w * t, y
    def h(t):
        return head * (1 - t) ** .62 + .5
    return c, h


def sp(d, i, cls='s', extra=''):
    return f'<path class="{cls}" pathLength="1" style="--i:{int(i)}" d="{d}" {extra}/>'


def mirror(x):
    return 640 - x


def face():
    rnd = random.Random(7)
    parts = []
    parts.append(
        '<defs><radialGradient id="fm-blush"><stop offset="0" stop-color="#e6b9a4" stop-opacity=".55"/>'
        '<stop offset="1" stop-color="#e6b9a4" stop-opacity="0"/></radialGradient>'
        '<radialGradient id="fm-glow"><stop offset="0" stop-color="#f6e3c4" stop-opacity=".9"/>'
        '<stop offset="1" stop-color="#f6e3c4" stop-opacity="0"/></radialGradient></defs>')
    parts.append('<g class="fm-wash"><ellipse cx="212" cy="452" rx="62" ry="50" fill="url(#fm-blush)"/>'
                 '<ellipse cx="428" cy="452" rx="62" ry="50" fill="url(#fm-blush)"/>'
                 '<ellipse cx="320" cy="232" rx="120" ry="52" fill="url(#fm-glow)"/></g>')
    base = []
    jawL = 'M144,290 C140,376 150,468 196,552 C224,604 266,666 320,666'
    jawR = 'M496,290 C500,376 490,468 444,552 C416,604 374,666 320,666'
    base.append(sp(jawL, 0, 's line', 'stroke-width="1.5"'))
    base.append(sp(jawR, 120, 's line', 'stroke-width="1.5"'))
    base.append(sp('M250,632 C252,676 246,716 232,742 C204,768 150,780 96,800', 700, 's line', 'stroke-width="1.3" stroke-opacity=".7"'))
    base.append(sp('M390,632 C388,676 394,716 408,742 C436,768 490,780 544,800', 780, 's line', 'stroke-width="1.3" stroke-opacity=".7"'))
    base.append(sp('M286,770 C304,782 336,782 354,770', 1000, 's line', 'stroke-width="1" stroke-opacity=".4"'))
    # hair: a centre part with lift at the crown, swept out past the temples, then falling in loose strands of
    # different lengths to the shoulders. The strands stay outside the jaw line so the face is never boxed in.
    hair = []
    n = 17
    for side in (-1, 1):
        for k in range(n):
            u = k / (n - 1)                  # 0 = outer silhouette, 1 = the strand that frames the face
            j = lambda a: rnd.uniform(-a, a)
            sx = 320 + side * (1 + 5 * u) + j(1); sy = 74 + 40 * u + j(1.5)
            wx = 214 - 30 * u + j(2)         # half-width at the temple
            ty = 262 - 26 * u + j(4)
            mx = wx + 10 * (1 - u) - 2 * u + j(3); my = 452 + j(10)
            ey = 742 - 120 * u ** 1.1 + j(16) + (14 if k % 3 == 1 else 0)
            ex = 196 - 30 * u + 12 * math.sin(k * 1.9) + j(3)
            X = lambda v: 320 + side * v
            d = (f'M{f(sx)},{f(sy)} C{f(X(wx * .62))},{f(sy - 14 + 8 * u)} {f(X(wx))},{f(ty - 118)} {f(X(wx))},{f(ty)} '
                 f'S{f(X(mx + 9))},{f(my - 84)} {f(X(mx))},{f(my)} '
                 f'S{f(X(ex + 16 - 8 * u))},{f(ey - 92)} {f(X(ex))},{f(ey)}')
            hair.append(sp(d, 150 + k * 42 + (0 if side < 0 else 60), 's line',
                           f'stroke-width="{1.25 - .35 * u:.2f}" stroke-opacity="{.8 - .34 * u:.2f}"'))
    # a few short strands at the part so the crown is not one clean arc
    for side in (-1, 1):
        for k in range(4):
            x0 = 320 + side * (3 + 2 * k); y0 = 108 + 6 * k
            d = f'M{f(x0)},{f(y0)} Q{f(x0 + side * (34 + 10 * k))},{f(y0 + 2)} {f(x0 + side * (78 + 16 * k))},{f(y0 + 34 + 9 * k)}'
            hair.append(sp(d, 500 + k * 60, 's line', f'stroke-width=".8" stroke-opacity="{.4 - .05 * k:.2f}"'))
    base += hair
    base.append(sp('M296,330 C292,380 290,424 284,452', 520, 's line', 'stroke-width="1.15" stroke-opacity=".6"'))
    base.append(sp('M286,456 C276,466 282,480 297,476', 640, 's line', 'stroke-width="1.25" stroke-opacity=".75"'))
    base.append(sp('M354,456 C364,466 358,480 343,476', 700, 's line', 'stroke-width="1.25" stroke-opacity=".75"'))
    base.append(sp('M306,482 Q320,489 334,482', 760, 's line', 'stroke-width="1.15" stroke-opacity=".6"'))
    base.append(sp('M316,500 L315,516', 820, 's line', 'stroke-width=".9" stroke-opacity=".35"'))
    base.append(sp('M300,606 Q320,614 340,606', 880, 's line', 'stroke-width="1" stroke-opacity=".4"'))
    parts.append(f'<g class="fm-base" fill="none" stroke="{INK}" stroke-linecap="round" stroke-linejoin="round">' + ''.join(base) + '</g>')

    b = []
    for side in (-1, 1):
        c, h = soft_brow(320 + side * 28, 308, 116, side, rise=16, tail=9, head=9)
        b.append(brow(random.Random(11 if side < 0 else 12), c, h, 210, length=(7, 12.5), width=1.15, flip=side))
    parts.append('<g class="fm-z fm-brows" data-zone="brows">' + ''.join(b) + '</g>')

    e = []
    for side in (-1, 1):
        X = (lambda x: x) if side > 0 else mirror
        xi, yi, xo, yo, cx, cy = 356, 364, 446, 357, 402, 392
        lid = f'M{X(xi)},{yi} Q{X(cx)},{cy} {X(xo)},{yo}'
        crease = f'M{X(364)},{347} Q{X(404)},{333} {X(442)},{345}'
        g = [sp(crease, 0, 's line', 'stroke-width="1" stroke-opacity=".38"'),
             sp(lid, 60, 's line', 'stroke-width="1.5" stroke-opacity=".9"')]
        r2 = random.Random(21)
        for k in range(15):
            u = .06 + .92 * k / 14
            px = (1 - u) ** 2 * xi + 2 * u * (1 - u) * cx + u * u * xo
            py = (1 - u) ** 2 * yi + 2 * u * (1 - u) * cy + u * u * yo
            fan = -.5 + 1.25 * u
            L = (8 + 7 * math.sin(u * math.pi * .9)) * r2.uniform(.85, 1.1)
            ex, ey = px + math.sin(fan) * L, py + math.cos(fan) * L
            qx, qy = px + math.sin(fan) * L * .5 - 1.2, py + math.cos(fan) * L * .55
            g.append(sp(f'M{f(X(px))},{f(py)} Q{f(X(qx))},{f(qy)} {f(X(ex))},{f(ey)}', 180 + k * 28, 's line',
                        'stroke-width="1" stroke-opacity=".8"'))
        liner = f'M{X(xi + 3)},{yi + 1} Q{X(cx)},{cy + .5} {X(xo)},{yo} L{X(xo + 9)},{yo - 7}'
        g.append(sp(liner, 0, 's liner', 'stroke-width="3.1"'))
        e.append(''.join(g))
    parts.append(f'<g class="fm-z fm-eyes" data-zone="eyes" fill="none" stroke="{INK}" stroke-linecap="round" stroke-linejoin="round">' + ''.join(e) + '</g>')

    upper = 'M272,548 C290,538 305,529 314,533 Q320,537 326,533 C335,529 350,538 368,548'
    mid = 'M272,548 Q296,553 320,551 Q344,553 368,548'
    lower = 'M278,553 C296,580 344,580 362,553'
    lp = [sp(upper, 0, 's line', 'stroke-width="1.35" stroke-opacity=".85"'),
          sp(mid, 120, 's line', 'stroke-width="1.2" stroke-opacity=".8"'),
          sp(lower, 240, 's line', 'stroke-width="1.35" stroke-opacity=".85"')]
    r3 = random.Random(31)
    hatch = []
    def up_y(x):
        a = abs(x - 320)
        return 534 + (a - 6) * .31 if a > 6 else 536 - a * .4
    def mid_y(x):
        return 551.5 - (abs(x - 320) / 48) ** 2 * 3
    def low_y(x):
        return 553 + 20.5 * (1 - ((x - 320) / 42) ** 2) if abs(x - 320) < 42 else 553
    for k in range(64):
        x = 277 + 86 * k / 63 + r3.uniform(-.6, .6)
        lean = (x - 320) * .035
        y0, y1 = up_y(x) + 1.6, mid_y(x) - 1.2
        if y1 - y0 > 2:
            hatch.append(sp(f'M{f(x)},{f(y0)} Q{f(x + lean * 2)},{f((y0 + y1) / 2)} {f(x + lean)},{f(y1)}', 300 + k * 9, 's hatch',
                            f'stroke-opacity="{r3.uniform(.5, .9):.2f}"'))
        y2, y3 = mid_y(x) + 2.2, low_y(x) - 1.8
        if y3 - y2 > 2 and abs(x - 320) < 41:
            hatch.append(sp(f'M{f(x)},{f(y2)} Q{f(x - lean * 2)},{f((y2 + y3) / 2)} {f(x - lean)},{f(y3)}', 420 + k * 9, 's hatch',
                            f'stroke-opacity="{r3.uniform(.5, .9):.2f}"'))
    parts.append(f'<g class="fm-z fm-lips" data-zone="lips" transform="translate(320 552) scale(1.14) translate(-320 -552)" fill="none" stroke="{INK}" stroke-linecap="round">' + ''.join(lp)
                 + f'<g stroke="{ROSE}" stroke-width="1.05">' + ''.join(hatch) + '</g></g>')

    sk = []
    arcs = ['M364,438 Q416,446 462,404', 'M360,458 Q420,472 470,428', 'M366,480 Q420,496 464,458',
            'M250,222 Q320,204 390,222', 'M268,246 Q320,232 372,246']
    arcs += [re.sub(r'(\d+),', lambda m: f'{640 - int(m.group(1))},', a) for a in arcs[:3]]
    for i, a in enumerate(arcs):
        sk.append(sp(a, i * 110, 's care', f'stroke-opacity="{.95 - .12 * (i % 3):.2f}"'))
    for (x, y, r, d) in [(474, 474, 7, 500), (168, 392, 5, 620), (408, 196, 6, 740), (232, 190, 4, 860)]:
        sk.append(sp(f'M{x},{y - r} V{y + r} M{x - r},{y} H{x + r}', d, 's care glint'))
    parts.append(f'<g class="fm-z fm-skin" data-zone="skin" fill="none" stroke="{GOLD}" stroke-width="1.3" stroke-linecap="round">' + ''.join(sk) + '</g>')

    lead = [('brows', 'M186,300 H112 L74,262', 186, 300), ('eyes', 'M446,372 H540 L572,340', 446, 372),
            ('lips', 'M264,558 H150 L112,596', 264, 558), ('skin', 'M452,470 H548 L580,502', 452, 470)]
    L = ''.join(f'<g class="fm-lead" data-zone="{z}"><path d="{d}"/><circle cx="{x}" cy="{y}" r="3.2"/></g>' for z, d, x, y in lead)
    parts.append(f'<g class="fm-leads" fill="none" stroke="{GOLD}" stroke-width="1">{L}</g>')
    return ''.join(parts)


def divider(seed=5, n=46, w=320):
    rnd = random.Random(seed); out = []
    for k in range(n):
        u = k / (n - 1)
        x = 8 + (w - 16) * u
        env = math.sin(u * math.pi) ** .7
        L = 6 + 15 * env * rnd.uniform(.8, 1.1)
        ang = math.radians(-78 + 62 * u)
        dx, dy = math.cos(ang) * L, math.sin(ang) * L
        y = 30
        out.append(f'<path class="s" pathLength="1" style="--i:{int(u * 700)}" d="M{f(x)},{y} Q{f(x + dx * .4 - 1.5)},{f(y + dy * .55)} {f(x + dx)},{f(y + dy)}" '
                   f'stroke-opacity="{.45 + .5 * env:.2f}"/>')
    return ''.join(out)


def underline():
    rnd = random.Random(9); out = []
    for k in range(34):
        u = k / 33
        x = 4 + 292 * u; L = 9 + 9 * math.sin(u * math.pi)
        ang = math.radians(-34 + 22 * u + rnd.uniform(-5, 5))
        out.append(f'<path class="s" pathLength="1" style="--i:{int(u * 600)}" d="M{f(x)},{f(16 + 3 * math.sin(u * 3.1))} q{f(math.cos(ang) * L * .5)},{f(math.sin(ang) * L * .5 - 1)} '
                   f'{f(math.cos(ang) * L)},{f(math.sin(ang) * L)}" stroke-opacity="{.55 + .4 * math.sin(u * math.pi):.2f}"/>')
    return ''.join(out)


if __name__ == '__main__':
    fc = face()
    if '--test' in sys.argv:
        open(sys.argv[-1], 'w').write('<body style="margin:0;background:#faf4ed"><div style="width:640px;margin:20px auto">'
            f'<svg viewBox="0 0 640 820" fill="none">{fc}</svg></div><style>.liner,.hatch,.care{{opacity:0}}</style>')
    else:
        js = ('// Generated by previews/ebrows-skincare/art/_linework.py. Do not edit by hand.\n'
              '// FACE: the /services/ face map (viewBox 0 0 640 820). DIVIDER: hair-stroke divider (0 0 320 36). ULINE: hair-stroke underline (0 0 300 20).\n'
              f'export const FACE = {json.dumps(fc)};\nexport const DIVIDER = {json.dumps(divider())};\nexport const ULINE = {json.dumps(underline())};\n')
        open(OUT, 'w').write(js); print('linework.js', len(js) // 1024, 'KB')
