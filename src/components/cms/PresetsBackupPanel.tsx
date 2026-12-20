import { useRef, useState, type ChangeEvent } from 'react';
import { Check, Download, RotateCcw, Upload } from 'lucide-react';
import { PRESET_LIST } from '../../data/presets';
import { buildExportPayload, parseImportPayload } from '../../store/storage';
import { useErp } from '../../store/ErpContext';
import type { ExportPayload, PresetId } from '../../types/erp';

export function PresetsBackupPanel() {
  const { state, dispatch, notify } = useErp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importError, setImportError] = useState('');
  const [pendingFullImport, setPendingFullImport] = useState<ExportPayload | null>(null);

  const handleApplyPreset = (presetId: PresetId, name: string) => {
    dispatch({ type: 'LOAD_PRESET', presetId });
    notify(`Preset "${name}" aplicado manteniendo el mismo diseño con su nueva paleta.`);
  };

  const handleDownloadJson = (kind: 'schema' | 'full') => {
    const payload = buildExportPayload(state, kind);
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `erp-${state.config.activePreset}-${kind}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify(
      kind === 'schema'
        ? 'Esquema CMS exportado en JSON.'
        : 'Respaldo completo (esquema + datos) exportado en JSON.',
      'info',
    );
  };

  const handleFileImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    const text = await file.text();
    const result = parseImportPayload(text);
    e.target.value = '';

    if (!result.ok) {
      setImportError(result.error);
      return;
    }

    if (result.payload.kind === 'full') {
      setPendingFullImport(result.payload);
      return;
    }

    dispatch({ type: 'IMPORT_PAYLOAD', payload: result.payload });
    notify('Esquema CMS importado conservando tus registros actuales.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
          Rubros listos para demostrar (mismo diseño, nueva paleta y campos)
        </h3>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          Cambia de tipo de tienda en 1 clic: se mantiene la arquitectura del producto y cambian el color de marca, moneda, módulos y atributos.
        </p>
      </div>

      {/* Store Presets */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {PRESET_LIST.map((preset) => {
          const active = state.config.activePreset === preset.id;
          return (
            <div
              key={preset.id}
              className={`erp-surface flex flex-col justify-between rounded-xl p-5 transition-colors ${
                active ? 'ring-2 ring-[var(--brand)] border-transparent' : 'hover:border-[var(--border-strong)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-block h-2.5 w-8 rounded-full"
                    style={{ backgroundColor: preset.accent }}
                  />
                  <span className="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {preset.vertical}
                  </span>
                </div>
                <h4 className="mt-3 text-sm font-semibold text-zinc-950 dark:text-white">
                  {preset.name}
                </h4>
                <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                  {preset.description}
                </p>
                <ul className="mt-3.5 space-y-1.5">
                  {preset.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300"
                    >
                      <Check className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      {h}
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                aria-label={`Aplicar ${preset.name}`}
                onClick={() => handleApplyPreset(preset.id, preset.name)}
                className={`btn-press mt-5 w-full rounded-lg py-2 text-xs font-semibold ${
                  active
                    ? 'bg-brand-soft text-brand border border-brand-soft'
                    : 'btn-brand'
                }`}
              >
                {active ? 'Reaplicar este rubro' : `Aplicar ${preset.name}`}
              </button>
            </div>
          );
        })}
      </div>

      {/* Export / Import / Reset */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="erp-surface rounded-xl p-5 space-y-3">
          <h4 className="text-sm font-semibold text-zinc-950 dark:text-white">
            Exportar configuración
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Descarga solo tu plantilla de módulos y campos (CMS) o un respaldo completo con todos los productos y ventas.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => handleDownloadJson('schema')}
              className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar solo esquema CMS
            </button>
            <button
              type="button"
              onClick={() => handleDownloadJson('full')}
              className="btn-brand inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar respaldo completo
            </button>
          </div>
        </section>

        <section className="erp-surface rounded-xl p-5 space-y-3">
          <h4 className="text-sm font-semibold text-zinc-950 dark:text-white">
            Importar JSON o restaurar demo
          </h4>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            Al importar un esquema CMS se conservan tus registros actuales; un respaldo completo solicita confirmación antes de reemplazar datos.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileImport}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
            >
              <Upload className="h-3.5 w-3.5" />
              Importar archivo JSON
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'RESET_CURRENT_PRESET' });
                notify('Demo restaurada a su estado inicial.', 'info');
              }}
              className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-rose-500/25 bg-rose-500/8 px-3.5 py-2 text-xs font-semibold text-rose-700 dark:text-rose-300 hover:bg-rose-500/14"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar demo
            </button>
          </div>

          {importError && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
              {importError}
            </p>
          )}

          {pendingFullImport && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 space-y-2">
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                Este archivo es un respaldo completo ({pendingFullImport.config.branding.storeName}). Reemplazará tus módulos y registros actuales.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'IMPORT_PAYLOAD', payload: pendingFullImport });
                    setPendingFullImport(null);
                    notify('Respaldo completo restaurado.');
                  }}
                  className="btn-brand rounded-md px-3 py-1 text-xs font-semibold"
                >
                  Sí, reemplazar todo
                </button>
                <button
                  type="button"
                  onClick={() => setPendingFullImport(null)}
                  className="btn-press rounded-md border border-[var(--border-strong)] px-3 py-1 text-xs font-medium"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
