import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';
import { Container } from './Container';

type SectionTone = 'default' | 'muted' | 'night';

type SectionProps = HTMLAttributes<HTMLElement> & {
  tone?: SectionTone;
  spacing?: 'default' | 'compact';
  /** Désactive le Container interne pour les sections pleine largeur. */
  bleed?: boolean;
};

const toneClasses: Record<SectionTone, string> = {
  default: 'bg-canvas',
  muted: 'bg-mist border-y border-line',
  night: 'surface-night relative isolate overflow-hidden',
};

export function Section({
  tone = 'default',
  spacing = 'default',
  bleed = false,
  className,
  children,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(
        toneClasses[tone],
        spacing === 'default' ? 'py-20 md:py-28' : 'py-14 md:py-20',
        className,
      )}
      {...props}
    >
      {tone === 'night' && (
        // Halo très discret, en écho aux sections sombres de la direction artistique.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 -right-40 -z-10 size-[560px] rounded-full bg-[radial-gradient(closest-side,rgb(147_166_242/0.16),transparent)]"
        />
      )}
      {bleed ? children : <Container>{children}</Container>}
    </section>
  );
}
