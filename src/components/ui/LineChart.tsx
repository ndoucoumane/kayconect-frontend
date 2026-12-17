import { useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useElementWidth } from '@/hooks/use-element-width';

export type LineSeries = { name: string; color: string; values: number[] };

type LineChartProps = {
  series: LineSeries[];
  /** Libellé de chaque point (ex. « 12 déc. »). */
  labels: string[];
  formatValue: (value: number) => string;
  /** Résumé lu par les lecteurs d'écran ; les valeurs détaillées sont dans la vue tableau. */
  summary: string;
  height?: number;
};

const PAD = { top: 16, right: 16, bottom: 28, left: 44 };

/** Plafond « rond » pour l'axe vertical (1, 2, 2,5 ou 5 × 10ⁿ). */
function niceMax(value: number) {
  if (value <= 0) return 4;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const step = [1, 2, 2.5, 5, 10].find((candidate) => candidate * magnitude >= value) ?? 10;
  return step * magnitude;
}

/**
 * Courbes d'évolution : traits de 2 px, quadrillage discret, légende, repère vertical et
 * infobulle au survol comme au clavier (flèches). Une seule échelle verticale.
 */
export function LineChart({ series, labels, formatValue, summary, height = 260 }: LineChartProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const count = labels.length;
  const max = niceMax(Math.max(0, ...series.flatMap((item) => item.values)));
  const innerWidth = Math.max(0, width - PAD.left - PAD.right);
  const innerHeight = height - PAD.top - PAD.bottom;
  const x = (index: number) =>
    PAD.left + (count <= 1 ? innerWidth / 2 : (index / (count - 1)) * innerWidth);
  const y = (value: number) => PAD.top + innerHeight - (value / max) * innerHeight;
  // Nombre d'intervalles donnant des graduations entières (50 → 0, 10, 20…) quand c'est possible.
  const intervals = [4, 5, 2].find((count_) => Number.isInteger(max / count_)) ?? 4;
  const ticks = Array.from({ length: intervals + 1 }, (_, index) => (index / intervals) * max);
  const labelEvery = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(innerWidth / 72))));

  function indexAt(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left - PAD.left) / Math.max(1, innerWidth);
    return Math.min(count - 1, Math.max(0, Math.round(ratio * (count - 1))));
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      const step = event.key === 'ArrowRight' ? 1 : -1;
      setActive((current) =>
        Math.min(count - 1, Math.max(0, (current ?? (step > 0 ? -1 : count)) + step)),
      );
    } else if (event.key === 'Escape') setActive(null);
  }

  const tooltipLeft =
    active === null ? 0 : Math.min(Math.max(x(active), 90), Math.max(90, width - 90));

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm" aria-label="Légende">
        {series.map((item) => (
          <li key={item.name} className="flex items-center gap-2 text-steel-600">
            <span
              aria-hidden="true"
              className="h-0.5 w-4 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            {item.name}
          </li>
        ))}
      </ul>
      <div ref={ref} className="relative">
        {width > 0 && (
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={summary}
            tabIndex={0}
            onKeyDown={onKeyDown}
            onBlur={() => setActive(null)}
            onPointerMove={(event) => setActive(indexAt(event))}
            onPointerLeave={() => setActive(null)}
            className="block touch-pan-y rounded-lg focus-ring"
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line
                  x1={PAD.left}
                  x2={width - PAD.right}
                  y1={y(tick)}
                  y2={y(tick)}
                  stroke="var(--color-line)"
                  strokeWidth="1"
                />
                <text
                  x={PAD.left - 8}
                  y={y(tick)}
                  textAnchor="end"
                  dominantBaseline="middle"
                  className="fill-steel-600 text-[11px]"
                >
                  {formatValue(tick)}
                </text>
              </g>
            ))}
            {labels.map((label, index) =>
              index % labelEvery === 0 || index === count - 1 ? (
                <text
                  key={`${label}-${index}`}
                  x={x(index)}
                  y={height - 8}
                  textAnchor="middle"
                  className="fill-steel-600 text-[11px]"
                >
                  {label}
                </text>
              ) : null,
            )}
            {active !== null && (
              <line
                x1={x(active)}
                x2={x(active)}
                y1={PAD.top}
                y2={PAD.top + innerHeight}
                stroke="var(--color-line-strong)"
                strokeWidth="1"
              />
            )}
            {series.map((item) => (
              <g key={item.name}>
                <path
                  d={item.values
                    .map((value, index) => `${index === 0 ? 'M' : 'L'}${x(index)},${y(value)}`)
                    .join(' ')}
                  fill="none"
                  stroke={item.color}
                  strokeWidth="2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {/* Dernier point, ou point survolé : anneau de la couleur du fond pour détacher la marque. */}
                {[active ?? count - 1].map((index) =>
                  item.values[index] === undefined ? null : (
                    <circle
                      key={index}
                      cx={x(index)}
                      cy={y(item.values[index]!)}
                      r="4"
                      fill={item.color}
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                  ),
                )}
              </g>
            ))}
          </svg>
        )}
        {active !== null && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 z-10 min-w-36 -translate-x-1/2 rounded-lg border border-line bg-white px-3 py-2 text-sm shadow-float"
            style={{ left: tooltipLeft }}
          >
            <p className="text-xs font-semibold text-steel-600">{labels[active]}</p>
            <ul className="mt-1 flex flex-col gap-0.5">
              {series.map((item) => (
                <li key={item.name} className="flex items-center gap-2">
                  <span
                    className="h-0.5 w-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <strong className="text-ink">{formatValue(item.values[active] ?? 0)}</strong>
                  <span className="text-steel-600">{item.name}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
