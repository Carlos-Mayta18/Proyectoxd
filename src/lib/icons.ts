import {
  LayoutDashboard,
  ShoppingCart,
  Package,
  Receipt,
  Users,
  Truck,
  Store,
  Shirt,
  ShoppingBasket,
  Cpu,
  Wrench,
  RefreshCcw,
  Wallet,
  Tag,
  CalendarClock,
  ClipboardList,
  Boxes,
  Sparkles,
  BadgePercent,
  Clock,
  MapPin,
  FileText,
  Layers,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';

export interface IconEntry {
  id: string;
  label: string;
  component: LucideIcon;
}

export const ICON_CATALOG: IconEntry[] = [
  { id: 'LayoutDashboard', label: 'Dashboard', component: LayoutDashboard },
  { id: 'ShoppingCart', label: 'Carrito / POS', component: ShoppingCart },
  { id: 'Package', label: 'Paquete / Stock', component: Package },
  { id: 'Receipt', label: 'Boleta / Ventas', component: Receipt },
  { id: 'Users', label: 'Clientes / Equipo', component: Users },
  { id: 'Truck', label: 'Envíos / Proveedores', component: Truck },
  { id: 'Store', label: 'Tienda', component: Store },
  { id: 'Shirt', label: 'Ropa / Moda', component: Shirt },
  { id: 'ShoppingBasket', label: 'Canasta / Bodega', component: ShoppingBasket },
  { id: 'Cpu', label: 'Electrónica', component: Cpu },
  { id: 'Wrench', label: 'Servicio técnico', component: Wrench },
  { id: 'RefreshCcw', label: 'Cambios / Devoluciones', component: RefreshCcw },
  { id: 'Wallet', label: 'Caja / Finanzas', component: Wallet },
  { id: 'Tag', label: 'Etiquetas / Precios', component: Tag },
  { id: 'BadgePercent', label: 'Promociones', component: BadgePercent },
  { id: 'CalendarClock', label: 'Reservas / Citas', component: CalendarClock },
  { id: 'Clock', label: 'Turnos / Horarios', component: Clock },
  { id: 'ClipboardList', label: 'Pedidos / Órdenes', component: ClipboardList },
  { id: 'Boxes', label: 'Almacén', component: Boxes },
  { id: 'MapPin', label: 'Sucursales / Delivery', component: MapPin },
  { id: 'FileText', label: 'Documentos', component: FileText },
  { id: 'ShieldCheck', label: 'Garantías', component: ShieldCheck },
  { id: 'Layers', label: 'Módulo general', component: Layers },
  { id: 'Sparkles', label: 'Destacado', component: Sparkles },
];

const ICON_MAP = new Map<string, LucideIcon>(
  ICON_CATALOG.map((item) => [item.id, item.component]),
);

export function getIconComponent(name: string): LucideIcon {
  return ICON_MAP.get(name) ?? Layers;
}
