import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { Visibility } from '@/types/profile';

type VisibilityToggleProps = {
  value: Visibility;
  onChange: (value: Visibility) => void;
  /** Ce qui est rendu visible ou masqué, pour le nom accessible (ex. « le téléphone »). */
  subject: string;
  disabled?: boolean;
};

/** Interrupteur compact « Visible / Masqué » sur la carte publique. */
export function VisibilityToggle({ value, onChange, subject, disabled }: VisibilityToggleProps) {
  const visible = value === 'PUBLIC';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={visible}
      aria-label={`Afficher ${subject} sur la carte publique`}
      disabled={disabled}
      onClick={() => onChange(visible ? 'PRIVATE' : 'PUBLIC')}
      className={cn(
        'inline-flex h-7 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-xs font-semibold focus-ring transition-colors disabled:cursor-not-allowed disabled:opacity-50',
        visible
          ? 'border-success-600/20 bg-success-50 text-success-700'
          : 'border-line bg-mist text-steel-600',
      )}
    >
      {visible ? (
        <Eye aria-hidden="true" className="size-3.5" />
      ) : (
        <EyeOff aria-hidden="true" className="size-3.5" />
      )}
      {visible ? 'Visible' : 'Masqué'}
    </button>
  );
}
