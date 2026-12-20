import { useMemo, useState } from 'react';
import {
  Pencil,
  Plus,
  Receipt,
  Search,
  ShoppingCart,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { formatCurrency, formatDateShort, getBadgeTone } from '../../lib/format';
import { useErp } from '../../store/ErpContext';
import type { ErpRecord, FieldConfig, ModuleConfig } from '../../types/erp';
import { DynamicRecordModal } from './DynamicRecordModal';

interface CollectionViewProps {
  module: ModuleConfig;
  onOpenPos: () => void;
  onOpenReceipt: (sale: ErpRecord) => void;
}

export function CollectionView({ module, onOpenPos, onOpenReceipt }: CollectionViewProps) {
  const { state, dispatch, setMode, setCmsSection, notify } = useErp();
  const { branding } = state.config;
  const records = state.records[module.id] ?? [];
  const fields = module.fields ?? [];
  const tableFields = fields.filter((f) => f.showInTable);
  const filterableFields = fields.filter(
    (f) => f.type === 'select' || f.type === 'badge' || f.type === 'boolean',
  );

  const [search, setSearch] = useState('');
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [modalOpen, setModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<ErpRecord | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return records.filter((rec) => {
      for (const [key, filterVal] of Object.entries(activeFilters)) {
        if (!filterVal || filterVal === '__all__') continue;
        const field = fields.find((f) => f.key === key);
        if (!field) continue;
        if (field.type === 'boolean') {
          if (String(Boolean(rec[key])) !== filterVal) return false;
        } else if (String(rec[key] ?? '') !== filterVal) {
          return false;
        }
      }
      if (!q) return true;
      return fields.some((f) => String(rec[f.key] ?? '').toLowerCase().includes(q));
    });
  }, [records, search, activeFilters, fields]);

  const handleSave = (values: Record<string, unknown>) => {
    if (editingRecord) {
      dispatch({
        type: 'UPDATE_RECORD',
        moduleId: module.id,
        recordId: editingRecord.id,
        patch: values,
      });
      if (
        module.id === 'sales' &&
        values.status &&
        values.status !== editingRecord.status
      ) {
        notify(
          values.status === 'Anulada'
            ? 'Venta anulada y stock repuesto en inventario.'
            : 'Venta reactivada y stock descontado en inventario.',
          'info',
        );
      } else {
        notify(`${module.singularName} actualizado.`);
      }
    } else {
      const newRecord: ErpRecord = {
        id: `${module.id}_${Date.now().toString(36)}`,
        createdAt: new Date().toISOString().slice(0, 10),
        ...values,
      };
      dispatch({ type: 'ADD_RECORD', moduleId: module.id, record: newRecord });
      notify(`${module.singularName} agregado a ${module.name}.`);
    }
    setModalOpen(false);
    setEditingRecord(null);
  };

  const handleDelete = (rec: ErpRecord) => {
    const wasCompletedSale = module.id === 'sales' && String(rec.status ?? 'Completada') === 'Completada';
    dispatch({ type: 'DELETE_RECORD', moduleId: module.id, recordId: rec.id });
    setConfirmDeleteId(null);
    notify(
      wasCompletedSale
        ? 'Venta eliminada y stock restaurado en inventario.'
        : `${module.singularName} eliminado.`,
      'warning',
    );
  };

  const renderCell = (field: FieldConfig, rec: ErpRecord) => {
    const val = rec[field.key];
    if (val === undefined || val === null || val === '') {
      return <span className="text-zinc-300 dark:text-zinc-600">—</span>;
    }

    if (field.type === 'currency') {
      return (
        <span className="num-tabular font-medium text-zinc-900 dark:text-zinc-100">
          {formatCurrency(val, branding.currencySymbol)}
        </span>
      );
    }

    if (field.type === 'number') {
      const isLowStock =
        module.id === 'inventory' &&
        field.key === 'stock' &&
        Number(val) <= Number(rec.minStock ?? 5);
      return (
        <span
          className={`num-tabular ${
            isLowStock
              ? 'inline-flex items-center rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:text-amber-300'
              : 'text-zinc-700 dark:text-zinc-200'
          }`}
        >
          {String(val)}
        </span>
      );
    }

    if (field.type === 'date') {
      return (
        <span className="num-tabular text-xs text-zinc-500 dark:text-zinc-400">
          {formatDateShort(val)}
        </span>
      );
    }

    if (field.type === 'boolean') {
      const yes = Boolean(val);
      return (
        <span
          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${
            yes
              ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-zinc-500 dark:text-zinc-400'
          }`}
        >
          {yes ? 'Sí' : 'No'}
        </span>
      );
    }

    if (field.type === 'badge') {
      const text = String(val);
      return (
        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${getBadgeTone(text)}`}
        >
          {text}
        </span>
      );
    }

    if (field.key === 'sku' || field.key === 'code') {
      return (
        <span className="font-mono-num text-xs font-medium text-zinc-600 dark:text-zinc-300">
          {String(val)}
        </span>
      );
    }

    if (field.key === 'name') {
      return <span className="font-medium text-zinc-950 dark:text-white">{String(val)}</span>;
    }

    return <span className="text-zinc-700 dark:text-zinc-200">{String(val)}</span>;
  };

  return (
    <div className="view-enter space-y-4">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-zinc-950 dark:text-white">
              {module.name}
            </h2>
            <span className="num-tabular rounded-md border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2 py-0.5 text-xs font-semibold text-zinc-600 dark:text-zinc-300">
              {filteredRecords.length}
            </span>
          </div>
          <p className="mt-0.5 text-[13px] text-zinc-500 dark:text-zinc-400">
            {module.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('cms');
              setCmsSection('fields');
            }}
            className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-[var(--border-strong)]"
          >
            <Sliders className="h-3.5 w-3.5 text-brand" />
            Personalizar campos
          </button>

          {module.id === 'sales' ? (
            <button
              type="button"
              onClick={onOpenPos}
              className="btn-brand inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              Nueva venta en POS
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setEditingRecord(null);
                setModalOpen(true);
              }}
              className="btn-brand inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Nuevo {module.singularName}
            </button>
          )}
        </div>
      </div>

      {/* Unified Surface: Integrated Toolbar + Data Table */}
      <div className="erp-surface overflow-hidden rounded-xl">
        {/* Toolbar Strip */}
        <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)]/60 px-3.5 py-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Buscar en ${module.name.toLowerCase()}...`}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] pl-8 pr-3 py-1.5 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 ring-brand"
            />
          </div>

          {filterableFields.slice(0, 3).map((field) => (
            <select
              key={field.id}
              aria-label={`Filtrar por ${field.label}`}
              value={activeFilters[field.key] ?? '__all__'}
              onChange={(e) =>
                setActiveFilters((prev) => ({ ...prev, [field.key]: e.target.value }))
              }
              className="rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 ring-brand cursor-pointer"
            >
              <option value="__all__">{field.label}: Todos</option>
              {field.type === 'boolean' ? (
                <>
                  <option value="true">{field.label}: Sí</option>
                  <option value="false">{field.label}: No</option>
                </>
              ) : (
                (field.options ?? []).map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))
              )}
            </select>
          ))}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--surface-subtle)]/40 text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                {tableFields.map((field) => (
                  <th key={field.id} className="whitespace-nowrap px-4 py-2.5">
                    {field.label}
                  </th>
                ))}
                <th className="whitespace-nowrap px-4 py-2.5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {filteredRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={tableFields.length + 1}
                    className="px-4 py-12 text-center text-xs text-zinc-500 dark:text-zinc-400"
                  >
                    {records.length === 0
                      ? `Todavía no hay registros en ${module.name}. Crea el primero con el botón superior.`
                      : 'No hay resultados para la búsqueda o filtros actuales.'}
                  </td>
                </tr>
              ) : (
                filteredRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    className="transition-colors hover:bg-[var(--surface-subtle)]/75"
                  >
                    {tableFields.map((field) => (
                      <td key={field.id} className="erp-cell whitespace-nowrap px-4">
                        {renderCell(field, rec)}
                      </td>
                    ))}
                    <td className="erp-cell whitespace-nowrap px-4 text-right">
                      <div className="inline-flex items-center justify-end gap-1">
                        {module.id === 'sales' && (
                          <button
                            type="button"
                            onClick={() => onOpenReceipt(rec)}
                            aria-label={`Ver comprobante ${String(rec.code ?? '')}`}
                            title="Ver comprobante"
                            className="btn-press rounded-md p-1.5 text-zinc-500 hover:bg-brand-soft hover:text-brand"
                          >
                            <Receipt className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRecord(rec);
                            setModalOpen(true);
                          }}
                          aria-label={`Editar ${module.singularName}`}
                          title="Editar"
                          className="btn-press rounded-md p-1.5 text-zinc-500 hover:bg-black/[0.05] dark:hover:bg-white/[0.08] hover:text-zinc-900 dark:hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        {confirmDeleteId === rec.id ? (
                          <span className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleDelete(rec)}
                              className="btn-press rounded-md bg-rose-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-rose-700"
                            >
                              Confirmar
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              aria-label="Cancelar eliminación"
                              className="rounded-md p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(rec.id)}
                            aria-label={`Eliminar ${module.singularName}`}
                            title="Eliminar"
                            className="btn-press rounded-md p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <DynamicRecordModal
          module={module}
          currencySymbol={branding.currencySymbol}
          record={editingRecord}
          onSave={handleSave}
          onClose={() => {
            setModalOpen(false);
            setEditingRecord(null);
          }}
        />
      )}
    </div>
  );
}
