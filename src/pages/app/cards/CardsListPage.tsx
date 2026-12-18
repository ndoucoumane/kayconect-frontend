import { useQuery } from '@tanstack/react-query';
import { IdCard, SquarePlus } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/Button';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Skeleton } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { cardStatusMeta } from '@/features/cards/card-status';
import { CardListItem } from '@/features/cards/components/CardListItem';
import { AssignedCards } from '@/features/organizations/components/AssignedCards';
import {
  useCardLifecycle,
  type LifecycleFeedback,
} from '@/features/cards/components/useCardLifecycle';
import { cardsListQuery } from '@/features/cards/queries';
import { profilesListQuery } from '@/features/profiles/queries';
import type { CardStatus } from '@/types/card';

type Filter = 'ALL' | CardStatus;
const filterOrder: CardStatus[] = ['ACTIVE', 'DRAFT', 'SUSPENDED', 'ARCHIVED'];
const filterLabels: Record<CardStatus, string> = {
  ACTIVE: 'Actives',
  DRAFT: 'Brouillons',
  SUSPENDED: 'Suspendues',
  ARCHIVED: 'Archivées',
};

export function CardsListPage() {
  const cards = useQuery(cardsListQuery());
  const profiles = useQuery(profilesListQuery());
  const [filter, setFilter] = useState<Filter>('ALL');
  const [feedback, setFeedback] = useState<LifecycleFeedback | null>(null);
  const lifecycle = useCardLifecycle(setFeedback);

  // Ordre du serveur (principale d'abord, puis par création), cartes archivées reléguées en fin de liste.
  const all = useMemo(() => {
    const content = cards.data?.content ?? [];
    return [
      ...content.filter((card) => card.status !== 'ARCHIVED'),
      ...content.filter((card) => card.status === 'ARCHIVED'),
    ];
  }, [cards.data]);
  const visible = filter === 'ALL' ? all : all.filter((card) => card.status === filter);
  const profileById = new Map(
    (profiles.data?.content ?? []).map((profile) => [profile.id, profile]),
  );
  const options = [
    { value: 'ALL' as Filter, label: `Toutes (${all.length})` },
    ...filterOrder
      .map((status) => ({ status, count: all.filter((card) => card.status === status).length }))
      .filter(({ count }) => count > 0)
      .map(({ status, count }) => ({
        value: status as Filter,
        label: `${filterLabels[status]} (${count})`,
      })),
  ];

  return (
    <div className="flex flex-col gap-8">
      <title>{`Mes cartes — ${brand.name}`}</title>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-3">
          <Eyebrow>Mes cartes</Eyebrow>
          <Heading as="h1" size="lg">
            Vos cartes de visite
          </Heading>
          <p className="text-fg-muted">
            Modifiez, partagez et gérez le statut de chacune de vos cartes.
          </p>
        </div>
        <ButtonLink to={routes.appNewCard}>
          <SquarePlus aria-hidden="true" />
          Créer une carte
        </ButtonLink>
      </header>

      <div aria-live="polite">
        {feedback && (
          <Alert
            tone={feedback.tone}
            title={feedback.tone === 'success' ? 'C’est fait' : 'Action impossible'}
          >
            {feedback.message}
          </Alert>
        )}
      </div>

      {cards.isPending ? (
        <div aria-busy="true" className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className="h-96 rounded-2xl" />
          ))}
        </div>
      ) : cards.isError ? (
        <ErrorState
          title="Vos cartes n’ont pas pu être chargées"
          onRetry={() => void cards.refetch()}
        />
      ) : all.length === 0 ? (
        <EmptyState
          icon={<IdCard />}
          title="Vous n’avez pas encore de carte"
          description="Créez votre première carte : vous obtiendrez un lien et un QR Code à partager."
          action={
            <ButtonLink to={routes.appNewCard}>
              <SquarePlus aria-hidden="true" />
              Créer ma carte
            </ButtonLink>
          }
          className="bg-white"
        />
      ) : (
        <>
          <SegmentedControl
            label="Filtrer par statut"
            options={options}
            value={filter}
            onChange={setFilter}
            size="sm"
            className="self-start"
          />
          {visible.length === 0 ? (
            <EmptyState
              icon={<IdCard />}
              title={`Aucune carte ${filter === 'ALL' ? '' : cardStatusMeta[filter].label.toLowerCase()}`}
              description="Choisissez un autre filtre pour voir vos autres cartes."
              className="bg-white"
            />
          ) : (
            <ul className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
              {visible.map((card) => (
                <li key={card.id} className="min-w-0">
                  <CardListItem
                    card={card}
                    profile={profileById.get(card.profileId)}
                    onAction={(target, meta) => {
                      setFeedback(null);
                      lifecycle.run(target, meta);
                    }}
                    busy={lifecycle.isPending}
                  />
                </li>
              ))}
            </ul>
          )}
        </>
      )}
      <AssignedCards />
      {lifecycle.dialog}
    </div>
  );
}
