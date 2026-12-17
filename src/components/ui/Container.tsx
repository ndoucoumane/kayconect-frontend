import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type ContainerProps = HTMLAttributes<HTMLDivElement> & {
  /** `default` : contenu courant (1240 px) ; `narrow` : lecture longue, formulaires (800 px). */
  size?: 'default' | 'narrow';
};

/** Largeur de contenu et gouttières responsive (16 px sur mobile). */
export function Container({ size = 'default', className, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full px-4 sm:px-6 lg:px-8',
        size === 'default' ? 'max-w-[1240px]' : 'max-w-[800px]',
        className,
      )}
      {...props}
    />
  );
}
