import { Info } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { ErrorState } from '@/components/ui/StatePanel';
import { TextLink } from '@/components/ui/TextLink';
import { routes } from '@/constants/routes';
import { toApiError } from '@/services/api/api-error';
import { HISTORY_LIMITED } from '../compare-periods';

/** Comparaison absente : l'offre ne couvre pas la période précédente. */
export function ComparisonLimitNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <p className="flex items-start gap-2 text-sm text-steel-600">
      <Info aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span>
        Évolutions non affichées. {message}{' '}
        <TextLink to={routes.appSubscription}>Voir les offres</TextLink>
      </span>
    </p>
  );
}

/** Échec du chargement des indicateurs ; une période hors offre n'est pas une panne à réessayer. */
export function AnalyticsError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  const apiError = toApiError(error);
  if (apiError.code === HISTORY_LIMITED) {
    return (
      <Alert
        tone="info"
        title="Période non incluse dans votre offre"
        action={
          <TextLink to={routes.appSubscription} arrow>
            Voir les offres
          </TextLink>
        }
      >
        {apiError.message}
      </Alert>
    );
  }
  return <ErrorState title="Les statistiques n’ont pas pu être chargées" onRetry={onRetry} />;
}
