import { describe, expect, it, beforeEach } from 'vitest';
import { PRESETS } from '../../data/presets';
import { MODULE_CATALOG } from '../../data/moduleCatalog';
import { erpReducer } from '../erpReducer';
import {
  STORAGE_KEY,
  buildExportPayload,
  loadPersistedState,
  parseImportPayload,
} from '../storage';

describe('erpReducer and persistence invariants', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('refuses to disable the last enabled module', () => {
    let state = PRESETS.vela_moda.buildState();
    const moduleIds = state.config.modules.map((m) => m.id);
    for (let i = 0; i < moduleIds.length - 1; i++) {
      state = erpReducer(state, { type: 'TOGGLE_MODULE', moduleId: moduleIds[i] });
    }
    const lastId = moduleIds[moduleIds.length - 1];
    const afterAttempt = erpReducer(state, { type: 'TOGGLE_MODULE', moduleId: lastId });
    expect(afterAttempt.config.modules.filter((m) => m.enabled).length).toBe(1);
    expect(afterAttempt.config.modules.find((m) => m.id === lastId)?.enabled).toBe(true);
  });

  it('protects isCore fields from deletion while allowing label updates', () => {
    const state = PRESETS.vela_moda.buildState();
    const afterDelete = erpReducer(state, {
      type: 'DELETE_FIELD',
      moduleId: 'inventory',
      fieldId: 'inv_price',
    });
    const invFields = afterDelete.config.modules.find((m) => m.id === 'inventory')?.fields ?? [];
    expect(invFields.some((f) => f.id === 'inv_price')).toBe(true);

    const afterRename = erpReducer(afterDelete, {
      type: 'UPDATE_FIELD',
      moduleId: 'inventory',
      fieldId: 'inv_price',
      patch: { label: 'Precio de venta' },
    });
    const renamed = afterRename.config.modules
      .find((m) => m.id === 'inventory')
      ?.fields?.find((f) => f.id === 'inv_price');
    expect(renamed?.label).toBe('Precio de venta');
  });

  it('installs catalog modules and creates custom modules with records initialized', () => {
    const state = PRESETS.vela_moda.buildState();
    const template = MODULE_CATALOG.find((t) => t.id === 'cat_caja_gastos')!;
    const afterInstall = erpReducer(state, {
      type: 'INSTALL_CATALOG_MODULE',
      template,
    });
    expect(afterInstall.config.modules.some((m) => m.id === 'cat_caja_gastos')).toBe(true);
    expect(afterInstall.records.cat_caja_gastos?.length).toBe(template.seedRecords.length);

    const afterCustom = erpReducer(afterInstall, {
      type: 'CREATE_CUSTOM_MODULE',
      module: {
        id: 'custom_alquileres',
        name: 'Alquiler de Prendas',
        singularName: 'Alquiler',
        description: 'Control de prendas en alquiler',
        icon: 'CalendarClock',
        fields: [
          { id: 'al_1', key: 'cliente', label: 'Cliente', type: 'text', required: true, showInTable: true, showInForm: true },
        ],
      },
    });
    expect(afterCustom.config.modules.some((m) => m.id === 'custom_alquileres')).toBe(true);
    expect(afterCustom.records.custom_alquileres).toEqual([]);
  });

  it('deducts inventory stock atomically on POS checkout and blocks overselling', () => {
    const state = PRESETS.vela_moda.buildState();
    const product = state.records.inventory[0]; // stock: 12, price: 189
    const initialStock = Number(product.stock);

    const oversell = erpReducer(state, {
      type: 'COMPLETE_POS_SALE',
      saleId: 'sale_oversell',
      code: 'B001-9999',
      customerName: 'Cliente general',
      paymentMethod: 'Efectivo',
      items: [{ productId: product.id, qty: initialStock + 5 }],
    });
    expect(oversell.records.sales.length).toBe(state.records.sales.length);
    expect(Number(oversell.records.inventory[0].stock)).toBe(initialStock);

    const afterSale = erpReducer(state, {
      type: 'COMPLETE_POS_SALE',
      saleId: 'sale_ok',
      code: 'B001-0200',
      customerName: 'Valeria Soto',
      paymentMethod: 'Tarjeta',
      items: [{ productId: product.id, qty: 2 }],
    });
    expect(Number(afterSale.records.inventory[0].stock)).toBe(initialStock - 2);
    expect(afterSale.records.sales[0].id).toBe('sale_ok');
    expect(Number(afterSale.records.sales[0].total)).toBe(Number(product.price) * 2);
    expect(afterSale.records.sales[0].lineItems?.[0].qty).toBe(2);
  });

  it('restores stock when a sale is cancelled or deleted, and re-deducts if re-completed', () => {
    const state = PRESETS.vela_moda.buildState();
    const sale = state.records.sales[0]; // vm_p1 qty 1, vm_p2 qty 1
    const p1Before = Number(state.records.inventory.find((p) => p.id === 'vm_p1')?.stock);

    const afterCancel = erpReducer(state, {
      type: 'UPDATE_RECORD',
      moduleId: 'sales',
      recordId: sale.id,
      patch: { status: 'Anulada' },
    });
    expect(Number(afterCancel.records.inventory.find((p) => p.id === 'vm_p1')?.stock)).toBe(p1Before + 1);

    const afterReopen = erpReducer(afterCancel, {
      type: 'UPDATE_RECORD',
      moduleId: 'sales',
      recordId: sale.id,
      patch: { status: 'Completada' },
    });
    expect(Number(afterReopen.records.inventory.find((p) => p.id === 'vm_p1')?.stock)).toBe(p1Before);

    const afterDelete = erpReducer(afterReopen, {
      type: 'DELETE_RECORD',
      moduleId: 'sales',
      recordId: sale.id,
    });
    expect(Number(afterDelete.records.inventory.find((p) => p.id === 'vm_p1')?.stock)).toBe(p1Before + 1);
  });

  it('merges schema-only imports preserving matching records and replaces everything on full import', () => {
    const vela = PRESETS.vela_moda.buildState();
    const mercado = PRESETS.mercado_fresco.buildState();

    const schemaPayload = buildExportPayload(mercado, 'schema');
    const parsedSchema = parseImportPayload(JSON.stringify(schemaPayload));
    expect(parsedSchema.ok).toBe(true);
    if (!parsedSchema.ok) return;

    const merged = erpReducer(vela, { type: 'IMPORT_PAYLOAD', payload: parsedSchema.payload });
    expect(merged.config.branding.storeName).toBe('Mercado Fresco');
    // Existing inventory records from Vela Moda are preserved
    expect(merged.records.inventory[0].name).toBe(vela.records.inventory[0].name);
    // New custom module from Mercado Fresco is initialized empty
    expect(merged.records.cat_pedidos_prov).toEqual([]);

    const fullPayload = buildExportPayload(mercado, 'full');
    const replaced = erpReducer(vela, { type: 'IMPORT_PAYLOAD', payload: fullPayload });
    expect(replaced.records.inventory[0].name).toBe(mercado.records.inventory[0].name);
  });

  it('rejects invalid JSON imports and falls back cleanly on corrupted localStorage', () => {
    const bad = parseImportPayload('{not valid json');
    expect(bad.ok).toBe(false);

    localStorage.setItem(STORAGE_KEY, '{"corrupt": true}');
    const loaded = loadPersistedState();
    expect(loaded.config.schemaVersion).toBe(1);
    expect(loaded.config.activePreset).toBe('vela_moda');
  });

  it('rejects malformed nested JSON payloads that would crash theme, modules, presets or records', () => {
    const base = buildExportPayload(PRESETS.vela_moda.buildState(), 'full');

    // Missing branding.primaryColor
    const missingColor = structuredClone(base);
    delete (missingColor.config.branding as Partial<typeof missingColor.config.branding>).primaryColor;
    expect(parseImportPayload(JSON.stringify(missingColor)).ok).toBe(false);

    // records is an array instead of a map of arrays
    const arrayRecords = { ...structuredClone(base), records: [] };
    expect(parseImportPayload(JSON.stringify(arrayRecords)).ok).toBe(false);

    // All modules disabled
    const noEnabledModules = structuredClone(base);
    noEnabledModules.config.modules = noEnabledModules.config.modules.map((m) => ({
      ...m,
      enabled: false,
    }));
    expect(parseImportPayload(JSON.stringify(noEnabledModules)).ok).toBe(false);

    // Unrecognized activePreset
    const badPreset = structuredClone(base);
    (badPreset.config as { activePreset: string }).activePreset = 'unknown_preset';
    expect(parseImportPayload(JSON.stringify(badPreset)).ok).toBe(false);
  });
});
