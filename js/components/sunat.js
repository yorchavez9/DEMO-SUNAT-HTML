var App = window.App || (window.App = {});

/**
 * Catálogos SUNAT y bloques de formulario compartidos por factura, boleta,
 * notas y guías: tipo de operación, detracción, percepción, anticipos, guías
 * relacionadas y el interruptor de envío automático.
 *
 * Los nombres de campo del payload salen de la colección Postman de la API
 * (API FACTURACION SUNAT PERU.postman_collection.json).
 */
(function () {
  // ─── Catálogos ─────────────────────────────────────────────

  // Cat. 51 — Tipo de operación (los de detracción/percepción van dentro de su bloque)
  App.CAT51_TIPO_OPERACION = [
    { cod: '0101', desc: 'Venta interna' },
    { cod: '0112', desc: 'Venta interna - sustenta gastos deducibles persona natural' },
    { cod: '0113', desc: 'Venta interna - NRUS' },
    { cod: '0200', desc: 'Exportación de bienes' },
    { cod: '0201', desc: 'Exportación de servicios - prestación en el país' },
    { cod: '0202', desc: 'Exportación de servicios - hospedaje no domiciliado' },
    { cod: '0203', desc: 'Exportación de servicios - transporte de navieras' },
    { cod: '0204', desc: 'Exportación de servicios - servicios a naves y aeronaves' },
    { cod: '0205', desc: 'Exportación de servicios - paquete turístico' },
    { cod: '0206', desc: 'Exportación de servicios - complementarios al transporte de carga' },
    { cod: '0207', desc: 'Exportación de servicios - suministro de energía eléctrica (ZED)' },
    { cod: '0208', desc: 'Exportación de servicios - prestación parcialmente en el extranjero' },
    { cod: '0401', desc: 'Ventas no domiciliados que no califican como exportación' },
  ];

  // Cat. 07 — Tipo de afectación del IGV
  App.CAT07_AFECTACION = [
    { cod: '10', desc: 'Gravado - Operación onerosa', grupo: 'Gravado' },
    { cod: '11', desc: 'Gravado - Retiro por premio', grupo: 'Gratuito gravado' },
    { cod: '12', desc: 'Gravado - Retiro por donación', grupo: 'Gratuito gravado' },
    { cod: '13', desc: 'Gravado - Retiro', grupo: 'Gratuito gravado' },
    { cod: '14', desc: 'Gravado - Retiro por publicidad', grupo: 'Gratuito gravado' },
    { cod: '15', desc: 'Gravado - Bonificaciones', grupo: 'Gratuito gravado' },
    { cod: '16', desc: 'Gravado - Retiro por entrega a trabajadores', grupo: 'Gratuito gravado' },
    { cod: '17', desc: 'Gravado - IVAP', grupo: 'IVAP' },
    { cod: '20', desc: 'Exonerado - Operación onerosa', grupo: 'Exonerado' },
    { cod: '21', desc: 'Exonerado - Transferencia gratuita', grupo: 'Gratuito' },
    { cod: '30', desc: 'Inafecto - Operación onerosa', grupo: 'Inafecto' },
    { cod: '31', desc: 'Inafecto - Retiro por bonificación', grupo: 'Gratuito' },
    { cod: '32', desc: 'Inafecto - Retiro', grupo: 'Gratuito' },
    { cod: '33', desc: 'Inafecto - Retiro por muestras médicas', grupo: 'Gratuito' },
    { cod: '34', desc: 'Inafecto - Retiro por convenio colectivo', grupo: 'Gratuito' },
    { cod: '35', desc: 'Inafecto - Retiro por premio', grupo: 'Gratuito' },
    { cod: '36', desc: 'Inafecto - Retiro por publicidad', grupo: 'Gratuito' },
    { cod: '37', desc: 'Inafecto - Transferencia gratuita', grupo: 'Gratuito' },
    { cod: '40', desc: 'Exportación de bienes o servicios', grupo: 'Exportación' },
  ];

  App.esAfectacionGratuita = function (cod) {
    return ['11', '12', '13', '14', '15', '16', '21', '31', '32', '33', '34', '35', '36', '37'].indexOf(cod) !== -1;
  };

  // Cat. 08 — Sistema de cálculo del ISC
  App.CAT08_SISTEMA_ISC = [
    { cod: '01', desc: 'Al valor' },
    { cod: '02', desc: 'Monto fijo' },
    { cod: '03', desc: 'Precio de venta al público' },
  ];

  // Cat. 54 — Bienes y servicios sujetos a detracción (con su tasa vigente)
  App.CAT54_DETRACCION = [
    { cod: '001', desc: 'Azúcar y melaza de caña', pct: 10 },
    { cod: '003', desc: 'Alcohol etílico', pct: 10 },
    { cod: '004', desc: 'Recursos hidrobiológicos', pct: 4 },
    { cod: '005', desc: 'Maíz amarillo duro', pct: 4 },
    { cod: '007', desc: 'Caña de azúcar', pct: 10 },
    { cod: '008', desc: 'Madera', pct: 4 },
    { cod: '009', desc: 'Arena y piedra', pct: 10 },
    { cod: '010', desc: 'Residuos, subproductos, desechos', pct: 15 },
    { cod: '011', desc: 'Bienes gravados con IGV por renuncia a la exoneración', pct: 10 },
    { cod: '012', desc: 'Intermediación laboral y tercerización', pct: 12 },
    { cod: '013', desc: 'Animales vivos', pct: 4 },
    { cod: '014', desc: 'Carnes y despojos comestibles', pct: 4 },
    { cod: '015', desc: 'Abonos, cueros y pieles de origen animal', pct: 4 },
    { cod: '016', desc: 'Aceite de pescado', pct: 10 },
    { cod: '017', desc: 'Harina, polvo y pellets de pescado', pct: 4 },
    { cod: '019', desc: 'Arrendamiento de bienes muebles', pct: 10 },
    { cod: '020', desc: 'Mantenimiento y reparación de bienes muebles', pct: 12 },
    { cod: '021', desc: 'Movimiento de carga', pct: 10 },
    { cod: '022', desc: 'Otros servicios empresariales', pct: 12 },
    { cod: '023', desc: 'Leche', pct: 4 },
    { cod: '024', desc: 'Comisión mercantil', pct: 10 },
    { cod: '025', desc: 'Fabricación de bienes por encargo', pct: 10 },
    { cod: '026', desc: 'Servicio de transporte de personas', pct: 10 },
    { cod: '027', desc: 'Servicio de transporte de carga', pct: 4 },
    { cod: '028', desc: 'Transporte de pasajeros', pct: 10 },
    { cod: '030', desc: 'Contratos de construcción', pct: 4 },
    { cod: '031', desc: 'Oro gravado con el IGV', pct: 10 },
    { cod: '032', desc: 'Páprika y otros frutos del género capsicum', pct: 10 },
    { cod: '034', desc: 'Minerales metálicos no auríferos', pct: 10 },
    { cod: '035', desc: 'Bienes exonerados del IGV', pct: 1.5 },
    { cod: '036', desc: 'Oro y demás minerales metálicos exonerados del IGV', pct: 1.5 },
    { cod: '037', desc: 'Demás servicios gravados con el IGV', pct: 12 },
    { cod: '039', desc: 'Minerales no metálicos', pct: 10 },
    { cod: '040', desc: 'Bien inmueble gravado con IGV', pct: 4 },
    { cod: '041', desc: 'Plomo', pct: 15 },
    { cod: '099', desc: 'Ley 30737', pct: 12 },
  ];

  // Cat. 59 — Medios de pago (los usados en detracción)
  App.CAT59_MEDIO_PAGO = [
    { cod: '001', desc: 'Depósito en cuenta' },
    { cod: '002', desc: 'Giro' },
    { cod: '003', desc: 'Transferencia de fondos' },
    { cod: '004', desc: 'Orden de pago' },
    { cod: '005', desc: 'Tarjeta de débito' },
    { cod: '006', desc: 'Tarjeta de crédito' },
    { cod: '009', desc: 'Efectivo' },
    { cod: '999', desc: 'Otros medios de pago' },
  ];

  // Cat. 22 — Régimen de percepción
  App.CAT22_PERCEPCION = [
    { cod: '01', desc: 'Percepción venta interna', pct: 2 },
    { cod: '02', desc: 'Percepción a la adquisición de combustible', pct: 1 },
    { cod: '03', desc: 'Percepción realizada al agente de percepción con tasa especial', pct: 0.5 },
  ];

  // Cat. 12 — Documentos relacionados (anticipos)
  App.CAT12_ANTICIPO = [
    { cod: '02', desc: 'Factura - emitida por anticipos' },
    { cod: '03', desc: 'Boleta de venta - emitida por anticipos' },
  ];

  // Cat. 09 — Motivos de nota de crédito
  App.CAT09_MOTIVOS_NC = [
    { cod: '01', desc: 'Anulación de la operación' },
    { cod: '02', desc: 'Anulación por error en el RUC' },
    { cod: '03', desc: 'Corrección por error en la descripción' },
    { cod: '04', desc: 'Descuento global' },
    { cod: '05', desc: 'Descuento por ítem' },
    { cod: '06', desc: 'Devolución total' },
    { cod: '07', desc: 'Devolución por ítem' },
    { cod: '08', desc: 'Bonificación' },
    { cod: '09', desc: 'Disminución en el valor' },
    { cod: '10', desc: 'Otros conceptos' },
    { cod: '11', desc: 'Ajustes de operaciones de exportación' },
    { cod: '12', desc: 'Ajustes afectos al IVAP' },
    { cod: '13', desc: 'Corrección del monto neto pendiente de pago y/o fechas de vencimiento' },
  ];

  // Cat. 10 — Motivos de nota de débito
  App.CAT10_MOTIVOS_ND = [
    { cod: '01', desc: 'Intereses por mora' },
    { cod: '02', desc: 'Aumento en el valor' },
    { cod: '03', desc: 'Penalidades / otros conceptos' },
    { cod: '11', desc: 'Ajustes de operaciones de exportación' },
    { cod: '12', desc: 'Ajustes afectos al IVAP' },
  ];

  // Cat. 01 — Guías relacionadas a un comprobante
  App.CAT01_GUIAS = [
    { cod: '09', desc: 'Guía de remisión remitente' },
    { cod: '31', desc: 'Guía de remisión transportista' },
  ];

  // ─── Tasa de IGV vigente ───────────────────────────────────
  var TASA_KEY = 'sunat_tasa_igv';

  App.getTasaIgv = function () {
    var v = parseFloat(localStorage.getItem(TASA_KEY));
    return isNaN(v) ? 18 : v;
  };

  App.setTasaIgv = function (v) {
    var n = parseFloat(v);
    if (!isNaN(n)) localStorage.setItem(TASA_KEY, String(n));
  };

  // ─── Helpers de HTML ───────────────────────────────────────
  App.catalogoOptionsHTML = function (lista, valor, conCodigo) {
    return lista.map(function (x) {
      return '<option value="' + x.cod + '"' + (x.cod === valor ? ' selected' : '') + '>'
        + (conCodigo === false ? '' : x.cod + ' - ') + App.escapeHtml(x.desc) + '</option>';
    }).join('');
  };

  App.simboloMoneda = function (moneda) {
    return moneda === 'USD' ? '$' : moneda === 'EUR' ? '€' : 'S/';
  };

  function round2(n) { return Math.round((parseFloat(n) || 0) * 100) / 100; }
  App.round2 = round2;

  var BTN_X = 'padding: 0.375rem; color: rgb(239 68 68); background: transparent; border: none; cursor: pointer; flex-shrink: 0; margin-bottom: 2px;';
  var NOTA = 'font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.25rem;';

  function toggleHTML(id, checked, titulo, ayuda) {
    return '<label style="display: flex; align-items: flex-start; gap: 0.625rem; cursor: pointer;">'
      + '<input type="checkbox" id="' + id + '"' + (checked ? ' checked' : '') + ' style="margin-top: 0.2rem; width: 1rem; height: 1rem; flex-shrink: 0;" />'
      + '<span><span class="section-title" style="margin-bottom: 0; display: inline;">' + titulo + '</span>'
      + (ayuda ? '<span style="display: block; ' + NOTA + '">' + ayuda + '</span>' : '')
      + '</span></label>';
  }
  App.toggleHTML = toggleHTML;

  /**
   * Bloques opcionales de un comprobante. Se usa así:
   *
   *   this.extras = new App.DocExtras({ prefijo: 'f', tipoDoc: '01', getTotal: fn, getMoneda: fn });
   *   html += this.extras.html(['detraccion', 'percepcion', 'anticipos', 'guias']);
   *   this.extras.bind(container);
   *   Object.assign(payload, this.extras.payload());
   */
  App.DocExtras = class DocExtras {
    constructor(opts) {
      this.p = opts.prefijo;
      this.tipoDoc = opts.tipoDoc || '01';
      this.getTotal = opts.getTotal || function () { return 0; };
      this.getMoneda = opts.getMoneda || function () { return 'PEN'; };
      this.onChange = opts.onChange || function () {};
      this.reset();
    }

    reset() {
      this.detraccion = { activo: false, cod_bien: '037', porcentaje: 12, cod_medio_pago: '001', cta_banco: '', monto: '', montoManual: false };
      this.percepcion = { activo: false, cod_regimen: '01', porcentaje: 2, monto: '', montoManual: false };
      this.anticipos = [];
      this.guias = [];
    }

    // Monto calculado (total del comprobante × %), salvo que el usuario lo edite
    _montoDetraccion() {
      return this.detraccion.montoManual ? this.detraccion.monto : round2(this.getTotal() * this.detraccion.porcentaje / 100).toFixed(2);
    }
    _montoPercepcion() {
      return this.percepcion.montoManual ? this.percepcion.monto : round2(this.getTotal() * this.percepcion.porcentaje / 100).toFixed(2);
    }

    html(bloques) {
      var self = this;
      return bloques.map(function (b) {
        return '<div class="card" id="' + self.p + '-x-' + b + '">' + self['_' + b + 'HTML']() + '</div>';
      }).join('');
    }

    _detraccionHTML() {
      var d = this.detraccion;
      var p = this.p;
      var sim = App.simboloMoneda(this.getMoneda());
      var h = toggleHTML(p + '-det-on', d.activo, 'Detracción (SPOT)',
        'Para bienes/servicios del Anexo SPOT cuando el total supera S/ 700. Se informa en el XML y en el PDF.');
      if (!d.activo) return h;
      return h
        + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem; margin-top: 1rem;" class="form-grid-2">'
          + '<div><label class="label">Bien o servicio (Cat. 54)</label>'
            + '<select id="' + p + '-det-bien" class="input js-select" data-search="true" data-search-placeholder="Buscar bien o servicio...">'
              + App.CAT54_DETRACCION.map(function (x) {
                  return '<option value="' + x.cod + '"' + (x.cod === d.cod_bien ? ' selected' : '') + '>' + x.cod + ' - ' + App.escapeHtml(x.desc) + ' (' + x.pct + '%)</option>';
                }).join('')
            + '</select></div>'
          + '<div><label class="label">Medio de pago (Cat. 59)</label>'
            + '<select id="' + p + '-det-medio" class="input js-select">' + App.catalogoOptionsHTML(App.CAT59_MEDIO_PAGO, d.cod_medio_pago) + '</select></div>'
          + '<div><label class="label">Cuenta Banco de la Nación</label>'
            + '<input id="' + p + '-det-cta" class="input font-mono" value="' + App.escapeHtml(d.cta_banco) + '" placeholder="00-000-000000" required /></div>'
          + '<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem;">'
            + '<div><label class="label">Porcentaje (%)</label>'
              + '<input id="' + p + '-det-pct" type="number" min="0" step="0.01" class="input text-right" value="' + App.escapeHtml(String(d.porcentaje)) + '" /></div>'
            + '<div><label class="label">Monto (' + sim + ')</label>'
              + '<input id="' + p + '-det-monto" type="number" min="0" step="0.01" class="input text-right" value="' + App.escapeHtml(String(this._montoDetraccion())) + '" /></div>'
          + '</div>'
        + '</div>'
        + '<p style="' + NOTA + '">El monto se calcula sobre el importe total; puedes ajustarlo a mano. Tipo de operación: '
          + (d.cod_bien === '027' ? '1004 (transporte de carga)' : d.cod_bien === '004' ? '1002 (recursos hidrobiológicos)' : '1001 (operación sujeta a detracción)') + '.</p>';
    }

    _percepcionHTML() {
      var d = this.percepcion;
      var p = this.p;
      var sim = App.simboloMoneda(this.getMoneda());
      var h = toggleHTML(p + '-per-on', d.activo, 'Percepción del IGV',
        'Solo si eres agente de percepción designado por SUNAT (bienes del Apéndice 1: combustible, consumo masivo, etc.).');
      if (!d.activo) return h;
      return h
        + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem; margin-top: 1rem;" class="form-grid-2">'
          + '<div><label class="label">Régimen (Cat. 22)</label>'
            + '<select id="' + p + '-per-reg" class="input js-select">'
              + App.CAT22_PERCEPCION.map(function (x) {
                  return '<option value="' + x.cod + '"' + (x.cod === d.cod_regimen ? ' selected' : '') + '>' + x.cod + ' - ' + App.escapeHtml(x.desc) + ' (' + x.pct + '%)</option>';
                }).join('')
            + '</select></div>'
          + '<div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 0.5rem;">'
            + '<div><label class="label">Base (' + sim + ')</label>'
              + '<input class="input text-right" value="' + round2(this.getTotal()).toFixed(2) + '" disabled /></div>'
            + '<div><label class="label">Tasa (%)</label>'
              + '<input id="' + p + '-per-pct" type="number" min="0" step="0.01" class="input text-right" value="' + App.escapeHtml(String(d.porcentaje)) + '" /></div>'
            + '<div><label class="label">Monto (' + sim + ')</label>'
              + '<input id="' + p + '-per-monto" type="number" min="0" step="0.01" class="input text-right" value="' + App.escapeHtml(String(this._montoPercepcion())) + '" /></div>'
          + '</div>'
        + '</div>'
        + '<p style="' + NOTA + '">Total a cobrar con percepción: <strong>' + sim + ' '
          + round2(this.getTotal() + (parseFloat(this._montoPercepcion()) || 0)).toFixed(2) + '</strong>. Solo en soles (PEN).</p>';
    }

    _anticiposHTML() {
      var p = this.p;
      var sim = App.simboloMoneda(this.getMoneda());
      var tipoDef = this.tipoDoc === '03' ? '03' : '02';
      var filas = this.anticipos.length === 0
        ? '<p style="font-size: 0.875rem; color: rgb(148 163 184);">Sin anticipos aplicados.</p>'
        : this.anticipos.map(function (a, i) {
            return '<div style="display: flex; gap: 0.5rem; align-items: flex-end; margin-bottom: 0.5rem; flex-wrap: wrap;">'
              + '<div style="flex: 2; min-width: 12rem;"><label class="label">Tipo (Cat. 12)</label>'
                + '<select data-ant="' + i + '" data-f="tipo_doc" class="input js-select">' + App.catalogoOptionsHTML(App.CAT12_ANTICIPO, a.tipo_doc || tipoDef) + '</select></div>'
              + '<div style="width: 6rem;"><label class="label">Serie</label>'
                + '<input data-ant="' + i + '" data-f="serie" class="input font-mono" maxlength="4" value="' + App.escapeHtml(a.serie) + '" placeholder="F001" /></div>'
              + '<div style="width: 7rem;"><label class="label">Correlativo</label>'
                + '<input data-ant="' + i + '" data-f="correlativo" class="input" value="' + App.escapeHtml(a.correlativo) + '" placeholder="111" /></div>'
              + '<div style="width: 8rem;"><label class="label">Monto (' + sim + ')</label>'
                + '<input data-ant="' + i + '" data-f="monto" type="number" min="0.01" step="0.01" class="input text-right" value="' + App.escapeHtml(String(a.monto)) + '" /></div>'
              + '<button type="button" data-ant-del="' + i + '" style="' + BTN_X + '"><i data-lucide="x" class="w-4 h-4"></i></button>'
            + '</div>';
          }).join('');
      return '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; gap: 0.5rem;">'
          + '<div><h2 class="section-title" style="margin-bottom: 0;">Anticipos <span style="font-size: 0.75rem; font-weight: 400; color: rgb(148 163 184);">(opcional)</span></h2>'
            + '<p style="' + NOTA + '">Comprobantes de anticipo ya emitidos que se descuentan de esta venta. El monto es el total del anticipo (con IGV).</p></div>'
          + '<button type="button" id="' + p + '-ant-add" class="btn-secondary" style="font-size: 0.875rem;"><i data-lucide="plus" class="w-4 h-4"></i> Agregar</button>'
        + '</div>' + filas;
    }

    _guiasHTML() {
      var p = this.p;
      var filas = this.guias.length === 0
        ? '<p style="font-size: 0.875rem; color: rgb(148 163 184);">Sin guías relacionadas.</p>'
        : this.guias.map(function (g, i) {
            return '<div style="display: flex; gap: 0.5rem; align-items: flex-end; margin-bottom: 0.5rem; flex-wrap: wrap;">'
              + '<div style="flex: 1; min-width: 12rem;"><label class="label">Tipo</label>'
                + '<select data-gr="' + i + '" data-f="tipo_doc" class="input js-select">' + App.catalogoOptionsHTML(App.CAT01_GUIAS, g.tipo_doc) + '</select></div>'
              + '<div style="width: 10rem;"><label class="label">Número (serie-correlativo)</label>'
                + '<input data-gr="' + i + '" data-f="nro_doc" class="input font-mono" value="' + App.escapeHtml(g.nro_doc) + '" placeholder="T001-2" /></div>'
              + '<button type="button" data-gr-del="' + i + '" style="' + BTN_X + '"><i data-lucide="x" class="w-4 h-4"></i></button>'
            + '</div>';
          }).join('');
      return '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; gap: 0.5rem;">'
          + '<div><h2 class="section-title" style="margin-bottom: 0;">Guías de remisión relacionadas <span style="font-size: 0.75rem; font-weight: 400; color: rgb(148 163 184);">(opcional)</span></h2>'
            + '<p style="' + NOTA + '">Guías que sustentan el traslado de lo vendido.</p></div>'
          + '<button type="button" id="' + p + '-gr-add" class="btn-secondary" style="font-size: 0.875rem;"><i data-lucide="plus" class="w-4 h-4"></i> Agregar</button>'
        + '</div>' + filas;
    }

    /** Vuelve a pintar un bloque (o todos) sin re-renderizar la página. */
    refresh(bloque) {
      var self = this;
      var bloques = bloque ? [bloque] : ['detraccion', 'percepcion', 'anticipos', 'guias'];
      bloques.forEach(function (b) {
        var el = self.root && self.root.querySelector('#' + self.p + '-x-' + b);
        if (!el) return;
        el.innerHTML = self['_' + b + 'HTML']();
        self['_bind_' + b](el);
      });
      App.refreshIcons();
    }

    bind(root) {
      this.root = root;
      var self = this;
      ['detraccion', 'percepcion', 'anticipos', 'guias'].forEach(function (b) {
        var el = root.querySelector('#' + self.p + '-x-' + b);
        if (el) self['_bind_' + b](el);
      });
    }

    _bind_detraccion(el) {
      var self = this, d = this.detraccion, p = this.p;
      el.querySelector('#' + p + '-det-on').addEventListener('change', function (e) {
        d.activo = e.target.checked;
        if (d.activo) self.percepcion.activo = false;
        self.refresh();
        self.onChange();
      });
      if (!d.activo) return;
      el.querySelector('#' + p + '-det-bien').addEventListener('change', function (e) {
        d.cod_bien = e.target.value;
        var item = App.CAT54_DETRACCION.find(function (x) { return x.cod === d.cod_bien; });
        if (item) d.porcentaje = item.pct;
        d.montoManual = false;
        self.refresh('detraccion');
        self.onChange();
      });
      el.querySelector('#' + p + '-det-medio').addEventListener('change', function (e) { d.cod_medio_pago = e.target.value; });
      el.querySelector('#' + p + '-det-cta').addEventListener('input', function (e) { d.cta_banco = e.target.value; });
      el.querySelector('#' + p + '-det-pct').addEventListener('change', function (e) {
        d.porcentaje = parseFloat(e.target.value) || 0;
        d.montoManual = false;
        self.refresh('detraccion');
        self.onChange();
      });
      el.querySelector('#' + p + '-det-monto').addEventListener('input', function (e) { d.monto = e.target.value; d.montoManual = true; self.onChange(); });
    }

    _bind_percepcion(el) {
      var self = this, d = this.percepcion, p = this.p;
      el.querySelector('#' + p + '-per-on').addEventListener('change', function (e) {
        d.activo = e.target.checked;
        if (d.activo) self.detraccion.activo = false;
        self.refresh();
        self.onChange();
      });
      if (!d.activo) return;
      el.querySelector('#' + p + '-per-reg').addEventListener('change', function (e) {
        d.cod_regimen = e.target.value;
        var item = App.CAT22_PERCEPCION.find(function (x) { return x.cod === d.cod_regimen; });
        if (item) d.porcentaje = item.pct;
        d.montoManual = false;
        self.refresh('percepcion');
        self.onChange();
      });
      el.querySelector('#' + p + '-per-pct').addEventListener('change', function (e) {
        d.porcentaje = parseFloat(e.target.value) || 0;
        d.montoManual = false;
        self.refresh('percepcion');
        self.onChange();
      });
      el.querySelector('#' + p + '-per-monto').addEventListener('input', function (e) { d.monto = e.target.value; d.montoManual = true; self.onChange(); });
    }

    _bind_anticipos(el) {
      var self = this;
      var tipoDef = this.tipoDoc === '03' ? '03' : '02';
      el.querySelector('#' + this.p + '-ant-add').addEventListener('click', function () {
        self.anticipos.push({ tipo_doc: tipoDef, serie: self.tipoDoc === '03' ? 'B001' : 'F001', correlativo: '', monto: '' });
        self.refresh('anticipos');
      });
      el.querySelectorAll('[data-ant]').forEach(function (inp) {
        var h = function () {
          var a = self.anticipos[parseInt(inp.dataset.ant, 10)];
          if (a) a[inp.dataset.f] = inp.dataset.f === 'serie' ? inp.value.toUpperCase() : inp.value;
          if (inp.dataset.f === 'monto') self.onChange();
        };
        inp.addEventListener('input', h);
        inp.addEventListener('change', h);
      });
      el.querySelectorAll('[data-ant-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.anticipos.splice(parseInt(btn.dataset.antDel, 10), 1);
          self.refresh('anticipos');
          self.onChange();
        });
      });
    }

    _bind_guias(el) {
      var self = this;
      el.querySelector('#' + this.p + '-gr-add').addEventListener('click', function () {
        self.guias.push({ tipo_doc: '09', nro_doc: '' });
        self.refresh('guias');
      });
      el.querySelectorAll('[data-gr]').forEach(function (inp) {
        var h = function () {
          var g = self.guias[parseInt(inp.dataset.gr, 10)];
          if (g) g[inp.dataset.f] = inp.dataset.f === 'nro_doc' ? inp.value.toUpperCase() : inp.value;
        };
        inp.addEventListener('input', h);
        inp.addEventListener('change', h);
      });
      el.querySelectorAll('[data-gr-del]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.guias.splice(parseInt(btn.dataset.grDel, 10), 1);
          self.refresh('guias');
        });
      });
    }

    /** Devuelve un mensaje de error o null. */
    validar() {
      if (this.detraccion.activo) {
        if (!this.detraccion.cta_banco.trim()) return 'Ingresa la cuenta del Banco de la Nación para la detracción.';
        if (!(parseFloat(this._montoDetraccion()) > 0)) return 'El monto de la detracción debe ser mayor a 0.';
      }
      if (this.percepcion.activo) {
        if (this.getMoneda() !== 'PEN') return 'La percepción solo se emite en soles (PEN).';
        if (!(parseFloat(this._montoPercepcion()) > 0)) return 'El monto de la percepción debe ser mayor a 0.';
      }
      for (var i = 0; i < this.anticipos.length; i++) {
        var a = this.anticipos[i];
        if (!a.serie || !a.correlativo || !(parseFloat(a.monto) > 0)) return 'Completa serie, correlativo y monto del anticipo ' + (i + 1) + '.';
      }
      for (var j = 0; j < this.guias.length; j++) {
        if (!/^[A-Z0-9]{4}-\d+$/.test(this.guias[j].nro_doc || '')) return 'El número de la guía ' + (j + 1) + ' debe tener el formato T001-123.';
      }
      return null;
    }

    payload() {
      var out = {};
      var d = this.detraccion;
      if (d.activo) {
        out.detraccion = {
          tipo_operacion: d.cod_bien === '027' ? '1004' : d.cod_bien === '004' ? '1002' : '1001',
          cod_bien: d.cod_bien,
          cod_medio_pago: d.cod_medio_pago,
          cta_banco: d.cta_banco.trim(),
          porcentaje: parseFloat(d.porcentaje),
          monto: round2(this._montoDetraccion()),
        };
      }
      var pc = this.percepcion;
      if (pc.activo) {
        out.percepcion = {
          tipo_operacion: '2001',
          cod_regimen: pc.cod_regimen,
          porcentaje: parseFloat(pc.porcentaje),
          base: round2(this.getTotal()),
          monto: round2(this._montoPercepcion()),
        };
      }
      if (this.anticipos.length) {
        out.anticipos = this.anticipos.map(function (a) {
          return { tipo_doc: a.tipo_doc, serie: a.serie, correlativo: String(a.correlativo), monto: round2(a.monto) };
        });
      }
      if (this.guias.length) {
        out.guias = this.guias.map(function (g) { return { tipo_doc: g.tipo_doc, nro_doc: g.nro_doc }; });
      }
      return out;
    }
  };

  /** Selector "¿Enviar a SUNAT al emitir?" (enviar_automatico). */
  App.envioHTML = function (id, enviarAutomatico) {
    return '<div class="card">'
      + toggleHTML(id, enviarAutomatico, 'Enviar a SUNAT al emitir',
          'Desmárcalo para dejar el comprobante en <strong>pendiente</strong> (envío manual o contingencia); luego se envía desde el listado.')
      + '</div>';
  };
})();
