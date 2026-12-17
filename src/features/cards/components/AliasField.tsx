import { useQuery } from '@tanstack/react-query';
import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react';
import type { FieldControlProps } from '@/components/ui/FormField';
import { controlBase } from '@/components/ui/form-control-styles';
import { env } from '@/config/env';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { cn } from '@/lib/cn';
import { aliasProblem } from '@/schemas/card';
import { aliasAvailabilityQuery } from '../queries';

const reasons = {
  INVALID_FORMAT: 'Format invalide.',
  RESERVED: 'Cet alias est réservé.',
  TAKEN: 'Cet alias est déjà utilisé.',
};

type AliasFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Alias actuel de la carte (pas de vérification s'il est inchangé). */
  current?: string | undefined;
  control: FieldControlProps;
  disabled?: boolean;
};

/** Alias lisible (/c/{alias}) avec vérification de disponibilité pendant la saisie. */
export function AliasField({
  value,
  onChange,
  onBlur,
  current,
  control,
  disabled,
}: AliasFieldProps) {
  const alias = value.trim().toLowerCase();
  const debounced = useDebouncedValue(alias);
  const localProblem = alias ? aliasProblem(alias) : null;
  const shouldCheck = Boolean(debounced) && !aliasProblem(debounced) && debounced !== current;
  const availability = useQuery({
    ...aliasAvailabilityQuery(debounced),
    enabled: shouldCheck && !disabled,
  });
  const host = env.publicAppUrl.replace(/^https?:\/\//, '');
  const statusId = `${control.id}-statut`;

  let status: { tone: 'ok' | 'error' | 'pending'; text: string } | null = null;
  if (!alias || alias === current) status = null;
  else if (localProblem) status = { tone: 'error', text: localProblem };
  else if (alias !== debounced || availability.isFetching)
    status = { tone: 'pending', text: 'Vérification de la disponibilité…' };
  else if (availability.data?.available)
    status = { tone: 'ok', text: `Disponible : ${host}/c/${alias}` };
  else if (availability.data)
    status = { tone: 'error', text: reasons[availability.data.reason ?? 'TAKEN'] };

  return (
    <div className="flex flex-col gap-2">
      <div
        className={cn(
          controlBase,
          'flex h-11 items-center overflow-hidden p-0 focus-within:border-brand-600 focus-within:ring-4 focus-within:ring-brand-600/12',
        )}
      >
        <span className="flex h-full shrink-0 items-center border-r border-line bg-mist px-3 text-sm text-steel-600">
          {host}/c/
        </span>
        <input
          {...control}
          value={value}
          onChange={(event) => onChange(event.target.value.toLowerCase().replace(/\s+/g, '-'))}
          onBlur={onBlur}
          disabled={disabled}
          aria-describedby={[control['aria-describedby'], statusId].filter(Boolean).join(' ')}
          autoComplete="off"
          spellCheck={false}
          placeholder="awa-diop"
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
