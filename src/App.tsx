import { useState } from 'react';
import { CmsStudio } from './components/cms/CmsStudio';
import { CollectionView } from './components/erp/CollectionView';
import { DashboardView } from './components/erp/DashboardView';
import { PosView } from './components/erp/PosView';
import { ReceiptModal } from './components/erp/ReceiptModal';
import { AppShell } from './components/layout/AppShell';
import { ErpProvider, useErp } from './store/ErpContext';
import type { ErpRecord } from './types/erp';

function ErpWorkspace() {
  const { state, mode, activeModuleId, setActiveModuleId, setMode, setCmsSection, notify } = useErp();
  const [receiptSale, setReceiptSale] = useState<ErpRecord | null>(null);

  const activeModule =
    state.config.modules.find((m) => m.id === activeModuleId && m.enabled) ??
    [...state.config.modules].filter((m) => m.enabled).sort((a, b) => a.order - b.order)[0];

  const handleOpenPos = () => {
    const posModule = state.config.modules.find((m) => m.id === 'pos');
    if (posModule && posModule.enabled) {
      setActiveModuleId('pos');
      setMode('erp');
    } else {
      notify('El módulo Punto de Venta está desactivado. Actívalo en CMS Studio.', 'warning');
      setCmsSection('modules');
      setMode('cms');
    }
  };

  return (
    <AppShell>
      {mode === 'cms' ? (
        <CmsStudio />
      ) : !activeModule ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-10 text-center">
          <p className="text-sm text-slate-500">No hay módulos activos.</p>
        </div>
      ) : activeModule.type === 'system_dashboard' ? (
        <DashboardView onOpenReceipt={setReceiptSale} />
      ) : activeModule.type === 'system_pos' ? (
        <PosView key={state.config.activePreset} onOpenReceipt={setReceiptSale} />
      ) : (
        <CollectionView
          key={`${state.config.activePreset}:${activeModule.id}`}
          module={activeModule}
          onOpenPos={handleOpenPos}
          onOpenReceipt={setReceiptSale}
        />
      )}

      {receiptSale && (
        <ReceiptModal
          sale={receiptSale}
          branding={state.config.branding}
          onClose={() => setReceiptSale(null)}
        />
      )}
    </AppShell>
  );
}

export function App() {
  return (
    <ErpProvider>
      <ErpWorkspace />
    </ErpProvider>
  );
}

export default App;
