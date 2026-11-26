var App = window.App || (window.App = {});

/**
 * Formulario común de Factura (01) y Boleta (03).
 *
 * Cubre los casos de la colección Postman de la API:
 *   tipo de operación (venta interna, exportación…), contado / crédito con
 *   cuotas, todas las afectaciones del IGV (gravado, exonerado, inafecto,
 *   exportación, gratuitas, IVAP), ISC, ICBPER, código de producto SUNAT,
 *   descuentos por línea y globales, anticipos, guías relacionadas,
 *   detracción, percepción y envío automático / manual / resumen diario.
 *
 * App.NewInvoice y App.NewBoleta solo cambian la configuración.
 */
(function () {
  var CLIENTE_ANONIMO = { tipo_doc: '0', num_doc: '99999999', razon_social: 'CLIENTES VARIOS' };

  var CONFIG = {
    '01': {
      p: 'f', titulo: 'Nueva Factura', icono: 'file-text', boton: 'Emitir Factura', serie: 'F001',
      tipoRespuesta: 'facturas', ref: 'Factura', crear: 'crearFactura',
      extras: ['detraccion', 'percepcion', 'anticipos', 'guias'],
      placeholderCliente: 'Seleccionar cliente (RUC)...',
    },
    '03': {
      p: 'b', titulo: 'Nueva Boleta', icono: 'receipt', boton: 'Emitir Boleta', serie: 'B001',
      tipoRespuesta: 'boletas', ref: 'Boleta', crear: 'crearBoleta',
      extras: ['anticipos', 'guias'],
      placeholderCliente: 'Seleccionar cliente (DNI o RUC)...',
    },
  };

  // Modos de envío de una boleta
  var ENVIO_BOLETA = [
    { cod: 'resumen', desc: 'Solo registrar - se envía en el Resumen Diario (recomendado)' },
    { cod: 'inmediato', desc: 'Enviar a SUNAT ahora (individual)' },
    { cod: 'manual', desc: 'Dejar pendiente - envío manual desde el listado' },
  ];

  App.ComprobanteVenta = class ComprobanteVenta {
    constructor(tipoDoc) {
      this.tipoDoc = tipoDoc;
      this.cfg = CONFIG[tipoDoc];
      this.form = {
        serie: this.cfg.serie,
        fecha_emision: App.todayISO(),
        fecha_vencimiento: '',
        tipo_operacion: '0101',
        tipo_moneda: 'PEN',
        forma_pago: 'Contado',
        observacion: '',
        enviar_automatico: true,
        modo_envio: 'resumen',
      };
      this.cliente = tipoDoc === '03' ? Object.assign({}, CLIENTE_ANONIMO) : null;
      this.items = [];
      this.cuotas = [];
      this.descuentosGlobales = [];
      this.sending = false;
      this.pdfFormat = 'ticket-80';
      this.container = null;

      var self = this;
      this.extras = new App.DocExtras({
        prefijo: this.cfg.p,
        tipoDoc: tipoDoc,
        getTotal: function () { return self._totales().total; },
        getMoneda: function () { return self.form.tipo_moneda; },
        onChange: function () { self._refreshResumen(); },
      });
    }

    render(container) {
      this.container = container;
      this._renderHTML();
      this._bind();
    }

    // ─── Totales estimados ─────────────────────────────────────
    _totales() {
      var t = App.calcItems(this.items, true);
      var tasa = App.getTasaIgv() / 100;
      var descAfecta = 0, descNoAfecta = 0;
      this.descuentosGlobales.forEach(function (d) {
        var m = parseFloat(d.monto) || 0;
        if (d.cod_tipo === '02') descAfecta += m; else descNoAfecta += m;
      });
      var anticipos = this.extras.anticipos.reduce(function (s, a) { return s + (parseFloat(a.monto) || 0); }, 0);
      var total = Math.max(0, t.total - descAfecta * (1 + tasa) - descNoAfecta - anticipos);
      return { items: t, descAfecta: descAfecta, descNoAfecta: descNoAfecta, anticipos: anticipos, total: App.round2(total) };
    }

    /** Lo que queda por cobrar en cuotas: total − detracción (si aplica). */
    _netoPendiente() {
      var total = this._totales().total;
      if (this.extras.detraccion.activo) total -= parseFloat(this.extras._montoDetraccion()) || 0;
      return App.round2(Math.max(0, total));
    }

    _resumenHTML() {
      var sim = App.simboloMoneda(this.form.tipo_moneda);
      var t = this._totales();
      var x = this.extras;
      function fila(label, v, estilo) {
        return '<div style="display: flex; justify-content: space-between; gap: 1rem; margin-bottom: 0.375rem;' + (estilo || '') + '">'
          + '<span>' + label + '</span><span style="font-weight: 600;">' + sim + ' ' + App.round2(v).toFixed(2) + '</span></div>';
      }
      var h = fila('Total ítems', t.items.total);
      if (t.descAfecta > 0) h += fila('Descuento global (afecta base, con IGV)', -t.descAfecta * (1 + App.getTasaIgv() / 100), ' color: rgb(234 88 12);');
      if (t.descNoAfecta > 0) h += fila('Descuento global (no afecta base)', -t.descNoAfecta, ' color: rgb(234 88 12);');
      if (t.anticipos > 0) h += fila('Anticipos aplicados', -t.anticipos, ' color: rgb(234 88 12);');
      h += '<div style="display: flex; justify-content: space-between; padding-top: 0.5rem; margin-top: 0.25rem; font-size: 1.125rem; font-weight: 800;">'
        + '<span>IMPORTE TOTAL</span><span style="color: rgb(37 99 235);">' + sim + ' ' + t.total.toFixed(2) + '</span></div>';
      if (x.detraccion.activo) {
        h += '<div style="margin-top: 0.5rem;">' + fila('Detracción ' + x.detraccion.porcentaje + '% (la deposita el cliente)', parseFloat(x._montoDetraccion()) || 0, ' color: rgb(100 116 139);')
          + fila('Neto a cobrar', this._netoPendiente(), ' font-weight: 700;') + '</div>';
      }
      if (x.percepcion.activo) {
        var mp = parseFloat(x._montoPercepcion()) || 0;
        h += '<div style="margin-top: 0.5rem;">' + fila('Percepción ' + x.percepcion.porcentaje + '%', mp, ' color: rgb(100 116 139);')
          + fila('Total a cobrar con percepción', t.total + mp, ' font-weight: 700;') + '</div>';
      }
      return '<div style="width: 100%; max-width: 24rem; margin-left: auto; font-size: 0.875rem; color: rgb(51 65 85);">' + h
        + '<p style="font-size: 0.75rem; color: rgb(148 163 184); margin-top: 0.5rem;">Montos estimados: la API calcula los totales oficiales al emitir.</p></div>';
    }

    _refreshResumen() {
      var el = this.container && this.container.querySelector('#' + this.cfg.p + '-resumen');
      if (el) el.innerHTML = this._resumenHTML();
      // detracción / percepción dependen del total
      if (this.extras.detraccion.activo && !this.extras.detraccion.montoManual) this.extras.refresh('detraccion');
      if (this.extras.percepcion.activo && !this.extras.percepcion.montoManual) this.extras.refresh('percepcion');
    }

    // ─── Render ────────────────────────────────────────────────
    _renderHTML() {
      var f = this.form;
      var p = this.cfg.p;
      var esFactura = this.tipoDoc === '01';
      var operaciones = esFactura ? App.CAT51_TIPO_OPERACION : App.CAT51_TIPO_OPERACION.filter(function (o) { return ['0101', '0113'].indexOf(o.cod) !== -1; });

      this.container.innerHTML = ''
        + '<div>'
          + '<h1 class="page-title"><i data-lucide="' + this.cfg.icono + '" class="w-7 h-7"></i> ' + this.cfg.titulo + '</h1>'
          + '<form id="' + p + '-form" style="display: flex; flex-direction: column; gap: 1.5rem;">'

            // Datos del documento
            + '<div class="card">'
              + '<h2 class="section-title">Datos del documento</h2>'
              + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-4">'
                + '<div><label class="label">Serie</label>'
                  + '<input id="' + p + '-serie" class="input font-mono" value="' + App.escapeHtml(f.serie) + '" maxlength="4" required /></div>'
                + '<div><label class="label">Fecha emisión</label>'
                  + '<input id="' + p + '-fecha" type="date" class="input" value="' + App.escapeHtml(f.fecha_emision) + '" required /></div>'
                + '<div><label class="label">Moneda</label>'
                  + '<select id="' + p + '-moneda" class="input js-select">'
                    + '<option value="PEN"' + (f.tipo_moneda === 'PEN' ? ' selected' : '') + '>PEN (Soles)</option>'
                    + '<option value="USD"' + (f.tipo_moneda === 'USD' ? ' selected' : '') + '>USD (Dólares)</option>'
                    + '<option value="EUR"' + (f.tipo_moneda === 'EUR' ? ' selected' : '') + '>EUR (Euros)</option>'
                  + '</select></div>'
                + '<div><label class="label">Forma de pago</label>'
                  + '<select id="' + p + '-pago" class="input js-select">'
                    + '<option value="Contado"' + (f.forma_pago === 'Contado' ? ' selected' : '') + '>Contado</option>'
                    + '<option value="Credito"' + (f.forma_pago === 'Credito' ? ' selected' : '') + '>Crédito</option>'
                  + '</select></div>'
                + '<div style="grid-column: 1 / -1;" class="span-2"><label class="label">Tipo de operación (Cat. 51)</label>'
                  + '<select id="' + p + '-tipo-op" class="input js-select" data-search="true" data-search-placeholder="Buscar operación...">'
                    + App.catalogoOptionsHTML(operaciones, f.tipo_operacion)
                  + '</select>'
                  + (f.tipo_operacion === '0113' ? '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.25rem;">Si tu empresa está en el Nuevo RUS la API aplica 0113 sola.</p>' : '')
                + '</div>'
                + '<div><label class="label">Fecha vencimiento <span style="font-weight: 400; color: rgb(148 163 184);">(opcional)</span></label>'
                  + '<input id="' + p + '-venc" type="date" class="input" value="' + App.escapeHtml(f.fecha_vencimiento) + '" /></div>'
              + '</div>'
            + '</div>'

            // Cuotas
            + '<div id="' + p + '-cuotas-section" class="card" style="display: ' + (f.forma_pago === 'Credito' ? 'block' : 'none') + ';">'
              + '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; gap: 0.5rem;">'
                + '<div><h2 class="section-title" style="margin-bottom: 0;">Cuotas de pago</h2>'
                  + '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.25rem;">La suma debe cuadrar con el neto pendiente (total menos detracción, si hay).</p></div>'
                + '<button type="button" id="' + p + '-add-cuota" class="btn-primary text-sm"><i data-lucide="plus" class="w-4 h-4"></i> Agregar cuota</button>'
              + '</div>'
              + '<div id="' + p + '-cuotas-rows">' + this._cuotasRowsHTML() + '</div>'
            + '</div>'

            // Cliente
            + '<div class="card">'
              + '<h2 class="section-title">Cliente</h2>'
              + '<div id="' + p + '-client-selector">' + App.clientSelectorHTML(this.cliente, this.cfg.placeholderCliente) + '</div>'
              + (esFactura
                ? '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.5rem;">Venta interna: cliente con RUC. Exportación: cliente extranjero (tipo de documento "Otros", pasaporte, etc.).</p>'
                : '<div style="display: flex; align-items: center; justify-content: space-between; margin-top: 0.75rem; gap: 0.5rem; flex-wrap: wrap;">'
                    + '<p style="font-size: 0.75rem; color: rgb(100 116 139);">Desde S/ 700 hay que identificar al cliente (DNI/RUC).</p>'
                    + '<button type="button" id="' + p + '-anonimo" style="font-size: 0.75rem; color: rgb(71 85 105); font-weight: 600; display: inline-flex; align-items: center; gap: 0.25rem; background: transparent; border: none; cursor: pointer;">'
                      + '<i data-lucide="user-x" class="w-[14px] h-[14px]"></i> Usar consumidor final'
                    + '</button>'
                  + '</div>')
            + '</div>'

            // Ítems
            + '<div class="card">'
              + '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; gap: 0.5rem;">'
                + '<div><h2 class="section-title" style="margin-bottom: 0;">Productos / Servicios</h2>'
                  + '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.25rem;">Afectación por ítem (gratuitas, IVAP, exportación…). El botón <i data-lucide="sliders-horizontal" class="w-3 h-3" style="display: inline;"></i> abre código SUNAT, ISC e ICBPER.</p></div>'
                + '<button type="button" id="' + p + '-add-prod" class="btn-primary text-sm"><i data-lucide="plus" class="w-4 h-4"></i> Agregar producto</button>'
              + '</div>'
              + '<div id="' + p + '-items-table"></div>'
            + '</div>'

            // Descuentos globales
            + '<div class="card">'
              + '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; gap: 0.5rem;">'
                + '<div>'
                  + '<h2 class="section-title" style="margin-bottom: 0;">Descuentos globales <span style="font-size: 0.75rem; font-weight: 400; color: rgb(148 163 184);">(opcional)</span></h2>'
                  + '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.25rem;">Aplicados al total del documento. Monto sin IGV.</p>'
                + '</div>'
                + '<button type="button" id="' + p + '-add-desc" class="btn-secondary" style="font-size: 0.875rem; display: inline-flex; align-items: center; gap: 0.5rem;"><i data-lucide="plus" class="w-4 h-4"></i> Agregar</button>'
              + '</div>'
              + '<div id="' + p + '-desc-rows">' + this._descuentosGlobalesHTML() + '</div>'
            + '</div>'

            // Detracción / percepción / anticipos / guías
            + this.extras.html(this.cfg.extras)

            + '<div class="card">'
              + '<label class="label">Observaciones (opcional)</label>'
              + '<textarea id="' + p + '-obs" class="input" rows="2" placeholder="Comentarios adicionales...">' + App.escapeHtml(f.observacion) + '</textarea>'
            + '</div>'

            // Resumen
            + '<div class="card"><div id="' + p + '-resumen">' + this._resumenHTML() + '</div></div>'

            // Envío
            + (esFactura
              ? App.envioHTML(p + '-envio', f.enviar_automatico)
              : '<div class="card" style="background: rgb(239 246 255);">'
                  + '<label class="label">¿Cómo emitir esta boleta?</label>'
                  + '<select id="' + p + '-modo-envio" class="input js-select">' + App.catalogoOptionsHTML(ENVIO_BOLETA, f.modo_envio, false) + '</select>'
                  + '<p style="font-size: 0.75rem; color: rgb(71 85 105); margin-top: 0.5rem;">Lo más común es solo registrarla y al final del día enviar todas juntas desde <strong>Resumen Diario</strong>.</p>'
                + '</div>')

            + '<div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">'
              + App.pdfFormatPickerHTML(this.pdfFormat)
              + '<button type="submit" id="' + p + '-submit" class="btn-primary" ' + (this.sending ? 'disabled' : '') + '>'
                + (this.sending
                  ? '<i data-lucide="loader-2" class="w-4 h-4 icon-spin"></i> Emitiendo...'
                  : '<i data-lucide="check" class="w-4 h-4"></i> ' + this.cfg.boton)
              + '</button>'
            + '</div>'
          + '</form>'
          + '<style>'
            + '@media (min-width: 640px) { .form-grid-4, .form-grid-2 { grid-template-columns: repeat(2, 1fr) !important; } }'
            + '@media (min-width: 768px) { .form-grid-4 { grid-template-columns: repeat(4, 1fr) !important; } .form-grid-4 .span-2 { grid-column: span 3 !important; } }'
          + '</style>'
        + '</div>';

      this._mountItemsTable();
      App.refreshIcons();
    }

    _mountItemsTable() {
      var self = this;
      var root = this.container.querySelector('#' + this.cfg.p + '-items-table');
      var opts = { showDescuentos: true, onChange: function () { self._refreshResumen(); } };
      root.innerHTML = App.itemsTableHTML(this.items, this.form.tipo_moneda, opts);
      App.bindItemsTable(root, function () { return self.items; }, function (n) { self.items = n; }, this.form.tipo_moneda, opts);
    }

    _refreshItemsTable() {
      this._mountItemsTable();
      App.refreshIcons();
      this._refreshResumen();
    }

    _rerender() {
      this._renderHTML();
      this._bind();
    }

    _bind() {
      var self = this;
      var p = this.cfg.p;
      var c = this.container;
      var f = this.form;

      c.querySelector('#' + p + '-serie').addEventListener('input', function (e) {
        f.serie = e.target.value.toUpperCase();
        e.target.value = f.serie;
      });
      c.querySelector('#' + p + '-fecha').addEventListener('input', function (e) { f.fecha_emision = e.target.value; });
      c.querySelector('#' + p + '-venc').addEventListener('input', function (e) { f.fecha_vencimiento = e.target.value; });
      c.querySelector('#' + p + '-moneda').addEventListener('change', function (e) {
        f.tipo_moneda = e.target.value;
        self._rerender();
      });
      c.querySelector('#' + p + '-pago').addEventListener('change', function (e) {
        f.forma_pago = e.target.value;
        var section = c.querySelector('#' + p + '-cuotas-section');
        if (section) section.style.display = e.target.value === 'Credito' ? 'block' : 'none';
        if (f.forma_pago === 'Credito' && self.cuotas.length === 0) self._addCuota();
      });
      c.querySelector('#' + p + '-tipo-op').addEventListener('change', function (e) {
        var antes = f.tipo_operacion;
        f.tipo_operacion = e.target.value;
        var esExport = /^02/.test(f.tipo_operacion);
        // Exportación: todos los ítems pasan a afectación 40 (y al revés)
        if (esExport !== /^02/.test(antes)) {
          self.items = self.items.map(function (it) {
            return Object.assign({}, it, { tip_afe_igv: esExport ? '40' : (it.tip_afe_igv === '40' ? '10' : it.tip_afe_igv) });
          });
          if (esExport && f.tipo_moneda === 'PEN') f.tipo_moneda = 'USD';
        }
        self._rerender();
      });

      var addCuotaBtn = c.querySelector('#' + p + '-add-cuota');
      if (addCuotaBtn) addCuotaBtn.addEventListener('click', function () { self._addCuota(); });
      this._bindCuotasRows();
      c.querySelector('#' + p + '-obs').addEventListener('input', function (e) { f.observacion = e.target.value; });
      c.querySelector('#' + p + '-add-prod').addEventListener('click', function () { self._openProductPicker(); });

      var anon = c.querySelector('#' + p + '-anonimo');
      if (anon) anon.addEventListener('click', function () {
        self.cliente = Object.assign({}, CLIENTE_ANONIMO);
        self._rerender();
      });

      App.bindClientSelector(c.querySelector('#' + p + '-client-selector'), {
        onSelect: function (cl) { self.cliente = cl; self._rerender(); },
        onClear: function () { self.cliente = null; self._rerender(); },
      });

      var envio = c.querySelector('#' + p + '-envio');
      if (envio) envio.addEventListener('change', function (e) { f.enviar_automatico = e.target.checked; });
      var modo = c.querySelector('#' + p + '-modo-envio');
      if (modo) modo.addEventListener('change', function (e) { f.modo_envio = e.target.value; });

      c.querySelector('#' + p + '-form').addEventListener('submit', function (e) {
        e.preventDefault();
        self._submit();
      });

      App.bindPdfFormatPicker(c, function () { return self.pdfFormat; }, function (v) { self.pdfFormat = v; });

      c.querySelector('#' + p + '-add-desc').addEventListener('click', function () {
        self.descuentosGlobales.push({ cod_tipo: '02', monto: '' });
        self._refreshDescuentosGlobales();
      });
      this._bindDescuentosGlobales();

      this.extras.bind(c);
    }

    // ─── Descuentos globales ───────────────────────────────────
    _descuentosGlobalesHTML() {
      var simbolo = App.simboloMoneda(this.form.tipo_moneda);
      if (this.descuentosGlobales.length === 0) {
        return '<p style="font-size: 0.875rem; color: rgb(148 163 184);">Sin descuentos globales.</p>';
      }
      return this.descuentosGlobales.map(function (d, i) {
        return '<div style="display: flex; gap: 0.5rem; align-items: flex-end; margin-bottom: 0.5rem;">'
          + '<div style="flex: 1;"><label class="label">Tipo (Cat. 53)</label>'
            + '<select data-di="' + i + '" data-df="cod_tipo" class="input js-select">'
              + '<option value="02"' + (d.cod_tipo === '02' ? ' selected' : '') + '>02 - Descuento global que afecta la base imponible</option>'
              + '<option value="03"' + (d.cod_tipo === '03' ? ' selected' : '') + '>03 - Descuento global que NO afecta la base imponible</option>'
            + '</select></div>'
          + '<div style="width: 9rem;"><label class="label">Monto (' + simbolo + ')</label>'
            + '<input type="number" data-di="' + i + '" data-df="monto" class="input text-right" value="' + App.escapeHtml(String(d.monto)) + '" placeholder="0.00" min="0.01" step="0.01" /></div>'
          + '<button type="button" data-dd="' + i + '" style="padding: 0.375rem; color: rgb(239 68 68); background: transparent; border: none; cursor: pointer; flex-shrink: 0; margin-bottom: 2px;">'
            + '<i data-lucide="x" class="w-4 h-4"></i></button>'
        + '</div>';
      }).join('');
    }

    _refreshDescuentosGlobales() {
      var rows = this.container.querySelector('#' + this.cfg.p + '-desc-rows');
      if (!rows) return;
      rows.innerHTML = this._descuentosGlobalesHTML();
      this._bindDescuentosGlobales();
      App.refreshIcons();
      this._refreshResumen();
    }

    _bindDescuentosGlobales() {
      var self = this;
      var rows = this.container.querySelector('#' + this.cfg.p + '-desc-rows');
      if (!rows) return;
      rows.querySelectorAll('[data-di]').forEach(function (el) {
        var h = function () {
          var d = self.descuentosGlobales[parseInt(el.dataset.di, 10)];
          if (d) d[el.dataset.df] = el.value;
          self._refreshResumen();
        };
        el.addEventListener('input', h);
        el.addEventListener('change', h);
      });
      rows.querySelectorAll('[data-dd]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.descuentosGlobales.splice(parseInt(btn.dataset.dd, 10), 1);
          self._refreshDescuentosGlobales();
        });
      });
    }

    // ─── Cuotas ────────────────────────────────────────────────
    _cuotasRowsHTML() {
      var sim = App.simboloMoneda(this.form.tipo_moneda);
      if (this.cuotas.length === 0) {
        return '<p style="font-size: 0.875rem; color: rgb(100 116 139);">Agrega al menos una cuota.</p>';
      }
      var suma = this.cuotas.reduce(function (s, q) { return s + (parseFloat(q.monto) || 0); }, 0);
      return this.cuotas.map(function (q, i) {
        return '<div style="display: flex; gap: 0.5rem; align-items: flex-end; margin-bottom: 0.5rem;">'
          + '<div style="flex: 1;"><label class="label">Cuota ' + (i + 1) + ' - fecha de pago</label>'
            + '<input type="date" data-ci="' + i + '" data-cf="fecha_pago" class="input" value="' + App.escapeHtml(q.fecha_pago) + '" /></div>'
          + '<div style="flex: 1;"><label class="label">Monto (' + sim + ')</label>'
            + '<input type="number" data-ci="' + i + '" data-cf="monto" class="input text-right" value="' + App.escapeHtml(String(q.monto)) + '" placeholder="0.00" min="0.01" step="0.01" /></div>'
          + '<button type="button" data-cd="' + i + '" style="padding: 0.375rem; color: rgb(239 68 68); background: transparent; border: none; cursor: pointer; flex-shrink: 0; margin-bottom: 2px;">'
            + '<i data-lucide="x" class="w-4 h-4"></i></button>'
        + '</div>';
      }).join('')
        + '<p style="font-size: 0.75rem; color: rgb(100 116 139); padding-top: 0.5rem; ">'
          + 'Suma de cuotas: <strong>' + sim + ' ' + suma.toFixed(2) + '</strong> · Neto pendiente: <strong>' + sim + ' ' + this._netoPendiente().toFixed(2) + '</strong>'
          + ' <button type="button" id="' + this.cfg.p + '-recalc-cuotas" style="color: rgb(37 99 235); background: transparent; border: none; cursor: pointer; font-weight: 600;">Repartir de nuevo</button>'
        + '</p>';
    }

    _refreshCuotasRows() {
      var rows = this.container.querySelector('#' + this.cfg.p + '-cuotas-rows');
      if (!rows) return;
      rows.innerHTML = this._cuotasRowsHTML();
      this._bindCuotasRows();
      App.refreshIcons();
    }

    _bindCuotasRows() {
      var self = this;
      var rows = this.container.querySelector('#' + this.cfg.p + '-cuotas-rows');
      if (!rows) return;
      rows.querySelectorAll('[data-ci]').forEach(function (el) {
        el.addEventListener('change', function () {
          self.cuotas[parseInt(el.dataset.ci, 10)][el.dataset.cf] = el.value;
          if (el.dataset.cf === 'monto') self._refreshCuotasRows();
        });
      });
      rows.querySelectorAll('[data-cd]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var restantes = self.cuotas.length - 1;
          self.cuotas = restantes > 0 ? self._calcCuotas(restantes) : [];
          self._refreshCuotasRows();
        });
      });
      var recalc = rows.querySelector('#' + this.cfg.p + '-recalc-cuotas');
      if (recalc) recalc.addEventListener('click', function () {
        self.cuotas = self._calcCuotas(self.cuotas.length);
        self._refreshCuotasRows();
      });
    }

    _calcCuotas(count) {
      var total = this._netoPendiente();
      var base = total > 0 ? App.round2(total / count) : 0;
      var hoy = new Date();
      var out = [];
      for (var i = 0; i < count; i++) {
        var d = new Date(hoy);
        d.setMonth(d.getMonth() + i + 1);
        var monto = total > 0 ? (i === count - 1 ? App.round2(total - base * (count - 1)) : base) : '';
        out.push({ fecha_pago: d.toISOString().split('T')[0], monto: monto === '' ? '' : monto.toFixed(2) });
      }
      return out;
    }

    _addCuota() {
      this.cuotas = this._calcCuotas(this.cuotas.length + 1);
      this._refreshCuotasRows();
    }

    // ─── Pickers ───────────────────────────────────────────────
    _openProductPicker() {
      var self = this;
      new App.ProductPicker({
        onSelect: function (prod) {
          var item = {
            codigo: prod.codigo,
            cod_producto_sunat: prod.cod_producto_sunat,
            descripcion: prod.descripcion,
            unidad: prod.unidad,
            cantidad: 1,
            precio_unitario: prod.precio_unitario,
            tip_afe_igv: /^02/.test(self.form.tipo_operacion) ? '40' : (prod.tip_afe_igv || '10'),
          };
          var icb = parseFloat(prod.factor_icbper || prod.icbper);
          if (icb > 0) item.factor_icbper = icb;
          if (parseFloat(prod.porcentaje_isc) > 0) { item.porcentaje_isc = prod.porcentaje_isc; item.tip_sis_isc = prod.tip_sis_isc || '01'; }
          self.items.push(item);
          self._refreshItemsTable();
        },
      }).render(document.body);
    }

    // ─── Envío ─────────────────────────────────────────────────
    _validar() {
      var f = this.form;
      if (!this.cliente) return 'Selecciona un cliente.';
      var errItems = App.validarItems(this.items);
      if (errItems) return errItems;

      var esExport = /^02/.test(f.tipo_operacion) || f.tipo_operacion === '0401';
      if (this.tipoDoc === '01' && f.tipo_operacion === '0101' && this.cliente.tipo_doc !== '6') {
        return 'En venta interna la factura necesita un cliente con RUC. Usa una boleta o cambia el tipo de operación.';
      }
      if (esExport && this.items.some(function (it) { return it.tip_afe_igv !== '40' && !App.esAfectacionGratuita(it.tip_afe_igv); })) {
        return 'En exportación todos los ítems deben tener afectación 40 - Exportación.';
      }
      var total = this._totales().total;
      if (this.tipoDoc === '03' && this.cliente.tipo_doc === '0' && f.tipo_moneda === 'PEN' && total >= 700) {
        return 'Boletas desde S/ 700 deben identificar al cliente (DNI o RUC).';
      }
      if (f.forma_pago === 'Credito') {
        if (this.cuotas.length === 0) return 'Agrega al menos una cuota para el pago a crédito.';
        for (var i = 0; i < this.cuotas.length; i++) {
          if (!this.cuotas[i].fecha_pago || !(parseFloat(this.cuotas[i].monto) > 0)) return 'Completa fecha y monto de la cuota ' + (i + 1) + '.';
          if (this.cuotas[i].fecha_pago <= f.fecha_emision) return 'La cuota ' + (i + 1) + ' debe vencer después de la fecha de emisión.';
        }
        var suma = this.cuotas.reduce(function (s, q) { return s + (parseFloat(q.monto) || 0); }, 0);
        if (Math.abs(suma - this._netoPendiente()) > 0.05) {
          return 'La suma de cuotas (' + suma.toFixed(2) + ') no cuadra con el neto pendiente (' + this._netoPendiente().toFixed(2) + '). Usa "Repartir de nuevo".';
        }
      }
      if (f.fecha_vencimiento && f.fecha_vencimiento < f.fecha_emision) return 'La fecha de vencimiento no puede ser anterior a la emisión.';
      for (var j = 0; j < this.descuentosGlobales.length; j++) {
        if (!(parseFloat(this.descuentosGlobales[j].monto) > 0)) return 'Ingresa el monto del descuento global ' + (j + 1) + ' o quítalo.';
      }
      return this.extras.validar();
    }

    _payload() {
      var f = this.form;
      var payload = {
        serie: f.serie,
        fecha_emision: f.fecha_emision,
        tipo_operacion: f.tipo_operacion,
        tipo_moneda: f.tipo_moneda,
        forma_pago: f.forma_pago,
        cliente: {
          tipo_doc: this.cliente.tipo_doc,
          num_doc: this.cliente.num_doc,
          razon_social: this.cliente.razon_social,
          direccion: this.cliente.direccion || '',
        },
        items: App.itemsToPayload(this.items, true),
      };
      if (this.cliente.email) payload.cliente.email = this.cliente.email;
      if (f.fecha_vencimiento) payload.fecha_vencimiento = f.fecha_vencimiento;
      if (f.observacion.trim()) payload.observacion = f.observacion.trim();
      if (f.forma_pago === 'Credito') {
        payload.cuotas = this.cuotas.map(function (q) { return { monto: App.round2(q.monto), fecha_pago: q.fecha_pago }; });
      }

      var t = this._totales();
      if (this.descuentosGlobales.length) {
        payload.descuentos_globales = this.descuentosGlobales.map(function (d) {
          var monto = App.round2(d.monto);
          var out = { cod_tipo: d.cod_tipo, monto: monto };
          if (d.cod_tipo === '03') {
            var base = App.round2(t.items.gravado + t.items.exonerado + t.items.inafecto + t.items.exportacion + t.items.ivap);
            if (base > 0) { out.monto_base = base; out.factor = Math.round((monto / base) * 100000) / 100000; }
          }
          return out;
        });
      }

      Object.assign(payload, this.extras.payload());

      if (this.tipoDoc === '03') {
        if (f.modo_envio === 'resumen') payload.solo_registro = true;
        else if (f.modo_envio === 'manual') { payload.solo_registro = false; payload.enviar_automatico = false; }
        else payload.solo_registro = false;
      } else if (!f.enviar_automatico) {
        payload.enviar_automatico = false;
      }
      return payload;
    }

    async _submit() {
      var error = this._validar();
      if (error) { alert(error); return; }

      var payload = this._payload();
      this.sending = true;
      this._rerender();

      try {
        var res = await App.api[this.cfg.crear](payload);
        // La venta emitida descuenta stock del inventario
        App.DB.registrarVenta(payload.items, 'Venta · ' + this.cfg.ref + ' ' + App.refDocumento(res));
        this._showResponse(res, null);
        if (this.tipoDoc === '01') this.cliente = null;
        this.items = [];
        this.cuotas = [];
        this.descuentosGlobales = [];
        this.extras.reset();
        this.form.observacion = '';
        this.form.fecha_vencimiento = '';
        this.form.forma_pago = 'Contado';
      } catch (e) {
        this._showResponse(null, e);
      } finally {
        this.sending = false;
        this._rerender();
      }
    }

    _showResponse(response, error) {
      new App.ResponseModal({ response: response, error: error, tipo: this.cfg.tipoRespuesta, pdfFormat: this.pdfFormat }).render(document.body);
    }
  };

  App.NewInvoice = class NewInvoice extends App.ComprobanteVenta {
    constructor() { super('01'); }
  };

  App.NewBoleta = class NewBoleta extends App.ComprobanteVenta {
    constructor() { super('03'); }
  };
})();
