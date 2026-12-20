export type FieldType =
  | 'text'
  | 'number'
  | 'currency'
  | 'select'
  | 'date'
  | 'boolean'
  | 'badge';

export interface FieldConfig {
  id: string;
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  showInTable: boolean;
  showInForm: boolean;
  showInPos?: boolean;
  options?: string[];
  defaultValue?: string | number | boolean;
  isCore?: boolean;
}

export type ModuleType = 'system_dashboard' | 'system_pos' | 'collection';

export interface ModuleConfig {
  id: string;
  type: ModuleType;
  name: string;
  singularName: string;
  description: string;
  icon: string;
  enabled: boolean;
  order: number;
  isSystem: boolean;
  fields?: FieldConfig[];
}

export type LogoType = 'icon' | 'initials' | 'imageUrl';
export type ThemeMode = 'light' | 'dark';
export type SidebarStyle = 'light' | 'dark' | 'brand';
export type CurrencySymbol = 'S/' | '$' | '€';
export type DensityMode = 'comfortable' | 'compact';

export interface BrandingConfig {
  storeName: string;
  tagline: string;
  logoType: LogoType;
  logoValue: string;
  primaryColor: string;
  themeMode: ThemeMode;
  sidebarStyle: SidebarStyle;
  currencySymbol: CurrencySymbol;
  density: DensityMode;
}

export type DashboardWidgetType =
  | 'kpi_sales_today'
  | 'kpi_low_stock'
  | 'kpi_customers'
  | 'kpi_avg_ticket'
  | 'chart_sales_7d'
  | 'list_low_stock'
  | 'list_recent_sales'
  | 'quick_actions';

export interface DashboardWidgetConfig {
  id: string;
  kind: 'kpi' | 'panel';
  widgetType: DashboardWidgetType;
  title: string;
  enabled: boolean;
  order: number;
  width?: 'half' | 'full';
}

export interface SaleLineItem {
  productId: string;
  productName: string;
  sku: string;
  qty: number;
  unitPrice: number;
  subtotal: number;
}

export interface ErpRecord {
  id: string;
  createdAt: string;
  lineItems?: SaleLineItem[];
  [key: string]: unknown;
}

export type PresetId = 'vela_moda' | 'mercado_fresco' | 'volttech';

export interface ErpConfig {
  schemaVersion: 1;
  activePreset: PresetId;
  branding: BrandingConfig;
  modules: ModuleConfig[];
  dashboard: DashboardWidgetConfig[];
}

export interface ErpState {
  config: ErpConfig;
  records: Record<string, ErpRecord[]>;
}

export interface ModuleTemplate {
  id: string;
  name: string;
  singularName: string;
  description: string;
  category: string;
  icon: string;
  fields: FieldConfig[];
  seedRecords: ErpRecord[];
}

export interface PresetMeta {
  id: PresetId;
  name: string;
  vertical: string;
  description: string;
  accent: string;
  highlights: string[];
}

export interface ExportPayload {
  kind: 'schema' | 'full';
  schemaVersion: 1;
  exportedAt: string;
  config: ErpConfig;
  records?: Record<string, ErpRecord[]>;
}
