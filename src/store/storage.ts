import { PRESETS } from '../data/presets';
import type { ErpConfig, ErpState, ExportPayload } from '../types/erp';

export const STORAGE_KEY = 'modustore_erp_cms_v2';

function isPlainRecordMap(candidate: unknown): candidate is ErpState['records'] {
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return false;
  return Object.values(candidate as Record<string, unknown>).every((val) => Array.isArray(val));
}

function isValidConfig(candidate: unknown): candidate is ErpConfig {
  if (!candidate || typeof candidate !== 'object') return false;
  const cfg = candidate as Partial<ErpConfig>;
  if (cfg.schemaVersion !== 1) return false;
  if (!cfg.activePreset || !(cfg.activePreset in PRESETS)) return false;

  const b = cfg.branding;
  if (
    !b ||
    typeof b.storeName !== 'string' ||
    typeof b.primaryColor !== 'string' ||
    !b.primaryColor.trim() ||
    typeof b.currencySymbol !== 'string' ||
    (b.themeMode !== 'light' && b.themeMode !== 'dark')
  ) {
    return false;
  }

  if (!Array.isArray(cfg.modules) || cfg.modules.length === 0) return false;
  const validModules = cfg.modules.every(
    (m) =>
      Boolean(m && typeof m === 'object') &&
      typeof m.id === 'string' &&
      typeof m.name === 'string' &&
      (m.type === 'system_dashboard' || m.type === 'system_pos' || m.type === 'collection') &&
      typeof m.enabled === 'boolean' &&
      (m.type !== 'collection' || Array.isArray(m.fields)),
  );
  if (!validModules) return false;
  if (!cfg.modules.some((m) => m.enabled)) return false;

  if (!Array.isArray(cfg.dashboard)) return false;
  return true;
}

export function loadPersistedState(): ErpState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return PRESETS.vela_moda.buildState();
    const parsed = JSON.parse(raw) as Partial<ErpState>;
    if (parsed && isValidConfig(parsed.config) && isPlainRecordMap(parsed.records)) {
      return parsed as ErpState;
    }
  } catch {
    // Fallback cleanly to default preset
  }
  return PRESETS.vela_moda.buildState();
}

export function savePersistedState(state: ErpState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function buildExportPayload(state: ErpState, kind: 'schema' | 'full'): ExportPayload {
  return {
    kind,
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    config: state.config,
    ...(kind === 'full' ? { records: state.records } : {}),
  };
}

export function parseImportPayload(
  raw: string,
): { ok: true; payload: ExportPayload } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as Partial<ExportPayload>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'El archivo JSON no contiene un objeto válido.' };
    }
    if (parsed.schemaVersion !== 1) {
      return { ok: false, error: 'Versión de esquema incompatible (se esperaba schemaVersion: 1).' };
    }
    if (parsed.kind !== 'schema' && parsed.kind !== 'full') {
      return { ok: false, error: 'El archivo debe especificar kind: "schema" o "full".' };
    }
    if (!isValidConfig(parsed.config)) {
      return { ok: false, error: 'La configuración del ERP está incompleta o dañada.' };
    }
    if (parsed.kind === 'full' && !isPlainRecordMap(parsed.records)) {
      return { ok: false, error: 'Un respaldo completo debe incluir registros válidos por módulo (objeto de listas).' };
    }
    return { ok: true, payload: parsed as ExportPayload };
  } catch {
    return { ok: false, error: 'No se pudo leer el archivo: formato JSON inválido.' };
  }
}
