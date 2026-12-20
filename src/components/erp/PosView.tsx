import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Banknote,
  CreditCard,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Smartphone,
  Trash2,
} from 'lucide-react';
import { formatCurrency, formatDateShort } from '../../lib/format';
import { useErp } from '../../store/ErpContext';
import type { ErpRecord, SaleLineItem } from '../../types/erp';

interface PosViewProps {
  onOpenReceipt: (sale: ErpRecord) => void;
}

const PAYMENT_METHODS = [
  { id: 'Efectivo', label: 'Efectivo', icon: Banknote },
  { id: 'Tarjeta', label: 'Tarjeta', icon: CreditCard },
  { id: 'Yape / Transferencia', label: 'Yape / Transf.', icon: Smartphone },
] as const;

export function PosView({ onOpenReceipt }: PosViewProps) {
  const { state, dispatch, notify } = useErp();
  const { branding, modules } = state.config;

  const inventoryModule = modules.find((m) => m.id === 'inventory');
  const salesModule = modules.find((m) => m.id === 'sales');
  const customersModule = modules.find((m) => m.id === 'customers');

  const inventoryEnabled = Boolean(inventoryModule?.enabled);
  const salesEnabled = Boolean(salesModule?.enabled);
  const customersEnabled = Boolean(customersModule?.enabled);

  const products = state.records.inventory ?? [];
  const customers = state.records.customers ?? [];
  const posMetaFields = (inventoryModule?.fields ?? []).filter((f) => f.showInPos);

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todas');
  const [cart, setCart] = useState<Record<string, number>>({});
  const [customerName, setCustomerName] = useState('Cliente general');
  const [paymentMethod, setPaymentMethod] = useState<string>('Efectivo');
  const [notes, setNotes] = useState('');

  const categories = useMemo(() => {
    const set = new Set<string>();
    for (const p of products) {
      if (p.category) set.add(String(p.category));
    }
    return ['Todas', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCategory !== 'Todas' && String(p.category ?? '') !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        String(p.name ?? '').toLowerCase().includes(q) ||
        String(p.sku ?? '').toLowerCase().includes(q) ||
        posMetaFields.some((f) => String(p[f.key] ?? '').toLowerCase().includes(q))
      );
    });
  }, [products, search, selectedCategory, posMetaFields]);

  const cartEntries = useMemo(() => {
    return Object.entries(cart)
      .filter(([, qty]) => qty > 0)
      .map(([productId, qty]) => {
        const product = products.find((p) => p.id === productId);
        return product ? { product, qty } : null;
      })
      .filter((entry): entry is { product: ErpRecord; qty: number } => entry !== null);
  }, [cart, products]);

  const totalUnits = useMemo(
    () => cartEntries.reduce((sum, e) => sum + e.qty, 0),
    [cartEntries],
  );

  const cartTotal = useMemo(
    () =>
      Math.round(
        cartEntries.reduce((sum, e) => sum + Number(e.product.price ?? 0) * e.qty, 0) * 100,
      ) / 100,
    [cartEntries],
  );

  const addToCart = (product: ErpRecord) => {
    const stock = Number(product.stock ?? 0);
    if (stock <= 0) {
      notify('Este producto no tiene stock disponible.', 'warning');
      return;
    }
    const current = cart[product.id] ?? 0;
    if (current >= stock) {
      notify(`Stock máximo alcanzado (${stock} uds.) para ${String(product.name)}.`, 'warning');
      return;
    }
    setCart((prev) => ({ ...prev, [product.id]: (prev[product.id] ?? 0) + 1 }));
  };

  const updateCartQty = (product: ErpRecord, delta: number) => {
    const stock = Number(product.stock ?? 0);
    const current = cart[product.id] ?? 0;
    const next = current + delta;
    if (next > stock) {
      notify(`Solo hay ${stock} unidades en stock.`, 'warning');
      return;
    }
    setCart((prev) => {
      const updated = (prev[product.id] ?? 0) + delta;
      if (updated <= 0) {
        const copy = { ...prev };
        delete copy[product.id];
        return copy;
      }
      return { ...prev, [product.id]: Math.min(stock, updated) };
    });
  };

  const handleCheckout = () => {
    if (cartEntries.length === 0) return;

    const saleId = `sale_${Date.now().toString(36)}`;
    const nextNumber = (state.records.sales?.length ?? 0) + 143;
    const code = `B001-${String(nextNumber).padStart(4, '0')}`;
    const resolvedCustomer = customersEnabled ? customerName : 'Cliente general';

    const lineItems: SaleLineItem[] = cartEntries.map(({ product, qty }) => {
      const unitPrice = Number(product.price ?? 0);
      return {
        productId: product.id,
        productName: String(product.name ?? 'Producto'),
        sku: String(product.sku ?? ''),
        qty,
        unitPrice,
        subtotal: Math.round(unitPrice * qty * 100) / 100,
      };
    });

    dispatch({
      type: 'COMPLETE_POS_SALE',
      saleId,
      code,
      customerName: resolvedCustomer,
      paymentMethod,
      notes,
      items: cartEntries.map(({ product, qty }) => ({ productId: product.id, qty })),
    });

    const today = new Date().toISOString().slice(0, 10);
    const createdSale: ErpRecord = {
      id: saleId,
      createdAt: today,
      code,
      date: today,
      customerName: resolvedCustomer,
      paymentMethod,
      total: cartTotal,
      status: 'Completada',
      notes,
      lineItems,
    };

    setCart({});
    setNotes('');
    notify(`Venta ${code} registrada y stock actualizado.`);
    onOpenReceipt(createdSale);
  };

  if (!inventoryEnabled || !salesEnabled) {
    return (
      <div className="view-enter erp-surface rounded-xl p-6 border-amber-500/30 bg-amber-500/[0.06]">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-white">
                El Punto de Venta necesita módulos activos para operar
              </h2>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Desactivaste {!inventoryEnabled && !salesEnabled ? 'Inventario y Ventas' : !inventoryEnabled ? 'Inventario' : 'Ventas'} desde el CMS Studio. Tus registros siguen intactos; reactívalos para continuar vendiendo.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {!inventoryEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'SET_MODULE_ENABLED', moduleId: 'inventory', enabled: true });
                    notify('Módulo Inventario reactivado.');
                  }}
                  className="btn-brand rounded-lg px-3.5 py-2 text-xs font-semibold"
                >
                  Reactivar Inventario
                </button>
              )}
              {!salesEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'SET_MODULE_ENABLED', moduleId: 'sales', enabled: true });
                    notify('Módulo Ventas reactivado.');
                  }}
                  className="btn-brand rounded-lg px-3.5 py-2 text-xs font-semibold"
                >
                  Reactivar Ventas
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="view-enter grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
      {/* Left: Catalog */}
      <div className="lg:col-span-8 space-y-4">
        {/* Compact Search & Category Filter Strip */}
        <div className="erp-surface flex flex-wrap items-center gap-2.5 rounded-xl p-2.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar producto, SKU o atributo..."
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] pl-9 pr-3 py-1.5 text-[13px] text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 ring-brand"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`btn-press rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                  selectedCategory === cat
                    ? 'btn-brand font-semibold'
                    : 'text-zinc-600 dark:text-zinc-300 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="erp-surface rounded-xl py-14 text-center text-xs text-zinc-500">
            No se encontraron productos para esta búsqueda o categoría.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((product) => {
              const stock = Number(product.stock ?? 0);
              const minStock = Number(product.minStock ?? 5);
              const inCart = cart[product.id] ?? 0;
              const outOfStock = stock <= 0;
              const lowStock = !outOfStock && stock <= minStock;

              return (
                <button
                  key={product.id}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => addToCart(product)}
                  className={`pos-card group relative flex flex-col justify-between rounded-xl p-4 text-left ${
                    outOfStock
                      ? 'erp-surface opacity-50 cursor-not-allowed'
                      : inCart > 0
                        ? 'bg-[var(--surface-card)] border border-[var(--brand)] ring-2 ring-[var(--brand-soft)] shadow-[0_2px_8px_rgba(15,23,42,0.06)]'
                        : 'erp-surface hover:border-[var(--border-strong)]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-num text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
                        {String(product.sku ?? '')}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            outOfStock
                              ? 'bg-rose-500'
                              : lowStock
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                          }`}
                        />
                        <span className="num-tabular">
                          {outOfStock ? 'Agotado' : `${stock} uds.`}
                        </span>
                      </span>
                    </div>

                    <p className="mt-2 text-[14px] font-semibold text-zinc-950 dark:text-white leading-snug">
                      {String(product.name)}
                    </p>

                    {posMetaFields.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {posMetaFields.map((field) => {
                          const val = product[field.key];
                          if (val === undefined || val === null || val === '') return null;
                          const formatted =
                            field.type === 'date'
                              ? formatDateShort(val)
                              : field.type === 'currency'
                                ? formatCurrency(val, branding.currencySymbol)
                                : field.type === 'boolean'
                                  ? val
                                    ? 'Sí'
                                    : 'No'
                                  : String(val);
                          return (
                            <span
                              key={field.id}
                              className="rounded-md bg-[var(--surface-subtle)] border border-[var(--border-hairline)] px-1.5 py-0.5 text-[11px] text-zinc-600 dark:text-zinc-300"
                            >
                              {field.label}: {formatted}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between pt-3 border-t border-[var(--border-hairline)]">
                    <span className="num-tabular text-[16px] font-semibold text-zinc-950 dark:text-white">
                      {formatCurrency(product.price, branding.currencySymbol)}
                    </span>
                    {inCart > 0 ? (
                      <span className="btn-brand rounded-md px-2 py-0.5 num-tabular text-xs font-semibold">
                        ×{inCart}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-brand opacity-85 group-hover:opacity-100">
                        <Plus className="h-3.5 w-3.5" />
                        Agregar
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Docked Checkout Ticket */}
      <aside className="lg:col-span-4 lg:sticky lg:top-0">
        <div className="erp-surface rounded-xl overflow-hidden">
          <div className="flex items-center justify-between border-b border-[var(--border-hairline)] px-4 py-3.5">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4 text-brand" />
              <h2 className="text-[13px] font-semibold text-zinc-950 dark:text-white">
                Ticket de venta
              </h2>
              {totalUnits > 0 && (
                <span className="num-tabular rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
                  {totalUnits}
                </span>
              )}
            </div>
            {cartEntries.length > 0 && (
              <button
                type="button"
                onClick={() => setCart({})}
                className="text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline"
              >
                Limpiar
              </button>
            )}
          </div>

          <div className="p-4 space-y-4">
            {cartEntries.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[var(--border-strong)] bg-[var(--surface-subtle)]/60 py-10 px-4 text-center">
                <p className="text-xs font-medium text-zinc-600 dark:text-zinc-300">
                  Sin productos en el ticket
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  Selecciona productos del catálogo para cobrar
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-[var(--border-hairline)] max-h-60 overflow-y-auto pr-1">
                {cartEntries.map(({ product, qty }) => (
                  <li key={product.id} className="flex items-center justify-between gap-2 py-2.5 first:pt-0">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                        {String(product.name)}
                      </p>
                      <p className="num-tabular text-[11px] text-zinc-500">
                        {formatCurrency(product.price, branding.currencySymbol)} c/u
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => updateCartQty(product, -1)}
                        aria-label={`Quitar uno de ${String(product.name)}`}
                        className="btn-press rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1 text-zinc-600 dark:text-zinc-300 hover:border-[var(--border-strong)]"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span
                        data-testid={`cart-qty-${product.id}`}
                        className="w-6 text-center num-tabular text-xs font-semibold"
                      >
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product, 1)}
                        aria-label={`Sumar uno de ${String(product.name)}`}
                        className="btn-press rounded-md border border-[var(--border-hairline)] bg-[var(--surface-subtle)] p-1 text-zinc-600 dark:text-zinc-300 hover:border-[var(--border-strong)]"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateCartQty(product, -qty)}
                        aria-label={`Eliminar ${String(product.name)} del carrito`}
                        className="rounded-md p-1 text-zinc-400 hover:text-rose-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <div className="space-y-3 border-t border-[var(--border-hairline)] pt-3.5">
              {customersEnabled && (
                <div>
                  <label
                    htmlFor="pos-customer"
                    className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1"
                  >
                    Cliente
                  </label>
                  <select
                    id="pos-customer"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-2.5 py-2 text-xs font-medium text-zinc-800 dark:text-zinc-100 ring-brand"
                  >
                    <option value="Cliente general">Cliente general</option>
                    {customers.map((c) => (
                      <option key={c.id} value={String(c.name)}>
                        {String(c.name)}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <span className="block text-[11px] font-medium text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Método de pago
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {PAYMENT_METHODS.map((method) => {
                    const Icon = method.icon;
                    const active = paymentMethod === method.id;
                    return (
                      <button
                        key={method.id}
                        type="button"
                        onClick={() => setPaymentMethod(method.id)}
                        className={`btn-press flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-medium ${
                          active
                            ? 'border-brand-soft bg-brand-soft text-brand font-semibold'
                            : 'border-[var(--border-hairline)] bg-[var(--surface-subtle)] text-zinc-600 dark:text-zinc-300 hover:border-[var(--border-strong)]'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span className="truncate max-w-full">{method.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <input
                type="text"
                aria-label="Nota opcional de venta"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Nota opcional (ej. entrega con bolsa)..."
                className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-100 placeholder:text-zinc-400 ring-brand"
              />
            </div>
          </div>

          <div className="border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)]/70 p-4 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Total a cobrar
              </span>
              <span className="num-tabular text-2xl font-semibold text-zinc-950 dark:text-white">
                {formatCurrency(cartTotal, branding.currencySymbol)}
              </span>
            </div>
            <button
              type="button"
              disabled={cartEntries.length === 0}
              onClick={handleCheckout}
              className="btn-brand w-full rounded-lg py-2.5 text-[13px] font-semibold disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Cobrar {cartEntries.length > 0 ? formatCurrency(cartTotal, branding.currencySymbol) : ''}
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
