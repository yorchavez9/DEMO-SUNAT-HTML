/**
 * Genera css/tema-oscuro.css.
 *
 * Las pantallas pintan muchos colores con style="" en línea. Para que el modo
 * oscuro los cubra sin tocar cada pantalla, aquí se arma una tabla
 * "color claro → color oscuro" y se emiten reglas por selector de atributo
 * ([style*="color: rgb(15 23 42)"]). Si agregas un color nuevo en línea,
 * súmalo a la tabla y ejecuta:
 *
 *     node css/build-tema-oscuro.js
 */
const fs = require('fs');
const path = require('path');

const D = 'html[data-theme="dark"]';

// Paleta del modo oscuro
const C = {
  pagina: '#060B11' /* fondo de todo el sistema */,
  sup: '#080D14' /* tarjetas, menú, barra: casi idéntico al fondo */,
  sutil: '#090F16',
  relleno: '#0B111A',
  rellenoHover: '#0E1520',
  fuerte: '#141C28',
  borde: '#0B111A',
  bordeFuerte: '#111923',
  t1: 'rgb(241 245 249)',
  t2: 'rgb(203 213 225)',
  t3: 'rgb(148 163 184)',
  t4: 'rgb(100 116 139)',
  t5: 'rgb(71 85 105)',
};

// Fondos en línea: [claro, oscuro]
const FONDOS = [
  ['white', C.sup],
  ['rgb(248 250 252)', C.sutil],
  ['rgb(241 245 249)', C.relleno],
  ['rgb(243 244 246)', C.relleno],
  ['rgb(226 232 240)', C.rellenoHover],
  ['rgb(203 213 225)', C.fuerte],
  ['rgb(254 242 242)', 'rgb(127 29 29 / 0.25)'],
  ['rgb(254 226 226)', 'rgb(127 29 29 / 0.4)'],
  ['rgb(255 237 213)', 'rgb(124 45 18 / 0.35)'],
  ['rgb(219 234 254)', 'rgb(30 58 138 / 0.45)'],
  ['rgb(239 246 255)', C.sutil], // recuadros informativos: neutro, sin azul
  ['rgb(238 242 255)', 'rgb(49 46 129 / 0.4)'],
  ['rgb(240 253 244)', 'rgb(20 83 45 / 0.3)'],
  ['rgb(220 252 231)', 'rgb(20 83 45 / 0.45)'],
  ['rgb(254 243 199)', 'rgb(120 53 15 / 0.4)'],
  ['rgb(255 251 235)', 'rgb(120 53 15 / 0.25)'],
  ['rgb(254 249 195)', 'rgb(113 63 18 / 0.4)'],
];

// Textos en línea: [claro, oscuro]
const TEXTOS = [
  ['rgb(15 23 42)', C.t1],
  ['rgb(30 41 59)', C.t1],
  ['rgb(51 65 85)', C.t2],
  ['rgb(71 85 105)', C.t3],
  ['rgb(75 85 99)', C.t3],
  ['rgb(100 116 139)', C.t3],
  ['rgb(148 163 184)', C.t4],
  ['rgb(203 213 225)', C.t5],
  ['rgb(185 28 28)', 'rgb(252 165 165)'],
  ['rgb(153 27 27)', 'rgb(252 165 165)'],
  ['rgb(190 40 40)', 'rgb(252 165 165)'],
  ['rgb(22 101 52)', 'rgb(134 239 172)'],
  ['rgb(21 128 61)', 'rgb(134 239 172)'],
  ['rgb(154 52 18)', 'rgb(253 186 116)'],
  ['rgb(194 65 12)', 'rgb(253 186 116)'],
  ['rgb(30 64 175)', 'rgb(147 197 253)'],
  ['rgb(29 78 216)', 'rgb(147 197 253)'],
  ['rgb(55 48 163)', 'rgb(165 180 252)'],
  ['rgb(37 99 235)', 'rgb(96 165 250)'],
  ['rgb(146 64 14)', 'rgb(252 211 77)'],
  ['rgb(133 77 14)', 'rgb(252 211 77)'],
  ['rgb(180 83 9)', 'rgb(252 211 77)'],
];

// Bordes en línea: [claro, oscuro]
const BORDES = [
  ['rgb(241 245 249)', C.borde],
  ['rgb(226 232 240)', C.bordeFuerte],
  ['rgb(191 219 254)', 'rgb(30 64 175)'],
];

// "background: X" y "background:X" (con y sin espacio)
function selectores(props, valor) {
  const out = [];
  props.forEach((p) => {
    out.push(`${D} [style*="${p}: ${valor}"]`);
    out.push(`${D} [style*="${p}:${valor}"]`);
  });
  return out.join(',\n');
}

const fijo = `/* ═════════════════════════════════════════════════════════
   MODO OSCURO — ARCHIVO GENERADO por css/build-tema-oscuro.js

   Se activa con <html data-theme="dark"> (script del <head> en
   index.html y App.setTema en js/utils.js). Va cargado al final para
   pisar los colores de las demás hojas.

   Las reglas de "Colores en línea" usan !important porque un
   style="" en línea gana a cualquier hoja de estilos.
   ═════════════════════════════════════════════════════════ */

${D} {
  color-scheme: dark;
  --menu-borde: ${C.borde};
  --foco: rgb(59 130 246);
}

/* tabla.css declara sus variables en div.dt-container: se pisan ahí */
${D} div.dt-container {
  --dt-primario: rgb(59 130 246);
  --dt-primario-suave: rgb(59 130 246 / 0.15);
  --dt-primario-anillo: rgb(59 130 246 / 0.3);
  --dt-texto: ${C.t1};
  --dt-texto-tenue: ${C.t3};
  --dt-relleno: ${C.relleno};
  --dt-relleno-hover: ${C.rellenoHover};
}

/* ── Base ───────────────────────────────────────────────── */
${D} body,
${D} .app-shell { background-color: ${C.pagina}; color: ${C.t1}; }

${D} .card,
${D} .app-sidebar,
${D} .btn-expandir,
${D} .bg-white { background: ${C.sup} !important; }
${D} .card { box-shadow: none; }
${D} .app-topbar { background: rgb(8 13 20 / 0.92); }

${D} .page-title,
${D} .section-title,
${D} .app-sidebar-titulo,
${D} .app-topbar-nombre,
${D} .app-topbar-usuario-nombre { color: ${C.t1}; }
${D} .label,
${D} .app-sidebar-desc,
${D} .app-topbar-usuario-login { color: ${C.t3}; }

/* ── Botones ────────────────────────────────────────────── */
${D} .btn-secondary { background-color: ${C.relleno}; color: ${C.t1}; }
${D} .btn-secondary:hover:not(:disabled) { background-color: ${C.rellenoHover}; }
${D} .btn-ghost { color: ${C.t2}; }
${D} .btn-ghost:hover:not(:disabled),
${D} .btn-menu:hover,
${D} .btn-expandir:hover { background-color: ${C.relleno}; color: ${C.t1}; }
${D} .btn-menu,
${D} .btn-expandir { color: ${C.t3}; }

/* ── Campos ─────────────────────────────────────────────── */
${D} .input,
${D} .vselect__control,
${D} .vselect__search { background-color: ${C.relleno}; color: ${C.t1}; }
${D} .input:hover:not(:disabled):not(:focus),
${D} .vselect__control:hover:not(:disabled) { background-color: ${C.rellenoHover}; }
${D} .input:focus,
${D} .input-inline:focus,
${D} .vselect.is-open .vselect__control,
${D} .vselect__search:focus { background-color: ${C.pagina}; }
${D} .input:disabled,
${D} .vselect.is-disabled .vselect__control { background-color: ${C.sutil}; color: ${C.t4}; }
${D} .input::placeholder,
${D} .vselect__search::placeholder,
${D} .vselect__label.is-placeholder { color: ${C.t4}; }
${D} .input-inline { color: ${C.t1}; }
${D} .input-inline:hover:not(:focus),
${D} .vselect--inline .vselect__control:hover:not(:disabled) { background-color: ${C.relleno}; }
${D} select option { background: ${C.sup}; color: ${C.t1}; }
${D} input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(0.8); }

/* ── Select propio ──────────────────────────────────────── */
${D} .vselect__panel { background: ${C.sup}; box-shadow: 0 16px 40px -12px rgb(0 0 0 / 0.6); }
${D} .vselect__option { color: ${C.t2}; }
${D} .vselect__option.is-active { background-color: ${C.relleno}; }
${D} .vselect__option.is-selected { color: rgb(96 165 250); }
${D} .vselect__option.is-selected.is-active { background-color: ${C.relleno}; }
${D} .vselect__option.is-disabled,
${D} .vselect__group,
${D} .vselect__empty,
${D} .vselect__search-icon,
${D} .vselect__clear { color: ${C.t4}; }
${D} .vselect__arrow,
${D} .vselect__loading { color: ${C.t3}; }
${D} .vselect__clear:hover { background-color: ${C.rellenoHover}; color: ${C.t1}; }
${D} .vselect__check { color: rgb(96 165 250); }

/* ── Tablas ─────────────────────────────────────────────── */
${D} .table-std thead { background-color: ${C.sutil}; }
${D} .table-std thead th { color: ${C.t2}; }
${D} .table-std tbody td { color: ${C.t2}; }
${D} .table-std tbody tr:hover,
${D} table.dataTable.table-std tbody > tr:hover { background-color: ${C.sutil}; }
${D} .table-std th,
${D} .table-std td,
${D} table.dataTable > thead > tr > th,
${D} table.dataTable > tbody > tr > td { border-color: ${C.borde} !important; }
${D} div.dt-container div.dt-search input.dt-input:focus,
${D} div.dt-container div.dt-length select.dt-input:focus,
${D} div.dt-container div.dt-processing { background-color: ${C.pagina}; }
${D} div.dt-container div.dt-paging button.dt-paging-button { color: ${C.t3}; }
${D} div.dt-container div.dt-paging span.ellipsis,
${D} table.dataTable td.dt-empty { color: ${C.t4}; }

/* ── Menú lateral ───────────────────────────────────────── */
${D} .nav-link,
${D} .nav-group-btn { color: ${C.t2}; }
${D} .nav-link-sub { color: ${C.t3}; }
${D} .nav-group-btn.has-active { color: ${C.t1}; }
${D} .nav-link:hover:not(.active),
${D} .nav-group-btn:hover { background-color: ${C.relleno}; }
${D} .nav-section-label,
${D} .nav-chevron { color: ${C.t4}; }
${D} .app-overlay { background: rgb(0 0 0 / 0.6); }

/* ── Configuración (estilos propios de la pantalla) ─────── */
${D} .cfg-nav-item:hover:not(.is-active) { background: ${C.relleno}; }
${D} .cfg-nav-item.is-active { background: ${C.sup}; box-shadow: none; }
${D} .cfg-nav-item.is-active .cfg-nav-label { color: ${C.t1}; }
${D} .cfg-nav-label { color: ${C.t3}; }
${D} .cfg-nav-desc { color: ${C.t4}; }
${D} .cfg-nav-num { background: ${C.relleno}; color: ${C.t3}; }
${D} .cfg-nav-item:hover:not(.is-active) .cfg-nav-num { background: ${C.fuerte}; }
${D} .cfg-nav-item.is-done .cfg-nav-num { background: rgb(30 58 138 / 0.45); }

/* ── Botón flotante de tema (login y registro) ──────────── */
.tema-flotante {
  position: fixed;
  top: calc(1rem + env(safe-area-inset-top, 0px));
  right: calc(1rem + env(safe-area-inset-right, 0px));
  z-index: 30;
}
.tema-flotante .tema-boton { display: inline-flex; position: static; }
.tema-flotante .tema-boton svg { width: 1.125rem; height: 1.125rem; }

/* ── Barra de desplazamiento ────────────────────────────── */
${D} ::-webkit-scrollbar-thumb { background-color: ${C.bordeFuerte}; }
${D} ::-webkit-scrollbar-thumb:hover { background-color: ${C.fuerte}; }

/* ── Colores en línea (style="...") ─────────────────────── */
`;

let out = fijo;
FONDOS.forEach(([claro, oscuro]) => {
  out += selectores(['background', 'background-color'], claro) + ` { background-color: ${oscuro} !important; }\n`;
});
TEXTOS.forEach(([claro, oscuro]) => {
  // [style*="color: X"] también calzaría con "background-color: X": se usa
  // :not() para no pintar de texto un fondo
  const s = [`${D} [style*="color: ${claro}"]:not([style*="background-color: ${claro}"])`,
             `${D} [style*="color:${claro}"]:not([style*="background-color:${claro}"])`].join(',\n');
  out += s + ` { color: ${oscuro} !important; }\n`;
});
BORDES.forEach(([claro, oscuro]) => {
  out += `${D} [style*="solid ${claro}"] { border-color: ${oscuro} !important; }\n`;
});
// Fondo de página del login y el registro
out += `${D} [style*="min-height: 100vh"][style*="background: rgb(241 245 249)"] { background-color: ${C.pagina} !important; }\n`;

fs.writeFileSync(path.join(__dirname, 'tema-oscuro.css'), out);
console.log('css/tema-oscuro.css generado — ' + (out.length / 1024).toFixed(1) + ' KB');
