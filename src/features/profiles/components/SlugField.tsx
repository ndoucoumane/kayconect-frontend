import type { FieldControlProps } from '@/components/ui/FormField';
import { IdentifierField } from '@/components/ui/IdentifierField';
import { useSlugAvailability } from '../use-slug-availability';

type SlugFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Identifiant actuel du profil (pas de vérification s'il est inchangé). */
  current?: string | undefined;
  control: FieldControlProps;
  disabled?: boolean;
};

/** Identifiant public du profil, vérifié pendant la saisie. */
export function SlugField({ value, onChange, onBlur, current, control, disabled }: SlugFieldProps) {
  const { status } = useSlugAvailability(value, current);
  return (
    <IdentifierField
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      placeholder="awa-diop"
      status={status}
      control={control}
      disabled={disabled}
    />
  );
}
