import { ChevronRight, LayoutGrid, Menu, Moon, Sliders, Sun } from 'lucide-react';
import { PRESET_LIST } from '../../data/presets';
import { useErp } from '../../store/ErpContext';
import type { PresetId } from '../../types/erp';

interface TopBarProps {
  onOpenMobile: () => void;
}

export function TopBar({ onOpenMobile }: TopBarProps) {
  const { state, dispatch, mode, setMode, activeModuleId, notify } = useErp();
  const { branding, activePreset, modules } = state.config;
  const activeMod = modules.find((m) => m.id === activeModuleId);

  const handlePresetChange = (presetId: PresetId) => {
    if (presetId === activePreset) return;
    dispatch({ type: 'LOAD_PRESET', presetId });
    const presetMeta = PRESET_LIST.find((p) => p.id === presetId);
    notify(`Rubro aplicado: ${presetMeta?.name ?? presetId} (${presetMeta?.vertical ?? ''})`, 'info');
  };

  return (
    <header className="no-print flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[var(--border-hairline)] bg-[var(--surface-card)]/90 backdrop-blur-md px-4 lg:px-6">
      {/* Left: Mobile Trigger + Clean Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          onClick={onOpenMobile}
          aria-label="Abrir menú"
          className="btn-press lg:hidden rounded-lg p-1.5 text-zinc-600 dark:text-zinc-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-1.5 text-[13px] min-w-0">
          <span className="hidden sm:inline truncate text-zinc-400 dark:text-zinc-500 font-medium">
            {branding.storeName}
          </span>
          <ChevronRight className="hidden sm:inline h-3.5 w-3.5 text-zinc-300 dark:text-zinc-600 shrink-0" />
          <h1 className="truncate font-semibold text-zinc-900 dark:text-zinc-100 tracking-[-0.01em]">
            {mode === 'cms' ? 'CMS Studio' : (activeMod?.name ?? 'ERP')}
          </h1>
        </div>
      </div>

      {/* Center: Tactile Sliding Segmented Control */}
      <div
        role="tablist"
        aria-label="Modo de trabajo"
        className="relative grid grid-cols-2 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-rail)] p-[3px] w-[224px] sm:w-[248px]"
      >
        {/* Sliding GPU-composited pill */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-[3px] bottom-[3px] left-[3px] w-[calc(50%-3px)] rounded-[6px] bg-white dark:bg-zinc-800 shadow-[0_1px_3px_rgba(15,23,42,0.08)] ring-1 ring-black/[0.05] dark:ring-white/[0.08]"
          style={{
            transform: mode === 'cms' ? 'translateX(100%)' : 'translateX(0%)',
            transition: 'transform 210ms var(--ease-out)',
          }}
        />
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'erp'}
          onClick={() => setMode('erp')}
          className={`relative z-10 flex items-center justify-center gap-1.5 rounded-[6px] py-1.5 text-xs font-semibold transition-colors duration-150 ${
            mode === 'erp'
              ? 'text-zinc-950 dark:text-white'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <LayoutGrid className={`h-3.5 w-3.5 ${mode === 'erp' ? 'text-brand' : ''}`} />
          <span>Modo ERP</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === 'cms'}
          onClick={() => setMode('cms')}
          className={`relative z-10 flex items-center justify-center gap-1.5 rounded-[6px] py-1.5 text-xs font-semibold transition-colors duration-150 ${
            mode === 'cms'
              ? 'text-zinc-950 dark:text-white'
              : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
          }`}
        >
          <Sliders className={`h-3.5 w-3.5 ${mode === 'cms' ? 'text-brand' : ''}`} />
          <span>CMS Studio</span>
        </button>
      </div>

      {/* Right: Unified Brand Preset Picker + Theme Toggle */}
      <div className="flex items-center gap-2">
        <div className="hidden md:flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] pl-2.5 pr-1.5 py-1">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-full shrink-0 transition-colors duration-200"
            style={{ backgroundColor: 'var(--brand)' }}
          />
          <select
            aria-label="Preset de tienda"
            value={activePreset}
            onChange={(e) => handlePresetChange(e.target.value as PresetId)}
            className="bg-transparent pr-1 text-xs font-medium text-zinc-700 dark:text-zinc-200 focus:outline-none cursor-pointer"
          >
            {PRESET_LIST.map((preset) => (
              <option key={preset.id} value={preset.id} className="bg-white dark:bg-zinc-900">
                {preset.name} ({preset.vertical})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() =>
            dispatch({
              type: 'UPDATE_BRANDING',
              patch: { themeMode: branding.themeMode === 'dark' ? 'light' : 'dark' },
            })
          }
          aria-label={branding.themeMode === 'dark' ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
          className="btn-press flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] text-zinc-600 dark:text-zinc-300 hover:border-[var(--border-strong)] hover:text-zinc-950 dark:hover:text-white"
        >
          {branding.themeMode === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>
      </div>
    </header>
  );
}
