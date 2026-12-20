import { describe, expect, it } from 'vitest';
import { PRESETS } from '../presets';
import { MODULE_CATALOG } from '../moduleCatalog';
import { getIconComponent } from '../../lib/icons';
import type { PresetId } from '../../types/erp';

describe('Presets and Retail Module Catalog', () => {
  const presetIds: PresetId[] = ['vela_moda', 'mercado_fresco', 'volttech'];

  it('builds valid ErpState for every store preset with protected core fields', () => {
    for (const id of presetIds) {
      const state = PRESETS[id].buildState();
      expect(state.config.schemaVersion).toBe(1);
      expect(state.config.activePreset).toBe(id);

      const inventory = state.config.modules.find((m) => m.id === 'inventory');
      const sales = state.config.modules.find((m) => m.id === 'sales');
      const customers = state.config.modules.find((m) => m.id === 'customers');

      expect(inventory).toBeDefined();
      expect(sales).toBeDefined();
      expect(customers).toBeDefined();

      const invCoreKeys = (inventory?.fields ?? [])
        .filter((f) => f.isCore)
        .map((f) => f.key);
      expect(invCoreKeys).toEqual(
        expect.arrayContaining(['name', 'sku', 'price', 'stock', 'minStock', 'category']),
      );

      const salesCoreKeys = (sales?.fields ?? [])
        .filter((f) => f.isCore)
        .map((f) => f.key);
      expect(salesCoreKeys).toEqual(
        expect.arrayContaining(['code', 'date', 'customerName', 'paymentMethod', 'total', 'status']),
      );

      const custCoreKeys = (customers?.fields ?? [])
        .filter((f) => f.isCore)
        .map((f) => f.key);
      expect(custCoreKeys).toContain('name');
    }
  });

  it('seeds every sale with structured lineItems matching the sale total', () => {
    for (const id of presetIds) {
      const state = PRESETS[id].buildState();
      const salesRecords = state.records.sales ?? [];
      expect(salesRecords.length).toBeGreaterThanOrEqual(4);
      for (const sale of salesRecords) {
        expect(Array.isArray(sale.lineItems)).toBe(true);
        expect((sale.lineItems ?? []).length).toBeGreaterThan(0);
        const sum = (sale.lineItems ?? []).reduce((acc, item) => acc + item.subtotal, 0);
        expect(Number(sale.total)).toBeCloseTo(sum, 2);
      }
    }
  });

  it('exposes at least 6 distinct retail templates in MODULE_CATALOG', () => {
    expect(MODULE_CATALOG.length).toBeGreaterThanOrEqual(6);
    const ids = new Set(MODULE_CATALOG.map((t) => t.id));
    expect(ids.size).toBe(MODULE_CATALOG.length);

    for (const tpl of MODULE_CATALOG) {
      expect(tpl.fields.length).toBeGreaterThanOrEqual(3);
      expect(tpl.seedRecords.length).toBeGreaterThanOrEqual(1);
      expect(getIconComponent(tpl.icon)).toBeDefined();
    }
  });
});
