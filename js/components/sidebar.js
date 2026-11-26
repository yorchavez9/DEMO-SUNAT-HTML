var App = window.App || (window.App = {});

(function () {
  /**
   * Menú lateral. Los enlaces sueltos van al primer nivel y el resto se agrupa
   * en submenús plegables, para que el listado no sea una lista de 18 enlaces.
   */
  var MENU = [
    { tipo: 'link', path: '/', icon: 'layout-dashboard', label: 'Inicio' },

    {
      tipo: 'grupo', id: 'emitir', icon: 'file-plus-2', label: 'Emitir',
      hijos: [
        { path: '/nueva-factura', icon: 'file-text', label: 'Factura' },
        { path: '/nueva-boleta', icon: 'receipt', label: 'Boleta' },
        { path: '/nueva-nc', icon: 'trending-down', label: 'Nota de Crédito' },
        { path: '/nueva-nd', icon: 'trending-up', label: 'Nota de Débito' },
        { path: '/nueva-guia', icon: 'truck', label: 'Guía de Remisión' },
        { path: '/resumenes', icon: 'file-stack', label: 'Resumen Diario' },
        { path: '/anulaciones', icon: 'ban', label: 'Anulaciones' },
      ],
    },

    {
      tipo: 'grupo', id: 'consultar', icon: 'folder-search', label: 'Consultar',
      hijos: [
        { path: '/documentos/facturas', icon: 'file-text', label: 'Facturas' },
        { path: '/documentos/boletas', icon: 'receipt', label: 'Boletas' },
        { path: '/documentos/notas-credito', icon: 'trending-down', label: 'Notas Crédito' },
        { path: '/documentos/notas-debito', icon: 'trending-up', label: 'Notas Débito' },
        { path: '/documentos/guias-remision', icon: 'truck', label: 'Guías' },
      ],
    },

    {
      tipo: 'grupo', id: 'gestion', icon: 'layout-grid', label: 'Gestión',
      hijos: [
        { path: '/productos', icon: 'package', label: 'Productos' },
        { path: '/categorias', icon: 'tags', label: 'Categorías' },
        { path: '/inventario', icon: 'warehouse', label: 'Inventario' },
        { path: '/compras', icon: 'shopping-cart', label: 'Compras' },
        { path: '/clientes', icon: 'users', label: 'Clientes' },
        { path: '/proveedores', icon: 'building-2', label: 'Proveedores' },
      ],
    },
  ];

  // Qué grupos quedan desplegados. Vive fuera de la clase para que el estado
  // sobreviva a los re-render del sidebar en cada navegación.
  var abiertos = {};

  function grupoContiene(grupo, path) {
    return grupo.hijos.some(function (h) { return h.path === path; });
  }

  App.Sidebar = class Sidebar {
    constructor(opts) {
      this.currentPath = opts.currentPath || '/';
      this.onNavigate = opts.onNavigate;
      this.onClose = opts.onClose;
      this.onCollapseDesktop = opts.onCollapseDesktop || null;
      this.root = null;
    }

    _linkHTML(link, esSub) {
      var active = this.currentPath === link.path;
      var cls = 'nav-link' + (active ? ' active' : '') + (esSub ? ' nav-link-sub' : '');
      var tam = esSub ? 'w-4 h-4' : 'w-[18px] h-[18px]';
      return '<a class="' + cls + '" data-path="' + link.path + '"' + (active ? ' aria-current="page"' : '') + '>'
        + '<i data-lucide="' + link.icon + '" class="' + tam + ' flex-shrink-0"></i>'
        + '<span>' + link.label + '</span>'
      + '</a>';
    }

    /** Grupo plegable: cabecera con chevron y su lista de hijos. */
    _grupoHTML(grupo) {
      var self = this;
      var contieneActivo = grupoContiene(grupo, this.currentPath);
      // El grupo de la página actual siempre se ve abierto
      var abierto = contieneActivo || abiertos[grupo.id] === true;

      return '<div class="nav-group' + (abierto ? ' is-open' : '') + '" data-grupo="' + grupo.id + '">'
        + '<button type="button" class="nav-group-btn' + (contieneActivo ? ' has-active' : '') + '"'
          + ' aria-expanded="' + abierto + '" aria-controls="nav-sub-' + grupo.id + '">'
          + '<span class="nav-group-left">'
            + '<i data-lucide="' + grupo.icon + '" class="w-[18px] h-[18px] flex-shrink-0"></i>'
            + '<span>' + grupo.label + '</span>'
          + '</span>'
          + '<span class="nav-group-right">'
            + (contieneActivo ? '<span class="nav-dot" aria-hidden="true"></span>' : '')
            + '<i data-lucide="chevron-down" class="nav-chevron w-4 h-4"></i>'
          + '</span>'
        + '</button>'
        + '<div class="nav-sub" id="nav-sub-' + grupo.id + '">'
          + grupo.hijos.map(function (h) { return self._linkHTML(h, true); }).join('')
        + '</div>'
      + '</div>';
    }

    _menuHTML() {
      var self = this;
      return MENU.map(function (item) {
        return item.tipo === 'grupo' ? self._grupoHTML(item) : self._linkHTML(item);
      }).join('');
    }

    _html() {
      var self = this;
      var marca = App.branding();
      // Los dos botones se declaran siempre: cuál se ve lo decide el CSS según
      // el ancho (.solo-movil / .solo-escritorio), nunca el JavaScript.
      return ''
        + '<div class="app-sidebar-cab">'
          + '<div class="app-sidebar-marca">'
            + '<h1 class="app-sidebar-titulo">'
              + '<span class="app-sidebar-logo" style="background: ' + marca.color + ';">'
                + '<i data-lucide="' + marca.icono + '" class="w-5 h-5"></i>'
              + '</span>'
              + '<span class="app-sidebar-nombre">' + App.escapeHtml(marca.nombre) + '</span>'
            + '</h1>'
            + '<p class="app-sidebar-desc">' + App.escapeHtml(marca.descripcion) + '</p>'
          + '</div>'
          + '<div class="app-sidebar-acciones">'
            + '<button id="sidebar-close" type="button" class="btn-menu solo-movil" aria-label="Cerrar menú">'
              + '<i data-lucide="x" class="w-5 h-5"></i>'
            + '</button>'
            + '<button id="sidebar-collapse" type="button" class="btn-menu solo-escritorio" title="Ocultar menú" aria-label="Ocultar menú">'
              + '<i data-lucide="panel-left-close" class="w-5 h-5"></i>'
            + '</button>'
          + '</div>'
        + '</div>'
        + '<nav class="app-sidebar-nav" aria-label="Secciones">'
          + this._menuHTML()
        + '</nav>'
        + '<div class="app-sidebar-pie">'
          + this._linkHTML({ path: '/configuracion', icon: 'settings', label: 'Configuración' })
        + '</div>';
    }


    render(root) {
      this.root = root;
      root.innerHTML = this._html();
      this._bind();
      App.refreshIcons();
    }

    update(currentPath) {
      this.currentPath = currentPath;
      if (this.root) this.render(this.root);
    }

    _bind() {
      var self = this;
      this.root.querySelectorAll('[data-path]').forEach(function (el) {
        el.addEventListener('click', function (e) {
          e.preventDefault();
          self.onNavigate(el.dataset.path);
        });
      });

      // Plegar y desplegar. Se cambian clases en vez de re-renderizar para
      // que la transición de altura se vea.
      this.root.querySelectorAll('[data-grupo]').forEach(function (grupo) {
        var btn = grupo.querySelector('.nav-group-btn');
        btn.addEventListener('click', function () {
          var abre = !grupo.classList.contains('is-open');
          grupo.classList.toggle('is-open', abre);
          btn.setAttribute('aria-expanded', String(abre));
          abiertos[grupo.dataset.grupo] = abre;
        });
      });
      var closeBtn = this.root.querySelector('#sidebar-close');
      if (closeBtn && this.onClose) closeBtn.addEventListener('click', function () { self.onClose(); });

      var collapseBtn = this.root.querySelector('#sidebar-collapse');
      if (collapseBtn && this.onCollapseDesktop) collapseBtn.addEventListener('click', function () { self.onCollapseDesktop(); });
    }
  };
})();
