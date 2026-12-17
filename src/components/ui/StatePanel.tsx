import { CircleAlert, RotateCw } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import { Button } from './Button';

type StatePanelProps = {
  icon: ReactNode;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  tone?: 'neutral' | 'danger';
  className?: string;
};

function StatePanel({
  icon,
  title,
  description,
  action,
  tone = 'neutral',
  className,
}: StatePanelProps) {
  return (
    <div
      className={cn(
        'flex flex-col items-center rounded-xl border border-dashed border-border px-6 py-14 text-center',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'mb-5 flex size-12 items-center justify-center rounded-xl [&_svg]:size-6',
          tone === 'danger' ? 'bg-danger-50 text-danger-600' : 'bg-brand-50 text-brand-600',
        )}
      >
        {icon}
      </span>
      <p className="text-title-sm text-fg">{title}</p>
      {description && <p className="mt-2 max-w-sm text-pretty text-fg-muted">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** État vide : explique pourquoi il n'y a rien et propose l'action suivante. */
export function EmptyState(props: Omit<StatePanelProps, 'tone'>) {
  return <StatePanel {...props} />;
}

type ErrorStateProps = {
  title?: string | undefined;
  description?: ReactNode | undefined;
  onRetry?: (() => void) | undefined;
  className?: string | undefined;
};

/** État d'erreur de chargement, avec possibilité de réessayer. */
export function ErrorState({
  title = 'Le contenu n’a pas pu être chargé',
  description = 'Vérifiez votre connexion puis réessayez.',
  onRetry,
  className,
}: ErrorStateProps) {
  return (
    <div role="alert">
      <StatePanel
        tone="danger"
        icon={<CircleAlert />}
        title={title}
        description={description}
        action={
          onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              <RotateCw aria-hidden="true" />
              Réessayer
            </Button>
          )
        }
        {...(className ? { className } : {})}
      />
    </div>
  );
}
