var App = window.App || (window.App = {});

/**
 * Guía de Remisión Remitente (09) y Transportista (31).
 *
 * Casos de la colección Postman:
 *   GRR: transporte público (transportista + MTC), privado (vehículo y
 *   conductor propios), vehículo menor M1/L, entre establecimientos propios
 *   (RUC + código de local), múltiples conductores, vehículos secundarios.
 *   GRT: remitente, documento relacionado (Cat. 61), TUCE, varios conductores
 *   y vehículos secundarios, subcontratación y pagador del flete.
 *   Ambas: envío automático o manual.
 */
(function () {
  // Cat. 20 — Motivo de traslado
  var MOTIVOS_TRASLADO = [
    { cod: '01', desc: 'Venta' },
    { cod: '02', desc: 'Compra' },
    { cod: '03', desc: 'Venta con entrega a terceros' },
    { cod: '04', desc: 'Traslado entre establecimientos de la misma empresa' },
    { cod: '05', desc: 'Consignación' },
    { cod: '06', desc: 'Devolución' },
    { cod: '07', desc: 'Recojo de bienes transformados' },
    { cod: '08', desc: 'Importación' },
    { cod: '09', desc: 'Exportación' },
    { cod: '13', desc: 'Otros' },
    { cod: '14', desc: 'Venta sujeta a confirmación del comprador' },
    { cod: '17', desc: 'Traslado de bienes para transformación' },
    { cod: '18', desc: 'Traslado emisor itinerante CP' },
  ];

  // Cat. 61 — Documentos relacionados al transporte
  var DOCS_RELACIONADOS = [
    { cod: '01', desc: 'Factura' },
    { cod: '03', desc: 'Boleta de venta' },
    { cod: '04', desc: 'Liquidación de compra' },
    { cod: '09', desc: 'Guía de remisión remitente' },
    { cod: '12', desc: 'Ticket o cinta emitido por máquina registradora' },
    { cod: '48', desc: 'Comprobante de operaciones - Ley 29972' },
    { cod: '49', desc: 'Constancia de depósito - IVAP' },
    { cod: '50', desc: 'Declaración Aduanera de Mercancías (DAM)' },
    { cod: '52', desc: 'Declaración Simplificada (DS)' },
    { cod: '65', desc: 'Autorización de circulación para transporte de mercancías' },
    { cod: '80', desc: 'Constancia de depósito - detracción' },
  ];

  var PAGADOR_FLETE = [
    { cod: 'remitente', desc: 'Remitente' },
    { cod: 'destinatario', desc: 'Destinatario' },
    { cod: 'tercero', desc: 'Tercero' },
    { cod: 'subcontratador', desc: 'Subcontratador' },
  ];

  var TIPOS_DOC_CONDUCTOR = [
    { cod: '1', desc: 'DNI' },
    { cod: '4', desc: 'Carnet de extranjería' },
    { cod: '7', desc: 'Pasaporte' },
  ];

  var BTN_X = 'padding: 0.375rem; color: rgb(239 68 68); background: transparent; border: none; cursor: pointer; flex-shrink: 0; margin-bottom: 2px;';
  var NOTA = 'font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.25rem;';

  function nuevoConductor() {
    return { tipo_doc: '1', num_doc: '', nombres: '', apellidos: '', licencia: '' };
  }

  App.NewDispatchGuide = class NewDispatchGuide {
    constructor() {
      this.tipo = '09';
      this.form = {
        serie: 'T001',
        fecha_emision: App.todayISO(),
        fecha_traslado: App.todayISO(),
        fecha_entrega_transportista: App.todayISO(),
        observacion: '',
        cod_traslado: '01',
        mod_traslado: '02',
        vehiculo_m1l: false,
        peso_total: '',
        und_peso_total: 'KGM',
        num_bultos: '',
        partida_ubigeo: '',
        partida_direccion: '',
        partida_ruc: '',
        partida_cod_local: '0000',
        llegada_ubigeo: '',
        llegada_direccion: '',
        llegada_ruc: '',
        llegada_cod_local: '',
        transportista_num_doc: '',
        transportista_razon_social: '',
        transportista_mtc: '',
        enviar_automatico: true,
        // GRT
        remitente_num_doc: '',
        remitente_razon_social: '',
        doc_rel_tipo: '09',
        doc_rel_numero: '',
        doc_rel_ruc: '',
        subcontratado: false,
        sub_num_doc: '',
        sub_razon_social: '',
        pagador: 'remitente',
        pagador_tipo_doc: '6',
        pagador_num_doc: '',
        pagador_razon_social: '',
      };
      this.vehiculo = { placa: '', nro_circulacion: '' };
      this.secundarios = [];
      this.conductores = [nuevoConductor()];
      this.destinatario = null;
      this.items = [];
      this.sending = false;
      this.pdfFormat = 'ticket-80';
      this.container = null;
    }

    render(container) {
      this.container = container;
      this._rerender();
    }

    _rerender() {
      this._renderHTML();
      this._bind();
    }

    _esGRT() { return this.tipo === '31'; }
    _esPrivado() { return !this._esGRT() && this.form.mod_traslado === '02'; }
    _requiereVehiculo() { return this._esGRT() || (this._esPrivado() && !this.form.vehiculo_m1l); }

    // ─── Bloques ───────────────────────────────────────────────
    _input(id, valor, attrs) {
      return '<input id="' + id + '" class="input' + (attrs && attrs.mono ? ' font-mono' : '') + '" value="' + App.escapeHtml(valor == null ? '' : String(valor)) + '"'
        + (attrs && attrs.max ? ' maxlength="' + attrs.max + '"' : '')
        + (attrs && attrs.ph ? ' placeholder="' + App.escapeHtml(attrs.ph) + '"' : '')
        + (attrs && attrs.type ? ' type="' + attrs.type + '"' : '')
        + ' />';
    }

    _campo(label, html, ayuda) {
      return '<div><label class="label">' + label + '</label>' + html + (ayuda ? '<p style="' + NOTA + '">' + ayuda + '</p>' : '') + '</div>';
    }

    _remitenteHTML() {
      var f = this.form;
      return '<div class="card">'
        + '<h2 class="section-title">Remitente <span style="font-size: 0.75rem; font-weight: 400; color: rgb(148 163 184);">(dueño de la mercadería)</span></h2>'
        + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-2">'
          + this._campo('RUC', '<div style="display: flex; gap: 0.5rem;">' + this._input('g-rem-ruc', f.remitente_num_doc, { mono: true, max: 11 })
            + '<button type="button" id="g-rem-buscar" class="btn-secondary" title="Buscar en SUNAT"><i data-lucide="search" class="w-4 h-4"></i></button></div>')
          + this._campo('Razón social', this._input('g-rem-rs', f.remitente_razon_social))
        + '</div></div>'
        + '<div class="card">'
        + '<h2 class="section-title">Documento relacionado</h2>'
        + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-3">'
          + this._campo('Tipo (Cat. 61)', '<select id="g-rel-tipo" class="input js-select" data-search="true">' + App.catalogoOptionsHTML(DOCS_RELACIONADOS, f.doc_rel_tipo) + '</select>')
          + this._campo('Número', this._input('g-rel-num', f.doc_rel_numero, { mono: true, ph: f.doc_rel_tipo === '50' ? '118-2026-10-123456' : 'T001-1' }))
          + this._campo('RUC del emisor', this._input('g-rel-ruc', f.doc_rel_ruc, { mono: true, max: 11, ph: 'Vacío si es DAM/DS' }))
        + '</div>'
        + '<p style="' + NOTA + '">La guía o comprobante del remitente que sustenta el traslado. Para importación/exportación usa DAM (50) o DS (52).</p>'
        + '</div>';
    }

    _trasladoHTML() {
      var f = this.form;
      var esGRT = this._esGRT();
      var entreLocales = f.cod_traslado === '04';
      return '<div class="card">'
        + '<h2 class="section-title">Traslado</h2>'
        + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem; margin-bottom: 1rem;" class="form-grid-2">'
          + (esGRT
            ? '<div><label class="label">Modalidad</label><input class="input" value="01 - Transporte público (GRT)" disabled /></div>'
            : this._campo('Modalidad (Cat. 18)', '<select id="g-mod-traslado" class="input js-select">'
                + '<option value="02"' + (f.mod_traslado === '02' ? ' selected' : '') + '>02 - Transporte privado (vehículo propio)</option>'
                + '<option value="01"' + (f.mod_traslado === '01' ? ' selected' : '') + '>01 - Transporte público (transportista)</option>'
              + '</select>'))
          + '<div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem;">'
            + this._campo('Peso bruto', '<input id="g-peso" type="number" min="0.001" step="any" class="input text-right" value="' + App.escapeHtml(String(f.peso_total)) + '" />')
            + this._campo('Unidad', '<select id="g-peso-unidad" class="input js-select">'
                + '<option value="KGM"' + (f.und_peso_total === 'KGM' ? ' selected' : '') + '>KGM</option>'
                + '<option value="TNE"' + (f.und_peso_total === 'TNE' ? ' selected' : '') + '>TNE</option>'
              + '</select>')
            + this._campo('Bultos', '<input id="g-bultos" type="number" min="0" step="1" class="input text-right" value="' + App.escapeHtml(String(f.num_bultos)) + '" />')
          + '</div>'
        + '</div>'
        + (this._esPrivado()
          ? '<label style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; cursor: pointer; font-size: 0.875rem;">'
              + '<input type="checkbox" id="g-m1l"' + (f.vehiculo_m1l ? ' checked' : '') + ' /> '
              + 'Traslado en vehículo menor categoría M1 o L (moto, auto) - no requiere placa ni conductor</label>'
          : '')
        + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-2">'
          + '<div style="display: flex; flex-direction: column; gap: 0.5rem;">'
            + '<div style="font-weight: 700; font-size: 0.8125rem; color: rgb(30 41 59);"><i data-lucide="map-pin" class="w-4 h-4" style="display: inline;"></i> Punto de partida</div>'
            + this._campo('Ubigeo (6 dígitos)', this._input('g-partida-ubigeo', f.partida_ubigeo, { mono: true, max: 6, ph: '150101' }))
            + this._campo('Dirección', this._input('g-partida-dir', f.partida_direccion, { ph: 'AV. ITALIA 123, RIMAC' }))
            + (entreLocales
              ? '<div style="display: grid; grid-template-columns: 2fr 1fr; gap: 0.5rem;">'
                  + this._campo('RUC', this._input('g-partida-ruc', f.partida_ruc, { mono: true, max: 11 }))
                  + this._campo('Cód. local', this._input('g-partida-local', f.partida_cod_local, { mono: true, max: 4, ph: '0000' }))
                + '</div>'
              : '')
          + '</div>'
          + '<div style="display: flex; flex-direction: column; gap: 0.5rem;">'
            + '<div style="font-weight: 700; font-size: 0.8125rem; color: rgb(30 41 59);"><i data-lucide="flag" class="w-4 h-4" style="display: inline;"></i> Punto de llegada</div>'
            + this._campo('Ubigeo (6 dígitos)', this._input('g-llegada-ubigeo', f.llegada_ubigeo, { mono: true, max: 6, ph: '150101' }))
            + this._campo('Dirección', this._input('g-llegada-dir', f.llegada_direccion, { ph: 'AV. LIMA 456, CERCADO' }))
            + (entreLocales
              ? '<div style="display: grid; grid-template-columns: 2fr 1fr; gap: 0.5rem;">'
                  + this._campo('RUC', this._input('g-llegada-ruc', f.llegada_ruc, { mono: true, max: 11 }))
                  + this._campo('Cód. local', this._input('g-llegada-local', f.llegada_cod_local, { mono: true, max: 4, ph: '0001' }))
                + '</div>'
              : '')
          + '</div>'
        + '</div>'
        + (entreLocales ? '<p style="' + NOTA + '">Entre establecimientos: RUC de tu empresa y el código de cada local (anexo SUNAT).</p>' : '')
        + '</div>';
    }

    _transportistaHTML() {
      var f = this.form;
      return '<div class="card">'
        + '<h2 class="section-title"><i data-lucide="truck" class="w-5 h-5"></i> Transportista (transporte público)</h2>'
        + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-2">'
          + this._campo('RUC transportista', '<div style="display: flex; gap: 0.5rem;">' + this._input('g-trans-ruc', f.transportista_num_doc, { mono: true, max: 11 })
            + '<button type="button" id="g-trans-buscar" class="btn-secondary" title="Buscar en SUNAT"><i data-lucide="search" class="w-4 h-4"></i></button></div>')
          + this._campo('Razón social', this._input('g-trans-rs', f.transportista_razon_social))
          + this._campo('N° registro MTC', this._input('g-trans-mtc', f.transportista_mtc, { mono: true, max: 20, ph: 'Opcional' }))
          + this._campo('Entrega al transportista', '<input id="g-fecha-entrega" type="date" class="input" value="' + App.escapeHtml(f.fecha_entrega_transportista) + '" />')
        + '</div></div>';
    }

    _vehiculosHTML() {
      var esGRT = this._esGRT();
      var self = this;
      var sec = this.secundarios.map(function (v, i) {
        return '<div style="display: flex; gap: 0.5rem; align-items: flex-end; margin-top: 0.5rem;">'
          + '<div style="flex: 1;"><label class="label">Placa secundaria ' + (i + 1) + '</label>'
            + '<input data-sec="' + i + '" data-f="placa" class="input font-mono" maxlength="8" value="' + App.escapeHtml(v.placa) + '" placeholder="XYZ789" /></div>'
          + (esGRT ? '<div style="flex: 1;"><label class="label">TUCE / Cert. habilitación</label>'
              + '<input data-sec="' + i + '" data-f="nro_circulacion" class="input font-mono" maxlength="15" value="' + App.escapeHtml(v.nro_circulacion || '') + '" /></div>' : '')
          + '<button type="button" data-sec-del="' + i + '" style="' + BTN_X + '"><i data-lucide="x" class="w-4 h-4"></i></button>'
        + '</div>';
      }).join('');

      var cond = this.conductores.map(function (c, i) {
        return '<div style="padding: 0.75rem; border-radius: 0.75rem; margin-top: 0.75rem;">'
          + '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">'
            + '<span style="font-size: 0.8125rem; font-weight: 700; color: rgb(30 41 59);">Conductor ' + (i === 0 ? 'principal' : 'secundario ' + i) + '</span>'
            + (i > 0 ? '<button type="button" data-cond-del="' + i + '" style="' + BTN_X + '"><i data-lucide="x" class="w-4 h-4"></i></button>' : '')
          + '</div>'
          + '<div style="display: grid; grid-template-columns: 1fr; gap: 0.75rem;" class="form-grid-3">'
            + self._campo('Tipo doc.', '<select data-cond="' + i + '" data-f="tipo_doc" class="input">' + App.catalogoOptionsHTML(TIPOS_DOC_CONDUCTOR, c.tipo_doc, false) + '</select>')
            + self._campo('N° documento', '<input data-cond="' + i + '" data-f="num_doc" class="input font-mono" maxlength="12" value="' + App.escapeHtml(c.num_doc) + '" />')
            + self._campo('Licencia', '<input data-cond="' + i + '" data-f="licencia" class="input font-mono" maxlength="10" value="' + App.escapeHtml(c.licencia) + '" placeholder="Q12345678" />')
            + self._campo('Nombres', '<input data-cond="' + i + '" data-f="nombres" class="input" value="' + App.escapeHtml(c.nombres) + '" />')
            + self._campo('Apellidos', '<input data-cond="' + i + '" data-f="apellidos" class="input" value="' + App.escapeHtml(c.apellidos) + '" />')
          + '</div>'
        + '</div>';
      }).join('');

      return '<div class="card">'
        + '<h2 class="section-title"><i data-lucide="car" class="w-5 h-5"></i> Vehículo y conductores</h2>'
        + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-2">'
          + this._campo('Placa principal', this._input('g-placa', this.vehiculo.placa, { mono: true, max: 8, ph: 'ABC123' }), 'Sin guiones.')
          + (esGRT ? this._campo('TUCE / Cert. habilitación vehicular', this._input('g-circulacion', this.vehiculo.nro_circulacion, { mono: true, max: 15, ph: 'ABC321981R' })) : '')
        + '</div>'
        + sec
        + '<button type="button" id="g-sec-add" class="btn-secondary" style="margin-top: 0.75rem; font-size: 0.8125rem;"><i data-lucide="plus" class="w-4 h-4"></i> Vehículo secundario (acoplado)</button>'
        + cond
        + '<button type="button" id="g-cond-add" class="btn-secondary" style="margin-top: 0.75rem; font-size: 0.8125rem;"><i data-lucide="plus" class="w-4 h-4"></i> Otro conductor</button>'
        + '</div>';
    }

    _fleteHTML() {
      var f = this.form;
      return '<div class="card">'
        + '<h2 class="section-title">Subcontratación y flete</h2>'
        + '<label style="display: flex; align-items: center; gap: 0.5rem; cursor: pointer; font-size: 0.875rem;">'
          + '<input type="checkbox" id="g-sub"' + (f.subcontratado ? ' checked' : '') + ' /> Subcontraté este servicio a otro transportista</label>'
        + (f.subcontratado
          ? '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem; margin-top: 0.75rem;" class="form-grid-2">'
              + this._campo('RUC subcontratado', this._input('g-sub-ruc', f.sub_num_doc, { mono: true, max: 11 }))
              + this._campo('Razón social', this._input('g-sub-rs', f.sub_razon_social))
            + '</div>'
          : '')
        + '<div style="margin-top: 1rem; display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-2">'
          + this._campo('¿Quién paga el flete?', '<select id="g-pagador" class="input js-select">' + App.catalogoOptionsHTML(PAGADOR_FLETE, f.pagador, false) + '</select>')
        + '</div>'
        + (f.pagador === 'tercero'
          ? '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem; margin-top: 0.75rem;" class="form-grid-3">'
              + this._campo('Tipo doc.', '<select id="g-pag-tipo" class="input"><option value="6"' + (f.pagador_tipo_doc === '6' ? ' selected' : '') + '>RUC</option><option value="1"' + (f.pagador_tipo_doc === '1' ? ' selected' : '') + '>DNI</option></select>')
              + this._campo('N° documento', this._input('g-pag-num', f.pagador_num_doc, { mono: true, max: 11 }))
              + this._campo('Razón social', this._input('g-pag-rs', f.pagador_razon_social))
            + '</div>'
          : '')
        + '</div>';
    }

    _itemsTableHTML() {
      if (this.items.length === 0) {
        return '<div style="text-align: center; padding: 2rem 0; color: rgb(148 163 184); background: rgb(248 250 252); border-radius: 0.5rem;">Sin productos</div>';
      }
      var rows = this.items.map(function (it, idx) {
        return '<tr>'
          + '<td><input class="input-inline" data-gitem="' + idx + '" data-f="descripcion" value="' + App.escapeHtml(it.descripcion) + '" />'
            + (it.codigo ? '<div class="text-xs font-semibold" style="padding: 0 0.5rem; color: rgb(148 163 184);">' + App.escapeHtml(it.codigo) + '</div>' : '') + '</td>'
          + '<td>' + App.sunatUnitsSelectHTML(it.unidad, idx).replace('data-field="unidad" data-idx', 'data-f="unidad" data-gitem') + '</td>'
          + '<td><input type="number" min="0" step="any" class="input-inline text-right" data-gitem="' + idx + '" data-f="cantidad" value="' + App.escapeHtml(it.cantidad) + '" /></td>'
          + '<td><button type="button" data-gitem-remove="' + idx + '" style="color: rgb(239 68 68); background: transparent; border: none; cursor: pointer;">'
          + '<i data-lucide="x" class="w-4 h-4"></i></button></td>'
          + '</tr>';
      }).join('');

      return '<div class="table-wrap">'
        + '<table class="table-std" style="min-width: 520px;">'
          + '<thead><tr><th>Descripción</th><th style="width: 8rem;">Und</th>'
          + '<th style="width: 7rem; text-align: right;">Cantidad</th><th style="width: 3rem;"></th></tr></thead>'
          + '<tbody>' + rows + '</tbody>'
        + '</table>'
        + '</div>';
    }

    _renderHTML() {
      var f = this.form;
      var esGRT = this._esGRT();

      this.container.innerHTML = ''
        + '<div>'
          + '<h1 class="page-title"><i data-lucide="truck" class="w-7 h-7"></i> Nueva Guía de Remisión</h1>'
          + '<form id="g-form" style="display: flex; flex-direction: column; gap: 1.5rem;">'
            + '<div class="card">'
              + '<h2 class="section-title">Tipo de guía</h2>'
              + '<div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">'
                + '<button type="button" data-tipo-guia="09" class="' + (esGRT ? 'btn-secondary' : 'btn-primary') + '"><i data-lucide="package" class="w-4 h-4"></i> 09 - Remitente</button>'
                + '<button type="button" data-tipo-guia="31" class="' + (esGRT ? 'btn-primary' : 'btn-secondary') + '"><i data-lucide="truck" class="w-4 h-4"></i> 31 - Transportista</button>'
              + '</div>'
              + '<p style="' + NOTA + '">' + (esGRT
                ? 'La emite la empresa de transporte por el servicio que presta a un remitente.'
                : 'La emite el dueño de la mercadería (venta, compra, traslado entre locales…).') + '</p>'
            + '</div>'

            + '<div class="card">'
              + '<h2 class="section-title">Datos de la guía</h2>'
              + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-4">'
                + this._campo('Serie', this._input('g-serie', f.serie, { mono: true, max: 4 }))
                + this._campo('Fecha emisión', '<input id="g-fecha-emision" type="date" class="input" value="' + App.escapeHtml(f.fecha_emision) + '" />')
                + this._campo('Fecha inicio traslado', '<input id="g-fecha-traslado" type="date" class="input" value="' + App.escapeHtml(f.fecha_traslado) + '" />')
                + this._campo('Motivo (Cat. 20)', '<select id="g-cod-traslado" class="input js-select" data-search="true" data-search-placeholder="Buscar motivo...">' + App.catalogoOptionsHTML(MOTIVOS_TRASLADO, f.cod_traslado) + '</select>')
              + '</div>'
            + '</div>'

            + (esGRT ? this._remitenteHTML() : '')

            + '<div class="card">'
              + '<h2 class="section-title">Destinatario</h2>'
              + '<div id="g-dest-selector">' + App.clientSelectorHTML(this.destinatario, 'Seleccionar destinatario (RUC o DNI)...') + '</div>'
            + '</div>'

            + this._trasladoHTML()
            + (!esGRT && f.mod_traslado === '01' ? this._transportistaHTML() : '')
            + (this._requiereVehiculo() ? this._vehiculosHTML() : '')
            + (esGRT ? this._fleteHTML() : '')

            + '<div class="card">'
              + '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">'
                + '<h2 class="section-title" style="margin-bottom: 0;">Bienes a trasladar</h2>'
                + '<button type="button" id="g-add-prod" class="btn-primary text-sm"><i data-lucide="plus" class="w-4 h-4"></i> Agregar</button>'
              + '</div>'
              + '<div id="g-items">' + this._itemsTableHTML() + '</div>'
            + '</div>'
            + '<div class="card"><label class="label">Observaciones</label>'
              + '<textarea id="g-obs" class="input" rows="2">' + App.escapeHtml(f.observacion) + '</textarea>'
            + '</div>'
            + App.envioHTML('g-envio', f.enviar_automatico)
            + '<div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">'
              + App.pdfFormatPickerHTML(this.pdfFormat)
              + '<button type="submit" class="btn-primary" ' + (this.sending ? 'disabled' : '') + '>'
                + (this.sending
                  ? '<i data-lucide="loader-2" class="w-4 h-4 icon-spin"></i> Emitiendo...'
                  : '<i data-lucide="check" class="w-4 h-4"></i> Emitir Guía ' + (esGRT ? 'Transportista' : 'Remitente'))
              + '</button>'
            + '</div>'
          + '</form>'
          + '<style>'
            + '@media (min-width: 640px) { .form-grid-2, .form-grid-4 { grid-template-columns: repeat(2, 1fr) !important; } .form-grid-3 { grid-template-columns: repeat(3, 1fr) !important; } }'
            + '@media (min-width: 768px) { .form-grid-4 { grid-template-columns: repeat(4, 1fr) !important; } }'
          + '</style>'
        + '</div>';

      App.refreshIcons();
    }

    // ─── Eventos ───────────────────────────────────────────────
    _bind() {
      var self = this;
      var c = this.container;
      var f = this.form;

      function set(id, field, transform) {
        var el = c.querySelector(id);
        if (!el) return;
        el.addEventListener('input', function (e) {
          var v = transform ? transform(e.target.value) : e.target.value;
          f[field] = v;
          if (v !== e.target.value) e.target.value = v;
        });
      }
      var upper = function (v) { return v.toUpperCase(); };
      var digits = function (v) { return v.replace(/\D/g, ''); };
      var placa = function (v) { return v.toUpperCase().replace(/[^A-Z0-9]/g, ''); };

      set('#g-serie', 'serie', upper);
      set('#g-fecha-emision', 'fecha_emision');
      set('#g-fecha-traslado', 'fecha_traslado');
      set('#g-fecha-entrega', 'fecha_entrega_transportista');
      set('#g-peso', 'peso_total');
      set('#g-bultos', 'num_bultos');
      set('#g-partida-ubigeo', 'partida_ubigeo', digits);
      set('#g-partida-dir', 'partida_direccion');
      set('#g-partida-ruc', 'partida_ruc', digits);
      set('#g-partida-local', 'partida_cod_local', digits);
      set('#g-llegada-ubigeo', 'llegada_ubigeo', digits);
      set('#g-llegada-dir', 'llegada_direccion');
      set('#g-llegada-ruc', 'llegada_ruc', digits);
      set('#g-llegada-local', 'llegada_cod_local', digits);
      set('#g-trans-ruc', 'transportista_num_doc', digits);
      set('#g-trans-rs', 'transportista_razon_social');
      set('#g-trans-mtc', 'transportista_mtc', upper);
      set('#g-rem-ruc', 'remitente_num_doc', digits);
      set('#g-rem-rs', 'remitente_razon_social');
      set('#g-rel-num', 'doc_rel_numero', upper);
      set('#g-rel-ruc', 'doc_rel_ruc', digits);
      set('#g-sub-ruc', 'sub_num_doc', digits);
      set('#g-sub-rs', 'sub_razon_social');
      set('#g-pag-num', 'pagador_num_doc', digits);
      set('#g-pag-rs', 'pagador_razon_social');
      set('#g-obs', 'observacion');

      var placaEl = c.querySelector('#g-placa');
      if (placaEl) placaEl.addEventListener('input', function (e) { self.vehiculo.placa = placa(e.target.value); e.target.value = self.vehiculo.placa; });
      var circEl = c.querySelector('#g-circulacion');
      if (circEl) circEl.addEventListener('input', function (e) { self.vehiculo.nro_circulacion = upper(e.target.value); e.target.value = self.vehiculo.nro_circulacion; });

      c.querySelectorAll('[data-tipo-guia]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var nuevo = btn.dataset.tipoGuia;
          if (nuevo === self.tipo) return;
          if (f.serie === (self.tipo === '31' ? 'V001' : 'T001')) f.serie = nuevo === '31' ? 'V001' : 'T001';
          self.tipo = nuevo;
          self._rerender();
        });
      });

      function onChangeRerender(id, field) {
        var el = c.querySelector(id);
        if (el) el.addEventListener('change', function (e) { f[field] = e.target.value; self._rerender(); });
      }
      onChangeRerender('#g-cod-traslado', 'cod_traslado');
      onChangeRerender('#g-mod-traslado', 'mod_traslado');
      onChangeRerender('#g-pagador', 'pagador');
      onChangeRerender('#g-rel-tipo', 'doc_rel_tipo');
      var pagTipo = c.querySelector('#g-pag-tipo');
      if (pagTipo) pagTipo.addEventListener('change', function (e) { f.pagador_tipo_doc = e.target.value; });
      var und = c.querySelector('#g-peso-unidad');
      if (und) und.addEventListener('change', function (e) { f.und_peso_total = e.target.value; });

      var m1l = c.querySelector('#g-m1l');
      if (m1l) m1l.addEventListener('change', function (e) { f.vehiculo_m1l = e.target.checked; self._rerender(); });
      var sub = c.querySelector('#g-sub');
      if (sub) sub.addEventListener('change', function (e) {
        f.subcontratado = e.target.checked;
        if (!f.subcontratado && f.pagador === 'subcontratador') f.pagador = 'remitente';
        self._rerender();
      });
      c.querySelector('#g-envio').addEventListener('change', function (e) { f.enviar_automatico = e.target.checked; });

      this._bindBuscar('#g-rem-buscar', 'remitente_num_doc', 'remitente_razon_social');
      this._bindBuscar('#g-trans-buscar', 'transportista_num_doc', 'transportista_razon_social');

      // Vehículos secundarios y conductores
      var secAdd = c.querySelector('#g-sec-add');
      if (secAdd) secAdd.addEventListener('click', function () { self.secundarios.push({ placa: '', nro_circulacion: '' }); self._rerender(); });
      c.querySelectorAll('[data-sec]').forEach(function (el) {
        el.addEventListener('input', function () {
          var v = el.dataset.f === 'placa' ? placa(el.value) : upper(el.value);
          self.secundarios[parseInt(el.dataset.sec, 10)][el.dataset.f] = v;
          el.value = v;
        });
      });
      c.querySelectorAll('[data-sec-del]').forEach(function (btn) {
        btn.addEventListener('click', function () { self.secundarios.splice(parseInt(btn.dataset.secDel, 10), 1); self._rerender(); });
      });
      var condAdd = c.querySelector('#g-cond-add');
      if (condAdd) condAdd.addEventListener('click', function () { self.conductores.push(nuevoConductor()); self._rerender(); });
      c.querySelectorAll('[data-cond]').forEach(function (el) {
        var h = function () {
          var v = el.value;
          if (el.dataset.f === 'licencia') { v = upper(v); el.value = v; }
          self.conductores[parseInt(el.dataset.cond, 10)][el.dataset.f] = v;
        };
        el.addEventListener('input', h);
        el.addEventListener('change', h);
      });
      c.querySelectorAll('[data-cond-del]').forEach(function (btn) {
        btn.addEventListener('click', function () { self.conductores.splice(parseInt(btn.dataset.condDel, 10), 1); self._rerender(); });
      });

      c.querySelector('#g-add-prod').addEventListener('click', function () { self._openProductPicker(); });
      App.bindClientSelector(c.querySelector('#g-dest-selector'), {
        onSelect: function (cl) { self.destinatario = cl; self._rerender(); },
        onClear: function () { self.destinatario = null; self._rerender(); },
      });

      this._bindItems();
      App.bindPdfFormatPicker(c, function () { return self.pdfFormat; }, function (v) { self.pdfFormat = v; });
      c.querySelector('#g-form').addEventListener('submit', function (e) {
        e.preventDefault();
        self._submit();
      });
    }

    _bindBuscar(btnId, campoNum, campoNombre) {
      var self = this;
      var btn = this.container.querySelector(btnId);
      if (!btn) return;
      btn.addEventListener('click', async function () {
        var ruc = self.form[campoNum];
        if (!/^\d{11}$/.test(ruc)) { alert('Ingresa un RUC de 11 dígitos.'); return; }
        btn.disabled = true;
        try {
          var res = await App.api.buscarDocumento('6', ruc);
          self.form[campoNombre] = res.data.razon_social || '';
          self._rerender();
        } catch (e) {
          alert(e.message);
          btn.disabled = false;
        }
      });
    }

    _bindItems() {
      var self = this;
      this.container.querySelectorAll('[data-gitem]').forEach(function (el) {
        var h = function () { self.items[parseInt(el.dataset.gitem, 10)][el.dataset.f] = el.value; };
        el.addEventListener('input', h);
        el.addEventListener('change', h);
      });
      this.container.querySelectorAll('[data-gitem-remove]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var idx = parseInt(btn.dataset.gitemRemove, 10);
          self.items = self.items.filter(function (_, i) { return i !== idx; });
          self._refreshItems();
        });
      });
    }

    _refreshItems() {
      this.container.querySelector('#g-items').innerHTML = this._itemsTableHTML();
      App.refreshIcons();
      this._bindItems();
    }

    _openProductPicker() {
      var self = this;
      new App.ProductPicker({
        onSelect: function (p) {
          self.items.push({ codigo: p.codigo, descripcion: p.descripcion, cantidad: 1, unidad: p.unidad || 'NIU' });
          self._refreshItems();
        },
      }).render(document.body);
    }

    // ─── Validación y payload ──────────────────────────────────
    _validar() {
      var f = this.form;
      var esGRT = this._esGRT();
      if (!/^[A-Z0-9]{4}$/.test(f.serie)) return 'La serie debe tener 4 caracteres (' + (esGRT ? 'V001' : 'T001') + ').';
      if (!f.fecha_traslado) return 'Indica la fecha de inicio del traslado.';
      if (f.fecha_traslado < f.fecha_emision) return 'El traslado no puede empezar antes de la fecha de emisión.';
      if (esGRT) {
        if (!/^\d{11}$/.test(f.remitente_num_doc) || !f.remitente_razon_social.trim()) return 'Completa RUC y razón social del remitente.';
        if (!f.doc_rel_numero.trim()) return 'Indica el documento relacionado (guía o comprobante del remitente).';
      }
      if (!this.destinatario) return 'Selecciona el destinatario.';
      if (!(parseFloat(f.peso_total) > 0)) return 'Indica el peso bruto total.';
      if (!/^\d{6}$/.test(f.partida_ubigeo) || !/^\d{6}$/.test(f.llegada_ubigeo)) return 'Los ubigeos de partida y llegada deben tener 6 dígitos.';
      if (!f.partida_direccion.trim() || !f.llegada_direccion.trim()) return 'Completa las direcciones de partida y llegada.';
      if (f.cod_traslado === '04') {
        if (!/^\d{11}$/.test(f.partida_ruc) || !/^\d{11}$/.test(f.llegada_ruc)) return 'En traslado entre establecimientos indica el RUC de partida y de llegada.';
        if (!/^\d{4}$/.test(f.partida_cod_local) || !/^\d{4}$/.test(f.llegada_cod_local)) return 'Los códigos de local deben tener 4 dígitos (ej. 0000).';
      }
      if (!esGRT && f.mod_traslado === '01') {
        if (!/^\d{11}$/.test(f.transportista_num_doc) || !f.transportista_razon_social.trim()) return 'Completa RUC y razón social del transportista.';
      }
      if (this._requiereVehiculo()) {
        if (!/^[A-Z0-9]{6,8}$/.test(this.vehiculo.placa)) return 'Ingresa la placa del vehículo (6 a 8 caracteres, sin guiones).';
        for (var s = 0; s < this.secundarios.length; s++) {
          if (!/^[A-Z0-9]{6,8}$/.test(this.secundarios[s].placa)) return 'Revisa la placa del vehículo secundario ' + (s + 1) + '.';
        }
        for (var i = 0; i < this.conductores.length; i++) {
          var c = this.conductores[i];
          if (!c.num_doc || !c.nombres.trim() || !c.apellidos.trim() || !c.licencia.trim()) return 'Completa los datos del conductor ' + (i + 1) + '.';
          if (c.tipo_doc === '1' && !/^\d{8}$/.test(c.num_doc)) return 'El DNI del conductor ' + (i + 1) + ' debe tener 8 dígitos.';
        }
      }
      if (esGRT) {
        if (f.subcontratado && (!/^\d{11}$/.test(f.sub_num_doc) || !f.sub_razon_social.trim())) return 'Completa los datos del transportista subcontratado.';
        if (f.pagador === 'tercero' && (!f.pagador_num_doc || !f.pagador_razon_social.trim())) return 'Completa los datos del tercero que paga el flete.';
        if (f.pagador === 'subcontratador' && !f.subcontratado) return 'Marca la subcontratación para que el subcontratador pague el flete.';
      }
      if (this.items.length === 0) return 'Agrega al menos un bien a trasladar.';
      for (var j = 0; j < this.items.length; j++) {
        if (!String(this.items[j].descripcion || '').trim() || !(parseFloat(this.items[j].cantidad) > 0)) return 'Revisa descripción y cantidad del bien ' + (j + 1) + '.';
      }
      return null;
    }

    _conductoresPayload(conTipo) {
      return this.conductores.map(function (c, i) {
        var out = { tipo_doc: c.tipo_doc, num_doc: c.num_doc, nombres: c.nombres.trim(), apellidos: c.apellidos.trim(), licencia: c.licencia.trim() };
        if (conTipo) out = Object.assign({ tipo: i === 0 ? 'Principal' : 'Secundario' }, out);
        return out;
      });
    }

    _payload() {
      var f = this.form;
      var esGRT = this._esGRT();
      var payload = {
        serie: f.serie,
        fecha_emision: f.fecha_emision,
        destinatario: {
          tipo_doc: this.destinatario.tipo_doc,
          num_doc: this.destinatario.num_doc,
          razon_social: this.destinatario.razon_social,
        },
        cod_traslado: f.cod_traslado,
        mod_traslado: esGRT ? '01' : f.mod_traslado,
        fecha_traslado: f.fecha_traslado,
        peso_total: parseFloat(f.peso_total),
        und_peso_total: f.und_peso_total,
        partida_ubigeo: f.partida_ubigeo,
        partida_direccion: f.partida_direccion.trim(),
        llegada_ubigeo: f.llegada_ubigeo,
        llegada_direccion: f.llegada_direccion.trim(),
        items: this.items.map(function (it) {
          var out = { descripcion: it.descripcion, cantidad: parseFloat(it.cantidad), unidad: it.unidad || 'NIU' };
          if (it.codigo) out.codigo = it.codigo;
          return out;
        }),
      };
      if (parseInt(f.num_bultos, 10) > 0) payload.num_bultos = parseInt(f.num_bultos, 10);
      if (f.observacion.trim()) payload.observacion = f.observacion.trim();
      if (f.cod_traslado === '04') {
        payload.partida_ruc = f.partida_ruc;
        payload.partida_cod_local = f.partida_cod_local;
        payload.llegada_ruc = f.llegada_ruc;
        payload.llegada_cod_local = f.llegada_cod_local;
      }

      var vehiculo = null;
      if (this._requiereVehiculo()) {
        vehiculo = { placa: this.vehiculo.placa };
        if (esGRT && this.vehiculo.nro_circulacion) vehiculo.nro_circulacion = this.vehiculo.nro_circulacion;
        if (this.secundarios.length) {
          vehiculo.secundarios = this.secundarios.map(function (v) {
            var s = { placa: v.placa };
            if (esGRT && v.nro_circulacion) s.nro_circulacion = v.nro_circulacion;
            return s;
          });
        }
      }

      if (esGRT) {
        payload.remitente = { tipo_doc: '6', num_doc: f.remitente_num_doc, razon_social: f.remitente_razon_social.trim() };
        payload.doc_relacionado = { tipo_codigo: f.doc_rel_tipo, numero: f.doc_rel_numero.trim() };
        if (f.doc_rel_ruc) payload.doc_relacionado.ruc_emisor = f.doc_rel_ruc;
        payload.vehiculo = vehiculo;
        payload.conductor = this._conductoresPayload(false);
        if (f.subcontratado) payload.datos_subcontratador = { tipo_doc: '6', num_doc: f.sub_num_doc, razon_social: f.sub_razon_social.trim() };
        if (f.pagador === 'tercero') {
          payload.datos_pagador_flete = { tipo: 'tercero', tipo_doc: f.pagador_tipo_doc, num_doc: f.pagador_num_doc, razon_social: f.pagador_razon_social.trim() };
        } else if (f.pagador !== 'remitente' || f.subcontratado) {
          payload.datos_pagador_flete = { tipo: f.pagador };
        }
      } else if (f.mod_traslado === '01') {
        payload.fecha_de_entrega_al_transportista = f.fecha_entrega_transportista || f.fecha_traslado;
        payload.transportista = { tipo_doc: '6', num_doc: f.transportista_num_doc, razon_social: f.transportista_razon_social.trim() };
        if (f.transportista_mtc) payload.transportista.nro_mtc = f.transportista_mtc;
      } else if (f.vehiculo_m1l) {
        payload.indicadores = ['SUNAT_Envio_IndicadorTrasladoVehiculoM1L'];
      } else {
        payload.vehiculo = vehiculo;
        var conds = this._conductoresPayload(true);
        if (conds.length === 1) payload.conductor = conds[0];
        else payload.conductores = conds;
      }

      if (!f.enviar_automatico) payload.enviar_automatico = false;
      return payload;
    }

    async _submit() {
      var error = this._validar();
      if (error) { alert(error); return; }

      var payload = this._payload();
      this.sending = true;
      this._rerender();

      try {
        var res = this._esGRT() ? await App.api.crearGuiaTransportista(payload) : await App.api.crearGuia(payload);
        this._showResponse(res, null);
        this.items = [];
      } catch (e) {
        this._showResponse(null, e);
      } finally {
        this.sending = false;
        this._rerender();
      }
    }

    _showResponse(response, error) {
      new App.ResponseModal({ response: response, error: error, tipo: 'guias-remision', pdfFormat: this.pdfFormat }).render(document.body);
    }
  };
})();
