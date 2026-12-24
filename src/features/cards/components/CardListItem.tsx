import {
  ExternalLink,
  MoreHorizontal,
  Palette,
  PencilLine,
  QrCode,
  ShieldAlert,
  Star,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/button-variants';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { paths } from '@/constants/routes';
import { formatLongDate } from '@/lib/format';
import type { Card } from '@/types/card';
import type { Profile } from '@/types/profile';
import { availableActions, type CardActionMeta } from '../card-actions';
import { CardStatusBadge } from './CardStatusBadge';
import { CardThumbnail } from './CardThumbnail';

type CardListItemProps = {
  card: Card;
  profile?: Pick<Profile, 'firstName' | 'lastName' | 'jobTitle' | 'companyName'> | undefined;
  onAction: (card: Card, action: CardActionMeta) => void;
  busy?: boolean;
};

/** Carte dans la liste « Mes cartes » : aperçu, statut, lien et actions disponibles. */
export function CardListItem({ card, profile, onAction, busy }: CardListItemProps) {
  const archived = card.status === 'ARCHIVED';
  const publicUrl = card.aliasUrl ?? card.permanentUrl;
  const dateLine =
    archived && card.archivedAt
      ? `Archivée le ${formatLongDate(card.archivedAt)}`
      : card.publishedAt
        ? `Publiée le ${formatLongDate(card.publishedAt)}`
        : `Créée le ${formatLongDate(card.createdAt)}`;

  return (
    <article
      aria-labelledby={`carte-${card.id}`}
      aria-busy={busy || undefined}
      className="flex h-full flex-col rounded-2xl border border-line bg-white"
    >
      <div className="flex justify-center rounded-t-2xl bg-mist px-6 pt-6 pb-5">
        <CardThumbnail
          card={card}
          profile={profile as Profile | undefined}
          className="w-full max-w-[300px]"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <CardStatusBadge status={card.status} />
          {card.primary && (
            <Badge tone="brand" className="gap-1">
              <Star aria-hidden="true" className="size-3" />
              Principale
            </Badge>
          )}
          {card.platformSuspendedAt && (
            <Badge tone="danger" className="gap-1">
              <ShieldAlert aria-hidden="true" className="size-3" />
              Suspendue par ElysCard
            </Badge>
          )}
        </div>
        <div className="min-w-0">
          <h2
            id={`carte-${card.id}`}
            className="truncate text-[1.0625rem] font-bold tracking-[-0.01em] text-ink"
          >
            {card.label}
          </h2>
          {card.headline && <p className="truncate text-sm text-steel-600">{card.headline}</p>}
        </div>
        {!archived && (
          <p className="truncate text-sm text-steel-600">{publicUrl.replace(/^https?:\/\//, '')}</p>
        )}
        <p className="text-sm text-steel-600">{dateLine}</p>

        <div className="mt-auto flex items-center gap-2 border-t border-line pt-4">
          {!archived && (
            <ButtonLink to={paths.editCard(card.id)} variant="secondary" size="sm">
              <PencilLine aria-hidden="true" />
              Modifier
            </ButtonLink>
          )}
          {!archived && !card.organizationId && (
            <ButtonLink
              to={paths.cardDesign(card.id)}
              variant="ghost"
              size="sm"
              aria-label={`Personnaliser le design de « ${card.label} »`}
            >
              <Palette aria-hidden="true" />
            </ButtonLink>
          )}
          {!archived && (
            <ButtonLink
              to={paths.cardQrCode(card.id)}
              variant="ghost"
              size="sm"
              aria-label={`QR Code de « ${card.label} »`}
            >
              <QrCode aria-hidden="true" />
            </ButtonLink>
          )}
          {card.status === 'ACTIVE' && (
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Voir la carte publique « ${card.label} » (nouvel onglet)`}
              className={buttonVariants({ variant: 'ghost', size: 'sm' })}
            >
              <ExternalLink aria-hidden="true" />
            </a>
          )}
          <div className="ml-auto">
            <DropdownMenu
              label={`Plus d’actions pour « ${card.label} »`}
              side="top"
              trigger={<MoreHorizontal aria-hidden="true" className="size-5" />}
              triggerClassName="text-steel-600 hover:bg-mist hover:text-ink flex size-9 items-center justify-center rounded-lg transition-colors"
              items={availableActions(card).map((meta) => ({
                label: meta.label,
                tone: meta.action === 'archive' || meta.action === 'suspend' ? 'danger' : 'default',
                onSelect: () => onAction(card, meta),
              }))}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
