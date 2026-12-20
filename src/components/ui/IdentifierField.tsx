import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react';
import type { IdentifierStatus } from '@/hooks/use-identifier-availability';
import { cn } from '@/lib/cn';
import type { FieldControlProps } from './FormField';
import { controlBase } from './form-control-styles';

type IdentifierFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: (() => void) | undefined;
  /** Début d'adresse affiché devant la saisie (ex. « kayconnect.com/c/ »). */
  prefix?: string | undefined;
  placeholder?: string | undefined;
  status: IdentifierStatus;
  control: FieldControlProps;
  disabled?: boolean | undefined;
};

/** Saisie d'un identifiant public lisible, avec état de disponibilité annoncé. */
export function IdentifierField({
  value,
  onChange,
  onBlur,
  prefix,
  placeholder,
  status,
  control,
  disabled,
}: IdentifierFieldProps) {
  const statusId = `${control.id}-statut`;
  return (
    <div className="flex flex-col gap-2">
      <div
        className={cn(
          controlBase,
          'flex h-11 items-center overflow-hidden p-0 focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-600/12',
        )}
      >
        {prefix && (
          <span className="flex h-full max-w-[55%] shrink-0 items-center truncate border-r border-line bg-mist px-3 text-sm text-steel-600">
            {prefix}
          </span>
        )}
        <input
          {...control}
          value={value}
          onChange={(event) => onChange(event.target.value.toLowerCase().replace(/\s+/g, '-'))}
          onBlur={onBlur}
          disabled={disabled}
          aria-describedby={[control['aria-describedby'], statusId].filter(Boolean).join(' ')}
          autoComplete="off"
          spellCheck={false}
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent px-3 outline-none disabled:cursor-not-allowed"
        />
      </div>
      <p id={statusId} aria-live="polite" className="min-h-5 text-sm">
        {status && (
          <span
            className={cn(
              'flex items-center gap-1.5 font-medium',
              status.tone === 'ok' && 'text-success-700',
              status.tone === 'error' && 'text-danger-600',
              status.tone === 'pending' && 'text-steel-600',
            )}
          >
            {status.tone === 'ok' && <CircleCheck aria-hidden="true" className="size-4 shrink-0" />}
            {status.tone === 'error' && <CircleX aria-hidden="true" className="size-4 shrink-0" />}
            {status.tone === 'pending' && (
              <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin" />
            )}
            {status.text}
          </span>
        )}
      </p>
    </div>
  );
}
