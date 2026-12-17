import { useId, useState, type PointerEvent } from 'react';
import { cn } from '@/lib/cn';

type SparklineProps = {
  values: number[];
  /** Libellé de chaque point (ex. « 12 déc. »), affiché dans l'infobulle. */
  labels: string[];
  formatValue?: (value: number) => string;
  /** Résumé lu par les lecteurs d'écran (la courbe elle-même n'est pas lisible). */
  summary: string;
  className?: string;
};

const WIDTH = 240;
const HEIGHT = 44;
const PAD = 4;

/**
 * Courbe d'évolution miniature (tuile d'indicateur) : trait de 2 px dans la teinte discrète,
 * dernier point en accent, repère vertical et infobulle au survol.
 */
export function Sparkline({
  values,
  labels,
  formatValue = String,
  summary,
  className,
}: SparklineProps) {
  const [hover, setHover] = useState<number | null>(null);
  const gradientId = useId();
  if (values.length < 2) return null;

  const max = Math.max(...values, 1);
  const x = (index: number) => PAD + (index / (values.length - 1)) * (WIDTH - PAD * 2);
  const y = (value: number) => HEIGHT - PAD - (value / max) * (HEIGHT - PAD * 2);
  const line = values
    .map((value, index) => `${index === 0 ? 'M' : 'L'}${x(index)},${y(value)}`)
    .join(' ');
  const area = `${line} L${x(values.length - 1)},${HEIGHT} L${x(0)},${HEIGHT} Z`;
  const last = values.length - 1;

  function onPointerMove(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = (event.clientX - rect.left) / rect.width;
    setHover(Math.min(last, Math.max(0, Math.round(ratio * last))));
  }

  const active = hover ?? last;
  const activeValue = values[active] ?? 0;

  return (
    <div className={cn('relative', className)}>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-label={summary}
        onPointerMove={onPointerMove}
        onPointerLeave={() => setHover(null)}
        className="block h-11 w-full touch-none overflow-visible"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="var(--color-brand-200)" stopOpacity="0.55" />
            <stop offset="100%" stopColor="var(--color-brand-200)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gradientId})`} />
        <path
          d={line}
          fill="none"
          stroke="var(--color-brand-300)"
          strokeWidth="2"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
        {hover !== null && (
          <line
            x1={x(hover)}
            x2={x(hover)}
            y1={0}
            y2={HEIGHT}
            stroke="var(--color-line-strong)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </svg>
      {/* Point actif dessiné en HTML pour rester rond malgré l'étirement du SVG. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-600 ring-2 ring-white"
        style={{
          left: `${(x(active) / WIDTH) * 100}%`,
          top: `${(y(activeValue) / HEIGHT) * 100}%`,
        }}
      />
      {hover !== null && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-full z-10 mb-1.5 -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-white"
          style={{ left: `${Math.min(88, Math.max(12, (x(hover) / WIDTH) * 100))}%` }}
        >
          <strong className="font-bold">{formatValue(activeValue)}</strong>
          <span className="text-brand-200"> · {labels[hover]}</span>
        </span>
      )}
    </div>
  );
}
