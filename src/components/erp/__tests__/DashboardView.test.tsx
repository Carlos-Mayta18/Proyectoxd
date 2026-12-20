import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PRESETS } from '../../../data/presets';
import { ErpProvider } from '../../../store/ErpContext';
import { erpReducer } from '../../../store/erpReducer';
import { DashboardView } from '../DashboardView';

describe('DashboardView', () => {
  it('excludes cancelled sales from active revenue KPI and respects disabled widgets', () => {
    let state = PRESETS.vela_moda.buildState();
    // Cancel the first sale (258.00)
    const firstSale = state.records.sales[0];
    state = erpReducer(state, {
      type: 'UPDATE_RECORD',
      moduleId: 'sales',
      recordId: firstSale.id,
      patch: { status: 'Anulada' },
    });
    // Disable the avg ticket widget
    state = erpReducer(state, {
      type: 'UPDATE_WIDGET',
      widgetId: 'w_kpi_ticket',
      patch: { enabled: false },
    });

    const expectedTotal = state.records.sales
      .filter((s) => s.status !== 'Anulada')
      .reduce((acc, s) => acc + Number(s.total), 0);

    render(
      <ErpProvider initialState={state}>
        <DashboardView onOpenReceipt={vi.fn()} />
      </ErpProvider>,
    );

    expect(screen.getByText('Ingresos activos')).toBeInTheDocument();
    expect(screen.queryByText('Ticket promedio')).not.toBeInTheDocument();
    expect(screen.getByTestId('kpi-revenue-value').textContent).toContain(
      expectedTotal.toLocaleString('es-PE', { minimumFractionDigits: 2 }),
    );
  });

  it('adapts the Customers KPI when the customers module is disabled', () => {
    let state = PRESETS.vela_moda.buildState();
    state = erpReducer(state, { type: 'TOGGLE_MODULE', moduleId: 'customers' });

    render(
      <ErpProvider initialState={state}>
        <DashboardView onOpenReceipt={vi.fn()} />
      </ErpProvider>,
    );

    expect(screen.getByText(/Módulo Clientes desactivado/i)).toBeInTheDocument();
  });

  it('opens receipt callback when clicking a recent sale', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();
    const onOpenReceipt = vi.fn();

    render(
      <ErpProvider initialState={state}>
        <DashboardView onOpenReceipt={onOpenReceipt} />
      </ErpProvider>,
    );

    const firstCode = String(state.records.sales[0].code);
    await user.click(screen.getByRole('button', { name: new RegExp(firstCode) }));
    expect(onOpenReceipt).toHaveBeenCalledWith(
      expect.objectContaining({ id: state.records.sales[0].id }),
    );
  });
});
