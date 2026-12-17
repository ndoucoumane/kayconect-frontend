import type { CSSProperties, HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type RevealProps = HTMLAttributes<HTMLElement> & {
  /** Élément rendu : `li` pour animer directement les éléments d'une liste. */
  as?: 'div' | 'li';
  /** Décalage en millisecondes (équivalent), pour échelonner les éléments d'une grille. */
  delay?: number;
};

/**
 * Apparition progressive liée au défilement (CSS `animation-timeline: view()`, voir `.reveal`).
 * Le contenu reste visible par défaut : sans prise en charge du navigateur, avec
 * prefers-reduced-motion, ou après un saut d'ancre, il s'affiche simplement à son état final.
 */
export function Reveal({ as: Tag = 'div', delay = 0, className, style, ...props }: RevealProps) {
  const revealStyle = delay
    ? ({ '--reveal-shift': `${Math.round(delay / 20)}%` } as CSSProperties)
    : undefined;
  return (
    <Tag className={cn('reveal', className)} style={{ ...revealStyle, ...style }} {...props} />
  );
}
