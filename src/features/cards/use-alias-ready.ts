import { useQuery } from '@tanstack/react-query';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { aliasProblem } from '@/schemas/card';
import { aliasAvailabilityQuery } from './queries';

/** Vrai si l'alias saisi est confirmé disponible (ou inchangé, ou vide). */
export function useAliasReady(value: string, current?: string) {
  const alias = value.trim().toLowerCase();
  const debounced = useDebouncedValue(alias);
  const check = !!alias && alias !== current && !aliasProblem(alias) && alias === debounced;
  const availability = useQuery({ ...aliasAvailabilityQuery(debounced), enabled: check });
  if (!alias || alias === current) return true;
  return check && availability.data?.available === true;
}
