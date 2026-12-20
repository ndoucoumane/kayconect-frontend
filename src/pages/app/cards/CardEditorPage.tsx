import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ExternalLink, Eye, MoreHorizontal, Palette, Send } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { FormProvider, useForm, useFormContext, useWatch } from 'react-hook-form';
import { Link, useBlocker, useLocation, useNavigate, useParams } from 'react-router';
import { PhoneFrame } from '@/components/shared/PhoneFrame';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { buttonVariants } from '@/components/ui/button-variants';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { DropdownMenu } from '@/components/ui/DropdownMenu';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { paths, routes } from '@/constants/routes';
import { availableActions } from '@/features/cards/card-actions';
import { CardPreviewContent } from '@/features/cards/components/CardPreviewContent';
import { CardStatusBadge } from '@/features/cards/components/CardStatusBadge';
import {
  useCardLifecycle,
  type LifecycleFeedback,
} from '@/features/cards/components/useCardLifecycle';
import {
  CardSection,
  ContactSection,
  IdentitySection,
  ResourcesSection,
  SocialSection,
} from '@/features/cards/editor/EditorSections';
import {
  cardEditorSchema,
  toEditorValues,
  toPreviewData,
  toProfileDetails,
  toSocialLinks,
  type CardEditorInput,
  type CardEditorValues,
} from '@/features/cards/editor/editor-form';
import { cardQuery, cardsListQuery, useCardAlias, useUpdateCard } from '@/features/cards/queries';
import { useAliasReady } from '@/features/cards/use-alias-ready';
import { cardDesignQuery } from '@/features/design/queries';
import {
  profileQuery,
  useChangeSlug,
  useProfileActivation,
  useSaveProfile,
} from '@/features/profiles/queries';
import { useSlugAvailability } from '@/features/profiles/use-slug-availability';
import { applyServerErrors } from '@/lib/form-errors';
import { toApiError } from '@/services/api/api-error';
import type { Card } from '@/types/card';
import type { Profile } from '@/types/profile';

const sections = [
  { id: 'carte', label: 'Carte' },
  { id: 'identite', label: 'Identité' },
  { id: 'coordonnees', label: 'Coordonnées' },
  { id: 'reseaux', label: 'Réseaux' },
  { id: 'ressources', label: 'Portfolio' },
];

/** Notification transmise par la page de création. */
export type EditorNotice = { notice?: string };

function Preview({ card, profile }: { card: Card; profile: Profile }) {
  const { control } = useFormContext<CardEditorInput, unknown, CardEditorValues>();
  const values = useWatch({ control }) as Partial<CardEditorInput>;
  // L'aperçu reprend le design de la carte (modèle par défaut tant qu'il n'est pas chargé).
  const design = useQuery(cardDesignQuery(card.id));
  return (
    <PhoneFrame label={`Aperçu de la carte « ${card.label} »`}>
      <CardPreviewContent data={toPreviewData(values, profile)} design={design.data?.design} />
    </PhoneFrame>
  );
}

function Editor({ card, profile, cards }: { card: Card; profile: Profile; cards: Card[] }) {
  const navigate = useNavigate();
  const location = useLocation();
  const initialNotice = (location.state as EditorNotice | null)?.notice;
  const [feedback, setFeedback] = useState<LifecycleFeedback | null>(
    initialNotice ? { tone: 'success', message: initialNotice } : null,
  );
  const [previewOpen, setPreviewOpen] = useState(false);
  const updateCard = useUpdateCard(card.id);
  const saveProfile = useSaveProfile(profile.id);
  const changeAlias = useCardAlias(card.id);
  const changeSlug = useChangeSlug(profile.id);
  const activation = useProfileActivation(profile.id);
  const [confirmDeactivate, setConfirmDeactivate] = useState(false);
  const lifecycle = useCardLifecycle((result) => {
    setFeedback(result);
    if (result.tone === 'success' && result.card && result.card.id !== card.id) {
      navigate(paths.editCard(result.card.id), {
        state: { notice: result.message } satisfies EditorNotice,
      });
    }
  });

  const readOnly = card.status === 'ARCHIVED';
  const defaults = useMemo(() => toEditorValues(card, profile), [card, profile]);
  const form = useForm<CardEditorInput, unknown, CardEditorValues>({
    resolver: zodResolver(cardEditorSchema),
    defaultValues: defaults,
    disabled: readOnly,
  });
  const {
    handleSubmit,
    reset,
    setError,
    control,
    formState: { isDirty, isSubmitting, errors },
  } = form;
  const alias = useWatch({ control, name: 'alias' });
  const aliasReady = useAliasReady(alias ?? '', card.alias);
  const slug = useWatch({ control, name: 'slug' });
  const slugReady = useSlugAvailability(slug ?? '', profile.slug).ready;
  const sharedWith = cards.filter(
    (item) => item.profileId === profile.id && item.id !== card.id && item.status !== 'ARCHIVED',
  ).length;

  // Avertit avant de quitter la page avec des modifications non enregistrées.
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty && !isSubmitting && currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (!isDirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [isDirty]);

  const onSubmit = handleSubmit(async (values) => {
    setFeedback(null);
    if (!aliasReady) {
      setError('alias', { message: 'Choisissez un alias disponible, ou laissez le champ vide.' });
      return;
    }
    if (!values.slug && profile.slug) {
      setError('slug', { message: 'L’identifiant du profil est obligatoire.' });
      return;
    }
    if (!slugReady) {
      setError('slug', { message: 'Choisissez un identifiant disponible.' });
      return;
    }
    try {
      await updateCard.mutateAsync({
        profileId: profile.id,
        label: values.label,
        headline: values.headline || undefined,
      });
      if ((values.alias || undefined) !== card.alias)
        await changeAlias.mutateAsync(values.alias || null);
      await saveProfile.mutateAsync({
        details: toProfileDetails(values, profile),
        socialLinks: toSocialLinks(values, profile),
      });
      if (values.slug && values.slug !== profile.slug) await changeSlug.mutateAsync(values.slug);
      reset(values);
      setFeedback({
        tone: 'success',
        message:
          card.status === 'ACTIVE'
            ? 'Modifications enregistrées : votre carte publique est à jour.'
            : 'Modifications enregistrées.',
      });
    } catch (error) {
      applyServerErrors(
        error,
        setError,
        {},
        {
          ALIAS_ALREADY_USED: 'alias',
          ALIAS_RESERVED: 'alias',
          ALIAS_INVALID: 'alias',
          SLUG_ALREADY_USED: 'slug',
          SLUG_RESERVED: 'slug',
          SLUG_INVALID: 'slug',
        },
      );
    }
  });

  const actions = availableActions(card);
  const primaryAction = actions.find(
    (item) => item.action === 'publish' || item.action === 'reactivate',
  );
  const secondaryActions = actions.filter((item) => item !== primaryAction);
  const canToggleProfile = !readOnly && !profile.organizationOwned;
  const menuItems = [
    ...secondaryActions.map((meta) => ({
      label: meta.label,
      tone:
        meta.action === 'archive' || meta.action === 'suspend'
          ? ('danger' as const)
          : ('default' as const),
      onSelect: () => lifecycle.run(card, meta),
    })),
    ...(canToggleProfile && profile.status === 'ACTIVE'
      ? [
          {
            label: 'Désactiver le profil',
            tone: 'danger' as const,
            onSelect: () => setConfirmDeactivate(true),
          },
        ]
      : []),
  ];

  const toggleProfile = (active: boolean) =>
    activation.mutate(active, {
      onSuccess: () => {
        setConfirmDeactivate(false);
        setFeedback({
          tone: 'success',
          message: active
            ? 'Profil réactivé : la carte peut de nouveau être publiée.'
            : 'Profil désactivé : il n’est plus affiché publiquement.',
        });
      },
      onError: (error) => {
        setConfirmDeactivate(false);
        setFeedback({ tone: 'danger', message: toApiError(error).message });
      },
    });
  const publicUrl = card.aliasUrl ?? card.permanentUrl;

  return (
    <FormProvider {...form}>
      <title>{`Modifier « ${card.label} » — ${brand.name}`}</title>
      <div className="flex flex-col gap-8">
        <Link
          to={routes.appCards}
          className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-steel-600 focus-ring hover:text-ink"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Mes cartes
        </Link>

        <header className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <Eyebrow>Modifier la carte</Eyebrow>
              <CardStatusBadge status={card.status} />
              {card.primary && <Badge tone="brand">Principale</Badge>}
            </div>
            <Heading as="h1" size="lg" className="truncate">
              {card.label}
            </Heading>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="xl:hidden"
              onClick={() => setPreviewOpen(true)}
            >
              <Eye aria-hidden="true" />
              Aperçu
            </Button>
            {!readOnly && !card.organizationId && (
              <ButtonLink to={paths.cardDesign(card.id)} variant="secondary" size="sm">
                <Palette aria-hidden="true" />
                Design Studio
              </ButtonLink>
            )}
            {card.status === 'ACTIVE' && (
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ variant: 'secondary', size: 'sm' })}
              >
                <ExternalLink aria-hidden="true" />
                Voir la carte
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
            )}
            {primaryAction && (
              <Button
                size="sm"
                variant="brand"
                disabled={isDirty || lifecycle.isPending}
                title={isDirty ? 'Enregistrez d’abord vos modifications.' : undefined}
                onClick={() => lifecycle.run(card, primaryAction)}
              >
                <Send aria-hidden="true" />
                {primaryAction.action === 'publish' ? 'Publier' : 'Réactiver'}
              </Button>
            )}
            {menuItems.length > 0 && (
              <DropdownMenu
                label="Plus d’actions pour cette carte"
                trigger={<MoreHorizontal aria-hidden="true" className="size-5" />}
                triggerClassName="border-line hover:bg-mist flex size-9 items-center justify-center rounded-lg border bg-white transition-colors"
                items={menuItems}
              />
            )}
          </div>
        </header>

        <div aria-live="polite" className="empty:hidden">
          {feedback && <Alert tone={feedback.tone}>{feedback.message}</Alert>}
        </div>
        {readOnly && (
          <Alert tone="info" title="Carte archivée">
            Une carte archivée ne peut plus être modifiée. Dupliquez-la pour repartir de son
            contenu.
          </Alert>
        )}
        {card.platformSuspendedAt && (
          <Alert tone="danger" title="Carte suspendue par KayConnect">
            Cette carte a été suspendue par l’administration. Contactez notre équipe pour en savoir
            plus.
          </Alert>
        )}
        {profile.status === 'INACTIVE' && (
          <Alert tone="warning" title="Profil désactivé">
            Ce profil n’est pas affiché publiquement : la carte ne peut pas être publiée tant qu’il
            reste désactivé.
            {canToggleProfile && (
              <Button
                size="sm"
                variant="secondary"
                className="mt-3"
                disabled={activation.isPending}
                onClick={() => toggleProfile(true)}
              >
                Réactiver le profil
              </Button>
            )}
          </Alert>
        )}
        {profile.organizationOwned && (
          <Alert tone="info" title="Profil géré par votre entreprise">
            Certaines informations peuvent être gérées par votre organisation.
          </Alert>
        )}
        {sharedWith > 0 && (
          <Alert tone="info">
            Ce profil est aussi affiché par {sharedWith} autre{sharedWith > 1 ? 's' : ''} carte
            {sharedWith > 1 ? 's' : ''} : vos modifications du profil s’appliqueront partout.
          </Alert>
        )}

        <div className="grid grid-cols-1 gap-10 xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* Colonne principale. La section « Portfolio et ressources » (enregistrée immédiatement, avec ses
              propres formulaires) est hors du formulaire de l'éditeur : pas de formulaires imbriqués. */}
          <div className="flex min-w-0 flex-col gap-6">
            <nav aria-label="Sections du formulaire" className="flex gap-1 overflow-x-auto pb-1">
              {sections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  className="rounded-full px-3.5 py-1.5 text-sm font-semibold whitespace-nowrap text-steel-600 focus-ring transition-colors hover:bg-white hover:text-ink"
                >
                  {section.label}
                </a>
              ))}
            </nav>
            {errors.root?.server && <Alert tone="danger">{errors.root.server.message}</Alert>}
            <form
              id="editeur-carte"
              onSubmit={onSubmit}
              noValidate
              className="flex min-w-0 flex-col"
            >
              <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-6">
                <legend className="sr-only">Informations de la carte</legend>
                <CardSection card={card} />
                <IdentitySection profile={profile} />
                <ContactSection />
                <SocialSection />
              </fieldset>
            </form>
            <ResourcesSection profile={profile} disabled={readOnly} />

            {!readOnly && (
              <div className="sticky bottom-4 z-20">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-white px-5 py-3.5 shadow-float">
                  <p className="text-sm text-steel-600" aria-live="polite">
                    {isDirty
                      ? 'Modifications non enregistrées.'
                      : 'Toutes les modifications sont enregistrées.'}
                  </p>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={!isDirty || isSubmitting}
                      onClick={() => reset(defaults)}
                    >
                      Annuler
                    </Button>
                    <Button
                      type="submit"
                      form="editeur-carte"
                      size="sm"
                      loading={isSubmitting}
                      disabled={!isDirty}
                    >
                      Enregistrer
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <aside aria-label="Aperçu en direct" className="hidden xl:block">
            <div className="sticky top-24 flex flex-col gap-3">
              <p className="text-center text-sm font-semibold text-steel-600">Aperçu en direct</p>
              <Preview card={card} profile={profile} />
              <p className="text-center text-xs text-steel-600">
                Seules les informations visibles apparaissent.
              </p>
            </div>
          </aside>
        </div>
      </div>

      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Aperçu de la carte"
        size="sm"
      >
        <Preview card={card} profile={profile} />
      </Dialog>
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        onConfirm={() => blocker.proceed?.()}
        tone="danger"
        title="Quitter sans enregistrer ?"
        description="Vos modifications de la carte et du profil seront perdues."
        confirmLabel="Quitter sans enregistrer"
        cancelLabel="Rester sur la page"
      />
      <ConfirmDialog
        open={confirmDeactivate}
        onClose={() => setConfirmDeactivate(false)}
        onConfirm={() => toggleProfile(false)}
        tone="danger"
        pending={activation.isPending}
        title="Désactiver ce profil ?"
        description={
          sharedWith > 0
            ? `Le profil est conservé mais n’est plus affiché publiquement, ni sur cette carte ni sur les ${sharedWith + 1} cartes qui l’utilisent. Vous pourrez le réactiver à tout moment.`
            : 'Le profil est conservé mais n’est plus affiché publiquement. Vous pourrez le réactiver à tout moment.'
        }
        confirmLabel="Désactiver le profil"
      />
      {lifecycle.dialog}
    </FormProvider>
  );
}

/** Édition d'une carte et du profil qu'elle affiche, avec aperçu en direct. */
export function CardEditorPage() {
  const { cardId = '' } = useParams();
  const card = useQuery(cardQuery(cardId));
  const profile = useQuery({
    ...profileQuery(card.data?.profileId ?? ''),
    enabled: Boolean(card.data),
  });
  const cards = useQuery(cardsListQuery());

  if (card.isError || profile.isError) {
    const notFound = toApiError(card.error ?? profile.error).status === 404;
    return (
      <ErrorState
        title={notFound ? 'Carte introuvable' : 'La carte n’a pas pu être chargée'}
        description={
          notFound ? 'Elle a peut-être été supprimée, ou elle ne vous appartient pas.' : undefined
        }
        onRetry={
          notFound ? undefined : () => void (card.isError ? card.refetch() : profile.refetch())
        }
      />
    );
  }
  if (!card.data || !profile.data) {
    return (
      <div aria-busy="true" className="flex flex-col gap-6">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }
  // La clé réinitialise le formulaire lorsqu'on passe d'une carte à une autre (ex. après duplication).
  return (
    <Editor
      key={card.data.id}
      card={card.data}
      profile={profile.data}
      cards={cards.data?.content ?? []}
    />
  );
}
