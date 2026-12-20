# ModuStore ERP — Demo de ERP Personalizable con CMS Integrado para Tiendas

Demo interactiva de un **ERP modular para comercios** con un **CMS Studio integrado** que permite personalizar en tiempo real la identidad visual, los módulos activos, los campos dinámicos de cada módulo y los widgets del dashboard sin tocar código.

## Características principales

- **Modo ERP (Operación diaria)**
  - **Dashboard configurable:** banda unificada de KPIs, gráfico SVG interactivo de ventas de los últimos 7 días, alertas de stock bajo, últimas ventas con comprobante y accesos rápidos sincronizados.
  - **Punto de Venta (POS):** catálogo buscable con atributos dinámicos del rubro (*Talla/Color*, *Lote/Vencimiento*, *Marca/Garantía*), control de stock disponible, carrito, selección de cliente y método de pago, descuento automático de inventario y comprobante imprimible.
  - **Motor CRUD dinámico:** gestiona *Inventario*, *Ventas* (con anulación/eliminación que repone stock automáticamente), *Clientes*, *Proveedores* y cualquier módulo personalizado.

- **CMS Studio (Personalización en vivo)**
  - **Identidad y tema:** nombre de tienda, subtítulo, logotipo (ícono, iniciales o imagen), paleta de color de marca, estilo de menú lateral, modo claro/oscuro, moneda (`S/`, `$`, `€`) y densidad.
  - **Gestor de módulos + Catálogo para comercios + Creador desde cero:** activa, renombra, reordena módulos, instala módulos listos (*Caja y Gastos*, *Pedidos y Delivery*, *Promociones y Cupones*, *Cambios y Devoluciones*, *Servicio Técnico*, *Personal y Turnos*, *Reservas y Citas*) o crea módulos propios con sus campos iniciales.
  - **Editor de campos y formularios:** agrega, edita, reordena o elimina campos dinámicos (protegiendo los campos base críticos) con vista previa instantánea.
  - **Presets por rubro y Respaldo JSON:** cambia en 1 clic entre *Vela Moda* (Ropa), *Mercado Fresco* (Minimarket/Bodega) y *VoltTech Store* (Electrónica) manteniendo el mismo flujo visual, exporta/importa solo esquema CMS o respaldo completo, y restaura la demo.

- **Video promocional:** incluye [promo-erp-tiendas.mp4](./promo-erp-tiendas.mp4) en Full HD 16:9 con locución en español para presentar la solución a tiendas.

## Requisitos e instalación

- Node.js 20+ y npm

```bash
npm install
npm run dev
```

Abre `http://localhost:5173` en tu navegador.

## Scripts disponibles

- `npm run dev` — Inicia el servidor local de desarrollo (Vite)
- `npm test` — Ejecuta la suite de pruebas automatizadas (Vitest + Testing Library)
- `npm run build` — Verifica tipos con TypeScript y genera el build de producción
