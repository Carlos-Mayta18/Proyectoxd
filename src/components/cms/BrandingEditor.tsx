import { Check } from 'lucide-react';
import { ICON_CATALOG, getIconComponent } from '../../lib/icons';
import { BRAND_COLOR_PALETTE } from '../../lib/theme';
import { useErp } from '../../store/ErpContext';
import type { CurrencySymbol, DensityMode, LogoType, SidebarStyle } from '../../types/erp';

export function BrandingEditor() {
  const { state, dispatch, notify } = useErp();
  const { branding } = state.config;

  const update = (patch: Partial<typeof branding>) => {
    dispatch({ type: 'UPDATE_BRANDING', patch });
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Identity */}
        <section className="lg:col-span-6 erp-surface rounded-xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
              Datos del comercio
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Nombre, subtítulo y logotipo visibles en la navegación y comprobantes.
            </p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cms-store-name"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Nombre de la tienda
            </label>
            <input
              id="cms-store-name"
              type="text"
              value={branding.storeName}
              onChange={(e) => update({ storeName: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-[13px] text-zinc-900 dark:text-white ring-brand"
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="cms-tagline"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              Subtítulo / Rubro
            </label>
            <input
              id="cms-tagline"
              type="text"
              value={branding.tagline}
              onChange={(e) => update({ tagline: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-[13px] text-zinc-900 dark:text-white ring-brand"
            />
          </div>

          <div className="space-y-2.5 pt-1">
            <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Tipo de logotipo
            </span>
            <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1">
              {(
                [
                  { id: 'icon', label: 'Ícono' },
                  { id: 'initials', label: 'Iniciales' },
                  { id: 'imageUrl', label: 'URL imagen' },
                ] as Array<{ id: LogoType; label: string }>
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => update({ logoType: opt.id })}
                  className={`btn-press rounded-md px-2.5 py-1.5 text-xs font-medium ${
                    branding.logoType === opt.id
                      ? 'bg-[var(--surface-card)] text-zinc-950 dark:text-white font-semibold shadow-xs ring-1 ring-black/[0.06] dark:ring-white/[0.08]'
                      : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            {branding.logoType === 'icon' ? (
              <div className="grid grid-cols-6 gap-1.5 pt-1">
                {ICON_CATALOG.slice(0, 12).map((item) => {
                  const Icon = getIconComponent(item.id);
                  const active = branding.logoValue === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={item.label}
                      onClick={() => update({ logoValue: item.id })}
                      className={`btn-press flex h-9 items-center justify-center rounded-lg border ${
                        active
                          ? 'btn-brand border-transparent'
                          : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-zinc-600 dark:text-zinc-300 hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  );
                })}
              </div>
            ) : (
              <input
                type="text"
                value={branding.logoValue}
                onChange={(e) => update({ logoValue: e.target.value })}
                placeholder={
                  branding.logoType === 'initials'
                    ? 'Ej. VM'
                    : 'https://ejemplo.com/logo.png'
                }
                className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-[13px] text-zinc-900 dark:text-white ring-brand"
              />
            )}
          </div>
        </section>

        {/* Brand Color & System Preferences */}
        <section className="lg:col-span-6 erp-surface rounded-xl p-5 space-y-5">
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
              Color de marca y diseño
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Un mismo flujo visual limpio para cada comercio, adaptado mediante su paleta principal.
            </p>
          </div>

          <div className="space-y-2.5">
            <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
              Color primario
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {BRAND_COLOR_PALETTE.map((swatch) => {
                const selected =
                  branding.primaryColor.toLowerCase() === swatch.hex.toLowerCase();
                return (
                  <button
                    key={swatch.hex}
                    type="button"
                    title={swatch.name}
                    aria-label={`Color ${swatch.name}`}
                    onClick={() => update({ primaryColor: swatch.hex })}
                    className={`btn-press flex h-8 w-8 items-center justify-center rounded-lg transition-transform ${
                      selected
                        ? 'ring-2 ring-offset-2 ring-zinc-900 dark:ring-white dark:ring-offset-zinc-900'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  >
                    {selected && <Check className="h-3.5 w-3.5 text-white" />}
                  </button>
                );
              })}

              <label className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2.5 py-1.5 font-mono-num text-xs text-zinc-600 dark:text-zinc-300 cursor-pointer hover:border-[var(--border-strong)]">
                <input
                  type="color"
                  aria-label="Selector de color personalizado"
                  value={branding.primaryColor}
                  onChange={(e) => update({ primaryColor: e.target.value })}
                  className="h-4 w-4 cursor-pointer border-0 bg-transparent p-0"
                />
                {branding.primaryColor}
              </label>
            </div>
          </div>

          {/* Live Token Preview */}
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-3.5 space-y-2.5">
            <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Vista previa de componentes con tu color
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="btn-brand rounded-lg px-3 py-1.5 text-xs font-semibold">
                Botón principal
              </span>
              <span className="rounded-md bg-brand-soft border border-brand-soft px-2.5 py-1 text-xs font-semibold text-brand">
                Estado activo
              </span>
              <span className="num-tabular text-xs font-semibold text-zinc-900 dark:text-white ml-auto">
                {branding.currencySymbol} 1,240.00
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Estilo del menú lateral
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1">
                {(
                  [
                    { id: 'light', label: 'Claro' },
                    { id: 'dark', label: 'Oscuro' },
                    { id: 'brand', label: 'Marca' },
                  ] as Array<{ id: SidebarStyle; label: string }>
                ).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => update({ sidebarStyle: s.id })}
                    className={`btn-press rounded-md px-2 py-1.5 text-xs font-medium ${
                      branding.sidebarStyle === s.id
                        ? 'bg-[var(--surface-card)] text-zinc-950 dark:text-white font-semibold shadow-xs ring-1 ring-black/[0.06] dark:ring-white/[0.08]'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Moneda
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1">
                {(['S/', '$', '€'] as CurrencySymbol[]).map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => {
                      update({ currencySymbol: sym });
                      notify(`Moneda actualizada a ${sym}`, 'info');
                    }}
                    className={`btn-press rounded-md px-2 py-1.5 font-mono-num text-xs font-medium ${
                      branding.currencySymbol === sym
                        ? 'bg-[var(--surface-card)] text-zinc-950 dark:text-white font-semibold shadow-xs ring-1 ring-black/[0.06] dark:ring-white/[0.08]'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Modo de pantalla
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1">
                <button
                  type="button"
                  onClick={() => update({ themeMode: 'light' })}
                  className={`btn-press rounded-md px-2.5 py-1.5 text-xs font-medium ${
                    branding.themeMode === 'light'
                      ? 'bg-[var(--surface-card)] text-zinc-950 dark:text-white font-semibold shadow-xs ring-1 ring-black/[0.06] dark:ring-white/[0.08]'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  Claro
                </button>
                <button
                  type="button"
                  onClick={() => update({ themeMode: 'dark' })}
                  className={`btn-press rounded-md px-2.5 py-1.5 text-xs font-medium ${
                    branding.themeMode === 'dark'
                      ? 'bg-[var(--surface-card)] text-zinc-950 dark:text-white font-semibold shadow-xs ring-1 ring-black/[0.06] dark:ring-white/[0.08]'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  Oscuro
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                Densidad de tablas
              </span>
              <div className="grid grid-cols-2 gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1">
                {(
                  [
                    { id: 'comfortable', label: 'Cómoda' },
                    { id: 'compact', label: 'Compacta' },
                  ] as Array<{ id: DensityMode; label: string }>
                ).map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => update({ density: d.id })}
                    className={`btn-press rounded-md px-2.5 py-1.5 text-xs font-medium ${
                      branding.density === d.id
                        ? 'bg-[var(--surface-card)] text-zinc-950 dark:text-white font-semibold shadow-xs ring-1 ring-black/[0.06] dark:ring-white/[0.08]'
                        : 'text-zinc-500 dark:text-zinc-400'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
