# Makes site/sailor.bin, whoever looks back out of the mirrors (site/mirror.js): a sailor in foul weather gear who could be anyone (Justine, 30 December 2026: "androgynous").
#   .venv/bin/python tools/make_sailor.py
# Made up from rounded shapes with the tools of make_diver.py; nobody's likeness. Feet at 0, facing +z, left side at +x, meters, at rest with the arms a little out from the sides.
import gzip, json, os, struct
import numpy as np
from make_diver import V, L, cone, egg, box, ring, melt, both, rot, flip, smooth, curve, nets
HERE = os.path.dirname(os.path.abspath(__file__))
SKIN, FLUSH, HAIR, CAP, COAT, COAT2, BIB, BOOT, SOLE, IRIS, LIPS = (.60, .375, .265), (.62, .25, .185), (.085, .050, .028), (.030, .042, .060), (.58, .285, .030), (.030, .038, .055), (.030, .040, .060), (.025, .027, .030), (.50, .48, .43), (.13, .19, .17), (.47, .185, .155)
BONES = [('hips', None, (0, .95, 0)), ('spine', 'hips', (0, 1.07, -.005)), ('chest', 'spine', (0, 1.22, -.01)), ('neck', 'chest', (0, 1.445, -.018)), ('head', 'neck', (0, 1.525, -.005)),
         ('armL', 'chest', (.156, 1.385, -.015)), ('foreL', 'armL', (.290, 1.158, -.020)), ('handL', 'foreL', (.405, .940, .012)), ('armR', 'chest', (-.156, 1.385, -.015)), ('foreR', 'armR', (-.290, 1.158, -.020)), ('handR', 'foreR', (-.405, .940, .012)),
         ('legL', 'hips', (.090, .915, 0)), ('shinL', 'legL', (.100, .500, .012)), ('footL', 'shinL', (.105, .095, -.02)), ('legR', 'hips', (-.090, .915, 0)), ('shinR', 'legR', (-.100, .500, .012)), ('footR', 'shinR', (-.105, .095, -.02))]
NAME = [b[0] for b in BONES]; AT = {b[0]: V(*b[2]) for b in BONES}
A, F, H, G, S, K = (AT[n + 'L'] for n in ('arm', 'fore', 'hand', 'leg', 'shin', 'foot'))
mir = lambda f: lambda p: f(np.where(p[:, :1] < 0, flip(p), p))  # the same on both sides
rigid = lambda n: lambda p: np.eye(len(NAME))[np.full(len(p), NAME.index(n))]
flat = lambda c: lambda p: np.tile(V(*c), (len(p), 1))
def dab(o, k, c): return o + np.clip(k, 0, 1)[:, None] * (V(*c) - o)
def folds(p, a=1.):  # cloth that is not quite smooth
    x, y, z = p.T; return a * (.0022 * np.sin(y * 34 + 5 * np.sin(x * 15 + z * 9)) + .0015 * np.sin(y * 63 + x * 41 - z * 37 + 1))

# ---- the parts of the body that the cloth hangs on, by bone
def parts(p):
    o = dict(hips=melt(egg(p, (0, .93, -.006), (.168, .115, .122)), egg(p, (0, .90, -.04), (.14, .09, .09)), .05), spine=egg(p, (0, 1.08, -.004), (.142, .16, .108)))
    c = egg(p, (0, 1.250, -.012), (.152, .180, .112)); c = melt(c, cone(p, (-.112, 1.372, -.02), (.112, 1.372, -.02), .054, .054), .07); o['chest'] = melt(c, egg(p, (0, 1.405, -.028), (.105, .055, .062)), .05); o['neck'] = cone(p, (0, 1.40, -.02), (0, 1.47, -.014), .064, .055)
    for s, g in (('L', 1), ('R', -1)):
        q = p if g > 0 else flip(p); o['arm' + s] = cone(q, A, F, .056, .048); o['fore' + s] = cone(q, F, H, .048, .041); o['leg' + s] = cone(q, G, S, .092, .068); o['shin' + s] = cone(q, S, K, .068, .062)
    return o
def weights(p, t=.016):
    k = parts(p); k = np.stack([k.get(n, np.full(len(p), 9.)) for n in NAME], -1); w = np.exp(-(k - k.min(-1, keepdims=True)) / t); return w / w.sum(-1, keepdims=True)
sleeve = lambda q: q[:, 0] > .185 + (1.30 - q[:, 1]) * .27  # which side of the armpit
def group(p, names, k=.05):
    o, d = parts(p), None
    for n in names: d = o[n] if d is None else melt(d, o[n], k)
    return d
def coat(p):
    d = group(p, ['hips', 'spine', 'chest', 'armL', 'armR', 'foreL', 'foreR'], .045) - .010; d = melt(d, egg(p, (0, .925, -.004), (.192, .105, .146)), .05) + folds(p); hem = .885 + .006 * np.sin(p[:, 0] * 30)
    q = np.where(p[:, :1] < 0, flip(p), p); t = (q - F) @ (H - F) / ((H - F) @ (H - F)); d = both(d, np.where(sleeve(q), (t - .95) * .25, -1), .006); d = both(d, np.where(sleeve(q), -1, hem - p[:, 1]), .006)
    return both(d, p[:, 1] - 1.440, .012)
def collar(p):  # stands up round the neck, open at the throat, a hood rolled away in it
    c = V(0, 1.462, -.018); q = p - c; r = np.hypot(q[:, 0], q[:, 2] / 1.05); R = .078 + .10 * np.clip(q[:, 1], 0, .1); d = both(np.abs(r - R) - .0085, np.abs(q[:, 1] + .012 * smooth(-.03, .08, q[:, 2])) - .043, .012); d = both(d, .026 - np.hypot(q[:, 0], (q[:, 2] - .085) * .6), .01)
    return melt(d, ring(p, (0, 1.478, -.030), .098, .017, (0, 1, .20), (1, .92)) + .03 * smooth(.0, .06, q[:, 2]), .014)
coat_color = lambda p: flat(COAT)(p)  # zip, seams, cuffs and stripes are painted in the shader of site/mirror.js, where their edges stay sharp
def pants(p):
    d = group(p, ['hips', 'legL', 'legR', 'shinL', 'shinR'], .035) - .006 + folds(p, 1.3); return both(both(d, .100 - p[:, 1], .008), p[:, 1] - .955, .01)
pants_color = lambda p: flat(BIB)(p)
def boot(p):
    d = melt(cone(p, (.105, .15, -.022), (.105, .075, -.022), .058, .052), cone(p, (.106, .052, -.045), (.114, .046, .125), .046, .044), .04); return both(both(d, .002 - p[:, 1], .006), p[:, 1] - .16, .01)
boot_color = lambda p: dab(flat(BOOT)(p), p[:, 1] < .020, SOLE)
def hand(p):  # half closed, as if round a rope: the fingers curl toward the palm, which faces the leg
    u = (H - F) / np.linalg.norm(H - F); f = V(0, 0, 1) - u * u[2]; f /= np.linalg.norm(f); n = np.cross(f, u); n = n if n[0] < 0 else -n  # u along the hand, f to the thumb, n into the palm
    P = lambda a, b, c: tuple(H + u * a + f * b + n * c); d = melt(cone(p, P(-.05, 0, 0), P(.02, .002, 0), .027, .026), cone(p, P(.045, .016, 0), P(.080, .012, .002), .020, .017), .02); d = melt(d, cone(p, P(.045, -.014, .001), P(.076, -.018, .003), .019, .015), .02)
    for b, l in ((.027, 1.0), (.009, 1.08), (-.009, 1.02), (-.026, .84)):
        j = [P(.088, b, .002), P(.088 + .034 * l, b * .97, .014), P(.088 + .042 * l, b * .92, .037), P(.088 + .026 * l, b * .90, .050)]
        d = melt(d, np.minimum.reduce([cone(p, j[0], j[1], .0098, .0088), cone(p, j[1], j[2], .0088, .0080), cone(p, j[2], j[3], .0080, .0068)]), .006)
    j = [P(.030, .024, .004), P(.058, .043, .018), P(.084, .044, .034), P(.100, .036, .046)]; return melt(d, np.minimum.reduce([cone(p, j[0], j[1], .0150, .0118), cone(p, j[1], j[2], .0110, .0098), cone(p, j[2], j[3], .0096, .0075)]), .012)
def hand_color(p): o = np.tile(V(*SKIN), (len(p), 1)); return dab(o, .35 * smooth(.09, .13, (H[1] - p[:, 1])), FLUSH)

# ---- the head
EY = V(.0318, 1.6075, .0672)
def face(p):
    q = np.where(p[:, :1] < 0, flip(p), p); d = egg(p, (0, 1.632, -.014), (.0765, .092, .0955)); d = melt(d, egg(p, (0, 1.566, .022), (.0610, .068, .0655)), .035)
    d = melt(d, cone(q, (.015, 1.5045, .057), (.049, 1.537, .006), .0135, .016), .028); d = melt(d, egg(p, (0, 1.5055, .0655), (.0180, .0145, .0165)), .020)  # jaw and chin
    d = melt(d, egg(q, (.0430, 1.574, .050), (.026, .021, .025)), .028); d = melt(d, cone(q, (.012, 1.6285, .0800), (.047, 1.6300, .0590), .0068, .0060), .015)  # cheekbones and brow
    d = -melt(-d, egg(q, (.0325, 1.6070, .0950), (.0190, .0125, .0170)), .014)  # the hollows of the eyes
    d = melt(d, cone(p, (0, 1.6150, .0820), (0, 1.5760, .0990), .0062, .0078), .010); d = melt(d, egg(p, (0, 1.5700, .1010), (.0098, .0088, .0100)), .006); d = melt(d, egg(q, (.0105, 1.5668, .0925), (.0070, .0062, .0090)), .005)
    d = melt(d, egg(p, (0, 1.5400, .0790), (.027, .019, .013)), .012); d = melt(d, egg(q, (.0065, 1.5435, .0880), (.0125, .0042, .0068)), .004); d = melt(d, egg(p, (0, 1.5340, .0870), (.0170, .0052, .0072)), .004); d = d + .0030 * np.exp(-((p[:, 1] - 1.5390 - .0010 * np.cos(p[:, 0] * 160)) / .0016)**2) * smooth(.027, .020, q[:, 0]) * (p[:, 2] > .06)
    ear = both(egg(rot(q, (.0755, 1.594, -.012), 1, 20), (.0755, 1.594, -.012), (.0075, .0260, .0165)), -egg(q, (.0850, 1.596, -.007), (.0065, .016, .0095)), .004); d = melt(d, ear, .006)
    return melt(d, cone(p, (0, 1.39, -.024), (0, 1.535, -.016), .0545, .0500), .022)
def face_color(p):
    x, y, z = np.abs(p[:, 0]), p[:, 1], p[:, 2]; f = z > .03; o = np.tile(V(*SKIN), (len(p), 1)); g = lambda a, b, r, k=1.: np.exp(-((x - a)**2 + ((y - b) * k)**2) / r**2) * f
    o = dab(o, .40 * g(.043, 1.570, .018) + .32 * g(0, 1.570, .012) + .30 * (x > .074), FLUSH); o = o * (1 - .22 * g(.032, 1.6075, .017, 1.3))[:, None]
    return dab(o, .85 * (np.hypot(x - .0062, (y - 1.5625) * 1.2) < .0030) * f, (.07, .025, .02))
def face_w(p): w = np.zeros((len(p), len(NAME))); n = smooth(1.515, 1.455, p[:, 1]); w[:, NAME.index('neck')] = n; w[:, NAME.index('head')] = 1 - n; return w
def eye(p): return L(p - EY) - .0121
def eye_color(p):
    q = p - EY; r = np.hypot(q[:, 0] + .0006, q[:, 1]); o = np.tile(V(.60, .565, .53), (len(p), 1)); o = o * (1 - .45 * smooth(.002, .009, q[:, 1]))[:, None]; e = lambda R: smooth(R + .0003, R - .0003, r)
    o = dab(o, e(.0066), V(*IRIS) * .25); o = dab(o, e(.0058), IRIS); o = dab(o, e(.0027), (.006, .006, .007)); return dab(o, smooth(.0014, .0009, np.hypot(q[:, 0] - .0022, q[:, 1] - .0024)), (1, 1, 1))
def lids(p):  # the skin round the eye, open like an almond. A whole ball with an opening cut in it: a thin shell would get holes
    q = p - EY; y = q[:, 1] - .0012 * np.clip(q[:, 0] / .012, -1, 1); w = np.sqrt(np.clip(1 - (q[:, 0] / .0125)**2, 0, 1)); gap = np.maximum(np.maximum(y - .0054 * w, -.0044 * w - y), -q[:, 2]); return melt(both(L(q) - .0133, -gap, .0008), face(p) + .0010, .002)
def lids_color(p): q = p - EY; o = np.tile(V(*SKIN) * .88, (len(p), 1)); k = .0054 * np.sqrt(np.clip(1 - (q[:, 0] / .0125)**2, 0, 1)); o = np.where((L(q) < .0142)[:, None], o, V(*SKIN)); return dab(o, .9 * smooth(.0017, .0007, np.abs(q[:, 1] - .0012 * q[:, 0] / .012 - k)) * (q[:, 1] > 0), (.03, .02, .016))
def skin_z(x, y):
    a, b = .03, .14
    for _ in range(24): m = (a + b) / 2; a, b = (m, b) if face(np.array([[x, y, m]]))[0] < 0 else (a, m)
    return a
BROW = [V(x, y, skin_z(x, y) + .0004) for x, y in ((.0165, 1.6285), (.027, 1.6315), (.039, 1.6325), (.051, 1.6280))]; BROW = curve(BROW, 5)
def brows(p):
    r = np.interp(np.linspace(0, 1, len(BROW)), (0, .3, 1), (.0016, .0021, .0012)); d = np.full(len(p), 9.)
    for a, b, u, v in zip(BROW, BROW[1:], r, r[1:]): d = np.minimum(d, cone(p, a, b, u, v))
    return d
def hair(p):  # short, coming out from under the cap round the ears and at the nape
    a = np.arctan2(p[:, 0], p[:, 2] + .012); low = 1.575 - .045 * smooth(1.7, 2.7, np.abs(a)) + .007 * np.sin(a * 11) + .004 * np.sin(a * 23 + 1); d = egg(p, (0, 1.630, -.018), (.0855, .105, .1015)); d = both(d, low - p[:, 1], .010); d = both(d, 1.05 - np.abs(a), .05) if 0 else np.maximum(d, (1.16 - np.abs(a)) * .06); q = np.where(p[:, :1] < 0, flip(p), p); d = -melt(-d, egg(q, (.090, 1.585, -.010), (.018, .030, .021)), .006)
    for x, z, l in ((.072, .030, .032), (-.072, .030, .028)): b = V(x, 1.640, z); d = melt(d, cone(p, b, b + V(x * .06, -.018 - l, .003), .0085, .0020), .006)  # a few strands in front of the ears
    return d + .0009 * np.sin(a * 64 + 6 * np.sin(p[:, 1] * 60))
def hair_color(p): a = np.arctan2(p[:, 0], p[:, 2] + .012); return dab(flat(HAIR)(p), .35 + .35 * np.sin(a * 39 + 3 * np.sin(p[:, 1] * 80)), (.17, .105, .060))
def cap(p):  # a knitted watch cap with a turned up brim
    a = np.arctan2(p[:, 0], p[:, 2] + .014); rib = .0016 * np.abs(np.sin(a * 24)); q = rot(p, (0, 1.65, -.012), 0, -9); d = egg(q, (0, 1.648, -.014), (.0880, .098, .1070)); d = melt(d, egg(q, (.003, 1.735, -.028), (.034, .020, .036)), .035); d = both(d, 1.650 - q[:, 1], .01) - rib
    b = both(np.abs(egg(q, (0, 1.648, -.014), (.0905, .30, .1095))) - .0075, np.abs(q[:, 1] - 1.6625) - .0205, .009) - rib; return np.minimum(d, b)
# shape, size of a step in mm, from, to, color, shine, bones, mirrored
P = [(coat, 20, (-.50, .84, -.20), (.50, 1.47, .20), coat_color, .13, weights, 0), (collar, 11, (-.13, 1.39, -.16), (.13, 1.54, .12), flat(COAT2), .12, rigid('chest'), 0), (pants, 22, (-.26, .08, -.18), (.26, 1.04, .18), pants_color, .10, weights, 0), (boot, 14, (.03, -.01, -.12), (.18, .17, .20), boot_color, .55, rigid('footL'), 1), (hand, 6.4, (.33, .76, -.08), (.56, 1.02, .13), hand_color, .15, rigid('handL'), 1),
     (face, 4.4, (-.10, 1.40, -.13), (.10, 1.74, .13), face_color, .16, face_w, 0), (eye, 1.9, (.016, 1.592, .056), (.047, 1.623, .086), eye_color, 1., rigid('head'), 1), (lids, 1.25, (.013, 1.588, .064), (.051, 1.627, .092), lids_color, .1, rigid('head'), 1), (brows, 1.3, (.008, 1.615, .04), (.058, 1.640, .10), flat(V(*HAIR) * .8), .05, rigid('head'), 1),
     (hair, 8, (-.10, 1.50, -.14), (.10, 1.70, .11), hair_color, .30, rigid('head'), 0), (cap, 8, (-.11, 1.62, -.14), (.11, 1.78, .12), flat(CAP), .02, rigid('head'), 0)]
def whole(p): q = np.where(p[:, :1] < 0, flip(p), p); return np.minimum.reduce([coat(p), collar(p), pants(p), boot(q), hand(q), face(p), cap(p), hair(p)])
if __name__ == '__main__':
    D = dict(p=[], n=[], c=[], b=[], w=[], i=[]); o = 0
    for f, mm, lo, hi, col, gloss, bones, twin in P:
        X, N, I = nets(f, mm / 1000, lo, hi); c = np.clip(col(X), 0, 1); W = bones(X); occ = np.ones(len(X))
        for r, k in ((.006, .30), (.02, .30), (.06, .30)): occ -= k * np.clip(1 - whole(X + N * r) / r, 0, 1)
        if f is lids: occ[:] = .93
        if f is lids: I = I[(L(X - EY)[I] < .0180).all(1)]
        if f is face: I = I[(X[I][..., 1] < 1.664).any(1) & (X[I][..., 1] > 1.41).any(1)]  # what the cap and the collar hide
        c = np.concatenate([np.sqrt(c), np.clip(occ, .15, 1)[:, None]], -1)
        for g in ((1, -1) if twin else (1,)):
            s = V(g, 1, 1); w = W if g > 0 else W[:, [NAME.index(n[:-1] + 'R') if n[-1] == 'L' else NAME.index(n[:-1] + 'L') if n[-1] == 'R' else i for i, n in enumerate(NAME)]]; t = np.argsort(-w, -1)[:, :4]; u = np.take_along_axis(w, t, -1); u = np.round(u / u.sum(-1, keepdims=True) * 255); u[:, 0] += 255 - u.sum(-1)
            D['p'].append(np.concatenate([np.round(X * s * 10000), np.full((len(X), 1), dict(coat=1, pants=2, face=3).get(f.__name__, 0))], -1).astype('<i2')); D['n'].append(np.concatenate([np.round(N * s * 127), np.full((len(X), 1), round(gloss * 127))], -1).astype('i1')); D['c'].append(np.round(c * 255).astype('u1')); D['b'].append(t.astype('u1')); D['w'].append(u.astype('u1')); D['i'].append(((I if g > 0 else I[:, ::-1]) + o).astype('<u2')); o += len(X)
        print(f'{f.__name__:8} {len(X):6} corners {len(I):6} triangles')
    assert o < 65536; D = {k: np.concatenate(v) for k, v in D.items()}; B = b''; J = dict(bones=[[n, NAME.index(q) if q else -1, list(x)] for n, q, x in BONES], eye=[0, 1.6075, .07], count=o, tri=len(D['i']))
    for k in 'pncbwi': J[k] = len(B); B += D[k].tobytes()
    h = json.dumps(J, separators=(',', ':')).encode(); h += b' ' * (-(len(h) + 4) % 4); z = gzip.compress(struct.pack('<I', len(h)) + h + B, 9, mtime=0); open(os.path.join(HERE, '../site/sailor.bin'), 'wb').write(z); print(o, 'corners,', len(D['i']), 'triangles,', len(z), 'bytes')
