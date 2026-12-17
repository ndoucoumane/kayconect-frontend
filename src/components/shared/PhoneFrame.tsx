import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

/**
 * Cadre de smartphone pour les aperçus. L'écran est une région nommée et focalisable :
 * son contenu défile et reste accessible au clavier.
 */
export function PhoneFrame({
  children,
  className,
  label,
}: {
  children: ReactNode;
  className?: string;
  label: string;
}) {
  return (
    <div
      className={cn(
        'relative mx-auto aspect-[9/19] w-full max-w-[320px] rounded-[2.6rem] bg-ink p-[9px] shadow-float',
        className,
      )}
    >
      <div className="relative h-full overflow-hidden rounded-[2.05rem] bg-white">
        <span
          aria-hidden="true"
          className="absolute top-2.5 left-1/2 z-10 h-5 w-[32%] -translate-x-1/2 rounded-full bg-ink"
        />
        <div
          role="region"
          aria-label={label}
          tabIndex={0}
          className="h-full overflow-y-auto overscroll-contain focus-ring"
        >
          {children}
        </div>
      </div>
    </div>
  );
}
