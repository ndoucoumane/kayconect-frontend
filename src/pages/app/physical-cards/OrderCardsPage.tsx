import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, IdCard, Minus, Nfc, Plus, QrCode, Store, Truck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { Input } from '@/components/ui/Input';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Spinner';
import { EmptyState, ErrorState } from '@/components/ui/StatePanel';
import { Textarea } from '@/components/ui/Textarea';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { isDemoMode } from '@/features/auth/api';
import { useAuth } from '@/features/auth/session/use-auth';
import { cardsListQuery } from '@/features/cards/queries';
import { materialLabels, technologyLabels } from '@/features/physical-cards/labels';
import {
  includedCardsQuery,
  usePlaceIncludedOrder,
  usePlaceOrder,
} from '@/features/physical-cards/queries';
import { formatPrice } from '@/features/pricing/plan-offer';
import { cardProductsQuery, deliveryZonesQuery } from '@/features/pricing/queries';
import { cn } from '@/lib/cn';
import { toApiError } from '@/services/api/api-error';
import type { Card } from '@/types/card';
import type { CardProduct } from '@/types/pricing';
import type { CardOrder, Fulfillment } from '@/types/physical-card';

const MAX_QUANTITY = 100;

type Line = { quantity: number; digitalCardId: string; printedName: string; printedTitle: string };

/** Téléphone au format international (E.164), espaces, points et tirets tolérés à la saisie. */
const normalizePhone = (value: string) => value.trim().replace(/[\s.-]/g, '');
const isE164 = (value: string) => /^\+[1-9]\d{6,14}$/.test(value);

function QuantityStepper({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <div role="group" aria-label={label} className="ml-auto flex items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        aria-label={`Retirer une ${label.toLowerCase()}`}
        disabled={value === 0}
        onClick={() => onChange(Math.max(0, value - 1))}
        className="size-9 px-0"
      >
        <Minus aria-hidden="true" />
      </Button>
      <output aria-live="polite" className="w-8 text-center font-bold text-ink">
        {value}
      </output>
      <Button
        variant="secondary"
        size="sm"
        aria-label={`Ajouter une ${label.toLowerCase()}`}
        disabled={value >= MAX_QUANTITY}
        onClick={() => onChange(Math.min(MAX_QUANTITY, value + 1))}
        className="size-9 px-0"
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  );
}

function ProductOption({
  product,
  line,
  cards,
  includedBy,
  onChange,
}: {
  product: CardProduct;
  line: Line | undefined;
  cards: Card[];
  /** Carte incluse dans une offre : exemplaire unique et offert (nom de l'offre). */
  includedBy?: string | undefined;
  onChange: (line: Line | undefined) => void;
}) {
  const quantity = line?.quantity ?? 0;
  const Icon = product.technology === 'NFC' ? Nfc : QrCode;
  const defaultCard = cards.find((card) => card.primary) ?? cards[0];

  return (
    <li
      className={cn(
        'flex flex-col gap-4 rounded-2xl border bg-white p-5 transition-colors',
        quantity > 0 ? 'border-brand-600 ring-2 ring-brand-600/10' : 'border-line',
        !product.inStock && 'bg-mist',
      )}
    >
      <div className="flex flex-wrap items-start gap-4">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        {/* Largeur minimale : sur mobile, la quantité passe sous la description. */}
        <div className="min-w-[12rem] flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-bold text-ink">{product.name}</h3>
            <Badge>{materialLabels[product.material]}</Badge>
            <Badge tone="brand">{technologyLabels[product.technology]}</Badge>
          </div>
          {product.description && (
            <p className="mt-1 text-sm text-steel-600">{product.description}</p>
          )}
          {includedBy ? (
            <p className="mt-2 font-extrabold text-ink">
              Offerte{' '}
              <span className="text-sm font-medium text-steel-600">
                avec votre offre {includedBy}
              </span>
            </p>
          ) : (
            <p className="mt-2 font-extrabold text-ink">
              {formatPrice(product.unitPrice, product.currency)}{' '}
              <span className="text-sm font-medium text-steel-600">l’unité, TTC</span>
            </p>
          )}
        </div>
        {includedBy ? (
          <Badge tone="success" className="ml-auto">
            1 carte incluse
          </Badge>
        ) : product.inStock ? (
          <QuantityStepper
            label={product.name}
            value={quantity}
            onChange={(value) =>
              onChange(
                value === 0
                  ? undefined
                  : {
                      quantity: value,
                      digitalCardId: line?.digitalCardId ?? defaultCard?.id ?? '',
                      printedName: line?.printedName ?? '',
                      printedTitle: line?.printedTitle ?? '',
                    },
              )
            }
          />
        ) : (
          <Badge tone="muted" className="ml-auto">
            Bientôt disponible
          </Badge>
        )}
      </div>

      {line && (
        <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-3">
          <FormField label="Carte numérique liée" className="sm:col-span-3">
            {(field) => (
              <Select
                {...field}
                value={line.digitalCardId}
                onChange={(event) => onChange({ ...line, digitalCardId: event.target.value })}
              >
                {cards.map((card) => (
                  <option key={card.id} value={card.id}>
                    {card.label}
                  </option>
                ))}
              </Select>
            )}
          </FormField>
          <FormField label="Nom imprimé" optional hint="Par défaut, celui de la carte numérique.">
            {(field) => (
              <Input
                {...field}
                value={line.printedName}
                maxLength={100}
                onChange={(event) => onChange({ ...line, printedName: event.target.value })}
              />
            )}
          </FormField>
          <FormField label="Fonction imprimée" optional className="sm:col-span-2">
            {(field) => (
              <Input
                {...field}
                value={line.printedTitle}
                maxLength={100}
                onChange={(event) => onChange({ ...line, printedTitle: event.target.value })}
              />
            )}
          </FormField>
        </div>
      )}
    </li>
  );
}

/** Commande de cartes physiques : supports, cartes numériques liées, remise et récapitulatif. */
export function OrderCardsPage() {
  const navigate = useNavigate();
  const { account } = useAuth();
  const products = useQuery(cardProductsQuery());
  const zones = useQuery(deliveryZonesQuery());
  const cardsQuery = useQuery(cardsListQuery());
  const includedCards = useQuery(includedCardsQuery());
  const place = usePlaceOrder();
  const placeIncluded = usePlaceIncludedOrder();
  const [searchParams] = useSearchParams();
  const grantId = searchParams.get('incluse');
  // Carte incluse dans une offre : un seul support, offert, livraison comprise.
  const grant = includedCards.data?.find((item) => item.id === grantId);

  const [lines, setLines] = useState<Record<string, Line>>({});
  const [fulfillment, setFulfillment] = useState<Fulfillment>('DELIVERY');
  const [zoneCode, setZoneCode] = useState('');
  const [recipientName, setRecipientName] = useState(
    account ? `${account.firstName} ${account.lastName}`.trim() : '',
  );
  const [recipientPhone, setRecipientPhone] = useState(account?.phone ?? '');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);

  const cards = (cardsQuery.data?.content ?? []).filter((card) => card.status !== 'ARCHIVED');
  const zoneList = zones.data ?? [];
  const zone = zoneList.find((item) => item.code === (zoneCode || zoneList[0]?.code));
  const catalog = grant
    ? [products.data?.find((product) => product.code === grant.product.code) ?? grant.product]
    : (products.data ?? []);
  const defaultCardId = (cards.find((card) => card.primary) ?? cards[0])?.id ?? '';
  const lineOf = (code: string): Line | undefined =>
    lines[code] ??
    (grant?.product.code === code
      ? { quantity: 1, digitalCardId: defaultCardId, printedName: '', printedTitle: '' }
      : undefined);
  const selected = catalog.flatMap((product) => {
    const line = lineOf(product.code);
    return line ? [{ product, line }] : [];
  });
  const itemsAmount = grant
    ? 0
    : selected.reduce((sum, { product, line }) => sum + product.unitPrice * line.quantity, 0);
  // Pas de frais de livraison tant qu'aucune carte n'est choisie ; offerte avec une carte incluse.
  const deliveryFee =
    !grant && fulfillment === 'DELIVERY' && selected.length > 0 ? (zone?.fee ?? 0) : 0;
  const total = itemsAmount + deliveryFee;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setServerError(null);
    const phone = normalizePhone(recipientPhone);
    const found: Record<string, string> = {};
    if (selected.length === 0) found.items = 'Choisissez au moins une carte.';
    if (!recipientName.trim()) found.recipientName = 'Indiquez le nom du destinataire.';
    if (!isE164(phone)) {
      found.recipientPhone =
        'Saisissez le numéro au format international, par exemple +221 77 123 45 67.';
    }
    if (fulfillment === 'DELIVERY' && !addressLine.trim()) {
      found.addressLine = 'Indiquez l’adresse de livraison.';
    }
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const delivery = {
      fulfillment,
      deliveryZoneCode: fulfillment === 'DELIVERY' ? zone?.code : undefined,
      recipientName: recipientName.trim(),
      recipientPhone: phone,
      addressLine: fulfillment === 'DELIVERY' ? addressLine.trim() : undefined,
      city: fulfillment === 'DELIVERY' ? city.trim() || undefined : undefined,
      countryCode: 'SN',
      deliveryNotes: notes.trim() || undefined,
    };
    const placed = {
      onSuccess: (order: CardOrder) =>
        navigate(routes.appCardOrder(order.id), { state: { placed: true } }),
      onError: (failure: unknown) => setServerError(toApiError(failure).message),
    };
    if (grant) {
      const [{ line }] = selected as [(typeof selected)[number]];
      placeIncluded.mutate(
        {
          grantId: grant.id,
          input: {
            ...delivery,
            digitalCardId: line.digitalCardId,
            printedName: line.printedName.trim() || undefined,
            printedTitle: line.printedTitle.trim() || undefined,
          },
        },
        placed,
      );
      return;
    }
    place.mutate(
      {
        items: selected.map(({ product, line }) => ({
          productCode: product.code,
          quantity: line.quantity,
          digitalCardId: line.digitalCardId,
          printedName: line.printedName.trim() || undefined,
          printedTitle: line.printedTitle.trim() || undefined,
        })),
        ...delivery,
      },
      placed,
    );
  };

  const loading = products.isPending || cardsQuery.isPending || zones.isPending;
  const failed = products.isError || cardsQuery.isError || zones.isError;

  return (
    <div className="flex flex-col gap-8">
      <title>{`Commander des cartes — ${brand.name}`}</title>
      <Link
        to={routes.appPhysicalCards}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-steel-600 focus-ring hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Cartes physiques
      </Link>
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Eyebrow>Cartes physiques</Eyebrow>
          {isDemoMode && <Badge tone="warning">Démonstration</Badge>}
        </div>
        <Heading as="h1" size="lg">
          {grant ? 'Commander votre carte incluse' : 'Commander des cartes'}
        </Heading>
        <p className="max-w-2xl text-fg-muted">
          {grant
            ? `Incluse dans votre offre ${grant.planName} : la carte et sa livraison sont offertes. Elle part en fabrication dès la commande.`
            : 'Chaque carte porte le lien permanent de votre carte numérique : la modifier ne demande jamais de réimpression. Réglée d’avance, la commande est fabriquée dès la confirmation du paiement.'}
        </p>
      </header>

      {!grant &&
        (includedCards.data ?? []).map((included) => (
          <Alert key={included.id} tone="info" title="Votre carte NFC vous attend">
            <p>
              Votre offre {included.planName} inclut une {included.product.name}, offerte et livrée
              gratuitement.
            </p>
            <ButtonLink
              to={`${routes.appOrderCards}?incluse=${encodeURIComponent(included.id)}`}
              size="sm"
              className="mt-3"
            >
              <Nfc aria-hidden="true" />
              Commander ma carte offerte
            </ButtonLink>
          </Alert>
        ))}
      {grantId && !grant && includedCards.isSuccess && (
        <Alert tone="warning">
          Cette carte incluse a déjà été commandée : retrouvez-la dans vos commandes.
        </Alert>
      )}

      {failed ? (
        <ErrorState
          title="Le catalogue n’a pas pu être chargé"
          onRetry={() => {
            void products.refetch();
            void zones.refetch();
            void cardsQuery.refetch();
          }}
        />
      ) : loading ? (
        <Skeleton className="h-96 rounded-2xl" />
      ) : cards.length === 0 ? (
        <EmptyState
          icon={<IdCard />}
          title="Créez d’abord votre carte numérique"
          description="Une carte physique porte le lien et le QR Code d’une de vos cartes numériques."
          action={<ButtonLink to={routes.appNewCard}>Créer une carte</ButtonLink>}
          className="bg-white"
        />
      ) : (
        <form
          onSubmit={submit}
          noValidate
          className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]"
        >
          <div className="flex min-w-0 flex-col gap-8">
            <section aria-labelledby="supports" className="flex flex-col gap-4">
              <h2 id="supports" className="text-title-sm text-ink">
                1. Vos cartes
              </h2>
              {errors.items && (
                <p role="alert" className="text-sm font-semibold text-danger-700">
                  {errors.items}
                </p>
              )}
              <ul className="flex flex-col gap-3">
                {catalog.map((product) => (
                  <ProductOption
                    key={product.code}
                    product={product}
                    line={lineOf(product.code)}
                    cards={cards}
                    includedBy={grant?.planName}
                    onChange={(line) =>
                      setLines((current) => {
                        const next = { ...current };
                        if (line) next[product.code] = line;
                        else delete next[product.code];
                        return next;
                      })
                    }
                  />
                ))}
              </ul>
            </section>

            <section
              aria-labelledby="remise"
              className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-7"
            >
              <h2 id="remise" className="text-title-sm text-ink">
                2. Livraison ou retrait
              </h2>
              <SegmentedControl
                label="Mode de remise"
                options={[
                  { value: 'DELIVERY', label: 'Livraison' },
                  { value: 'PICKUP', label: 'Retrait gratuit' },
                ]}
                value={fulfillment}
                onChange={setFulfillment}
                size="sm"
              />
              {fulfillment === 'PICKUP' && (
                <p className="flex items-start gap-2 text-sm text-steel-600">
                  <Store aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-brand-600" />
                  Retrait sans frais au point ElysCard : l’adresse vous est communiquée quand la
                  commande est prête.
                </p>
              )}
              <div className="grid gap-5 sm:grid-cols-2">
                {fulfillment === 'DELIVERY' && (
                  <FormField label="Zone de livraison" className="sm:col-span-2">
                    {(field) => (
                      <Select
                        {...field}
                        value={zone?.code ?? ''}
                        onChange={(event) => setZoneCode(event.target.value)}
                      >
                        {zoneList.map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.name} — {grant ? 'offerte' : formatPrice(item.fee, item.currency)}
                          </option>
                        ))}
                      </Select>
                    )}
                  </FormField>
                )}
                <FormField label="Destinataire" required error={errors.recipientName}>
                  {(field) => (
                    <Input
                      {...field}
                      value={recipientName}
                      maxLength={200}
                      autoComplete="name"
                      onChange={(event) => setRecipientName(event.target.value)}
                    />
                  )}
                </FormField>
                <FormField label="Téléphone" required error={errors.recipientPhone}>
                  {(field) => (
                    <Input
                      {...field}
                      value={recipientPhone}
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+221 77 123 45 67"
                      onChange={(event) => setRecipientPhone(event.target.value)}
                    />
                  )}
                </FormField>
                {fulfillment === 'DELIVERY' && (
                  <>
                    <FormField
                      label="Adresse"
                      required
                      error={errors.addressLine}
                      className="sm:col-span-2"
                    >
                      {(field) => (
                        <Input
                          {...field}
                          value={addressLine}
                          maxLength={300}
                          autoComplete="street-address"
                          placeholder="Quartier, rue, immeuble"
                          onChange={(event) => setAddressLine(event.target.value)}
                        />
                      )}
                    </FormField>
                    <FormField label="Ville" optional>
                      {(field) => (
                        <Input
                          {...field}
                          value={city}
                          maxLength={100}
                          autoComplete="address-level2"
                          onChange={(event) => setCity(event.target.value)}
                        />
                      )}
                    </FormField>
                  </>
                )}
                <FormField label="Indications" optional className="sm:col-span-2">
                  {(field) => (
                    <Textarea
                      {...field}
                      value={notes}
                      maxLength={500}
                      rows={3}
                      placeholder="Repère, horaires de passage…"
                      onChange={(event) => setNotes(event.target.value)}
                    />
                  )}
                </FormField>
              </div>
            </section>
          </div>

          <aside
            aria-labelledby="recapitulatif"
            className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5 sm:p-6 lg:sticky lg:top-24"
          >
            <h2 id="recapitulatif" className="text-title-sm text-ink">
              Récapitulatif
            </h2>
            {selected.length === 0 ? (
              <p className="text-sm text-steel-600">Aucune carte choisie pour le moment.</p>
            ) : (
              <ul className="flex flex-col gap-2 text-sm">
                {selected.map(({ product, line }) => (
                  <li key={product.code} className="flex justify-between gap-3">
                    <span className="text-ink">
                      {line.quantity} × {product.name}
                    </span>
                    <span className="font-semibold whitespace-nowrap text-ink">
                      {grant
                        ? 'Offerte'
                        : formatPrice(product.unitPrice * line.quantity, product.currency)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            {selected.length > 0 && (
              <p className="flex justify-between gap-3 border-t border-line pt-3 text-sm">
                <span className="flex items-center gap-1.5 text-steel-600">
                  <Truck aria-hidden="true" className="size-4" />
                  {fulfillment === 'DELIVERY' ? `Livraison ${zone?.name ?? ''}` : 'Retrait'}
                </span>
                <span className="font-semibold text-ink">
                  {deliveryFee > 0 ? formatPrice(deliveryFee) : 'Gratuit'}
                </span>
              </p>
            )}
            <p className="flex items-baseline justify-between gap-3 border-t border-line pt-3">
              <span className="font-bold text-ink">Total TTC</span>
              <span className="text-[1.5rem] font-extrabold tracking-[-0.02em] text-ink">
                {formatPrice(total)}
              </span>
            </p>
            {serverError && <Alert tone="danger">{serverError}</Alert>}
            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={place.isPending || placeIncluded.isPending}
            >
              {grant ? 'Commander ma carte offerte' : 'Commander'}
            </Button>
            <p className="text-xs leading-relaxed text-steel-600">
              {grant
                ? 'Rien à régler : votre carte part en fabrication dès la commande.'
                : 'Vous recevrez une référence et les consignes de règlement (virement ou mobile money), valables 7 jours.'}
            </p>
          </aside>
        </form>
      )}
    </div>
  );
}
