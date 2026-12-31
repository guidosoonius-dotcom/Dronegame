"""Leest een geraamte met beweging uit een glb, zonder Blender. Alles in meters, y omhoog, kijkt naar +z."""
import json, struct
import numpy as np

TYPE = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}; TAL = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


class Glb:
    def __init__(self, pad):
        b = open(pad, 'rb').read(); n = struct.unpack_from('<I', b, 12)[0]; self.j = json.loads(b[20:20 + n]); self.bin = b[28 + n:]
    def lees(self, i):
        a = self.j['accessors'][i]; v = self.j['bufferViews'][a['bufferView']]; t = TYPE[a['componentType']]; k = TAL[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); s = v.get('byteStride', 0); m = np.dtype(t).itemsize * k
        if s and s != m: r = np.stack([np.frombuffer(self.bin, t, k, o + q * s) for q in range(a['count'])])
        else: r = np.frombuffer(self.bin, t, a['count'] * k, o).reshape(-1, k)
        r = r.astype(np.float32); return r / np.iinfo(t).max if a.get('normalized') else r
    def plaat(self, i): v = self.j['bufferViews'][self.j['images'][i]['bufferView']]; o = v.get('byteOffset', 0); return self.bin[o:o + v['byteLength']]


def draai(q): # quaternion (x, y, z, w) naar matrix
    x, y, z, w = np.moveaxis(q / np.linalg.norm(q, axis=-1, keepdims=True), -1, 0); return np.stack([np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], -1), np.stack([2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], -1), np.stack([2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1)], -2)
def naar_quat(R): # matrix naar quaternion met w >= 0
    from scipy.spatial.transform import Rotation; q = Rotation.from_matrix(R.reshape(-1, 3, 3)).as_quat(); return (q * np.where(q[:, 3:] < 0, -1, 1)).reshape(*R.shape[:-2], 4)


class Geraamte:
    """rust: plek van elk gewricht als iemand stil staat. draai[f, j]: hoeveel dat gewricht in beeld f gedraaid is, in de assen van de wereld. heup[f]: hoe ver de heup verschoven is."""
    def __init__(self, pad, fps=30):
        g = Glb(pad); self.g = g; N = g.j['nodes']; huid = g.j['skins'][0]; J = huid['joints']; ouder = {c: i for i, n in enumerate(N) for c in n.get('children', [])}; self.namen = [N[j]['name'] for j in J]; self.ouder = [J.index(ouder[j]) if ouder.get(j) in J else -1 for j in J]
        ib = g.lees(huid['inverseBindMatrices']).reshape(-1, 4, 4).transpose(0, 2, 1); bind = np.linalg.inv(ib); an = g.j.get('animations', [dict(channels=[])])[0]; kan = {}
        for c in an['channels']: s = an['samplers'][c['sampler']]; kan[(c['target']['node'], c['target']['path'])] = (g.lees(s['input'])[:, 0], g.lees(s['output']))
        self.duur = max((t[-1] for t, _ in kan.values()), default=1.); n = max(2, int(round(self.duur * fps))); T = np.arange(n) / n * self.duur; self.n = n; self.fps = n / self.duur
        def lokaal(i):
            q = N[i]; uit = []
            for p, st in (('translation', [0, 0, 0]), ('rotation', [0, 0, 0, 1]), ('scale', [1, 1, 1])):
                if (i, p) in kan:
                    t, v = kan[(i, p)]
                    if p == 'rotation': v = v.copy(); [v.__setitem__(k, -v[k]) for k in range(1, len(v)) if (v[k] * v[k - 1]).sum() < 0]
                    uit.append(np.stack([np.interp(T, t, v[:, k]) for k in range(v.shape[1])], 1))
                else: uit.append(np.tile(np.array(q.get(p, st), float), (n, 1)))
            M = np.zeros((n, 4, 4)); M[:, :3, :3] = draai(uit[1]) * uit[2][:, None, :]; M[:, :3, 3] = uit[0]; M[:, 3, 3] = 1; return M
        W = {}
        def wereld(i): 
            if i not in W: W[i] = (wereld(ouder[i]) if i in ouder else np.eye(4)[None]) @ lokaal(i)
            return W[i]
        # het net staat in de eenheden van de bind; zet alles om naar de wereld met de eerste ouder boven de botten
        wo = np.stack([wereld(j) for j in J], 1); huidM = wo @ ib[None]; self.huid = huidM # wat de huid doet: punt in het net -> punt in de wereld
        self.rust = bind[:, :3, 3]; R = huidM[:, :, :3, :3]; s = np.cbrt(np.linalg.det(R)); self.schaal = float(np.median(s)); R = R / s[..., None, None]; self.R = R; self.plek = (huidM @ np.c_[self.rust, np.ones(len(J))][None, :, :, None])[..., :3, 0]


if __name__ == '__main__':
    import sys
    np.set_printoptions(precision=2, suppress=True, linewidth=200)
    for p in sys.argv[1:]:
        k = Geraamte(p); r = k.rust * k.schaal; i = k.namen.index; pr = k.g.j['meshes'][0]['primitives'][0]; V = k.g.lees(pr['attributes']['POSITION']) * k.schaal
        voet = k.plek[:, i('LeftFoot')]; h = k.plek[:, i('Hips')]; v = np.gradient(voet[:, 2] - h[:, 2]) * k.fps; laag = voet[:, 1] < voet[:, 1].min() + .04
        print(p.split('/')[-1], 'beelden', k.n, 'schaal', round(k.schaal, 4), 'hoog', V[:, 1].min().round(2), V[:, 1].max().round(2), 'arm L', (r[i('LeftForeArm')] - r[i('LeftArm')]).round(2), 'been', (r[i('LeftLeg')] - r[i('LeftUpLeg')]).round(2), 'heup', r[i('Hips')].round(2), 'heup in beweging', h.min(0).round(2), h.max(0).round(2), 'voetvaart', v[laag].mean().round(2), 'kijkt', (k.R[0, i('Hips')] @ [0, 0, 1]).round(2))
