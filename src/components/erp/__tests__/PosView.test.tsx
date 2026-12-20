import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PRESETS } from '../../../data/presets';
import { ErpProvider } from '../../../store/ErpContext';
import { erpReducer } from '../../../store/erpReducer';
import { PosView } from '../PosView';

describe('PosView', () => {
  it('renders showInPos custom fields, respects stock limits, and completes checkout with receipt', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();
    const onOpenReceipt = vi.fn();

    render(
      <ErpProvider initialState={state}>
        <PosView onOpenReceipt={onOpenReceipt} />
      </ErpProvider>,
    );

    // Custom showInPos field (Talla: M / Color: Arena) appears on product cards
    expect(screen.getAllByText(/Talla: M/i).length).toBeGreaterThanOrEqual(1);

    // Vestido Lino Midi has stock = 2
    const addVestido = screen.getByRole('button', { name: /Vestido Lino Midi/i });
    await user.click(addVestido);
    await user.click(addVestido);
    // Third click should not exceed stock 2
    await user.click(addVestido);

    expect(screen.getByTestId('cart-qty-vm_p4')).toHaveTextContent('2');

    await user.click(screen.getByRole('button', { name: /Cobrar/i }));
    expect(onOpenReceipt).toHaveBeenCalledWith(
      expect.objectContaining({
        status: 'Completada',
        total: 318,
      }),
    );
  });

  it('hides customer selector when customers module is disabled', () => {
    let state = PRESETS.vela_moda.buildState();
    state = erpReducer(state, { type: 'TOGGLE_MODULE', moduleId: 'customers' });

    render(
      <ErpProvider initialState={state}>
        <PosView onOpenReceipt={vi.fn()} />
      </ErpProvider>,
    );

    expect(screen.queryByLabelText(/Cliente/i)).not.toBeInTheDocument();
  });

  it('shows a recovery banner with 1-click re-enable when inventory is disabled', async () => {
    const user = userEvent.setup();
    let state = PRESETS.vela_moda.buildState();
    state = erpReducer(state, { type: 'TOGGLE_MODULE', moduleId: 'inventory' });

    render(
      <ErpProvider initialState={state}>
        <PosView onOpenReceipt={vi.fn()} />
      </ErpProvider>,
    );

    expect(screen.getByText(/El Punto de Venta necesita/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Reactivar Inventario/i }));
    expect(screen.getByText('Casaca Denim Clásica')).toBeInTheDocument();
  });
});
