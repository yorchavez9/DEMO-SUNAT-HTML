var App = window.App || (window.App = {});

/**
 * Acciones de fila para las tablas: botones de icono con tooltip y un menú
 * "⋯" que recoge las que no caben. Cuántas se ven sueltas depende del ancho
 * de la pantalla; el resto pasa al menú solo.
 *
 * Uso:
 *   App.accionesHTML([
 *     { attrs: 'data-download="pdf" data-id="5"', icono: 'file-text', texto: 'Descargar PDF', tono: 'azul' },
 *     { attrs: 'data-anular="5"', icono: 'ban', texto: 'Anular', tono: 'rojo', separar: true },
 *   ])
 *
 * Cada acción es siempre un <button> real dentro de la fila (oculto por CSS
 * si no cabe). El menú no copia sus manejadores: al elegir una opción hace
 * .click() sobre ese botón, así que los clics delegados de cada pantalla
 * siguen funcionando igual estén visibles o no.
 *
 * Tonos: azul, indigo, gris, ambar, verde, rojo.
 */
(function () {
  // Cuántos botones caben sueltos en cada ancho. Si una fila tiene más,
  // se muestran (cupo - 1) y el resto va al menú "⋯".
  var CUPOS = [
    { min: 0, max: 479, cupo: 2 },
    { min: 480, max: 767, cupo: 3 },     // vista de tarjetas: hay más sitio
    { min: 768, max: 1023, cupo: 2 },
    { min: 1024, max: 1279, cupo: 3 },
    { min: 1280, max: 99999, cupo: 4 },
  ];
  var MAX_ACCIONES = 10;

  function estilosDeCupo() {
    var css = '';
    CUPOS.forEach(function (r) {
      var reglas = '';
      for (var n = r.cupo + 1; n <= MAX_ACCIONES; n++) {
        var ocultos = [];
        for (var i = r.cupo - 1; i < n; i++) ocultos.push('.acc[data-n="' + n + '"] > .acc-btn[data-acc-i="' + i + '"]');
        reglas += ocultos.join(',') + '{display:none}';
        reglas += '.acc[data-n="' + n + '"] > .acc-mas{display:inline-flex}';
      }
      css += '@media (min-width:' + r.min + 'px) and (max-width:' + r.max + 'px){' + reglas + '}';
    });
    return css;
  }

  var style = document.createElement('style');
  style.setAttribute('data-acciones', '');
  style.textContent = estilosDeCupo();
  document.head.appendChild(style);

  App.accionesHTML = function (lista) {
    var acciones = (lista || []).filter(Boolean);
    var botones = acciones.map(function (a, i) {
      return '<button type="button" class="acc-btn acc-' + (a.tono || 'gris') + '" data-acc-i="' + i + '"'
        + (a.separar ? ' data-acc-sep' : '')
        + ' data-tip="' + App.escapeHtml(a.texto) + '" aria-label="' + App.escapeHtml(a.texto) + '"'
        + ' data-acc-icono="' + (a.icono || 'circle') + '"'
        + (a.cargando || a.deshabilitado ? ' disabled' : '')
        + ' ' + (a.attrs || '') + '>'
        + '<i data-lucide="' + (a.cargando ? 'loader-2' : a.icono) + '"' + (a.cargando ? ' class="icon-spin"' : '') + '></i>'
        + '</button>';
    }).join('');
    return '<div class="acc" data-n="' + acciones.length + '">'
      + botones
      + '<button type="button" class="acc-mas" aria-label="Más acciones" aria-haspopup="menu" data-tip="Más acciones">'
        + '<i data-lucide="more-horizontal"></i>'
      + '</button>'
      + '</div>';
  };

  // ─── Menú flotante (uno solo para toda la app) ─────────────
  // Va pegado al <body>: dentro de la tabla lo recortaría el scroll
  // horizontal del contenedor.
  var menu = null;
  var abiertoDesde = null;

  function cerrarMenu() {
    if (!menu) return;
    menu.hidden = true;
    menu.innerHTML = '';
    if (abiertoDesde) {
      abiertoDesde.setAttribute('aria-expanded', 'false');
      abiertoDesde.classList.remove('is-open');
    }
    abiertoDesde = null;
  }
  App.cerrarMenuAcciones = cerrarMenu;

  function asegurarMenu() {
    if (menu) return menu;
    menu = document.createElement('div');
    menu.className = 'acc-menu';
    menu.setAttribute('role', 'menu');
    menu.hidden = true;
    document.body.appendChild(menu);
    menu.addEventListener('click', function (e) {
      var item = e.target.closest('[data-acc-ref]');
      if (!item || item.disabled) return;
      var grupo = abiertoDesde && abiertoDesde.parentElement;
      var original = grupo && grupo.querySelector('.acc-btn[data-acc-i="' + item.dataset.accRef + '"]');
      cerrarMenu();
      if (original && !original.disabled) original.click();
    });
    menu.addEventListener('keydown', function (e) {
      var items = Array.prototype.slice.call(menu.querySelectorAll('.acc-menu-item:not([disabled])'));
      var i = items.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); (items[i + 1] || items[0]).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (items[i - 1] || items[items.length - 1]).focus(); }
      if (e.key === 'Escape') { var b = abiertoDesde; cerrarMenu(); if (b) b.focus(); }
      if (e.key === 'Tab') cerrarMenu();
    });
    return menu;
  }

  function abrirMenu(boton) {
    var m = asegurarMenu();
    var grupo = boton.parentElement;
    // Solo lo que no se ve suelto en este ancho
    var ocultos = Array.prototype.filter.call(grupo.querySelectorAll('.acc-btn'), function (b) {
      return getComputedStyle(b).display === 'none';
    });
    m.innerHTML = ocultos.map(function (b, k) {
      var tono = (b.className.match(/acc-(azul|indigo|gris|ambar|verde|rojo)/) || [])[1] || 'gris';
      return (b.hasAttribute('data-acc-sep') && k > 0 ? '<div class="acc-menu-sep" role="separator"></div>' : '')
        + '<button type="button" role="menuitem" class="acc-menu-item acc-' + tono + '" data-acc-ref="' + b.dataset.accI + '"' + (b.disabled ? ' disabled' : '') + '>'
        + '<span class="acc-menu-icono"><i data-lucide="' + b.dataset.accIcono + '"></i></span>'
        + '<span>' + App.escapeHtml(b.dataset.tip) + '</span>'
        + '</button>';
    }).join('');
    App.refreshIcons();

    m.hidden = false;
    abiertoDesde = boton;
    posicionar();

    boton.setAttribute('aria-expanded', 'true');
    boton.classList.add('is-open');
    var primero = m.querySelector('.acc-menu-item:not([disabled])');
    if (primero) primero.focus({ preventScroll: true });
  }

  /** Ubica el menú junto a su botón (debajo, o arriba si no cabe). */
  function posicionar() {
    if (!menu || menu.hidden || !abiertoDesde) return;
    var r = abiertoDesde.getBoundingClientRect();
    // El botón salió de la pantalla (o de su tabla): ya no tiene sentido
    if (r.bottom < 0 || r.top > window.innerHeight || (r.width === 0 && r.height === 0)) { cerrarMenu(); return; }
    var alto = menu.offsetHeight;
    var ancho = menu.offsetWidth;
    var arriba = r.bottom + alto + 8 > window.innerHeight && r.top - alto - 8 > 0;
    menu.style.top = (arriba ? r.top - alto - 6 : r.bottom + 6) + 'px';
    menu.style.left = Math.max(8, Math.min(r.right - ancho, window.innerWidth - ancho - 8)) + 'px';
    menu.style.transformOrigin = arriba ? 'bottom right' : 'top right';
  }

  document.addEventListener('click', function (e) {
    var mas = e.target.closest && e.target.closest('.acc-mas');
    if (mas) {
      e.stopPropagation();
      var mismo = abiertoDesde === mas;
      cerrarMenu();
      if (!mismo) abrirMenu(mas);
      return;
    }
    if (menu && !menu.hidden && !menu.contains(e.target)) cerrarMenu();
  }, true);
  // Al desplazar (la página o la tabla a lo ancho) el menú sigue a su botón
  window.addEventListener('scroll', posicionar, true);
  window.addEventListener('resize', cerrarMenu);
  window.addEventListener('hashchange', cerrarMenu);

  // ─── Tooltip (uno solo, flotante) ──────────────────────────
  var tip = null;
  function mostrarTip(el) {
    if (!tip) {
      tip = document.createElement('div');
      tip.className = 'acc-tip';
      tip.setAttribute('role', 'tooltip');
      document.body.appendChild(tip);
    }
    tip.textContent = el.dataset.tip;
    tip.hidden = false;
    var r = el.getBoundingClientRect();
    var w = tip.offsetWidth;
    var h = tip.offsetHeight;
    var top = r.top - h - 8;
    if (top < 4) top = r.bottom + 8;
    tip.style.top = top + 'px';
    tip.style.left = Math.max(6, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 6)) + 'px';
  }
  function ocultarTip() { if (tip) tip.hidden = true; }

  // Solo con ratón: en pantallas táctiles el tooltip estorbaría al tocar
  var conRaton = window.matchMedia && window.matchMedia('(hover: hover)').matches;
  if (conRaton) {
    document.addEventListener('mouseover', function (e) {
      var el = e.target.closest && e.target.closest('.acc-btn[data-tip], .acc-mas[data-tip]');
      if (el && !el.classList.contains('is-open')) mostrarTip(el); else ocultarTip();
    });
    document.addEventListener('click', ocultarTip, true);
    window.addEventListener('scroll', ocultarTip, true);
  }
})();
