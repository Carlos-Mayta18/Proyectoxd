export function formatCurrency(value: unknown, symbol: string): string {
  const num = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(num)) return '—';
  return `${symbol} ${num.toLocaleString('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatDateShort(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return '—';
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim());
  if (!match) return value;
  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

export function slugifyKey(label: string): string {
  const base = label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return base || `campo_${Date.now().toString(36)}`;
}

export function getBadgeTone(value: string): string {
  const normalized = value.toLowerCase();
  if (
    normalized.includes('complet') ||
    normalized.includes('entreg') ||
    normalized.includes('activo') ||
    normalized.includes('aprobad') ||
    normalized.includes('nuevo') ||
    normalized.includes('pagad') ||
    normalized.includes('ingreso') ||
    normalized.includes('listo')
  ) {
    return 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border-emerald-500/25';
  }
  if (
    normalized.includes('anulad') ||
    normalized.includes('cancel') ||
    normalized.includes('vencid') ||
    normalized.includes('egreso') ||
    normalized.includes('rechaz') ||
    normalized.includes('agotad')
  ) {
    return 'bg-rose-500/12 text-rose-700 dark:text-rose-300 border-rose-500/25';
  }
  if (
    normalized.includes('pendient') ||
    normalized.includes('proceso') ||
    normalized.includes('camino') ||
    normalized.includes('revisi') ||
    normalized.includes('reacond')
  ) {
    return 'bg-amber-500/14 text-amber-800 dark:text-amber-300 border-amber-500/25';
  }
  return 'bg-slate-500/10 text-slate-700 dark:text-slate-300 border-slate-500/20';
}
