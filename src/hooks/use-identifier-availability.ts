import { useQuery } from '@tanstack/react-query';
import { checkIdentifier, type IdentifierAvailability } from '@/lib/public-identifier';
import { useDebouncedValue } from './use-debounced-value';

export type IdentifierStatus = { tone: 'ok' | 'error' | 'pending'; text: string } | null;

type Options = {
  /** Valeur actuellement enregistrée : pas de vérification si elle est inchangée. */
  current?: string | undefined;
  /** Clé de cache de la vérification pour une valeur donnée. */
  queryKey: (value: string) => readonly unknown[];
  /** Vérification de disponibilité côté serveur. */
  check: (value: string) => Promise<IdentifierAvailability>;
  /** Textes propres à l'identifiant (alias de carte, identifiant de profil). */
  messages: {
    available: (value: string) => string;
    taken: string;
    reserved: string;
    invalid: (detail: string) => string;
  };
  enabled?: boolean;
};

/**
 * Vérifie un identifiant public pendant la saisie : format local immédiat, puis disponibilité
 * côté serveur après une courte pause. `ready` est vrai si la valeur peut être enregistrée.
 */
export function useIdentifierAvailability(
  rawValue: string,
  { current, queryKey, check, messages, enabled = true }: Options,
) {
  const value = rawValue.trim().toLowerCase();
  const debounced = useDebouncedValue(value);
  const localProblem = value ? checkIdentifier(value) : null;
  const unchanged = !value || value === current;
  const shouldCheck =
    enabled && Boolean(debounced) && debounced !== current && !checkIdentifier(debounced);
  const availability = useQuery({
    queryKey: queryKey(debounced),
    queryFn: () => check(debounced),
    enabled: shouldCheck,
    staleTime: 10_000,
  });

  let status: IdentifierStatus = null;
  if (unchanged) status = null;
  else if (localProblem) {
    status = {
      tone: 'error',
      text:
        localProblem.reason === 'RESERVED'
          ? messages.reserved
          : messages.invalid(localProblem.message),
    };
  } else if (value !== debounced || availability.isFetching) {
    status = { tone: 'pending', text: 'Vérification de la disponibilité…' };
  } else if (availability.data?.available) {
    status = { tone: 'ok', text: messages.available(value) };
  } else if (availability.data) {
    const reason = availability.data.reason;
    status = {
      tone: 'error',
      text:
        reason === 'RESERVED'
          ? messages.reserved
          : reason === 'INVALID_FORMAT'
            ? messages.invalid('format non accepté.')
            : messages.taken,
    };
  }

  const ready =
    unchanged || (!localProblem && value === debounced && availability.data?.available === true);
  return { status, ready };
}
