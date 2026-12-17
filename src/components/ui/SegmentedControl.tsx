import { useId } from 'react';
import { cn } from '@/lib/cn';

export type SegmentedOption<T extends string> = { value: T; label: string };

type SegmentedControlProps<T extends string> = {
  /** Nom accessible du groupe (lu par les lecteurs d'écran). */
  label: string;
  options: ReadonlyArray<SegmentedOption<T>>;
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  className?: string;
};

/**
 * Choix exclusif présenté en segments. Repose sur des boutons radio natifs :
 * navigation au clavier par flèches et annonce correcte par les lecteurs d'écran.
 */
export function SegmentedControl<T extends string>({
  label,
  options,
  value,
  onChange,
  size = 'md',
  className,
}: SegmentedControlProps<T>) {
  const name = useId();
  return (
    <fieldset
      className={cn(
        'inline-flex max-w-full min-w-0 gap-1 overflow-x-auto rounded-xl border border-border bg-canvas p-1',
        className,
      )}
    >
      <legend className="sr-only">{label}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          className={cn(
            'relative cursor-pointer rounded-lg font-semibold whitespace-nowrap text-fg-muted transition-colors duration-150 hover:text-fg',
            'has-checked:bg-brand-600 has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand-600',
            size === 'sm' ? 'px-3 py-1.5 text-sm' : 'px-4 py-2 text-[0.9375rem]',
          )}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={option.value === value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.label}
        </label>
      ))}
    </fieldset>
  );
}
