import { useState, type FormEvent } from 'react';
import { ArrowDown, ArrowUp, Lock, Plus, Trash2 } from 'lucide-react';
import { slugifyKey } from '../../lib/format';
import { useErp } from '../../store/ErpContext';
import type { FieldConfig, FieldType } from '../../types/erp';

interface FieldEditorProps {
  selectedModuleId: string;
  onSelectModuleId: (id: string) => void;
}

const FIELD_TYPES: Array<{ value: FieldType; label: string }> = [
  { value: 'text', label: 'Texto' },
  { value: 'number', label: 'Número' },
  { value: 'currency', label: 'Moneda' },
  { value: 'select', label: 'Lista desplegable' },
  { value: 'badge', label: 'Estado (etiqueta)' },
  { value: 'date', label: 'Fecha' },
  { value: 'boolean', label: 'Sí / No' },
];

const FIELD_TYPE_LABELS: Record<FieldType, string> = {
  text: 'Texto libre',
  number: 'Número',
  currency: 'Monto',
  select: 'Lista',
  badge: 'Estado',
  date: 'Fecha (DD/MM/AAAA)',
  boolean: 'Casilla Sí / No',
};

export function FieldEditor({ selectedModuleId, onSelectModuleId }: FieldEditorProps) {
  const { state, dispatch, notify } = useErp();
  const collectionModules = state.config.modules
    .filter((m) => m.type === 'collection')
    .sort((a, b) => a.order - b.order);

  const currentModule =
    collectionModules.find((m) => m.id === selectedModuleId) ?? collectionModules[0];

  const [newLabel, setNewLabel] = useState('');
  const [newType, setNewType] = useState<FieldType>('text');
  const [newOptions, setNewOptions] = useState('Opción 1, Opción 2');
  const [newRequired, setNewRequired] = useState(false);
  const [newShowInPos, setNewShowInPos] = useState(false);
  const [optionsDrafts, setOptionsDrafts] = useState<Record<string, string>>({});

  if (!currentModule) {
    return <p className="text-xs text-zinc-500">No hay módulos de datos configurados.</p>;
  }

  const fields = currentModule.fields ?? [];

  const commitOptionsDraft = (field: FieldConfig, raw: string) => {
    const parsed = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    dispatch({
      type: 'UPDATE_FIELD',
      moduleId: currentModule.id,
      fieldId: field.id,
      patch: { options: parsed },
    });
    setOptionsDrafts((prev) => {
      const next = { ...prev };
      delete next[field.id];
      return next;
    });
  };

  const handleAddField = (e: FormEvent) => {
    e.preventDefault();
    const label = newLabel.trim();
    if (!label) return;
    let key = slugifyKey(label);
    if (fields.some((f) => f.key === key)) {
      key = `${key}_${Date.now().toString(36).slice(-3)}`;
    }
    const field: FieldConfig = {
      id: `fld_${Date.now().toString(36)}`,
      key,
      label,
      type: newType,
      required: newRequired,
      showInTable: true,
      showInForm: true,
      ...(currentModule.id === 'inventory' ? { showInPos: newShowInPos } : {}),
      ...(newType === 'select' || newType === 'badge'
        ? {
            options: newOptions
              .split(',')
              .map((o) => o.trim())
              .filter(Boolean),
          }
        : {}),
    };
    dispatch({ type: 'ADD_FIELD', moduleId: currentModule.id, field });
    notify(`Campo "${label}" añadido a ${currentModule.name}.`);
    setNewLabel('');
    setNewRequired(false);
    setNewShowInPos(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
            Campos y formularios por módulo
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
            Define los atributos propios de tu negocio y controla dónde se muestran.
          </p>
        </div>

        <select
          aria-label="Seleccionar módulo a editar"
          value={currentModule.id}
          onChange={(e) => onSelectModuleId(e.target.value)}
          className="rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-100 ring-brand cursor-pointer"
        >
          {collectionModules.map((mod) => (
            <option key={mod.id} value={mod.id}>
              {mod.name} ({mod.fields?.length ?? 0} campos)
            </option>
          ))}
        </select>
      </div>

      {/* Add New Field */}
      <form
        onSubmit={handleAddField}
        className="erp-surface rounded-xl p-4 space-y-3"
      >
        <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
          Agregar campo nuevo a {currentModule.name}
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            aria-label="Nombre del nuevo campo"
            value={newLabel}
            onChange={(e) => setNewLabel(e.target.value)}
            placeholder="Ej. Talla, Vencimiento, Marca, Ubicación..."
            className="sm:col-span-5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 py-1.5 text-[13px] ring-brand"
          />
          <select
            aria-label="Tipo del nuevo campo"
            value={newType}
            onChange={(e) => setNewType(e.target.value as FieldType)}
            className="sm:col-span-3 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 py-1.5 text-[13px] ring-brand"
          >
            {FIELD_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
          <div className="sm:col-span-4 flex items-center justify-between gap-2">
            <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300">
              <input
                type="checkbox"
                checked={newRequired}
                onChange={(e) => setNewRequired(e.target.checked)}
                className="accent-[var(--brand)]"
              />
              Obligatorio
            </label>
            {currentModule.id === 'inventory' && (
              <label className="inline-flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={newShowInPos}
                  onChange={(e) => setNewShowInPos(e.target.checked)}
                  className="accent-[var(--brand)]"
                />
                En POS
              </label>
            )}
            <button
              type="submit"
              className="btn-brand inline-flex items-center gap-1 rounded-lg px-3.5 py-1.5 text-xs font-semibold shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              Agregar campo
            </button>
          </div>
        </div>

        {(newType === 'select' || newType === 'badge') && (
          <input
            type="text"
            aria-label="Opciones del campo"
            value={newOptions}
            onChange={(e) => setNewOptions(e.target.value)}
            placeholder="Opciones separadas por coma (ej. S, M, L, XL)"
            className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs ring-brand"
          />
        )}
      </form>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 items-start">
        {/* Field List */}
        <div className="xl:col-span-8 erp-surface rounded-xl overflow-hidden">
          <div className="border-b border-[var(--border-hairline)] px-4 py-3 text-xs font-semibold text-zinc-700 dark:text-zinc-200">
            Esquema de {currentModule.name} ({fields.length} campos)
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {fields.map((field, idx) => (
              <div key={field.id} className="p-3.5 space-y-2.5 transition-colors hover:bg-[var(--surface-subtle)]/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-1 min-w-[210px]">
                    <div className="flex flex-col gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() =>
                          dispatch({
                            type: 'REORDER_FIELD',
                            moduleId: currentModule.id,
                            fieldId: field.id,
                            direction: 'up',
                          })
                        }
                        aria-label={`Subir campo ${field.label}`}
                        className="rounded p-0.5 text-zinc-400 hover:text-zinc-700 disabled:opacity-25"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === fields.length - 1}
                        onClick={() =>
                          dispatch({
                            type: 'REORDER_FIELD',
                            moduleId: currentModule.id,
                            fieldId: field.id,
                            direction: 'down',
                          })
                        }
                        aria-label={`Bajar campo ${field.label}`}
                        className="rounded p-0.5 text-zinc-400 hover:text-zinc-700 disabled:opacity-25"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>

                    <input
                      type="text"
                      aria-label={`Etiqueta de ${field.key}`}
                      value={field.label}
                      onChange={(e) =>
                        dispatch({
                          type: 'UPDATE_FIELD',
                          moduleId: currentModule.id,
                          fieldId: field.id,
                          patch: { label: e.target.value },
                        })
                      }
                      className="flex-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2.5 py-1 text-xs font-semibold text-zinc-900 dark:text-white ring-brand"
                    />

                    <select
                      aria-label={`Tipo de ${field.label}`}
                      value={field.type}
                      disabled={Boolean(field.isCore)}
                      onChange={(e) => {
                        const nextType = e.target.value as FieldType;
                        const needsOptions =
                          (nextType === 'select' || nextType === 'badge') &&
                          (!field.options || field.options.length === 0);
                        dispatch({
                          type: 'UPDATE_FIELD',
                          moduleId: currentModule.id,
                          fieldId: field.id,
                          patch: {
                            type: nextType,
                            ...(needsOptions ? { options: ['Opción 1', 'Opción 2'] } : {}),
                          },
                        });
                      }}
                      className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2 py-1 text-[11px] font-medium text-zinc-700 dark:text-zinc-300 disabled:opacity-55"
                    >
                      {FIELD_TYPES.map((t) => (
                        <option key={t.value} value={t.value}>
                          {t.label}
                        </option>
                      ))}
                    </select>

                    {field.isCore && (
                      <span
                        title="Campo base protegido: puedes renombrarlo u ocultarlo en tabla, pero no eliminarlo."
                        className="inline-flex items-center gap-1 rounded-md bg-[var(--surface-subtle)] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] font-medium text-zinc-500"
                      >
                        <Lock className="h-2.5 w-2.5" />
                        Base
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-600 dark:text-zinc-300">
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        aria-label={`Obligatorio para ${field.label}`}
                        checked={Boolean(field.required)}
                        onChange={(e) =>
                          dispatch({
                            type: 'UPDATE_FIELD',
                            moduleId: currentModule.id,
                            fieldId: field.id,
                            patch: { required: e.target.checked },
                          })
                        }
                        className="accent-[var(--brand)]"
                      />
                      Oblig.
                    </label>
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={field.showInTable}
                        onChange={(e) =>
                          dispatch({
                            type: 'UPDATE_FIELD',
                            moduleId: currentModule.id,
                            fieldId: field.id,
                            patch: { showInTable: e.target.checked },
                          })
                        }
                        className="accent-[var(--brand)]"
                      />
                      Tabla
                    </label>
                    <label className="inline-flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={field.showInForm}
                        onChange={(e) =>
                          dispatch({
                            type: 'UPDATE_FIELD',
                            moduleId: currentModule.id,
                            fieldId: field.id,
                            patch: { showInForm: e.target.checked },
                          })
                        }
                        className="accent-[var(--brand)]"
                      />
                      Form
                    </label>
                    {currentModule.id === 'inventory' && (
                      <label className="inline-flex items-center gap-1">
                        <input
                          type="checkbox"
                          checked={Boolean(field.showInPos)}
                          onChange={(e) =>
                            dispatch({
                              type: 'UPDATE_FIELD',
                              moduleId: currentModule.id,
                              fieldId: field.id,
                              patch: { showInPos: e.target.checked },
                            })
                          }
                          className="accent-[var(--brand)]"
                        />
                        POS
                      </label>
                    )}
                    {!field.isCore && (
                      <button
                        type="button"
                        onClick={() => {
                          dispatch({
                            type: 'DELETE_FIELD',
                            moduleId: currentModule.id,
                            fieldId: field.id,
                          });
                          notify(`Campo "${field.label}" eliminado.`, 'warning');
                        }}
                        aria-label={`Eliminar campo ${field.label}`}
                        className="btn-press rounded p-1 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {(field.type === 'select' || field.type === 'badge') && (
                  <div className="pl-7">
                    <input
                      type="text"
                      aria-label={`Opciones de ${field.label}`}
                      value={optionsDrafts[field.id] ?? (field.options ?? []).join(', ')}
                      onChange={(e) =>
                        setOptionsDrafts((prev) => ({
                          ...prev,
                          [field.id]: e.target.value,
                        }))
                      }
                      onBlur={(e) => commitOptionsDraft(field, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          commitOptionsDraft(field, e.currentTarget.value);
                        }
                      }}
                      placeholder="Opciones separadas por coma"
                      className="w-full rounded-md border border-[var(--border-hairline)] bg-transparent px-2.5 py-1 text-[11px] text-zinc-600 dark:text-zinc-300 ring-brand"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Live Preview */}
        <aside className="xl:col-span-4 space-y-4">
          <div className="erp-surface rounded-xl p-4 space-y-3">
            <h4 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              Columnas activas en tabla
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {fields
                .filter((f) => f.showInTable)
                .map((f) => (
                  <span
                    key={f.id}
                    className="rounded-md border border-brand-soft bg-brand-soft px-2 py-1 text-[11px] font-semibold text-brand"
                  >
                    {f.label}
                  </span>
                ))}
            </div>
          </div>

          <div className="erp-surface rounded-xl p-4 space-y-2.5">
            <h4 className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">
              Vista previa del formulario
            </h4>
            <div className="space-y-2">
              {fields
                .filter((f) => f.showInForm)
                .map((f) => (
                  <div key={f.id} className="space-y-0.5">
                    <span className="text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                      {f.label}
                      {f.required && <span className="text-rose-500"> *</span>}
                    </span>
                    <div className="h-7 rounded-md border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)] px-2.5 flex items-center text-[11px] text-zinc-400">
                      {f.type === 'select' || f.type === 'badge'
                        ? (f.options ?? []).slice(0, 3).join(' / ') || 'Lista'
                        : f.type === 'currency'
                          ? `${state.config.branding.currencySymbol} 0.00`
                          : FIELD_TYPE_LABELS[f.type]}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
