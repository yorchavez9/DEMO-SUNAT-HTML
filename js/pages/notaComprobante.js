var App = window.App || (window.App = {});

/**
 * Formulario común de Nota de Crédito (07) y Nota de Débito (08).
 *
 * Casos de la colección Postman: anulación total, descuento, devolución,
 * corrección, nota en USD, nota sobre boleta, intereses por mora, aumento de
 * valor, penalidad y envío manual (enviar_automatico=false). La NC motivo 13
 * agrega las cuotas corregidas de una factura a crédito.
 */
(function () {
  var CONFIG = {
    '07': {
      p: 'nc', titulo: 'Nueva Nota de Crédito', icono: 'trending-down', boton: 'Emitir Nota de Crédito',
      prefSerie: 'C', motivos: function () { return App.CAT09_MOTIVOS_NC; }, motivoDef: '01', cat: 'Cat. 09',
      crear: 'crearNotaCredito', tipoRespuesta: 'notas-credito',
      tiposAfectado: [{ cod: '01', desc: 'Factura' }, { cod: '03', desc: 'Boleta' }, { cod: '12', desc: 'Ticket de máquina registradora' }],
      ayudaItems: 'Lo que se revierte. Para anulación total (01, 02, 06) incluye los mismos ítems y montos del comprobante original.',
    },
    '08': {
      p: 'nd', titulo: 'Nueva Nota de Débito', icono: 'trending-up', boton: 'Emitir Nota de Débito',
      prefSerie: 'D', motivos: function () { return App.CAT10_MOTIVOS_ND; }, motivoDef: '01', cat: 'Cat. 10',
      crear: 'crearNotaDebito', tipoRespuesta: 'notas-debito',
      tiposAfectado: [{ cod: '01', desc: 'Factura' }, { cod: '03', desc: 'Boleta' }],
      ayudaItems: 'El monto adicional que se cobra (intereses, penalidad, aumento de valor…).',
    },
  };

  function serieSugerida(cfg, tipoAfectado) {
    return (tipoAfectado === '03' ? 'B' : 'F') + cfg.prefSerie + '01';
  }

  App.NotaComprobante = class NotaComprobante {
    constructor(tipoDoc) {
      this.tipoDoc = tipoDoc;
      this.cfg = CONFIG[tipoDoc];
      var motivo = this._motivo(this.cfg.motivoDef);
      this.form = {
        serie: serieSugerida(this.cfg, '01'),
        fecha_emision: App.todayISO(),
        tipo_moneda: 'PEN',
        doc_afectado_tipo: '01',
        doc_afectado_serie: 'F001',
        doc_afectado_correlativo: '',
        cod_motivo: this.cfg.motivoDef,
        des_motivo: motivo ? motivo.desc : '',
        enviar_automatico: true,
      };
      this.cliente = null;
      this.items = [];
      this.cuotas = [];
      this.sending = false;
      this.pdfFormat = 'ticket-80';
      this.container = null;
    }

    _motivo(cod) {
      return this.cfg.motivos().find(function (m) { return m.cod === cod; });
    }

    _esCorreccionCuotas() {
      return this.tipoDoc === '07' && this.form.cod_motivo === '13';
    }

    render(container) {
      this.container = container;
      this._renderHTML();
      this._bind();
    }

    _rerender() {
      this._renderHTML();
      this._bind();
    }

    _renderHTML() {
      var f = this.form;
      var p = this.cfg.p;
      var sim = App.simboloMoneda(f.tipo_moneda);

      this.container.innerHTML = ''
        + '<div>'
          + '<h1 class="page-title"><i data-lucide="' + this.cfg.icono + '" class="w-7 h-7"></i> ' + this.cfg.titulo + '</h1>'
          + '<form id="' + p + '-form" style="display: flex; flex-direction: column; gap: 1.5rem;">'

            + '<div class="card">'
              + '<h2 class="section-title">Documento afectado</h2>'
              + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-3">'
                + '<div><label class="label">Tipo</label>'
                  + '<select id="' + p + '-afec-tipo" class="input js-select">' + App.catalogoOptionsHTML(this.cfg.tiposAfectado, f.doc_afectado_tipo) + '</select></div>'
                + '<div><label class="label">Serie</label>'
                  + '<input id="' + p + '-afec-serie" class="input font-mono" value="' + App.escapeHtml(f.doc_afectado_serie) + '" maxlength="4" required /></div>'
                + '<div><label class="label">Correlativo</label>'
                  + '<input id="' + p + '-afec-corr" class="input" inputmode="numeric" value="' + App.escapeHtml(f.doc_afectado_correlativo) + '" placeholder="123" required /></div>'
              + '</div>'
              + '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.5rem;">La moneda y el cliente deben ser los mismos del comprobante afectado.</p>'
            + '</div>'

            + '<div class="card">'
              + '<h2 class="section-title">Datos de la nota</h2>'
              + '<div style="display: grid; grid-template-columns: 1fr; gap: 1rem;" class="form-grid-3">'
                + '<div><label class="label">Serie</label>'
                  + '<input id="' + p + '-serie" class="input font-mono" value="' + App.escapeHtml(f.serie) + '" maxlength="4" required />'
                  + '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.25rem;">' + serieSugerida(this.cfg, '01') + ' para factura, ' + serieSugerida(this.cfg, '03') + ' para boleta.</p></div>'
                + '<div><label class="label">Fecha</label>'
                  + '<input id="' + p + '-fecha" type="date" class="input" value="' + App.escapeHtml(f.fecha_emision) + '" required /></div>'
                + '<div><label class="label">Moneda</label>'
                  + '<select id="' + p + '-moneda" class="input js-select">'
                    + '<option value="PEN"' + (f.tipo_moneda === 'PEN' ? ' selected' : '') + '>PEN (Soles)</option>'
                    + '<option value="USD"' + (f.tipo_moneda === 'USD' ? ' selected' : '') + '>USD (Dólares)</option>'
                    + '<option value="EUR"' + (f.tipo_moneda === 'EUR' ? ' selected' : '') + '>EUR (Euros)</option>'
                  + '</select></div>'
              + '</div>'
            + '</div>'

            + '<div class="card">'
              + '<h2 class="section-title">Motivo (' + this.cfg.cat + ')</h2>'
              + '<div style="display: flex; flex-direction: column; gap: 1rem;">'
                + '<select id="' + p + '-cod-motivo" class="input js-select" data-search="true" data-search-placeholder="Buscar motivo...">'
                  + App.catalogoOptionsHTML(this.cfg.motivos(), f.cod_motivo)
                + '</select>'
                + '<div><label class="label">Descripción del motivo</label>'
                  + '<textarea id="' + p + '-des-motivo" class="input" rows="2" maxlength="250" required>' + App.escapeHtml(f.des_motivo) + '</textarea></div>'
              + '</div>'
            + '</div>'

            + (this._esCorreccionCuotas()
              ? '<div class="card">'
                  + '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; gap: 0.5rem;">'
                    + '<div><h2 class="section-title" style="margin-bottom: 0;">Nuevas cuotas</h2>'
                      + '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.25rem;">Motivo 13: monto neto pendiente y fechas corregidas de la factura a crédito.</p></div>'
                    + '<button type="button" id="' + p + '-add-cuota" class="btn-primary text-sm"><i data-lucide="plus" class="w-4 h-4"></i> Agregar cuota</button>'
                  + '</div>'
                  + this._cuotasHTML(sim)
                + '</div>'
              : '')

            + '<div class="card">'
              + '<h2 class="section-title">Cliente</h2>'
              + '<div id="' + p + '-client-selector">' + App.clientSelectorHTML(this.cliente, 'Cliente del comprobante afectado...') + '</div>'
            + '</div>'

            + '<div class="card">'
              + '<div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; gap: 0.5rem;">'
                + '<div><h2 class="section-title" style="margin-bottom: 0;">Ítems</h2>'
                  + '<p style="font-size: 0.75rem; color: rgb(100 116 139); margin-top: 0.25rem;">' + this.cfg.ayudaItems + '</p></div>'
                + '<button type="button" id="' + p + '-add-prod" class="btn-primary text-sm"><i data-lucide="plus" class="w-4 h-4"></i> Agregar</button>'
              + '</div>'
              + '<div id="' + p + '-items-table"></div>'
            + '</div>'

            + App.envioHTML(p + '-envio', f.enviar_automatico)

            + '<div style="display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">'
              + App.pdfFormatPickerHTML(this.pdfFormat)
              + '<button type="submit" class="btn-primary" ' + (this.sending ? 'disabled' : '') + '>'
                + (this.sending
                  ? '<i data-lucide="loader-2" class="w-4 h-4 icon-spin"></i> Emitiendo...'
                  : '<i data-lucide="check" class="w-4 h-4"></i> ' + this.cfg.boton)
              + '</button>'
            + '</div>'
          + '</form>'
          + '<style>'
            + '@media (min-width: 640px) { .form-grid-3 { grid-template-columns: repeat(3, 1fr) !important; } }'
          + '</style>'
        + '</div>';

      this._mountItems();
      App.refreshIcons();
    }

    _cuotasHTML(sim) {
      if (this.cuotas.length === 0) return '<p style="font-size: 0.875rem; color: rgb(100 116 139);">Agrega al menos una cuota.</p>';
      return this.cuotas.map(function (q, i) {
        return '<div style="display: flex; gap: 0.5rem; align-items: flex-end; margin-bottom: 0.5rem;">'
          + '<div style="flex: 1;"><label class="label">Cuota ' + (i + 1) + ' - fecha</label>'
            + '<input type="date" data-ci="' + i + '" data-cf="fecha_pago" class="input" value="' + App.escapeHtml(q.fecha_pago) + '" /></div>'
          + '<div style="flex: 1;"><label class="label">Monto (' + sim + ')</label>'
            + '<input type="number" data-ci="' + i + '" data-cf="monto" class="input text-right" value="' + App.escapeHtml(String(q.monto)) + '" min="0.01" step="0.01" /></div>'
          + '<button type="button" data-cd="' + i + '" style="padding: 0.375rem; color: rgb(239 68 68); background: transparent; border: none; cursor: pointer; margin-bottom: 2px;"><i data-lucide="x" class="w-4 h-4"></i></button>'
        + '</div>';
      }).join('');
    }

    _mountItems() {
      var self = this;
      var root = this.container.querySelector('#' + this.cfg.p + '-items-table');
      root.innerHTML = App.itemsTableHTML(this.items, this.form.tipo_moneda);
      App.bindItemsTable(root, function () { return self.items; }, function (n) { self.items = n; }, this.form.tipo_moneda);
    }

    _bind() {
      var self = this;
      var p = this.cfg.p;
      var c = this.container;
      var f = this.form;

      function upper(id, field) {
        c.querySelector(id).addEventListener('input', function (e) {
          f[field] = e.target.value.toUpperCase();
          e.target.value = f[field];
        });
      }
      upper('#' + p + '-serie', 'serie');
      upper('#' + p + '-afec-serie', 'doc_afectado_serie');
      c.querySelector('#' + p + '-fecha').addEventListener('input', function (e) { f.fecha_emision = e.target.value; });
      c.querySelector('#' + p + '-afec-corr').addEventListener('input', function (e) { f.doc_afectado_correlativo = e.target.value.replace(/\D/g, ''); });
      c.querySelector('#' + p + '-des-motivo').addEventListener('input', function (e) { f.des_motivo = e.target.value; });

      c.querySelector('#' + p + '-moneda').addEventListener('change', function (e) {
        f.tipo_moneda = e.target.value;
        self._rerender();
      });

      // Al cambiar el tipo afectado se sugiere la serie (FC01 ↔ BC01) si no la personalizaron
      c.querySelector('#' + p + '-afec-tipo').addEventListener('change', function (e) {
        var antes = f.doc_afectado_tipo;
        f.doc_afectado_tipo = e.target.value;
        if (f.serie === serieSugerida(self.cfg, antes)) f.serie = serieSugerida(self.cfg, f.doc_afectado_tipo);
        if (/^[FB]\d{3}$/.test(f.doc_afectado_serie)) f.doc_afectado_serie = (f.doc_afectado_tipo === '03' ? 'B' : 'F') + f.doc_afectado_serie.slice(1);
        self._rerender();
      });

      // Al cambiar el motivo se propone su descripción si no la editaron
      c.querySelector('#' + p + '-cod-motivo').addEventListener('change', function (e) {
        var anterior = self._motivo(f.cod_motivo);
        f.cod_motivo = e.target.value;
        if (!f.des_motivo.trim() || (anterior && f.des_motivo === anterior.desc)) {
          var m = self._motivo(f.cod_motivo);
          f.des_motivo = m ? m.desc : '';
        }
        self._rerender();
      });

      var addCuota = c.querySelector('#' + p + '-add-cuota');
      if (addCuota) addCuota.addEventListener('click', function () {
        var d = new Date();
        d.setMonth(d.getMonth() + self.cuotas.length + 1);
        self.cuotas.push({ fecha_pago: d.toISOString().split('T')[0], monto: '' });
        self._rerender();
      });
      c.querySelectorAll('[data-ci]').forEach(function (el) {
        el.addEventListener('change', function () { self.cuotas[parseInt(el.dataset.ci, 10)][el.dataset.cf] = el.value; });
      });
      c.querySelectorAll('[data-cd]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          self.cuotas.splice(parseInt(btn.dataset.cd, 10), 1);
          self._rerender();
        });
      });

      c.querySelector('#' + p + '-add-prod').addEventListener('click', function () { self._openProductPicker(); });
      App.bindClientSelector(c.querySelector('#' + p + '-client-selector'), {
        onSelect: function (cl) { self.cliente = cl; self._rerender(); },
        onClear: function () { self.cliente = null; self._rerender(); },
      });
      c.querySelector('#' + p + '-envio').addEventListener('change', function (e) { f.enviar_automatico = e.target.checked; });
      App.bindPdfFormatPicker(c, function () { return self.pdfFormat; }, function (v) { self.pdfFormat = v; });
      c.querySelector('#' + p + '-form').addEventListener('submit', function (e) {
        e.preventDefault();
        self._submit();
      });
    }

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
            tip_afe_igv: prod.tip_afe_igv || '10',
          };
          var icb = parseFloat(prod.factor_icbper || prod.icbper);
          if (icb > 0) item.factor_icbper = icb;
          if (parseFloat(prod.porcentaje_isc) > 0) { item.porcentaje_isc = prod.porcentaje_isc; item.tip_sis_isc = prod.tip_sis_isc || '01'; }
          self.items.push(item);
          self._mountItems();
          App.refreshIcons();
        },
      }).render(document.body);
    }

    _validar() {
      var f = this.form;
      if (f.doc_afectado_tipo !== '12' && !/^[FB][A-Z0-9]{3}$/.test(f.serie)) return 'La serie de la nota debe empezar con F (factura) o B (boleta), por ejemplo ' + serieSugerida(this.cfg, f.doc_afectado_tipo) + '.';
      if (f.doc_afectado_tipo === '01' && f.serie[0] !== 'F') return 'Una nota sobre factura usa serie que empieza con F.';
      if (f.doc_afectado_tipo === '03' && f.serie[0] !== 'B') return 'Una nota sobre boleta usa serie que empieza con B.';
      if (!f.doc_afectado_serie || !f.doc_afectado_correlativo) return 'Indica serie y correlativo del comprobante afectado.';
      if (!f.des_motivo.trim()) return 'Describe el motivo.';
      if (!this.cliente) return 'Selecciona el cliente.';
      if (this._esCorreccionCuotas()) {
        if (this.cuotas.length === 0) return 'El motivo 13 necesita al menos una cuota.';
        for (var i = 0; i < this.cuotas.length; i++) {
          if (!this.cuotas[i].fecha_pago || !(parseFloat(this.cuotas[i].monto) > 0)) return 'Completa la cuota ' + (i + 1) + '.';
        }
        return this.items.length ? null : 'Agrega al menos un ítem.';
      }
      return App.validarItems(this.items);
    }

    async _submit() {
      var error = this._validar();
      if (error) { alert(error); return; }

      var f = this.form;
      var payload = {
        serie: f.serie,
        fecha_emision: f.fecha_emision,
        tipo_moneda: f.tipo_moneda,
        doc_afectado_tipo: f.doc_afectado_tipo,
        doc_afectado_serie: f.doc_afectado_serie,
        doc_afectado_correlativo: String(f.doc_afectado_correlativo),
        cod_motivo: f.cod_motivo,
        des_motivo: f.des_motivo.trim(),
        cliente: {
          tipo_doc: this.cliente.tipo_doc,
          num_doc: this.cliente.num_doc,
          razon_social: this.cliente.razon_social,
          direccion: this.cliente.direccion || '',
        },
        items: App.itemsToPayload(this.items, false),
      };
      if (this._esCorreccionCuotas()) {
        payload.forma_pago = 'Credito';
        payload.cuotas = this.cuotas.map(function (q) { return { monto: App.round2(q.monto), fecha_pago: q.fecha_pago }; });
      }
      if (!f.enviar_automatico) payload.enviar_automatico = false;

      this.sending = true;
      this._rerender();
      try {
        var res = await App.api[this.cfg.crear](payload);
        this._showResponse(res, null);
        this.items = [];
        this.cuotas = [];
        f.doc_afectado_correlativo = '';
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

  App.NewCreditNote = class NewCreditNote extends App.NotaComprobante {
    constructor() { super('07'); }
  };

  App.NewDebitNote = class NewDebitNote extends App.NotaComprobante {
    constructor() { super('08'); }
  };
})();
