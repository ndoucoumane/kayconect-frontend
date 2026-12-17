import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const config: Record<AlertTone, { classes: string; icon: typeof Info }> = {
  info: { classes: 'bg-brand-50 text-brand-800 border-brand-100', icon: Info },
  success: { classes: 'bg-success-50 text-success-700 border-success-600/15', icon: CircleCheck },
  warning: { classes: 'bg-warning-50 text-warning-700 border-warning-600/15', icon: TriangleAlert },
  danger: { classes: 'bg-danger-50 text-danger-700 border-danger-600/15', icon: CircleAlert },
};

type AlertProps = {
  tone?: AlertTone;
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
};

/** Message contextuel. Les erreurs sont annoncées immédiatement (`role="alert"`). */
export function Alert({ tone = 'info', title, children, action, className }: AlertProps) {
  const { classes, icon: Icon } = config[tone];
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className={cn('flex gap-3 rounded-xl border p-4 text-sm', classes, className)}
    >
      <Icon aria-hidden="true" className="mt-px size-5 shrink-0" />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && <p className="font-bold">{title}</p>}
        {children && <div className="leading-relaxed opacity-90">{children}</div>}
        {action && <div className="mt-2">{action}</div>}
      </div>
    </div>
  );
}
