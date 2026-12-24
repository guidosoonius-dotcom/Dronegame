# Van een zwaar model (GLB van Higgsfield: 20.000 vlakken en drie plaatjes van 2048) naar een licht model met één plaatje van 512.
# Alles wat je van buiten nooit ziet gaat weg, de rest wordt vereenvoudigd en opnieuw uitgeklapt, en het plaatje wordt overgetrokken van het zware model.
# Gebruik: import modelleer as m (zie wagens.py en mensen.py). Vraagt om: pip install bpy xatlas numpy scipy pillow
import math, os
import bpy, bmesh, numpy as np, xatlas
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree


def lees(glb):
    """Laadt het model en maakt er één ding van, rechtop in Blender: z omhoog, de voorkant naar -y."""
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=glb)
    ob = [o for o in bpy.context.scene.objects if o.type == 'MESH']; bpy.ops.object.select_all(action='DESELECT')
    for o in ob: o.select_set(True)
    bpy.context.view_layer.objects.active = ob[0]
    if len(ob) > 1: bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active; m = o.matrix_world.copy(); o.parent = None; o.matrix_world = m
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o


def punten(o):
    a = np.empty(len(o.data.vertices) * 3); o.data.vertices.foreach_get('co', a); return a.reshape(-1, 3)


def zet_punten(o, V): o.data.vertices.foreach_set('co', np.asarray(V, float).ravel()); o.data.update()


def naar_maat(o, lengte, as_=1, breed=None, hoog=None):
    """Schaalt naar meters langs één as, zet het midden op nul en de onderkant op de grond. Met `breed` en `hoog` krijgt elke as zijn eigen maat."""
    V = punten(o); lo, hi = V.min(0), V.max(0); s = lengte / (hi[as_] - lo[as_]); s = s if breed is None else np.array([breed / (hi[0] - lo[0]), s, hoog / (hi[2] - lo[2])]); V = (V - [(lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, lo[2]]) * s; zet_punten(o, V); return s


def los(o, dicht=2e-4):
    """Alleen de vorm, als losse rijen: punten en driehoeken, zonder dubbele punten."""
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.remove_doubles(b, verts=b.verts, dist=dicht); bmesh.ops.triangulate(b, faces=b.faces); bmesh.ops.dissolve_degenerate(b, edges=b.edges, dist=1e-5); bmesh.ops.triangulate(b, faces=b.faces)
    b.verts.index_update(); V = np.array([v.co[:] for v in b.verts]); F = np.array([[v.index for v in f.verts] for f in b.faces]); b.free(); return V, F


def schoon(V, F):
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]; u, i = np.unique(F, return_inverse=True); return V[u], i.reshape(-1, 3)


def normaal(V, F):
    a = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); N = np.zeros_like(V); [np.add.at(N, F[:, k], a) for k in range(3)]
    return N / np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-12), a


def ding(naam, V, F):
    me = bpy.data.meshes.new(naam); me.from_pydata(np.asarray(V).tolist(), [], np.asarray(F).tolist()); me.update(); o = bpy.data.objects.new(naam, me); bpy.context.scene.collection.objects.link(o); return o


def zichtbaar(V, F, laagste=-0.3, n=90, ring=1):
    """Welke vlakken je van buiten kunt zien: vanaf elk vlak een straal naar buiten in negentig richtingen."""
    t = BVHTree.FromPolygons([tuple(v) for v in V], [tuple(map(int, f)) for f in F], epsilon=0.0); k = np.arange(n) + .5; z = 1 - (1 - laagste) * k / n; a = k * 2.399963; r = np.sqrt(np.maximum(0, 1 - z * z)); D = np.stack([r * np.cos(a), r * np.sin(a), z], 1)
    _, A = normaal(V, F); A = A / np.maximum(np.linalg.norm(A, axis=1, keepdims=True), 1e-12); C = V[F].mean(1); zie = np.zeros(len(F), bool)
    for i in range(len(F)):
        d = D @ A[i]
        for j in np.argsort(-d):
            if d[j] < .08: break
            if t.ray_cast(Vector(C[i] + A[i] * 2e-3), Vector(D[j]))[0] is None: zie[i] = True; break
    for _ in range(ring): p = np.zeros(len(V), bool); p[F[zie]] = True; zie = p[F].sum(1) >= 2
    return zie


def halveer(V, F, naad=2e-3):
    """Houdt de kant met x > 0 over, netjes doorgesneden op het midden."""
    o = ding('half', V, F); b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.bisect_plane(b, geom=b.verts[:] + b.edges[:] + b.faces[:], dist=1e-5, plane_co=(0, 0, 0), plane_no=(1, 0, 0), clear_inner=True, clear_outer=False)
    bmesh.ops.triangulate(b, faces=b.faces); b.verts.index_update(); V = np.array([v.co[:] for v in b.verts]); F = np.array([[v.index for v in f.verts] for f in b.faces]); b.free(); bpy.data.objects.remove(o); V[abs(V[:, 0]) < naad, 0] = 0; return V, F


def lichter(V, F, doel, midden=False):
    """Vereenvoudigt tot ongeveer `doel` driehoeken."""
    if len(F) <= doel: return V, F
    o = ding('licht', V, F); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o; m = o.modifiers.new('d', 'DECIMATE'); m.ratio = doel / len(F); m.use_collapse_triangulate = True
    bpy.ops.object.modifier_apply(modifier='d'); W = punten(o); G = np.array([p.vertices[:] for p in o.data.polygons]); bpy.data.objects.remove(o)
    if midden: # de naad blijft op het midden
        e = np.sort(np.concatenate([G[:, [0, 1]], G[:, [1, 2]], G[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); r = np.unique(u[c == 1]); r = r[W[r, 0] < .03]; W[r, 0] = 0
    return schoon(W, G)


def gladde_normaal(V, F, HV, HN, straal=.05, eis=.5):
    """De kant waar een punt naartoe wijst, afgekeken van het zware model en een beetje gladgestreken: dan spiegelt de lak rustig."""
    N, _ = normaal(V, F); t = cKDTree(HV); uit = N.copy()
    for i, l in enumerate(t.query_ball_point(V, straal)):
        if not l: continue
        h = HN[l]; w = np.maximum(h @ N[i] - eis, 0) * np.exp(-((np.linalg.norm(HV[l] - V[i], axis=1) / straal) ** 2) * 2); s = (h * w[:, None]).sum(0); n = np.linalg.norm(s)
        if n > 1e-6: uit[i] = s / n
    return uit


def kleur_per_plek(o):
    """De kleur van het zware model op elke hoek van elk vlak: plekken en kleuren (0..1, zoals op het scherm)."""
    me = o.data; b = [n for n in o.material_slots[0].material.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'][0]; im = b.inputs['Base Color'].links[0].from_node.image; w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(h, w, 4)
    uv = np.empty(len(me.loops) * 2, np.float32); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2) % 1.0; i = np.empty(len(me.loops), np.int32); me.loops.foreach_get('vertex_index', i)
    return punten(o)[i], a[(uv[:, 1] * h).astype(int).clip(0, h - 1), (uv[:, 0] * w).astype(int).clip(0, w - 1), :3]


def donker(V, F, plek, kleur, grens=.27):
    """Welke vlakken overal donker en onopvallend zijn: die krijgen minder ruimte op het plaatje."""
    t = cKDTree(plek); h = kleur.max(1); uit = np.zeros(len(F), bool); q = np.array([[1, 1, 1], [4, 1, 1], [1, 4, 1], [1, 1, 4], [3, 3, 0], [0, 3, 3], [3, 0, 3]], float); q /= q.sum(1, keepdims=True)
    p = np.einsum('qk,fkc->fqc', q, V[F]); d, i = t.query(p.reshape(-1, 3), k=3); return h[i].mean(1).reshape(len(F), -1).max(1) < grens


def klap_uit(delen, maat=1024, rand=5, vlak=2.0, kosten=2.0, rondes=2):
    """Klapt de delen uit op één plaatje. `delen`: lijst van (punten, driehoeken, normalen, hoe groot het op het plaatje mag). Terug: per deel welk oud punt, de driehoeken en de plek op het plaatje."""
    druk = 0.
    for poging in range(14):
        a = xatlas.Atlas(); [a.add_mesh((V * s).astype(np.float32), F.astype(np.uint32), N.astype(np.float32)) for V, F, N, s in delen]; c = xatlas.ChartOptions(); c.normal_deviation_weight = vlak; c.max_cost = kosten; c.max_iterations = rondes; c.straightness_weight = 6.; c.normal_seam_weight = 1.
        p = xatlas.PackOptions(); p.resolution = maat; p.padding = rand; p.bilinear = True; p.rotate_charts = True; p.rotate_charts_to_axis = True; p.bruteForce = True
        if druk: p.texels_per_unit = druk
        a.generate(c, p)
        if a.atlas_count == 1 and a.width <= maat and a.height <= maat: break
        druk = (druk or a.texels_per_unit) * .97
    return [(a[i][0].astype(int), a[i][1].astype(int), a[i][2] * [a.width / maat, a.height / maat]) for i in range(len(delen))], dict(eilanden=a.chart_count, vol=round(float(a.utilization), 3), per_meter=round(float(a.texels_per_unit), 1))


def met_licht(o, welk):
    """Laat het zware model zijn eigen plaatje uitstralen: `kleur` of `ruw`."""
    for s in o.material_slots:
        t = s.material.node_tree; b = [n for n in t.nodes if n.type == 'BSDF_PRINCIPLED'][0]; u = [n for n in t.nodes if n.type == 'OUTPUT_MATERIAL'][0]; e = t.nodes.get('straal') or t.nodes.new('ShaderNodeEmission'); e.name = 'straal'
        bron = b.inputs['Base Color'] if welk == 'kleur' else b.inputs['Roughness']; l = bron.links[0].from_socket if bron.is_linked else None
        for k in list(e.inputs[0].links): t.links.remove(k)
        if l is not None: t.links.new(l, e.inputs[0])
        else: v = bron.default_value; e.inputs[0].default_value = tuple(v) if hasattr(v, '__len__') else (v, v, v, 1)
        t.links.new(e.outputs[0], u.inputs[0])


def trek_over(zwaar, V, F, UV, maat=1024, welk='kleur', ver=.06, uit=.04, rand=10, stralen=4):
    """Trekt het plaatje van het zware model over op het lichte. Rij 0 is v = 0, zoals de grafische chip het leest."""
    met_licht(zwaar, welk); o = ding('doel', V, F); u = o.data.uv_layers.new(name='uv'); u.data.foreach_set('uv', UV[F].astype(np.float32).ravel()); im = bpy.data.images.new('bak', maat, maat, float_buffer=True, alpha=True); im.colorspace_settings.name = 'Non-Color' if welk != 'kleur' else 'sRGB'
    m = bpy.data.materials.new('doel'); m.use_nodes = True; n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.image = im; m.node_tree.nodes.active = n; o.data.materials.append(m); o.data.shade_smooth()
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = stralen; sc.cycles.use_denoising = False; sc.cycles.max_bounces = 0
    bpy.ops.object.select_all(action='DESELECT'); zwaar.hide_render = False; zwaar.select_set(True); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.bake(type='EMIT', use_selected_to_active=True, cage_extrusion=uit, max_ray_distance=ver + uit, margin=rand, margin_type='EXTEND', use_clear=True)
    a = np.empty(maat * maat * 4, np.float32); im.pixels.foreach_get(a); a = a.reshape(maat, maat, 4).copy(); bpy.data.objects.remove(o); bpy.data.images.remove(im); return a


def van_opzij(zwaar, kant, midden, half, maat=256):
    """Een vierkante foto recht van opzij, zonder licht: voor een velg. `midden`: (y, z)."""
    met_licht(zwaar, 'kleur'); sc = bpy.context.scene; w = sc.world or bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[1].default_value = 0
    c = bpy.data.cameras.new('c'); c.type = 'ORTHO'; c.ortho_scale = half * 2; o = bpy.data.objects.new('c', c); sc.collection.objects.link(o); sc.camera = o; o.location = (kant * 6, midden[0], midden[1]); o.rotation_euler = (math.pi / 2, 0, kant * math.pi / 2)
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 16; sc.cycles.use_denoising = False; sc.render.resolution_x = sc.render.resolution_y = maat; sc.view_settings.view_transform = 'Standard'; f = os.path.join(bpy.app.tempdir or '/tmp', 'opzij.png'); sc.render.filepath = f; bpy.ops.render.render(write_still=True)
    from PIL import Image
    a = np.asarray(Image.open(f).convert('RGB'), np.float32) / 255; bpy.data.objects.remove(o); return a
