import { useId, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

export type FieldControlProps = {
  id: string;
  required?: boolean | undefined;
  'aria-invalid'?: true | undefined;
  'aria-describedby'?: string | undefined;
};

type FormFieldProps = {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | undefined;
  required?: boolean;
  /** Mention affichée à côté du libellé pour un champ facultatif. */
  optional?: boolean;
  className?: string;
  /** Reçoit les attributs à poser sur le contrôle (id, aria-invalid, aria-describedby…). */
  children: (control: FieldControlProps) => ReactNode;
};

/**
 * Champ de formulaire : relie libellé, aide et message d'erreur au contrôle
 * pour les lecteurs d'écran, sans que chaque écran ait à gérer les identifiants.
 */
export function FormField({
  label,
  hint,
  error,
  required,
  optional,
  className,
  children,
}: FormFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <label htmlFor={id} className="flex items-baseline gap-2 text-sm font-semibold text-fg">
        {label}
        {required && (
          <span aria-hidden="true" className="text-danger-600">
            *
          </span>
        )}
        {optional && <span className="text-xs font-medium text-fg-subtle">Facultatif</span>}
      </label>
      {children({
        id,
        required,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': describedBy,
      })}
      {hint && !error && (
        <p id={hintId} className="text-sm text-fg-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm font-medium text-danger-600">
          {error}
        </p>
      )}
    </div>
  );
}
