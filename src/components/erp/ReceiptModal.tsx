import { useEffect } from 'react';
import { Printer, X } from 'lucide-react';
import { formatCurrency, formatDateShort, getBadgeTone } from '../../lib/format';
import type { BrandingConfig, ErpRecord } from '../../types/erp';

interface ReceiptModalProps {
  sale: ErpRecord;
  branding: BrandingConfig;
  onClose: () => void;
}

export function ReceiptModal({ sale, branding, onClose }: ReceiptModalProps) {
  const lineItems = sale.lineItems ?? [];
  const status = String(sale.status ?? 'Completada');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="receipt-title"
      onClick={onClose}
    >
      <div
        className="modal-panel w-full max-w-md rounded-2xl border border-[var(--border-strong)] bg-[var(--surface-card)] shadow-[0_20px_50px_rgba(15,23,42,0.2)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print flex items-center justify-between border-b border-[var(--border-hairline)] px-5 py-3.5">
          <h2 id="receipt-title" className="text-[13px] font-semibold text-zinc-900 dark:text-zinc-100">
            Comprobante de venta
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar comprobante"
            className="btn-press rounded-lg p-1.5 text-zinc-400 hover:bg-black/[0.05] dark:hover:bg-white/[0.06] hover:text-zinc-700 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          <div className="text-center border-b border-dashed border-zinc-200 dark:border-zinc-700 pb-4">
            <p className="text-base font-bold tracking-[-0.02em] text-zinc-950 dark:text-white">
              {branding.storeName}
            </p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">{branding.tagline}</p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <span className="font-mono-num text-xs font-semibold text-zinc-700 dark:text-zinc-200">
                {String(sale.code ?? sale.id)}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${getBadgeTone(status)}`}
              >
                {status}
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-y-2 text-xs">
            <dt className="text-zinc-500 dark:text-zinc-400">Fecha</dt>
            <dd className="text-right font-medium text-zinc-800 dark:text-zinc-100 num-tabular">
              {formatDateShort(sale.date)}
            </dd>
            <dt className="text-zinc-500 dark:text-zinc-400">Cliente</dt>
            <dd className="text-right font-medium text-zinc-800 dark:text-zinc-100">
              {String(sale.customerName ?? 'Cliente general')}
            </dd>
            <dt className="text-zinc-500 dark:text-zinc-400">Método de pago</dt>
            <dd className="text-right font-medium text-zinc-800 dark:text-zinc-100">
              {String(sale.paymentMethod ?? 'Efectivo')}
            </dd>
          </dl>

          <div className="border-y border-dashed border-zinc-200 dark:border-zinc-700 py-3.5">
            <p className="mb-2.5 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500">
              Detalle de productos
            </p>
            {lineItems.length === 0 ? (
              <p className="text-xs text-zinc-500">Sin ítems detallados.</p>
            ) : (
              <ul className="space-y-2.5">
                {lineItems.map((item, idx) => (
                  <li key={`${item.productId}_${idx}`} className="flex items-start justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <p className="font-medium text-zinc-900 dark:text-zinc-100 truncate">
                        {item.productName}
                      </p>
                      <p className="num-tabular text-[11px] text-zinc-500 dark:text-zinc-400">
                        {item.qty} × {formatCurrency(item.unitPrice, branding.currencySymbol)}
                      </p>
                    </div>
                    <span className="num-tabular font-semibold text-zinc-900 dark:text-zinc-100 shrink-0">
                      {formatCurrency(item.subtotal, branding.currencySymbol)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex items-center justify-between text-base font-semibold">
            <span className="text-zinc-600 dark:text-zinc-300">Total</span>
            <span className="num-tabular text-lg font-bold text-brand">
              {formatCurrency(sale.total, branding.currencySymbol)}
            </span>
          </div>

          {typeof sale.notes === 'string' && sale.notes.trim() && (
            <p className="rounded-lg bg-[var(--surface-subtle)] border border-[var(--border-hairline)] px-3 py-2 text-xs text-zinc-600 dark:text-zinc-300">
              Nota: {sale.notes}
            </p>
          )}
        </div>

        <div className="no-print flex items-center justify-end gap-2 border-t border-[var(--border-hairline)] bg-[var(--surface-subtle)] px-5 py-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-card)] px-3 py-1.5 text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-black/[0.03] dark:hover:bg-white/[0.04]"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn-brand rounded-lg px-4 py-1.5 text-xs font-semibold"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
