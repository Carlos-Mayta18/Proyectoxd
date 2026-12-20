import { memo, useMemo, useState } from 'react';
import { formatCurrency } from '../../lib/format';
import type { ErpRecord } from '../../types/erp';

interface SalesChartProps {
  sales: ErpRecord[];
  currencySymbol: string;
}

export const SalesChart = memo(function SalesChart({
  sales,
  currencySymbol,
}: SalesChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const days = useMemo(() => {
    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - idx));
      const iso = d.toISOString().slice(0, 10);
      const shortLabel = d.toLocaleDateString('es-PE', { weekday: 'short', day: 'numeric' });
      const longLabel = d.toLocaleDateString('es-PE', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
      });
      const daySales = sales.filter(
        (s) => s.status !== 'Anulada' && String(s.date).startsWith(iso),
      );
      const total = daySales.reduce((sum, s) => sum + Number(s.total ?? 0), 0);
      return { iso, shortLabel, longLabel, total, count: daySales.length };
    });
  }, [sales]);

  const weekTotal = useMemo(() => days.reduce((sum, d) => sum + d.total, 0), [days]);
  const maxVal = useMemo(() => {
    const raw = Math.max(...days.map((d) => d.total), 10);
    // Round up cleanly to nice ceiling
    const mag = Math.pow(10, Math.floor(Math.log10(raw)));
    return Math.ceil(raw / (mag / 2)) * (mag / 2);
  }, [days]);

  const activeDay = hoveredIdx !== null ? days[hoveredIdx] : null;

  // SVG coordinate system sized cleanly for wide desktop panels
  const svgW = 1040;
  const svgH = 220;
  const padL = 58;
  const padR = 16;
  const padT = 22;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const slotW = plotW / days.length;
  const barW = Math.min(54, slotW * 0.42);

  const yTicks = [0, 0.5, 1];

  return (
    <div className="space-y-3">
      {/* Live Metric Readout Bar */}
      <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
        <div className="flex items-baseline gap-2.5">
          <span className="num-tabular text-xl font-semibold text-zinc-950 dark:text-white">
            {formatCurrency(activeDay ? activeDay.total : weekTotal, currencySymbol)}
          </span>
          <span className={`text-zinc-500 dark:text-zinc-400 ${activeDay ? 'capitalize' : ''}`}>
            {activeDay
              ? `${activeDay.longLabel} · ${activeDay.count} ${activeDay.count === 1 ? 'venta' : 'ventas'}`
              : 'Acumulado de los últimos 7 días'}
          </span>
        </div>
        <span className="text-[11px] text-zinc-400 dark:text-zinc-500">
          Pasa el cursor por cada día para inspeccionar
        </span>
      </div>

      {/* Crisp SVG Bar + Reference Grid */}
      <div className="w-full overflow-hidden">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          className="h-52 w-full select-none overflow-visible"
          role="img"
          aria-label="Gráfico de ventas de los últimos 7 días"
        >
          {/* Horizontal reference gridlines & Y ticks */}
          {yTicks.map((ratio) => {
            const y = padT + plotH * (1 - ratio);
            const val = maxVal * ratio;
            return (
              <g key={ratio}>
                <line
                  x1={padL}
                  x2={svgW - padR}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  className="text-zinc-200 dark:text-zinc-800"
                  strokeDasharray={ratio === 0 ? undefined : '3 4'}
                  strokeWidth={1}
                />
                <text
                  x={padL - 10}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-zinc-400 dark:fill-zinc-500 text-[10px] num-tabular"
                >
                  {ratio === 0
                    ? '0'
                    : `${currencySymbol}${Math.round(val).toLocaleString('es-PE')}`}
                </text>
              </g>
            );
          })}

          {/* Interactive Bars */}
          {days.map((day, i) => {
            const cx = padL + slotW * i + slotW / 2;
            const x = cx - barW / 2;
            const rawH = day.total > 0 ? (day.total / maxVal) * plotH : 3;
            const h = Math.max(day.total > 0 ? 8 : 3, rawH);
            const y = padT + plotH - h;
            const isHovered = hoveredIdx === i;
            const isDimmed = hoveredIdx !== null && hoveredIdx !== i;

            return (
              <g
                key={day.iso}
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                {/* Invisible full-column hit target */}
                <rect
                  x={padL + slotW * i}
                  y={padT}
                  width={slotW}
                  height={plotH + padB}
                  fill="transparent"
                />

                {/* Subtle hover column highlight */}
                {isHovered && (
                  <rect
                    x={padL + slotW * i + 4}
                    y={padT}
                    width={slotW - 8}
                    height={plotH}
                    rx={6}
                    fill="var(--brand-softer)"
                  />
                )}

                {/* Bar */}
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={h}
                  rx={day.total > 0 ? 5 : 1.5}
                  className="chart-bar"
                  style={{
                    animationDelay: `${i * 32}ms`,
                    fill:
                      day.total > 0
                        ? 'var(--brand)'
                        : 'rgba(148, 163, 184, 0.25)',
                    opacity: isDimmed ? 0.35 : 1,
                    transition: 'opacity 150ms ease',
                  }}
                />

                {/* Top value tag on hover */}
                {isHovered && day.total > 0 && (
                  <text
                    x={cx}
                    y={Math.max(12, y - 7)}
                    textAnchor="middle"
                    className="fill-zinc-900 dark:fill-white text-[11px] font-semibold num-tabular"
                  >
                    {formatCurrency(day.total, currencySymbol)}
                  </text>
                )}

                {/* X-axis label */}
                <text
                  x={cx}
                  y={svgH - 10}
                  textAnchor="middle"
                  className={`text-[11px] capitalize ${
                    isHovered
                      ? 'fill-zinc-950 dark:fill-white font-semibold'
                      : 'fill-zinc-500 dark:fill-zinc-400 font-medium'
                  }`}
                >
                  {day.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
});
