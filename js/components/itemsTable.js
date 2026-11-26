var App = window.App || (window.App = {});

App.SUNAT_UNITS = [
  { cod: 'NIU', sym: 'UND',   desc: 'Unidad' },
  { cod: 'ZZ',  sym: 'SERV',  desc: 'Servicio' },
  { cod: 'HUR', sym: 'HR',    desc: 'Hora' },
  { cod: 'BX',  sym: 'CAJ',   desc: 'Caja' },
  { cod: 'GLL', sym: 'GL',    desc: 'Galón' },
  { cod: 'GRM', sym: 'GR',    desc: 'Gramos' },
  { cod: 'KGM', sym: 'KG',    desc: 'Kilos' },
  { cod: 'LTR', sym: 'LT',    desc: 'Litro' },
  { cod: 'MTR', sym: 'M',     desc: 'Metro' },
  { cod: 'FOT', sym: 'PIE',   desc: 'Pies' },
  { cod: 'INH', sym: 'INCH',  desc: 'Pulgadas' },
  { cod: 'YRD', sym: 'YD',    desc: 'Yarda' },
  { cod: 'TNE', sym: 'TNL',   desc: 'Toneladas' },
  { cod: 'DZN', sym: 'DOC',   desc: 'Docena' },
  { cod: 'QD',  sym: '1/4 DOC', desc: 'Cuarto de docena' },
  { cod: 'PK',  sym: 'PQT',   desc: 'Paquete' },
  { cod: 'MTQ', sym: 'M3',    desc: 'Metro cúbico' },
  { cod: 'HD',  sym: '1/2 DOC', desc: 'Media docena' },
  { cod: 'PR',  sym: 'PAR',   desc: 'Par' },
  { cod: 'JG',  sym: 'JARR',  desc: 'Jarra' },
  { cod: 'JR',  sym: 'FCO',   desc: 'Frasco' },
  { cod: 'KT',  sym: 'KIT',   desc: 'Kit' },
  { cod: 'CH',  sym: 'ENV',   desc: 'Envase' },
  { cod: 'AV',  sym: 'CAPS',  desc: 'Cápsula' },
  { cod: 'CT',  sym: 'CTON',  desc: 'Cartón' },
  { cod: 'CY',  sym: 'CIL',   desc: 'Cilindro' },
  { cod: 'BE',  sym: 'FARD',  desc: 'Fardo' },
  { cod: 'BG',  sym: 'BOLS',  desc: 'Bolsa' },
  { cod: 'BJ',  sym: 'BALD',  desc: 'Balde' },
  { cod: 'SET', sym: 'JGO',   desc: 'Juego' },
  { cod: 'BLL', sym: 'BRL',   desc: 'Barril' },
  { cod: 'RM',  sym: 'RESM',  desc: 'Resma' },
  { cod: 'BO',  sym: 'BOT',   desc: 'Botellas' },
  { cod: 'SA',  sym: 'SCO',   desc: 'Saco' },
  { cod: 'BT',  sym: 'TORN',  desc: 'Tornillo' },
  { cod: 'C62', sym: 'PZ',    desc: 'Piezas' },
  { cod: 'U2',  sym: 'BLIST', desc: 'Tableta o blister' },
  { cod: 'CA',  sym: 'LT',    desc: 'Latas' },
  { cod: 'CEN', sym: 'CTO',   desc: 'Centenar o ciento' },
  { cod: 'CMT', sym: 'CM',    desc: 'Centímetro' },
  { cod: 'CMK', sym: 'CM2',   desc: 'Centímetro cuadrado' },
  { cod: 'CMQ', sym: 'CM3',   desc: 'Centímetro cúbico' },
  { cod: 'DZP', sym: 'DOC2',  desc: 'Docena de paquetes' },
  { cod: 'FTK', sym: 'PIE2',  desc: 'Pies cuadrados' },
  { cod: 'FTQ', sym: 'PIE3',  desc: 'Pies cúbicos' },
  { cod: 'GLI', sym: 'GL',    desc: 'Galón inglés' },
  { cod: 'HT',  sym: '1/2 H', desc: 'Media hora' },
  { cod: 'KTM', sym: 'KM',    desc: 'Kilómetro' },
  { cod: 'KWH', sym: 'KWxH',  desc: 'Kilovatio hora' },
  { cod: 'MWH', sym: 'MWxH',  desc: 'Megavatio hora' },
  { cod: 'LBR', sym: 'LB',    desc: 'Libras' },
  { cod: 'LEF', sym: 'HOJA',  desc: 'Hoja' },
  { cod: 'MGM', sym: 'MG',    desc: 'Miligramos' },
  { cod: 'MIL', sym: 'MIL',   desc: 'Millar' },
  { cod: 'MLT', sym: 'ML',    desc: 'Mililitro' },
  { cod: 'MMT', sym: 'MM',    desc: 'Milímetro' },
  { cod: 'MMK', sym: 'MM2',   desc: 'Milímetro cuadrado' },
  { cod: 'MMQ', sym: 'MM3',   desc: 'Milímetro cúbico' },
  { cod: 'MTK', sym: 'M2',    desc: 'Metro cuadrado' },
  { cod: 'ONZ', sym: 'ONZ',   desc: 'Onzas' },
  { cod: 'PF',  sym: 'PAL',   desc: 'Paletas' },
  { cod: 'PG',  sym: 'PLAC',  desc: 'Placas' },
  { cod: 'RD',  sym: 'VAR',   desc: 'Varilla' },
  { cod: 'RL',  sym: 'CRR',   desc: 'Carrete' },
  { cod: 'SEC', sym: 'SEG',   desc: 'Segundo' },
  { cod: 'ST',  sym: 'PLGO',  desc: 'Pliego' },
  { cod: 'TU',  sym: 'TB',    desc: 'Tubos' },
  { cod: 'UM',  sym: 'MILL',  desc: 'Millón' },
];

App.sunatUnitsSelectHTML = function (value, idx) {
  var selected = value || 'NIU';
  return '<select class="input-inline text-xs" data-field="unidad" data-idx="' + idx + '">'
    + App.SUNAT_UNITS.map(function (u) {
      return '<option value="' + u.cod + '"' + (u.cod === selected ? ' selected' : '') + '>' + u.cod + ' - ' + u.sym + '</option>';
    }).join('')
    + '</select>';
};

// Etiquetas cortas del Cat. 07 para el select de cada fila
var AFE_CORTO = {
  '10': 'Gravado', '11': 'Grat. premio', '12': 'Grat. donación', '13': 'Grat. retiro',
  '14': 'Grat. publicidad', '15': 'Grat. bonificación', '16': 'Grat. trabajadores', '17': 'IVAP',
  '20': 'Exonerado', '21': 'Exon. gratuito', '30': 'Inafecto', '31': 'Inaf. bonificación',
  '32': 'Inaf. retiro', '33': 'Inaf. muestras méd.', '34': 'Inaf. conv. colectivo', '35': 'Inaf. premio',
  '36': 'Inaf. publicidad', '37': 'Inaf. gratuito', '40': 'Exportación',
};

/**
 * Cálculo estimado de una línea. El precio unitario incluye IGV en gravados
 * (10) e IVAP (17). En operaciones gratuitas el precio es el VALOR REFERENCIAL
 * sin impuestos y la línea no se cobra. La API recalcula todo al emitir.
 */
App.calcItem = function (it, conDescuento) {
  var c = parseFloat(it.cantidad) || 0;
  var p = parseFloat(it.precio_unitario) || 0;
  var d = conDescuento ? (parseFloat(it.descuento_monto) || 0) : 0;
  var afe = it.tip_afe_igv || '10';
  var icbper = (parseFloat(it.factor_icbper) || 0) * c;
  var r = { afe: afe, base: 0, igv: 0, total: 0, gratuito: 0, icbper: icbper, descuento: 0 };

  if (App.esAfectacionGratuita(afe)) {
    r.gratuito = p * c;
    r.total = icbper;
    return r;
  }
  var tasa = afe === '17' ? 0.04 : afe === '10' ? App.getTasaIgv() / 100 : 0;
  r.descuento = d;
  r.base = Math.max(0, (p / (1 + tasa)) * c - d);
  r.igv = r.base * tasa;
  r.total = r.base + r.igv + icbper;
  return r;
};

App.calcItems = function (items, conDescuento) {
  return items.reduce(function (acc, it) {
    var r = App.calcItem(it, conDescuento);
    if (r.afe === '10') acc.gravado += r.base;
    else if (r.afe === '17') acc.ivap += r.base;
    else if (r.afe === '20') acc.exonerado += r.base;
    else if (r.afe === '30') acc.inafecto += r.base;
    else if (r.afe === '40') acc.exportacion += r.base;
    acc.gratuito += r.gratuito;
    acc.igv += r.igv;
    acc.icbper += r.icbper;
    acc.descuentos += r.descuento;
    acc.total += r.total;
    if (parseFloat(it.porcentaje_isc) > 0) acc.conIsc = true;
    return acc;
  }, { gravado: 0, ivap: 0, exonerado: 0, inafecto: 0, exportacion: 0, gratuito: 0, igv: 0, icbper: 0, descuentos: 0, total: 0, conIsc: false });
};

/**
 * Convierte las filas del formulario al formato de la API:
 *  - gratuitas → precio_unitario 0 + mto_valor_unitario (y porcentaje_igv si es gravada)
 *  - IVAP → porcentaje_igv 4
 *  - descuento por línea → descuentos [{ cod_tipo '00' }]
 *  - ISC / ICBPER solo si tienen valor
 */
App.itemsToPayload = function (items, conDescuento) {
  var tasa = App.getTasaIgv();
  return items.map(function (it) {
    var afe = it.tip_afe_igv || '10';
    var out = {
      codigo: it.codigo || undefined,
      cod_producto_sunat: it.cod_producto_sunat || undefined,
      descripcion: it.descripcion,
      unidad: it.unidad || 'NIU',
      cantidad: parseFloat(it.cantidad),
      precio_unitario: parseFloat(it.precio_unitario),
      tip_afe_igv: afe,
    };
    if (App.esAfectacionGratuita(afe)) {
      out.mto_valor_unitario = parseFloat(it.precio_unitario);
      out.precio_unitario = 0;
      if (['11', '12', '13', '14', '15', '16'].indexOf(afe) !== -1) out.porcentaje_igv = tasa;
    }
    if (afe === '17') out.porcentaje_igv = 4;

    var icb = parseFloat(it.factor_icbper);
    if (icb > 0) out.factor_icbper = icb;

    var isc = parseFloat(it.porcentaje_isc);
    if (isc > 0) {
      out.porcentaje_isc = isc;
      out.tip_sis_isc = it.tip_sis_isc || '01';
    }

    var desc = conDescuento && !App.esAfectacionGratuita(afe) ? (parseFloat(it.descuento_monto) || 0) : 0;
    if (desc > 0) out.descuentos = [{ cod_tipo: '00', monto: Math.round(desc * 100) / 100 }];

    Object.keys(out).forEach(function (k) { if (out[k] === undefined) delete out[k]; });
    return out;
  });
};

/** Valida las filas; devuelve un mensaje de error o null. */
App.validarItems = function (items) {
  if (items.length === 0) return 'Agrega al menos un producto.';
  for (var i = 0; i < items.length; i++) {
    var it = items[i];
    if (!String(it.descripcion || '').trim()) return 'El ítem ' + (i + 1) + ' no tiene descripción.';
    if (!(parseFloat(it.cantidad) > 0)) return 'La cantidad del ítem ' + (i + 1) + ' debe ser mayor a 0.';
    if (!(parseFloat(it.precio_unitario) > 0)) {
      return App.esAfectacionGratuita(it.tip_afe_igv || '10')
        ? 'El ítem gratuito ' + (i + 1) + ' necesita su valor referencial.'
        : 'El precio del ítem ' + (i + 1) + ' debe ser mayor a 0.';
    }
    if (it.cod_producto_sunat && !/^\d{8}$/.test(it.cod_producto_sunat)) return 'El código SUNAT del ítem ' + (i + 1) + ' debe tener 8 dígitos.';
  }
  return null;
};

function itemsSummaryHTML(t, simbolo) {
  var tasa = App.getTasaIgv();
  function fila(label, v, color) {
    if (!(v > 0.0001)) return '';
    return '<div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; gap: 1rem;">'
      + '<span style="color: rgb(71 85 105); font-weight: 500;">' + label + '</span>'
      + '<span style="font-weight: 600;' + (color ? ' color: ' + color + ';' : '') + '">' + simbolo + ' ' + v.toFixed(2) + '</span></div>';
  }
  return '<div style="width: 100%; max-width: 22rem; background: rgb(248 250 252); border-radius: 0.75rem; padding: 1rem; font-size: 0.875rem;">'
    + fila('Op. Gravadas:', t.gravado)
    + fila('Op. IVAP:', t.ivap)
    + fila('Op. Exoneradas:', t.exonerado)
    + fila('Op. Inafectas:', t.inafecto)
    + fila('Op. Exportación:', t.exportacion)
    + fila('Op. Gratuitas (no se cobran):', t.gratuito, 'rgb(100 116 139)')
    + fila('Descuentos por ítem:', t.descuentos, 'rgb(234 88 12)')
    + fila('IGV (' + tasa + '%)' + (t.ivap > 0 ? ' / IVAP (4%)' : '') + ':', t.igv)
    + fila('ICBPER:', t.icbper)
    + '<div style="display: flex; justify-content: space-between; padding-top: 0.75rem; margin-top: 0.5rem; font-size: 1.125rem;"><span style="font-weight: 800; color: rgb(15 23 42);">TOTAL ítems:</span><span style="font-weight: 800; color: rgb(37 99 235);">' + simbolo + ' ' + t.total.toFixed(2) + '</span></div>'
    + (t.conIsc ? '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.5rem;">Hay ítems con ISC: la API calcula su monto al emitir.</p>' : '')
    + '</div>';
}

// opts: { showDescuentos: false, onChange: fn }
App.itemsTableHTML = function (items, moneda, opts) {
  moneda = moneda || 'PEN';
  opts = opts || {};
  var showDescuentos = !!opts.showDescuentos;
  var simbolo = App.simboloMoneda(moneda);
  var nCols = showDescuentos ? 8 : 7;

  if (items.length === 0) {
    return '<div style="text-align: center; padding: 2.5rem 0; color: rgb(148 163 184); background: rgb(248 250 252); border-radius: 0.75rem; font-weight: 500;">'
      + 'Sin productos. Haz clic en "Agregar producto" arriba.</div>';
  }

  var rows = items.map(function (it, idx) {
    var afe = it.tip_afe_igv || '10';
    var gratuito = App.esAfectacionGratuita(afe);
    var r = App.calcItem(it, showDescuentos);
    var extras = [];
    if (it.cod_producto_sunat) extras.push('SUNAT ' + it.cod_producto_sunat);
    if (parseFloat(it.factor_icbper) > 0) extras.push('ICBPER');
    if (parseFloat(it.porcentaje_isc) > 0) extras.push('ISC ' + it.porcentaje_isc + '%');

    return ''
      + '<tr>'
      + '<td>'
        + '<input class="input-inline" data-field="descripcion" data-idx="' + idx + '" value="' + App.escapeHtml(it.descripcion || '') + '" />'
        + ((it.codigo || extras.length)
          ? '<div class="text-xs font-semibold" style="padding: 0 0.5rem; margin-top: 0.125rem; color: rgb(148 163 184);">'
            + App.escapeHtml([it.codigo].concat(extras).filter(Boolean).join(' · ')) + '</div>'
          : '')
      + '</td>'
      + '<td>' + App.sunatUnitsSelectHTML(it.unidad, idx) + '</td>'
      + '<td><input type="number" min="0" step="any" class="input-inline text-right" data-field="cantidad" data-idx="' + idx + '" value="' + App.escapeHtml(it.cantidad == null ? '' : String(it.cantidad)) + '" /></td>'
      + '<td><input type="number" min="0" step="any" class="input-inline text-right" data-field="precio_unitario" data-idx="' + idx + '" value="' + App.escapeHtml(it.precio_unitario == null ? '' : String(it.precio_unitario)) + '" />'
        + (gratuito ? '<div class="text-xs" style="padding: 0 0.5rem; color: rgb(100 116 139);">Valor ref. s/IGV</div>' : '')
      + '</td>'
      + '<td><select class="input-inline text-xs" data-field="tip_afe_igv" data-idx="' + idx + '" title="Cat. 07 - Afectación del IGV">'
        + App.CAT07_AFECTACION.map(function (a) {
            return '<option value="' + a.cod + '"' + (a.cod === afe ? ' selected' : '') + ' title="' + App.escapeHtml(a.desc) + '">' + a.cod + ' ' + AFE_CORTO[a.cod] + '</option>';
          }).join('')
      + '</select></td>'
      + (showDescuentos
        ? '<td><input type="number" min="0" step="0.01" class="input-inline text-right" style="color: rgb(234 88 12);" data-field="descuento_monto" data-idx="' + idx + '" value="' + (it.descuento_monto != null ? App.escapeHtml(String(it.descuento_monto)) : '') + '" placeholder="0.00"' + (gratuito ? ' disabled' : '') + ' /></td>'
        : '')
      + '<td class="text-right font-bold" data-total style="color: rgb(15 23 42);">'
        + (gratuito ? '<span style="color: rgb(100 116 139); font-weight: 600;">Gratuito</span>' : simbolo + ' ' + r.total.toFixed(2))
      + '</td>'
      + '<td style="white-space: nowrap;">'
        + '<button type="button" data-more="' + idx + '" title="Código SUNAT, ISC, ICBPER" style="color: ' + (it._open || extras.length ? 'rgb(37 99 235)' : 'rgb(100 116 139)') + '; padding: 0.25rem; border-radius: 0.375rem; background: transparent; border: none; cursor: pointer;">'
          + '<i data-lucide="sliders-horizontal" class="w-4 h-4"></i></button>'
        + '<button type="button" data-remove="' + idx + '" style="color: rgb(239 68 68); padding: 0.25rem; border-radius: 0.375rem; background: transparent; border: none; cursor: pointer;">'
          + '<i data-lucide="x" class="w-4 h-4"></i></button>'
      + '</td>'
      + '</tr>'
      + (it._open
        ? '<tr data-detail><td colspan="' + nCols + '" style="background: rgb(248 250 252);">'
            + '<div style="display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: flex-end; padding: 0.25rem 0.25rem 0.5rem;">'
              + '<div style="width: 9rem;"><label class="label">Código SUNAT (Cat. 25)</label>'
                + '<input class="input font-mono" data-field="cod_producto_sunat" data-idx="' + idx + '" value="' + App.escapeHtml(it.cod_producto_sunat || '') + '" maxlength="8" placeholder="78181500" /></div>'
              + '<div style="width: 9rem;"><label class="label">ICBPER x und (S/)</label>'
                + '<input type="number" min="0" step="0.01" class="input text-right" data-field="factor_icbper" data-idx="' + idx + '" value="' + App.escapeHtml(it.factor_icbper != null ? String(it.factor_icbper) : '') + '" placeholder="0.50" /></div>'
              + '<div style="width: 12rem;"><label class="label">Sistema ISC (Cat. 08)</label>'
                + '<select class="input" data-field="tip_sis_isc" data-idx="' + idx + '">'
                  + App.CAT08_SISTEMA_ISC.map(function (s) { return '<option value="' + s.cod + '"' + ((it.tip_sis_isc || '01') === s.cod ? ' selected' : '') + '>' + s.cod + ' - ' + s.desc + '</option>'; }).join('')
                + '</select></div>'
              + '<div style="width: 7rem;"><label class="label">ISC (%)</label>'
                + '<input type="number" min="0" step="0.01" class="input text-right" data-field="porcentaje_isc" data-idx="' + idx + '" value="' + App.escapeHtml(it.porcentaje_isc != null ? String(it.porcentaje_isc) : '') + '" placeholder="0" /></div>'
            + '</div>'
          + '</td></tr>'
        : '');
  }).join('');

  return ''
    + '<div class="table-wrap">'
      + '<table class="table-std" style="min-width: 760px;">'
        + '<thead><tr>'
          + '<th>Descripción</th><th style="width: 8rem;">Und</th>'
          + '<th style="width: 6rem; text-align: right;">Cantidad</th>'
          + '<th style="width: 7rem; text-align: right;" title="Con IGV. En gratuitas: valor referencial sin IGV">Precio Unit.</th>'
          + '<th style="width: 9rem;">Afectación</th>'
          + (showDescuentos ? '<th style="width: 6rem; text-align: right; color: rgb(234 88 12);" title="Descuento sobre el valor base sin IGV">Desc. (s/IGV)</th>' : '')
          + '<th style="width: 7rem; text-align: right;">Total</th>'
          + '<th style="width: 4.5rem;"></th>'
        + '</tr></thead>'
        + '<tbody>' + rows + '</tbody>'
      + '</table>'
    + '</div>'
    + '<div data-summary style="margin-top: 1.25rem; display: flex; justify-content: flex-end;">' + itemsSummaryHTML(App.calcItems(items, showDescuentos), simbolo) + '</div>';
};

// opts: { showDescuentos: false, onChange: fn }
App.bindItemsTable = function (container, getItems, setItems, moneda, opts) {
  moneda = moneda || 'PEN';
  opts = opts || {};
  var showDescuentos = !!opts.showDescuentos;
  var simbolo = App.simboloMoneda(moneda);
  var onChange = opts.onChange || function () {};

  function fullRefresh() {
    container.innerHTML = App.itemsTableHTML(getItems(), moneda, opts);
    App.refreshIcons();
    attach();
    onChange();
  }

  function updateLiveTotals() {
    var items = getItems();
    container.querySelectorAll('[data-total]').forEach(function (cell, idx) {
      var it = items[idx];
      if (!it || App.esAfectacionGratuita(it.tip_afe_igv || '10')) return;
      cell.textContent = simbolo + ' ' + App.calcItem(it, showDescuentos).total.toFixed(2);
    });
    var summary = container.querySelector('[data-summary]');
    if (summary) summary.innerHTML = itemsSummaryHTML(App.calcItems(items, showDescuentos), simbolo);
    onChange();
  }

  function setField(el, value) {
    var idx = parseInt(el.dataset.idx, 10);
    var items = getItems();
    var patch = {};
    patch[el.dataset.field] = value;
    items[idx] = Object.assign({}, items[idx], patch);
    setItems(items);
  }

  function attach() {
    container.querySelectorAll('[data-field]').forEach(function (el) {
      var f = el.dataset.field;
      if (el.tagName === 'SELECT') {
        el.addEventListener('change', function () {
          setField(el, el.value);
          if (f === 'tip_afe_igv') fullRefresh();
        });
        return;
      }
      el.addEventListener('input', function () {
        setField(el, el.value);
        if (['cantidad', 'precio_unitario', 'descuento_monto', 'factor_icbper', 'porcentaje_isc'].indexOf(f) !== -1) updateLiveTotals();
      });
    });

    container.querySelectorAll('[data-more]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.dataset.more, 10);
        var items = getItems();
        items[idx] = Object.assign({}, items[idx], { _open: !items[idx]._open });
        setItems(items);
        fullRefresh();
      });
    });

    container.querySelectorAll('[data-remove]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.dataset.remove, 10);
        var items = getItems().filter(function (_, i) { return i !== idx; });
        setItems(items);
        fullRefresh();
      });
    });
  }

  attach();
  return { refresh: fullRefresh };
};
