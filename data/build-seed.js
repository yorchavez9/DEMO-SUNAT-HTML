/**
 * Genera data/seed.js a partir de los JSON de esta carpeta.
 *
 * Por qué existe: el navegador bloquea fetch() cuando la página se abre con
 * doble clic (file://), así que el sistema no puede leer los .json directamente.
 * Un <script src> sí funciona en file://, por eso los mismos datos se vuelcan a
 * data/seed.js y el sistema lee de ahí.
 *
 * Qué lleva la semilla: los rubros (solo para la identidad visual — nombre,
 * icono y color), la ficha vacía de la empresa y el catálogo de ejemplo
 * (catalogo.json: categorías y productos con stock de todos los tipos
 * tributarios), que el sistema carga la primera vez que se abre.
 *
 * Los .json siguen siendo la fuente editable. Después de tocarlos, ejecuta:
 *
 *     node data/build-seed.js
 *
 * desde la carpeta demo-sunat-html.
 */
const fs = require('fs');
const path = require('path');

const DIR = __dirname;

function leer(ruta) {
  return JSON.parse(fs.readFileSync(ruta, 'utf8'));
}

const rubros = leer(path.join(DIR, 'rubros.json'));
const empresa = leer(path.join(DIR, 'empresa.json'));
const catalogo = leer(path.join(DIR, 'catalogo.json'));
delete catalogo._nota;

// Comprobaciones mínimas: sin esto un rubro mal escrito rompe la marca en
// silencio (el sidebar se quedaría sin icono ni color).
const problemas = [];
const vistos = new Set();

rubros.forEach((r, i) => {
  ['id', 'nombre', 'icono', 'color'].forEach((campo) => {
    if (!r[campo]) problemas.push(`rubro #${i + 1}: falta "${campo}"`);
  });
  if (vistos.has(r.id)) problemas.push(`rubro "${r.id}" está repetido`);
  vistos.add(r.id);
});

const AFECTACIONES = ['10', '11', '12', '13', '14', '15', '16', '17', '20', '21', '30', '31', '32', '33', '34', '35', '36', '37', '40'];
const categorias = new Set(catalogo.categorias.map((c) => c.nombre));
const codigos = new Set();
catalogo.productos.forEach((pr) => {
  const id = pr.codigo || '(sin código)';
  ['codigo', 'descripcion', 'unidad', 'tip_afe_igv'].forEach((campo) => {
    if (pr[campo] == null || pr[campo] === '') problemas.push(`producto ${id}: falta "${campo}"`);
  });
  if (codigos.has(pr.codigo)) problemas.push(`producto ${id} está repetido`);
  codigos.add(pr.codigo);
  if (!categorias.has(pr.categoria)) problemas.push(`producto ${id}: la categoría "${pr.categoria}" no está en "categorias"`);
  if (AFECTACIONES.indexOf(pr.tip_afe_igv) === -1) problemas.push(`producto ${id}: tip_afe_igv "${pr.tip_afe_igv}" no es del Cat. 07`);
  if (!(Number(pr.precio_unitario) > 0)) problemas.push(`producto ${id}: precio_unitario inválido`);
  if (pr.cod_producto_sunat && !/^[0-9]{8}$/.test(pr.cod_producto_sunat)) problemas.push(`producto ${id}: cod_producto_sunat debe tener 8 dígitos`);
});

if (!('rubro' in empresa)) problemas.push('empresa.json debe tener la clave "rubro"');

if (problemas.length) {
  console.error('ERROR:\n  - ' + problemas.join('\n  - '));
  process.exit(1);
}

const semilla = { rubros: rubros, empresa: empresa, catalogo: catalogo };

const cabecera = [
  '/* ARCHIVO GENERADO — no lo edites a mano.',
  ' *',
  ' * Fuente: data/rubros.json, data/empresa.json y data/catalogo.json',
  ' * Regenerar:  node data/build-seed.js',
  ' *',
  ' * Se carga con <script src> para que el sistema funcione al abrir',
  ' * index.html con doble clic (file://), donde fetch() está bloqueado.',
  ' *',
  ' * Trae los rubros (identidad visual), la ficha vacía de la empresa y el',
  ' * catálogo de ejemplo que se carga la primera vez que se abre el sistema.',
  ' */',
  'var App = window.App || (window.App = {});',
  '',
  'App.SEED = ',
].join('\n');

fs.writeFileSync(
  path.join(DIR, 'seed.js'),
  cabecera + JSON.stringify(semilla) + ';\n'
);

const kb = (fs.statSync(path.join(DIR, 'seed.js')).size / 1024).toFixed(1);
console.log('data/seed.js generado — ' + kb + ' KB');
console.log('  rubros: ' + rubros.map((r) => r.id).join(', '));
console.log('  catálogo: ' + catalogo.categorias.length + ' categorías, ' + catalogo.productos.length + ' productos');
