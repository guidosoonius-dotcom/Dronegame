# Ogen en wenkbrauwen. Op sommige gekochte figuren zijn die zo vaag dat er van dichtbij een leeg gezicht overblijft: hier worden ze in het kleurplaatje getekend, op de plek waar ze op het model horen.
import numpy as np
from scipy import ndimage as nd

# per figuur: hoogte van de ogen en waar het linker en rechter zitten (cm), hoe ver ze open staan, de iris, en de wenkbrauw (kleur, dekking, dikte, hoe ver boven het oog)
OGEN = dict(oma=(148.7, 3.3, -3.35, .40, (.46, .52, .56), (.70, .66, .62), .55, .20, 1.45), muts=(159.05, 4.0, -3.95, .50, (.36, .26, .18), (.34, .23, .17), .0, .22, 1.5), parka=(167.95, 3.65, -3.7, .46, (.38, .46, .50), (.50, .27, .17), .62, .26, 1.7),
            kaasboer=(164.2, 3.95, -3.75, .30, (.38, .46, .52), (.86, .84, .80), .0, .3, 1.2), kerstman=(165.1, 3.7, -3.7, .52, (.34, .45, .54), (.97, .95, .92), .92, .44, 2.35), grijs=(160.2, 3.75, -3.75, .33, (.36, .40, .42), (.3, .3, .3), .0, .2, 1.5))
zacht = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def oog(c, x, y, open_, iris, brauw, dek, dik, hoog, r=.09):
    """Tekent één oog over de kleuren `c`. x loopt in cm van de neus af, y omhoog; `r` is hoe zacht een randje is."""
    def leg(c, k, a): return c + (np.asarray(k) - c) * a[..., None]
    huid = c.copy(); boog = np.maximum(1 - (x / 1.42) ** 2, 0); op = open_ * boog ** .75 + .05 * x / 1.42; neer = -.72 * open_ * boog ** .8 + .05 * x / 1.42; in_ = zacht(-r, r, op - y) * zacht(-r, r, y - neer) * zacht(1.46, 1.36, np.abs(x)); d = np.hypot(x, y - .04)
    c = c * (1 - .16 * np.exp(-(x / 1.8) ** 2 - ((y - .3) / .9) ** 2))[..., None] # de oogkas ligt iets dieper
    c = leg(c, huid * .62, .5 * np.exp(-((y - op - .30) / .09) ** 2) * zacht(1.5, 1.1, np.abs(x))) # plooi van het ooglid
    wit = np.array([.86, .82, .79]) * (.70 + .30 * zacht(0, .55, op - y))[..., None] * (1 - .22 * zacht(.7, 1.4, np.abs(x)))[..., None]; c = leg(c, wit, in_)
    ring = np.asarray(iris) * (.62 + .55 * zacht(.60, .30, d) - .25 * zacht(-.1, .5, y))[..., None]; c = leg(c, ring, in_ * zacht(.58 + r, .58 - r, d)); c = leg(c, (.05, .04, .04), in_ * zacht(.25 + r, .25 - r, d)); c = leg(c, (1, 1, 1), .85 * in_ * np.exp(-((x + .15) ** 2 + (y - .20) ** 2) / .012))
    c = leg(c, (.17, .11, .09), .82 * np.exp(-((y - op - .02) / (.10 + .03 * x)) ** 2) * zacht(1.62, 1.3, np.abs(x))); c = leg(c, huid * .60, .45 * np.exp(-((y - neer + .03) / .10) ** 2) * zacht(1.5, 1.2, np.abs(x)))
    lijn = hoog + .28 * np.sin(np.clip((x + 1.5) / 3.6, 0, 1) * np.pi) - .10 * x; dun = dik * zacht(2.5, .6, x); return leg(c, brauw, dek * np.exp(-((y - lijn) / np.maximum(dun, .05)) ** 2 * .9) * zacht(-1.75, -1.35, x) * zacht(2.5, 1.9, x)) if dek else c


def ogen(w, kleur, vormen):
    """Zet de ogen van figuur `w` in zijn kleurplaatje. `vormen`: welke van de drie vormen dat plaatje gebruiken."""
    if w['naam'] not in OGEN: return kleur
    from wagens import plek_per_punt
    hoogte, links, rechts, *zo = OGEN[w['naam']]; keer = 1024 // kleur.shape[0]; t = kleur.shape[0] * keer; uit = np.repeat(np.repeat(kleur, keer, 0), keer, 1).astype(np.float32); vol, nieuw = np.zeros((t, t), bool), uit.copy()
    for j in vormen:
        vm, ix, uv = [np.array(q) for q in (w['uv512'] + w['uv256'])[j]]; P, N = [np.array(q) for q in w['lod'][j][:2]]; p, n = plek_per_punt(t, uv, ix, P[vm], N[vm]); hier = ~np.isnan(p[..., 0]); vol |= hier; p = np.nan_to_num(p) * 100; voor = hier & (np.nan_to_num(n)[..., 2] > .15) & (p[..., 2] > 0) & (np.abs(p[..., 1] - hoogte) < 4)
        for m, k in ((links, 1), (rechts, -1)): q = voor & (np.abs(p[..., 0] - m) < 2.8) & (p[..., 0] * k > .5); nieuw[q] = oog(uit[q], (p[..., 0][q] - m) * k, p[..., 1][q] - hoogte, *zo)
    ver, plek = nd.distance_transform_edt(~vol, return_indices=True); nieuw = np.where((ver < 4 * keer)[..., None], nieuw[tuple(plek)] - uit[tuple(plek)] + uit, uit) # ook net buiten de rand van een lapje, anders zie je de naad
    return np.clip(nieuw, 0, 1).reshape(t // keer, keer, t // keer, keer, 3).mean((1, 3))
