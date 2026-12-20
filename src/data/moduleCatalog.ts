import type { ModuleTemplate } from '../types/erp';

function daysAgoIso(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

export const MODULE_CATALOG: ModuleTemplate[] = [
  {
    id: 'cat_caja_gastos',
    name: 'Caja y Gastos',
    singularName: 'Movimiento de caja',
    description: 'Controla ingresos adicionales, pagos de servicios, alquiler y egresos diarios de caja chica.',
    category: 'Finanzas',
    icon: 'Wallet',
    fields: [
      { id: 'f_concepto', key: 'concepto', label: 'Concepto', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_tipo', key: 'tipo', label: 'Tipo', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['Ingreso', 'Egreso'] },
      { id: 'f_categoria', key: 'categoria', label: 'Categoría', type: 'select', required: true, showInTable: true, showInForm: true, options: ['Caja chica', 'Servicios', 'Alquiler', 'Compra rápida', 'Otros'] },
      { id: 'f_monto', key: 'monto', label: 'Monto', type: 'currency', required: true, showInTable: true, showInForm: true },
      { id: 'f_fecha', key: 'fecha', label: 'Fecha', type: 'date', required: true, showInTable: true, showInForm: true },
      { id: 'f_comprobante', key: 'conComprobante', label: 'Con boleta/factura', type: 'boolean', showInTable: true, showInForm: true },
    ],
    seedRecords: [
      { id: 'cg_1', createdAt: daysAgoIso(1), concepto: 'Pago de luz y agua local', tipo: 'Egreso', categoria: 'Servicios', monto: 245, fecha: daysAgoIso(1), conComprobante: true },
      { id: 'cg_2', createdAt: daysAgoIso(0), concepto: 'Reposición de bolsas y empaques', tipo: 'Egreso', categoria: 'Caja chica', monto: 68.5, fecha: daysAgoIso(0), conComprobante: true },
      { id: 'cg_3', createdAt: daysAgoIso(0), concepto: 'Fondo inicial de caja', tipo: 'Ingreso', categoria: 'Caja chica', monto: 300, fecha: daysAgoIso(0), conComprobante: false },
    ],
  },
  {
    id: 'cat_delivery',
    name: 'Pedidos y Delivery',
    singularName: 'Pedido',
    description: 'Gestiona entregas a domicilio, repartidores, direcciones y estado de despacho.',
    category: 'Logística',
    icon: 'MapPin',
    fields: [
      { id: 'f_codigo', key: 'codigo', label: 'N° Pedido', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_cliente', key: 'cliente', label: 'Cliente', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_direccion', key: 'direccion', label: 'Dirección', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_repartidor', key: 'repartidor', label: 'Repartidor', type: 'select', showInTable: true, showInForm: true, options: ['Motorizado propio', 'Courier Express', 'Recojo en tienda'] },
      { id: 'f_costo_envio', key: 'costoEnvio', label: 'Envío', type: 'currency', showInTable: true, showInForm: true },
      { id: 'f_estado', key: 'estado', label: 'Estado', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['Pendiente', 'En camino', 'Entregado', 'Cancelado'] },
    ],
    seedRecords: [
      { id: 'del_1', createdAt: daysAgoIso(0), codigo: 'PED-304', cliente: 'Lucía Mendoza', direccion: 'Av. Larco 450, Miraflores', repartidor: 'Motorizado propio', costoEnvio: 12, estado: 'En camino' },
      { id: 'del_2', createdAt: daysAgoIso(1), codigo: 'PED-303', cliente: 'Carlos Paredes', direccion: 'Jr. Salaverry 1120, Jesús María', repartidor: 'Courier Express', costoEnvio: 15, estado: 'Entregado' },
    ],
  },
  {
    id: 'cat_promociones',
    name: 'Promociones y Cupones',
    singularName: 'Promoción',
    description: 'Organiza campañas de descuento, códigos promocionales y fechas de vigencia.',
    category: 'Marketing',
    icon: 'BadgePercent',
    fields: [
      { id: 'f_nombre', key: 'nombre', label: 'Campaña', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_cupon', key: 'cupon', label: 'Código cupón', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_descuento', key: 'descuentoPct', label: 'Descuento (%)', type: 'number', required: true, showInTable: true, showInForm: true },
      { id: 'f_vence', key: 'vigenteHasta', label: 'Vigente hasta', type: 'date', required: true, showInTable: true, showInForm: true },
      { id: 'f_estado', key: 'estado', label: 'Estado', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['Activo', 'Programado', 'Vencido'] },
    ],
    seedRecords: [
      { id: 'pr_1', createdAt: daysAgoIso(2), nombre: 'Descuento Cliente Frecuente', cupon: 'TIENDA15', descuentoPct: 15, vigenteHasta: daysAgoIso(-14), estado: 'Activo' },
      { id: 'pr_2', createdAt: daysAgoIso(5), nombre: 'Liquidación Fin de Mes', cupon: 'LIQUIDA20', descuentoPct: 20, vigenteHasta: daysAgoIso(-5), estado: 'Activo' },
    ],
  },
  {
    id: 'cat_cambios',
    name: 'Cambios y Devoluciones',
    singularName: 'Solicitud de cambio',
    description: 'Registra cambios de talla, devoluciones con nota de crédito y control de motivos.',
    category: 'Postventa',
    icon: 'RefreshCcw',
    fields: [
      { id: 'f_ticket', key: 'ticket', label: 'N° Ticket', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_cliente', key: 'cliente', label: 'Cliente', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_producto', key: 'producto', label: 'Producto', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_motivo', key: 'motivo', label: 'Motivo', type: 'select', required: true, showInTable: true, showInForm: true, options: ['Cambio de talla', 'Cambio de color', 'Defecto de fábrica', 'Nota de crédito'] },
      { id: 'f_fecha', key: 'fecha', label: 'Fecha', type: 'date', required: true, showInTable: true, showInForm: true },
      { id: 'f_estado', key: 'estado', label: 'Estado', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['En revisión', 'Aprobado', 'Completado', 'Rechazado'] },
    ],
    seedRecords: [
      { id: 'cam_1', createdAt: daysAgoIso(1), ticket: 'CMB-108', cliente: 'Valeria Soto', producto: 'Casaca Denim Clásica', motivo: 'Cambio de talla', fecha: daysAgoIso(1), estado: 'Completado' },
      { id: 'cam_2', createdAt: daysAgoIso(0), ticket: 'CMB-109', cliente: 'Diego Ríos', producto: 'Polo Oversize Algodón', motivo: 'Cambio de color', fecha: daysAgoIso(0), estado: 'En revisión' },
    ],
  },
  {
    id: 'cat_servicio_tecnico',
    name: 'Servicio Técnico',
    singularName: 'Orden técnica',
    description: 'Sigue reparaciones, diagnósticos, garantías de equipos y entregas al cliente.',
    category: 'Postventa',
    icon: 'Wrench',
    fields: [
      { id: 'f_orden', key: 'orden', label: 'N° Orden', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_cliente', key: 'cliente', label: 'Cliente', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_equipo', key: 'equipo', label: 'Equipo / Modelo', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_falla', key: 'falla', label: 'Diagnóstico / Falla', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_garantia', key: 'enGarantia', label: 'Cubre garantía', type: 'boolean', showInTable: true, showInForm: true },
      { id: 'f_costo', key: 'costo', label: 'Presupuesto', type: 'currency', showInTable: true, showInForm: true },
      { id: 'f_estado', key: 'estado', label: 'Estado', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['Pendiente', 'En proceso', 'Listo para entrega', 'Entregado'] },
    ],
    seedRecords: [
      { id: 'st_1', createdAt: daysAgoIso(2), orden: 'SRV-201', cliente: 'Jorge Salazar', equipo: 'Audífonos ANC Pro', falla: 'No carga estuche', enGarantia: true, costo: 0, estado: 'Listo para entrega' },
      { id: 'st_2', createdAt: daysAgoIso(0), orden: 'SRV-202', cliente: 'Andrea Flores', equipo: 'Laptop Slim 14"', falla: 'Cambio de pasta térmica y limpieza', enGarantia: false, costo: 45, estado: 'En proceso' },
    ],
  },
  {
    id: 'cat_personal',
    name: 'Personal y Turnos',
    singularName: 'Turno',
    description: 'Administra horarios de vendedores, cajeros y responsables por turno.',
    category: 'Operaciones',
    icon: 'Clock',
    fields: [
      { id: 'f_colaborador', key: 'colaborador', label: 'Colaborador', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_rol', key: 'rol', label: 'Rol', type: 'select', required: true, showInTable: true, showInForm: true, options: ['Cajero/a', 'Vendedor/a', 'Encargado de tienda', 'Almacenero'] },
      { id: 'f_turno', key: 'turno', label: 'Turno', type: 'select', required: true, showInTable: true, showInForm: true, options: ['Mañana (9:00 - 15:00)', 'Tarde (15:00 - 21:00)', 'Completo'] },
      { id: 'f_fecha', key: 'fecha', label: 'Fecha', type: 'date', required: true, showInTable: true, showInForm: true },
      { id: 'f_asistio', key: 'activo', label: 'Confirmado', type: 'boolean', showInTable: true, showInForm: true },
    ],
    seedRecords: [
      { id: 'per_1', createdAt: daysAgoIso(0), colaborador: 'Camila Vega', rol: 'Encargado de tienda', turno: 'Mañana (9:00 - 15:00)', fecha: daysAgoIso(0), activo: true },
      { id: 'per_2', createdAt: daysAgoIso(0), colaborador: 'Renzo Castillo', rol: 'Cajero/a', turno: 'Tarde (15:00 - 21:00)', fecha: daysAgoIso(0), activo: true },
    ],
  },
  {
    id: 'cat_reservas',
    name: 'Reservas y Citas',
    singularName: 'Reserva',
    description: 'Agenda pruebas, asesorías personalizadas o reservas de productos en tienda.',
    category: 'Atención',
    icon: 'CalendarClock',
    fields: [
      { id: 'f_cliente', key: 'cliente', label: 'Cliente', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_servicio', key: 'servicio', label: 'Motivo / Servicio', type: 'text', required: true, showInTable: true, showInForm: true },
      { id: 'f_fecha', key: 'fecha', label: 'Fecha', type: 'date', required: true, showInTable: true, showInForm: true },
      { id: 'f_adelanto', key: 'adelanto', label: 'Adelanto', type: 'currency', showInTable: true, showInForm: true },
      { id: 'f_estado', key: 'estado', label: 'Estado', type: 'badge', required: true, showInTable: true, showInForm: true, options: ['Pendiente', 'Confirmado', 'Completado', 'Cancelado'] },
    ],
    seedRecords: [
      { id: 'res_1', createdAt: daysAgoIso(0), cliente: 'Mariana Quispe', servicio: 'Reserva de vestido de noche', fecha: daysAgoIso(-1), adelanto: 80, estado: 'Confirmado' },
    ],
  },
];
