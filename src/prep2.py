"""Amplía data3.json con ZHF/ZHG por lote leídos de las gdb definitivas."""
import sys, json, collections
N = sys.argv[1]; sys.path.insert(0, N)
from gdbio import rd
from shapely import wkb
from shapely.ops import unary_union, transform as stransform
from shapely.geometry import mapping
from pyproj import Transformer
import numpy as np

F = 'C:/Users/Janus/Downloads/Finca (5)/Finca/'
SC = 'C:/Users/Janus/Downloads/Sector_Catastral (1)/Sector_Catastral/'
T = Transformer.from_crs(9377, 4326, always_xy=True)
D = json.load(open(N + '/data3.json', encoding='utf-8'))
P = json.load(open(N + '/pagepts.json', encoding='utf-8'))


def fit(src, dst):
    A = np.array([[x, y, 1] for x, y in src]); B = np.array(dst)
    cx = np.linalg.lstsq(A, B[:, 0], rcond=None)[0]; cy = np.linalg.lstsq(A, B[:, 1], rcond=None)[0]
    return cx, cy


def ap(a, x, y): return a[0][0] * x + a[0][1] * y + a[0][2], a[1][0] * x + a[1][1] * y + a[1][2]


def svgpath(g, a, tol=0.25):
    g = g.simplify(tol)
    out = []
    for p in getattr(g, 'geoms', [g]):
        for ring in [p.exterior] + list(p.interiors):
            out.append('M' + ' '.join('%.1f,%.1f' % ap(a, x, y) for x, y, *_ in ring.coords) + 'Z')
    return ' '.join(out)


def ll(g, tol=0.0):
    g = stransform(lambda x, y, z=None: T.transform(x, y), g)
    if tol: g = g.simplify(tol, preserve_topology=True)
    m = mapping(g)
    def r(c): return [round(c[0], 6), round(c[1], 6)] if isinstance(c[0], (int, float)) else [r(x) for x in c]
    return {'type': m['type'], 'coordinates': r(m['coordinates'])}

# --- Santa Isabel: afín 9377 -> SVG (ofertas NPH)
O, _ = rd(SC + 'ZHG.gdb', 'Ofertas_NPH', ['ID_OFERTA'], True)
g = {r['ID_OFERTA']: wkb.loads(r['_wkb']) for r in O}; pts = dict(P['si'])
a_si = fit([(g[k].x, g[k].y) for k in pts if k in g], [pts[k] for k in pts if k in g])

Z, _ = rd(SC + 'Sector_Catastral.gdb', 'Lotes_ZHF_FINAL', ['COD_ZHF_LIM', 'LOTCODIGO'], True)
D['si']['zhfLots'] = [[svgpath(wkb.loads(r['_wkb']), a_si), r['COD_ZHF_LIM'], r['LOTCODIGO']] for r in Z]
print('SI ZHF lotes', len(Z), len(set(r['COD_ZHF_LIM'] for r in Z)))

L, _ = rd(SC + 'ZHG.gdb', 'Lotes_ZHG', ['VALOR_M2', 'COD_ZHG', 'LOTCODIGO'], True)
by = collections.defaultdict(list)
for r in L: by[float(r['VALOR_M2'] or 0)].append(wkb.loads(r['_wkb']))
D['si']['zhgZones'] = [{'valor': v, 'lotes': len(gs), 'd': ' '.join(svgpath(x, a_si) for x in gs)} for v, gs in sorted(by.items(), reverse=True)]
for f, r in zip(D['si']['lots']['features'], L): pass
D['si']['lots'] = {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {'v': float(r['VALOR_M2'] or 0), 'z': r['COD_ZHG']}, 'geometry': ll(wkb.loads(r['_wkb']), 0.0000035)} for r in L]}
print('SI ZHG', [(z['valor'], z['lotes']) for z in D['si']['zhgZones']])

# --- La Vega: afín desde ofertas
V, _ = rd(F + 'Vega.gdb', 'Ubicaciones_Ofertas_Lotes', ['ID_OFERTA'], True)
vp = dict(P['vega']); src, dst = [], []
for r in V:
    k = r['ID_OFERTA']; q = vp.get(k)
    if q and -50 < q[0] < 750 and -50 < q[1] < 550:
        p = wkb.loads(r['_wkb']); src.append((p.x, p.y)); dst.append(q)
a_v = fit(src, dst)
VL, _ = rd(F + 'Vega.gdb', 'Lotes_ZHG', ['VALOR_M2', 'COD_ZHG', 'DESC_ZHG', 'AREA_M2', 'CODIGO', 'TIPO_LOTE'], True)
D['vega']['zhgLots'] = [[svgpath(wkb.loads(r['_wkb']), a_v), float(r['VALOR_M2'] or 0), r['COD_ZHG'], r['DESC_ZHG'], round(float(r['AREA_M2'] or 0)), r['CODIGO'][-15:-9]] for r in VL]
D['vega']['lots'] = {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {'v': float(r['VALOR_M2'] or 0), 'z': r['COD_ZHG']}, 'geometry': ll(wkb.loads(r['_wkb']), 0.000004)} for r in VL]}
print('VEGA lotes', collections.Counter(x[1] for x in D['vega']['zhgLots']))
AT, _ = rd(F + 'Finca_San_Jose.gdb', 'Atipicos', ['CODIGO', 'AREA_M2', 'VALOR_M2', 'DESC_ZHG', 'COD_ZHG'], True)
kind = {'680001': 'lote', '530003': 'estadio', '480023': 'ph'}
atip = []
for r in AT:
    gg = wkb.loads(r['_wkb']); c = gg.representative_point(); lon, lat = T.transform(c.x, c.y)
    k = r['CODIGO'][-15:-9]
    atip.append({'k': kind.get(k, k), 'cod': r['CODIGO'], 'mz': k[:4], 'pr': k[4:], 'area': round(float(r['AREA_M2'])), 'v': float(r['VALOR_M2'] or 0),
                 'zhg': r['COD_ZHG'], 'desc': r['DESC_ZHG'], 'd': svgpath(gg, a_v), 'c': list(ap(a_v, c.x, c.y)), 'll': [round(lon, 6), round(lat, 6)], 'geo': ll(gg, 0.000004)})
D['vega']['atip'] = atip
lo = next(x for x in atip if x['k'] == 'lote'); es = next(x for x in atip if x['k'] == 'estadio')
D['vega']['lote'] = {'ll': lo['ll'], 'pt': lo['c']}
D['vega']['stadium'] = {'ll': D['vega']['stadium']['ll'], 'pt': D['vega']['stadium']['pt']}
print('atip', [(x['k'], x['area'], x['v']) for x in atip])
js = json.dumps(D, ensure_ascii=False, separators=(',', ':'), default=lambda o: o.item() if hasattr(o, 'item') else str(o))
open('D:/Claude_Masivos/presentacion/src/data3.json', 'w', encoding='utf-8').write(js)
print('KB', len(js) // 1024)
