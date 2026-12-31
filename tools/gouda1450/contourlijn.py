"""De rand van een kaart op een vaste waarde, als lijnen met water rechts. Marching squares, daarna dunner gemaakt tot 12 centimeter afwijking."""
import math
import numpy as np

def dun(L, t):
    if len(L) < 3: return L
    a, b = np.array(L[0]), np.array(L[-1]); P = np.array(L[1:-1]); v = b - a; n = math.hypot(*v); d = np.hypot(*(P - a).T) if n < 1e-9 else np.abs((P - a)[:, 0] * v[1] - (P - a)[:, 1] * v[0]) / n; i = int(d.argmax())
    return dun(L[:i + 2], t)[:-1] + dun(L[i + 1:], t) if d[i] > t else [L[0], L[-1]]

def contouren(A, w, t=.32):
    h = A >= w; H, B = A.shape; soort = h[:-1, :-1] * 1 + h[:-1, 1:] * 2 + h[1:, 1:] * 4 + h[1:, :-1] * 8; van = {}
    def p(j, i, k): # snijpunt op zijde k van vakje (i, j): 0 onder, 1 rechts, 2 boven, 3 links
        (y0, x0), (y1, x1) = (((j, i), (j, i + 1)), ((j, i + 1), (j + 1, i + 1)), ((j + 1, i), (j + 1, i + 1)), ((j, i), (j + 1, i)))[k]; a, b = A[y0, x0], A[y1, x1]; f = (w - a) / (b - a); return (round(x0 + (x1 - x0) * f, 4), round(y0 + (y1 - y0) * f, 4))
    ZIJ = {1: [(0, 3)], 2: [(1, 0)], 3: [(1, 3)], 4: [(2, 1)], 5: [(0, 3), (2, 1)], 6: [(2, 0)], 7: [(2, 3)], 8: [(3, 2)], 9: [(0, 2)], 10: [(1, 0), (3, 2)], 11: [(1, 2)], 12: [(3, 1)], 13: [(0, 1)], 14: [(3, 0)]}
    for j, i in zip(*np.nonzero((soort > 0) & (soort < 15))):
        for a, b in ZIJ[int(soort[j, i])]: van[p(j, i, b)] = p(j, i, a) # de hoge kant (water) komt rechts
    uit = []; naar = set(van.values()); begin = [k for k in van if k not in naar]
    while van:
        k = begin.pop() if begin else next(iter(van)); L = [k]
        if k not in van: continue
        while L[-1] in van: L.append(van.pop(L[-1]))
        if len(L) > 6: uit.append(dun(L, t) if L[0] != L[-1] else dun(L[:len(L) // 2 + 1], t)[:-1] + dun(L[len(L) // 2:], t))
    return uit
