# Demo ERP Personalizable con CMS para Tiendas — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a self-contained, schema-driven retail ERP web demo with an integrated CMS Studio where store owners can live-customize branding, toggle/install/create business modules, edit dynamic module fields, rearrange dashboard widgets, and switch vertical retail presets.

**Architecture:** Single-page React + TypeScript + Tailwind CSS v4 application powered by a central `ErpState` (`config: ErpConfig` + `records: Record<string, ErpRecord[]>`) persisted to `localStorage` with schema versioning. Every ERP view (Navigation, Dashboard, POS metadata, Unified CRUD Collections) reads directly from `ErpConfig`, while CMS Studio mutates `ErpConfig` in real time.

**Tech Stack:** React 19, Vite 6, TypeScript 5, Tailwind CSS v4, `lucide-react`, Vitest + `@testing-library/react` + `jsdom`.

**Spec:** `docs/superpowers/specs/2026-12-19-erp-cms-tiendas-design.md`

## Global Constraints

- Toda la interfaz, etiquetas, validaciones y datos de ejemplo deben estar en español.
- Corre localmente con `npm install` + `npm run dev` y compila sin errores con `npm run build` (`tsc -b && vite build`).
- Persistencia en `localStorage` con `schemaVersion: 1` y fallback seguro ante JSON corrupto.
- Ningún control del CMS puede ser decorativo: cada cambio debe reflejarse inmediatamente en el ERP operativo.
- Campos `isCore: true` pueden renombrarse, reordenarse u ocultarse en tabla, pero nunca eliminarse.
- Diseño visual sobrio, legible y profesional para retail (tipografía clara, números tabulares para montos/stock, color de acento guiado dinámicamente por `branding.primaryColor`, sin estética genérica recargada).

## Review Focus

1. **Desactivar todos los módulos o el módulo actualmente abierto:** El reducer debe rechazar desactivar el último módulo habilitado y la navegación debe redirigir automáticamente al primer módulo habilitado cuando el activo se desactiva (cubierto en Task 2 y Task 3).
2. **Stock insuficiente o anulación/eliminación de ventas:** El POS no debe permitir vender más unidades que el `stock` disponible; anular (`Completada` → `Anulada`) o eliminar una venta debe reponer el stock de sus `lineItems` y excluir esa venta de los KPIs de ingresos/ticket promedio (cubierto en Task 2 y Task 5).
3. **Registros existentes tras agregar o eliminar campos dinámicos:** Los registros creados antes de añadir un campo deben renderizar `—` en tabla y el valor inicial correcto en el formulario sin crashear (cubierto en Task 4).
4. **Dependencias al apagar módulos de sistema (`inventory`, `sales`, `customers`):** Apagar `customers` oculta el selector de clientes en POS y adapta el KPI de clientes; apagar `inventory` o `sales` muestra un aviso en POS con botón de reactivación en 1 clic sin perder registros guardados (cubierto en Task 3 y Task 5).
5. **Importación JSON parcial (`schema`) o corrupta:** Importar JSON inválido muestra error sin mutar el estado; importar un JSON `schema` reemplaza `ErpConfig` preservando los registros existentes de módulos coincidentes e inicializando los módulos nuevos con `[]` (cubierto en Task 2).

---

## File Map

- `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css` — Scaffold Vite + Tailwind CSS v4 + Vitest
- `src/types/erp.ts` — Contratos de tipos del esquema CMS, registros, POS, presets y respaldo JSON
- `src/lib/icons.ts` — Catálogo curado de íconos Lucide y resolver seguro `getIconComponent`
- `src/lib/theme.ts` — Cálculo de contraste, derivación de tokens CSS desde `primaryColor` y aplicación al DOM
- `src/lib/format.ts` — Formateo de moneda, fechas, badges y generación de slugs/claves de campo
- `src/data/moduleCatalog.ts` — Catálogo de 7 módulos instalables en 1 clic para comercios
- `src/data/presets.ts` — 3 presets completos (*Vela Moda*, *Mercado Fresco*, *VoltTech Store*)
- `src/store/erpReducer.ts` — Reducer puro con toda la lógica de negocio ERP + CMS
- `src/store/storage.ts` — Persistencia versionada en `localStorage` y validación de JSON import/export
- `src/store/ErpContext.tsx` — Contexto React, estado de navegación, modo (`erp` | `cms`) y notificaciones toast
- `src/components/layout/AppShell.tsx`, `Sidebar.tsx`, `TopBar.tsx` — Shell reactivo en vivo
- `src/components/erp/DashboardView.tsx`, `SalesChart.tsx`, `ReceiptModal.tsx` — Dashboard configurable + comprobante imprimible
- `src/components/erp/CollectionView.tsx`, `DynamicRecordModal.tsx` — Motor CRUD dinámico unificado
- `src/components/erp/PosView.tsx` — Punto de Venta conectado a Inventario, Clientes y Ventas
- `src/components/cms/CmsStudio.tsx`, `BrandingEditor.tsx`, `ModuleManager.tsx`, `FieldEditor.tsx`, `DashboardBuilder.tsx`, `PresetsBackupPanel.tsx` — CMS Studio completo
- `src/App.tsx`, `src/main.tsx` — Ensamblaje final

---

### Task 1: Project Scaffold, Core Types, Theme/Icon Utilities, Retail Module Catalog & Presets

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/index.css`
- Create: `src/types/erp.ts`
- Create: `src/lib/icons.ts`, `src/lib/theme.ts`, `src/lib/format.ts`
- Create: `src/data/moduleCatalog.ts`, `src/data/presets.ts`
- Test: `src/data/__tests__/presets.test.ts`

**Interfaces:**
- Produces:
  - All core interfaces in `src/types/erp.ts`: `FieldType`, `FieldConfig`, `ModuleConfig`, `BrandingConfig`, `DashboardWidgetConfig`, `SaleLineItem`, `ErpRecord`, `ErpConfig`, `ErpState`, `PresetId`, `ModuleTemplate`, `ExportPayload`
  - `ICON_CATALOG` & `getIconComponent(name: string): LucideIcon` in `src/lib/icons.ts`
  - `applyThemeToDocument(branding: BrandingConfig): void` & `getContrastColor(hex: string): '#ffffff' | '#0f172a'` in `src/lib/theme.ts`
  - `formatCurrency(value: unknown, symbol: string): string`, `slugifyKey(label: string): string` in `src/lib/format.ts`
  - `MODULE_CATALOG: ModuleTemplate[]` in `src/data/moduleCatalog.ts`
  - `PRESETS: Record<PresetId, { meta: PresetMeta; buildState: () => ErpState }>` in `src/data/presets.ts`

- [ ] **Step 1: Initialize Vite + React + TypeScript + Tailwind CSS v4 + Vitest workspace**
  Configure `package.json` with scripts `dev`, `build` (`tsc -b && vite build`), `test` (`vitest run`), and install `react`, `react-dom`, `lucide-react`, plus dev dependencies `vite`, `@vitejs/plugin-react`, `typescript`, `@types/react`, `@types/react-dom`, `tailwindcss`, `@tailwindcss/vite`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`. Load `Plus Jakarta Sans` and `JetBrains Mono` in `index.html`.
- [ ] **Step 2: Define `src/types/erp.ts` and utilities (`icons.ts`, `theme.ts`, `format.ts`)**
  Implement exact types matching Spec §5.2–5.5 (`schemaVersion: 1`, `isCore` protection, `SaleLineItem`, `DashboardWidgetConfig`, `ExportPayload` with `kind: 'schema' | 'full'`).
- [ ] **Step 3: Write failing test `src/data/__tests__/presets.test.ts`**
  Assert:
  - All 3 presets (`vela_moda`, `mercado_fresco`, `volttech`) build valid `ErpState` with `schemaVersion === 1`.
  - Every preset has protected `isCore: true` fields on `inventory` (`name`, `sku`, `price`, `stock`, `minStock`, `category`), `sales` (`code`, `date`, `customerName`, `paymentMethod`, `total`, `status`), and `customers` (`name`).
  - Every seed sale record includes non-empty `lineItems` whose subtotal sum equals `total`.
  - `MODULE_CATALOG` contains at least 6 distinct retail templates with valid icons and non-empty fields.
- [ ] **Step 4: Run `npm test` and verify test fails before data implementation**
- [ ] **Step 5: Implement `src/data/moduleCatalog.ts` and `src/data/presets.ts`**
  Include realistic Spanish store data:
  - *Vela Moda* (indigo `#4f46e5`, `S/`, inventory fields `talla`, `color`, `temporada`, `material`; extra module *Cambios y Devoluciones*)
  - *Mercado Fresco* (emerald `#059669`, `S/`, inventory fields `lote`, `vencimiento`, `unidad`, `refrigerado`; extra module *Pedidos a Proveedores*)
  - *VoltTech Store* (blue `#2563eb`, `$`, inventory fields `marca`, `serie`, `garantiaMeses`, `condicion`; extra module *Servicio Técnico*)
  - Catalog templates: *Caja y Gastos*, *Pedidos y Delivery*, *Promociones y Cupones*, *Cambios y Devoluciones*, *Servicio Técnico / Garantías*, *Personal y Turnos*, *Reservas y Citas*.
- [ ] **Step 6: Run `npm test` and verify PASS**

---

### Task 2: State Reducer, Business Invariants, Storage & React Context

**Files:**
- Create: `src/store/erpReducer.ts`
- Create: `src/store/storage.ts`
- Create: `src/store/ErpContext.tsx`
- Test: `src/store/__tests__/erpReducer.test.ts`

**Interfaces:**
- Consumes: `src/types/erp.ts`, `src/data/presets.ts`, `src/data/moduleCatalog.ts`
- Produces:
  - `ErpAction` discriminated union & `erpReducer(state: ErpState, action: ErpAction): ErpState`
  - `loadPersistedState(): ErpState`, `savePersistedState(state: ErpState): void`, `buildExportPayload(state: ErpState, kind: 'schema' | 'full'): ExportPayload`, `parseImportPayload(raw: string): { ok: true; payload: ExportPayload } | { ok: false; error: string }`
  - `ErpProvider` & `useErp()` exposing `{ state, dispatch, mode, setMode, activeModuleId, setActiveModuleId, cmsSection, setCmsSection, toasts, notify }`

- [ ] **Step 1: Write failing tests in `src/store/__tests__/erpReducer.test.ts`**
  Assert:
  - `TOGGLE_MODULE` refuses to disable the last enabled module.
  - `DELETE_FIELD` refuses to delete any field with `isCore: true`, while `UPDATE_FIELD` allows renaming/reordering it.
  - `CREATE_CUSTOM_MODULE` and `INSTALL_CATALOG_MODULE` append the module and initialize its records array.
  - `COMPLETE_POS_SALE` deducts stock atomically in `inventory`, appends a sale in `sales` with `lineItems`, and rejects checkout if any item exceeds available stock.
  - `UPDATE_RECORD` on `sales` changing `status` from `Completada` to `Anulada` restores `inventory` stock; changing back to `Completada` deducts it again; `DELETE_RECORD` on a `Completada` sale restores stock.
  - `IMPORT_PAYLOAD` with `kind: 'schema'` replaces `config` while preserving existing `records` for matching module IDs and initializing newly added modules to `[]`; `kind: 'full'` replaces both `config` and `records`.
  - `parseImportPayload` rejects invalid JSON or mismatched schema with a Spanish error message; `loadPersistedState` falls back to default preset on corrupted storage.
- [ ] **Step 2: Run `npm test` and verify FAIL**
- [ ] **Step 3: Implement `src/store/erpReducer.ts`, `src/store/storage.ts`, and `src/store/ErpContext.tsx`**
- [ ] **Step 4: Run `npm test` and verify PASS**

---

### Task 3: App Shell, Live Theme Application, Dashboard & Printable Receipt Modal

**Files:**
- Create: `src/components/layout/Sidebar.tsx`, `src/components/layout/TopBar.tsx`, `src/components/layout/AppShell.tsx`
- Create: `src/components/erp/SalesChart.tsx`, `src/components/erp/ReceiptModal.tsx`, `src/components/erp/DashboardView.tsx`
- Test: `src/components/erp/__tests__/DashboardView.test.tsx`

**Interfaces:**
- Consumes: `useErp()`, `getIconComponent`, `applyThemeToDocument`, `formatCurrency`
- Produces:
  - `AppShell` wrapping active ERP/CMS views with live sidebar, mode toggle (`Modo ERP` ↔ `CMS Studio`), quick preset switcher, and toast stack
  - `DashboardView({ onOpenReceipt, onNavigateModule }: Props)`
  - `ReceiptModal({ sale, branding, onClose }: Props)`

- [ ] **Step 1: Write failing test `src/components/erp/__tests__/DashboardView.test.tsx`**
  Assert:
  - Renders active KPI widgets and excludes `Anulada` sales from total revenue and average ticket calculations.
  - Respects disabled widgets (`enabled: false` widgets are not rendered).
  - When `customers` module is disabled, the Customers KPI adapts/hides cleanly rather than showing stale clickable navigation.
  - Clicking a recent sale opens receipt callback with the sale record.
- [ ] **Step 2: Run `npm test` and verify FAIL**
- [ ] **Step 3: Implement `Sidebar.tsx`, `TopBar.tsx`, `AppShell.tsx`, `SalesChart.tsx`, `ReceiptModal.tsx`, and `DashboardView.tsx`**
  Apply the cohesive retail-ledger design system: crisp hairline borders, `tabular-nums`, dynamic `--brand` accents, clean light/dark & sidebar-style (`light`/`dark`/`brand`) support, and responsive mobile drawer.
- [ ] **Step 4: Run `npm test` and verify PASS**

---

### Task 4: Unified Schema-Driven Collection Engine & Dynamic Record Modal

**Files:**
- Create: `src/components/erp/DynamicRecordModal.tsx`
- Create: `src/components/erp/CollectionView.tsx`
- Test: `src/components/erp/__tests__/CollectionView.test.tsx`

**Interfaces:**
- Consumes: `useErp()`, `formatCurrency`, `ModuleConfig`, `FieldConfig`
- Produces:
  - `CollectionView({ module, onOpenPos, onOpenReceipt }: Props)`
  - `DynamicRecordModal({ module, record, onSave, onClose }: Props)`

- [ ] **Step 1: Write failing test `src/components/erp/__tests__/CollectionView.test.tsx`**
  Assert:
  - Renders columns strictly according to `field.showInTable` and `field.label`.
  - Renders `—` gracefully when an existing record lacks a newly added custom field.
  - Submitting `DynamicRecordModal` validates `required` fields and dispatches `ADD_RECORD` / `UPDATE_RECORD`.
  - When `module.id === 'sales'`, primary CTA triggers `onOpenPos` ("Nueva venta en POS") and each row provides a "Ver comprobante" button triggering `onOpenReceipt`.
- [ ] **Step 2: Run `npm test` and verify FAIL**
- [ ] **Step 3: Implement `DynamicRecordModal.tsx` and `CollectionView.tsx`**
  Support search across all visible fields, dynamic filters for `select`/`badge`/`boolean` fields, low-stock highlight on `inventory`, safe delete confirmation, and `sales` status toggle (`Completada` ↔ `Anulada`) with feedback toast.
- [ ] **Step 4: Run `npm test` and verify PASS**

---

### Task 5: Point of Sale (POS) Module

**Files:**
- Create: `src/components/erp/PosView.tsx`
- Test: `src/components/erp/__tests__/PosView.test.tsx`

**Interfaces:**
- Consumes: `useErp()`, `formatCurrency`, `ReceiptModal`
- Produces: `PosView({ onOpenReceipt }: Props)`

- [ ] **Step 1: Write failing test `src/components/erp/__tests__/PosView.test.tsx`**
  Assert:
  - Displays products from `inventory` including fields marked `showInPos: true` (e.g., `Talla` in Vela Moda).
  - Enforces stock ceiling when incrementing cart quantities.
  - Hides customer selector when `customers` module is disabled and uses `"Cliente general"`.
  - Shows dependency recovery banner with 1-click re-enable button when `inventory` or `sales` is disabled.
  - Completing a sale deducts stock, adds a sale record, clears the cart, and opens the receipt callback.
- [ ] **Step 2: Run `npm test` and verify FAIL**
- [ ] **Step 3: Implement `src/components/erp/PosView.tsx`**
- [ ] **Step 4: Run `npm test` and verify PASS**

---

### Task 6: CMS Studio (Branding, Module Library & Custom Creator, Field Editor, Dashboard Builder, Presets & Backup)

**Files:**
- Create: `src/components/cms/BrandingEditor.tsx`
- Create: `src/components/cms/ModuleManager.tsx`
- Create: `src/components/cms/FieldEditor.tsx`
- Create: `src/components/cms/DashboardBuilder.tsx`
- Create: `src/components/cms/PresetsBackupPanel.tsx`
- Create: `src/components/cms/CmsStudio.tsx`
- Test: `src/components/cms/__tests__/CmsStudio.test.tsx`

**Interfaces:**
- Consumes: `useErp()`, `ICON_CATALOG`, `MODULE_CATALOG`, `PRESETS`, `buildExportPayload`, `parseImportPayload`
- Produces: `CmsStudio` with 5 sections (`branding`, `modules`, `fields`, `dashboard`, `presets`)

- [ ] **Step 1: Write failing test `src/components/cms/__tests__/CmsStudio.test.tsx`**
  Assert:
  - Installing a module from the retail catalog (`Caja y Gastos`) adds it to `state.config.modules` and disables duplicate install.
  - Creating a custom module from scratch adds it with its configured initial fields.
  - Adding a new field in `FieldEditor` updates both the live preview and `state.config.modules`, while `isCore` fields cannot be deleted.
  - Switching a preset updates store name and inventory custom fields.
- [ ] **Step 2: Run `npm test` and verify FAIL**
- [ ] **Step 3: Implement all 6 CMS Studio components**
  Make Module Manager a centerpiece: clear split between **Módulos activos/instalados** (toggle, reorder, edit name/icon, delete custom), **Catálogo de Módulos para Comercios** (filterable cards with 1-click "Agregar al ERP"), and **Crear módulo desde cero** (interactive wizard with icon picker + initial fields).
- [ ] **Step 4: Run `npm test` and verify PASS**

---

### Task 7: Final App Assembly, Build Verification & Live Browser Walkthrough

**Files:**
- Modify: `src/App.tsx`, `src/main.tsx`

- [ ] **Step 1: Wire `ErpProvider`, `AppShell`, ERP views, `CmsStudio`, and `ReceiptModal` in `src/App.tsx`**
  Include automatic active-module fallback when the currently open module is disabled in CMS.
- [ ] **Step 2: Run full test suite (`npm test`) and production build (`npm run build`)**
  Expected: All Vitest suites PASS, `tsc -b && vite build` exits 0 with zero errors.
- [ ] **Step 3: Start local dev server and verify live in browser**
  Verify visually and functionally:
  1. Dashboard, POS checkout → stock update + receipt modal.
  2. CMS Studio: change brand color/name, install a retail catalog module, create a brand-new custom module, add a custom field to Inventory, verify immediate live update in ERP.
  3. Switch store preset (e.g., *Vela Moda* → *Mercado Fresco*) and confirm full visual & schema transformation.
