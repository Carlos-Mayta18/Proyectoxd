import { useState } from 'react';
import {
  ArrowLeft,
  Blocks,
  DatabaseBackup,
  FormInput,
  LayoutDashboard,
  Palette,
} from 'lucide-react';
import { useErp, type CmsSection } from '../../store/ErpContext';
import { BrandingEditor } from './BrandingEditor';
import { DashboardBuilder } from './DashboardBuilder';
import { FieldEditor } from './FieldEditor';
import { ModuleManager } from './ModuleManager';
import { PresetsBackupPanel } from './PresetsBackupPanel';

const CMS_NAV: Array<{ id: CmsSection; label: string; icon: typeof Palette }> = [
  { id: 'branding', label: 'Identidad y tema', icon: Palette },
  { id: 'modules', label: 'Módulos', icon: Blocks },
  { id: 'fields', label: 'Campos y formularios', icon: FormInput },
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'presets', label: 'Presets y respaldo', icon: DatabaseBackup },
];

export function CmsStudio() {
  const { cmsSection, setCmsSection, setMode } = useErp();
  const [selectedFieldModuleId, setSelectedFieldModuleId] = useState('inventory');

  return (
    <div className="view-enter space-y-5">
      {/* Studio Header */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-semibold tracking-[-0.02em] text-zinc-950 dark:text-white">
              CMS Studio
            </h2>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Sincronizado en vivo
            </span>
          </div>
          <p className="mt-0.5 text-[13px] text-zinc-500 dark:text-zinc-400">
            Adapta la identidad visual, módulos activos, campos dinámicos y métricas sin afectar tus datos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setMode('erp')}
          className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3.5 py-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-100 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al ERP
        </button>
      </div>

      {/* Crisp Underline Navigation */}
      <div className="flex flex-wrap gap-1 border-b border-[var(--border-hairline)]">
        {CMS_NAV.map((item) => {
          const Icon = item.icon;
          const active = cmsSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setCmsSection(item.id)}
              className={`btn-press relative inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                active
                  ? 'text-zinc-950 dark:text-white'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${active ? 'text-brand' : ''}`} />
              {item.label}
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 -bottom-px h-[2px] rounded-full bg-brand"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Active Studio Panel */}
      <div key={cmsSection} className="view-enter">
        {cmsSection === 'branding' && <BrandingEditor />}
        {cmsSection === 'modules' && (
          <ModuleManager
            onEditFieldsFor={(modId) => {
              setSelectedFieldModuleId(modId);
              setCmsSection('fields');
            }}
          />
        )}
        {cmsSection === 'fields' && (
          <FieldEditor
            selectedModuleId={selectedFieldModuleId}
            onSelectModuleId={setSelectedFieldModuleId}
          />
        )}
        {cmsSection === 'dashboard' && <DashboardBuilder />}
        {cmsSection === 'presets' && <PresetsBackupPanel />}
      </div>
    </div>
  );
}
