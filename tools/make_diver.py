# Makes site/diver.bin, the visitor in site/diver.js: a figure in diving gear with bones, modeled here from rounded shapes that melt into one another.
#   .venv/bin/python tools/make_diver.py
# She stands with her feet at 0, facing +z, her left side at +x, meters. LOOK is what makes a likeness: change it and run this again.
import gzip, json, os, struct
import numpy as np
V = lambda *a: np.array(a, float)
HERE = os.path.dirname(os.path.abspath(__file__))

LOOK = dict(  # Virtual Justine, by eye from photographs that Justine sent. The photographs are not kept here
    height=1.702,      # barefoot and without the hat
    skin=(.74, .485, .365), lips=(.60, .27, .25), hair=(.040, .023, .016), brow=(.105, .062, .045), iris=(.115, .055, .027),
    long=1.13,         # how much longer the face is from the eyes down
    face_w=.975, jaw_w=1.0, chin=0.0, nose=1.10, cheek=1.12)
SUIT, TRIM, HAT, TANK, VEST, RUBBER, METAL, FIN = (.045, .05, .06), (.86, .56, .06), (.44, .060, .038), (.88, .60, .07), (.060, .066, .078), (.05, .05, .055), (.62, .63, .64), (.88, .62, .05)
GLOVE = (.60, .74, .05)

# ---- bones: name, parent, where it turns
BONES = [('hips', None, (0, .93, 0)), ('spine', 'hips', (0, 1.06, -.005)), ('chest', 'spine', (0, 1.21, -.01)), ('neck', 'chest', (0, 1.435, -.01)), ('head', 'neck', (0, 1.505, .005)),
         ('jaw', 'head', (0, 1.545, .02)), ('lids', 'head', (0, 1.602, .062)),
         ('armL', 'chest', (.165, 1.385, -.01)), ('foreL', 'armL', (.262, 1.135, -.015)), ('handL', 'foreL', (.325, .905, .025)),
         ('armR', 'chest', (-.165, 1.385, -.01)), ('foreR', 'armR', (-.262, 1.135, -.015)), ('handR', 'foreR', (-.325, .905, .025)),
         ('legL', 'hips', (.088, .90, 0)), ('shinL', 'legL', (.10, .495, .012)), ('footL', 'shinL', (.105, .095, -.02)), ('finL', 'footL', (.115, .03, .20)),
         ('legR', 'hips', (-.088, .90, 0)), ('shinR', 'legR', (-.10, .495, .012)), ('footR', 'shinR', (-.105, .095, -.02)), ('finR', 'footR', (-.115, .03, .20))]
NAME = [b[0] for b in BONES]; AT = {b[0]: V(*b[2]) for b in BONES}

# ---- shapes: how far a point is from the surface, less than 0 inside
L = lambda q: np.sqrt((q * q).sum(-1))
def cone(p, a, b, ra, rb):
    a, b = V(*a), V(*b); d = b - a; t = np.clip(((p - a) @ d) / (d @ d), 0, 1)
    return L(p - a - t[..., None] * d) - (ra + (rb - ra) * t)
def egg(p, c, r):
    q = p - V(*c); r = V(*r); k = L(q / r); return k * (k - 1) / np.maximum(L(q / (r * r)), 1e-9)
def box(p, c, h, r=0.):
    q = np.abs(p - V(*c)) - (V(*h) - r); return L(np.maximum(q, 0)) + np.minimum(q.max(-1), 0) - r
def ring(p, c, R, r, n=(0, 1, 0), sq=(1, 1)):  # sq squeezes it along x and z
    q = p - V(*c); n = V(*n) / np.linalg.norm(n); h = q @ n; f = q - h[..., None] * n; return np.hypot(np.sqrt((f[..., 0] / sq[0])**2 + f[..., 1]**2 + (f[..., 2] / sq[1])**2) - R, h) - r
def tube(p, P, r):
    d = np.full(p.shape[:-1], 9.)
    for a, b in zip(P[:-1], P[1:]): d = np.minimum(d, cone(p, a, b, r, r))
    return d
def curve(P, n=14):  # a smooth line through points
    P = [2 * V(*P[0]) - V(*P[1])] + [V(*q) for q in P] + [2 * V(*P[-1]) - V(*P[-2])]; o = []
    for a, b, c, d in zip(P, P[1:], P[2:], P[3:]):
        for t in np.linspace(0, 1, n, endpoint=False): o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    return o + [P[-2]]
def melt(a, b, k):
    h = np.clip(.5 + .5 * (b - a) / k, 0, 1); return b + (a - b) * h - k * h * (1 - h)
def both(a, b, k=.010): return -melt(-a, -b, k)  # inside both, with a rounded edge
def rot(p, c, ax, deg):  # turn the points about c, so that the shape is turned the other way
    a = np.radians(deg); i, j = [(1, 2), (2, 0), (0, 1)][ax]; q = p - V(*c); o = q.copy(); o[..., i] = np.cos(a) * q[..., i] + np.sin(a) * q[..., j]; o[..., j] = -np.sin(a) * q[..., i] + np.cos(a) * q[..., j]; return o + V(*c)
flip = lambda p: p * V(-1, 1, 1)
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# ---- the body in its suit, by bone
def limbs(p):
    o = {}
    o['hips'] = melt(egg(p, (0, .925, -.008), (.166, .118, .114)), egg(p, (0, .90, -.045), (.13, .085, .08)), .05)
    o['spine'] = cone(p, (0, 1.02, -.005), (0, 1.13, -.005), .118, .118)
    o['spine'] = np.minimum(o['spine'], egg(p, (0, 1.07, -.005), (.128, .13, .098)))
    c = egg(p, (0, 1.245, -.01), (.148, .165, .104)); c = melt(c, cone(p, (-.135, 1.375, -.015), (.135, 1.375, -.015), .052, .052), .07); c = melt(c, egg(p, (0, 1.25, .035), (.125, .075, .08)), .05); o['chest'] = c
    o['neck'] = cone(p, (0, 1.40, -.015), (0, 1.462, -.008), .062, .053)
    for s, g in (('L', 1), ('R', -1)):
        q = p if g > 0 else flip(p); A, F, H, G, S, K = (AT[n + 'L'] for n in ('arm', 'fore', 'hand', 'leg', 'shin', 'foot'))
        o['arm' + s] = cone(q, A, F, .053, .040); o['fore' + s] = np.minimum(cone(q, F, F * .45 + H * .55, .040, .037), cone(q, F * .5 + H * .5, H, .037, .028))
        o['leg' + s] = melt(cone(q, G - V(0, .02, 0), S, .086, .055), egg(q, (.098, .78, .008), (.083, .17, .086)), .04)
        o['shin' + s] = melt(cone(q, S, K, .053, .037), egg(q, (.105, .37, -.022), (.051, .12, .053)), .03)
        o['foot' + s] = cone(q, K, K + V(0, -.03, .05), .037, .035)
    return o
def body(p):
    d = None
    for v in limbs(p).values(): d = v if d is None else melt(d, v, .035)
    return d
SMOOTH = lambda p: weights(p, limbs(p), .012)
def weights(p, o, t):
    k = np.stack([o.get(n, np.full(p.shape[:-1], 9.)) for n in NAME], -1); w = np.exp(-(k - k.min(-1, keepdims=True)) / t); return w / w.sum(-1, keepdims=True)
rigid = lambda n: lambda p: np.eye(len(NAME))[np.full(len(p), NAME.index(n))]
def suit_color(p):
    o = np.tile(V(*SUIT), (len(p), 1)); k = np.argmax(SMOOTH(p), -1)
    for s in 'LR': m = k == NAME.index('fore' + s); a, b = AT['fore' + s], AT['hand' + s]; o[m & (((p - a) @ (b - a)) / ((b - a) @ (b - a)) > .90)] = RUBBER
    return o
def suit_mark(p):
    # yellow stripes down the outside of the arms and legs, and a collar: how far inside the line, meters
    o = np.full(len(p), -.03); k = np.argmax(SMOOTH(p), -1)
    for i, n in enumerate(NAME):
        e = {'arm': 'fore', 'fore': 'hand', 'leg': 'shin', 'shin': 'foot'}.get(n[:-1]); m = k == i
        if not e or not m.any(): continue
        g = 1 if n[-1] == 'L' else -1; a, b = AT[n], AT[e + n[-1]]; t = ((p - a) @ (b - a)) / ((b - a) @ (b - a)); q = p - a - t[:, None] * (b - a); d = np.minimum(.013 - np.abs(q[:, 2]), q[:, 0] * g)
        if n[:-1] == 'fore': d = np.minimum(d, (.88 - t) * .27)
        o[m] = d[m]
    return np.maximum(o, p[:, 1] - 1.452)

# ---- hands, in gloves
def hand(p):
    q = p; H = AT['handL']; d = melt(cone(q, H, H + V(.012, -.035, .008), .027, .030), box(rot(q, H, 2, -14), H + V(.004, -.062, .008), (.017, .036, .036), .015), .02)
    for i, (z, l) in enumerate(((.036, .066), (.013, .076), (-.010, .071), (-.031, .054))):
        a = H + V(.022, -.088, z + .004); b = a + V(.006, -l * .55, z * .10); c = b + V(-.008, -l * .5, z * .05); d = melt(d, np.minimum(cone(q, a, b, .0108, .0100), cone(q, b, c, .0100, .0082)), .008)
    a = H + V(.006, -.035, .034); return melt(d, np.minimum(cone(q, a, a + V(-.004, -.035, .026), .0135, .0115), cone(q, a + V(-.004, -.035, .026), a + V(-.010, -.064, .032), .0115, .0088)), .012)

# ---- the head
E = V(.0318, 1.602, .0705)  # her left eye
def low(p): q = p.copy(); y = p[..., 1] - E[1]; q[..., 1] = E[1] + np.where(y < 0, y / LOOK['long'], y); return q
def face(p):
    p = low(p)
    w, j = LOOK['face_w'], LOOK['jaw_w']
    d = egg(p, (0, 1.632, -.004), (.074 * w, .098, .092)); d = melt(d, egg(p, (0, 1.572, .022), (.058 * w * j, .075, .066)), .04)
    d = melt(d, egg(p, (0, 1.522 - LOOK['chin'], .060), (.022 * j, .016, .018)), .035); d = melt(d, cone(p, (0, 1.42, -.012), (0, 1.55, -.012), .046, .046), .025)
    for q in (p, flip(p)):
        d = melt(d, egg(q, (.042 * w, 1.572, .058), (.024, .021, .018 * LOOK['cheek'])), .028)  # cheeks
        d = -melt(-d, egg(q, E + V(0, 0, .022), (.021, .0125, .017)), .014)  # eye sockets
        d = melt(d, cone(q, (.014, 1.624, .080), (.045, 1.625, .067), .0055, .005), .014)  # brow bones
        ear = egg(rot(q, (.074, 1.595, -.008), 1, 22), (.0765 * w, 1.597, -.010), (.0085, .029, .018)); ear = -melt(-ear, egg(q, (.088 * w, 1.600, -.004), (.008, .017, .010)), .008); d = melt(d, ear, .008)
    n = LOOK['nose']; d = melt(d, cone(p, (0, 1.612, .083), (0, 1.578, .100 + .006 * n), .0065, .0092 * n), .014)
    for q in (p, flip(p)): d = melt(d, egg(q, (.0095 * n, 1.5735, .094), (.0072, .0066, .0085)), .007)
    d = melt(d, egg(p, (0, 1.5458, .0822), (.0245, .0040, .0092)), .008); d = melt(d, egg(p, (0, 1.5380, .0805), (.0205, .0052, .0094)), .007)  # lips
    return d
def mouth(p):  # the lips once more in finer steps, just over the face, with the line between them
    d = face(p) - .0005; p = low(p); m = tube(p * V(1, 1, 0), curve([(-.029, 1.5450, 0), (-.015, 1.5422, 0), (0, 1.5414, 0), (.015, 1.5424, 0), (.030, 1.5480, 0)], 5), 0)  # the line of the mouth, a little higher on her left
    return d + .0024 * np.exp(-(m / .0016)**2) * smooth(.04, .06, p[..., 2])
def face_color(p):
    p = low(p)
    o = np.tile(V(*LOOK['skin']), (len(p), 1)); lip = smooth(1.15, .92, np.sqrt((p[:, 0] / .0275)**2 + ((p[:, 1] - 1.5418 - 3.5 * p[:, 0]**2) / .0080)**2)) * (p[:, 2] > .06)
    rosy = np.exp(-(((np.abs(p[:, 0]) - .042) / .018)**2 + ((p[:, 1] - 1.570) / .016)**2)) * (p[:, 2] > .02) + .7 * np.exp(-(p[:, 0] / .012)**2 - ((p[:, 1] - 1.577) / .012)**2) * (p[:, 2] > .08)
    o += rosy[:, None] * V(.05, -.055, -.05); return o + lip[:, None] * (V(*LOOK['lips']) - o)
def mouth_color(p):
    q = low(p); o = face_color(p); m = tube(q * V(1, 1, 0), curve([(-.029, 1.5450, 0), (-.015, 1.5422, 0), (0, 1.5414, 0), (.015, 1.5424, 0), (.030, 1.5480, 0)], 5), 0); return o * (1 - .62 * np.exp(-(m / .0013)**2))[:, None]
def face_w(p):
    p = low(p)
    w = np.zeros((len(p), len(NAME))); j = smooth(1.5425, 1.5390, p[:, 1]) * smooth(.0, .05, p[:, 2]) * smooth(1.492, 1.512, p[:, 1]); n = smooth(1.520, 1.480, p[:, 1]) * (1 - j)
    w[:, NAME.index('jaw')] = j; w[:, NAME.index('neck')] = n; w[:, NAME.index('head')] = 1 - j - n; return w
def drawn(p, lines, up):  # strands that lie on the skin, drawn from the front: points x, y and how thick
    f = np.abs(face(p)) - up; d = np.full(len(p), 9.); q = p * V(1, 1, 0)
    for L_ in lines:
        c = curve([(x, y, 0) for x, y, _ in L_], 6); w = np.interp(np.linspace(0, 1, len(c)), np.linspace(0, 1, len(L_)), [t for _, _, t in L_])
        for a, b, ra, rb in zip(c, c[1:], w, w[1:]): d = np.minimum(d, cone(q, a, b, ra, rb))
    return np.maximum(np.maximum(d, f), -p[:, 2])
ARCH = [(.0140, 1.6258, .0021), (.026, 1.6288, .0022), (.038, 1.6290, .0018), (.0515, 1.6235, .0009)]
def brows(p): return drawn(p, [ARCH, [(-x, y, t) for x, y, t in ARCH]], .0016)
def fringe(p): return drawn(p, [[(x, 1.690, k), (x + a * .30, 1.664, k * .9), (x + a * .65, (1.664 + y) / 2, k * .7), (x + a, y, .0006)] for x, a, y, k in ((-.024, -.034, 1.618, .0042), (-.016, -.030, 1.630, .0030), (-.010, -.018, 1.633, .0024), (-.006, -.006, 1.639, .0018), (.002, .010, 1.636, .0022), (.008, .024, 1.631, .0032), (.018, .032, 1.626, .0036), (.028, .032, 1.616, .0044))], .0030)
def hair(p):
    # falls from under the cap to the shoulders behind, where the tank is, and in two long locks in front
    low_ = 1.42; d = egg(p, (0, 1.635, -.012), (.086, .105, .100)); fall = np.full(len(p), 9.)
    for i, a in enumerate(np.linspace(-1.0, 1.0, 17)):
        t = np.pi + a * 1.72; x, z = np.sin(t), np.cos(t); e = .5 + .5 * np.sin(i * 7.3); fall = melt(fall, tube(p, curve([(x * .077, 1.665, z * .090 - .012), (x * (.088 + .003 * e), 1.59, z * .100 - .014), (x * (.090 + .010 * e), 1.48, z * .098 - .016), (x * (.086 + .012 * e), low_ + .03 * e, z * .092 - .010)], 5), .0155), .012)
    for g in (1, -1):
        for x, z, y, k in ((0, 0, 1.215, .0150), (.016, -.008, 1.245, .0135), (-.013, .003, 1.262, .0120)):
            c = curve([(g * .080, 1.655, .012), (g * (.087 + x * .4), 1.57, .022 + z), (g * (.092 + x), 1.475, .055 + z), (g * (.094 + x), 1.40, .110 + z), (g * (.088 + x), 1.31, .150 + z), (g * (.080 + x), y, .152 + z)], 6); w = k * np.interp(np.linspace(0, 1, len(c)), [0, .75, 1], [1, .95, .25])
            for a, b, ra, rb in zip(c, c[1:], w, w[1:]): fall = melt(fall, cone(p, a, b, ra, rb), .016)
    d = melt(np.maximum(d, -(p[:, 1] - 1.60)), fall, .016); return np.maximum(d, -box(p, (0, 1.56, .115), (.0605, .125, .085), .03)) + .0007 * np.sin(np.arctan2(p[:, 0], p[:, 2]) * 40)
def hat(p):
    # a knitted watch cap, tall and a little slack, with a turned up brim
    a = np.arctan2(p[:, 0], p[:, 2] + .008); rib = .0017 * np.abs(np.sin(a * 24)); q = rot(p, (0, 1.66, -.01), 0, -9)
    d = egg(q, (0, 1.672, -.012), (.0935, .112, .108)); d = melt(d, egg(q, (.004, 1.765, -.022), (.045, .034, .046)), .05); d = both(d, 1.660 - q[:, 1]) - .001 - rib
    b = both(np.abs(egg(q, (0, 1.660, -.010), (.0975, .16, .1115))) - .0078, np.abs(q[:, 1] - 1.669) - .0205, .008); return np.minimum(d, b - .0035 - rib)

# ---- the gear
def torso(p): o = limbs(p); return melt(melt(o['chest'], o['spine'], .05), o['hips'], .05)
def vest(p):
    d = np.abs(torso(p) - .017) - .0135; a = np.minimum(cone(p, (.150, 1.36, -.01), (.30, 1.27, -.01), .074, .074), cone(p, (-.150, 1.36, -.01), (-.30, 1.27, -.01), .074, .074))
    d = both(d, -a); d = both(d, p[:, 1] - 1.425); d = both(d, 1.045 - p[:, 1] - .05 * smooth(.02, .14, np.abs(p[:, 0]))); d = both(d, np.where(p[:, 2] > 0, .034 + .05 * smooth(1.30, 1.43, p[:, 1]) - np.abs(p[:, 0]), -1)); d = both(d, L(p - V(0, 1.45, -.01)) * -1 + .079)
    for q in (p, flip(p)): d = melt(d, box(rot(q, (.098, 1.13, .098), 1, 38), (.098, 1.135, .100), (.044, .052, .020), .014), .008)  # pockets
    return d
vest_mark = lambda p: np.minimum.reduce([.009 - np.abs(np.abs(p[:, 0]) - .108), p[:, 1] - 1.20, p[:, 2] + .02])
def belt(p):
    d = np.maximum(np.abs(limbs(p)['hips'] - .011) - .006, np.abs(p[:, 1] - .985) - .023); t = torso(p); d = both(np.abs(t - .012) - .010, np.abs(p[:, 1] - .990) - .024)
    for x, z in ((.105, .075), (-.105, .075), (.150, .0), (-.150, .0)): d = np.minimum(d, box(rot(p, (x, .99, z), 1, np.degrees(np.arctan2(x, z + .02))), (x, .99, z + .012), (.027, .030, .016), .007))
    return d
belt_mark = lambda p: .026 - torso(p)
T0, T1 = (0, .985, -.222), (0, 1.40, -.222)
def tank(p): return melt(np.maximum(cone(p, T0, T1, .087, .087), .955 - p[:, 1]), cone(p, (0, 1.44, -.222), (0, 1.505, -.222), .033, .026), .04)
def tank_color(p):
    o = np.tile(V(*TANK), (len(p), 1)); o[np.abs(p[:, 1] - 1.36) < .012] = (.86, .85, .80); o[p[:, 1] < 1.005] = RUBBER; return o
def metal(p):
    d = np.minimum(cone(p, (0, 1.50, -.222), (0, 1.545, -.222), .017, .017), cone(p, (0, 1.527, -.222), (-.050, 1.527, -.222), .011, .011)); d = np.minimum(d, cone(p, (0, 1.527, -.222), (0, 1.527, -.172), .017, .020))
    for y in (1.13, 1.30): d = np.minimum(d, np.maximum(np.abs(np.hypot(p[:, 0], p[:, 2] + .222) - .0895) - .0028, np.abs(p[:, 1] - y) - .017))
    return np.minimum(d, box(p, (0, .990, .118), (.021, .021, .007), .004))
HOSE = curve([(-.02, 1.527, -.180), (-.13, 1.545, -.15), (-.205, 1.47, -.05), (-.175, 1.33, .100), (-.115, 1.235, .170), (-.075, 1.275, .158)])
HOSE2 = curve([(.02, 1.527, -.180), (.12, 1.53, -.16), (.205, 1.40, -.10), (.205, 1.20, .02), (.165, 1.05, .125), (.150, .93, .140)])
def rubber(p):
    d = np.minimum(tube(p, HOSE, .0068), tube(p, HOSE2, .0062)); c = V(-.066, 1.292, .154); d = np.minimum(d, np.maximum(cone(p, c + V(0, 0, -.004), c + V(0, 0, .022), .036, .033), -(p[:, 2] - c[2]) - .016)); d = np.minimum(d, box(p, c + V(0, -.006, -.020), (.017, .010, .018), .007))
    d = np.minimum(d, box(rot(p, (.150, .885, .143), 0, -6), (.150, .885, .143), (.030, .052, .012), .010)); return np.minimum(d, cone(p, (-.050, 1.527, -.222), (-.076, 1.527, -.222), .016, .016))
def rubber_color(p):
    o = np.tile(V(*RUBBER), (len(p), 1)); c = V(-.066, 1.292, .154); r = np.hypot(p[:, 0] - c[0], p[:, 1] - c[1]); o[(r < .024) & (p[:, 2] > c[2] + .035)] = TRIM
    for y in (.907, .862): o[(np.hypot(p[:, 0] - .150, p[:, 1] - y) < .017) & (p[:, 2] > .148)] = (.80, .82, .78)
    return o
def about(p, c, deg): return rot(p, c, 0, deg)
MC = V(0, 1.432, .092)
def mask(p):
    # hanging around her neck: pushed up on the forehead is how a diver says that something is wrong
    q = about(p, MC, -34); d = None
    f = np.sqrt((q[:, 0] / 1.55)**2 + (q[:, 1] - MC[1])**2); nose = egg(q, MC + V(0, -.030, .010), (.017, .022, .022)); d = np.maximum(np.abs(f - .042) - .0065, np.abs(q[:, 2] - MC[2]) - .020); d = np.minimum(d, np.maximum(nose, -(q[:, 2] - MC[2]) - .02))
    return np.minimum(d, ring(p, (0, 1.440, -.012), .092, .0050, (0, 1, .42), (1, .95)))
def glass(p): q = about(p, MC, -34); return np.maximum(np.sqrt((q[:, 0] / 1.55)**2 + (q[:, 1] - MC[1])**2) - .038, np.abs(q[:, 2] - MC[2] - .010) - .0022)
def boot(p):  # the foot pocket of a fin
    d = melt(cone(p, (.105, .058, -.055), (.110, .050, .090), .045, .050), box(p, (.112, .036, .13), (.055, .026, .085), .022), .03); return np.maximum(d, -(p[:, 1] - .010))
def blade(p):
    z = p[:, 2]; t = np.clip((z - .15) / .47, 0, 1); w = .050 + .060 * smooth(0, .8, t); x = p[:, 0] - .115 - .03 * t; y = p[:, 1] - .026 - .012 * np.cos(t * 3.1)
    d = np.maximum.reduce([np.abs(x) - w, np.abs(y) - .0060 + .001 * t, .13 - z, z - .625 + .55 * np.abs(x)**1.35]); rail = np.maximum.reduce([np.abs(np.abs(x) - w + .004) - .0065, np.abs(y) - .015 * (1 - .55 * t), .13 - z, z - .60]); rib = np.maximum.reduce([np.abs(np.abs(x) - w * .36) - .004, np.abs(y) - .009 * (1 - .5 * t), .13 - z, z - .50]); return np.minimum(np.minimum(d, rail), rib)
def fin_w(p):
    w = np.zeros((len(p), len(NAME))); b = smooth(.17, .42, p[:, 2]); w[:, NAME.index('finL')] = b; w[:, NAME.index('footL')] = 1 - b; return w
def eye(p): return L(p - E - V(0, 0, -.0035)) - .0137
def eye_color(p):
    q = p - E - V(0, 0, -.0035); o = np.tile(V(.86, .85, .82), (len(p), 1)); r = np.hypot(q[:, 0], q[:, 1]); f = q[:, 2] > 0; o[f & (r < .0066)] = LOOK['iris']; o[f & (r < .0068) & (r > .0056)] = V(*LOOK['iris']) * .45; o[f & (r < .0030)] = (.015, .015, .015); return o
def lid(p):  # the upper lid, which comes down by turning about the eyes
    q = p - E - V(0, 0, -.0035); d = np.maximum(np.abs(L(q) - .0150) - .0011, -(q[:, 1] - .0070 + .10 * q[:, 2])); return np.maximum(d, -q[:, 2] - .001)
def lid_color(p): q = p - E - V(0, 0, -.0035); o = np.tile(V(*LOOK['skin']) * .93, (len(p), 1)); o[q[:, 1] < .0072 + .0008] = V(*LOOK['brow']) * .5; return o
def necklace(p):  # a gold ring on a fine chain, over the suit
    b = np.abs(body(p) - .0015) - .0017; q = p * V(1, 1, 0); d = np.maximum(tube(q, curve([(-.060, 1.440, 0), (-.030, 1.375, 0), (0, 1.352, 0), (.030, 1.375, 0), (.060, 1.440, 0)], 6), .0013), b)
    return np.maximum(np.minimum(d, np.maximum(np.abs(np.hypot(p[:, 0], p[:, 1] - 1.339) - .0125) - .0020, b - .0008)), -p[:, 2])

flat = lambda c: lambda p: np.tile(V(*c), (len(p), 1))
# shape, size of a step in mm, from, to, color, shine, bones, mirrored
P = [(body, 17, (-.42, .03, -.20), (.42, 1.48, .20), suit_color, .30, SMOOTH, 0), (hand, 7, (.28, .72, -.05), (.39, .95, .11), flat(GLOVE), .25, rigid('handL'), 1),
     (face, 5, (-.10, 1.44, -.115), (.10, 1.75, .125), face_color, .10, face_w, 0), (mouth, 1.7, (-.036, 1.506, .055), (.036, 1.560, .115), mouth_color, .22, face_w, 0), (brows, 1.7, (-.056, 1.612, .04), (.056, 1.640, .10), flat(LOOK['brow']), .05, rigid('head'), 0), (fringe, 1.9, (-.075, 1.615, .02), (.075, 1.690, .11), flat(LOOK['hair']), .25, rigid('head'), 0),
     (hair, 7.5, (-.14, 1.19, -.14), (.14, 1.70, .19), flat(LOOK['hair']), .25, None, 0), (hat, 5.5, (-.125, 1.60, -.15), (.125, 1.83, .13), flat(HAT), .02, rigid('head'), 0),
     (vest, 11, (-.24, .97, -.17), (.24, 1.46, .19), flat(VEST), .15, rigid('chest'), 0), (belt, 8, (-.22, .94, -.16), (.22, 1.04, .16), flat((.13, .13, .14)), .2, rigid('hips'), 0), (tank, 16, (-.11, .93, -.33), (.11, 1.55, -.11), tank_color, .7, rigid('chest'), 0),
     (metal, 6, (-.10, .95, -.33), (.10, 1.58, .135), flat(METAL), .9, rigid('chest'), 0), (rubber, 6.5, (-.24, .81, -.26), (.24, 1.58, .22), rubber_color, .35, rigid('chest'), 0),
     (mask, 6, (-.12, 1.36, -.12), (.12, 1.51, .15), flat(RUBBER), .45, rigid('chest'), 0), (glass, 6, (-.08, 1.36, .05), (.08, 1.50, .15), flat((.30, .42, .47)), 1., rigid('chest'), 0),
     (boot, 10, (.03, -.005, -.12), (.19, .12, .24), flat(RUBBER), .35, rigid('footL'), 1), (blade, 7.5, (-.02, -.005, .11), (.28, .06, .64), flat(FIN), .5, fin_w, 1),
     (eye, 2.2, (.014, 1.585, .05), (.047, 1.62, .084), eye_color, 1., rigid('head'), 1), (lid, 1.7, (.012, 1.585, .05), (.049, 1.62, .086), lid_color, .1, rigid('lids'), 1), (necklace, 1.9, (-.062, 1.32, .03), (.062, 1.44, .13), flat((.72, .46, .28)), 1., rigid('chest'), 0)]

def nets(f, h, lo, hi):
    """A surface through the points where f is 0: one corner in every cell that it crosses, pulled onto it."""
    n = [int(np.ceil((b - a) / h)) + 1 for a, b in zip(lo, hi)]; g = np.stack(np.meshgrid(*[a + h * np.arange(k) for a, k in zip(lo, n)], indexing='ij'), -1); F = f(g.reshape(-1, 3)).reshape(n); s = F < 0
    C = np.array([[i, j, k] for i in (0, 1) for j in (0, 1) for k in (0, 1)]); c = sum(s[i:n[0] - 1 + i, j:n[1] - 1 + j, k:n[2] - 1 + k].astype(int) for i, j, k in C); I = np.argwhere((c > 0) & (c < 8)); idx = -np.ones(c.shape, int); idx[tuple(I.T)] = np.arange(len(I))
    X = np.zeros((len(I), 3)); m = np.zeros(len(I))
    for a in range(8):
        for b in range(a + 1, 8):
            if np.abs(C[a] - C[b]).sum() != 1: continue
            u, v = F[tuple((I + C[a]).T)], F[tuple((I + C[b]).T)]; k = (u < 0) != (v < 0); t = np.where(k, u / np.where(k, u - v, 1), 0); X += k[:, None] * (C[a] + t[:, None] * (C[b] - C[a])); m += k
    X = V(*lo) + h * (I + X / m[:, None])
    def grad(X, e): return np.stack([f(X + e * d) - f(X - e * d) for d in np.eye(3)], -1) / (2 * e)
    for _ in range(3): G = grad(X, h * .1); X -= np.clip(f(X), -h * .5, h * .5)[:, None] * G / np.maximum((G * G).sum(-1, keepdims=True), .25)
    Q = []
    for a in range(3):
        b, d = (a + 1) % 3, (a + 2) % 3; e = np.eye(3, dtype=int); q = [slice(None)] * 3; r = q.copy(); q[a] = slice(0, -1); r[a] = slice(1, None); J = np.argwhere(s[tuple(q)] != s[tuple(r)]); J = J[(J[:, b] > 0) & (J[:, d] > 0) & (J[:, b] < n[b] - 1) & (J[:, d] < n[d] - 1)]
        k = [idx[tuple((J - o).T)] for o in (e[b] + e[d], e[d], 0 * e[a], e[b])]; w = s[tuple(J.T)]; k = np.stack(k, -1); k = np.where(w[:, None], k, k[:, ::-1]); Q.append(k)
    Q = np.concatenate(Q); Q = Q[(Q >= 0).all(-1)]; N = grad(X, h * .45); N /= np.maximum(L(N)[:, None], 1e-9)
    return X, N, np.concatenate([Q[:, [0, 1, 2]], Q[:, [0, 2, 3]]])

def whole(p):  # everything big, for how much light gets into the corners
    q = np.where((p[:, 0] > 0)[:, None], p, flip(p)); return np.minimum.reduce([body(p), vest(p), tank(p), face(p), hat(p), hair(p), hand(q), boot(q), mask(p)])
def hair_w(p):
    w = np.zeros((len(p), len(NAME))); t = smooth(1.53, 1.40, p[:, 1]); w[:, NAME.index('head')] = 1 - t; w[:, NAME.index('chest')] = t; return w

MARK = {body: suit_mark, vest: vest_mark, belt: belt_mark}  # where the yellow lines are
if __name__ == '__main__':
    A = dict(p=[], n=[], c=[], b=[], w=[], i=[]); o = 0
    for f, mm, lo, hi, col, gloss, bones, twin in P:
        X, N, I = nets(f, mm / 1000, lo, hi); c = np.clip(col(X), 0, 1); W = (bones or hair_w)(X); occ = np.ones(len(X))
        for r, k in ((.012, .35), (.035, .35), (.09, .3)): occ -= k * np.clip(1 - whole(X + N * r) / r, 0, 1)
        c = np.concatenate([np.sqrt(c), np.clip(occ, .12, 1)[:, None]], -1)
        for g in ((1, -1) if twin else (1,)):
            s = V(g, 1, 1); w = W if g > 0 else W[:, [NAME.index(n[:-1] + 'R') if n[-1] == 'L' else NAME.index(n[:-1] + 'L') if n[-1] == 'R' else i for i, n in enumerate(NAME)]]
            t = np.argsort(-w, -1)[:, :4]; u = np.take_along_axis(w, t, -1); u = np.round(u / u.sum(-1, keepdims=True) * 255); u[:, 0] += 255 - u.sum(-1)
            A['p'].append(np.round(np.concatenate([X * s, np.clip(MARK[f](X) if f in MARK else np.full(len(X), -.03), -.03, .03)[:, None]], -1) * 10000).astype('<i2')); A['n'].append(np.concatenate([np.round(N * s * 127), np.full((len(X), 1), round(gloss * 127))], -1).astype('i1')); A['c'].append(np.round(c * 255).astype('u1')); A['b'].append(t.astype('u1')); A['w'].append(u.astype('u1')); A['i'].append(((I if g > 0 else I[:, ::-1]) + o).astype('<u4')); o += len(X)
        print(f'{f.__name__:8} {len(X):6} corners {len(I):6} triangles')
    A = {k: np.concatenate(v) for k, v in A.items()}; B = b''; H = dict(scale=round(LOOK['height'] / 1.730, 4), trim=TRIM, bones=[[n, NAME.index(q) if q else -1, [round(float(x), 4) for x in at]] for n, q, at in BONES], count=o, tri=len(A['i']))
    for k in 'pncbwi': H[k] = len(B); B += A[k].tobytes()
    h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); z = gzip.compress(struct.pack('<I', len(h)) + h + B, 9, mtime=0); open(os.path.join(HERE, '../site/diver.bin'), 'wb').write(z); print(o, 'corners,', len(A['i']), 'triangles,', len(z), 'bytes')
