# Sistema de facturación electrónica — HTML + JavaScript

Sistema de facturación electrónica SUNAT listo para usar: **descargas, configuras tus credenciales y emites**. Viene con un catálogo de ejemplo (categorías y productos con stock de todos los tipos tributarios) y además gestiona productos, clientes, proveedores, compras e inventario.

HTML y JavaScript puros: sin `import`/`export`, sin bundler, sin build. Todo vive en el namespace global `App`.

## Cómo empezar

1. Descarga o clona el repositorio y ábrelo con un servidor web (Laragon, XAMPP, `python -m http.server 8765`…) o con doble clic en `index.html`.
2. **Crea tu usuario** (la primera vez el sistema pide registrar al primer usuario).
3. En **Configuración → Conexión** ingresa la URL base, `X-Api-Key` y `X-Api-Secret` de la API SUNAT, y **Probar conexión**.
4. Opcional: token de **apisperu.com** o **api.json.pe** para autocompletar clientes por RUC/DNI.
5. Emite: el catálogo ya tiene productos con stock.

## Catálogo de ejemplo

Al abrir el sistema se cargan solos **15 categorías y 47 productos** (40 con stock inicial, 7 servicios sin control de stock), todos con código de producto SUNAT válido (catálogo 25):

| Categoría | Para probar |
|---|---|
| Tecnología, Ferretería, Abarrotes, Bebidas, Farmacia | Gravado con IGV (10) |
| Licores (ISC) | ISC sistema al valor (Cat. 08) + IGV |
| Arroz pilado (IVAP) | IVAP 4% (17) |
| Frutas y verduras, Libros | Exonerado (20) |
| Educación | Inafecto (30) |
| Exportación | Exportación (40) con tipo de operación 0200 |
| Combustibles | Percepción del IGV |
| Servicios | Detracción (contabilidad, transporte de carga, alquiler, mantenimiento…) |
| Bolsas plásticas | ICBPER S/ 0.50 por unidad |
| Promocionales | Gratuitos: retiro (13), publicidad (14), bonificación (15) |

Se agrega una sola vez por navegador y **solo suma**: no toca los productos que ya tengas, y si borras alguno del ejemplo no reaparece. Si vaciaste el sistema y lo quieres de vuelta: **Configuración → Sistema → Cargar catálogo de ejemplo**.

Para cambiar el catálogo que trae el proyecto edita `data/catalogo.json` y ejecuta `node data/build-seed.js`. Si agregas productos, sube `"version"` para que también lleguen a quienes ya usaban el sistema.

## Comprobantes

- **Factura y boleta** — todas las afectaciones del Cat. 07 (gravado, exonerado, inafecto, exportación, IVAP y gratuitas), ISC, ICBPER, código SUNAT por ítem, descuentos por línea y globales, contado o crédito con cuotas, tipo de operación (Cat. 51), anticipos, guías relacionadas, **detracción** (Cat. 54) y **percepción** (Cat. 22). Envío automático, manual o, en boletas, por Resumen Diario.
- **Notas de crédito y débito** — motivos de los catálogos 09 y 10, sobre factura o boleta, en PEN/USD/EUR; la NC motivo 13 corrige cuotas.
- **Guía de remisión remitente (09)** — transporte público o privado, vehículo M1/L, entre establecimientos, varios conductores y vehículos secundarios.
- **Guía de remisión transportista (31)** — remitente, documento relacionado (Cat. 61), TUCE, subcontratación y pagador del flete.
- **Resumen diario, anulaciones y consultas** — listado por tipo con descarga de PDF (ticket 58/80, A4, A5), XML y CDR.

## Gestión del negocio

- **Productos** — código interno y SUNAT, unidad de medida, precio, costo, afectación al IGV, ISC, ICBPER y control de stock.
- **Categorías**, **Clientes** y **Proveedores** — con consulta de RUC/DNI vía apisperu.com o api.json.pe (si hay token de apisperu se usa primero, con api.json.pe de respaldo).
- **Inventario** — stock, alertas de mínimo, valor del inventario, ajustes e historial. Se mueve solo: las **compras** suman y las **facturas y boletas emitidas** restan.

## Modo claro y oscuro

El botón de sol/luna de la barra superior (y en la esquina del login) cambia entre modo claro y oscuro. La elección se recuerda en el navegador; si nunca se eligió, se usa la del sistema operativo. Los colores del modo oscuro están en `css/tema-oscuro.css`, que se genera con `node css/build-tema-oscuro.js`.

## Dónde viven los datos

Todo se guarda en el `localStorage` del navegador: el navegador no puede escribir en el disco. Para respaldar o llevar los datos a otro equipo: **Configuración → Sistema → Exportar / Importar JSON**. Ahí mismo están **Borrar los datos** (deja el sistema vacío) y **Restablecer todo** (como recién descargado: vuelve el catálogo de ejemplo y pide crear usuario).

## Estructura

```
├── index.html               Shell SPA (Tailwind + Lucide + Chart.js por CDN)
├── css/                     Estilos
├── data/
│   ├── catalogo.json        Catálogo de ejemplo (categorías y productos con stock)
│   ├── rubros.json          Rubros: nombre, ícono y color del sistema
│   ├── empresa.json         Ficha vacía de la empresa
│   ├── build-seed.js        Valida los JSON y genera seed.js
│   └── seed.js              GENERADO — se carga con <script> (funciona en file://)
└── js/
    ├── store/db.js          App.DB — catálogo inicial, CRUD, stock y respaldo
    ├── api.js               Cliente HTTP de la API SUNAT y consulta RUC/DNI
    ├── components/
    │   ├── sunat.js         Catálogos SUNAT y bloques de detracción, percepción, anticipos y guías
    │   ├── itemsTable.js    Ítems: afectaciones, ISC, ICBPER y totales
    │   └── ...
    └── pages/
        ├── comprobanteVenta.js   Factura y boleta
        ├── notaComprobante.js    Nota de crédito y débito
        ├── newDispatchGuide.js   Guía remitente y transportista
        └── ...
```
