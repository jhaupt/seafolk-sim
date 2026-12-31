# Makes site/cats.bin, the four sleeping cats in site/cats.js, modeled here from rounded shapes that melt into one another.
#   .venv/bin/python tools/make_cats.py [name ...]     (a name: only that one, to look at it)
# Each lies with its bed at y 0, its face toward +z, meters. Shapes and markings by eye from photographs that Justine sent, which are not kept here (31 December 2026). Sizes are guesses.
# A corner has: place, how much it moves when the cat breathes; normal, length of the fur; color, how much light gets there; the way the hair lies; and where it is along and across the hair, in meters, for the strands.
import gzip, json, os, struct, sys
import numpy as np
from make_diver import nets, melt, cone, egg, curve, smooth, L, V, HERE

rng = np.random.RandomState(4); G = rng.rand(64, 64, 64)
def noise(p):  # smooth, 0 to 1, one bump per unit
    i = np.floor(p).astype(int); f = p - i; f = f * f * (3 - 2 * f); o = 0
    for a in (0, 1):
        for b in (0, 1):
            for c in (0, 1): o = o + G[(i[:, 0] + a) % 64, (i[:, 1] + b) % 64, (i[:, 2] + c) % 64] * np.abs(1 - a - f[:, 0]) * np.abs(1 - b - f[:, 1]) * np.abs(1 - c - f[:, 2])
    return o
unit = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
pol = lambda deg, r, y: V(r * np.cos(np.radians(deg)), y, r * np.sin(np.radians(deg)))
def line(p, P):  # the nearest point of a line of points: distance, how far along in meters, direction there
    d = np.full(len(p), 9.); s = np.zeros(len(p)); T = np.zeros((len(p), 3)); at = 0
    for a, b in zip(P[:-1], P[1:]):
        l = np.linalg.norm(b - a); t = np.clip((p - a) @ (b - a) / l**2, 0, 1); e = L(p - a - t[:, None] * (b - a)); k = e < d; d = np.where(k, e, d); s = np.where(k, at + t * l, s); T[k] = (b - a) / l; at += l
    return d, s, T
def rope(p, P, R):  # a tube along it, R: its radii, spread evenly
    d, s, _ = line(p, P); n = sum(np.linalg.norm(b - a) for a, b in zip(P[:-1], P[1:])); return d - np.interp(s / n, np.linspace(0, 1, len(R)), R)

HEAD = 1.10  # a little big for the body, which makes it dearer
class Cat:
    """pose: 'curl', a ring with the tail round the front, or 'loaf'. fat widens the body. head: where it lies, then yaw, pitch and roll in degrees. mirror turns the ring the other way round"""
    def __init__(s, pose, paint, fat=1., size=1., fur=.006, head=None, tail=1., mirror=False, lash=(.05, .04, .035), nose=(.62, .30, .28), ear=(.62, .36, .32)):
        s.pose, s.paint, s.fat, s.size, s.fur, s.mirror, s.lash, s.nose, s.ear = pose, paint, fat, size, fur, mirror, lash, nose, ear; f = fat
        if pose == 'curl':
            s.spine = np.array([pol(a, .098 + .012 * (f - 1), .070 * f**.6) for a in np.linspace(42, -205, 30)]); s.R = np.array([.066, .084, .090, .090, .084, .076, .066]) * f**.75; s.neck = [pol(-205, .098, .072), pol(-228, .112, .078), pol(-246, .118, .080)]
            s.legs = [([pol(28, .118, .05), pol(52, .150, .026), pol(84, .150, .020)], (.052, .026, .0185)), ([pol(150, .115, .045), pol(128, .150, .024), pol(101, .172, .018)], (.036, .021, .0175)), ([pol(158, .10, .04), pol(120, .128, .022), pol(88, .170, .017)], (.034, .020, .017))]
            s.thigh = [(pol(24, .112, .066), (.070, .064 * f**.5, .078))]; s.tail = curve([pol(38, .150, .040), pol(52, .186, .028), pol(80, .204, .023), pol(110, .208, .022), pol(138, .204, .022), pol(138 + 26 * tail, .196, .022)], 10); s.tr = (.027, .024, .022, .021, .019, .012)
            head = head or (-.022, .082, .126, 24, 14, -16)
        else:
            s.spine = np.array(curve([(0, .066, -.135), (0, .074, -.07), (0, .078, .0), (0, .078, .07)], 10)); s.R = np.array([.066, .086, .090, .086, .074]) * f**.75; s.neck = [V(0, .080, .07), V(.004, .084, .105), V(.008, .082, .13)]
            s.legs = [([V(g * .045, .045, .06), V(g * .040, .022, .12), V(g * .026 + .006, .017, .182)], (.036, .022, .0175)) for g in (1, -1)] + [([V(g * .07, .035, -.09), V(g * .082, .022, -.03), V(g * .078, .017, .025)], (.045, .024, .018)) for g in (1, -1)]
            s.thigh = [(V(g * .052, .056, -.085), (.045, .056, .070)) for g in (1, -1)]; s.tail = curve([(.02, .04, -.175), (.075, .026, -.185), (.118, .022, -.12), (.125, .021, -.03), (.112, .020, .05), (.085, .018, .10)], 10); s.tr = (.026, .023, .021, .020, .018, .012)
            head = head or (.010, .070, .150, 10, 12, 5)
        s.H = V(*head[:3]); y, x, z = np.radians(head[3:]); c, d = np.cos, np.sin
        s.M = np.array([[c(y), 0, d(y)], [0, 1, 0], [-d(y), 0, c(y)]]) @ np.array([[1, 0, 0], [0, c(x), -d(x)], [0, d(x), c(x)]]) @ np.array([[c(z), -d(z), 0], [d(z), c(z), 0], [0, 0, 1]])
    # ---- shapes
    def torso(s, p):
        b = rope(p, s.spine, s.R)
        for c, r in s.thigh:
            q = p.copy()
            if s.pose == 'curl': a = np.radians(24); q = p - c; q = np.stack([np.cos(a) * q[:, 0] + np.sin(a) * q[:, 2], q[:, 1], -np.sin(a) * q[:, 0] + np.cos(a) * q[:, 2]], -1); b = melt(b, egg(q, (0, 0, 0), r), .012)
            else: b = melt(b, egg(q, c, r), .014)
        b = melt(b, rope(p, np.array(s.neck), (s.R[-1] * .97, .056, .046)), .035)
        return melt(b, egg(p, (.004, .050, .012), (.070, .046, .085)), .02) if s.pose == 'curl' else b
    def limbs(s, p): return np.minimum.reduce([rope(p, np.array(P), R) for P, R in s.legs] + [egg(p, P[-1], (R[-1] * 1.12, R[-1] * 1.0, R[-1] * 1.25)) for P, R in s.legs])
    def brush(s, p): return rope(p, s.tail, s.tr)
    def body(s, p): b = melt(s.torso(p), s.limbs(p), .012); b = melt(b, s.brush(p), .007); return np.maximum(b, .002 - p[:, 1])
    def loc(s, p): return (p - s.H) @ s.M / HEAD  # a place in the head's own axes: x its left, y up, z forward
    def out(s, q): return q @ s.M.T * HEAD + s.H
    def skull(s, q):
        a = np.abs(q[:, 0]); r = np.stack([a, q[:, 1], q[:, 2]], -1); f = 1 + .12 * (s.fat - 1)
        h = egg(r, (0, .004, -.004), (.0475 * f, .0415, .047)); h = melt(h, egg(r, (.022 * f, -.010, .010), (.027 * f, .024, .028)), .016); h = melt(h, cone(r, (0, .008, .028), (0, -.007, .047), .015, .009), .016)
        h = melt(h, egg(r, (.0095, -.0135, .046), (.0130, .0098, .0125)), .006); return melt(h, egg(r, (0, -.0215, .040), (.012, .008, .011)), .007)
    def pinna(s, q, k=0.):  # an ear: a flattened cone, hollow toward the front
        a = np.abs(q[:, 0]); r = np.stack([a, q[:, 1], q[:, 2]], -1); A, B = V(.0275, .022, -.008), V(.0425, .078, -.006); d = B - A; l = np.linalg.norm(d); d = d / l; x = V(d[1], -d[0], 0); x = unit(x + V(0, 0, .35)); z = np.cross(x, d); o = r - A; u, v, w = o @ d, o @ x, o @ z
        if z[2] < 0: w = -w
        t = np.clip(u / l, 0, 1); W = .0230 * (1 - t)**.8 + .0048; e = np.sqrt((v / W)**2 + (w / (W * .62))**2); return np.maximum((e - 1) * W * .62, u - l) , np.sqrt((v / (W * .84))**2 + ((w - W * .58) / (W * .56))**2), u
    def head(s, p):
        q = s.loc(p); e, i, u = s.pinna(q); e = np.maximum(e, -(i - 1) * .010); return melt(s.skull(q), e, .008) * HEAD
    def face(s, p): return np.maximum(melt(s.head(p), rope(p, np.array(s.neck), (s.R[-1] * .97, .056, .046)), .020), L(p - s.H - s.M @ V(0, .022, .004)) - .088)
    def all(s, p): return np.minimum(s.body(p), s.face(p))
    # ---- what a corner carries
    def fields(s, X, N, head):
        d, a, T = line(X, s.spine); n = sum(np.linalg.norm(b - c) for b, c in zip(s.spine[:-1], s.spine[1:])); k = a / n; parts = np.stack([s.torso(X), s.limbs(X), s.brush(X)], -1) if not head else None; q = s.loc(X); w = dict(q=q, k=k, X=X)
        up = unit(s.spine[np.clip((k * (len(s.spine) - 1)).round().astype(int), 0, len(s.spine) - 1)] * V(1, 0, 1)) if s.pose == 'curl' else np.tile(V(0, 1, 0), (len(X), 1))
        c = X - s.spine[np.clip((k * (len(s.spine) - 1)).round().astype(int), 0, len(s.spine) - 1)]; w['back'] = np.clip((unit(c) * up).sum(-1), -1, 1); side = np.cross(T, up); w['side'] = (unit(c) * side).sum(-1)
        if head: w['part'] = np.full(len(X), 3); flow = unit(X - s.H - s.M @ V(0, -.004, .058)); u = L(q - V(0, -.004, .058)); v = np.arctan2(q[:, 0], q[:, 1] + .02) * .045; w['along'] = u
        else:
            w['part'] = parts.argmin(-1); flow = -T; u = a.copy(); v = np.arctan2(w['side'], w['back']) * .085; w['along'] = u
            for j, P in ((2, s.tail),): m = w['part'] == j; _, b, D = line(X, P); flow[m] = D[m]; u[m] = b[m]; v[m] = (np.arctan2(X[:, 1] - .02, L(X * V(1, 0, 1)) - .2) * .022)[m]
            m = w['part'] == 1; best = np.full(len(X), 9.); w['toe'] = np.full(len(X), 1.)
            for P, R in s.legs: e, b, D = line(X, np.array(P)); z = m & (e < best); n_ = sum(np.linalg.norm(y - x) for x, y in zip(P[:-1], P[1:])); best = np.where(z, e, best); flow[z] = D[z]; u[z] = b[z]; v[z] = (X[:, 1] * 1.5)[z]; w['toe'][z] = (n_ - b)[z]
        w['toe'] = w.get('toe', np.ones(len(X))); flow = unit(flow - (flow * N).sum(-1, keepdims=True) * N); return w, flow, u, v

# ---- the four of them. mix by a soft edge that is frayed as fur is
def fray(w, big=.012, k=38): X = w['X']; return big * (noise(X * k + 9) - .5) + big * .5 * (noise(X * k * 3.7) - .5)
edge = lambda x, soft=.0018: smooth(-soft, soft, x)[:, None]
WHITE, BLACK = V(.80, .785, .745), V(.0125, .0122, .0135)
def ears(s, w, c, inner):
    if (w['part'] == 3).all(): e, i, u = s.pinna(w['q']); k = smooth(1.12, .94, i) * smooth(.002, .012, u) * (w['q'][:, 2] > -.012); c = c + (V(*inner) - c) * (k * .85)[:, None]
    return c
def white(s, w): c = np.tile(WHITE, (len(w['X']), 1)) * (1 - .10 * noise(w['X'] * 30))[:, None]; return ears(s, w, c, s.ear)
def cow(s, w):
    c = np.tile(WHITE, (len(w['X']), 1)); f = fray(w); k = w['k'] * .42; b = w['side'] * .085; up = w['X'][:, 1] - .07; d = np.full(len(k), -1.)
    # three patches side by side over the back and down the flank, with narrow white between them
    for a, r, low in ((.120, .036, -.004), (.216, .035, -.040), (.318, .040, -.016)): t = np.abs(k - a) - r + .35 * np.clip(low + .035 - up, 0, 1); inner = -(w['back'] * .08 + .052); d = np.maximum(d, -np.maximum.reduce([t, low - up, inner]))
    c = c + (BLACK - c) * edge(d + f, .0035) * (w['part'] == 0)[:, None]; c[w['part'] == 2] = BLACK
    if (w['part'] == 3).all():  # the cap down over the eyes, the blaze between them, a white muzzle
        q = w['q']; x = np.abs(q[:, 0]); cap = q[:, 1] + .006 - np.clip(q[:, 2] - .02, 0, 1) * .15 + .10 * x; blaze = x - np.clip(.0125 - .33 * (q[:, 1] - .001), -.02, .02) * (q[:, 2] > 0); neck = .034 + q[:, 2]
        c = c + (BLACK - c) * edge(np.minimum.reduce([cap, blaze, neck]) + f * .35)
    return ears(s, w, c, (.16, .095, .09))
def tuxedo(s, w):
    c = np.tile(BLACK, (len(w['X']), 1)); f = fray(w, .006); W = WHITE - c
    if (w['part'] == 3).all():
        q = w['q']; x = q[:, 0]; a = np.abs(x + .002); m = np.minimum(.0185 - np.hypot((x + .0025) * .95, (q[:, 1] + .0105) * 1.25), q[:, 2] - .030); z = np.minimum(np.clip(.0062 - .30 * q[:, 1], -.02, .008) - a, q[:, 2] - .01); bib = np.minimum(-.027 - q[:, 1] + .2 * (q[:, 2] - .01), .06 - np.abs(x)); c = c + W * edge(np.maximum.reduce([np.minimum(m, q[:, 1] + .0205), z, bib]) + f * .35, .0011)
    else:
        toe = .040 - w['toe']; c = c + W * edge(np.where(w['part'] == 1, toe, -1) + f)
        chest = .046 - L(w['X'] - (V(*s.neck[1]) + V(-.01, -.03, .03))); c = c + (WHITE - c) * edge(np.where(w['part'] == 2, -1, chest) + f)
    return ears(s, w, c, (.13, .075, .075))
def tabby(s, w):
    X = w['X']; g, dark, pale = V(.150, .142, .138), V(.040, .037, .037), V(.40, .365, .32); n = noise(X * 22) - .5; c = np.tile(g, (len(X), 1)) * (.86 + .28 * noise(X * 60))[:, None]
    wave = lambda u, k, sh=2.2: np.clip(.5 + sh * .5 * np.sin(u * k + n * 2.4), 0, 1)
    if (w['part'] == 3).all():
        q = w['q']; x = np.abs(q[:, 0]); y, z = q[:, 1], q[:, 2]; m = np.minimum(.020 - np.hypot(x * .85, (y + .0165) * 1.2), z - .028); c = c + (pale * 1.15 - c) * smooth(-.004, .004, m)[:, None]
        top = smooth(.012, .020, y) * smooth(-.03, -.02, z) * smooth(.030, .024, x); c = c + (dark - c) * (.75 * top * wave(x, 620))[:, None]; c = c + (pale - c) * (.6 * smooth(.0022, .0004, np.abs(np.hypot(x - .019, y - .002) - .0135)) * (z > 0))[:, None]
        cheek = smooth(.022, .030, x) * smooth(.012, .004, y); c = c + (dark - c) * (.6 * cheek * wave(y, 700))[:, None]
    else:
        t = w['part'] == 0; a = w['along'] + .012 * np.sin(w['side'] * 3); st = wave(a, 210) * smooth(-.75, -.2, w['back']); c = c + (dark - c) * (np.where(t, .62 * st, 0))[:, None]; ridge = smooth(.90, .98, w['back']); c = c + (dark - c) * (np.where(t, .7 * ridge, 0))[:, None]
        l = w['part'] == 1; c = c + (pale * .72 - c) * np.where(l, .7, 0)[:, None]; c = c + (dark - c) * np.where(l, .75 * wave(w['along'], 330), 0)[:, None]; r = w['part'] == 2; c = c + (dark - c) * np.where(r, .8 * wave(w['along'], 200), 0)[:, None]
    return ears(s, w, c, (.42, .30, .26))
CATS = dict(captain=Cat('curl', cow, fat=1.24, size=1.02, fur=.007, lash=(.10, .09, .085)), white=Cat('curl', white, fat=1.04, size=1.03, fur=.0095, lash=(.20, .13, .11), nose=(.70, .36, .36), ear=(.72, .40, .37)),
            tuxedo=Cat('curl', tuxedo, fat=.94, size=.88, fur=.006, tail=.2, head=(-.082, .128, .098, 14, 10, -20), lash=(.11, .10, .095), nose=(.66, .33, .32)), tabby=Cat('loaf', tabby, fat=1., size=1., fur=.0055, lash=(.022, .02, .02), nose=(.36, .17, .145)))

# ---- lines on the face: tubes with four sides, no fur. The eyes are shut, so they are lines too
def tube(P, R, n=5):
    P = np.array(P); T = unit(np.gradient(P, axis=0)); A = unit(np.cross(T, V(.3, .8, .5))); B = np.cross(T, A); X = []; N = []; I = []
    for i in range(len(P)):
        for j in range(n): a = 2 * np.pi * j / n; d = np.cos(a) * A[i] + np.sin(a) * B[i]; X.append(P[i] + d * R[i]); N.append(d)
    for i in range(len(P) - 1):
        for j in range(n): a, b = i * n + j, i * n + (j + 1) % n; I += [[a, b, b + n], [a, b + n, a + n]]
    return np.array(X), np.array(N), np.array(I)
def details(s):
    o = []
    def front(x, y):  # how far forward the face is
        z = np.linspace(.075, .0, 300); f = s.skull(np.stack([np.full(300, x), np.full(300, y), z], -1)); k = np.argmax(f < 0); return z[k]
    on = lambda P, up: s.out(np.array([(x, y, front(x, y) + up) for x, y, *_ in curve([(x, y, 0) for x, y in P], 5)]))
    taper = lambda n, r: r * np.sin(np.linspace(.18, np.pi - .18, n))**.6
    for g in (1, -1):
        P = on([(g * .0105, .0005), (g * .0150, -.0028), (g * .0205, -.0030), (g * .0262, .0008), (g * .0295, .0052)], .0004 + s.fur * .35); o.append((*tube(P, taper(len(P), .00125)), s.lash))
        P = on([(0, -.0135), (g * .0035, -.0172), (g * .0085, -.0172), (g * .0122, -.0140)], .0002 + s.fur * .12); o.append((*tube(P, taper(len(P), .0007)), tuple(.6 * x for x in s.lash)))
        for k, (y, a, l) in enumerate(((-.0100, .20, .060), (-.0122, .02, .066), (-.0144, -.16, .062), (-.0165, -.34, .050), (-.0115, .10, .052))):
            b = V(g * (.0135 + .0012 * (k % 2)), y, .0); b[2] = front(b[0], y) - .001; d = V(g * .92, a, .30 - .1 * (k % 3)); P = np.array([b + d * t * l + V(0, -.016 * t * t, -.020 * t * t) for t in np.linspace(0, 1, 7)]); P = s.out(P); P[:, 1] = np.maximum(P[:, 1], .003); o.append((*tube(P, np.linspace(.00052, .00016, 7), 3), (.86, .85, .82)))
    f = lambda p: (lambda q: melt(egg(q * V(1, 1, 1), V(0, -.0058, front(0, -.0058) - .0008), (.0058, .0036, .0034)), egg(q, V(0, -.0092, front(0, -.0092) - .0006), (.0022, .0036, .0028)), .003))(s.loc(p)); c = s.out(V(0, -.007, front(0, -.007))); X, N, I = nets(f, .0013, c - .010, c + .010); o.append((X, N, I, s.nose)); return o

if __name__ == '__main__':
    A = dict(p=[], n=[], c=[], f=[], u=[], i=[]); o = 0; H = dict(cats={}); want = sys.argv[1:] or list(CATS)
    for name in want:
        s = CATS[name]; i0 = sum(len(i) for i in A['i']) * 3; lo, hi = (-.27, -.004, -.27), (.27, .24, .27); mir = V(-1, 1, 1) if s.mirror else V(1, 1, 1)
        c = s.out(V(0, .022, .004)); G_ = [(*nets(s.body, .0082, lo, hi), 0), (*nets(s.face, .0040, c - .098, c + .098), 1)]
        def add(X, N, I, C, shade, breath, fur, flow, u, v):
            global o; I = I[:, ::-1] if s.mirror else I; z = s.size
            A['p'].append(np.round(np.concatenate([X * mir * z, breath[:, None]], -1) * 2e4).astype('<i2')); A['n'].append(np.round(np.concatenate([N * mir, (fur / .012)[:, None]], -1) * 127).astype('i1')); A['c'].append(np.round(np.clip(np.concatenate([np.sqrt(np.clip(C, 0, 1)), shade[:, None]], -1), 0, 1) * 255).astype('u1'))
            A['f'].append(np.round(np.concatenate([flow * mir, np.zeros((len(X), 1))], -1) * 127).astype('i1')); A['u'].append(np.round(np.stack([u, v], -1) * z * 2e4).astype('<i2')); A['i'].append((I + o).astype('<u4')); o += len(X)
        for X, N, I, head in G_:
            # what lies inside the other piece is never seen
            other = s.body(X) if head else np.where(L(X - c) < .086, s.head(X), 1); keep = other > -.006; I = I[keep[I].any(-1)]; use = np.unique(I); back = np.zeros(len(X), int); back[use] = np.arange(len(use)); X, N, I = X[use], N[use], back[I]
            w, flow, u, v = s.fields(X, N, head); C = s.paint(s, w); occ = np.ones(len(X))
            for r, k in ((.010, .30), (.028, .35), (.07, .30)): Y = X + N * r; occ -= k * np.clip(1 - np.minimum(s.all(Y), Y[:, 1] + .3 * r) / r, 0, 1)
            fur = np.full(len(X), s.fur)
            if head: q = w['q']; e, i, _ = s.pinna(q); near = L(q - V(0, -.008, .055)); fur = s.fur * np.clip(.18 + near / .085, 0, 1); fur = np.where(e < .003, s.fur * .10, fur); br = np.full(len(X), 0.)
            else: fur = np.where(w['part'] == 1, s.fur * np.clip(.35 + w['toe'] * 9, 0, 1), fur); br = smooth(.12, .45, w['k']) * smooth(.98, .62, w['k']) * smooth(.01, .06, X[:, 1]) * (w['part'] == 0)
            add(X, N, I, C, np.clip(occ, .15, 1), br, fur, flow, u, v)
        for X, N, I, col in details(s): z = np.zeros(len(X)); add(X, N, I, np.tile(V(*col), (len(X), 1)), z + .9, z, z, np.zeros((len(X), 3)), z, z)
        H['cats'][name] = [i0, sum(len(i) for i in A['i']) * 3 - i0]; print(f'{name:8} {H["cats"][name][1] // 3} triangles')
    A = {k: np.concatenate(v) for k, v in A.items()}; B = b''; H.update(count=o, tri=len(A['i']))
    for k in 'pncfui': H[k] = len(B); B += A[k].tobytes()
    h = json.dumps(H, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); z = gzip.compress(struct.pack('<I', len(h)) + h + B, 9, mtime=0); open(os.path.join(HERE, '../site/cats.bin'), 'wb').write(z); print(o, 'corners,', len(A['i']), 'triangles,', len(z), 'bytes')
