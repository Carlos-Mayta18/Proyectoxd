import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { PRESETS } from '../../../data/presets';
import { ErpProvider } from '../../../store/ErpContext';
import { CmsStudio } from '../CmsStudio';

describe('CmsStudio', () => {
  it('installs a retail module from the catalog and marks it as installed', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();

    render(
      <ErpProvider initialState={state}>
        <CmsStudio />
      </ErpProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Módulos/i }));
    const installBtn = screen.getByRole('button', { name: /Agregar Caja y Gastos/i });
    await user.click(installBtn);

    expect(screen.queryByRole('button', { name: /Agregar Caja y Gastos/i })).not.toBeInTheDocument();
    expect(screen.getByDisplayValue('Caja y Gastos')).toBeInTheDocument();
  });

  it('creates a brand-new custom module from scratch with initial fields', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();

    render(
      <ErpProvider initialState={state}>
        <CmsStudio />
      </ErpProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Módulos/i }));
    await user.click(screen.getByRole('button', { name: /Crear módulo desde cero/i }));

    await user.type(screen.getByLabelText(/Nombre del módulo/i), 'Sastrería Express');
    await user.type(screen.getByLabelText(/Nombre en singular/i), 'Arreglo');
    await user.click(screen.getByRole('button', { name: /Crear y activar módulo/i }));

    expect(screen.getByDisplayValue('Sastrería Express')).toBeInTheDocument();
  });

  it('adds a custom field to Inventory and displays it in the live preview', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();

    render(
      <ErpProvider initialState={state}>
        <CmsStudio />
      </ErpProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Campos y formularios/i }));
    await user.type(screen.getByLabelText(/Nombre del nuevo campo/i), 'Colección');
    await user.click(screen.getByRole('button', { name: /Agregar campo/i }));

    expect(screen.getAllByText('Colección').length).toBeGreaterThanOrEqual(1);
  });

  it('switches store preset from Presets & Respaldo panel', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();

    render(
      <ErpProvider initialState={state}>
        <CmsStudio />
      </ErpProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Presets y respaldo/i }));
    await user.click(screen.getByRole('button', { name: /Aplicar Mercado Fresco/i }));

    await user.click(screen.getByRole('button', { name: /Identidad y tema/i }));
    expect(screen.getByDisplayValue('Mercado Fresco')).toBeInTheDocument();
  });

  it('allows typing multi-word select/badge options with commas in FieldEditor', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();

    render(
      <ErpProvider initialState={state}>
        <CmsStudio />
      </ErpProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Campos y formularios/i }));
    const optionsInput = screen.getByLabelText(/Opciones de Temporada/i);
    await user.click(optionsInput);
    await user.type(optionsInput, ', Media estación');
    await user.tab();

    expect(optionsInput).toHaveValue('Verano, Invierno, Todo el año, Media estación');
  });

  it('allows editing type and required flag on existing custom fields while locking isCore type', async () => {
    const user = userEvent.setup();
    const state = PRESETS.vela_moda.buildState();

    render(
      <ErpProvider initialState={state}>
        <CmsStudio />
      </ErpProvider>,
    );

    await user.click(screen.getByRole('button', { name: /Campos y formularios/i }));
    const coreTypeSelect = screen.getByLabelText(/Tipo de Producto/i);
    expect(coreTypeSelect).toBeDisabled();

    const customTypeSelect = screen.getByLabelText(/Tipo de Material/i);
    expect(customTypeSelect).not.toBeDisabled();
    await user.selectOptions(customTypeSelect, 'select');
    expect(customTypeSelect).toHaveValue('select');

    const materialRequired = screen.getByLabelText(/Obligatorio para Material/i);
    expect(materialRequired).not.toBeChecked();
    await user.click(materialRequired);
    expect(materialRequired).toBeChecked();
  });
});
