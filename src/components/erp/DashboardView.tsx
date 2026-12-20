import { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Receipt,
  ShoppingCart,
  Sliders,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react';
import { formatCurrency, formatDateShort, getBadgeTone } from '../../lib/format';
import { getIconComponent } from '../../lib/icons';
import { useErp } from '../../store/ErpContext';
import type { DashboardWidgetConfig, ErpRecord } from '../../types/erp';
import { SalesChart } from './SalesChart';

interface DashboardViewProps {
  onOpenReceipt: (sale: ErpRecord) => void;
}

export function DashboardView({ onOpenReceipt }: DashboardViewProps) {
  const { state, setActiveModuleId, setMode, setCmsSection } = useErp();
  const { branding, dashboard, modules } = state.config;

  const sales = state.records.sales ?? [];
  const inventory = state.records.inventory ?? [];
  const customers = state.records.customers ?? [];

  const { activeSales, totalRevenue, avgTicket, lowStockItems } = useMemo(() => {
    const validSales = sales.filter((s) => s.status !== 'Anulada');
    const revenue = validSales.reduce((acc, s) => acc + Number(s.total ?? 0), 0);
    const ticket = validSales.length > 0 ? revenue / validSales.length : 0;
    const lowStock = inventory.filter(
      (item) => Number(item.stock ?? 0) <= Number(item.minStock ?? 5),
    );
    return {
      activeSales: validSales,
      totalRevenue: revenue,
      avgTicket: ticket,
      lowStockItems: lowStock,
    };
  }, [sales, inventory]);

  const customersEnabled = modules.some((m) => m.id === 'customers' && m.enabled);
  const inventoryEnabled = modules.some((m) => m.id === 'inventory' && m.enabled);
  const salesEnabled = modules.some((m) => m.id === 'sales' && m.enabled);
  const posEnabled = modules.some((m) => m.id === 'pos' && m.enabled);

  const enabledKpis = useMemo(
    () =>
      [...dashboard]
        .filter((w) => w.kind === 'kpi' && w.enabled)
        .sort((a, b) => a.order - b.order),
    [dashboard],
  );

  const enabledPanels = useMemo(
    () =>
      [...dashboard]
        .filter((w) => w.kind === 'panel' && w.enabled)
        .sort((a, b) => a.order - b.order),
    [dashboard],
  );

  const enabledModules = useMemo(
    () =>
      [...modules]
        .filter((m) => m.enabled && m.id !== 'dashboard')
        .sort((a, b) => a.order - b.order),
    [modules],
  );

  const kpiGridCols =
    enabledKpis.length === 1
      ? 'grid-cols-1'
      : enabledKpis.length === 2
        ? 'grid-cols-1 sm:grid-cols-2'
        : enabledKpis.length === 3
          ? 'grid-cols-1 sm:grid-cols-3'
          : 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-4';

  const renderKpiCell = (widget: DashboardWidgetConfig) => {
    switch (widget.widgetType) {
      case 'kpi_sales_today':
        return (
          <div key={widget.id} className="p-5 transition-colors hover:bg-[var(--surface-subtle)]/70">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {widget.title}
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-soft text-brand">
                <Wallet className="h-3.5 w-3.5" />
              </span>
            </div>
            <p
              data-testid="kpi-revenue-value"
              className="mt-2.5 num-tabular text-[26px] font-semibold leading-none text-zinc-950 dark:text-white"
            >
              {formatCurrency(totalRevenue, branding.currencySymbol)}
            </p>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              {activeSales.length} {activeSales.length === 1 ? 'boleta completada' : 'boletas completadas'}
            </p>
          </div>
        );

      case 'kpi_low_stock':
        return (
          <div key={widget.id} className="p-5 transition-colors hover:bg-[var(--surface-subtle)]/70">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {widget.title}
              </span>
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-md ${
                  lowStockItems.length > 0
                    ? 'bg-amber-500/12 text-amber-600 dark:text-amber-400'
                    : 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2.5 num-tabular text-[26px] font-semibold leading-none text-zinc-950 dark:text-white">
              {lowStockItems.length}
            </p>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              de {inventory.length} productos en catálogo
            </p>
          </div>
        );

      case 'kpi_customers':
        return (
          <div key={widget.id} className="p-5 transition-colors hover:bg-[var(--surface-subtle)]/70">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {widget.title}
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-soft text-brand">
                <Users className="h-3.5 w-3.5" />
              </span>
            </div>
            {customersEnabled ? (
              <>
                <p className="mt-2.5 num-tabular text-[26px] font-semibold leading-none text-zinc-950 dark:text-white">
                  {customers.length}
                </p>
                <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
                  Base activa de compradores
                </p>
              </>
            ) : (
              <div className="mt-2.5 space-y-1">
                <p className="text-xs font-medium text-amber-600 dark:text-amber-400">
                  Módulo Clientes desactivado
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setMode('cms');
                    setCmsSection('modules');
                  }}
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  Activar desde CMS Studio
                </button>
              </div>
            )}
          </div>
        );

      case 'kpi_avg_ticket':
        return (
          <div key={widget.id} className="p-5 transition-colors hover:bg-[var(--surface-subtle)]/70">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                {widget.title}
              </span>
              <span className="flex h-7 w-7 items-center justify-center rounded-md bg-brand-soft text-brand">
                <TrendingUp className="h-3.5 w-3.5" />
              </span>
            </div>
            <p className="mt-2.5 num-tabular text-[26px] font-semibold leading-none text-zinc-950 dark:text-white">
              {formatCurrency(avgTicket, branding.currencySymbol)}
            </p>
            <p className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Promedio por venta completada
            </p>
          </div>
        );

      default:
        return null;
    }
  };

  const renderPanel = (widget: DashboardWidgetConfig) => {
    const colSpan = widget.width === 'full' ? 'lg:col-span-2' : 'lg:col-span-1';

    switch (widget.widgetType) {
      case 'chart_sales_7d':
        return (
          <section key={widget.id} className={`${colSpan} erp-surface rounded-xl p-5`}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                {widget.title}
              </h2>
              <span className="rounded-md bg-[var(--surface-subtle)] border border-[var(--border-hairline)] px-2 py-0.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Últimos 7 días
              </span>
            </div>
            <SalesChart sales={sales} currencySymbol={branding.currencySymbol} />
          </section>
        );

      case 'list_recent_sales':
        return (
          <section key={widget.id} className={`${colSpan} erp-surface rounded-xl overflow-hidden flex flex-col`}>
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
              <h2 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                {widget.title}
              </h2>
              {salesEnabled && (
                <button
                  type="button"
                  onClick={() => setActiveModuleId('sales')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                >
                  Ver historial
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            {sales.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-zinc-500">
                Aún no hay ventas registradas.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)]">
                {sales.slice(0, 5).map((sale) => (
                  <li key={sale.id}>
                    <button
                      type="button"
                      onClick={() => onOpenReceipt(sale)}
                      className="flex w-full items-center justify-between gap-3 px-5 py-3 text-left transition-colors hover:bg-[var(--surface-subtle)]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Receipt className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="font-mono-num text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {String(sale.code)}
                          </span>
                          <span
                            className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${getBadgeTone(String(sale.status ?? 'Completada'))}`}
                          >
                            {String(sale.status ?? 'Completada')}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-zinc-500 dark:text-zinc-400">
                          {String(sale.customerName ?? 'Cliente general')} · {formatDateShort(sale.date)}
                        </p>
                      </div>
                      <span className="num-tabular text-[13px] font-semibold text-zinc-950 dark:text-white shrink-0">
                        {formatCurrency(sale.total, branding.currencySymbol)}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        );

      case 'list_low_stock':
        return (
          <section key={widget.id} className={`${colSpan} erp-surface rounded-xl overflow-hidden flex flex-col`}>
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
              <h2 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                {widget.title}
              </h2>
              {inventoryEnabled && (
                <button
                  type="button"
                  onClick={() => setActiveModuleId('inventory')}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand hover:underline"
                >
                  Gestionar stock
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            {lowStockItems.length === 0 ? (
              <p className="px-5 py-10 text-center text-xs text-emerald-600 dark:text-emerald-400">
                Todo el inventario está por encima del stock mínimo.
              </p>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)]">
                {lowStockItems.slice(0, 5).map((item) => {
                  const stock = Number(item.stock ?? 0);
                  const minStock = Math.max(1, Number(item.minStock ?? 5));
                  const ratio = Math.min(100, Math.round((stock / minStock) * 100));
                  return (
                    <li key={item.id} className="flex items-center justify-between gap-4 px-5 py-3">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-medium text-zinc-900 dark:text-zinc-100">
                          {String(item.name)}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <span className="font-mono-num text-[11px] text-zinc-400">
                            {String(item.sku ?? '')}
                          </span>
                          <div className="h-1.5 w-16 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                            <div
                              className="h-full rounded-full bg-amber-500"
                              style={{ width: `${ratio}%` }}
                            />
                          </div>
                          <span className="text-[11px] text-zinc-400">mín. {minStock}</span>
                        </div>
                      </div>
                      <span className="num-tabular rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300 shrink-0">
                        {stock} uds.
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        );

      case 'quick_actions':
        return (
          <section key={widget.id} className={`${colSpan} erp-surface rounded-xl p-5`}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <h2 className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
                {widget.title}
              </h2>
              <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
                Módulos habilitados
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {enabledModules.map((mod) => {
                const Icon = getIconComponent(mod.icon);
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => setActiveModuleId(mod.id)}
                    className="btn-press inline-flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-brand-soft hover:bg-brand-soft hover:text-brand"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {mod.name}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMode('cms');
                  setCmsSection('modules');
                }}
                className="btn-press inline-flex items-center gap-2 rounded-lg border border-dashed border-brand-soft bg-brand-softer px-3 py-2 text-xs font-semibold text-brand hover:bg-brand-soft"
              >
                <Sliders className="h-3.5 w-3.5" />
                Agregar módulos en CMS
              </button>
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="view-enter space-y-5">
      {/* Header Row */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em] text-zinc-950 dark:text-white">
            Resumen general
          </h2>
          <p className="text-[13px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            Estado operativo de {branding.storeName} · {branding.tagline}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('cms');
              setCmsSection('dashboard');
            }}
            className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-[var(--border-strong)]"
          >
            <Sliders className="h-3.5 w-3.5 text-brand" />
            Configurar widgets
          </button>
          {posEnabled && (
            <button
              type="button"
              onClick={() => setActiveModuleId('pos')}
              className="btn-brand inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Nueva venta
            </button>
          )}
        </div>
      </div>

      {/* Unified Architectural KPI Strip */}
      {enabledKpis.length > 0 && (
        <section
          aria-label="Indicadores clave"
          className={`erp-surface grid ${kpiGridCols} divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-hairline)] rounded-xl overflow-hidden`}
        >
          {enabledKpis.map(renderKpiCell)}
        </section>
      )}

      {/* Panels Grid */}
      {enabledPanels.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {enabledPanels.map(renderPanel)}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-[var(--border-strong)] p-10 text-center">
          <p className="text-sm font-medium text-zinc-600 dark:text-zinc-300">
            Todos los paneles del dashboard están ocultos.
          </p>
          <button
            type="button"
            onClick={() => {
              setMode('cms');
              setCmsSection('dashboard');
            }}
            className="btn-brand mt-3 rounded-lg px-4 py-2 text-xs font-semibold"
          >
            Activar widgets en CMS Studio
          </button>
        </div>
      )}
    </div>
  );
}
