import { memo } from 'react';
import { Sliders, X } from 'lucide-react';
import { getIconComponent } from '../../lib/icons';
import { useErp } from '../../store/ErpContext';
import type { ModuleConfig } from '../../types/erp';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar = memo(function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { state, mode, setMode, activeModuleId, setActiveModuleId, setCmsSection } = useErp();
  const { branding, modules } = state.config;

  const enabledModules = [...modules]
    .filter((m) => m.enabled)
    .sort((a, b) => a.order - b.order);

  const primaryModules = enabledModules.filter((m) => m.type !== 'collection');
  const systemCollections = enabledModules.filter((m) => m.type === 'collection' && m.isSystem);
  const customCollections = enabledModules.filter((m) => m.type === 'collection' && !m.isSystem);

  const LogoIcon = getIconComponent(branding.logoValue);
  const isDarkSidebar = branding.sidebarStyle === 'dark' || branding.sidebarStyle === 'brand';

  const sidebarSurface =
    branding.sidebarStyle === 'brand'
      ? 'border-r border-white/15'
      : branding.sidebarStyle === 'dark'
        ? 'bg-[#111318] text-zinc-100 border-r border-white/[0.08]'
        : 'bg-[var(--surface-rail)] text-zinc-900 dark:text-zinc-100 border-r border-[var(--border-hairline)]';

  const renderModuleButton = (mod: ModuleConfig) => {
    const Icon = getIconComponent(mod.icon);
    const isActive = mode === 'erp' && activeModuleId === mod.id;
    const count = mod.type === 'collection' ? (state.records[mod.id]?.length ?? 0) : null;

    return (
      <button
        key={mod.id}
        type="button"
        onClick={() => {
          setActiveModuleId(mod.id);
          setMode('erp');
          onCloseMobile();
        }}
        className={`btn-press group relative flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-[7px] text-left text-[13px] font-medium ${
          isActive
            ? branding.sidebarStyle === 'brand'
              ? 'bg-white/18 text-current font-semibold'
              : isDarkSidebar
                ? 'bg-white/[0.09] text-white font-semibold'
                : 'bg-white dark:bg-white/[0.08] text-zinc-950 dark:text-white font-semibold shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-black/[0.05] dark:ring-white/[0.06]'
            : isDarkSidebar
              ? 'text-current/75 hover:text-current hover:bg-white/[0.06]'
              : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-950 dark:hover:text-zinc-100'
        }`}
      >
        {/* Crisp active left accent pill */}
        {isActive && (
          <span
            aria-hidden="true"
            className="absolute left-0 top-1/2 h-4 w-[3px] -translate-y-1/2 rounded-r-full"
            style={{
              backgroundColor: branding.sidebarStyle === 'brand' ? 'currentColor' : 'var(--brand)',
            }}
          />
        )}

        <span className="flex items-center gap-2.5 min-w-0">
          <Icon
            className={`h-[15px] w-[15px] shrink-0 transition-colors ${
              isActive
                ? branding.sidebarStyle === 'brand'
                  ? 'text-current'
                  : 'text-brand'
                : isDarkSidebar
                  ? 'opacity-65 group-hover:opacity-95'
                  : 'text-zinc-400 dark:text-zinc-500 group-hover:text-zinc-700 dark:group-hover:text-zinc-300'
            }`}
          />
          <span className="truncate">{mod.name}</span>
        </span>

        {count !== null && (
          <span
            className={`num-tabular text-[11px] font-medium shrink-0 rounded px-1.5 py-0.5 ${
              isActive
                ? isDarkSidebar
                  ? 'bg-white/15 text-current'
                  : 'bg-brand-soft text-brand'
                : isDarkSidebar
                  ? 'opacity-50'
                  : 'text-zinc-400 dark:text-zinc-500'
            }`}
          >
            {count}
          </span>
        )}
      </button>
    );
  };

  const sectionLabelClass = `px-2.5 pb-1 pt-3 first:pt-0 text-[11px] font-medium ${
    isDarkSidebar ? 'opacity-45' : 'text-zinc-400 dark:text-zinc-500'
  }`;

  const content = (
    <aside
      className={`no-print flex h-full w-60 flex-col select-none transition-colors duration-200 ${sidebarSurface}`}
      style={
        branding.sidebarStyle === 'brand'
          ? { backgroundColor: 'var(--brand)', color: 'var(--brand-ink)' }
          : undefined
      }
    >
      {/* Store Brand Header */}
      <div
        className={`flex h-14 items-center justify-between gap-2.5 px-3.5 border-b ${
          isDarkSidebar ? 'border-white/10' : 'border-[var(--border-hairline)]'
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg font-semibold text-xs overflow-hidden ${
              branding.sidebarStyle === 'brand'
                ? 'bg-white/15 text-current ring-1 ring-white/25'
                : 'btn-brand'
            }`}
          >
            {branding.logoType === 'imageUrl' && branding.logoValue.trim() ? (
              <img
                src={branding.logoValue}
                alt={branding.storeName}
                className="h-full w-full object-cover"
              />
            ) : branding.logoType === 'initials' ? (
              <span>{(branding.logoValue || branding.storeName).slice(0, 2).toUpperCase()}</span>
            ) : (
              <LogoIcon className="h-4 w-4" />
            )}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold leading-tight tracking-[-0.01em]">
              {branding.storeName}
            </p>
            <p
              className={`truncate text-[11px] mt-0.5 ${
                isDarkSidebar ? 'opacity-65' : 'text-zinc-500 dark:text-zinc-400'
              }`}
            >
              {branding.tagline}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Cerrar menú"
          className="lg:hidden rounded-md p-1 opacity-75 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Grouped Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5" aria-label="Módulos del ERP">
        {primaryModules.length > 0 && (
          <>
            <p className={sectionLabelClass}>Espacio de trabajo</p>
            {primaryModules.map(renderModuleButton)}
          </>
        )}

        {systemCollections.length > 0 && (
          <>
            <p className={sectionLabelClass}>Gestión comercial</p>
            {systemCollections.map(renderModuleButton)}
          </>
        )}

        {customCollections.length > 0 && (
          <>
            <p className={sectionLabelClass}>Módulos de tu tienda</p>
            {customCollections.map(renderModuleButton)}
          </>
        )}
      </nav>

      {/* Footer Studio Trigger */}
      <div
        className={`p-2.5 border-t ${
          isDarkSidebar ? 'border-white/10' : 'border-[var(--border-hairline)]'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            setMode('cms');
            setCmsSection('modules');
            onCloseMobile();
          }}
          className={`btn-press flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-medium ${
            mode === 'cms'
              ? branding.sidebarStyle === 'brand'
                ? 'bg-white text-zinc-900 font-semibold'
                : 'btn-brand font-semibold'
              : isDarkSidebar
                ? 'bg-white/[0.08] hover:bg-white/[0.13] text-current'
                : 'bg-white dark:bg-white/[0.05] text-zinc-700 dark:text-zinc-200 border border-[var(--border-hairline)] hover:border-[var(--border-strong)] shadow-[0_1px_2px_rgba(15,23,42,0.03)]'
          }`}
        >
          <span className="flex items-center gap-2">
            <Sliders className="h-3.5 w-3.5" />
            <span>Personalizar módulos</span>
          </span>
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              mode === 'cms'
                ? 'bg-current opacity-80'
                : 'bg-emerald-500'
            }`}
          />
        </button>
      </div>
    </aside>
  );

  return (
    <>
      <div className="hidden lg:block lg:shrink-0 h-full">{content}</div>
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="modal-backdrop fixed inset-0 bg-zinc-950/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{content}</div>
        </div>
      )}
    </>
  );
});
