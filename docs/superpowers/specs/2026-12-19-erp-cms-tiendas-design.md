# Diseño: Demo de ERP Personalizable con CMS Integrado para Tiendas

**Fecha:** 2026-12-19  
**Estado:** Aprobado (con ampliación de catálogo de módulos por rubro + creador libre)

## 1. Intención y Por Qué

Construir una demo interactiva y autocontenida de un **ERP para tiendas (retail)** que incorpore su propio **CMS Studio** para personalizar el ERP y sus módulos en tiempo real sin tocar código.

El objetivo principal es demostrar visual y funcionalmente cómo una sola plataforma ERP se adapta a distintos rubros de tiendas (ropa, minimarket/bodega, electrónica o cualquier negocio personalizado): cambiando identidad visual, activando o creando módulos, editando los campos de cada módulo y viendo cómo las tablas, formularios, dashboard y el Punto de Venta (POS) responden al instante.

## 2. Objetivos, No-Objetivos y Anti-Objetivos

### Objetivos
- **Demo lista al abrir:** arranca con datos realistas en español y un preset de tienda activo, sin login ni configuración previa.
- **Arquitectura verdaderamente dirigida por esquema (schema-driven):** toda la interfaz del ERP (menú lateral, etiquetas, tablas, filtros, formularios CRUD, widgets del dashboard y metadatos visibles en POS) se renderiza dinámicamente a partir de un objeto de configuración `ErpConfig` editable desde el CMS.
- **Flujo operativo real de tienda:** registrar una venta en el POS descuenta automáticamente el stock en Inventario, genera el registro en Ventas, muestra comprobante de venta y actualiza los KPIs y gráficos del Dashboard.
- **Personalización profunda de módulos:** desde el CMS se pueden activar/desactivar, renombrar, reordenar módulos existentes, **crear módulos nuevos desde cero**, y añadir/editar/ocultar/reordenar campos dinámicos en cualquier módulo de datos.
- **Presets por rubro en 1 clic:** cambiar entre *Tienda de Ropa*, *Minimarket / Bodega* y *Electrónica* transforma marca, paleta, campos personalizados, módulos activos y datos de ejemplo.
- **Persistencia y portabilidad local:** los cambios se guardan automáticamente en `localStorage`, con opciones para restaurar la demo de fábrica y exportar/importar la configuración completa en JSON.

### No-Objetivos
- Backend propio, base de datos remota o sincronización multi-dispositivo.
- Autenticación real de usuarios o control de permisos en servidor.
- Pasarela de pagos real, facturación electrónica fiscal o tienda/catálogo e-commerce público (descartado al elegir la opción 1).

### Anti-Objetivos
- **CMS decorativo o desconectado:** ningún control del CMS puede ser falso; todo cambio debe impactar el ERP operativo de forma real e inmediata.
- **Ruptura de integridad al personalizar:** editar o quitar campos nunca debe romper el POS ni las vistas de tabla; los campos críticos del negocio (ej. nombre, precio y stock de producto) pueden renombrarse y reordenarse, pero no eliminarse.
- **Estética genérica saturada:** evitar interfaces recargadas o con gradientes llamativos sin propósito; el ERP debe lucir sobrio, legible y profesional, donde el color de marca definido en el CMS guíe los acentos con buen contraste.

## 3. Restricciones

- **Idioma:** Interfaz y datos de ejemplo completamente en español.
- **Entorno:** Corre localmente con Node.js (`npm install` y `npm run dev`) y compila limpio con TypeScript y Vite (`npm run build`).
- **Persistencia:** `localStorage` con versión de esquema (`schemaVersion`) para evitar estados corruptos si la estructura evoluciona.

## 4. Enfoques Considerados

1. **SPA con React + Vite + TypeScript + Tailwind CSS + `localStorage` + JSON export/import *(Elegido)***
   - **Ventajas:** Arranque inmediato sin configurar base de datos, reactividad instantánea entre CMS y ERP, arquitectura limpia por componentes fácil de extender por un equipo.
   - **Trade-off:** Los datos viven en el navegador local, no en un servidor compartido.
2. **Full-stack con Next.js + SQLite *(Descartado)***
   - **Ventajas:** Persistencia real en archivo de base de datos y API REST.
   - **Trade-off:** Sobrecarga de migraciones, API y mantenimiento innecesaria para el objetivo de una demo interactiva inmediata.
3. **HTML + CSS + JS estático sin build *(Descartado)***
   - **Ventajas:** Cero dependencias.
   - **Trade-off:** Difícil de mantener al construir un motor dinámico de formularios, tablas, estado relacional POS-Inventario y editor CMS.

## 5. Arquitectura y Diseño Funcional

### 5.1 Shell de la Aplicación y Dos Modos
La aplicación comparte una barra superior persistente y un menú lateral (sidebar) alimentados en vivo por `ErpConfig`:
- **Conmutador principal de modo:** `Modo ERP` (operación de la tienda) ↔ `CMS Studio` (personalización del ERP).
- **Barra superior:** marca/logo de la tienda, indicador del preset activo con cambio rápido, buscador rápido en modo ERP, y acceso rápido a restaurar/exportar.
- **Sidebar en vivo:** refleja al instante el nombre de la tienda, logo, estilo del sidebar, orden, íconos y nombres de los módulos habilitados — incluso mientras el usuario los edita desde el CMS.

### 5.2 Motor Dirigido por Esquema (`ErpConfig`)

```ts
type FieldType = 'text' | 'number' | 'currency' | 'select' | 'date' | 'boolean' | 'badge';

interface FieldConfig {
  id: string;
  key: string;            // clave en el objeto registro
  label: string;          // etiqueta visible en tabla y formulario
  type: FieldType;
  required?: boolean;
  showInTable: boolean;
  showInForm: boolean;
  showInPos?: boolean;    // para mostrar metadatos clave en tarjetas del POS (ej. Talla o Lote)
  options?: string[];     // para select / badge
  isCore?: boolean;       // true en campos protegidos (renombrables/reordenables, no eliminables)
}

interface ModuleConfig {
  id: string;
  type: 'system_dashboard' | 'system_pos' | 'collection';
  name: string;
  singularName: string;
  description: string;
  icon: string;           // identificador dentro del catálogo curado de íconos Lucide
  enabled: boolean;
  order: number;
  isSystem: boolean;      // los módulos creados por el usuario tienen isSystem: false y pueden borrarse
  fields?: FieldConfig[]; // presente cuando type === 'collection'
}
```

- **Branding y Tema (`BrandingConfig`):**
  - `storeName`, `tagline`, `logoType` (`icon` | `initials` | `imageUrl`), `logoValue`
  - `primaryColor` (paleta de colores curados + selector libre hex)
  - `themeMode` (`light` | `dark`)
  - `sidebarStyle` (`light` | `dark` | `brand`)
  - `currencySymbol` (`S/` | `$` | `€`)
  - `density` (`comfortable` | `compact`)
- **Dashboard (`DashboardWidgetConfig[]`):**
  ```ts
  interface DashboardWidgetConfig {
    id: string;
    kind: 'kpi' | 'panel';
    widgetType:
      | 'kpi_sales_today'
      | 'kpi_low_stock'
      | 'kpi_customers'
      | 'kpi_avg_ticket'
      | 'chart_sales_7d'
      | 'list_low_stock'
      | 'list_recent_sales'
      | 'quick_actions';
    title: string;
    enabled: boolean;
    order: number;
    width?: 'half' | 'full'; // aplica a kind === 'panel' (decisión propuesta)
  }
  ```
  - Widgets KPI (banda superior de 1 a 4 tarjetas en el orden configurado): Ventas del día / totales, Productos con stock bajo, Clientes registrados, Ticket promedio.
  - Widgets Panel (grilla principal de 2 columnas con ancho configurable `half` o `full`): Gráfico de ventas de los últimos 7 días, Alertas de stock bajo, Últimas ventas registradas y Accesos rápidos (generados dinámicamente según los módulos activos + acceso a CMS Studio).

### 5.3 Módulos del ERP (Modo Operación)
1. **Dashboard:** renderiza únicamente los widgets activos en el orden y ancho (`half`/`full` para paneles) definidos en el CMS. Si un módulo fuente está desactivado (ej. `customers`), el widget dependiente se oculta o muestra un aviso discreto con enlace al CMS.
2. **Punto de Venta (POS):**
   - Catálogo buscable y filtrable por categoría desde el módulo `inventory`, mostrando los campos marcados con `showInPos` (por ejemplo *Talla / Color* en ropa o *Lote / Vencimiento* en minimarket).
   - Carrito lateral con ajuste de cantidades, validación contra stock disponible, selección de cliente opcional (visible si `customers` está activo; si no, usa *"Cliente general"*) y método de pago (Efectivo, Tarjeta, Yape/Transferencia).
   - Al confirmar cobro: descuenta stock en `inventory`, inserta la venta en `sales` con su detalle estructurado `lineItems` (`productId`, `productName`, `sku`, `qty`, `unitPrice`, `subtotal`) y muestra modal de comprobante listo para imprimir o cerrar.
   - Si `inventory` o `sales` se desactivan en el CMS, el POS muestra un aviso claro explicando la dependencia y un botón de 1 clic para reactivar el módulo sin perder datos.
3. **Módulos de Colección Dinámica (Motor CRUD Unificado):**
   - Usado por **Inventario (`inventory`)**, **Ventas (`sales`)**, **Clientes (`customers`)**, **Proveedores (`suppliers`)** y cualquier **módulo personalizado** creado en el CMS.
   - Renderiza automáticamente:
     - Barra de búsqueda y filtro por campos tipo `select`/`badge` o `boolean`.
     - Tabla con columnas según `showInTable` y formateo por tipo (`currency` usa `currencySymbol`, `badge` muestra pill de estado, `boolean` muestra Sí/No, alertas visuales si `stock <= minStock` en Inventario).
     - Drawer/Modal de creación y edición generado dinámicamente desde `showInForm` con validación de `required`.
     - Acciones de editar y eliminar registro (con confirmación para evitar borrados accidentales).
   - **Comportamiento específico de `sales` *(decisión propuesta)*:**
     - El botón primario *"Nueva venta"* redirige al POS (para garantizar integridad de stock y `lineItems`).
     - Cada fila de `sales` permite **ver/reimprimir comprobante** (usando sus `lineItems`, también accesible desde *"Últimas ventas"* en el Dashboard) y **editar** sus campos CMS personalizados o cambiar `status` (`Completada` ↔ `Anulada`).
     - Al anular una venta (`Completada` → `Anulada`) o eliminarla, el stock de sus `lineItems` se repone automáticamente en `inventory`, y las ventas anuladas se excluyen de los KPIs de ingresos y ticket promedio del Dashboard.

### 5.4 Secciones del CMS Studio (Modo Personalización)
1. **Identidad y Tema:** editar nombre de tienda, subtítulo, logo, color primario, estilo de sidebar, modo claro/oscuro, moneda y densidad. Los cambios se aplican en vivo sobre todo el shell.
2. **Gestor de Módulos (Biblioteca + Creador Libre):**
   - Activar/desactivar cualquier módulo (impidiendo desactivar todos a la vez). Desactivar un módulo no borra sus registros, pero sí tiene efecto funcional real: lo quita del sidebar/accesos rápidos, oculta el selector de clientes en POS si `customers` está inactivo y muestra avisos de dependencia en CMS/POS si se desactiva `inventory` o `sales` *(decisión propuesta)*.
   - Reordenar módulos (subir/bajar) actualizando el sidebar en vivo.
   - Editar nombre, nombre singular, descripción e ícono.
   - **Catálogo de módulos listos para comercios (1 clic):** galería dentro del CMS para instalar módulos adicionales según lo que necesite el negocio (ej. *Caja y Gastos*, *Pedidos y Delivery*, *Promociones y Cupones*, *Cambios y Devoluciones*, *Servicio Técnico / Garantías*, *Personal y Turnos*, *Reservas / Citas*), cada uno con sus campos recomendados y registros iniciales editables.
   - **Crear módulo desde cero:** asistente interactivo donde el comercio define nombre, singular, descripción, ícono y campos iniciales (con tipos, opciones y visibilidad); el módulo aparece inmediatamente en el sidebar del ERP listo para usar y seguir personalizando sus campos.
   - Eliminar módulos agregados/personalizados (no de sistema).
3. **Editor de Campos y Formularios:**
   - Selector de módulo de colección.
   - Lista ordenada de campos con controles para: agregar campo nuevo, editar etiqueta/tipo/opciones, marcar obligatorio, alternar visibilidad en Tabla / Formulario / POS, reordenar y eliminar (si `!isCore`).
   - Vista previa instantánea de una fila de tabla y del formulario resultante del módulo seleccionado.
4. **Constructor del Dashboard:** activar/desactivar widgets, renombrar títulos, reordenarlos y elegir ancho (`Media` / `Completa`) en los widgets tipo panel.
5. **Presets de Tienda y Respaldo JSON:**
   - 3 presets completos intercambiables en 1 clic (con aviso de confirmación si hay cambios):
     - **Vela Moda (Tienda de Ropa):** acento índigo, moneda `S/`, campos de inventario *Talla, Color, Temporada, Material*, módulo extra *Cambios y Devoluciones*.
     - **Mercado Fresco (Minimarket / Bodega):** acento esmeralda, moneda `S/`, campos de inventario *Lote, Fecha de Vencimiento, Unidad, Refrigerado*, módulo extra *Pedidos a Proveedores*.
     - **VoltTech Store (Electrónica):** acento azul técnico, moneda `$`, campos de inventario *Marca, N° de Serie, Garantía (meses), Condición*, módulo extra *Servicio Técnico*.
   - **Exportar JSON:** permite elegir entre exportar **solo esquema CMS** (`kind: 'schema'`) o **respaldo completo** (`kind: 'full'`, esquema + registros).
   - **Importar JSON *(decisión propuesta)*:** valida la estructura y `schemaVersion`. Si el archivo es `schema`, reemplaza `ErpConfig` preservando los registros existentes de los módulos cuyo `id` coincida (los campos nuevos muestran `—` y los módulos nuevos arrancan vacíos). Si el archivo es `full`, solicita confirmación y reemplaza tanto esquema como registros.
   - **Restaurar Demo:** restablece el preset actual a su estado limpio inicial.

### 5.5 Flujo de Integridad de Datos
- **Campos protegidos (`isCore`):**
  - En `inventory`: `name`, `sku`, `price`, `stock`, `minStock`, `category` no se pueden eliminar (sí renombrar, reordenar u ocultar de tabla si el usuario quiere).
  - En `sales`: `code`, `date`, `customerName`, `paymentMethod`, `total`, `status` son `isCore`.
  - En `customers`: `name` es `isCore`.
- **Registros existentes al agregar/eliminar campos:**
  - Al agregar un campo nuevo a un módulo, los registros previos muestran `—` en tabla y el valor por defecto al editarlos.
  - Al eliminar un campo personalizado, desaparece de tabla y formularios sin afectar los demás datos del registro.
- **Si se desactiva el módulo activo actualmente:** la navegación redirige automáticamente al primer módulo habilitado.

## 6. Decisiones Delegadas al Implementador

Las siguientes decisiones quedan a criterio del implementador durante el plan y la construcción:
- Estructura exacta de carpetas dentro de `src/` y manejo de estado (Context + Reducer o Zustand).
- Catálogo exacto de íconos Lucide disponibles en el selector del CMS y generación de tokens CSS derivados del color primario elegido (asegurando contraste legible de texto sobre botones/sidebar).
- Diseño visual detallado (tipografía, espaciado, diseño de gráficos SVG/Recharts ligeros y comportamiento responsive para pantallas medianas y móviles).
- Conjunto de pruebas automatizadas (Vitest) para verificar la lógica crítica: cobro POS y descuento de stock, creación de módulos/campos en el CMS, importación/exportación JSON y migración/restauración de presets.
