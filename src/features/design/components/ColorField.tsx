import { useId, useState } from 'react';
import { controlBase } from '@/components/ui/form-control-styles';
import { isHexColor } from '@/lib/color';
import { cn } from '@/lib/cn';

type ColorFieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  disabled?: boolean;
};

/** Couleur #RRGGBB : nuancier natif et saisie hexadécimale (appliquée seulement si elle est valide). */
export function ColorField({ label, value, onChange, hint, disabled }: ColorFieldProps) {
  const id = useId();
  // Saisie en cours (null : on affiche la valeur réelle, par exemple après un choix au nuancier).
  const [draft, setDraft] = useState<string | null>(null);
  const text = draft ?? value;
  const invalid = !isHexColor(text);

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          aria-label={`${label} : nuancier`}
          value={value.toLowerCase()}
          disabled={disabled}
          onChange={(event) => {
            setDraft(null);
            onChange(event.target.value.toUpperCase());
          }}
          className="size-10 shrink-0 cursor-pointer rounded-lg border border-line bg-white p-1 focus-ring disabled:cursor-not-allowed"
        />
        <input
          id={id}
          value={text}
          disabled={disabled}
          maxLength={7}
          spellCheck={false}
          aria-invalid={invalid || undefined}
          aria-describedby={hint || invalid ? `${id}-aide` : undefined}
          onChange={(event) => {
            const next = event.target.value.trim().toUpperCase();
            const withHash = next.startsWith('#') ? next : `#${next}`;
            setDraft(withHash);
            if (isHexColor(withHash)) onChange(withHash);
          }}
          onBlur={() => setDraft(null)}
          className={cn(controlBase, 'h-10 min-w-0 flex-1 px-3 font-mono text-sm uppercase')}
        />
      </div>
      {(hint || invalid) && (
        <p
          id={`${id}-aide`}
          className={cn('text-xs', invalid ? 'font-medium text-danger-600' : 'text-steel-600')}
        >
          {invalid ? 'Format attendu : #RRGGBB, par exemple #2445D8.' : hint}
        </p>
      )}
    </div>
  );
}
