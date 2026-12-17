import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: 'div' | 'article' | 'li';
  /** Accentue la bordure au survol (cartes cliquables ou contenant un lien principal). */
  interactive?: boolean;
};

/** Carte : bordure fine, arrondi modéré, sans ombre — conforme à la direction artistique. */
export function Card({ as: Tag = 'div', interactive = false, className, ...props }: CardProps) {
  return (
    <Tag
      className={cn(
        'group/card relative flex flex-col overflow-hidden rounded-xl border border-border bg-canvas',
        interactive && 'transition-colors duration-200 hover:border-line-strong',
        className,
      )}
      {...props}
    />
  );
}

/** Zone visuelle en tête de carte. Le contenu (image, illustration) est zoomé légèrement au survol. */
export function CardMedia({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        'relative aspect-[16/10] overflow-hidden bg-mist [&>img]:size-full [&>img]:object-cover [&>img]:transition-transform [&>img]:duration-500 group-hover/card:[&>img]:scale-[1.03]',
        className,
      )}
      {...props}
    />
  );
}

export function CardBody({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-1 flex-col gap-3 p-6 sm:p-7', className)} {...props} />;
}

export function CardTitle({ className, children, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3 className={cn('text-title-md text-fg', className)} {...props}>
      {children}
    </h3>
  );
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-pretty text-fg-muted', className)} {...props} />;
}

/** Ligne de mots-clés séparés par des points médians, sous un filet. */
export function CardMeta({ items, className }: { items: string[]; className?: string }) {
  return (
    <p className={cn('mt-auto border-t border-border pt-4 text-sm text-fg-muted', className)}>
      {items.join(' · ')}
    </p>
  );
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('px-6 pb-6 sm:px-7 sm:pb-7', className)} {...props} />;
}
