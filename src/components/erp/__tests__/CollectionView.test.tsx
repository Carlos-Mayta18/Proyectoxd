import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PRESETS } from '../../../data/presets';
import { ErpProvider } from '../../../store/ErpContext';
import { erpReducer } from '../../../store/erpReducer';
import { CollectionView } from '../CollectionView';

describe('CollectionView (Schema-Driven CRUD Engine)', () => {
  it('renders columns from showInTable and displays — for missing newly added custom fields', () => {
    let state = PRESETS.vela_moda.buildState();
    state = erpReducer(state, {
      type: 'ADD_FIELD',
      moduleId: 'inventory',
      field: {
        id: 'f_ubicacion',
        key: 'ubicacionPasillo',
        label: 'Pasillo',
        type: 'text',
        showInTable: true,
        showInForm: true,
      },
    });
    const invModule = state.config.modules.find((m) => m.id === 'inventory')!;

    render(
      <ErpProvider initialState={state}>
        <CollectionView module={invModule} onOpenPos={vi.fn()} onOpenReceipt={vi.fn()} />
      </ErpProvider>,
    );

    expect(screen.getByRole('columnheader', { name: 'Pasillo' })).toBeInTheDocument();
    // Existing records have no ubicacionPasillo -> rendered as —
    expect(screen.getAllByText('—').length).toBeGreaterThanOrEqual(1);
  });

  it('creates a new record via DynamicRecordModal with required field validation', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();
    const custModule = state.config.modules.find((m) => m.id === 'customers')!;

    render(
      <ErpProvider initialState={state}>
        <CollectionView module={custModule} onOpenPos={vi.fn()} onOpenReceipt={vi.fn()} />
      </ErpProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Nuevo Cliente/i }));
    // Submit empty -> validation message shown
    await user.click(screen.getByRole('button', { name: /Guardar/i }));
    expect(screen.getByText(/es obligatorio/i)).toBeInTheDocument();

    await user.type(screen.getByLabelText(/Nombre completo/i), 'Mateo Delgado');
    await user.click(screen.getByRole('button', { name: /Guardar/i }));

    expect(screen.getByText('Mateo Delgado')).toBeInTheDocument();
  });

  it('routes primary CTA on sales module to POS and opens receipt from row action', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();
    const salesModule = state.config.modules.find((m) => m.id === 'sales')!;
    const onOpenPos = vi.fn();
    const onOpenReceipt = vi.fn();

    render(
      <ErpProvider initialState={state}>
        <CollectionView
          module={salesModule}
          onOpenPos={onOpenPos}
          onOpenReceipt={onOpenReceipt}
        />
      </ErpProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Nueva venta en POS/i }));
    expect(onOpenPos).toHaveBeenCalledTimes(1);

    const receiptButtons = screen.getAllByRole('button', { name: /Ver comprobante/i });
    await user.click(receiptButtons[0]);
    expect(onOpenReceipt).toHaveBeenCalledWith(
      expect.objectContaining({ id: state.records.sales[0].id }),
    );
  });

  it('ignores stale filters when a filtered custom field is removed from the module schema', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();
    const invModule = state.config.modules.find((m) => m.id === 'inventory')!;

    const { rerender } = render(
      <ErpProvider initialState={state}>
        <CollectionView module={invModule} onOpenPos={vi.fn()} onOpenReceipt={vi.fn()} />
      </ErpProvider>,
    );

    // Filter by Talla = M
    await user.selectOptions(screen.getByLabelText(/Filtrar por Talla/i), 'M');

    // Now remove Talla from module schema
    const updatedState = erpReducer(state, {
      type: 'DELETE_FIELD',
      moduleId: 'inventory',
      fieldId: 'vm_talla',
    });
    const updatedModule = updatedState.config.modules.find((m) => m.id === 'inventory')!;

    rerender(
      <ErpProvider initialState={updatedState}>
        <CollectionView module={updatedModule} onOpenPos={vi.fn()} onOpenReceipt={vi.fn()} />
      </ErpProvider>,
    );

    // Records without talla=M (e.g. Polo Oversize Pima, talla L) must still appear
    expect(screen.getByText('Polo Oversize Pima')).toBeInTheDocument();
  });
});
