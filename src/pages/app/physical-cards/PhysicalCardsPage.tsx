import { useQuery } from '@tanstack/react-query';
import { ChevronRight, Nfc, Package, ShoppingBag } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { isDemoMode } from '@/features/auth/api';
import { cardsListQuery } from '@/features/cards/queries';
import { PhysicalCard as PhysicalCardVisual } from '@/features/marketing/components/PhysicalCard';
import { NfcAssociationDialog } from '@/features/physical-cards/components/NfcAssociationDialog';
import {
  chipStatusMeta,
  fulfillmentLabels,
  materialLabels,
  orderStatusMeta,
  physicalCardStatusMeta,
  technologyLabels,
} from '@/features/physical-cards/labels';
import {
  cardOrdersQuery,
  nfcChipsQuery,
  physicalCardsQuery,
  useDeactivateChip,
} from '@/features/physical-cards/queries';
import { formatPrice } from '@/features/pricing/plan-offer';
import { formatLongDate } from '@/lib/format';
import { normalizeUid } from '@/lib/web-nfc';
import { toApiError } from '@/services/api/api-error';
import type { NfcChip } from '@/types/physical-card';

function Panel({
  id,
  title,
  description,
  action,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h2 id={id} className="text-title-sm text-ink">
            {title}
          </h2>
          {description && <p className="text-sm text-fg-muted">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Orders() {
  const orders = useQuery(cardOrdersQuery());
  if (orders.isError)
    return (
      <ErrorState
        title="Vos commandes n’ont pas pu être chargées"
        onRetry={() => void orders.refetch()}
      />
    );
  if (!orders.data) return <Skeleton className="h-24 rounded-xl" />;
  if (orders.data.content.length === 0)
    return <p className="text-sm text-steel-600">Aucune commande pour le moment.</p>;
  return (
    <ul className="flex flex-col divide-y divide-line">
      {orders.data.content.map((order) => (
        <li key={order.id}>
          <Link
            to={routes.appCardOrder(order.id)}
            className="flex flex-wrap items-center gap-3 rounded-lg py-3.5 focus-ring hover:bg-mist sm:px-2"
          >
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-ink">Commande {order.reference}</span>
              <span className="block text-sm text-steel-600">
                {formatLongDate(order.createdAt)} · {fulfillmentLabels[order.fulfillment]} ·{' '}
                {formatPrice(order.totalAmount, order.currency)}
              </span>
            </span>
            <Badge tone={orderStatusMeta[order.status].tone}>
              {orderStatusMeta[order.status].label}
            </Badge>
            <ChevronRight aria-hidden="true" className="size-4 text-steel-400" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Copies({ cardLabel }: { cardLabel: (id?: string) => string }) {
  const copies = useQuery(physicalCardsQuery());
  if (copies.isError)
    return (
      <ErrorState
        title="Vos cartes physiques n’ont pas pu être chargées"
        onRetry={() => void copies.refetch()}
      />
    );
  if (!copies.data) return <Skeleton className="h-20 rounded-xl" />;
  if (copies.data.content.length === 0)
    return (
      <p className="text-sm text-steel-600">
        Les exemplaires apparaissent ici après le règlement de votre commande.
      </p>
    );
  return (
    <ul className="flex flex-col divide-y divide-line">
      {copies.data.content.map((card) => (
        <li key={card.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
          <span className="min-w-0 flex-1">
            <code className="block font-bold text-ink">{card.serialNumber}</code>
            <span className="block text-steel-600">
              {materialLabels[card.material]} · {technologyLabels[card.technology]} ·{' '}
              {cardLabel(card.digitalCardId)}
            </span>
          </span>
          <Badge tone={physicalCardStatusMeta[card.status].tone}>
            {physicalCardStatusMeta[card.status].label}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

function DeactivateChipDialog({
  chip,
  onClose,
  onDone,
}: {
  chip: NfcChip;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const deactivate = useDeactivateChip();
  const [reason, setReason] = useState('');
  const [error, setError] = useState<string | null>(null);
  return (
    <Dialog
      open
      onClose={onClose}
      title="Désactiver cette puce ?"
      description="En cas de perte, de vol ou de dommage. La puce déjà écrite ouvre toujours l’adresse de votre carte : pour la rendre inaccessible, suspendez la carte numérique."
      size="sm"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Annuler
          </Button>
          <Button
            variant="danger"
            loading={deactivate.isPending}
            onClick={() =>
              deactivate.mutate(
                { chipId: chip.id, reason: reason.trim() || undefined },
                {
                  onSuccess: () => {
                    onDone('Puce désactivée.');
                    onClose();
                  },
                  onError: (failure) => setError(toApiError(failure).message),
                },
              )
            }
          >
            Désactiver
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {error && <Alert tone="danger">{error}</Alert>}
        <FormField label="Motif" optional>
          {(field) => (
            <Input
              {...field}
              value={reason}
              maxLength={300}
              placeholder="Perte, vol, puce endommagée…"
              onChange={(event) => setReason(event.target.value)}
            />
          )}
        </FormField>
      </div>
    </Dialog>
  );
}

function Chips({
  cardLabel,
  onNotice,
}: {
  cardLabel: (id?: string) => string;
  onNotice: (message: string) => void;
}) {
  const chips = useQuery(nfcChipsQuery());
  const [target, setTarget] = useState<NfcChip | null>(null);
  if (chips.isError)
    return (
      <ErrorState
        title="Vos puces n’ont pas pu être chargées"
        onRetry={() => void chips.refetch()}
      />
    );
  if (!chips.data) return <Skeleton className="h-20 rounded-xl" />;
  if (chips.data.content.length === 0)
    return <p className="text-sm text-steel-600">Aucune puce associée pour le moment.</p>;
  return (
    <>
      <ul className="flex flex-col divide-y divide-line">
        {chips.data.content.map((chip) => (
          <li key={chip.id} className="flex flex-wrap items-center gap-3 py-3 text-sm">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
              <Nfc aria-hidden="true" className="size-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-ink">{cardLabel(chip.digitalCardId)}</span>
              <span className="block font-mono text-xs text-steel-600">
                {chip.model} · {normalizeUid(chip.uid)}
              </span>
            </span>
            <Badge tone={chipStatusMeta[chip.status].tone}>
              {chipStatusMeta[chip.status].label}
            </Badge>
            {chip.status === 'ACTIVE' && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={`Désactiver la puce ${normalizeUid(chip.uid)}`}
                onClick={() => setTarget(chip)}
              >
                Désactiver
              </Button>
            )}
          </li>
        ))}
      </ul>
      {target && (
        <DeactivateChipDialog chip={target} onClose={() => setTarget(null)} onDone={onNotice} />
      )}
    </>
  );
}

/** Cartes physiques : commandes, exemplaires reçus et puces NFC. */
export function PhysicalCardsPage() {
  const cards = useQuery(cardsListQuery());
  const [notice, setNotice] = useState<string | null>(null);
  const [associating, setAssociating] = useState(false);
  const usable = (cards.data?.content ?? []).filter((card) => card.status !== 'ARCHIVED');
  const cardLabel = (id?: string) =>
    cards.data?.content.find((card) => card.id === id)?.label ?? 'Carte numérique';

  return (
    <div className="flex flex-col gap-8">
      <title>{`Cartes physiques — ${brand.name}`}</title>
      <header className="grid items-center gap-6 rounded-2xl surface-night p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_260px]">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Eyebrow>Cartes physiques</Eyebrow>
            {isDemoMode && <Badge tone="warning">Démonstration</Badge>}
          </div>
          <Heading as="h1" size="lg">
            Votre carte, aussi en main propre
          </Heading>
          <p className="max-w-xl text-fg-muted">
            Une carte PVC, Premium ou Métal qui ouvre votre carte numérique par QR Code ou NFC. Elle
            porte un lien permanent : vos mises à jour ne demandent jamais de réimpression.
          </p>
          <ButtonLink to={routes.appOrderCards} variant="inverse" className="mt-2 w-fit">
            <ShoppingBag aria-hidden="true" />
            Commander des cartes
          </ButtonLink>
        </div>
        <PhysicalCardVisual className="mx-auto hidden w-full max-w-[260px] rotate-[-4deg] lg:flex" />
      </header>

      {notice && <Alert tone="success">{notice}</Alert>}

      <Panel id="commandes" title="Mes commandes" description="Suivi, règlement et factures.">
        <Orders />
      </Panel>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <Panel
          id="exemplaires"
          title="Mes cartes physiques"
          description="Exemplaires produits et la carte numérique qu’ils ouvrent."
        >
          <Copies cardLabel={cardLabel} />
        </Panel>
        <Panel
          id="puces"
          title="Puces NFC"
          description="Associez une puce (autocollant, porte-clés…) à une carte numérique."
          action={
            <Button
              variant="secondary"
              size="sm"
              disabled={usable.length === 0}
              onClick={() => setAssociating(true)}
            >
              <Package aria-hidden="true" />
              Associer une puce
            </Button>
          }
        >
          <Chips cardLabel={cardLabel} onNotice={setNotice} />
        </Panel>
      </div>

      {associating && (
        <NfcAssociationDialog
          open
          cards={usable}
          onClose={() => setAssociating(false)}
          onAssociated={setNotice}
        />
      )}
    </div>
  );
}
