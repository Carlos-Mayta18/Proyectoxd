import { PRESETS } from '../data/presets';
import type {
  BrandingConfig,
  DashboardWidgetConfig,
  ErpRecord,
  ErpState,
  ExportPayload,
  FieldConfig,
  ModuleConfig,
  ModuleTemplate,
  PresetId,
  SaleLineItem,
} from '../types/erp';

export type ErpAction =
  | { type: 'UPDATE_BRANDING'; patch: Partial<BrandingConfig> }
  | { type: 'TOGGLE_MODULE'; moduleId: string }
  | { type: 'SET_MODULE_ENABLED'; moduleId: string; enabled: boolean }
  | { type: 'REORDER_MODULE'; moduleId: string; direction: 'up' | 'down' }
  | {
      type: 'UPDATE_MODULE';
      moduleId: string;
      patch: Partial<Pick<ModuleConfig, 'name' | 'singularName' | 'description' | 'icon'>>;
    }
  | {
      type: 'CREATE_CUSTOM_MODULE';
      module: {
        id: string;
        name: string;
        singularName: string;
        description: string;
        icon: string;
        fields: FieldConfig[];
      };
    }
  | { type: 'INSTALL_CATALOG_MODULE'; template: ModuleTemplate }
  | { type: 'DELETE_MODULE'; moduleId: string }
  | { type: 'ADD_FIELD'; moduleId: string; field: FieldConfig }
  | { type: 'UPDATE_FIELD'; moduleId: string; fieldId: string; patch: Partial<FieldConfig> }
  | { type: 'REORDER_FIELD'; moduleId: string; fieldId: string; direction: 'up' | 'down' }
  | { type: 'DELETE_FIELD'; moduleId: string; fieldId: string }
  | { type: 'UPDATE_WIDGET'; widgetId: string; patch: Partial<DashboardWidgetConfig> }
  | { type: 'REORDER_WIDGET'; widgetId: string; direction: 'up' | 'down' }
  | { type: 'ADD_RECORD'; moduleId: string; record: ErpRecord }
  | { type: 'UPDATE_RECORD'; moduleId: string; recordId: string; patch: Record<string, unknown> }
  | { type: 'DELETE_RECORD'; moduleId: string; recordId: string }
  | {
      type: 'COMPLETE_POS_SALE';
      saleId: string;
      code: string;
      customerName: string;
      paymentMethod: string;
      notes?: string;
      items: Array<{ productId: string; qty: number }>;
    }
  | { type: 'LOAD_PRESET'; presetId: PresetId }
  | { type: 'RESET_CURRENT_PRESET' }
  | { type: 'IMPORT_PAYLOAD'; payload: ExportPayload };

function normalizeOrders<T extends { order: number }>(items: T[]): T[] {
  return items.map((item, idx) => ({ ...item, order: idx }));
}

function adjustInventoryStock(
  inventory: ErpRecord[],
  lineItems: SaleLineItem[] | undefined,
  multiplier: 1 | -1,
): ErpRecord[] {
  if (!lineItems || lineItems.length === 0) return inventory;
  const deltaById = new Map<string, number>();
  for (const item of lineItems) {
    deltaById.set(item.productId, (deltaById.get(item.productId) ?? 0) + item.qty * multiplier);
  }
  return inventory.map((prod) => {
    const delta = deltaById.get(prod.id);
    if (!delta) return prod;
    const nextStock = Math.max(0, Number(prod.stock ?? 0) + delta);
    return { ...prod, stock: nextStock };
  });
}

export function erpReducer(state: ErpState, action: ErpAction): ErpState {
  switch (action.type) {
    case 'UPDATE_BRANDING':
      return {
        ...state,
        config: {
          ...state.config,
          branding: { ...state.config.branding, ...action.patch },
        },
      };

    case 'TOGGLE_MODULE': {
      const target = state.config.modules.find((m) => m.id === action.moduleId);
      if (!target) return state;
      const enabledCount = state.config.modules.filter((m) => m.enabled).length;
      if (target.enabled && enabledCount <= 1) return state;
      return {
        ...state,
        config: {
          ...state.config,
          modules: state.config.modules.map((m) =>
            m.id === action.moduleId ? { ...m, enabled: !m.enabled } : m,
          ),
        },
      };
    }

    case 'SET_MODULE_ENABLED': {
      const target = state.config.modules.find((m) => m.id === action.moduleId);
      if (!target || target.enabled === action.enabled) return state;
      const enabledCount = state.config.modules.filter((m) => m.enabled).length;
      if (!action.enabled && enabledCount <= 1) return state;
      return {
        ...state,
        config: {
          ...state.config,
          modules: state.config.modules.map((m) =>
            m.id === action.moduleId ? { ...m, enabled: action.enabled } : m,
          ),
        },
      };
    }

    case 'REORDER_MODULE': {
      const sorted = [...state.config.modules].sort((a, b) => a.order - b.order);
      const index = sorted.findIndex((m) => m.id === action.moduleId);
      if (index === -1) return state;
      const targetIndex = action.direction === 'up' ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= sorted.length) return state;
      const [moved] = sorted.splice(index, 1);
      sorted.splice(targetIndex, 0, moved);
      return {
        ...state,
        config: {
          ...state.config,
          modules: normalizeOrders(sorted),
        },
      };
    }

    case 'UPDATE_MODULE':
      return {
        ...state,
        config: {
          ...state.config,
          modules: state.config.modules.map((m) =>
            m.id === action.moduleId ? { ...m, ...action.patch } : m,
          ),
        },
      };

    case 'CREATE_CUSTOM_MODULE': {
      if (state.config.modules.some((m) => m.id === action.module.id)) return state;
      const newMod: ModuleConfig = {
        id: action.module.id,
        type: 'collection',
        name: action.module.name,
        singularName: action.module.singularName,
        description: action.module.description,
        icon: action.module.icon,
        enabled: true,
        order: state.config.modules.length,
        isSystem: false,
        fields: action.module.fields,
      };
      return {
        ...state,
        config: {
          ...state.config,
          modules: normalizeOrders([...state.config.modules, newMod]),
        },
        records: {
          ...state.records,
          [newMod.id]: state.records[newMod.id] ?? [],
        },
      };
    }

    case 'INSTALL_CATALOG_MODULE': {
      const tpl = action.template;
      if (state.config.modules.some((m) => m.id === tpl.id)) return state;
      const installed: ModuleConfig = {
        id: tpl.id,
        type: 'collection',
        name: tpl.name,
        singularName: tpl.singularName,
        description: tpl.description,
        icon: tpl.icon,
        enabled: true,
        order: state.config.modules.length,
        isSystem: false,
        fields: tpl.fields.map((f) => ({ ...f })),
      };
      return {
        ...state,
        config: {
          ...state.config,
          modules: normalizeOrders([...state.config.modules, installed]),
        },
        records: {
          ...state.records,
          [tpl.id]: tpl.seedRecords.map((r) => ({ ...r })),
        },
      };
    }

    case 'DELETE_MODULE': {
      const target = state.config.modules.find((m) => m.id === action.moduleId);
      if (!target || target.isSystem) return state;
      const remaining = state.config.modules.filter((m) => m.id !== action.moduleId);
      if (remaining.filter((m) => m.enabled).length === 0 && remaining.length > 0) {
        remaining[0] = { ...remaining[0], enabled: true };
      }
      const nextRecords = { ...state.records };
      delete nextRecords[action.moduleId];
      return {
        ...state,
        config: {
          ...state.config,
          modules: normalizeOrders(remaining),
        },
        records: nextRecords,
      };
    }

    case 'ADD_FIELD':
      return {
        ...state,
        config: {
          ...state.config,
          modules: state.config.modules.map((m) => {
            if (m.id !== action.moduleId || m.type !== 'collection') return m;
            const fields = m.fields ?? [];
            if (fields.some((f) => f.key === action.field.key)) return m;
            return { ...m, fields: [...fields, action.field] };
          }),
        },
      };

    case 'UPDATE_FIELD':
      return {
        ...state,
        config: {
          ...state.config,
          modules: state.config.modules.map((m) => {
            if (m.id !== action.moduleId || !m.fields) return m;
            return {
              ...m,
              fields: m.fields.map((f) => {
                if (f.id !== action.fieldId) return f;
                // Protect core key & type integrity when isCore is true
                const safePatch = f.isCore
                  ? { ...action.patch, key: f.key, type: f.type, isCore: true }
                  : action.patch;
                return { ...f, ...safePatch };
              }),
            };
          }),
        },
      };

    case 'REORDER_FIELD':
      return {
        ...state,
        config: {
          ...state.config,
          modules: state.config.modules.map((m) => {
            if (m.id !== action.moduleId || !m.fields) return m;
            const list = [...m.fields];
            const index = list.findIndex((f) => f.id === action.fieldId);
            if (index === -1) return m;
            const targetIndex = action.direction === 'up' ? index - 1 : index + 1;
            if (targetIndex < 0 || targetIndex >= list.length) return m;
            const [moved] = list.splice(index, 1);
            list.splice(targetIndex, 0, moved);
            return { ...m, fields: list };
          }),
        },
      };

    case 'DELETE_FIELD':
      return {
        ...state,
        config: {
          ...state.config,
          modules: state.config.modules.map((m) => {
            if (m.id !== action.moduleId || !m.fields) return m;
            const target = m.fields.find((f) => f.id === action.fieldId);
            if (!target || target.isCore) return m;
            return {
              ...m,
              fields: m.fields.filter((f) => f.id !== action.fieldId),
            };
          }),
        },
      };

    case 'UPDATE_WIDGET':
      return {
        ...state,
        config: {
          ...state.config,
          dashboard: state.config.dashboard.map((w) =>
            w.id === action.widgetId ? { ...w, ...action.patch } : w,
          ),
        },
      };

    case 'REORDER_WIDGET': {
      const target = state.config.dashboard.find((w) => w.id === action.widgetId);
      if (!target) return state;
      const sameKind = state.config.dashboard
        .filter((w) => w.kind === target.kind)
        .sort((a, b) => a.order - b.order);
      const otherKind = state.config.dashboard
        .filter((w) => w.kind !== target.kind)
        .sort((a, b) => a.order - b.order);
      const idx = sameKind.findIndex((w) => w.id === action.widgetId);
      const nextIdx = action.direction === 'up' ? idx - 1 : idx + 1;
      if (idx === -1 || nextIdx < 0 || nextIdx >= sameKind.length) return state;
      const [moved] = sameKind.splice(idx, 1);
      sameKind.splice(nextIdx, 0, moved);
      const combined =
        target.kind === 'kpi'
          ? [...sameKind, ...otherKind]
          : [...otherKind, ...sameKind];
      return {
        ...state,
        config: {
          ...state.config,
          dashboard: normalizeOrders(combined),
        },
      };
    }

    case 'ADD_RECORD':
      return {
        ...state,
        records: {
          ...state.records,
          [action.moduleId]: [action.record, ...(state.records[action.moduleId] ?? [])],
        },
      };

    case 'UPDATE_RECORD': {
      const existingList = state.records[action.moduleId] ?? [];
      const existing = existingList.find((r) => r.id === action.recordId);
      if (!existing) return state;

      let nextInventory = state.records.inventory ?? [];
      if (action.moduleId === 'sales' && typeof action.patch.status === 'string') {
        const prevStatus = String(existing.status ?? 'Completada');
        const nextStatus = action.patch.status;
        if (prevStatus === 'Completada' && nextStatus === 'Anulada') {
          nextInventory = adjustInventoryStock(nextInventory, existing.lineItems, 1);
        } else if (prevStatus === 'Anulada' && nextStatus === 'Completada') {
          nextInventory = adjustInventoryStock(nextInventory, existing.lineItems, -1);
        }
      }

      return {
        ...state,
        records: {
          ...state.records,
          inventory: nextInventory,
          [action.moduleId]: existingList.map((r) =>
            r.id === action.recordId ? { ...r, ...action.patch } : r,
          ),
        },
      };
    }

    case 'DELETE_RECORD': {
      const existingList = state.records[action.moduleId] ?? [];
      const target = existingList.find((r) => r.id === action.recordId);
      if (!target) return state;

      let nextInventory = state.records.inventory ?? [];
      if (action.moduleId === 'sales' && String(target.status ?? 'Completada') === 'Completada') {
        nextInventory = adjustInventoryStock(nextInventory, target.lineItems, 1);
      }

      return {
        ...state,
        records: {
          ...state.records,
          inventory: nextInventory,
          [action.moduleId]: existingList.filter((r) => r.id !== action.recordId),
        },
      };
    }

    case 'COMPLETE_POS_SALE': {
      if (action.items.length === 0) return state;
      const inventory = state.records.inventory ?? [];
      const lineItems: SaleLineItem[] = [];

      for (const req of action.items) {
        if (req.qty <= 0) return state;
        const prod = inventory.find((p) => p.id === req.productId);
        if (!prod) return state;
        const available = Number(prod.stock ?? 0);
        if (req.qty > available) return state;
        const unitPrice = Number(prod.price ?? 0);
        const subtotal = Math.round(unitPrice * req.qty * 100) / 100;
        lineItems.push({
          productId: prod.id,
          productName: String(prod.name ?? 'Producto'),
          sku: String(prod.sku ?? ''),
          qty: req.qty,
          unitPrice,
          subtotal,
        });
      }

      const total = Math.round(lineItems.reduce((sum, item) => sum + item.subtotal, 0) * 100) / 100;
      const today = new Date().toISOString().slice(0, 10);
      const saleRecord: ErpRecord = {
        id: action.saleId,
        createdAt: today,
        code: action.code,
        date: today,
        customerName: action.customerName.trim() || 'Cliente general',
        paymentMethod: action.paymentMethod,
        total,
        status: 'Completada',
        notes: action.notes ?? '',
        lineItems,
      };

      const updatedInventory = adjustInventoryStock(inventory, lineItems, -1);

      return {
        ...state,
        records: {
          ...state.records,
          inventory: updatedInventory,
          sales: [saleRecord, ...(state.records.sales ?? [])],
        },
      };
    }

    case 'LOAD_PRESET':
      return PRESETS[action.presetId].buildState();

    case 'RESET_CURRENT_PRESET': {
      const preset = PRESETS[state.config.activePreset] ?? PRESETS.vela_moda;
      return preset.buildState();
    }

    case 'IMPORT_PAYLOAD': {
      const { payload } = action;
      if (payload.kind === 'full' && payload.records) {
        return {
          config: payload.config,
          records: payload.records,
        };
      }
      // Schema-only merge: keep matching module records, initialize newly introduced modules to []
      const mergedRecords: Record<string, ErpRecord[]> = {};
      for (const mod of payload.config.modules) {
        if (mod.type === 'collection') {
          mergedRecords[mod.id] = state.records[mod.id] ? [...state.records[mod.id]] : [];
        }
      }
      return {
        config: payload.config,
        records: mergedRecords,
      };
    }

    default:
      return state;
  }
}
