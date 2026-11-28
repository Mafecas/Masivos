
/* ---------- 10. Salidas ZHF / ZHG según las gdb definitivas ---------- */
// Santa Isabel · ZHF por lote (Lotes_ZHF_FINAL · COD_ZHF_LIM)
(function () {
  const byCode = {}; geo.sector.layers.sectorZ.forEach(r => { if (!byCode[r[1]]) byCode[r[1]] = r; });
  geo.sector.layers.sectorZ = D3.si.zhfLots.map(([d, code]) => byCode[code] ? [d].concat(byCode[code].slice(1)) : [d, code]);
})();
vars.sector[0][3] = '1.065 lotes agrupados en 20 códigos físicos.';
vars.sector[0][4] = 'Lotes_ZHF_FINAL · COD_ZHF_LIM';
slides[1][2] = '1.065 lotes y 20 códigos físicos del cruce de ocho variables normativas y urbanas.';

// Santa Isabel · ZHG simbolizada por VALOR_M2 (como en Sector_Catastral_ZHG_Mapa)
const SI_ZHG = { 2755000: ['001', 'ZHG Avenida', '#fdd3bb'], 2447000: ['002', 'ZHG Vía Principal', '#bfe6fb'], 2275000: ['003', 'ZHG Interna', '#c2f5bd'], 0: ['ESP', 'Zona Especial (Dotacional / Parque)', '#e2bdf9'] };
siZhgInt.zones = D3.si.zhgZones.map(z => ({ cod: SI_ZHG[z.valor][0], desc: SI_ZHG[z.valor][1], valor: z.valor, lotes: z.lotes, color: SI_ZHG[z.valor][2], d: z.d }));
siLegend.ZHG = siZhgInt.zones.map(z => [z.valor, z.color]);
siZhgGdb.valores.forEach(z => { const k = Object.keys(SI_ZHG).find(v => SI_ZHG[v][0] === z.cod); if (k === undefined) return; z.tipo = SI_ZHG[k][1].replace('ZHG ', '').toUpperCase(); z.n_lotes = (siZhgInt.zones.find(q => q.cod === z.cod) || {}).lotes || z.n_lotes; });
const _rszV3 = renderSiZhgInteractive;
renderSiZhgInteractive = function () {
  let h = _rszV3().split('fill-rule="evenodd" stroke="#536b58"').join('fill-rule="nonzero" stroke="#536b58"');
  siZhgInt.zones.forEach(z => { h = h.split('>Zona ' + z.cod + ' · ').join('>' + z.desc + ' · '); });
  return h.replace('ZHG.gdb · 1.066 lotes · 16 ofertas NPH', 'Código ZHG (valor $/m²) · 1.066 lotes · 16 ofertas NPH');
};
D3.si.lots.features.forEach(f => { f.properties.z = (SI_ZHG[f.properties.v] || SI_ZHG[0])[0]; });
siZhgInt.zones.forEach(z => { ZC_SI[z.cod] = z.color; });
V3SITES.si.legend = () => '<h4>Santa Isabel · ZHG</h4>' + siZhgInt.zones.map(z => '<div class="li"><i style="background:' + z.color + '"></i>' + (z.valor ? cop(z.valor) + '/m² · ' : '') + z.desc + '</div>').join('') + Object.values(EQ).map(v => '<div class="li"><i style="background:' + v[1] + ';border-radius:50%"></i>' + v[0] + '</div>').join('') + '<p>Con «Valor del suelo en 3D», la altura de cada lote es proporcional a su valor por m².</p>';

// La Vega · ZHG por lote (Lotes_ZHG · VALOR_M2)
const VEGA_V = { 6763000: ['#f8c8ad', 'PH – Apartamentos'], 3161000: ['#bfe6f7', 'Condominios'], 2394000: ['#b4f0a8', 'Casas'], 0: ['#f2a6f2', 'Sin valor asignado'] };
Object.keys(ZC_VEGA).forEach(k => delete ZC_VEGA[k]); Object.entries(VEGA_V).forEach(([k, v]) => { ZC_VEGA[k] = v[0]; });
let vZ = -1;
const VEGA_BOX = (() => { let b = [1e9, 1e9, -1e9, -1e9]; D3.vega.zhgLots.forEach(l => (l[0].match(/-?[\d.]+,-?[\d.]+/g) || []).forEach(p => { const [x, y] = p.split(',').map(Number); b = [Math.min(b[0], x), Math.min(b[1], y), Math.max(b[2], x), Math.max(b[3], y)]; })); return b; })();
function vegaFit(k = .86) { const w = VEGA_BOX[2] - VEGA_BOX[0], h = VEGA_BOX[3] - VEGA_BOX[1]; return { c: [(VEGA_BOX[0] + VEGA_BOX[2]) / 2, (VEGA_BOX[1] + VEGA_BOX[3]) / 2], z: Math.min(700 / w, 480 / h) * k }; }
function vegaLotsSvg(op = 1) {
  return D3.vega.zhgLots.map(l => '<path d="' + l[0] + '" fill="' + VEGA_V[l[1]][0] + '" fill-opacity="' + ((vZ < 0 || vZ === l[1]) ? .95 * op : .12) + '" stroke="#5f7462" stroke-width=".45" class="hotzone" data-act="vZ" data-v="' + l[1] + '" style="cursor:pointer"><title>Mz 00' + l[5].slice(0, 2) + ' · Pr ' + l[5].slice(2) + ' · ' + (l[1] ? cop(l[1]) + '/m²' : 'Sin valor') + ' · ' + num(l[4]) + ' m²</title></path>').join('');
}
function vegaOfferPins(scale = 1) {
  return D3.vega.offers.filter(vInExt).map(o => '<g transform="translate(' + o.pt[0] + ' ' + o.pt[1] + ') scale(' + scale + ')"><circle r="4.4" fill="#fff" stroke="#7a4a1e" stroke-width="1.3"/><path d="M-2.3 .6l2.3-2.2 2.3 2.2v2h-4.6z" fill="#7a4a1e"/><text x="5.5" y="-3" font-size="6.5" font-weight="700" fill="#10231c" stroke="#fff" stroke-width="2.2" paint-order="stroke">' + safe(o.id) + '</text></g>').join('');
}
function vegaZhgView() {
  const f = vegaFit(), lots = D3.vega.zhgLots;
  const map = frame('vega', basemap('vega') + roads('vega') + vegaLotsSvg() + vegaOfferPins(1.4 / Math.max(1, f.z)), 'ZHG de La Vega', 'Lotes_ZHG · VALOR_M2 · ' + lots.length + ' lotes', f.c, f.z);
  const vals = [6763000, 3161000, 2394000, 0];
  const cnt = v => lots.filter(l => l[1] === v).length, area = v => lots.filter(l => l[1] === v).reduce((s, l) => s + l[4], 0);
  const chips = '<div class="v3chips"><button class="v3chip ' + (vZ < 0 ? 'sel' : '') + '" data-act="vZ" data-v="-1">Todos <b>' + lots.length + '</b></button>' + vals.map(v => '<button class="v3chip ' + (vZ === v ? 'sel' : '') + '" data-act="vZ" data-v="' + v + '"><i style="background:' + VEGA_V[v][0] + '"></i>' + (v ? cop(v) + '/m²' : 'Valor 0') + ' <b>' + cnt(v) + '</b></button>').join('') + '</div>';
  let right = '<div class="v3stat"><div><b>' + lots.length + '</b><small>Lotes valorados</small></div><div><b>' + D3.vega.offers.length + '</b><small>Ofertas</small></div><div><b>' + D3.vega.atip.length + '</b><small>Predios atípicos</small></div></div>';
  if (vZ >= 0) right += '<div class="v3detail"><span class="v3badge" style="background:' + VEGA_V[vZ][0] + ';color:#10231c">' + VEGA_V[vZ][1] + '</span><h3>' + (vZ ? cop(vZ) + ' / m²' : 'Sin valor asignado') + '</h3></div>' + row('Lotes', num(cnt(vZ))) + row('Área de terreno', num(area(vZ)) + ' m²') + (vZ ? '' : pnote('Lotes dotacionales o fuera de mercado: estadio municipal y lote «No se vende».'));
  else right += '<div class="legend" style="display:grid;gap:6px;max-height:none;overflow:visible">' + vals.map(v => sw((v ? cop(v) + '/m² · ' : 'Valor 0 · ') + VEGA_V[v][1] + ' (' + cnt(v) + ')', VEGA_V[v][0])).join('') + '</div>' + row('Fuente', 'Vega.gdb · Lotes_ZHG');
  right += '<div class="row" style="margin-top:12px">' + btn('Ver ofertas', 'vegaNav', 'offers') + btn('Ver predios atípicos', 'vegaNav', 'atip') + '</div>';
  return chips + panelMap(map, right);
}
const _econV3b = economic;
economic = function (g) { return g === 'vega' ? vegaZhgView() : _econV3b(g); };

// La Vega · predios atípicos (Finca_San_Jose.gdb / Atipicos)
const ATIP = { lote: ['#b0432b', 'Lote «No se vende»', 'Fuera de mercado', 'warn'], estadio: ['#3f6b93', 'Estadio municipal', 'Equipamiento público', 'blue'], ph: ['#7a4fa0', 'Conjunto en propiedad horizontal', 'Lote de conjunto PH', ''] };
vegaAtipView = function () {
  const f = vegaFit(.8), sc = 1.4 / Math.max(1, f.z);
  const polys = D3.vega.atip.map(a => '<path d="' + a.d + '" fill="' + ATIP[a.k][0] + '" fill-opacity=".55" stroke="' + ATIP[a.k][0] + '" stroke-width="' + 2 * sc + '"/>').join('');
  const labels = D3.vega.atip.map(a => '<g transform="translate(' + a.c[0].toFixed(1) + ' ' + a.c[1].toFixed(1) + ') scale(' + sc + ')"><circle r="15" fill="none" stroke="' + ATIP[a.k][0] + '" stroke-width="2.2" class="pulseRing"/><circle r="8" fill="' + ATIP[a.k][0] + '" stroke="#fff" stroke-width="2"/><text x="12" y="4" font-size="12" font-weight="700" fill="#0c382f" stroke="#fff" stroke-width="3.5" paint-order="stroke">' + ATIP[a.k][1] + '</text></g>').join('');
  const map = frame('vega', basemap('vega') + roads('vega') + vegaLotsSvg(.45) + polys + labels, 'Predios atípicos de La Vega', 'Atipicos · 3 predios sobre la Transversal Medellín – Bogotá', f.c, f.z);
  const ph = (D3.vega.offers.find(o => o.id === 'A1') || {}).photo;
  const img = { lote: A.vegaLote, estadio: A.vegaEstadio, ph };
  const txt = {
    lote: 'Aviso «No se vende · No se permuta · No se hipoteca». Sin oferta ni precio de referencia; no se usa como comparable.',
    estadio: 'Escenario deportivo y coliseo junto al acceso a la cabecera. Uso dotacional sin mercado inmobiliario comparable.',
    ph: 'Lote matriz de un conjunto de apartamentos donde se ubican las ofertas A1 a A5; su valor responde a la propiedad horizontal.'
  };
  const cards = '<div class="v3atipGrid" style="grid-template-columns:repeat(3,1fr)">' + ['lote', 'estadio', 'ph'].map(k => { const a = D3.vega.atip.find(x => x.k === k); if (!a) return ''; return '<button class="v3feature" data-act="vAtipZoom" data-v="' + k + '">' + (img[k] ? '<img ' + (k === 'lote' ? 'style="object-position:50% 27%" ' : '') + 'src="' + img[k] + '" alt="">' : '') + '<div class="cap"><span class="v3badge ' + ATIP[k][3] + '">' + ATIP[k][2] + '</span><h3>' + ATIP[k][1] + '</h3><p>' + txt[k] + '</p><p style="margin-top:6px;font:500 .72rem/1.3 ui-monospace,monospace;color:#b9cdbf">Mz ' + a.cod.slice(13, 17) + ' · Pr ' + a.cod.slice(17, 21) + ' · ' + num(a.area) + ' m² · ' + (a.v ? cop(a.v) + '/m²' : 'sin valor') + '</p></div></button>'; }).join('') + '</div>';
  const right = '<div class="v3stat"><div><b>' + D3.vega.atip.length + '</b><small>Predios atípicos</small></div><div><b>' + num(D3.vega.atip.reduce((s, a) => s + a.area, 0) / 10000, 1) + ' ha</b><small>Área total</small></div></div><div class="v3detail"><h3>Por qué se separan</h3><p>Ninguno responde al mercado de su zona: uno por decisión expresa del propietario, otro por su destino público y el tercero por ser lote matriz de propiedad horizontal. Se identifican para no distorsionar el valor de los lotes vecinos.</p></div>' + D3.vega.atip.map(a => row(ATIP[a.k][1], num(a.area) + ' m²')).join('');
  return cards + panelMap(map, right);
};
const _doActionV10 = doAction;
doAction = function (act, v) {
  if (act === 'vZ') { const n = Number(v); vZ = n === vZ ? -1 : n; draw(false); return; }
  if (act === 'vAtipZoom' && v === 'ph') { const o = D3.vega.offers.find(x => x.id === 'A1'); if (o && o.photo) dialog('Conjunto en propiedad horizontal', '<img class="fpLightboxImg" src="' + o.photo + '" alt="">'); return; }
  _doActionV10(act, v);
};
const _vegaSetup = V3SITES.vega.setup;
V3SITES.vega.setup = function (map) {
  _vegaSetup(map);
  map.addSource('atip', { type: 'geojson', data: fc(D3.vega.atip.map(a => ({ type: 'Feature', properties: { c: ATIP[a.k][0] }, geometry: a.geo }))) });
  map.addLayer({ id: 'atipL', type: 'line', source: 'atip', paint: { 'line-color': ['get', 'c'], 'line-width': 3.5 } });
  const ph = D3.vega.atip.find(a => a.k === 'ph');
  if (ph) v3marker(ph.ll, '#7a4fa0', SVG_PIN.home, 'Conjunto PH · predio atípico', '<strong>Conjunto en propiedad horizontal</strong>Lote matriz de las ofertas A1–A5 · ' + num(ph.area) + ' m²');
};
V3SITES.vega.legend = () => '<h4>La Vega · ZHG</h4>' + Object.entries(VEGA_V).sort((a, b) => b[0] - a[0]).map(([v, c]) => '<div class="li"><i style="background:' + c[0] + '"></i>' + (+v ? cop(+v) + '/m² · ' : 'Valor 0 · ') + c[1] + '</div>').join('') + '<div class="li"><i style="background:#2d5878;border-radius:50%"></i>Ofertas PH</div><div class="li"><i style="background:#ab4029;border-radius:50%"></i>Ofertas NPH</div><div class="li"><i style="background:#b0432b"></i>Predios atípicos (3)</div>';
const _closeV10 = closePage;
closePage = function () { return _closeV10().replace(/y dos predios atípicos: el lote fuera de mercado y el estadio municipal\./, 'y tres predios atípicos: el lote «No se vende», el estadio municipal y un lote matriz de propiedad horizontal.'); };
