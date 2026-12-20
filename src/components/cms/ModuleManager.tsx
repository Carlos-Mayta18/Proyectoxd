import { useState, type FormEvent } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ExternalLink,
  Plus,
  Sliders,
  Trash2,
  X,
} from 'lucide-react';
import { MODULE_CATALOG } from '../../data/moduleCatalog';
import { slugifyKey } from '../../lib/format';
import { ICON_CATALOG, getIconComponent } from '../../lib/icons';
import { useErp } from '../../store/ErpContext';
import type { FieldConfig, FieldType } from '../../types/erp';

interface ModuleManagerProps {
  onEditFieldsFor: (moduleId: string) => void;
}

interface DraftField {
  label: string;
  type: FieldType;
  required: boolean;
  optionsText: string;
}

const DEFAULT_DRAFT_FIELDS: DraftField[] = [
  { label: 'Título / Referencia', type: 'text', required: true, optionsText: '' },
  { label: 'Cliente / Responsable', type: 'text', required: false, optionsText: '' },
  { label: 'Monto', type: 'currency', required: false, optionsText: '' },
  { label: 'Estado', type: 'badge', required: true, optionsText: 'Pendiente, En proceso, Completado' },
];

export function ModuleManager({ onEditFieldsFor }: ModuleManagerProps) {
  const { state, dispatch, setActiveModuleId, setMode, notify } = useErp();
  const sortedModules = [...state.config.modules].sort((a, b) => a.order - b.order);
  const installedIds = new Set(sortedModules.map((m) => m.id));
  const enabledCount = sortedModules.filter((m) => m.enabled).length;

  const [catalogCategory, setCatalogCategory] = useState<string>('Todos');
  const [creatorOpen, setCreatorOpen] = useState(false);

  const [newName, setNewName] = useState('');
  const [newSingular, setNewSingular] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newIcon, setNewIcon] = useState('Layers');
  const [draftFields, setDraftFields] = useState<DraftField[]>(DEFAULT_DRAFT_FIELDS);
  const [creatorError, setCreatorError] = useState('');

  const catalogCategories = ['Todos', ...Array.from(new Set(MODULE_CATALOG.map((m) => m.category)))];
  const filteredCatalog =
    catalogCategory === 'Todos'
      ? MODULE_CATALOG
      : MODULE_CATALOG.filter((m) => m.category === catalogCategory);

  const handleCreateCustom = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = newName.trim();
    const cleanSingular = newSingular.trim() || cleanName;
    if (!cleanName) {
      setCreatorError('Ingresa un nombre para el nuevo módulo.');
      return;
    }

    const validFields = draftFields.filter((f) => f.label.trim());
    if (validFields.length === 0) {
      setCreatorError('Agrega al menos un campo inicial para el módulo.');
      return;
    }

    const modId = `custom_${slugifyKey(cleanName)}_${Date.now().toString(36).slice(-3)}`;
    const usedKeys = new Set<string>();
    const fields: FieldConfig[] = validFields.map((df, idx) => {
      let key = slugifyKey(df.label);
      if (usedKeys.has(key)) key = `${key}_${idx + 1}`;
      usedKeys.add(key);
      return {
        id: `${modId}_f${idx}`,
        key,
        label: df.label.trim(),
        type: df.type,
        required: df.required,
        showInTable: true,
        showInForm: true,
        ...(df.type === 'select' || df.type === 'badge'
          ? {
              options: df.optionsText
                .split(',')
                .map((o) => o.trim())
                .filter(Boolean),
            }
          : {}),
      };
    });

    dispatch({
      type: 'CREATE_CUSTOM_MODULE',
      module: {
        id: modId,
        name: cleanName,
        singularName: cleanSingular,
        description:
          newDescription.trim() || `Módulo personalizado para gestionar ${cleanName.toLowerCase()}.`,
        icon: newIcon,
        fields,
      },
    });

    notify(`Módulo "${cleanName}" creado y agregado a tu ERP.`);
    setNewName('');
    setNewSingular('');
    setNewDescription('');
    setNewIcon('Layers');
    setDraftFields(DEFAULT_DRAFT_FIELDS);
    setCreatorError('');
    setCreatorOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Installed Modules */}
      <section className="erp-surface rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-hairline)] px-5 py-3.5">
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
              Módulos en tu ERP ({sortedModules.length})
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Activa, renombra o reordena los módulos del menú lateral en tiempo real.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreatorOpen(true)}
            className="btn-brand inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold"
          >
            <Plus className="h-3.5 w-3.5" />
            Crear módulo desde cero
          </button>
        </div>

        <div className="divide-y divide-[var(--border-hairline)]">
          {sortedModules.map((mod, idx) => {
            const Icon = getIconComponent(mod.icon);
            const isLastEnabled = mod.enabled && enabledCount <= 1;
            const posDepHint =
              mod.id === 'inventory' || mod.id === 'sales' ? 'Usado por POS' : null;

            return (
              <div
                key={mod.id}
                className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--surface-subtle)]/70"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="flex flex-col gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        dispatch({ type: 'REORDER_MODULE', moduleId: mod.id, direction: 'up' })
                      }
                      aria-label={`Subir ${mod.name}`}
                      className="rounded p-0.5 text-zinc-400 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] hover:text-zinc-700 disabled:opacity-25"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === sortedModules.length - 1}
                      onClick={() =>
                        dispatch({ type: 'REORDER_MODULE', moduleId: mod.id, direction: 'down' })
                      }
                      aria-label={`Bajar ${mod.name}`}
                      className="rounded p-0.5 text-zinc-400 hover:bg-black/[0.06] dark:hover:bg-white/[0.08] hover:text-zinc-700 disabled:opacity-25"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand">
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                    <input
                      type="text"
                      aria-label={`Nombre de ${mod.id}`}
                      value={mod.name}
                      onChange={(e) =>
                        dispatch({
                          type: 'UPDATE_MODULE',
                          moduleId: mod.id,
                          patch: { name: e.target.value },
                        })
                      }
                      className="rounded-md border border-transparent hover:border-[var(--border-hairline)] focus:border-[var(--brand)] bg-transparent px-2 py-1 text-[13px] font-semibold text-zinc-900 dark:text-white focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Ícono de ${mod.name}`}
                        value={mod.icon}
                        onChange={(e) =>
                          dispatch({
                            type: 'UPDATE_MODULE',
                            moduleId: mod.id,
                            patch: { icon: e.target.value },
                          })
                        }
                        className="rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2 py-1 text-xs text-zinc-700 dark:text-zinc-300"
                      >
                        {ICON_CATALOG.map((ic) => (
                          <option key={ic.id} value={ic.id}>
                            {ic.label}
                          </option>
                        ))}
                      </select>
                      {posDepHint && (
                        <span className="rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300 whitespace-nowrap">
                          {posDepHint}
                        </span>
                      )}
                      {!mod.isSystem && (
                        <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[10px] font-semibold text-brand">
                          Personalizado
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {mod.type === 'collection' && (
                    <button
                      type="button"
                      onClick={() => onEditFieldsFor(mod.id)}
                      className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:border-[var(--border-strong)]"
                    >
                      <Sliders className="h-3.5 w-3.5 text-brand" />
                      Campos ({mod.fields?.length ?? 0})
                    </button>
                  )}

                  {mod.enabled && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModuleId(mod.id);
                        setMode('erp');
                      }}
                      title={`Abrir ${mod.name}`}
                      className="btn-press rounded-md p-1.5 text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] hover:text-brand"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    role="switch"
                    aria-checked={mod.enabled}
                    aria-label={`Activar o desactivar ${mod.name}`}
                    disabled={isLastEnabled}
                    onClick={() => dispatch({ type: 'TOGGLE_MODULE', moduleId: mod.id })}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors disabled:opacity-40 ${
                      mod.enabled ? 'bg-brand' : 'bg-zinc-300 dark:bg-zinc-700'
                    }`}
                  >
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs"
                      style={{
                        transform: mod.enabled ? 'translateX(19px)' : 'translateX(3px)',
                        transition: 'transform 160ms var(--ease-out)',
                      }}
                    />
                  </button>

                  {!mod.isSystem && (
                    <button
                      type="button"
                      onClick={() => {
                        dispatch({ type: 'DELETE_MODULE', moduleId: mod.id });
                        notify(`Módulo "${mod.name}" eliminado.`, 'warning');
                      }}
                      aria-label={`Eliminar módulo ${mod.name}`}
                      className="btn-press rounded-md p-1.5 text-zinc-400 hover:bg-rose-500/10 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Retail Module Library */}
      <section className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-white">
              Catálogo de módulos para comercios
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              Instala extensiones listas para tu tipo de tienda y luego personaliza sus campos.
            </p>
          </div>
          <div className="flex flex-wrap gap-1 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-card)] p-1">
            {catalogCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCatalogCategory(cat)}
                className={`btn-press rounded-md px-2.5 py-1 text-xs font-medium ${
                  catalogCategory === cat
                    ? 'btn-brand font-semibold'
                    : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
          {filteredCatalog.map((tpl) => {
            const Icon = getIconComponent(tpl.icon);
            const isInstalled = installedIds.has(tpl.id);
            return (
              <div
                key={tpl.id}
                className="erp-surface flex flex-col justify-between rounded-xl p-4 transition-colors hover:border-[var(--border-strong)]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-soft text-brand">
                      <Icon className="h-4 w-4" />
                    </div>
                    <span className="rounded-md bg-[var(--surface-subtle)] border border-[var(--border-hairline)] px-2 py-0.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                      {tpl.category}
                    </span>
                  </div>
                  <h4 className="mt-3 text-[13px] font-semibold text-zinc-950 dark:text-white">
                    {tpl.name}
                  </h4>
                  <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
                    {tpl.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1">
                    {tpl.fields.slice(0, 4).map((f) => (
                      <span
                        key={f.id}
                        className="rounded bg-[var(--surface-subtle)] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[10px] font-medium text-zinc-600 dark:text-zinc-300"
                      >
                        {f.label}
                      </span>
                    ))}
                    {tpl.fields.length > 4 && (
                      <span className="rounded bg-[var(--surface-subtle)] px-1.5 py-0.5 text-[10px] text-zinc-400">
                        +{tpl.fields.length - 4}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[var(--border-hairline)]">
                  {isInstalled ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      <Check className="h-3.5 w-3.5" />
                      Instalado en tu ERP
                    </span>
                  ) : (
                    <button
                      type="button"
                      aria-label={`Agregar ${tpl.name}`}
                      onClick={() => {
                        dispatch({ type: 'INSTALL_CATALOG_MODULE', template: tpl });
                        notify(`Módulo "${tpl.name}" agregado a tu ERP.`);
                      }}
                      className="btn-press inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-brand-soft bg-brand-softer py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Agregar al ERP
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Custom Module Creator Modal */}
      {creatorOpen && (
        <div
          className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-module-title"
          onClick={() => setCreatorOpen(false)}
        >
          <div
            className="modal-panel flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card)] shadow-[0_20px_50px_rgba(15,23,42,0.2)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-4">
              <div>
                <h3
                  id="create-module-title"
                  className="text-sm font-semibold text-zinc-950 dark:text-white"
                >
                  Crear módulo personalizado desde cero
                </h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Define el nombre, ícono y campos iniciales. Aparecerá al instante en el menú lateral.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreatorOpen(false)}
                aria-label="Cerrar asistente"
                className="btn-press rounded-lg p-1.5 text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.06]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCustom} className="flex flex-1 flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="new-mod-name"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-200"
                    >
                      Nombre del módulo *
                    </label>
                    <input
                      id="new-mod-name"
                      type="text"
                      value={newName}
                      onChange={(e) => {
                        setNewName(e.target.value);
                        setCreatorError('');
                      }}
                      placeholder="Ej. Alquileres, Sastrería, Consignaciones"
                      className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-[13px] ring-brand"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="new-mod-singular"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-200"
                    >
                      Nombre en singular
                    </label>
                    <input
                      id="new-mod-singular"
                      type="text"
                      value={newSingular}
                      onChange={(e) => setNewSingular(e.target.value)}
                      placeholder="Ej. Alquiler, Arreglo"
                      className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-[13px] ring-brand"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="new-mod-desc"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-200"
                    >
                      Descripción breve
                    </label>
                    <input
                      id="new-mod-desc"
                      type="text"
                      value={newDescription}
                      onChange={(e) => setNewDescription(e.target.value)}
                      placeholder="Para qué usa este módulo tu comercio"
                      className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-[13px] ring-brand"
                    />
                  </div>
                  <div className="space-y-1">
                    <label
                      htmlFor="new-mod-icon"
                      className="block text-xs font-medium text-zinc-700 dark:text-zinc-200"
                    >
                      Ícono
                    </label>
                    <select
                      id="new-mod-icon"
                      value={newIcon}
                      onChange={(e) => setNewIcon(e.target.value)}
                      className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-2 text-[13px] ring-brand"
                    >
                      {ICON_CATALOG.map((ic) => (
                        <option key={ic.id} value={ic.id}>
                          {ic.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-[var(--border-hairline)]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                      Campos iniciales del módulo
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraftFields((prev) => [
                          ...prev,
                          { label: '', type: 'text', required: false, optionsText: '' },
                        ])
                      }
                      className="text-xs font-semibold text-brand hover:underline"
                    >
                      + Añadir campo
                    </button>
                  </div>

                  <div className="space-y-2">
                    {draftFields.map((df, idx) => (
                      <div
                        key={idx}
                        className="grid grid-cols-12 gap-2 items-center rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-2"
                      >
                        <input
                          type="text"
                          value={df.label}
                          onChange={(e) =>
                            setDraftFields((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, label: e.target.value } : item,
                              ),
                            )
                          }
                          placeholder="Etiqueta del campo"
                          className="col-span-5 rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1.5 text-xs"
                        />
                        <select
                          value={df.type}
                          onChange={(e) =>
                            setDraftFields((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, type: e.target.value as FieldType } : item,
                              ),
                            )
                          }
                          className="col-span-4 rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] px-2 py-1.5 text-xs"
                        >
                          <option value="text">Texto</option>
                          <option value="number">Número</option>
                          <option value="currency">Moneda</option>
                          <option value="select">Lista</option>
                          <option value="badge">Estado (etiqueta)</option>
                          <option value="date">Fecha</option>
                          <option value="boolean">Sí / No</option>
                        </select>
                        <label className="col-span-2 flex items-center gap-1 text-[11px] text-zinc-600 dark:text-zinc-300">
                          <input
                            type="checkbox"
                            checked={df.required}
                            onChange={(e) =>
                              setDraftFields((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, required: e.target.checked } : item,
                                ),
                              )
                            }
                            className="accent-[var(--brand)]"
                          />
                          Oblig.
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setDraftFields((prev) => prev.filter((_, i) => i !== idx))
                          }
                          aria-label="Quitar campo"
                          className="col-span-1 flex justify-center text-zinc-400 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                        {(df.type === 'select' || df.type === 'badge') && (
                          <input
                            type="text"
                            value={df.optionsText}
                            onChange={(e) =>
                              setDraftFields((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, optionsText: e.target.value } : item,
                                ),
                              )
                            }
                            placeholder="Opciones separadas por coma (ej. Pendiente, Listo)"
                            className="col-span-12 rounded-md border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 py-1 text-xs"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {creatorError && (
                  <p className="text-xs font-semibold text-rose-600">{creatorError}</p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-5 py-3.5">
                <button
                  type="button"
                  onClick={() => setCreatorOpen(false)}
                  className="btn-press rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-2 text-xs font-medium text-zinc-700 dark:text-zinc-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-brand rounded-lg px-4 py-2 text-xs font-semibold"
                >
                  Crear y activar módulo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
