import sys, json, re, io, base64, warnings
warnings.filterwarnings('ignore')
S = 'C:/Users/Janus/AppData/Local/Temp/claude/5e43b568d8cec3dd/3e6f7fc0-8b01-4a79-83cf-84b27c82996c/scratchpad/'
sys.path.insert(0, S)
from gdbio import rd
from shapely import wkb
from shapely.geometry import Point, mapping, shape
from shapely.ops import transform as stransform
from pyproj import Transformer
import numpy as np
from PIL import Image

T = Transformer.from_crs(9377, 4326, always_xy=True)
Tinv = Transformer.from_crs(4326, 9377, always_xy=True)
P = json.load(open(S + 'pagepts.json', encoding='utf-8'))
OUT = {}


def fit(src, dst):
    A = np.array([[x, y, 1] for x, y in src]); B = np.array(dst)
    cx, *_ = np.linalg.lstsq(A, B[:, 0], rcond=None); cy, *_ = np.linalg.lstsq(A, B[:, 1], rcond=None)
    res = np.abs(A @ cx - B[:, 0]).max(), np.abs(A @ cy - B[:, 1]).max()
    return (cx, cy), res


def ap(aff, x, y):
    cx, cy = aff
    return cx[0] * x + cx[1] * y + cx[2], cy[0] * x + cy[1] * y + cy[2]


def svgpath(g, aff, tol=0.0):
    if tol: g = g.simplify(tol)
    polys = getattr(g, 'geoms', [g])
    out = []
    for p in polys:
        for ring in [p.exterior] + list(p.interiors):
            pts = [ap(aff, x, y) for x, y, *_ in ring.coords]
            out.append('M' + ' '.join(f'{x:.1f},{y:.1f}' for x, y in pts) + 'Z')
    return ' '.join(out)


def ll(g, tol=0.0):
    g = stransform(lambda x, y, z=None: T.transform(x, y), g)
    if tol: g = g.simplify(tol, preserve_topology=True)
    m = mapping(g)
    def rnd(c):
        if isinstance(c, (list, tuple)) and c and isinstance(c[0], (int, float)): return [round(c[0], 6), round(c[1], 6)]
        return [rnd(x) for x in c]
    return {'type': m['type'], 'coordinates': rnd(m['coordinates'])}


def thumb(data, w=900, q=72, rot=0):
    im = Image.open(io.BytesIO(data)).convert('RGB')
    if rot: im = im.rotate(rot, expand=True)
    try:
        from PIL import ImageOps; im = ImageOps.exif_transpose(im)
    except Exception: pass
    im.thumbnail((w, w))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=q, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

# ---------------- SANTA ISABEL ----------------
O, _ = rd('sc/Sector_Catastral/ZHG.gdb', 'Ofertas_NPH', ['ID_OFERTA'], True)
geom = {r['ID_OFERTA']: wkb.loads(r['_wkb']) for r in O}
pts = dict(P['si'])
ids = [k for k in pts if k in geom]
aff_si, res = fit([(geom[k].x, geom[k].y) for k in ids], [pts[k] for k in ids])
print('si affine residual', res)

A, _ = rd('sc/Sector_Catastral/Sector_Catastral.gdb', 'Actividad_Eco', None, True)
fuel_pts = [Point(*Tinv.transform(-74.103188, 4.600752)), Point(*Tinv.transform(-74.101411, 4.602102))]
lim, _ = rd('sc/Sector_Catastral/Sector_Catastral.gdb', 'Santa_isabel_P', None, True)
limg = wkb.loads(lim[0]['_wkb'])
equip = []
for r in A:
    g = wkb.loads(r['_wkb']); ae = (r['AE_Desc'] or '').strip().lower(); tae = (r['TAE_Desc'] or '').strip().lower()
    cat = None
    if 'espacio p' in ae and ('parques' in tae or 'verdes' in tae): cat = 'verde'
    elif 'recreacional' in ae: cat = 'verde'
    elif 'culto' in tae: cat = 'culto'
    elif 'educacional' in tae: cat = 'educ'
    elif 'no e' in ae: cat = 'atipico'
    elif 'industria' in ae: cat = 'atipico'
    elif any(g.buffer(8).contains(p) for p in fuel_pts) and 'comercial' in ae: cat = 'fuel'
    if not cat: continue
    c = g.centroid; lon, lat = T.transform(c.x, c.y)
    names = {'verde': 'Parque' if 'parque' in tae else 'Zona verde', 'culto': 'Parroquia', 'educ': 'Institución educativa',
             'fuel': 'Estación de servicio', 'atipico': 'Lote sin construir' if 'no e' in ae else 'Taller industrial'}
    equip.append({'cat': cat, 'name': names[cat], 'tipo': (r['TAE_Desc'] or '').strip(), 'area': round(g.area),
                  'd': svgpath(g, aff_si), 'c': list(ap(aff_si, c.x, c.y)), 'll': [round(lon, 6), round(lat, 6)],
                  'geo': ll(g), 'inside': bool(limg.buffer(30).contains(c))})
# dedupe identical
seen = set(); eq2 = []
for e in equip:
    k = (e['cat'], round(e['c'][0]), round(e['c'][1]))
    if k in seen: continue
    seen.add(k); eq2.append(e)
equip = eq2
import collections
print('equip', collections.Counter(e['cat'] for e in equip), [e['inside'] for e in equip if e['cat'] == 'fuel'])
# ZHG special lots
L, _ = rd('sc/Sector_Catastral/ZHG.gdb', 'Lotes_ZHG', ['LOTCODIGO', 'COD_ZHG', 'VALOR_M2', 'Shape_Area'], True)
feats = []
for r in L:
    g = wkb.loads(r['_wkb'])
    feats.append({'type': 'Feature', 'properties': {'z': r['COD_ZHG'], 'v': float(r['VALOR_M2'] or 0), 'c': r['LOTCODIGO']}, 'geometry': ll(g, 0.0000035)})
OUT['si'] = {'equip': equip, 'lots': {'type': 'FeatureCollection', 'features': feats},
             'limit': ll(limg, 0.000005)}

# ---------------- LA VEGA ----------------
V, _ = rd('fi/Finca/Vega.gdb', 'Ubicaciones_Ofertas_Lotes', None, True)
meta, fids, gm, fields = __import__('pyogrio.raw', fromlist=['read']).read(S + 'fi/Finca/Vega.gdb', layer='Ubicaciones_Ofertas_Lotes', read_geometry=False, return_fids=True)
fidlist = list(fids)
vpts = dict(P['vega'])
src, dst = [], []
for r in V:
    g = wkb.loads(r['_wkb']); r['_g'] = g
    if r['ID_OFERTA'] in vpts and -50 < vpts[r['ID_OFERTA']][0] < 750 and -50 < vpts[r['ID_OFERTA']][1] < 550:
        src.append((g.x, g.y)); dst.append(vpts[r['ID_OFERTA']])
aff_v, res = fit(src, dst)
print('vega affine residual', res, len(src))
# attachments
from pyogrio.raw import read as rraw
am, af, ag, aflds = rraw(S + 'fi/Finca/Vega.gdb', layer='Ubicaciones_Ofertas_Lotes__ATTACH', read_geometry=False)
anames = list(am['fields'])
att = collections.defaultdict(list)
for i in range(len(aflds[0])):
    rec = dict(zip(anames, [f[i] for f in aflds]))
    att[int(rec['REL_OBJECTID'])].append(rec)
offers = []
for idx, r in enumerate(V):
    g = r['_g']; lon, lat = T.transform(g.x, g.y)
    oid = int(fidlist[idx])
    photo = None
    for a in att.get(oid, []):
        if a['DATA'] is not None and 'image' in (a['CONTENT_TYPE'] or 'image'):
            try: photo = thumb(bytes(a['DATA']), 720, 68, 90 if r['ID_OFERTA'] in ('A1', 'A2') else 0); break
            except Exception as e: print('img err', e)
    x, y = ap(aff_v, g.x, g.y)
    offers.append({'id': r['ID_OFERTA'], 'hoja': r['HOJA'], 'tipo': r['TIPO'], 'dir': r['DIRECCION'], 'div': r['DIV_ADMIN'],
                   'valor': None if r['VALOR_PEDIDO'] is None or r['VALOR_PEDIDO'] != r['VALOR_PEDIDO'] else float(r['VALOR_PEDIDO']),
                   'at': None if r['AREA_TERR'] is None or r['AREA_TERR'] != r['AREA_TERR'] else float(r['AREA_TERR']),
                   'ac': None if r['AREA_CONST'] is None or r['AREA_CONST'] != r['AREA_CONST'] else float(r['AREA_CONST']),
                   'conf': r.get('CONFIANZA'), 'link': r.get('ENLACE'), 'pt': [round(x, 2), round(y, 2)], 'll': [round(lon, 6), round(lat, 6)], 'photo': photo})
print('vega offers', len(offers), sum(1 for o in offers if o['photo']))
VL, _ = rd('fi/Finca/Vega.gdb', 'Lotes_ZHG', ['COD_ZHG', 'VALOR_M2', 'DESC_ZHG', 'CODIGO'], True)
vfeats = [{'type': 'Feature', 'properties': {'z': r['COD_ZHG'], 'v': float(r['VALOR_M2'] or 0)}, 'geometry': ll(wkb.loads(r['_wkb']), 0.000004)} for r in VL]
stad = Tinv.transform(-74.331517, 4.991033)
OUT['vega'] = {'offers': offers, 'lots': {'type': 'FeatureCollection', 'features': vfeats},
               'stadium': {'ll': [-74.331517, 4.991033], 'pt': list(ap(aff_v, *stad))}}
print('stadium svg', OUT['vega']['stadium']['pt'])
lotll = (-74.32968, 4.99059)
OUT['vega']['lote'] = {'ll': list(lotll), 'pt': list(ap(aff_v, *Tinv.transform(*lotll)))}
print('lote svg', OUT['vega']['lote']['pt'])

# ---------------- SUBACHOQUE ----------------
ZP, _ = rd('fi/Finca/Subachoque_Situacion.gdb', 'ZHG_Predios', None, True)
p9 = Point(*Tinv.transform(-74.18581, 4.91963))
best = next(r for r in ZP if (r['NUM_PREDIAL'] or '').startswith('257690001000000040086'))
bg = wkb.loads(best['_wkb'])
print('antena predio', {k: v for k, v in best.items() if k != '_wkb'}, 'dist', bg.distance(p9))
sp = P['sub']
src = [Tinv.transform(lon, lat) for _, _, lat, lon in sp]; dst = [pt for _, pt, _, _ in sp]
aff_s, res = fit(src, dst); print('sub affine residual', res)
ZZ, _ = rd('fi/Finca/Subachoque_Situacion.gdb', 'ZHG_Zonas', ['ZHG', 'SITUACION', 'VALOR_HA'], True)
OUT['sub'] = {'antena': {'d': svgpath(bg, aff_s), 'geo': ll(bg), 'num': best['NUM_PREDIAL'], 'dest': best['DESTINACION'],
                         'act': best['ACTIVIDAD_ECON'], 'area': float(best['AREA_HA'] or 0), 'zhg': best['ZHG'], 'vha': float(best['VALOR_HA'] or 0)},
              'zones': {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {'z': str(r['ZHG']), 's': r['SITUACION'], 'v': float(r['VALOR_HA'] or 0)}, 'geometry': ll(wkb.loads(r['_wkb']), 0.00003)} for r in ZZ]}}

# ---------------- SAN JUAN offers F1/F3 ----------------
kml = open('D:/Claude_Masivos/Ofertas_San_Juan_Primavera_IGAC.kml', encoding='utf-8').read()
kp = {}
for pm in re.findall(r'<Placemark>(.*?)</Placemark>', kml, re.S):
    n = re.search(r'<name>(.*?)</name>', pm, re.S).group(1); c = re.search(r'<coordinates>(.*?)</coordinates>', pm, re.S).group(1).split()
    if len(c) == 1:
        lon, lat = map(float, c[0].split(',')[:2]); kp[n.split()[0]] = (lon, lat, dict(re.findall(r'<Data name="(.*?)">\s*<value>(.*?)</value>', pm, re.S)))
sj = dict(P['san'])
src = [kp[k][:2] for k in sj]; dst = [sj[k] for k in sj]
aff_j, res = fit(src, dst); print('san residual', res)
def money(s): return float(re.sub(r'[^0-9.]', '', s)) if s else None
newsj = []
for k in ['F1', 'F3']:
    lon, lat, d = kp[k]
    newsj.append({'id': k, 'pt': list(ap(aff_j, lon, lat)), 'name': [n for n in re.findall(r'<name>(.*?)</name>', kml) if n.startswith(k)][0],
                  'area': float(d['Área (ha)']), 'pedido': money(d['Valor pedido']), 'terreno': money(d['Valor terreno']),
                  'ha': money(d['Valor terreno $/ha']), 'agua': d['Aguas (Tabla 13)'], 'vias': d['Vias (Tabla 12)'], 'uso': d['Uso actual (Tabla 11)'], 'just': d['Justificacion']})
OUT['san'] = {'extra': newsj, 'll': {k: kp[k][:2] for k in kp}}

# ---------------- LA PRIMAVERA ----------------
pf, _ = rd('fi/Finca/Finca_San_Jose.gdb', 'Predio_Finca', None, True)
cf, _ = rd('fi/Finca/Finca_San_Jose.gdb', 'Construcciones_F', None, True)
gp, _ = rd('fi/Finca/Finca_San_Jose.gdb', 'Puntos_GPS_Fotos', ['PUNTO', 'DESCRIPCION', 'LAT', 'LON', 'ALT_GPS_M'])
rk = open('D:/Claude_Masivos/Recorrido_Finca_La_Primavera.kml', encoding='utf-8').read()
ls = re.search(r'<LineString>.*?<coordinates>(.*?)</coordinates>', rk, re.S).group(1).split()
route = [[round(float(a), 6), round(float(b), 6)] for a, b, *_ in (c.split(',') for c in ls)]
OUT['farm'] = {'predio': ll(wkb.loads(pf[0]['_wkb'])), 'built': {'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': {'n': r['DESC_C']}, 'geometry': ll(wkb.loads(r['_wkb']))} for r in cf]},
               'route': route, 'gps': [{'n': r['PUNTO'], 'd': r['DESCRIPCION'], 'll': [float(r['LON']), float(r['LAT'])], 'h': float(r['ALT_GPS_M'] or 0)} for r in gp]}

# ---------------- La Vega atypical photos ----------------
IMG = 'C:/Users/Janus/AppData/Local/Temp/claude/cb29397350570e99/3e6f7fc0-8b01-4a79-83cf-84b27c82996c/images/'
OUT['vegaPhotos'] = {'lote': thumb(open(IMG + '1.webp', 'rb').read(), 1100, 78), 'estadio': thumb(open(IMG + '2.webp', 'rb').read(), 1400, 78)}

js = json.dumps(OUT, ensure_ascii=False, separators=(',', ':'), default=lambda o: o.item() if hasattr(o,'item') else str(o))
open(S + 'data3.json', 'w', encoding='utf-8').write(js)
print('size KB', len(js) // 1024, {k: len(json.dumps(v,default=lambda o: o.item() if hasattr(o,'item') else str(o))) // 1024 for k, v in OUT.items()})
