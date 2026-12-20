import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import type { ErpRecord, FieldConfig, ModuleConfig } from '../../types/erp';

interface DynamicRecordModalProps {
  module: ModuleConfig;
  currencySymbol: string;
  record?: ErpRecord | null;
  onSave: (values: Record<string, unknown>) => void;
  onClose: () => void;
}

function getInitialValue(field: FieldConfig, record?: ErpRecord | null): unknown {
  if (record && record[field.key] !== undefined && record[field.key] !== null) {
    return record[field.key];
  }
  if (field.defaultValue !== undefined) return field.defaultValue;
  switch (field.type) {
    case 'boolean':
      return false;
    case 'select':
    case 'badge':
      return field.options?.[0] ?? '';
    case 'date':
      return new Date().toISOString().slice(0, 10);
    case 'number':
    case 'currency':
      return '';
    default:
      return '';
  }
}

export function DynamicRecordModal({
  module,
  currencySymbol,
  record,
  onSave,
  onClose,
}: DynamicRecordModalProps) {
  const formFields = (module.fields ?? []).filter((f) => f.showInForm);
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const initial: Record<string, unknown> = {};
    for (const field of formFields) {
      initial[field.key] = getInitialValue(field, record);
    }
    return initial;
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    const parsed: Record<string, unknown> = {};

    for (const field of formFields) {
      const raw = values[field.key];
      if (field.type === 'number' || field.type === 'currency') {
        const str = String(raw ?? '').trim();
        if (field.required && str === '') {
          nextErrors[field.key] = `${field.label} es obligatorio.`;
          continue;
        }
        if (str !== '') {
          const num = Number(str);
          if (!Number.isFinite(num)) {
            nextErrors[field.key] = `${field.label} debe ser un número válido.`;
            continue;
          }
          parsed[field.key] = num;
        } else {
          parsed[field.key] = 0;
        }
      } else if (field.type === 'boolean') {
        parsed[field.key] = Boolean(raw);
      } else {
        const str = String(raw ?? '').trim();
        if (field.required && !str) {
          nextErrors[field.key] = `${field.label} es obligatorio.`;
          continue;
        }
        parsed[field.key] = str;
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    onSave(parsed);
  };

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-modal-title"
      onClick={onClose}
    >
      <div
        className="modal-panel flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card)] shadow-[0_20px_50px_rgba(15,23,42,0.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
          <div>
            <h2
              id="record-modal-title"
              className="text-sm font-semibold text-zinc-950 dark:text-white"
            >
              {record ? `Editar ${module.singularName}` : `Nuevo ${module.singularName}`}
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Formulario generado desde el esquema de {module.name}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="btn-press rounded-lg p-1.5 text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] hover:text-zinc-700"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
            {formFields.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Este módulo no tiene campos habilitados en formulario. Actívalos desde CMS Studio.
              </p>
            ) : (
              formFields.map((field) => {
                const inputId = `field_${field.id}`;
                const val = values[field.key];
                const err = errors[field.key];

                return (
                  <div key={field.id} className="space-y-1.5">
                    {field.type === 'boolean' ? (
                      <label
                        htmlFor={inputId}
                        className="flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3.5 py-2.5 cursor-pointer"
                      >
                        <span className="text-[13px] font-medium text-zinc-800 dark:text-zinc-100">
                          {field.label}
                        </span>
                        <input
                          id={inputId}
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) =>
                            setValues((prev) => ({ ...prev, [field.key]: e.target.checked }))
                          }
                          className="h-4 w-4 rounded accent-[var(--brand)]"
                        />
                      </label>
                    ) : (
                      <>
                        <label
                          htmlFor={inputId}
                          className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
                        >
                          {field.label}
                          {field.required && <span className="ml-1 text-rose-500">*</span>}
                        </label>

                        {field.type === 'select' || field.type === 'badge' ? (
                          <select
                            id={inputId}
                            value={String(val ?? '')}
                            onChange={(e) => {
                              setValues((prev) => ({ ...prev, [field.key]: e.target.value }));
                              setErrors((prev) => ({ ...prev, [field.key]: '' }));
                            }}
                            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-[13px] text-zinc-900 dark:text-zinc-100 ring-brand"
                          >
                            {(field.options ?? []).map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : field.type === 'currency' ? (
                          <div className="relative">
                            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-zinc-400">
                              {currencySymbol}
                            </span>
                            <input
                              id={inputId}
                              type="number"
                              step="0.01"
                              value={String(val ?? '')}
                              onChange={(e) => {
                                setValues((prev) => ({ ...prev, [field.key]: e.target.value }));
                                setErrors((prev) => ({ ...prev, [field.key]: '' }));
                              }}
                              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] pl-9 pr-3 py-2 num-tabular text-[13px] text-zinc-900 dark:text-zinc-100 ring-brand"
                            />
                          </div>
                        ) : (
                          <input
                            id={inputId}
                            type={
                              field.type === 'number'
                                ? 'number'
                                : field.type === 'date'
                                  ? 'date'
                                  : 'text'
                            }
                            step={field.type === 'number' ? 'any' : undefined}
                            value={String(val ?? '')}
                            onChange={(e) => {
                              setValues((prev) => ({ ...prev, [field.key]: e.target.value }));
                              setErrors((prev) => ({ ...prev, [field.key]: '' }));
                            }}
                            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-[13px] text-zinc-900 dark:text-zinc-100 ring-brand"
                          />
                        )}
                      </>
                    )}
                    {err && <p className="text-xs font-medium text-rose-600 dark:text-rose-400">{err}</p>}
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-5 py-3.5">
            <button
              type="button"
              onClick={onClose}
              className="btn-press rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-brand rounded-lg px-4 py-2 text-xs font-semibold"
            >
              Guardar {module.singularName}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
