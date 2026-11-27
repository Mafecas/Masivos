// ===== V3 · rediseño, contenido y vista 3D =====
const D3 = __DATA3__;
A.vegaLote = D3.vegaPhotos.lote; A.vegaEstadio = D3.vegaPhotos.estadio;

/* ---------- 1. Textos ---------- */
slides[0][2] = 'Tres visitas de campo en Bogotá y Cundinamarca.';
slides[1] = ['Santa Isabel', 'Zonas homogéneas físicas', '199 polígonos del cruce físico y ocho variables normativas y urbanas.'];
slides[2] = ['Santa Isabel', 'Zonas homogéneas físicas', 'Suelo, actividad, tratamiento, topografía, servicios, vías y uso en un solo código.'];
slides[3] = ['Santa Isabel', 'Zonas homogéneas geoeconómicas', '1.066 lotes valorados y 16 ofertas NPH georreferenciadas.'];
slides[4] = ['Subachoque', 'La Yeguera, capa por capa', 'Aptitud de la tierra, agua y conexión vial en suelo rural.'];
slides[5] = ['Subachoque', 'Siete ofertas del mercado', 'Referencias de La Yeguera y Tibagota con su zona y valor de terreno.'];
slides[6] = ['Subachoque', 'De 17 códigos físicos a 3 zonas de valor', 'Valor por hectárea homogeneizado y coeficiente de situación.'];
slides[7] = ['La Vega', 'La cabecera de La Vega', 'Suelo protegido y no protegido, tratamiento, servicios, relieve, vías y actividad.'];
slides[8] = ['La Vega', 'Zonas homogéneas geoeconómicas', '171 lotes urbanos en tres zonas, respaldados por 23 ofertas del mercado.'];
slides[9] = ['La Vega', 'Seis referencias en San Juan', 'Fincas y lotes de la vereda San Juan frente a La Primavera.'];
slides[10] = ['La Primavera', 'La Primavera, dentro del predio', 'Relieve, coberturas y construcciones dentro del lindero.'];
slides[11] = ['La Primavera', 'El recorrido de campo', '4 de noviembre de 2026 · del ecoalbergue al punto alto, 1.851 m s. n. m.'];
slides[12] = ['La Primavera', 'Lo que se ve en el terreno', 'Registro fotográfico y avalúo por componentes.'];
slides[13][2] = 'El mismo método se adapta al lugar: en la ciudad se lee el frente de manzana, en la vereda se comparan tierras y en la finca se vuelve al terreno.';

/* ---------- 2. Limpieza de textos de ayuda y controles de edición ---------- */
const V3_NOISE = /(Haz clic|haz clic|Selecciona|selecciona un|Mueve el divisor|Arrastra|Desliza|puedes|Puedes|La animación avanza|Secuencia de fichas|Aquí |Explora|Observa la|Sigue los caminos|Carga directa)/;
function v3clean(root) {
  if (!root) return;
  root.querySelectorAll('[data-act="offerPhoto"],[data-act="export"],[data-act="save"],.siFiles,label.entry,label.pick,#fileStatus,[data-act="notes"]').forEach(e => e.remove());
  root.querySelectorAll('.fieldNote,.siNote,p,span,small').forEach(e => {
    if (e.closest('.v3keep')) return;
    if (e.children.length <= 3 && e.textContent.length < 280 && V3_NOISE.test(e.textContent)) e.remove();
  });
}
document.querySelector('[data-act="notes"]')?.remove();

const _dialogV3 = dialog;
dialog = function (title, html) {
  if (/^Planchoteca/.test(title)) title = 'Planchas originales';
  _dialogV3(title, html); v3clean($('#dlg'));
};

/* ---------- 3. Mapas con movimiento: arrastrar y rueda ---------- */
let panX = 0, panY = 0, v3drag = null, v3suppress = false, v3wheelT = 0;
const _frameV3 = frame;
frame = function (g, content, label, caption, center = [350, 240], tourZoom = 1) {
  let html = _frameV3(g, content, label, caption, center, tourZoom);
  if (panX || panY) {
    html = html.replace(/<g id="mapWorld" transform="translate\(([-\d.e]+) ([-\d.e]+)\)/, (m, a, b) => '<g id="mapWorld" transform="translate(' + (+a + panX) + ' ' + (+b + panY) + ')')
      .replace(/data-tx="([-\d.e]+)" data-ty="([-\d.e]+)"/, (m, a, b) => 'data-tx="' + (+a + panX) + '" data-ty="' + (+b + panY) + '"');
  }
  return html;
};
const _goV3 = go;
go = function (n, m) { if (V3D.open) return; panX = panY = 0; _goV3(n, m); };
document.addEventListener('pointerdown', e => {
  const svg = e.target.closest('svg.mainmap'); if (!svg || $('#airClip') || e.button !== 0) return;
  const w = svg.querySelector('#mapWorld'); if (!w) return;
  const r = svg.getBoundingClientRect();
  v3drag = { svg, w, x: e.clientX, y: e.clientY, tx: +w.dataset.tx, ty: +w.dataset.ty, z: +w.dataset.z, k: 700 / r.width, moved: false, px: panX, py: panY, dx: 0, dy: 0 };
}, true);
document.addEventListener('pointermove', e => {
  if (!v3drag) return;
  const dx = (e.clientX - v3drag.x) * v3drag.k, dy = (e.clientY - v3drag.y) * v3drag.k;
  if (!v3drag.moved && Math.hypot(dx, dy) < 5) return;
  v3drag.moved = true; v3drag.dx = dx; v3drag.dy = dy; v3drag.svg.classList.add('grabbing');
  v3drag.w.setAttribute('transform', 'translate(' + (v3drag.tx + dx) + ' ' + (v3drag.ty + dy) + ') scale(' + v3drag.z + ')');
});
document.addEventListener('pointerup', () => {
  if (!v3drag) return;
  if (v3drag.moved) {
    panX = v3drag.px + v3drag.dx; panY = v3drag.py + v3drag.dy;
    v3drag.w.dataset.tx = v3drag.tx + v3drag.dx; v3drag.w.dataset.ty = v3drag.ty + v3drag.dy;
    v3suppress = true; setTimeout(() => v3suppress = false, 250);
  }
  v3drag.svg.classList.remove('grabbing'); v3drag = null;
});
document.addEventListener('click', e => { if (v3suppress && e.target.closest('svg.mainmap')) { e.stopPropagation(); e.preventDefault(); v3suppress = false; } }, true);
document.addEventListener('wheel', e => {
  const svg = e.target.closest('svg.mainmap'); if (!svg) return;
  e.preventDefault();
  const now = performance.now(); if (now - v3wheelT < 70) return; v3wheelT = now;
  mapZoom = Math.max(.7, Math.min(4, mapZoom * (e.deltaY < 0 ? 1.18 : 1 / 1.18))); draw(false);
}, { passive: false });

/* ---------- 4. Santa Isabel · equipamientos y predios atípicos ---------- */
const EQ = {
  verde: ['Zonas verdes y parques', '#4f9a5a', 'Espacio público. Se excluye del valor comercial (zona especial, sin valor por m²).'],
  culto: ['Iglesia', '#8456b0', 'Equipamiento de culto. Uso dotacional sin oferta comparable en el mercado.'],
  educ: ['Colegios', '#d08a22', 'Equipamiento educativo. Uso dotacional sin oferta comparable en el mercado.'],
  fuel: ['Estación de gasolina', '#c23b2a', 'Comercio de escala urbana con uso especializado; no responde al patrón de vivienda tipo 4.'],
  atipico: ['Predios atípicos', '#3f6b93', 'Condición distinta a la vivienda tipo 4 predominante: lote sin construir o uso industrial menor.']
};
const EQ_ICON = {
  verde: '<circle cy="-1.6" r="3.3" fill="#fff"/><rect x="-.8" y="1" width="1.6" height="3.6" fill="#fff"/>',
  culto: '<path d="M-1.1-5h2.2v2.4h2.4v2.2h-2.4v5.4h-2.2v-5.4h-2.4v-2.2h2.4z" fill="#fff"/>',
  educ: '<path d="M-5-1.2 0-3.6 5-1.2 0 1.2z M-3 .2v2.2c1.8 1.3 4.2 1.3 6 0V.2L0 1.7z" fill="#fff"/>',
  fuel: '<path d="M0-5c2.4 3.1 3.5 4.7 3.5 6.2a3.5 3.5 0 0 1-7 0c0-1.5 1.1-3.1 3.5-6.2z" fill="#fff"/>',
  atipico: '<rect x="-.95" y="-4.6" width="1.9" height="6" rx=".9" fill="#fff"/><circle cy="3.5" r="1.15" fill="#fff"/>'
};
const EQ_NAME = e => e.cat === 'culto' ? 'Iglesia de Las Lajas' : e.cat === 'fuel' ? 'Estación de servicio Primax' : e.cat === 'educ' ? 'Institución educativa' : e.name;
const siEq = D3.si.equip.filter(e => e.inside !== false);
let siEqCat = 'all', siEqIdx = -1;
function siEquipView() {
  const cur = siEqIdx >= 0 ? siEq[siEqIdx] : null;
  const on = e => siEqCat === 'all' || siEqCat === e.cat;
  const zonesFaint = siZhgInt.zones.map(z => '<path d="' + z.d + '" fill="' + z.color + '" fill-rule="evenodd" opacity=".28"/>').join('');
  const shapes = siEq.map((e, i) => '<path d="' + e.d + '" fill="' + EQ[e.cat][1] + '" fill-opacity="' + (on(e) ? .82 : .1) + '" stroke="' + (i === siEqIdx ? '#0c382f' : '#fff') + '" stroke-width="' + (i === siEqIdx ? 2.2 : .9) + '" class="hotzone" data-act="siEqPick" data-v="' + i + '" style="cursor:pointer"><title>' + safe(EQ_NAME(e)) + ' · ' + num(e.area) + ' m²</title></path>').join('');
  const marks = siEq.map((e, i) => on(e) ? '<g class="pin" data-act="siEqPick" data-v="' + i + '" transform="translate(' + e.c[0].toFixed(1) + ' ' + e.c[1].toFixed(1) + ')" style="cursor:pointer">' + (i === siEqIdx ? '<circle r="15" fill="none" stroke="' + EQ[e.cat][1] + '" stroke-width="2.4" class="pulseRing"/>' : '') + '<circle r="' + (i === siEqIdx ? 10 : 8) + '" fill="' + EQ[e.cat][1] + '" stroke="#fff" stroke-width="1.8"/><g transform="scale(' + (i === siEqIdx ? 1.15 : .95) + ')">' + EQ_ICON[e.cat] + '</g></g>' : '').join('');
  const focus = cur ? [350 + (cur.c[0] - 350) * .25, 240 + (cur.c[1] - 240) * .25] : [350, 240];
  const map = frame('sector', basemap('sector') + zonesFaint + shapes + marks, 'Equipamientos y predios atípicos de Santa Isabel', 'Actividad económica · equipamientos, espacio público y predios atípicos', focus, cur ? 1.6 : 1.3);
  const counts = Object.fromEntries(Object.keys(EQ).map(k => [k, siEq.filter(e => e.cat === k).length]));
  const chips = '<div class="v3chips">' + '<button class="v3chip ' + (siEqCat === 'all' ? 'sel' : '') + '" data-act="siEqCat" data-v="all">Todos <b>' + siEq.length + '</b></button>' + Object.entries(EQ).map(([k, v]) => '<button class="v3chip ' + (siEqCat === k ? 'sel' : '') + '" data-act="siEqCat" data-v="' + k + '"><i style="background:' + v[1] + '"></i>' + v[0] + ' <b>' + counts[k] + '</b></button>').join('') + '</div>';
  const stats = '<div class="v3stat">' + Object.entries(EQ).map(([k, v]) => '<div><b style="color:' + v[1] + '">' + counts[k] + '</b><small>' + v[0] + '</small></div>').join('') + '</div>';
  let right = stats;
  if (cur) {
    right += '<div class="v3detail"><span class="v3badge" style="background:' + EQ[cur.cat][1] + '1f;color:' + EQ[cur.cat][1] + '">' + EQ[cur.cat][0] + '</span><h3>' + safe(EQ_NAME(cur)) + '</h3><p>' + EQ[cur.cat][2] + '</p><div class="v3kv"><span>Uso registrado</span><b>' + safe(readable(cur.tipo)) + '</b><span>Área del polígono</span><b>' + num(cur.area) + ' m²</b><span>Coordenadas</span><b>' + cur.ll[1].toFixed(5) + '° N, ' + Math.abs(cur.ll[0]).toFixed(5) + '° W</b></div></div>';
  } else {
    right += '<div class="v3detail"><h3>Predios especiales del sector</h3><p>Espacio público, equipamientos y usos distintos a la vivienda tipo 4. Se identifican por separado porque no siguen el comportamiento de valor de su manzana.</p></div>';
  }
  const listed = siEq.map((e, i) => [e, i]).filter(([e]) => on(e));
  right += '<div class="v3list">' + listed.map(([e, i]) => '<button class="' + (i === siEqIdx ? 'sel' : '') + '" data-act="siEqPick" data-v="' + i + '"><i style="background:' + EQ[e.cat][1] + '"></i>' + safe(EQ_NAME(e)) + '<small>' + num(e.area) + ' m²</small></button>').join('') + '</div>';
  return chips + panelMap(map, right);
}
siModes.splice(2, 0, ['equip', 'Equipamientos y atípicos']);
siModes.forEach(m => { if (m[0] === 'phys') m[1] = 'Mapa ZHF'; if (m[0] === 'econ') m[1] = 'Mapa ZHG'; if (m[0] === 'compare') m[1] = 'Comparar ZHF y ZHG'; });
const _siViewV3 = siView;
siView = function () { if (siMode === 'equip') return siNav() + siEquipView(); return _siViewV3(); };

/* ---------- 5. Subachoque · registro fotográfico ---------- */
const SUB_CAT = { arveja: ['Arveja', '#5f9a3c'], papa: ['Papa', '#b78a3e'], maiz: ['Maíz', '#c9a227'], acceso: ['Accesos', '#4f7b8f'], atipico: ['Predio atípico', '#b0432b'] };
const SUB_META = {
  1: ['arveja', 'Cultivo de arveja en surcos', 'Lote mecanizado con arveja en hileras y construcciones rurales al fondo.'],
  2: ['arveja', 'Arveja en crecimiento', 'Surcos de arveja con cerca viva y arbolado perimetral.'],
  3: ['acceso', 'Acceso predial · Finca Villa Reina', 'Portón sobre vía destapada; acceso vial verificado en campo.'],
  4: ['maiz', 'Lote de maíz', 'Maíz de porte alto con cercamiento perimetral en madera.'],
  5: ['arveja', 'Lotes mecanizados en hilera', 'Superficie plana a ligeramente inclinada con cultivo en surcos.'],
  6: ['acceso', 'Señalización de lote productivo', 'Cartel de identificación y control fitosanitario del cultivo.'],
  7: ['papa', 'Cultivo de papa', 'Papa en desarrollo sobre suelos clase II, con los cerros de Subachoque al fondo.'],
  8: ['papa', 'Planta de papa', 'Detalle del follaje y del manejo del cultivo.'],
  9: ['atipico', 'Estación de antenas', 'Infraestructura de telecomunicaciones con antenas parabólicas. Único predio atípico del recorrido.']
};
subFieldPhotos.forEach(p => { const m = SUB_META[p.id]; if (m) { p.cat = m[0]; p.title = m[1]; p.desc = m[2]; } p.ll = (() => { const k = /([\d.]+)° N, ([\d.]+)° W/.exec(p.coords); return k ? [-(+k[2]), +k[1]] : null; })(); });
let subCatF = 'all';
subNavBar = function () {
  const tabs = [['phys', 'Mapa ZHF', page === 4 && !subFieldMode], ['offers', 'Ofertas del mercado', page === 5 && !subFieldMode], ['econ', 'Mapa ZHG', page === 6 && !subFieldMode], ['photos', 'Registro fotográfico', subFieldMode]];
  return '<nav class="siNav" aria-label="Subachoque">' + tabs.map(([id, l, a]) => '<button type="button" data-act="subNav" data-v="' + id + '"' + (a ? ' aria-current="page"' : '') + '>' + l + '</button>').join('') + '</nav>';
};
renderSubFieldGallery = function () {
  const cur = subFieldPhotos[subPhotoIdx] || subFieldPhotos[0];
  const list = subFieldPhotos.map((p, i) => [p, i]).filter(([p]) => subCatF === 'all' || p.cat === subCatF);
  const hero = '<div class="v3hero"><img src="' + A[cur.key] + '" alt="' + safe(cur.title) + '" class="' + (['subField2', 'subField6'].includes(cur.key) ? 'contain' : '') + '">' +
    '<button class="zoom" data-act="subZoomPhoto" data-v="' + subPhotoIdx + '">⤢ Ampliar</button>' +
    '<button class="nav l" data-act="subStep" data-v="-1" aria-label="Anterior">‹</button><button class="nav r" data-act="subStep" data-v="1" aria-label="Siguiente">›</button>' +
    '<div class="cap"><span class="v3badge ' + (cur.cat === 'atipico' ? 'warn' : '') + '">' + SUB_CAT[cur.cat][0] + '</span><h3>' + safe(cur.title) + '</h3><p>' + safe(cur.desc) + '</p><div class="meta">' + safe(cur.hora) + ' · ' + safe(cur.coords) + '</div></div></div>';
  const chips = '<div class="v3chips" style="margin-top:14px"><button class="v3chip ' + (subCatF === 'all' ? 'sel' : '') + '" data-act="subCat" data-v="all">Todas <b>' + subFieldPhotos.length + '</b></button>' + Object.entries(SUB_CAT).map(([k, v]) => { const n = subFieldPhotos.filter(p => p.cat === k).length; return '<button class="v3chip ' + (subCatF === k ? 'sel' : '') + '" data-act="subCat" data-v="' + k + '"><i style="background:' + v[1] + '"></i>' + v[0] + ' <b>' + n + '</b></button>'; }).join('') + '</div>';
  const thumbs = '<div class="v3thumbs">' + list.map(([p, i]) => '<button class="' + (i === subPhotoIdx ? 'sel' : '') + '" data-act="subPickPhoto" data-v="' + i + '"><img src="' + A[p.key] + '" alt="' + safe(p.title) + '" loading="lazy"><span class="' + (p.cat === 'atipico' ? 'warn' : '') + '">' + SUB_CAT[p.cat][0] + '</span></button>').join('') + '</div>';
  const left = hero + chips + thumbs + toolsRow(btn(subPhotoTimer ? 'Ⅱ Pausar' : '▷ Reproducir secuencia', 'subPhotoTour', '', subPhotoTimer ? 'sel' : 'lime'));
  const zones = geo.sub.layers.econ;
  const routeD = 'M' + subFieldPhotos.map(p => p.pt.join(',')).join(' ');
  const ant = D3.sub.antena;
  const pins = subFieldPhotos.map((p, i) => { const a = i === subPhotoIdx, c = SUB_CAT[p.cat][1]; return '<g class="pin" data-act="subPickPhoto" data-v="' + i + '" transform="translate(' + p.pt[0] + ' ' + p.pt[1] + ')" style="cursor:pointer">' + (a ? '<circle r="13" fill="none" stroke="' + c + '" stroke-width="2.2" class="pulseRing"/>' : '') + '<circle r="' + (a ? 7.5 : 4.6) + '" fill="' + c + '" stroke="#fff" stroke-width="1.8"/></g>'; }).join('');
  const scene = basemap('sub') + zones.map(f => shape(f[0], geo.colors.subecon[String(f[4])], '#829384', .75, 'opacity=".6"')).join('') + roads('sub') +
    '<defs><pattern id="hatchA" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#b0432b" opacity=".18"/><path d="M0 0V6" stroke="#b0432b" stroke-width="2"/></pattern></defs>' +
    '<path d="' + ant.d + '" fill="url(#hatchA)" stroke="#b0432b" stroke-width="1.6"/>' +
    '<path d="' + routeD + '" fill="none" stroke="#fff8df" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/><path d="' + routeD + '" fill="none" stroke="#0c382f" stroke-width="1.6" stroke-dasharray="4 4"/>' + pins;
  const focus = [350 + (cur.pt[0] - 350) * .5, 240 + (cur.pt[1] - 240) * .5];
  const map = frame('sub', scene, 'Recorrido fotográfico en Subachoque', '3 nov 2026 · 09:28 – 10:27', focus, 2.4);
  const right = '<div class="eyebrow">Uso predominante observado</div><div class="v3predom"><div><b>Arveja</b><small>Lotes mecanizados en surcos</small></div><div class="papa"><b>Papa</b><small>Suelos clase II</small></div></div>' +
    '<button class="v3atipMini" data-act="subPickPhoto" data-v="8"><img src="' + A.subField9 + '" alt="Estación de antenas"><span><strong>Único predio atípico</strong><small>Estación de antenas · ' + num(ant.area, 2) + ' ha · Zona ZHG ' + safe(ant.zhg) + '</small></span></button>' + map +
    '<div class="legend" style="margin-top:10px">' + sw('Predio atípico', '#b0432b') + sw('Registro fotográfico', '#0c382f') + '</div>';
  return panelMap(left, right);
};
const _doActionSubV3 = doAction;
doAction = function (act, v) {
  if (act === 'subCat') { subCatF = v; const f = subFieldPhotos.findIndex(p => v === 'all' || p.cat === v); if (f >= 0) subPhotoIdx = f; draw(false); return; }
  if (act === 'subStep') { subPhotoIdx = (subPhotoIdx + Number(v) + subFieldPhotos.length) % subFieldPhotos.length; draw(false); return; }
  if (act === 'subZoomPhoto') { const p = subFieldPhotos[Number(v)]; if (p) dialog(p.title, '<img class="fpLightboxImg" src="' + A[p.key] + '" alt="' + safe(p.title) + '"><div class="fpLightboxMeta"><strong>' + safe(SUB_CAT[p.cat][0]) + ' · ' + safe(p.hora) + '</strong><span>' + safe(p.coords) + '</span></div><p style="margin-top:8px;color:#3d5549">' + safe(p.desc) + '</p>'); return; }
  _doActionSubV3(act, v);
};

/* ---------- 6. San Juan · seis ofertas ---------- */
D3.san.extra.forEach(e => {
  const row = [e.pt, e.id, e.name.replace(/^F\d\s*/, ''), e.area, e.pedido, e.terreno, null, 'Estimada', '', e.agua, e.vias, e];
  const at = e.id === 'F1' ? 0 : geo.san.offers.findIndex(r => r[1] === 'L1');
  geo.san.offers.splice(at < 0 ? geo.san.offers.length : at, 0, row);
});
ruralOffers = function () {
  const data = geo.san, items = data.offers, r = items[chosen] || items[0], ex = r[11];
  let map = shape(data.outline, '#c7dabe', '#698a6a', 1.5) + items.map((x, i) => pin(x[0], x[1], i === chosen, i)).join('');
  const [x, y] = data.subject;
  map += '<g transform="translate(' + x + ' ' + y + ')"><path d="M0 -9l9 9-9 9-9-9z" fill="#f1df85" stroke="#345342" stroke-width="2"/><text x="13" y="4" font-size="12" font-weight="700" fill="#214735" stroke="#f1f3e7" stroke-width="3.5" paint-order="stroke">La Primavera</text></g>';
  const left = frame('san', map, 'Referencias rurales en San Juan', 'Vereda San Juan · ubicación estimada de las ofertas');
  const kind = r[1][0] === 'F' ? 'Finca' : 'Lote';
  let right = pickChips(items.map(q => q[1]), chosen) + '<div class="v3detail"><span class="v3badge ' + (ex ? 'warn' : '') + '">' + kind + (ex ? ' · depurada de la muestra' : ' · muestra final') + '</span><h3>' + safe(r[2].replace(/^[FL]\d\s*/, '')) + '</h3></div>';
  right += row('Área', num(r[3], r[3] % 1 ? 2 : 0) + ' ha') + row('Valor pedido', cop(r[4])) + row(ex ? 'Valor de terreno' : 'Terreno tras ajustes iniciales', cop(r[5]));
  right += ex ? row('Terreno por hectárea', cop(ex.ha) + '/ha') + row('Uso actual', safe(ex.uso)) : row('Valor homogeneizado/ha', cop(r[6]));
  right += row('Agua / acceso', safe(r[9]) + ' / ' + safe(r[10]));
  if (ex) right += pnote(safe(ex.just));
  return panelMap(left, right);
};
stepTour = function () { let n = page === 9 ? geo.san.offers.length : 7; if (chosen >= n - 1) { clearInterval(runTimer); runTimer = null; draw(false); } else choose(chosen + 1); };

/* ---------- 7. La Vega · ofertas y predios atípicos ---------- */
let vegaMode = '', vOff = 0, vOffF = 'all';
const VEGA_HOJA = { OFERTAS_PH: 'Propiedad horizontal', OFERTAS_NPH: 'Casas y lotes' };
const vInExt = o => o.pt[0] >= -10 && o.pt[0] <= 710 && o.pt[1] >= -10 && o.pt[1] <= 490;
function vegaZones(op) { return geo.vega.layers.econ.map(f => shape(f[0], geo.colors.vegaecon[f[5] == null ? '<Null>' : String(f[5])], '#6f8571', .5, 'opacity="' + op + '"')).join(''); }
function vegaNavBar() {
  const t = [['zhf', 'Mapa ZHF', page === 7], ['zhg', 'Mapa ZHG', page === 8 && !vegaMode], ['offers', 'Ofertas del mercado', vegaMode === 'offers'], ['atip', 'Predios atípicos', vegaMode === 'atip'], ['san', 'Ofertas rurales · San Juan', page === 9]];
  return '<nav class="siNav" aria-label="La Vega">' + t.map(([id, l, a]) => '<button type="button" data-act="vegaNav" data-v="' + id + '"' + (a ? ' aria-current="page"' : '') + '>' + l + '</button>').join('') + '</nav>';
}
function vegaOffersView() {
  const offs = D3.vega.offers, cur = offs[vOff] || offs[0];
  const vis = offs.map((o, i) => [o, i]).filter(([o]) => vOffF === 'all' || o.hoja === vOffF);
  const pins = vis.filter(([o]) => vInExt(o)).map(([o, i]) => { const a = i === vOff; return '<g class="pin" data-act="vOffPick" data-v="' + i + '" transform="translate(' + o.pt[0] + ' ' + o.pt[1] + ')" style="cursor:pointer"><title>' + safe(o.id + ' · ' + o.dir) + '</title>' + (a ? '<circle r="14" fill="none" stroke="#ab4029" stroke-width="2.2" class="pulseRing"/>' : '') + '<circle r="' + (a ? 8 : 5.2) + '" fill="' + (o.hoja === 'OFERTAS_PH' ? '#2d5878' : '#ab4029') + '" stroke="#fff" stroke-width="1.8"/>' + (a ? '<text x="12" y="4" font-size="11" font-weight="700" fill="#0c382f" stroke="#fff" stroke-width="3.5" paint-order="stroke">' + safe(o.id) + '</text>' : '') + '</g>'; }).join('');
  const focus = vInExt(cur) ? [350 + (cur.pt[0] - 350) * .35, 240 + (cur.pt[1] - 240) * .35] : [350, 240];
  const map = frame('vega', basemap('vega') + vegaZones(.4) + roads('vega') + pins, 'Ofertas de La Vega', 'Cabecera municipal · ofertas georreferenciadas', focus, 1.1);
  const groups = [...new Set(offs.map(o => o.hoja))];
  const chips = '<div class="v3chips"><button class="v3chip ' + (vOffF === 'all' ? 'sel' : '') + '" data-act="vOffF" data-v="all">Todas <b>' + offs.length + '</b></button>' + groups.map(g => '<button class="v3chip ' + (vOffF === g ? 'sel' : '') + '" data-act="vOffF" data-v="' + g + '"><i style="background:' + (g === 'OFERTAS_PH' ? '#2d5878' : '#ab4029') + '"></i>' + (VEGA_HOJA[g] || g) + ' <b>' + offs.filter(o => o.hoja === g).length + '</b></button>').join('') + '</div>';
  const unit = cur.at ? cop(cur.valor / cur.at) + '/m² terreno' : cur.ac ? cop(cur.valor / cur.ac) + '/m² construido' : '';
  const link = cur.link && /^https?:/.test(cur.link) ? '<a class="v3chip" style="text-decoration:none" href="' + safe(cur.link) + '" target="_blank" rel="noopener">Ver anuncio ↗</a>' : '';
  const right = '<div class="v3detail">' + (cur.photo ? '<img class="v3photoBig" src="' + cur.photo + '" alt="Oferta ' + safe(cur.id) + '" data-act="vOffZoom" data-v="' + vOff + '">' : '') + '<span class="v3badge ' + (cur.hoja === 'OFERTAS_PH' ? 'blue' : 'warn') + '">' + safe(cur.id) + ' · ' + safe(readable(cur.tipo)) + '</span><h3>' + safe(cur.dir) + '</h3></div>' +
    row('Valor pedido', cop(cur.valor)) + row('Área de terreno', cur.at ? num(cur.at, 1) + ' m²' : '—') + row('Área construida', cur.ac ? num(cur.ac, 1) + ' m²' : '—') + (unit ? row('Valor unitario', unit) : '') + row('Confianza de ubicación', safe(readable(cur.conf || 'Sin dato'))) + (vInExt(cur) ? '' : pnote('Ubicada fuera del ámbito de la cabecera mostrado en el mapa.')) + (link ? '<div class="row" style="margin-top:10px">' + link + '</div>' : '');
  const cards = '<div class="v3cards">' + vis.map(([o, i]) => '<article class="v3card ' + (i === vOff ? 'sel' : '') + '" data-act="vOffPick" data-v="' + i + '"><div class="ph" style="' + (o.photo ? 'background-image:url(' + o.photo + ')' : '') + '"><span class="id">' + safe(o.id) + '</span>' + (o.photo ? '' : '<span class="noimg">Sin fotografía</span>') + '</div><div class="bd"><small>' + safe(readable(o.tipo)) + '</small><strong>' + cop(o.valor) + '</strong><span>' + safe(o.dir) + '</span><em>' + (o.at ? num(o.at) + ' m² terreno' : '') + (o.at && o.ac ? ' · ' : '') + (o.ac ? num(o.ac) + ' m² const.' : '') + '</em></div></article>').join('') + '</div>';
  return chips + panelMap(map, right) + cards;
}
function vegaAtipView() {
  const s = D3.vega.stadium;
  const st = '<g transform="translate(' + s.pt[0].toFixed(1) + ' ' + s.pt[1].toFixed(1) + ')"><circle r="16" fill="none" stroke="#3f6b93" stroke-width="2.4" class="pulseRing"/><circle r="10" fill="#3f6b93" stroke="#fff" stroke-width="2"/><path d="M-5-2h10v4h-10z M-3-4h6v8h-6z" fill="none" stroke="#fff" stroke-width="1.3"/><text x="15" y="5" font-size="12" font-weight="700" fill="#0c382f" stroke="#fff" stroke-width="3.5" paint-order="stroke">Estadio municipal</text></g>';
  const lt = D3.vega.lote;
  const lp = '<g transform="translate(' + lt.pt[0].toFixed(1) + ' ' + lt.pt[1].toFixed(1) + ')"><circle r="16" fill="none" stroke="#b0432b" stroke-width="2.4" class="pulseRing"/><circle r="10" fill="#b0432b" stroke="#fff" stroke-width="2"/><rect x="-.95" y="-5" width="1.9" height="6.4" rx=".9" fill="#fff"/><circle cy="3.8" r="1.2" fill="#fff"/><text x="15" y="5" font-size="12" font-weight="700" fill="#0c382f" stroke="#fff" stroke-width="3.5" paint-order="stroke">Lote «No se vende»</text></g>';
  const mid = [(s.pt[0] + lt.pt[0]) / 2, (s.pt[1] + lt.pt[1]) / 2];
  const map = frame('vega', basemap('vega') + vegaZones(.35) + roads('vega') + st + lp, 'Predios atípicos de La Vega', 'Transversal Medellín – Bogotá · predios fuera de mercado', [350 + (mid[0] - 350) * .5, 240 + (mid[1] - 240) * .5], 1.6);
  const cards = '<div class="v3atipGrid">' +
    '<button class="v3feature" data-act="vAtipZoom" data-v="lote"><img style="object-position:50% 27%" src="' + A.vegaLote + '" alt="Lote con aviso No se vende, no se permuta, no se hipoteca"><div class="cap"><span class="v3badge warn">Fuera de mercado</span><h3>«Este lote no se vende, no se permuta, no se hipoteca»</h3><p>Lote baldío sobre la Transversal Medellín – Bogotá, junto a la panadería Esmeralda. Sin oferta ni precio de referencia: no se usa como comparable.</p></div></button>' +
    '<button class="v3feature" data-act="vAtipZoom" data-v="estadio"><img src="' + A.vegaEstadio + '" alt="Estadio municipal de La Vega"><div class="cap"><span class="v3badge blue">Equipamiento público</span><h3>Estadio municipal</h3><p>Escenario deportivo y coliseo junto al acceso a la cabecera. Uso dotacional sin mercado inmobiliario comparable.</p></div></button></div>';
  const right = '<div class="v3stat"><div><b>2</b><small>Predios atípicos</small></div><div><b>0</b><small>Ofertas asociadas</small></div></div><div class="v3detail"><h3>Por qué se separan</h3><p>Ninguno de los dos predios participa en el mercado: uno por decisión expresa del propietario y otro por su destino público. Se identifican para no distorsionar el valor de las zonas vecinas.</p></div>';
  return cards + panelMap(map, right);
}
const _closeV3 = closePage;
closePage = function () {
  return _closeV3()
    .replace(/La plancha física reúne 20 códigos[^<]*/, 'Tres valores de terreno por m² y 16 ofertas NPH. Parques, iglesia, colegios, estaciones de gasolina y predios atípicos se tratan como predios especiales.')
    .replace(/Las siete ofertas relacionan[^<]*/, 'Siete ofertas y tres zonas de valor por hectárea. Predominan los cultivos de arveja y papa; el único predio atípico es la estación de antenas.')
    .replace(/La cartografía urbana se complementa[^<]*/, '23 ofertas urbanas, seis referencias rurales en San Juan y dos predios atípicos: el lote fuera de mercado y el estadio municipal.');
};
const _doActionVegaV3 = doAction;
doAction = function (act, v) {
  if (act === 'vegaNav') {
    if (v === 'zhf') { vegaMode = ''; go(7); return; }
    if (v === 'san') { vegaMode = ''; go(9); return; }
    const m = v === 'zhg' ? '' : v;
    if (page !== 8) { go(8); }
    vegaMode = m; draw(false); return;
  }
  if (act === 'vOffPick') { vOff = Number(v); draw(false); return; }
  if (act === 'vOffF') { vOffF = v; const f = D3.vega.offers.findIndex(o => v === 'all' || o.hoja === v); if (f >= 0) vOff = f; draw(false); return; }
  if (act === 'vOffZoom') { const o = D3.vega.offers[Number(v)]; if (o && o.photo) dialog('Oferta ' + o.id, '<img class="fpLightboxImg" src="' + o.photo + '" alt="Oferta ' + safe(o.id) + '"><div class="fpLightboxMeta"><strong>' + cop(o.valor) + '</strong><span>' + safe(o.dir) + '</span></div>'); return; }
  if (act === 'vAtipZoom') { dialog(v === 'lote' ? 'Lote fuera de mercado' : 'Estadio municipal de La Vega', '<img class="fpLightboxImg" src="' + (v === 'lote' ? A.vegaLote : A.vegaEstadio) + '" alt="">'); return; }
  if (act === 'siEqCat') { siEqCat = v; siEqIdx = -1; draw(false); return; }
  if (act === 'siEqPick') { siEqIdx = Number(v) === siEqIdx ? -1 : Number(v); draw(false); return; }
  if (act === 'notes') return;
  _doActionVegaV3(act, v);
};

/* ---------- 8. Draw final: navegación, botón 3D, limpieza ---------- */
const ICON3D = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 2 3 7v10l9 5 9-5V7z"/><path d="M3 7l9 5 9-5M12 12v10"/></svg>';
function siteFor(p) { return p >= 1 && p <= 3 ? 'si' : p >= 4 && p <= 6 ? 'sub' : p >= 7 && p <= 8 ? 'vega' : p >= 9 && p <= 12 ? 'farm' : ''; }
const _drawV3 = draw;
draw = function (entrance = true) {
  if (page !== 8) vegaMode = '';
  _drawV3(entrance);
  const sec = document.querySelector('#main section.page');
  if (sec) {
    const head = sec.querySelector('.sectionHead');
    if (page >= 7 && page <= 9 && head) {
      if (vegaMode) {
        [...sec.children].forEach(el => { if (el !== head && !el.classList.contains('source') && !el.classList.contains('movieOnly')) el.remove(); });
        const w = document.createElement('div'); w.innerHTML = vegaNavBar() + (vegaMode === 'offers' ? vegaOffersView() : vegaAtipView());
        sec.insertBefore(w, sec.querySelector('.source'));
      } else {
        head.insertAdjacentHTML('afterend', vegaNavBar());
        if (page === 8) sec.querySelectorAll('.siGdbCard').forEach(e => e.remove());
      }
    }
    const site = siteFor(page);
    if (site && head) {
      const lead = head.querySelector('.lead');
      const b = '<div class="v3headRow"><button class="v3dBtn" data-act="open3d" data-v="' + site + '">' + ICON3D + 'Vista 3D del territorio</button></div>';
      if (lead) lead.insertAdjacentHTML('afterend', b); else head.insertAdjacentHTML('beforeend', b);
    }
  }
  v3clean($('#main'));
  const hb = document.querySelector('.head-actions .v3head3d');
  const site = siteFor(page);
  if (hb) { hb.style.display = site ? '' : 'none'; hb.dataset.v = site; }
};
(function () {
  const ha = document.querySelector('.head-actions');
  if (ha && !ha.querySelector('.v3head3d')) ha.insertAdjacentHTML('afterbegin', '<button type="button" class="v3head3d" data-act="open3d" data-v="si">' + ICON3D + '3D</button>');
})();

/* ---------- 9. Vista 3D (MapLibre GL) ---------- */
const V3D = { open: false, lib: null, map: null, site: '', spin: false, raf: 0, markers: [], fly: 0, pitch: true, sat: true, tog: {} };
document.body.insertAdjacentHTML('beforeend', '<div id="v3d" class="v3d" aria-hidden="true"><div id="v3map"></div><div class="v3top"><div class="v3title"><small>Vista 3D</small><h3 id="v3title"></h3></div><div class="v3tools" id="v3tools"></div><button class="v3close" data-act="close3d" aria-label="Cerrar vista 3D">✕</button></div><div class="v3legend" id="v3legend"></div><div class="v3prog" id="v3prog"><span>Recorrido</span><i><b id="v3progBar"></b></i></div><div class="v3msg" id="v3msg" hidden></div></div>');
function v3load() {
  if (window.maplibregl) return Promise.resolve();
  if (V3D.lib) return V3D.lib;
  V3D.lib = new Promise((res, rej) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css'; document.head.appendChild(l);
    const s = document.createElement('script'); s.src = 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js'; s.onload = res; s.onerror = () => { V3D.lib = null; rej(); }; document.head.appendChild(s);
  });
  return V3D.lib;
}
function v3bbox(list) { const b = [180, 90, -180, -90]; const w = c => { if (typeof c[0] === 'number') { b[0] = Math.min(b[0], c[0]); b[1] = Math.min(b[1], c[1]); b[2] = Math.max(b[2], c[0]); b[3] = Math.max(b[3], c[1]); } else c.forEach(w); }; list.forEach(g => w(g.coordinates || g)); return [[b[0], b[1]], [b[2], b[3]]]; }
const fc = feats => ({ type: 'FeatureCollection', features: feats });
const SVG_PIN = { cam: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M8 7l1.5-3h5L16 7"/></svg>', ant: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><path d="M12 10v11M8 21h8M5 5a10 10 0 0 0 14 0M8 8a5 5 0 0 0 8 0"/></svg>', home: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><path d="M3 11l9-7 9 7v9H3z"/></svg>', stad: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"><ellipse cx="12" cy="12" rx="9" ry="6"/><ellipse cx="12" cy="12" rx="4" ry="2.5"/></svg>' };
function eqSvg(cat) { return '<svg viewBox="-6 -6 12 12">' + EQ_ICON[cat] + '</svg>'; }
function v3marker(ll, color, inner, label, popup, cls = '') {
  const el = document.createElement('div'); el.className = 'v3mk ' + cls;
  el.innerHTML = '<div class="dot" style="background:' + color + '">' + inner + '</div>' + (label ? '<div class="lbl">' + label + '</div>' : '');
  const m = new maplibregl.Marker({ element: el, anchor: 'bottom' }).setLngLat(ll);
  if (popup) m.setPopup(new maplibregl.Popup({ offset: 26, maxWidth: '280px', closeButton: false }).setHTML(popup));
  m.addTo(V3D.map); V3D.markers.push(m); return m;
}
const ZC_SI = Object.fromEntries(siZhgInt.zones.map(z => [z.cod, z.color]));
const ZC_SUB = { '001': '#e8a56a', '002': '#7cb87a', '003': '#e8d37a' };
try { geo.sub.layers.econ.forEach(r => { const c = geo.colors.subecon[String(r[4])]; if (c) ZC_SUB[String(r[1]).padStart(3, '0')] = c; }); } catch (e) { }
const ZC_VEGA = {}; try { geo.vega.layers.econ.forEach(r => { ZC_VEGA[r[5]] = geo.colors.vegaecon[String(r[5])]; }); } catch (e) { }
function matchColor(prop, dict, def) { const m = ['match', ['get', prop]]; Object.entries(dict).forEach(([k, c]) => { if (c && k !== 'null' && k !== 'undefined' && k !== '<Null>') m.push(isNaN(+k) || prop === 'z' ? k : +k, c); }); m.push(def); return m; }
const V3SITES = {
  si: {
    title: 'Santa Isabel · Bogotá D. C.', pitch: 60, bearing: -32, terrain: 0, bounds: () => v3bbox([D3.si.limit]),
    toggles: [['valor', 'Valor del suelo en 3D', false], ['edif', 'Edificaciones', true], ['equip', 'Equipamientos', true], ['zhg', 'Zonas ZHG', true]],
    setup(map) {
      map.addSource('lots', { type: 'geojson', data: D3.si.lots });
      map.addLayer({ id: 'zhg', type: 'fill', source: 'lots', paint: { 'fill-color': matchColor('z', ZC_SI, '#d8c4ea'), 'fill-opacity': .55, 'fill-outline-color': '#ffffff' } }, 'bld');
      map.addLayer({ id: 'valor', type: 'fill-extrusion', source: 'lots', layout: { visibility: 'none' }, paint: { 'fill-extrusion-color': matchColor('z', ZC_SI, '#d8c4ea'), 'fill-extrusion-height': ['max', 1, ['*', ['-', ['get', 'v'], 2000000], .00016]], 'fill-extrusion-opacity': .92 } });
      map.addSource('lim', { type: 'geojson', data: D3.si.limit });
      map.addLayer({ id: 'lim', type: 'line', source: 'lim', paint: { 'line-color': '#e1ed99', 'line-width': 3, 'line-dasharray': [2, 1] } });
      map.addSource('eq', { type: 'geojson', data: fc(siEq.map(e => ({ type: 'Feature', properties: { cat: e.cat }, geometry: e.geo }))) });
      map.addLayer({ id: 'equip', type: 'fill-extrusion', source: 'eq', paint: { 'fill-extrusion-color': ['match', ['get', 'cat'], ...Object.entries(EQ).flatMap(([k, v]) => [k, v[1]]), '#999'], 'fill-extrusion-height': 6, 'fill-extrusion-opacity': .9 } });
      siEq.forEach(e => v3marker(e.ll, EQ[e.cat][1], eqSvg(e.cat), e.cat === 'verde' || e.cat === 'atipico' ? '' : EQ_NAME(e).replace('Institución educativa', 'Colegio'), '<strong>' + safe(EQ_NAME(e)) + '</strong>' + EQ[e.cat][0] + ' · ' + num(e.area) + ' m²', 'sm eqmk'));
    },
    legend: () => '<h4>Santa Isabel</h4>' + siZhgInt.zones.filter(z => z.valor).map(z => '<div class="li"><i style="background:' + z.color + '"></i>Zona ' + z.cod + ' · ' + cop(z.valor) + '/m²</div>').join('') + Object.values(EQ).map(v => '<div class="li"><i style="background:' + v[1] + ';border-radius:50%"></i>' + v[0] + '</div>').join('') + '<p>Con «Valor del suelo en 3D», la altura de cada lote es proporcional a su valor por m².</p>'
  },
  sub: {
    title: 'La Yeguera · Subachoque', pitch: 66, bearing: 150, terrain: 1.7, bounds: () => { const b = v3bbox([D3.sub.antena.geo, subFieldPhotos.map(p => p.ll)]); return [[b[0][0] - .004, b[0][1] - .004], [b[1][0] + .004, b[1][1] + .004]]; },
    toggles: [['zonas', 'Zonas de valor', true], ['fotos', 'Fotografías', true]],
    setup(map) {
      map.addSource('zones', { type: 'geojson', data: D3.sub.zones });
      map.addLayer({ id: 'zonas', type: 'fill', source: 'zones', paint: { 'fill-color': matchColor('z', ZC_SUB, '#ccc'), 'fill-opacity': .35 } });
      map.addLayer({ id: 'zonasL', type: 'line', source: 'zones', paint: { 'line-color': '#fff', 'line-width': 1.2, 'line-opacity': .8 } });
      map.addSource('ant', { type: 'geojson', data: D3.sub.antena.geo });
      map.addLayer({ id: 'antF', type: 'fill', source: 'ant', paint: { 'fill-color': '#b0432b', 'fill-opacity': .25 } });
      map.addLayer({ id: 'antL', type: 'line', source: 'ant', paint: { 'line-color': '#ff7a5c', 'line-width': 3 } });
      map.addSource('rt', { type: 'geojson', data: { type: 'LineString', coordinates: subFieldPhotos.map(p => p.ll) } });
      map.addLayer({ id: 'rt', type: 'line', source: 'rt', paint: { 'line-color': '#e1ed99', 'line-width': 3, 'line-dasharray': [2, 1.5] } });
      const seen = {};
      subFieldPhotos.forEach(p => { const k = p.ll.join(); if (seen[k]) return; seen[k] = 1; const same = subFieldPhotos.filter(q => q.ll.join() === k); const atip = same.some(q => q.cat === 'atipico'); v3marker(p.ll, atip ? '#b0432b' : SUB_CAT[p.cat][1], atip ? SVG_PIN.ant : SVG_PIN.cam, atip ? 'Predio atípico · antenas' : same.map(q => SUB_CAT[q.cat][0]).filter((x, i, a) => a.indexOf(x) === i).join(' · '), same.map(q => '<img src="' + A[q.key] + '" alt=""><strong>' + safe(q.title) + '</strong>' + safe(q.desc)).join('<hr style="border:none;border-top:1px solid #e3e7dc;margin:8px 0">'), 'fotomk'); });
    },
    legend: () => '<h4>La Yeguera</h4>' + Object.entries(ZC_SUB).map(([k, c]) => '<div class="li"><i style="background:' + c + '"></i>Zona ' + k + '</div>').join('') + '<div class="li"><i style="background:#b0432b"></i>Predio atípico · estación de antenas</div><p>Predominan los cultivos de arveja y papa. Relieve exagerado ×1,7.</p>'
  },
  vega: {
    title: 'Cabecera municipal · La Vega', pitch: 62, bearing: -25, terrain: 1.4, bounds: () => v3bbox([D3.vega.lots.features.map(f => f.geometry.coordinates), [D3.vega.stadium.ll, D3.vega.lote.ll]]),
    toggles: [['valor', 'Valor del suelo en 3D', false], ['edif', 'Edificaciones', true], ['zhg', 'Zonas ZHG', true], ['ofertas', 'Ofertas', true]],
    setup(map) {
      map.addSource('lots', { type: 'geojson', data: D3.vega.lots });
      map.addLayer({ id: 'zhg', type: 'fill', source: 'lots', paint: { 'fill-color': matchColor('v', ZC_VEGA, '#d9d9d9'), 'fill-opacity': .6, 'fill-outline-color': '#fff' } }, 'bld');
      map.addLayer({ id: 'valor', type: 'fill-extrusion', source: 'lots', layout: { visibility: 'none' }, paint: { 'fill-extrusion-color': matchColor('v', ZC_VEGA, '#d9d9d9'), 'fill-extrusion-height': ['max', 1, ['*', ['get', 'v'], .00001]], 'fill-extrusion-opacity': .92 } });
      D3.vega.offers.forEach(o => v3marker(o.ll, o.hoja === 'OFERTAS_PH' ? '#2d5878' : '#ab4029', '<span>' + safe(o.id.replace(/^T\d-/, '')) + '</span>', '', (o.photo ? '<img src="' + o.photo + '" alt="">' : '') + '<strong>' + safe(o.id) + ' · ' + cop(o.valor) + '</strong>' + safe(o.dir), 'sm ofmk'));
      v3marker(D3.vega.lote.ll, '#b0432b', '<svg viewBox="-6 -6 12 12">' + EQ_ICON.atipico + '</svg>', 'Lote «No se vende» · predio atípico', '<img src="' + A.vegaLote + '" alt=""><strong>Lote fuera de mercado</strong>«No se vende · No se permuta · No se hipoteca»');
      v3marker(D3.vega.stadium.ll, '#3f6b93', SVG_PIN.stad, 'Estadio municipal · predio atípico', '<img src="' + A.vegaEstadio + '" alt=""><strong>Estadio municipal</strong>Equipamiento público sin mercado comparable.');
    },
    legend: () => '<h4>La Vega</h4>' + geo.vega.layers.econ.map(r => '<div class="li"><i style="background:' + ZC_VEGA[r[5]] + '"></i>' + safe(r[1]) + ' · ' + cop(r[5]) + '/m²</div>').join('') + '<div class="li"><i style="background:#2d5878;border-radius:50%"></i>Ofertas PH</div><div class="li"><i style="background:#ab4029;border-radius:50%"></i>Ofertas NPH</div><div class="li"><i style="background:#3f6b93;border-radius:50%"></i>Estadio municipal</div>'
  },
  farm: {
    title: 'Finca La Primavera · vereda San Juan', pitch: 70, bearing: 35, terrain: 1.6, bounds: () => v3bbox([D3.farm.predio, D3.farm.route]),
    toggles: [['predio', 'Lindero', true], ['const', 'Construcciones', true], ['ruta', 'Recorrido', true], ['ofertas', 'Ofertas San Juan', false]],
    fly: true,
    setup(map) {
      map.addSource('pred', { type: 'geojson', data: D3.farm.predio });
      map.addLayer({ id: 'predio', type: 'line', source: 'pred', paint: { 'line-color': '#f1df85', 'line-width': 3.5 } });
      map.addSource('cons', { type: 'geojson', data: D3.farm.built });
      map.addLayer({ id: 'const', type: 'fill-extrusion', source: 'cons', paint: { 'fill-extrusion-color': '#d98b5f', 'fill-extrusion-height': 5, 'fill-extrusion-opacity': .95 } });
      map.addSource('rt', { type: 'geojson', data: { type: 'LineString', coordinates: D3.farm.route } });
      map.addLayer({ id: 'ruta', type: 'line', source: 'rt', paint: { 'line-color': '#fff', 'line-width': 5, 'line-opacity': .55 } });
      map.addSource('rtDone', { type: 'geojson', data: { type: 'LineString', coordinates: [] } });
      map.addLayer({ id: 'rutaDone', type: 'line', source: 'rtDone', paint: { 'line-color': '#e0462c', 'line-width': 4.5 } });
      D3.farm.gps.forEach(g => v3marker(g.ll, '#0c382f', SVG_PIN.cam, '', '<strong>' + safe(g.d || ('Estación ' + g.n)) + '</strong>' + num(g.h) + ' m s. n. m.', 'sm fotomk'));
      v3marker(D3.farm.route[0], '#ab4029', SVG_PIN.home, 'Ecoalbergue', '<strong>Ecoalbergue La Primavera</strong>Inicio del recorrido · 10:31');
      const ofs = geo.san.offers.map(r => [r[1], D3.san.ll[r[1]]]).filter(x => x[1]);
      V3D.sanMarkers = ofs.map(([id, ll]) => { const m = v3marker(ll, '#7a4fa0', '<span>' + id + '</span>', id, '<strong>Oferta ' + id + '</strong>Ubicación estimada', 'sm ofmk'); m.getElement().style.display = 'none'; return m; });
    },
    legend: () => '<h4>La Primavera</h4><div class="li"><i style="background:#f1df85"></i>Lindero del predio</div><div class="li"><i style="background:#d98b5f"></i>Construcciones</div><div class="li"><i style="background:#e0462c"></i>Recorrido GPS · 4 nov 2026</div><p>Relieve exagerado ×1,6. «Recorrer el sendero» sigue la línea del KML.</p>'
  }
};
function v3tools() {
  const s = V3SITES[V3D.site];
  $('#v3tools').innerHTML = '<button class="' + (V3D.spin ? 'on' : '') + '" data-act="v3spin">⟳ Girar</button><button class="' + (V3D.pitch ? 'on' : '') + '" data-act="v3pitch">' + (V3D.pitch ? '3D' : '2D') + '</button><button data-act="v3base">' + (V3D.sat ? 'Satélite' : 'Mapa') + '</button>' + s.toggles.map(([id, l]) => '<button class="' + (V3D.tog[id] ? 'on' : '') + '" data-act="v3tog" data-v="' + id + '">' + l + '</button>').join('') + (s.fly ? '<button data-act="v3fly" class="' + (V3D.fly ? 'on' : '') + '">▶ Recorrer el sendero</button>' : '') + '<button data-act="v3reset">Restablecer</button>';
}
function v3applyTog() {
  const m = V3D.map; if (!m) return;
  Object.entries(V3D.tog).forEach(([id, on]) => {
    const ids = { edif: ['bld'], zhg: ['zhg'], valor: ['valor'], equip: ['equip'], zonas: ['zonas', 'zonasL'], predio: ['predio'], const: ['const'], ruta: ['ruta', 'rutaDone'] }[id] || [];
    ids.forEach(l => m.getLayer(l) && m.setLayoutProperty(l, 'visibility', on ? 'visible' : 'none'));
    if (id === 'equip') document.querySelectorAll('.v3mk.eqmk').forEach(e => e.style.display = on ? '' : 'none');
    if (id === 'fotos') document.querySelectorAll('.v3mk.fotomk').forEach(e => e.style.display = on ? '' : 'none');
    if (id === 'ofertas') { document.querySelectorAll('.v3mk.ofmk').forEach(e => e.style.display = on ? '' : 'none'); }
  });
  if (V3D.tog.valor && V3D.tog.zhg !== undefined && m.getLayer('zhg')) m.setLayoutProperty('zhg', 'visibility', 'none');
}
function v3home(anim = true) {
  const s = V3SITES[V3D.site], m = V3D.map; if (!m) return;
  const cam = m.cameraForBounds(s.bounds(), { padding: { top: 110, bottom: 60, left: 60, right: 60 } });
  m[anim ? 'flyTo' : 'jumpTo']({ center: cam.center, zoom: Math.min(cam.zoom + .35, 17.2), pitch: V3D.pitch ? s.pitch : 0, bearing: s.bearing, duration: 2600, essential: true });
}
function open3D(site) {
  V3D.site = site; V3D.open = true; V3D.pitch = true; V3D.sat = true; V3D.spin = false;
  V3D.tog = Object.fromEntries(V3SITES[site].toggles.map(t => [t[0], t[2]]));
  const ov = $('#v3d'); ov.classList.add('open'); ov.setAttribute('aria-hidden', 'false');
  $('#v3title').textContent = V3SITES[site].title; $('#v3legend').innerHTML = V3SITES[site].legend(); v3tools();
  const msg = $('#v3msg'); msg.hidden = false; msg.textContent = 'Cargando vista 3D…';
  v3load().then(() => {
    v3destroy(true);
    const s = V3SITES[site];
    const style = {
      version: 8,
      sources: {
        sat: { type: 'raster', tiles: ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'], tileSize: 256, maxzoom: 19, attribution: 'Imagen © Esri, Maxar, Earthstar Geographics' },
        osm: { type: 'raster', tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'], tileSize: 256, maxzoom: 19, attribution: '© OpenStreetMap' },
        dem: { type: 'raster-dem', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'], encoding: 'terrarium', tileSize: 256, maxzoom: 14, attribution: 'Relieve: Mapzen / AWS Terrain Tiles' },
        ofm: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' }
      },
      layers: [
        { id: 'bg', type: 'background', paint: { 'background-color': '#0b1f19' } },
        { id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-saturation': -.05, 'raster-contrast': .05 } },
        { id: 'osm', type: 'raster', source: 'osm', layout: { visibility: 'none' } },
        { id: 'bld', type: 'fill-extrusion', source: 'ofm', 'source-layer': 'building', minzoom: 13, paint: { 'fill-extrusion-color': '#efe8d8', 'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 6], 'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0], 'fill-extrusion-opacity': .88 } }
      ]
    };
    const b = s.bounds();
    const map = new maplibregl.Map({ container: 'v3map', style, center: [(b[0][0] + b[1][0]) / 2, (b[0][1] + b[1][1]) / 2], zoom: 15, pitch: s.pitch, bearing: s.bearing, maxPitch: 80, attributionControl: { compact: true } });
    V3D.map = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');
    map.addControl(new maplibregl.ScaleControl({ unit: 'metric' }), 'bottom-right');
    map.on('error', () => { });
    map.on('load', () => {
      msg.hidden = true;
      try { s.setup(map); } catch (e) { console.warn(e); }
      v3applyTog();
      const cam = map.cameraForBounds(b, { padding: 60 });
      map.jumpTo({ center: cam.center, zoom: Math.max(cam.zoom - 1.2, 12), pitch: 0, bearing: 0 });
      if (s.terrain) map.setTerrain({ source: 'dem', exaggeration: s.terrain });
      map.once('idle', () => { v3fixElev(map); setTimeout(() => v3home(true), 120); });
      map.on('moveend', () => v3fixElev(map));
    });
    ['mousedown', 'touchstart', 'wheel'].forEach(ev => map.getCanvasContainer().addEventListener(ev, () => { if (V3D.spin) { V3D.spin = false; v3tools(); } }, { passive: true }));
  }).catch(() => { msg.hidden = false; msg.innerHTML = 'La vista 3D necesita conexión a internet para cargar la imagen satelital, el relieve y las edificaciones.'; });
}
function v3fixElev(m) {
  if (!m || !m.terrain) return;
  m._elevationFreeze = false;
  const e = m.terrain.getElevationForLngLatZoom(m.getCenter(), m.transform.tileZoom);
  if (isFinite(e) && Math.abs(e - m.transform.elevation) > 1) { m.transform.elevation = e; m.triggerRepaint(); }
}
function v3destroy(keepOpen) {
  cancelAnimationFrame(V3D.raf); V3D.raf = 0; V3D.fly = 0; $('#v3prog').classList.remove('on');
  V3D.markers.forEach(m => m.remove()); V3D.markers = [];
  if (V3D.map) { V3D.map.remove(); V3D.map = null; }
  if (!keepOpen) { V3D.open = false; const ov = $('#v3d'); ov.classList.remove('open'); ov.setAttribute('aria-hidden', 'true'); }
}
function v3spinLoop() { if (!V3D.spin || !V3D.map) return; V3D.map.setBearing(V3D.map.getBearing() + .07); V3D.raf = requestAnimationFrame(v3spinLoop); }
function v3flyRoute() {
  const m = V3D.map, R = D3.farm.route; if (!m) return;
  if (V3D.fly) { V3D.fly = 0; cancelAnimationFrame(V3D.raf); $('#v3prog').classList.remove('on'); v3tools(); return; }
  V3D.spin = false; V3D.fly = 1; v3tools(); $('#v3prog').classList.add('on');
  const k = Math.cos(R[0][1] * Math.PI / 180) * 111320, cum = [0];
  for (let i = 1; i < R.length; i++) cum.push(cum[i - 1] + Math.hypot((R[i][0] - R[i - 1][0]) * k, (R[i][1] - R[i - 1][1]) * 110540));
  const L = cum[cum.length - 1], dur = 42000, t0 = performance.now();
  const at = d => { let i = cum.findIndex(c => c >= d); if (i < 1) return i === 0 ? R[0] : R[R.length - 1]; const t = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [R[i - 1][0] + (R[i][0] - R[i - 1][0]) * t, R[i - 1][1] + (R[i][1] - R[i - 1][1]) * t]; };
  let brg = m.getBearing();
  const step = now => {
    if (!V3D.fly || !V3D.map) return;
    const f = Math.min(1, (now - t0) / dur), d = f * L, p = at(d), q = at(Math.min(L, d + 70));
    const target = Math.atan2((q[0] - p[0]) * k, (q[1] - p[1]) * 110540) * 180 / Math.PI;
    let diff = ((target - brg + 540) % 360) - 180; brg += diff * .04;
    m.jumpTo({ center: p, bearing: brg, pitch: 68, zoom: 16.9 }); v3fixElev(m);
    const done = R.filter((_, i) => cum[i] <= d).concat([p]);
    if (m.getSource('rtDone')) m.getSource('rtDone').setData({ type: 'LineString', coordinates: done });
    $('#v3progBar').style.width = (f * 100).toFixed(1) + '%';
    if (f < 1) V3D.raf = requestAnimationFrame(step); else { V3D.fly = 0; v3tools(); setTimeout(() => $('#v3prog').classList.remove('on'), 1200); }
  };
  V3D.raf = requestAnimationFrame(step);
}
const _doAction3D = doAction;
doAction = function (act, v) {
  if (act === 'open3d') { open3D(v || siteFor(page) || 'si'); return; }
  if (act === 'close3d') { v3destroy(false); return; }
  if (act === 'v3spin') { V3D.spin = !V3D.spin; V3D.fly = 0; cancelAnimationFrame(V3D.raf); if (V3D.spin) v3spinLoop(); v3tools(); return; }
  if (act === 'v3pitch') { V3D.pitch = !V3D.pitch; const s = V3SITES[V3D.site]; if (V3D.map) { V3D.map.easeTo({ pitch: V3D.pitch ? s.pitch : 0, duration: 1200 }); if (s.terrain) { V3D.map.setTerrain(V3D.pitch ? { source: 'dem', exaggeration: s.terrain } : null); V3D.map.once('idle', () => v3fixElev(V3D.map)); } } v3tools(); return; }
  if (act === 'v3base') { V3D.sat = !V3D.sat; if (V3D.map) { V3D.map.setLayoutProperty('sat', 'visibility', V3D.sat ? 'visible' : 'none'); V3D.map.setLayoutProperty('osm', 'visibility', V3D.sat ? 'none' : 'visible'); } v3tools(); return; }
  if (act === 'v3tog') {
    V3D.tog[v] = !V3D.tog[v];
    if (v === 'valor' && V3D.tog.valor) { V3D.tog.edif = false; if (V3D.map && V3D.pitch) V3D.map.easeTo({ pitch: 62, bearing: V3D.map.getBearing() - 20, duration: 1400 }); }
    if (v === 'ofertas' && V3D.site === 'farm' && V3D.sanMarkers) { V3D.sanMarkers.forEach(m => m.getElement().style.display = V3D.tog.ofertas ? '' : 'none'); if (V3D.tog.ofertas && V3D.map) V3D.map.flyTo({ center: [-74.333, 4.968], zoom: 13.6, pitch: 60, duration: 2200 }); }
    v3applyTog(); if (V3D.site === 'farm' && V3D.sanMarkers) V3D.sanMarkers.forEach(m => m.getElement().style.display = V3D.tog.ofertas ? '' : 'none'); v3tools(); return;
  }
  if (act === 'v3reset') { V3D.fly = 0; V3D.spin = false; cancelAnimationFrame(V3D.raf); $('#v3prog').classList.remove('on'); v3home(true); v3tools(); return; }
  if (act === 'v3fly') { v3flyRoute(); return; }
  _doAction3D(act, v);
};
window.addEventListener('keydown', e => { if (V3D.open && e.key === 'Escape') { e.preventDefault(); v3destroy(false); } }, true);
