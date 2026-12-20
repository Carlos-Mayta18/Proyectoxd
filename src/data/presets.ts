import type {
  DashboardWidgetConfig,
  ErpState,
  FieldConfig,
  ModuleConfig,
  PresetId,
  PresetMeta,
} from '../types/erp';

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function defaultDashboardWidgets(): DashboardWidgetConfig[] {
  return [
    {
      id: 'w_kpi_sales',
      kind: 'kpi',
      widgetType: 'kpi_sales_today',
      title: 'Ingresos activos',
      enabled: true,
      order: 0,
    },
    {
      id: 'w_kpi_low_stock',
      kind: 'kpi',
      widgetType: 'kpi_low_stock',
      title: 'Alertas de stock bajo',
      enabled: true,
      order: 1,
    },
    {
      id: 'w_kpi_customers',
      kind: 'kpi',
      widgetType: 'kpi_customers',
      title: 'Clientes registrados',
      enabled: true,
      order: 2,
    },
    {
      id: 'w_kpi_ticket',
      kind: 'kpi',
      widgetType: 'kpi_avg_ticket',
      title: 'Ticket promedio',
      enabled: true,
      order: 3,
    },
    {
      id: 'w_chart_sales',
      kind: 'panel',
      widgetType: 'chart_sales_7d',
      title: 'Ventas de los últimos 7 días',
      enabled: true,
      order: 4,
      width: 'full',
    },
    {
      id: 'w_list_recent_sales',
      kind: 'panel',
      widgetType: 'list_recent_sales',
      title: 'Últimas ventas',
      enabled: true,
      order: 5,
      width: 'half',
    },
    {
      id: 'w_list_low_stock',
      kind: 'panel',
      widgetType: 'list_low_stock',
      title: 'Productos por reponer',
      enabled: true,
      order: 6,
      width: 'half',
    },
    {
      id: 'w_quick_actions',
      kind: 'panel',
      widgetType: 'quick_actions',
      title: 'Accesos rápidos de tienda',
      enabled: true,
      order: 7,
      width: 'full',
    },
  ];
}

function baseInventoryCoreFields(categories: string[]): FieldConfig[] {
  return [
    { id: 'inv_name', key: 'name', label: 'Producto', type: 'text', required: true, showInTable: true, showInForm: true, isCore: true },
    { id: 'inv_sku', key: 'sku', label: 'SKU', type: 'text', required: true, showInTable: true, showInForm: true, isCore: true },
    { id: 'inv_category', key: 'category', label: 'Categoría', type: 'select', required: true, showInTable: true, showInForm: true, options: categories, isCore: true },
    { id: 'inv_price', key: 'price', label: 'Precio', type: 'currency', required: true, showInTable: true, showInForm: true, isCore: true },
    { id: 'inv_stock', key: 'stock', label: 'Stock', type: 'number', required: true, showInTable: true, showInForm: true, isCore: true },
    { id: 'inv_min_stock', key: 'minStock', label: 'Stock mínimo', type: 'number', required: true, showInTable: false, showInForm: true, defaultValue: 5, isCore: true },
  ];
}

function baseSalesFields(): FieldConfig[] {
  return [
    { id: 'sal_code', key: 'code', label: 'Comprobante', type: 'text', required: true, showInTable: true, showInForm: false, isCore: true },
    { id: 'sal_date', key: 'date', label: 'Fecha', type: 'date', required: true, showInTable: true, showInForm: false, isCore: true },
    { id: 'sal_customer', key: 'customerName', label: 'Cliente', type: 'text', required: true, showInTable: true, showInForm: true, isCore: true },
    { id: 'sal_payment', key: 'paymentMethod', label: 'Método de pago', type: 'select', required: true, showInTable: true, showInForm: true, options: ['Efectivo', 'Tarjeta', 'Yape / Transferencia'], isCore: true },
    { id: 'sal_total', key: 'total', label: 'Total', type: 'currency', required: true, showInTable: true, showInForm: false, isCore: true },
    { id: 'sal_status', key: 'status', label: 'Estado', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['Completada', 'Anulada'], isCore: true },
    { id: 'sal_notes', key: 'notes', label: 'Notas de caja', type: 'text', showInTable: false, showInForm: true },
  ];
}

function baseCustomersFields(): FieldConfig[] {
  return [
    { id: 'cus_name', key: 'name', label: 'Nombre completo', type: 'text', required: true, showInTable: true, showInForm: true, isCore: true },
    { id: 'cus_phone', key: 'phone', label: 'Teléfono', type: 'text', showInTable: true, showInForm: true },
    { id: 'cus_email', key: 'email', label: 'Correo', type: 'text', showInTable: true, showInForm: true },
    { id: 'cus_tier', key: 'tier', label: 'Nivel', type: 'badge', showInTable: true, showInForm: true, options: ['Frecuente', 'VIP', 'Nuevo'] },
    { id: 'cus_optin', key: 'aceptaPromos', label: 'Recibe promociones', type: 'boolean', showInTable: true, showInForm: true },
  ];
}

function baseSuppliersFields(): FieldConfig[] {
  return [
    { id: 'sup_name', key: 'name', label: 'Proveedor', type: 'text', required: true, showInTable: true, showInForm: true, isCore: true },
    { id: 'sup_contact', key: 'contact', label: 'Contacto', type: 'text', showInTable: true, showInForm: true },
    { id: 'sup_phone', key: 'phone', label: 'Teléfono', type: 'text', showInTable: true, showInForm: true },
    { id: 'sup_lead', key: 'leadTimeDays', label: 'Entrega (días)', type: 'number', showInTable: true, showInForm: true },
    { id: 'sup_status', key: 'status', label: 'Estado', type: 'badge', showInTable: true, showInForm: true, options: ['Activo', 'En pausa'] },
  ];
}

function buildCoreModules(inventoryExtraFields: FieldConfig[], categories: string[]): ModuleConfig[] {
  return [
    {
      id: 'dashboard',
      type: 'system_dashboard',
      name: 'Dashboard',
      singularName: 'Resumen',
      description: 'Indicadores clave, ventas recientes y alertas operativas de la tienda.',
      icon: 'LayoutDashboard',
      enabled: true,
      order: 0,
      isSystem: true,
    },
    {
      id: 'pos',
      type: 'system_pos',
      name: 'Punto de Venta',
      singularName: 'Venta POS',
      description: 'Cobro rápido con carrito, control automático de stock y comprobante.',
      icon: 'ShoppingCart',
      enabled: true,
      order: 1,
      isSystem: true,
    },
    {
      id: 'inventory',
      type: 'collection',
      name: 'Inventario',
      singularName: 'Producto',
      description: 'Catálogo de productos, precios, existencias y atributos propios de tu rubro.',
      icon: 'Package',
      enabled: true,
      order: 2,
      isSystem: true,
      fields: [...baseInventoryCoreFields(categories), ...inventoryExtraFields],
    },
    {
      id: 'sales',
      type: 'collection',
      name: 'Ventas',
      singularName: 'Venta',
      description: 'Historial de boletas emitidas, comprobantes y anulaciones con reposición de stock.',
      icon: 'Receipt',
      enabled: true,
      order: 3,
      isSystem: true,
      fields: baseSalesFields(),
    },
    {
      id: 'customers',
      type: 'collection',
      name: 'Clientes',
      singularName: 'Cliente',
      description: 'Directorio de compradores, fidelización y datos de contacto.',
      icon: 'Users',
      enabled: true,
      order: 4,
      isSystem: true,
      fields: baseCustomersFields(),
    },
    {
      id: 'suppliers',
      type: 'collection',
      name: 'Proveedores',
      singularName: 'Proveedor',
      description: 'Relación de abastecedores y tiempos de reposición.',
      icon: 'Truck',
      enabled: true,
      order: 5,
      isSystem: true,
      fields: baseSuppliersFields(),
    },
  ];
}

function buildVelaModaState(): ErpState {
  const categories = ['Polos', 'Casacas', 'Pantalones', 'Vestidos', 'Accesorios'];
  const extraFields: FieldConfig[] = [
    { id: 'vm_talla', key: 'talla', label: 'Talla', type: 'select', required: true, showInTable: true, showInForm: true, showInPos: true, options: ['XS', 'S', 'M', 'L', 'XL'] },
    { id: 'vm_color', key: 'color', label: 'Color', type: 'text', required: true, showInTable: true, showInForm: true, showInPos: true },
    { id: 'vm_temporada', key: 'temporada', label: 'Temporada', type: 'badge', showInTable: true, showInForm: true, options: ['Verano', 'Invierno', 'Todo el año'] },
    { id: 'vm_material', key: 'material', label: 'Material', type: 'text', showInTable: false, showInForm: true },
  ];

  const customModule: ModuleConfig = {
    id: 'cat_cambios',
    type: 'collection',
    name: 'Cambios y Devoluciones',
    singularName: 'Solicitud de cambio',
    description: 'Control de cambios de talla, color y notas de crédito en tienda.',
    icon: 'RefreshCcw',
    enabled: true,
    order: 6,
    isSystem: false,
    fields: [
      { id: 'c_ticket', key: 'ticket', label: 'N° Ticket', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'c_cliente', key: 'cliente', label: 'Cliente', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'c_prenda', key: 'producto', label: 'Prenda', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'c_motivo', key: 'motivo', label: 'Motivo', type: 'select', required: true, showInTable: true, showInForm: true, options: ['Cambio de talla', 'Cambio de color', 'Defecto de fábrica', 'Nota de crédito'] },
      { id: 'c_fecha', key: 'fecha', label: 'Fecha', type: 'date', required: true, showInTable: true, showInForm: true },
      { id: 'c_estado', key: 'estado', label: 'Estado', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['En revisión', 'Aprobado', 'Completado', 'Rechazado'] },
    ],
  };

  return {
    config: {
      schemaVersion: 1,
      activePreset: 'vela_moda',
      branding: {
        storeName: 'Vela Moda',
        tagline: 'Boutique & Retail Urbano',
        logoType: 'icon',
        logoValue: 'Shirt',
        primaryColor: '#1e3a5f',
        themeMode: 'light',
        sidebarStyle: 'light',
        currencySymbol: 'S/',
        density: 'comfortable',
      },
      modules: [...buildCoreModules(extraFields, categories), customModule],
      dashboard: defaultDashboardWidgets(),
    },
    records: {
      inventory: [
        { id: 'vm_p1', createdAt: daysAgoIso(10), name: 'Casaca Denim Clásica', sku: 'VM-CAS-01', category: 'Casacas', price: 189, stock: 12, minStock: 5, talla: 'M', color: 'Azul Índigo', temporada: 'Invierno', material: 'Denim 100% algodón' },
        { id: 'vm_p2', createdAt: daysAgoIso(9), name: 'Polo Oversize Pima', sku: 'VM-POL-04', category: 'Polos', price: 69, stock: 24, minStock: 8, talla: 'L', color: 'Blanco Hueso', temporada: 'Todo el año', material: 'Algodón Pima' },
        { id: 'vm_p3', createdAt: daysAgoIso(8), name: 'Pantalón Cargo Wide', sku: 'VM-PAN-09', category: 'Pantalones', price: 145, stock: 3, minStock: 6, talla: 'S', color: 'Verde Oliva', temporada: 'Todo el año', material: 'Gabardina' },
        { id: 'vm_p4', createdAt: daysAgoIso(7), name: 'Vestido Lino Midi', sku: 'VM-VES-12', category: 'Vestidos', price: 159, stock: 2, minStock: 5, talla: 'M', color: 'Arena', temporada: 'Verano', material: 'Lino natural' },
        { id: 'vm_p5', createdAt: daysAgoIso(6), name: 'Chompa Tejida Cuello Alto', sku: 'VM-CAS-15', category: 'Casacas', price: 129, stock: 9, minStock: 4, talla: 'S', color: 'Carbón', temporada: 'Invierno', material: 'Hilo acrílico suave' },
        { id: 'vm_p6', createdAt: daysAgoIso(5), name: 'Gorra Minimal Bordada', sku: 'VM-ACC-02', category: 'Accesorios', price: 45, stock: 18, minStock: 5, talla: 'M', color: 'Negro', temporada: 'Todo el año', material: 'Drill algodón' },
      ],
      sales: [
        {
          id: 'vm_s1',
          createdAt: daysAgoIso(0),
          code: 'B001-0142',
          date: daysAgoIso(0),
          customerName: 'Valeria Soto',
          paymentMethod: 'Tarjeta',
          total: 258,
          status: 'Completada',
          notes: 'Entrega con bolsa de regalo',
          lineItems: [
            { productId: 'vm_p1', productName: 'Casaca Denim Clásica', sku: 'VM-CAS-01', qty: 1, unitPrice: 189, subtotal: 189 },
            { productId: 'vm_p2', productName: 'Polo Oversize Pima', sku: 'VM-POL-04', qty: 1, unitPrice: 69, subtotal: 69 },
          ],
        },
        {
          id: 'vm_s2',
          createdAt: daysAgoIso(1),
          code: 'B001-0141',
          date: daysAgoIso(1),
          customerName: 'Diego Ríos',
          paymentMethod: 'Yape / Transferencia',
          total: 190,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'vm_p3', productName: 'Pantalón Cargo Wide', sku: 'VM-PAN-09', qty: 1, unitPrice: 145, subtotal: 145 },
            { productId: 'vm_p6', productName: 'Gorra Minimal Bordada', sku: 'VM-ACC-02', qty: 1, unitPrice: 45, subtotal: 45 },
          ],
        },
        {
          id: 'vm_s3',
          createdAt: daysAgoIso(2),
          code: 'B001-0140',
          date: daysAgoIso(2),
          customerName: 'Camila Herrera',
          paymentMethod: 'Efectivo',
          total: 318,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'vm_p4', productName: 'Vestido Lino Midi', sku: 'VM-VES-12', qty: 2, unitPrice: 159, subtotal: 318 },
          ],
        },
        {
          id: 'vm_s4',
          createdAt: daysAgoIso(4),
          code: 'B001-0139',
          date: daysAgoIso(4),
          customerName: 'Cliente general',
          paymentMethod: 'Tarjeta',
          total: 207,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'vm_p2', productName: 'Polo Oversize Pima', sku: 'VM-POL-04', qty: 3, unitPrice: 69, subtotal: 207 },
          ],
        },
        {
          id: 'vm_s5',
          createdAt: daysAgoIso(5),
          code: 'B001-0138',
          date: daysAgoIso(5),
          customerName: 'Sofía Medina',
          paymentMethod: 'Yape / Transferencia',
          total: 129,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'vm_p5', productName: 'Chompa Tejida Cuello Alto', sku: 'VM-CAS-15', qty: 1, unitPrice: 129, subtotal: 129 },
          ],
        },
      ],
      customers: [
        { id: 'vm_c1', createdAt: daysAgoIso(30), name: 'Valeria Soto', phone: '987 441 210', email: 'valeria.soto@correo.pe', tier: 'VIP', aceptaPromos: true },
        { id: 'vm_c2', createdAt: daysAgoIso(20), name: 'Diego Ríos', phone: '991 208 334', email: 'diego.rios@correo.pe', tier: 'Frecuente', aceptaPromos: true },
        { id: 'vm_c3', createdAt: daysAgoIso(12), name: 'Camila Herrera', phone: '945 771 908', email: 'camila.h@correo.pe', tier: 'Frecuente', aceptaPromos: false },
        { id: 'vm_c4', createdAt: daysAgoIso(3), name: 'Sofía Medina', phone: '954 102 882', email: 'sofia.medina@correo.pe', tier: 'Nuevo', aceptaPromos: true },
      ],
      suppliers: [
        { id: 'vm_sup1', createdAt: daysAgoIso(60), name: 'Textiles Pacífico S.A.C.', contact: 'Rosa Campos', phone: '01 445-8900', leadTimeDays: 5, status: 'Activo' },
        { id: 'vm_sup2', createdAt: daysAgoIso(45), name: 'Confecciones Andinas', contact: 'Martín León', phone: '998 310 220', leadTimeDays: 7, status: 'Activo' },
      ],
      cat_cambios: [
        { id: 'vm_cm1', createdAt: daysAgoIso(1), ticket: 'CMB-108', cliente: 'Valeria Soto', producto: 'Casaca Denim Clásica', motivo: 'Cambio de talla', fecha: daysAgoIso(1), estado: 'Completado' },
        { id: 'vm_cm2', createdAt: daysAgoIso(0), ticket: 'CMB-109', cliente: 'Diego Ríos', producto: 'Polo Oversize Pima', motivo: 'Cambio de color', fecha: daysAgoIso(0), estado: 'En revisión' },
      ],
    },
  };
}

function buildMercadoFrescoState(): ErpState {
  const categories = ['Lácteos', 'Bebidas', 'Abarrotes', 'Snacks', 'Panadería'];
  const extraFields: FieldConfig[] = [
    { id: 'mf_lote', key: 'lote', label: 'Lote', type: 'text', required: true, showInTable: true, showInForm: true, showInPos: true },
    { id: 'mf_vencimiento', key: 'vencimiento', label: 'Vencimiento', type: 'date', required: true, showInTable: true, showInForm: true, showInPos: true },
    { id: 'mf_unidad', key: 'unidad', label: 'Unidad', type: 'select', required: true, showInTable: true, showInForm: true, options: ['Unidad', 'Pack x6', 'Kg', 'Litro'] },
    { id: 'mf_refrigerado', key: 'refrigerado', label: 'Requiere frío', type: 'boolean', showInTable: true, showInForm: true },
  ];

  const customModule: ModuleConfig = {
    id: 'cat_pedidos_prov',
    type: 'collection',
    name: 'Pedidos a Proveedores',
    singularName: 'Orden de compra',
    description: 'Programación de reposición semanal para góndolas y cámara de frío.',
    icon: 'ClipboardList',
    enabled: true,
    order: 6,
    isSystem: false,
    fields: [
      { id: 'pp_orden', key: 'orden', label: 'N° Orden', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'pp_prov', key: 'proveedor', label: 'Proveedor', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'pp_items', key: 'detalle', label: 'Detalle de compra', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'pp_monto', key: 'monto', label: 'Monto estimado', type: 'currency', required: true, showInTable: true, showInForm: true },
      { id: 'pp_entrega', key: 'fechaEntrega', label: 'Entrega prevista', type: 'date', required: true, showInTable: true, showInForm: true },
      { id: 'pp_estado', key: 'estado', label: 'Estado', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['Pendiente', 'En camino', 'Recibido'] },
    ],
  };

  return {
    config: {
      schemaVersion: 1,
      activePreset: 'mercado_fresco',
      branding: {
        storeName: 'Mercado Fresco',
        tagline: 'Minimarket & Bodega de Barrio',
        logoType: 'icon',
        logoValue: 'ShoppingBasket',
        primaryColor: '#047857',
        themeMode: 'light',
        sidebarStyle: 'light',
        currencySymbol: 'S/',
        density: 'comfortable',
      },
      modules: [...buildCoreModules(extraFields, categories), customModule],
      dashboard: defaultDashboardWidgets(),
    },
    records: {
      inventory: [
        { id: 'mf_p1', createdAt: daysAgoIso(5), name: 'Leche Fresca Entera 1L', sku: 'MF-LAC-01', category: 'Lácteos', price: 6.5, stock: 32, minStock: 10, lote: 'LT-904', vencimiento: daysAgoIso(-18), unidad: 'Litro', refrigerado: true },
        { id: 'mf_p2', createdAt: daysAgoIso(5), name: 'Yogurt Griego Natural 500g', sku: 'MF-LAC-04', category: 'Lácteos', price: 11.9, stock: 4, minStock: 8, lote: 'LT-912', vencimiento: daysAgoIso(-9), unidad: 'Unidad', refrigerado: true },
        { id: 'mf_p3', createdAt: daysAgoIso(8), name: 'Arroz Extra Superior 1kg', sku: 'MF-ABA-02', category: 'Abarrotes', price: 5.4, stock: 45, minStock: 15, lote: 'AB-310', vencimiento: daysAgoIso(-180), unidad: 'Kg', refrigerado: false },
        { id: 'mf_p4', createdAt: daysAgoIso(4), name: 'Agua Mineral Pack x6', sku: 'MF-BEB-08', category: 'Bebidas', price: 12.0, stock: 16, minStock: 6, lote: 'BB-441', vencimiento: daysAgoIso(-120), unidad: 'Pack x6', refrigerado: false },
        { id: 'mf_p5', createdAt: daysAgoIso(3), name: 'Pan de Molde Integral', sku: 'MF-PAN-03', category: 'Panadería', price: 8.5, stock: 3, minStock: 6, lote: 'PN-118', vencimiento: daysAgoIso(-5), unidad: 'Unidad', refrigerado: false },
        { id: 'mf_p6', createdAt: daysAgoIso(6), name: 'Café Molido Tostado 250g', sku: 'MF-ABA-11', category: 'Abarrotes', price: 18.5, stock: 14, minStock: 5, lote: 'CF-220', vencimiento: daysAgoIso(-95), unidad: 'Unidad', refrigerado: false },
      ],
      sales: [
        {
          id: 'mf_s1',
          createdAt: daysAgoIso(0),
          code: 'B002-0815',
          date: daysAgoIso(0),
          customerName: 'Rosa Huamán',
          paymentMethod: 'Yape / Transferencia',
          total: 36.9,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'mf_p1', productName: 'Leche Fresca Entera 1L', sku: 'MF-LAC-01', qty: 2, unitPrice: 6.5, subtotal: 13 },
            { productId: 'mf_p6', productName: 'Café Molido Tostado 250g', sku: 'MF-ABA-11', qty: 1, unitPrice: 18.5, subtotal: 18.5 },
            { productId: 'mf_p3', productName: 'Arroz Extra Superior 1kg', sku: 'MF-ABA-02', qty: 1, unitPrice: 5.4, subtotal: 5.4 },
          ],
        },
        {
          id: 'mf_s2',
          createdAt: daysAgoIso(1),
          code: 'B002-0814',
          date: daysAgoIso(1),
          customerName: 'Luis Cabrera',
          paymentMethod: 'Efectivo',
          total: 32.4,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'mf_p4', productName: 'Agua Mineral Pack x6', sku: 'MF-BEB-08', qty: 2, unitPrice: 12, subtotal: 24 },
            { productId: 'mf_p5', productName: 'Pan de Molde Integral', sku: 'MF-PAN-03', qty: 1, unitPrice: 8.4, subtotal: 8.4 },
          ],
        },
        {
          id: 'mf_s3',
          createdAt: daysAgoIso(2),
          code: 'B002-0813',
          date: daysAgoIso(2),
          customerName: 'Cliente general',
          paymentMethod: 'Efectivo',
          total: 23.8,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'mf_p2', productName: 'Yogurt Griego Natural 500g', sku: 'MF-LAC-04', qty: 2, unitPrice: 11.9, subtotal: 23.8 },
          ],
        },
        {
          id: 'mf_s4',
          createdAt: daysAgoIso(3),
          code: 'B002-0812',
          date: daysAgoIso(3),
          customerName: 'Elena Vargas',
          paymentMethod: 'Tarjeta',
          total: 55.5,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'mf_p6', productName: 'Café Molido Tostado 250g', sku: 'MF-ABA-11', qty: 3, unitPrice: 18.5, subtotal: 55.5 },
          ],
        },
      ],
      customers: [
        { id: 'mf_c1', createdAt: daysAgoIso(20), name: 'Rosa Huamán', phone: '988 120 441', email: 'rosa.h@correo.pe', tier: 'Frecuente', aceptaPromos: true },
        { id: 'mf_c2', createdAt: daysAgoIso(15), name: 'Luis Cabrera', phone: '944 553 201', email: 'lcabrera@correo.pe', tier: 'VIP', aceptaPromos: true },
        { id: 'mf_c3', createdAt: daysAgoIso(5), name: 'Elena Vargas', phone: '966 710 319', email: 'elena.v@correo.pe', tier: 'Nuevo', aceptaPromos: false },
      ],
      suppliers: [
        { id: 'mf_sup1', createdAt: daysAgoIso(90), name: 'Distribuidora Lácteos del Sur', contact: 'Pedro Quispe', phone: '01 332-9100', leadTimeDays: 2, status: 'Activo' },
        { id: 'mf_sup2', createdAt: daysAgoIso(80), name: 'Mayorista Abarrotes Lima', contact: 'Ana Torres', phone: '997 441 009', leadTimeDays: 3, status: 'Activo' },
      ],
      cat_pedidos_prov: [
        { id: 'mf_pp1', createdAt: daysAgoIso(1), orden: 'OC-501', proveedor: 'Distribuidora Lácteos del Sur', detalle: '24 Yogurts griegos + 30 Leches', monto: 340, fechaEntrega: daysAgoIso(-1), estado: 'En camino' },
        { id: 'mf_pp2', createdAt: daysAgoIso(0), orden: 'OC-502', proveedor: 'Mayorista Abarrotes Lima', detalle: '50 kg Arroz + 12 Cafés molidos', monto: 420, fechaEntrega: daysAgoIso(-2), estado: 'Pendiente' },
      ],
    },
  };
}

function buildVoltTechState(): ErpState {
  const categories = ['Audio', 'Periféricos', 'Laptops', 'Accesorios', 'Redes'];
  const extraFields: FieldConfig[] = [
    { id: 'vt_marca', key: 'marca', label: 'Marca', type: 'text', required: true, showInTable: true, showInForm: true, showInPos: true },
    { id: 'vt_serie', key: 'serie', label: 'N° Serie', type: 'text', showInTable: true, showInForm: true },
    { id: 'vt_garantia', key: 'garantiaMeses', label: 'Garantía (meses)', type: 'number', required: true, showInTable: true, showInForm: true, showInPos: true, defaultValue: 12 },
    { id: 'vt_condicion', key: 'condicion', label: 'Condición', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['Nuevo', 'Reacondicionado'] },
  ];

  const customModule: ModuleConfig = {
    id: 'cat_servicio_tecnico',
    type: 'collection',
    name: 'Servicio Técnico',
    singularName: 'Orden técnica',
    description: 'Control de reparaciones, garantías de fábrica y presupuestos.',
    icon: 'Wrench',
    enabled: true,
    order: 6,
    isSystem: false,
    fields: [
      { id: 'st_orden', key: 'orden', label: 'N° Orden', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'st_cliente', key: 'cliente', label: 'Cliente', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'st_equipo', key: 'equipo', label: 'Equipo', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'st_falla', key: 'falla', label: 'Diagnóstico', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'st_garantia', key: 'enGarantia', label: 'En garantía', type: 'boolean', showInTable: true, showInForm: true },
      { id: 'st_costo', key: 'costo', label: 'Presupuesto', type: 'currency', showInTable: true, showInForm: true },
      { id: 'st_estado', key: 'estado', label: 'Estado', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['Pendiente', 'En proceso', 'Listo para entrega', 'Entregado'] },
    ],
  };

  return {
    config: {
      schemaVersion: 1,
      activePreset: 'volttech',
      branding: {
        storeName: 'VoltTech Store',
        tagline: 'Tecnología & Accesorios Pro',
        logoType: 'icon',
        logoValue: 'Cpu',
        primaryColor: '#0369a1',
        themeMode: 'light',
        sidebarStyle: 'light',
        currencySymbol: '$',
        density: 'comfortable',
      },
      modules: [...buildCoreModules(extraFields, categories), customModule],
      dashboard: defaultDashboardWidgets(),
    },
    records: {
      inventory: [
        { id: 'vt_p1', createdAt: daysAgoIso(12), name: 'Teclado Mecánico 75% RGB', sku: 'VT-PER-01', category: 'Periféricos', price: 89, stock: 10, minStock: 4, marca: 'Keychron', serie: 'KC-75991', garantiaMeses: 12, condicion: 'Nuevo' },
        { id: 'vt_p2', createdAt: daysAgoIso(10), name: 'Audífonos Over-Ear ANC', sku: 'VT-AUD-03', category: 'Audio', price: 149, stock: 3, minStock: 5, marca: 'SoundCore', serie: 'SC-44021', garantiaMeses: 18, condicion: 'Nuevo' },
        { id: 'vt_p3', createdAt: daysAgoIso(8), name: 'Mouse Inalámbrico Ergo', sku: 'VT-PER-07', category: 'Periféricos', price: 59, stock: 16, minStock: 5, marca: 'LogiPro', serie: 'LP-88120', garantiaMeses: 12, condicion: 'Nuevo' },
        { id: 'vt_p4', createdAt: daysAgoIso(6), name: 'Hub USB-C 8 en 1 4K', sku: 'VT-ACC-05', category: 'Accesorios', price: 42, stock: 2, minStock: 6, marca: 'Anker', serie: 'AK-19044', garantiaMeses: 12, condicion: 'Nuevo' },
        { id: 'vt_p5', createdAt: daysAgoIso(4), name: 'Router Wi-Fi 6 Dual Band', sku: 'VT-RED-02', category: 'Redes', price: 79, stock: 7, minStock: 3, marca: 'TP-Link', serie: 'TP-60312', garantiaMeses: 24, condicion: 'Reacondicionado' },
      ],
      sales: [
        {
          id: 'vt_s1',
          createdAt: daysAgoIso(0),
          code: 'F001-0311',
          date: daysAgoIso(0),
          customerName: 'Jorge Salazar',
          paymentMethod: 'Tarjeta',
          total: 238,
          status: 'Completada',
          notes: 'Factura con garantía extendida',
          lineItems: [
            { productId: 'vt_p1', productName: 'Teclado Mecánico 75% RGB', sku: 'VT-PER-01', qty: 1, unitPrice: 89, subtotal: 89 },
            { productId: 'vt_p2', productName: 'Audífonos Over-Ear ANC', sku: 'VT-AUD-03', qty: 1, unitPrice: 149, subtotal: 149 },
          ],
        },
        {
          id: 'vt_s2',
          createdAt: daysAgoIso(1),
          code: 'F001-0310',
          date: daysAgoIso(1),
          customerName: 'Andrea Flores',
          paymentMethod: 'Yape / Transferencia',
          total: 101,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'vt_p3', productName: 'Mouse Inalámbrico Ergo', sku: 'VT-PER-07', qty: 1, unitPrice: 59, subtotal: 59 },
            { productId: 'vt_p4', productName: 'Hub USB-C 8 en 1 4K', sku: 'VT-ACC-05', qty: 1, unitPrice: 42, subtotal: 42 },
          ],
        },
        {
          id: 'vt_s3',
          createdAt: daysAgoIso(3),
          code: 'F001-0309',
          date: daysAgoIso(3),
          customerName: 'Estudio Pixel SAC',
          paymentMethod: 'Tarjeta',
          total: 267,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'vt_p1', productName: 'Teclado Mecánico 75% RGB', sku: 'VT-PER-01', qty: 3, unitPrice: 89, subtotal: 267 },
          ],
        },
        {
          id: 'vt_s4',
          createdAt: daysAgoIso(5),
          code: 'F001-0308',
          date: daysAgoIso(5),
          customerName: 'Cliente general',
          paymentMethod: 'Efectivo',
          total: 79,
          status: 'Completada',
          notes: '',
          lineItems: [
            { productId: 'vt_p5', productName: 'Router Wi-Fi 6 Dual Band', sku: 'VT-RED-02', qty: 1, unitPrice: 79, subtotal: 79 },
          ],
        },
      ],
      customers: [
        { id: 'vt_c1', createdAt: daysAgoIso(25), name: 'Jorge Salazar', phone: '982 330 118', email: 'jorge.salazar@dev.pe', tier: 'VIP', aceptaPromos: true },
        { id: 'vt_c2', createdAt: daysAgoIso(18), name: 'Andrea Flores', phone: '955 812 904', email: 'andrea.flores@mail.com', tier: 'Frecuente', aceptaPromos: true },
        { id: 'vt_c3', createdAt: daysAgoIso(9), name: 'Estudio Pixel SAC', phone: '01 709-4410', email: 'compras@estudiopixel.pe', tier: 'VIP', aceptaPromos: false },
      ],
      suppliers: [
        { id: 'vt_sup1', createdAt: daysAgoIso(90), name: 'TechImport Global', contact: 'Daniela Cruz', phone: '01 614-2200', leadTimeDays: 4, status: 'Activo' },
        { id: 'vt_sup2', createdAt: daysAgoIso(50), name: 'Audio & Periféricos Mayorista', contact: 'Marco Silva', phone: '991 552 001', leadTimeDays: 3, status: 'Activo' },
      ],
      cat_servicio_tecnico: [
        { id: 'vt_st1', createdAt: daysAgoIso(2), orden: 'SRV-201', cliente: 'Jorge Salazar', equipo: 'Audífonos Over-Ear ANC', falla: 'No carga puerto USB-C', enGarantia: true, costo: 0, estado: 'Listo para entrega' },
        { id: 'vt_st2', createdAt: daysAgoIso(0), orden: 'SRV-202', cliente: 'Andrea Flores', equipo: 'Laptop Slim 14"', falla: 'Mantenimiento preventivo y cambio de pasta', enGarantia: false, costo: 45, estado: 'En proceso' },
      ],
    },
  };
}

export const PRESET_LIST: PresetMeta[] = [
  {
    id: 'vela_moda',
    name: 'Vela Moda',
    vertical: 'Tienda de Ropa',
    description: 'Campos de talla, color, temporada y módulo de cambios/devoluciones en soles.',
    accent: '#1e3a5f',
    highlights: ['Talla y color en POS', 'Módulo Cambios y Devoluciones', 'Paleta Azul Marino · S/'],
  },
  {
    id: 'mercado_fresco',
    name: 'Mercado Fresco',
    vertical: 'Minimarket / Bodega',
    description: 'Control de lotes, fechas de vencimiento, refrigerados y órdenes a proveedores.',
    accent: '#047857',
    highlights: ['Lote y vencimiento en POS', 'Módulo Pedidos a Proveedores', 'Paleta Esmeralda · S/'],
  },
  {
    id: 'volttech',
    name: 'VoltTech Store',
    vertical: 'Electrónica',
    description: 'Seguimiento de marca, serie, meses de garantía y taller de servicio técnico.',
    accent: '#0369a1',
    highlights: ['Marca y garantía en POS', 'Módulo Servicio Técnico', 'Paleta Azul Cobalto · $'],
  },
];

export const PRESETS: Record<PresetId, { meta: PresetMeta; buildState: () => ErpState }> = {
  vela_moda: { meta: PRESET_LIST[0], buildState: buildVelaModaState },
  mercado_fresco: { meta: PRESET_LIST[1], buildState: buildMercadoFrescoState },
  volttech: { meta: PRESET_LIST[2], buildState: buildVoltTechState },
};
