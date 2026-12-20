import { ArrowDown, ArrowUp } from 'lucide-react';
import { useErp } from '../../store/ErpContext';
import type { DashboardWidgetConfig } from '../../types/erp';

export function DashboardBuilder() {
  const { state, dispatch } = useErp();
  const kpis = [...state.config.dashboard]
    .filter((w) => w.kind === 'kpi')
    .sort((a, b) => a.order - b.order);
  const panels = [...state.config.dashboard]
    .filter((w) => w.kind === 'panel')
    .sort((a, b) => a.order - b.order);

  const renderGroup = (title: string, subtitle: string, items: DashboardWidgetConfig[]) => (
    <section className="erp-surface rounded-xl overflow-hidden">
      <div className="border-b border-[var(--border-hairline)] px-5 py-3.5">
        <h4 className="text-sm font-semibold text-zinc-950 dark:text-white">{title}</h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">{subtitle}</p>
      </div>
      <div className="divide-y divide-[var(--border-hairline)]">
        {items.map((w, idx) => (
          <div
            key={w.id}
            className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--surface-subtle)]/60"
          >
            <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() =>
                    dispatch({ type: 'REORDER_WIDGET', widgetId: w.id, direction: 'up' })
                  }
                  aria-label={`Subir ${w.title}`}
                  className="rounded p-0.5 text-zinc-400 hover:text-zinc-700 disabled:opacity-25"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  disabled={idx === items.length - 1}
                  onClick={() =>
                    dispatch({ type: 'REORDER_WIDGET', widgetId: w.id, direction: 'down' })
                  }
                  aria-label={`Bajar ${w.title}`}
                  className="rounded p-0.5 text-zinc-400 hover:text-zinc-700 disabled:opacity-25"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
              <input
                type="text"
                aria-label={`Título del widget ${w.id}`}
                value={w.title}
                onChange={(e) =>
                  dispatch({
                    type: 'UPDATE_WIDGET',
                    widgetId: w.id,
                    patch: { title: e.target.value },
                  })
                }
                className="flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2.5 py-1.5 text-xs font-semibold text-zinc-900 dark:text-white ring-brand"
              />
            </div>

            <div className="flex items-center gap-3">
              {w.kind === 'panel' && (
                <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-0.5 text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'UPDATE_WIDGET',
                        widgetId: w.id,
                        patch: { width: 'half' },
                      })
                    }
                    className={`btn-press rounded-md px-2.5 py-1 ${
                      w.width === 'half'
                        ? 'bg-[var(--surface-card)] text-zinc-950 dark:text-white font-semibold shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    Media
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'UPDATE_WIDGET',
                        widgetId: w.id,
                        patch: { width: 'full' },
                      })
                    }
                    className={`btn-press rounded-md px-2.5 py-1 ${
                      w.width === 'full'
                        ? 'bg-[var(--surface-card)] text-zinc-950 dark:text-white font-semibold shadow-xs'
                        : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
                    }`}
                  >
                    Completa
                  </button>
                </div>
              )}

              <button
                type="button"
                role="switch"
                aria-checked={w.enabled}
                aria-label={`Mostrar ${w.title}`}
                onClick={() =>
                  dispatch({
                    type: 'UPDATE_WIDGET',
                    widgetId: w.id,
                    patch: { enabled: !w.enabled },
                  })
                }
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
                  w.enabled ? 'bg-brand' : 'bg-zinc-300 dark:bg-zinc-700'
                }`}
              >
                <span
                  className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs"
                  style={{
                    transform: w.enabled ? 'translateX(19px)' : 'translateX(3px)',
                    transition: 'transform 160ms var(--ease-out)',
                  }}
                />
              </button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <div className="space-y-5">
      {renderGroup(
        'Banda superior de indicadores (KPI)',
        'Métricas clave mostradas en una fila unificada al abrir el ERP.',
        kpis,
      )}
      {renderGroup(
        'Paneles operativos y gráfico',
        'Organiza el orden y el ancho (media columna o ancho completo).',
        panels,
      )}
    </div>
  );
}
