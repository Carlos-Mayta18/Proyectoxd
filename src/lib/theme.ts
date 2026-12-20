import type { BrandingConfig } from '../types/erp';

function parseHex(hex: string): [number, number, number] {
  if (typeof hex !== 'string') return [30, 58, 95];
  const cleaned = hex.replace('#', '').trim();
  const full =
    cleaned.length === 3
      ? cleaned
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return [30, 58, 95];
  }
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ];
}

export function getContrastColor(hex: string): '#ffffff' | '#0f172a' {
  const [r, g, b] = parseHex(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? '#0f172a' : '#ffffff';
}

function darkenHex(hex: string, factor = 0.14): string {
  const [r, g, b] = parseHex(hex);
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const nr = clamp(r * (1 - factor));
  const ng = clamp(g * (1 - factor));
  const nb = clamp(b * (1 - factor));
  return `#${[nr, ng, nb].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export const BRAND_COLOR_PALETTE = [
  { name: 'Azul marino', hex: '#1e3a5f' },
  { name: 'Esmeralda', hex: '#047857' },
  { name: 'Azul cobalto', hex: '#0369a1' },
  { name: 'Terracota', hex: '#b45309' },
  { name: 'Borgoña', hex: '#9f1239' },
  { name: 'Petróleo', hex: '#0f766e' },
  { name: 'Grafito', hex: '#18181b' },
  { name: 'Índigo profundo', hex: '#3730a3' },
];

export function applyThemeToDocument(branding: BrandingConfig): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const [r, g, b] = parseHex(branding.primaryColor);
  root.style.setProperty('--brand', branding.primaryColor);
  root.style.setProperty('--brand-hover', darkenHex(branding.primaryColor, 0.14));
  root.style.setProperty('--brand-soft', `rgba(${r}, ${g}, ${b}, 0.09)`);
  root.style.setProperty('--brand-softer', `rgba(${r}, ${g}, ${b}, 0.045)`);
  root.style.setProperty('--brand-border', `rgba(${r}, ${g}, ${b}, 0.24)`);
  root.style.setProperty('--brand-ring', `rgba(${r}, ${g}, ${b}, 0.22)`);
  root.style.setProperty('--brand-ink', getContrastColor(branding.primaryColor));

  if (branding.themeMode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  root.setAttribute('data-density', branding.density);
  document.title = `${branding.storeName} — ERP`;
}
