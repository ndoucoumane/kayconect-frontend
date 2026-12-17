import { Star } from 'lucide-react';
import { TextLink } from '@/components/ui/TextLink';
import { routes } from '@/constants/routes';
import { cardStatusMeta } from '@/features/cards/card-status';
import { CardStatusBadge } from '@/features/cards/components/CardStatusBadge';
import type { Card, CardStatus } from '@/types/card';

const order: CardStatus[] = ['ACTIVE', 'DRAFT', 'SUSPENDED', 'ARCHIVED'];

/** Résumé de toutes les cartes : décompte par statut et liste courte. */
export function CardsOverview({ cards }: { cards: Card[] }) {
  const counts = order
    .map((status) => ({ status, count: cards.filter((card) => card.status === status).length }))
    .filter((item) => item.count > 0);

  return (
    <section
      aria-labelledby="mes-cartes-titre"
      className="flex flex-col rounded-2xl border border-line bg-white p-5 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="mes-cartes-titre" className="text-title-sm text-ink">
          Mes cartes
        </h2>
        <span className="text-sm text-steel-600">
          {cards.length} carte{cards.length > 1 ? 's' : ''}
        </span>
      </div>
      <p className="mt-1 text-sm text-steel-600">
        {counts
          .map(
            ({ status, count }) =>
              `${count} ${cardStatusMeta[status].label.toLowerCase()}${count > 1 ? 's' : ''}`,
          )
          .join(' · ')}
      </p>
      <ul className="mt-4 flex flex-col">
        {cards.slice(0, 4).map((card) => (
          <li
            key={card.id}
            className="flex items-center justify-between gap-4 border-t border-line py-3.5"
          >
            <span className="min-w-0">
              <span className="flex items-center gap-1.5 truncate font-semibold text-ink">
                {card.label}
                {card.primary && (
                  <Star
                    aria-label="Carte principale"
                    className="size-3.5 shrink-0 text-brand-600"
                  />
                )}
              </span>
              {card.headline && (
                <span className="block truncate text-sm text-steel-600">{card.headline}</span>
              )}
            </span>
            <CardStatusBadge status={card.status} />
          </li>
        ))}
      </ul>
      <TextLink to={routes.appCards} arrow className="mt-auto w-fit pt-3">
        Gérer mes cartes
      </TextLink>
    </section>
  );
}
