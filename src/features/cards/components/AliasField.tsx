import type { FieldControlProps } from '@/components/ui/FormField';
import { IdentifierField } from '@/components/ui/IdentifierField';
import { env } from '@/config/env';
import { useAliasAvailability } from '../use-alias-ready';

type AliasFieldProps = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  /** Alias actuel de la carte (pas de vérification s'il est inchangé). */
  current?: string | undefined;
  control: FieldControlProps;
  disabled?: boolean;
};

/** Alias lisible d'une carte (/c/{alias}), vérifié pendant la saisie. */
export function AliasField({
  value,
  onChange,
  onBlur,
  current,
  control,
  disabled,
}: AliasFieldProps) {
  const { status } = useAliasAvailability(value, current);
  return (
    <IdentifierField
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      prefix={`${env.publicAppUrl.replace(/^https?:\/\//, '')}/c/`}
      placeholder="awa-diop"
      status={status}
      control={control}
      disabled={disabled}
    />
  );
}
