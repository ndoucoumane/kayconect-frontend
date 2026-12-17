import type { BadgeTone } from '@/components/ui/Badge';
import type { Card, CardStatus } from '@/types/card';

export const cardStatusMeta: Record<
  CardStatus,
  { label: string; tone: BadgeTone; description: string }
> = {
  DRAFT: {
    label: 'Brouillon',
    tone: 'neutral',
    description: 'En préparation, pas encore visible.',
  },
  ACTIVE: { label: 'Active', tone: 'success', description: 'Visible par vos contacts.' },
  SUSPENDED: {
    label: 'Suspendue',
    tone: 'warning',
    description: 'Temporairement inaccessible ; vous pouvez la réactiver.',
  },
  ARCHIVED: { label: 'Archivée', tone: 'muted', description: 'Définitivement désactivée.' },
};

/** Carte mise en avant : la carte principale, sinon la plus récente non archivée. */
export function pickFeaturedCard(cards: Card[]): Card | undefined {
  return cards.find((card) => card.primary) ?? cards.find((card) => card.status !== 'ARCHIVED');
}

/** Une carte a des statistiques si elle a déjà été publiée. */
export const hasBeenPublished = (card: Card) => Boolean(card.publishedAt);
