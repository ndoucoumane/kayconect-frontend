import { LoaderCircle } from 'lucide-react';
import { cn } from '@/lib/cn';

export function Spinner({
  label = 'Chargement…',
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <span role="status" className={cn('inline-flex items-center gap-2 text-accent', className)}>
      <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Bloc fantôme affiché pendant le chargement d'un contenu dont la forme est connue. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-lg bg-canvas-muted', className)} />
  );
}
