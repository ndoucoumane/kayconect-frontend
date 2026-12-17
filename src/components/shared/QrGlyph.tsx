import { cn } from '@/lib/cn';

const SIZE = 21;

/** Modules d'un repère d'angle (carré 7×7 avec centre plein). */
function isFinder(row: number, col: number) {
  const inBox = (r0: number, c0: number) => {
    const r = row - r0;
    const c = col - c0;
    if (r < 0 || r > 6 || c < 0 || c > 6) return null;
    const ring = r === 0 || r === 6 || c === 0 || c === 6;
    const core = r >= 2 && r <= 4 && c >= 2 && c <= 4;
    return ring || core;
  };
  return inBox(0, 0) ?? inBox(0, SIZE - 7) ?? inBox(SIZE - 7, 0);
}

function isQuietAroundFinder(row: number, col: number) {
  return (row <= 7 && col <= 7) || (row <= 7 && col >= SIZE - 8) || (row >= SIZE - 8 && col <= 7);
}

/** Motif pseudo-aléatoire stable, pour que l'illustration soit identique à chaque rendu. */
function isDataModule(row: number, col: number) {
  return ((row * 7 + col * 13 + row * col * 3) % 5) % 2 === 0;
}

/**
 * Illustration de QR Code (repères d'angle réalistes, données décoratives).
 * Purement visuelle : elle n'est pas scannable et ne remplace pas le QR Code réel d'une carte.
 */
export function QrGlyph({ className }: { className?: string }) {
  const modules: Array<[number, number]> = [];
  for (let row = 0; row < SIZE; row += 1) {
    for (let col = 0; col < SIZE; col += 1) {
      const finder = isFinder(row, col);
      const on = finder ?? (!isQuietAroundFinder(row, col) && isDataModule(row, col));
      if (on) modules.push([row, col]);
    }
  }

  return (
    <svg
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      aria-hidden="true"
      shapeRendering="crispEdges"
      className={cn('size-24 text-ink', className)}
    >
      {modules.map(([row, col]) => (
        <rect key={`${row}-${col}`} x={col} y={row} width="1" height="1" fill="currentColor" />
      ))}
    </svg>
  );
}
