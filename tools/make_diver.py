# Makes site/diver.bin, the visitor in site/diver.js: a figure in diving gear with bones, modeled here from rounded shapes that melt into one another.
#   .venv/bin/python tools/make_diver.py
# She stands with her feet at 0, facing +z, her left side at +x, meters. LOOK is what makes a likeness: change it and run this again.
import gzip, json, os, struct
import numpy as np
V = lambda *a: np.array(a, float)
HERE = os.path.dirname(os.path.abspath(__file__))

LOOK = dict(  # Virtual Justine, a cartoon. Skin, eyes and hair by eye from photographs that Justine sent, which are not kept here; the rest is made up to be cute (Justine, 28 December 2026)
    height=1.702,      # barefoot and without the hat, which is where the top of the hair is
    skin=(.90, .625, .505), blush=(.92, .36, .30), hair=(.052, .026, .016), sheen=(.125, .062, .036), brow=(.050, .026, .018), iris=(.20, .078, .026), rim=(.045, .018, .008), glow=(.52, .23, .075), lips=(.56, .17, .15), inside=(.20, .022, .025), tongue=(.72, .22, .20))
SHORT = V(.88, .83, .92)  # the body is modeled at a grown-up's measures, then squeezed: a small body under a big head
SUIT, TRIM, HAT, TANK, VEST, RUBBER, METAL, FIN = (.045, .05, .06), (.86, .56, .06), (.44, .060, .038), (.88, .60, .07), (.060, .066, .078), (.05, .05, .055), (.62, .63, .64), (.88, .62, .05)
GLOVE = (.60, .74, .05)

# ---- bones: name, parent, where it turns
BONES = [('hips', None, (0, .93, 0)), ('spine', 'hips', (0, 1.06, -.005)), ('chest', 'spine', (0, 1.21, -.01)), ('neck', 'chest', (0, 1.435, -.01)), ('head', 'neck', (0, 1.505, .005)),
         ('jaw', 'head', (0, 0, 0)), ('lids', 'head', (0, 0, 0)),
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

# ---- the head, at its real size
C = V(0, 1.43, 0)
E = V(.079, 1.400, .1520)  # her left eye
TURN = 21  # how far each eye faces outward
def face(p):
    d = egg(p, C, (.192, .222, .182))
    for q in (p, flip(p)): d = melt(d, egg(q, (.088, 1.322, .080), (.092, .078, .080)), .06)  # cheeks
    d = melt(d, egg(p, (0, 1.252, .105), (.052, .036, .046)), .06); d = melt(d, cone(p, (0, 1.12, -.012), (0, 1.26, -.012), .050, .050), .02)
    return melt(d, egg(p, (0, 1.352, .184), (.0170, .0140, .0170)), .016)  # a button of a nose
def front(x, y, f=face):  # how far forward the face is there
    a, b = np.full(np.shape(x), .02), np.full(np.shape(x), .30)
    for _ in range(26): m = (a + b) / 2; k = f(np.stack([x, y, m], -1)) < 0; a, b = np.where(k, m, a), np.where(k, b, m)
    return a
def face_color(p):
    o = np.tile(V(*LOOK['skin']), (len(p), 1)); f = p[:, 2] > .02; r = .62 * np.exp(-((np.abs(p[:, 0]) - .118)**2 + ((p[:, 1] - 1.318) * 1.25)**2) / .030**2) * f + .30 * np.exp(-(p[:, 0]**2 + (p[:, 1] - 1.352)**2) / .016**2) * f
    return o + r[:, None] * (V(*LOOK['blush']) - o)
def face_w(p):
    w = np.zeros((len(p), len(NAME))); n = smooth(1.235, 1.17, p[:, 1]); w[:, NAME.index('neck')] = n; w[:, NAME.index('head')] = 1 - n; return w
EYE = V(.0445, .0565, .0230)
def eye(p, k=0.): return egg(rot(p, E, 1, -TURN), E, EYE + k)
def eye_color(p):
    q = rot(p, E, 1, -TURN) - E; x, y = q[:, 0] + .0005, q[:, 1] - .001; r = np.hypot(x, y * .94); o = np.tile(V(.93, .92, .90), (len(p), 1)); o *= (1 - .30 * smooth(.030, .052, q[:, 1]))[:, None]
    i = V(*LOOK['iris']) + (V(*LOOK['glow']) - V(*LOOK['iris'])) * (smooth(.004, -.026, y) * smooth(.012, .022, r))[:, None]; dab = lambda d, R, c: o + smooth(R + .0008, R - .0008, d)[:, None] * (c - o)
    o = dab(r, .0360, V(*LOOK['rim'])); o = dab(r, .0325, i); o = dab(r, .0172, V(.010, .008, .008))
    for a, b, c in ((.011, .0165, .0100), (-.0135, -.0150, .0052)): o = dab(np.hypot(q[:, 0] + .0005 - a, q[:, 1] - b), c, V(1.6, 1.6, 1.6))
    return o
def on_eye(a, k):  # a point on the edge of the eye, k times as wide, on whichever is in front
    q = E + V(EYE[0] * k * np.cos(a), EYE[1] * k * np.sin(a), 0); q[0] = E[0] + (q[0] - E[0]) * np.cos(np.radians(TURN)); x, y = np.array([q[0]]), np.array([q[1]]); q[2] = max(front(x, y)[0], front(x, y, eye)[0]); return q
def stroke(p, P, r, w=1.):
    d = np.full(len(p), 9.); r = np.interp(np.linspace(0, 1, len(P)), np.linspace(0, 1, len(r)), r)
    for a, b, u, v in zip(P, P[1:], r, r[1:]): d = np.minimum(d, cone(p, a, b, u, v))
    return d
LASH = [on_eye(np.radians(a), 1.0) for a in np.linspace(168, 22, 16)]; LASH += [LASH[-1] + V(.010, .004, -.004), LASH[-1] + V(.020, .012, -.012)]
WING = [on_eye(np.radians(44), 1.0), on_eye(np.radians(44), 1.0) + V(.010, .012, -.003), on_eye(np.radians(44), 1.0) + V(.017, .021, -.008)]
def lash(p): return np.minimum(stroke(p, LASH, (.0016, .0044, .0058, .0062, .0050, .0012)), stroke(p, WING, (.0040, .0030, .0010)))
LIDTOP = E[1] + EYE[1] * .97
def lid(p): return np.maximum(eye(p, .0030), -(p[:, 2] - .12))
def lid_color(p):
    q = rot(p, E, 1, -TURN) - E; o = np.tile(V(*LOOK['skin']) * .94, (len(p), 1)); o[q[:, 1] < -.0385 + 9 * q[:, 0]**2] = LOOK['brow']; return o
def on_face(P, up=.001): return [V(x, y, front(np.array([x]), np.array([y]))[0] + up) for x, y, *_ in curve([(x, y, 0) for x, y in P], 6)]
BROW = on_face([(.034, 1.484), (.062, 1.497), (.094, 1.497), (.124, 1.482)], .002); SMILE = on_face([(-.050, 1.303), (-.028, 1.288), (0, 1.2825), (.028, 1.289), (.052, 1.307)]); LIP = on_face([(-.018, 1.262), (0, 1.2595), (.018, 1.262)], -.0015)
def brows(p): return stroke(np.where(p[:, :1] < 0, flip(p), p), BROW, (.0052, .0072, .0066, .0018))
def smile(p): return np.minimum(stroke(p, SMILE, (.0024, .0036, .0040, .0036, .0024)), stroke(p, LIP, (.0008, .0030, .0008)))
MOUTH = V(0, 1.290, front(np.zeros(1), np.array([1.275]))[0])  # opens downward from here when she talks
def mouth(p): return np.maximum(egg(p, MOUTH + V(0, 0, -.004), (.033, .036, .0095)), p[:, 1] - MOUTH[1])
def mouth_color(p):
    o = np.tile(V(*LOOK['inside']), (len(p), 1)); o[np.hypot(p[:, 0] / 1.25, p[:, 1] - MOUTH[1] + .034) < .0165] = LOOK['tongue']; o[(p[:, 1] > MOUTH[1] - .0085) & (np.abs(p[:, 0]) < .025)] = (.93, .92, .88); return o
def crown(x, y, up): return V(x, y, front(np.array([x]), np.array([y]), lambda p: egg(p, C + V(0, .005, -.004), (.200, .230, .190)))[0] + up)
def lock(P, R, n=5):
    c = curve(P, n); return lambda p: stroke(p, c, R)
LOCKS = [lock([(g * .172, 1.56, .030), (g * .200, 1.44, .052), (g * .207, 1.31, .066), (g * .196, 1.18, .098), (g * .165, 1.06, .128), (g * .150 + b, y, .132)], (.022, .034, .037, .034, .027, .006)) for g, b, y in ((1, .004, .905), (-1, .004, .930))]
LOCKS += [lock([(g * .180, 1.55, -.005), (g * .215, 1.40, .005), (g * .222, 1.24, .020), (g * .212, 1.10, .050), (g * .205, y, .078)], (.020, .034, .036, .030, .005)) for g, y in ((1, .985), (-1, 1.000))]
LOCKS += [lock([(np.sin(a) * .16, 1.52, np.cos(a) * .15 - .01), (np.sin(a) * .200, 1.36, np.cos(a) * .185 - .01), (np.sin(a) * .200, 1.20, np.cos(a) * .180 - .01), (np.sin(a) * .185, 1.03 + .02 * np.sin(a * 9), np.cos(a) * .165 - .01)], (.030, .040, .040, .012)) for a in np.linspace(np.radians(108), np.radians(252), 9)]
BANG = [lock([crown(x, 1.585, .004), crown(x + a * .35, 1.545, .010), crown(x + a * .75, (1.545 + y) / 2 - .004, .012), crown(x + a, y, .004)], (.021, .0205, .0155, .0022)) for x, a, y in ((-.128, -.034, 1.452), (-.100, -.026, 1.474), (-.068, -.020, 1.487), (-.036, -.012, 1.494), (-.006, .006, 1.500), (.026, .014, 1.494), (.060, .022, 1.488), (.094, .028, 1.474), (.126, .036, 1.450))]
def hair(p):
    d = egg(p, C + V(0, .006, -.012), (.204, .234, .196)); d = np.maximum(d, -box(p, (0, 1.36, .16), (.150, .165, .135), .06)); d = np.maximum(d, 1.24 - p[:, 1])
    for f in LOCKS: d = melt(d, f(p), .010)
    return d + .0012 * np.sin(np.arctan2(p[:, 0], p[:, 2] + .01) * 46)
def bangs(p):
    d = None
    for f in BANG: v = f(p); d = v if d is None else melt(d, v, .003)
    return d
def hair_color(p):  # a band of light around it, broken into strands
    a = np.arctan2(p[:, 0], p[:, 2] + .01); y = p[:, 1] - 1.375 - .012 * np.sin(a * 13) - .007 * np.sin(a * 31 + 1); k = .85 * np.exp(-(y / .030)**2) + .25 * smooth(1.12, .92, p[:, 1]); o = np.tile(V(*LOOK['hair']), (len(p), 1)); return o + k[:, None] * (V(*LOOK['sheen']) - o)
def bang_color(p): k = .8 * np.exp(-((p[:, 1] - 1.522 - .006 * np.sin(p[:, 0] * 95)) / .012)**2); o = np.tile(V(*LOOK['hair']), (len(p), 1)); return o + k[:, None] * (V(*LOOK['sheen']) - o)
def hat(p):
    # a knitted watch cap, a little slack at the top, with a turned up brim
    a = np.arctan2(p[:, 0], p[:, 2] + .012); rib = .0036 * np.abs(np.sin(a * 17)); q = rot(p, (0, 1.58, -.01), 0, -11)
    d = egg(q, (0, 1.575, -.012), (.209, .180, .200)); d = melt(d, egg(q, (.006, 1.738, -.030), (.070, .040, .070)), .07); d = both(d, 1.575 - q[:, 1], .02) - .002 - rib
    b = both(np.abs(egg(q, (0, 1.575, -.012), (.214, .40, .205))) - .016, np.abs(q[:, 1] - 1.597) - .036, .018); return np.minimum(d, b - .004 - rib)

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
DOWN = V(0, .13, .035)  # the tank sits this much lower and further back, clear of her head
T0, T1 = (0, .985, -.222), (0, 1.40, -.222)
def tank(p): p = p + DOWN; return melt(np.maximum(cone(p, T0, T1, .087, .087), .955 - p[:, 1]), cone(p, (0, 1.44, -.222), (0, 1.505, -.222), .033, .026), .04)
def tank_color(p):
    p = p + DOWN; o = np.tile(V(*TANK), (len(p), 1)); o[np.abs(p[:, 1] - 1.36) < .012] = (.86, .85, .80); o[p[:, 1] < 1.005] = RUBBER; return o
def metal(p):
    p = p + DOWN; d = np.minimum(cone(p, (0, 1.50, -.222), (0, 1.545, -.222), .017, .017), cone(p, (0, 1.527, -.222), (-.050, 1.527, -.222), .011, .011)); d = np.minimum(d, cone(p, (0, 1.527, -.222), (0, 1.527, -.172), .017, .020))
    for y in (1.13, 1.30): d = np.minimum(d, np.maximum(np.abs(np.hypot(p[:, 0], p[:, 2] + .222) - .0895) - .0028, np.abs(p[:, 1] - y) - .017))
    return d
HOSE = curve([(-.02, 1.397, -.215), (-.15, 1.40, -.20), (-.262, 1.36, -.07), (-.225, 1.29, .080), (-.115, 1.235, .170), (-.075, 1.275, .158)])
HOSE2 = curve([(.02, 1.397, -.215), (.14, 1.40, -.20), (.225, 1.33, -.10), (.205, 1.20, .02), (.165, 1.05, .125), (.150, .93, .140)])
def rubber(p):
    d = np.minimum(tube(p, HOSE, .0068), tube(p, HOSE2, .0062)); c = V(-.066, 1.292, .154); d = np.minimum(d, np.maximum(cone(p, c + V(0, 0, -.004), c + V(0, 0, .022), .036, .033), -(p[:, 2] - c[2]) - .016)); d = np.minimum(d, box(p, c + V(0, -.006, -.020), (.017, .010, .018), .007))
    d = np.minimum(d, box(rot(p, (.150, .885, .143), 0, -6), (.150, .885, .143), (.030, .052, .012), .010)); return np.minimum(d, cone(p, (-.050, 1.397, -.257), (-.076, 1.397, -.257), .016, .016))
def rubber_color(p):
    o = np.tile(V(*RUBBER), (len(p), 1)); c = V(-.066, 1.292, .154); r = np.hypot(p[:, 0] - c[0], p[:, 1] - c[1]); o[(r < .024) & (p[:, 2] > c[2] + .035)] = TRIM
    for y in (.907, .862): o[(np.hypot(p[:, 0] - .150, p[:, 1] - y) < .017) & (p[:, 2] > .148)] = (.80, .82, .78)
    return o
def about(p, c, deg): return rot(p, c, 0, deg)
MC = V(0, 1.315, .150)
def mask(p):
    # hanging around her neck: pushed up on the forehead is how a diver says that something is wrong
    q = about(p, MC, -20); d = None
    f = np.sqrt((q[:, 0] / 1.55)**2 + (q[:, 1] - MC[1])**2); nose = egg(q, MC + V(0, -.038, .010), (.022, .028, .026)); d = np.maximum(np.abs(f - .054) - .0080, np.abs(q[:, 2] - MC[2]) - .020); d = np.minimum(d, np.maximum(nose, -(q[:, 2] - MC[2]) - .02))
    return np.minimum(d, ring(p, (0, 1.385, .012), .125, .0055, (0, 1, .55), (.95, 1.1)))
def glass(p): q = about(p, MC, -20); return np.maximum(np.sqrt((q[:, 0] / 1.55)**2 + (q[:, 1] - MC[1])**2) - .049, np.abs(q[:, 2] - MC[2] - .008) - .0065)
def boot(p):  # the foot pocket of a fin
    d = melt(cone(p, (.105, .058, -.055), (.110, .050, .090), .045, .050), box(p, (.112, .036, .13), (.055, .026, .085), .022), .03); return np.maximum(d, -(p[:, 1] - .010))
def blade(p):
    z = p[:, 2]; t = np.clip((z - .15) / .47, 0, 1); w = .050 + .060 * smooth(0, .8, t); x = p[:, 0] - .115 - .03 * t; y = p[:, 1] - .026 - .012 * np.cos(t * 3.1)
    d = np.maximum.reduce([np.abs(x) - w, np.abs(y) - .0060 + .001 * t, .13 - z, z - .625 + .55 * np.abs(x)**1.35]); rail = np.maximum.reduce([np.abs(np.abs(x) - w + .004) - .0065, np.abs(y) - .015 * (1 - .55 * t), .13 - z, z - .60]); rib = np.maximum.reduce([np.abs(np.abs(x) - w * .36) - .004, np.abs(y) - .009 * (1 - .5 * t), .13 - z, z - .50]); return np.minimum(np.minimum(d, rail), rib)
def fin_w(p):
    w = np.zeros((len(p), len(NAME))); b = smooth(.17, .42, p[:, 2]); w[:, NAME.index('finL')] = b; w[:, NAME.index('footL')] = 1 - b; return w
flat = lambda c: lambda p: np.tile(V(*c), (len(p), 1))
# her body and gear are given at a grown-up's measures: S squeezes them
U = lambda p: p / SHORT
def S(f, mm, lo, hi, col, gloss, bones, twin):
    g = lambda p: f(U(p)) * .88; g.__name__ = f.__name__; k = MARK.get(f); h = lambda p: col(U(p)); w = lambda p: bones(U(p)); MARK.update({g: lambda p: k(U(p)) * .88} if k else {}); return g, mm, tuple(V(*lo) * SHORT), tuple(V(*hi) * SHORT), h, gloss, w, twin
MARK = {body: suit_mark, vest: vest_mark, belt: belt_mark}  # where the yellow lines are
h_ = rigid('head')
# shape, size of a step in mm, from, to, color, shine, bones, mirrored
P = [S(body, 15, (-.42, .03, -.20), (.42, 1.48, .20), suit_color, .30, SMOOTH, 0), S(hand, 6.5, (.28, .72, -.05), (.39, .95, .11), flat(GLOVE), .25, rigid('handL'), 1),
     (face, 9.5, (-.23, 1.10, -.21), (.23, 1.68, .23), face_color, .12, face_w, 0), (eye, 1.7, (.026, 1.335, .125), (.134, 1.47, .20), eye_color, 1., h_, 1), (lash, 2.6, (.020, 1.36, .07), (.160, 1.485, .21), flat((.012, .008, .008)), .2, h_, 1), (lid, 4.5, (.026, 1.335, .098), (.134, 1.47, .20), lid_color, .1, rigid('lids'), 1),
     (brows, 3.6, (-.140, 1.465, .08), (.140, 1.515, .20), flat(LOOK['brow']), .05, h_, 0), (smile, 1.9, (-.062, 1.248, .10), (.062, 1.320, .22), flat(LOOK['lips']), .25, h_, 0), (mouth, 2.8, (-.040, 1.245, .12), (.040, 1.298, .21), mouth_color, .2, rigid('jaw'), 0),
     (hair, 13, (-.29, .86, -.27), (.29, 1.70, .20), hair_color, .35, None, 0), (bangs, 6.5, (-.20, 1.43, .02), (.20, 1.63, .24), bang_color, .35, h_, 0), (hat, 10, (-.26, 1.50, -.27), (.26, 1.83, .26), flat(HAT), .02, h_, 0),
     S(vest, 11, (-.24, .97, -.17), (.24, 1.46, .19), flat(VEST), .15, rigid('chest'), 0), S(belt, 8, (-.22, .94, -.16), (.22, 1.04, .16), flat((.13, .13, .14)), .2, rigid('hips'), 0), S(tank, 14, (-.11, .80, -.37), (.11, 1.42, -.14), tank_color, .7, rigid('chest'), 0),
     S(metal, 6, (-.10, .82, -.37), (.10, 1.45, -.14), flat(METAL), .9, rigid('chest'), 0), S(rubber, 6.5, (-.29, .81, -.30), (.29, 1.48, .22), rubber_color, .35, rigid('chest'), 0),
     S(mask, 6, (-.15, 1.22, -.16), (.15, 1.48, .21), flat(RUBBER), .45, rigid('chest'), 0), S(glass, 6, (-.10, 1.23, .09), (.10, 1.40, .21), flat((.30, .42, .47)), 1., rigid('chest'), 0),
     S(boot, 9, (.03, -.005, -.12), (.19, .12, .24), flat(RUBBER), .35, rigid('footL'), 1), S(blade, 7.5, (-.02, -.005, .11), (.28, .06, .64), flat(FIN), .5, fin_w, 1)]
# where the bones are once she is squeezed. The head turns on the neck, the lids close downward from the top of the eyes, the mouth opens downward from the smile
AT2 = {n: AT[n] * SHORT for n in NAME}; AT2['head'] = V(0, 1.235, .0); AT2['lids'] = V(0, LIDTOP, E[2]); AT2['jaw'] = MOUTH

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
    q = np.where((p[:, 0] > 0)[:, None], p, flip(p)); u, v = U(p), U(q); return np.minimum.reduce([body(u), vest(u), tank(u), face(p), hat(p), hair(p), hand(v), boot(v), mask(u)])
def hair_w(p):
    w = np.zeros((len(p), len(NAME))); t = smooth(1.26, 1.10, p[:, 1]); w[:, NAME.index('head')] = 1 - t; w[:, NAME.index('chest')] = t; return w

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
    A = {k: np.concatenate(v) for k, v in A.items()}; B = b''; H = dict(scale=round(LOOK['height'] / 1.666, 4), trim=TRIM, bones=[[n, NAME.index(q) if q else -1, [round(float(x), 4) for x in AT2[n]]] for n, q, _ in BONES], count=o, tri=len(A['i']))
    for k in 'pncbwi': H[k] = len(B); B += A[k].tobytes()
    h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); z = gzip.compress(struct.pack('<I', len(h)) + h + B, 9, mtime=0); open(os.path.join(HERE, '../site/diver.bin'), 'wb').write(z); print(o, 'corners,', len(A['i']), 'triangles,', len(z), 'bytes')
