import { Check, Copy, Star } from 'lucide-react';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Spinner';
import { Eyebrow } from '@/components/ui/Typography';
import { cardStatusMeta } from '@/features/cards/card-status';
import { CardStatusBadge } from '@/features/cards/components/CardStatusBadge';
import { CardThumbnail } from '@/features/cards/components/CardThumbnail';
import { useTransientMessage } from '@/hooks/use-transient-message';
import { formatLongDate } from '@/lib/format';
import { copyText } from '@/lib/share';
import type { Card } from '@/types/card';
import type { Profile } from '@/types/profile';

type FeaturedCardPanelProps = {
  card: Card;
  profile?: Profile | undefined;
  profileLoading?: boolean;
};

/** Carte principale : aperçu, statut, lien permanent et dates clés. */
export function FeaturedCardPanel({ card, profile, profileLoading }: FeaturedCardPanelProps) {
  const [feedback, showFeedback] = useTransientMessage();
  const publicUrl = card.aliasUrl ?? card.permanentUrl;

  async function copyLink() {
    showFeedback(
      (await copyText(publicUrl)) ? 'Lien copié' : 'Copie impossible : sélectionnez le lien.',
    );
  }

  return (
    <section
      aria-labelledby="carte-principale-titre"
      className="grid gap-7 rounded-2xl border border-line bg-white p-5 sm:p-7 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] md:items-center"
    >
      {profileLoading ? (
        <Skeleton className="aspect-[1.586] w-full rounded-xl" />
      ) : (
        <CardThumbnail card={card} profile={profile} className="w-full max-w-[340px]" />
      )}

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <Eyebrow>{card.primary ? 'Carte principale' : 'Carte mise en avant'}</Eyebrow>
          {card.primary && (
            <Badge tone="brand" className="gap-1">
              <Star aria-hidden="true" className="size-3" />
              Principale
            </Badge>
          )}
          <CardStatusBadge status={card.status} />
        </div>
        <div>
          <h2 id="carte-principale-titre" className="text-title-md text-ink">
            {card.label}
          </h2>
          {card.headline && <p className="mt-1 text-steel-600">{card.headline}</p>}
        </div>

        <div className="flex flex-col gap-2">
          <p id="lien-carte" className="text-sm font-semibold text-steel-600">
            Lien permanent de votre carte
          </p>
          <div className="flex min-w-0 items-center gap-2 rounded-lg border border-line bg-mist py-1.5 pr-1.5 pl-3.5">
            <span
              aria-describedby="lien-carte"
              className="min-w-0 flex-1 truncate text-sm font-medium text-ink"
            >
              {publicUrl}
            </span>
            <button
              type="button"
              onClick={copyLink}
              className="flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-line bg-white px-3 text-sm font-semibold text-ink focus-ring transition-colors hover:border-line-strong"
            >
              {feedback === 'Lien copié' ? (
                <Check aria-hidden="true" className="size-4 text-success-600" />
              ) : (
                <Copy aria-hidden="true" className="size-4" />
              )}
              Copier
            </button>
          </div>
          <p aria-live="polite" className="min-h-5 text-sm font-medium text-success-700">
            {feedback}
          </p>
        </div>

        <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-steel-600">
          {card.publishedAt && (
            <div>
              <dt className="inline">Publiée le </dt>
              <dd className="inline font-semibold text-ink">{formatLongDate(card.publishedAt)}</dd>
            </div>
          )}
          <div>
            <dt className="inline">Modifiée le </dt>
            <dd className="inline font-semibold text-ink">{formatLongDate(card.updatedAt)}</dd>
          </div>
        </dl>

        {card.status !== 'ACTIVE' && (
          <Alert tone={card.status === 'DRAFT' ? 'info' : 'warning'}>
            {cardStatusMeta[card.status].description}
            {card.status === 'DRAFT' && ' Publiez-la pour la partager.'}
          </Alert>
        )}
      </div>
    </section>
  );
}
