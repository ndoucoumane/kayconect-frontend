import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Eye, Gem, RotateCcw, Sparkles } from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link, useBlocker, useParams } from 'react-router';
import { PhoneFrame } from '@/components/shared/PhoneFrame';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { Dialog } from '@/components/ui/Dialog';
import { FormField } from '@/components/ui/FormField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { paths, routes } from '@/constants/routes';
import { CardPreviewContent } from '@/features/cards/components/CardPreviewContent';
import { CardStatusBadge } from '@/features/cards/components/CardStatusBadge';
import { profileToPreviewData } from '@/features/cards/preview-data';
import { cardQuery } from '@/features/cards/queries';
import { ColorField } from '@/features/design/components/ColorField';
import { ReadabilityPanel } from '@/features/design/components/ReadabilityPanel';
import { SectionsManager } from '@/features/design/components/SectionsManager';
import { TemplatePicker } from '@/features/design/components/TemplatePicker';
import {
  diffOverrides,
  fullOverrides,
  readabilityAdvice,
  readabilityIssues,
  switchTheme,
} from '@/features/design/design-logic';
import { fontOptions } from '@/features/design/fonts';
import {
  cardDesignQuery,
  templatesQuery,
  useResetCardDesign,
  useSaveCardDesign,
} from '@/features/design/queries';
import { profileQuery } from '@/features/profiles/queries';
import { toApiError } from '@/services/api/api-error';
import type { Card } from '@/types/card';
import type { CardDesign, DesignColors, DesignConfig, DesignTemplate } from '@/types/design';
import type { Profile } from '@/types/profile';

function Panel({ title, children, id }: { title: string; children: ReactNode; id: string }) {
  return (
    <section
      aria-labelledby={id}
      className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5"
    >
      <h2 id={id} className="text-sm font-bold tracking-[0.12em] text-ink uppercase">
        {title}
      </h2>
      {children}
    </section>
  );
}

const themeOptions = [
  { value: 'LIGHT' as const, label: 'Clair' },
  { value: 'DARK' as const, label: 'Sombre' },
];
const backgroundOptions = [
  { value: 'SOLID' as const, label: 'Uni' },
  { value: 'GRADIENT' as const, label: 'Dégradé' },
];
const scaleOptions = [
  { value: 'SMALL' as const, label: 'Petit' },
  { value: 'MEDIUM' as const, label: 'Moyen' },
  { value: 'LARGE' as const, label: 'Grand' },
];
const shapeOptions = [
  { value: 'SQUARE' as const, label: 'Carré' },
  { value: 'ROUNDED' as const, label: 'Arrondi' },
  { value: 'PILL' as const, label: 'Pilule' },
];
const styleOptions = [
  { value: 'FILLED' as const, label: 'Plein' },
  { value: 'OUTLINE' as const, label: 'Contour' },
  { value: 'SOFT' as const, label: 'Doux' },
];
const layoutOptions = [
  { value: 'CLASSIC' as const, label: 'Classique' },
  { value: 'CENTERED' as const, label: 'Centrée' },
  { value: 'BANNER' as const, label: 'Bannière' },
];

type StudioState = { templateKey: string; design: DesignConfig; upgrade: boolean };

type Feedback = { tone: 'success' | 'danger'; message: string } | null;

/** Offre personnelle qui inclut les modèles premium. */
const premiumPlanCode = 'PRO';

// Brouillon conservé le temps de changer d'offre : le studio le reprend au retour sur la carte.
const draftKey = (cardId: string) => `elyscard.design-draft.${cardId}`;

function readDraft(cardId: string, templates: DesignTemplate[]): StudioState | null {
  try {
    const raw = window.sessionStorage.getItem(draftKey(cardId));
    const draft = raw ? (JSON.parse(raw) as StudioState) : null;
    return draft && templates.some((item) => item.key === draft.templateKey) ? draft : null;
  } catch {
    return null;
  }
}

function writeDraft(cardId: string, state: StudioState | null) {
  try {
    if (state) window.sessionStorage.setItem(draftKey(cardId), JSON.stringify(state));
    else window.sessionStorage.removeItem(draftKey(cardId));
  } catch {
    // Stockage indisponible (navigation privée) : le brouillon n'est simplement pas conservé.
  }
}

function Studio({
  card,
  profile,
  saved,
  templates,
  feedback,
  setFeedback,
}: {
  card: Card;
  profile: Profile;
  saved: CardDesign;
  templates: DesignTemplate[];
  /** Conservé par la page : le studio est remonté après chaque enregistrement. */
  feedback: Feedback;
  setFeedback: (feedback: Feedback) => void;
}) {
  const initial = useMemo<StudioState>(
    () => ({ templateKey: saved.templateKey, design: saved.design, upgrade: false }),
    [saved],
  );
  const [draft] = useState(() => readDraft(card.id, templates));
  const [state, setState] = useState<StudioState>(draft ?? initial);
  const leavingForUpgrade = useRef(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const save = useSaveCardDesign(card.id);
  const reset = useResetCardDesign(card.id);

  const { design } = state;
  const template = templates.find((item) => item.key === state.templateKey);
  const issues = readabilityIssues(design);
  const dirty = JSON.stringify(state) !== JSON.stringify(initial);
  const readOnly = card.status === 'ARCHIVED' || saved.managedByOrganization;
  const premiumLocked = template?.accessible === false;
  const canSave = dirty && !readOnly && issues.length === 0 && !premiumLocked && !save.isPending;

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      dirty &&
      !save.isPending &&
      !leavingForUpgrade.current &&
      currentLocation.pathname !== nextLocation.pathname,
  );
  useEffect(() => {
    if (draft)
      setFeedback({
        tone: 'success',
        message: 'Votre design en cours a été restauré. Enregistrez-le une fois l’offre activée.',
      });
  }, [draft, setFeedback]);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const update = (patch: Partial<DesignConfig>) =>
    setState((current) => ({ ...current, design: { ...current.design, ...patch } }));
  const setColor = (key: keyof DesignColors) => (value: string) =>
    setState((current) => ({
      ...current,
      design: { ...current.design, colors: { ...current.design.colors, [key]: value } },
    }));

  function chooseTemplate(key: string) {
    const next = templates.find((item) => item.key === key);
    if (!next) return;
    // Changer de modèle repart de sa configuration (les personnalisations précédentes sont remplacées).
    setState({ templateKey: key, design: structuredClone(next.design), upgrade: false });
    setFeedback(null);
  }

  async function handleSave() {
    if (!template) return;
    setFeedback(null);
    // Même modèle épinglé sur une ancienne version : on fixe tout le design pour un résultat exact.
    const pinnedOlder =
      state.templateKey === saved.templateKey && saved.upgradeAvailable && !state.upgrade;
    const overrides = pinnedOlder ? fullOverrides(design) : diffOverrides(template.design, design);
    try {
      await save.mutateAsync({
        templateKey: state.templateKey,
        overrides,
        upgradeToLatest: state.upgrade,
      });
      writeDraft(card.id, null);
      setFeedback({
        tone: 'success',
        message:
          card.status === 'ACTIVE'
            ? 'Design enregistré : votre carte publique utilise désormais cette apparence.'
            : 'Design enregistré. Il s’appliquera dès la publication de la carte.',
      });
    } catch (error) {
      setFeedback({ tone: 'danger', message: toApiError(error).message });
    }
  }

  function discardChanges() {
    writeDraft(card.id, null);
    setState(initial);
  }

  const upgradeLink = (props: { size?: 'sm'; fullWidth?: boolean }) => (
    <ButtonLink
      to={`${routes.appSubscription}?offre=${premiumPlanCode}`}
      onClick={() => {
        leavingForUpgrade.current = true;
        writeDraft(card.id, state);
      }}
      {...props}
    >
      <Gem aria-hidden="true" />
      Passer à l’offre Pro
    </ButtonLink>
  );

  const previewData = profileToPreviewData(profile, card);
  const preview = (
    <PhoneFrame label={`Aperçu du design de « ${card.label} »`}>
      <CardPreviewContent data={previewData} design={design} />
    </PhoneFrame>
  );

  return (
    <div className="flex flex-col gap-8">
      <title>{`Design Studio — ${card.label} — ${brand.name}`}</title>
      <Link
        to={paths.editCard(card.id)}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-steel-600 focus-ring hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Retour à la carte
      </Link>
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <Eyebrow>Design Studio</Eyebrow>
            <CardStatusBadge status={card.status} />
          </div>
          <Heading as="h1" size="lg" className="truncate">
            {card.label}
          </Heading>
          <p className="text-fg-muted">
            Personnalisez l’apparence de votre carte : l’aperçu se met à jour instantanément.
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="xl:hidden"
          onClick={() => setPreviewOpen(true)}
        >
          <Eye aria-hidden="true" />
          Aperçu
        </Button>
      </header>

      <div aria-live="polite" className="empty:hidden">
        {feedback && <Alert tone={feedback.tone}>{feedback.message}</Alert>}
      </div>
      {saved.managedByOrganization && (
        <Alert tone="info" title="Design géré par votre organisation">
          L’apparence des cartes d’entreprise est définie par votre organisation.
        </Alert>
      )}
      {card.status === 'ARCHIVED' && (
        <Alert tone="info" title="Carte archivée">
          Une carte archivée ne peut plus être modifiée.
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_300px] xl:grid-cols-[300px_minmax(0,1fr)_280px]">
        {/* Zone gauche : apparence */}
        <fieldset disabled={readOnly} className="flex min-w-0 flex-col gap-6">
          <legend className="sr-only">Apparence de la carte</legend>
          <Panel title="Modèle" id="studio-modele">
            <TemplatePicker
              templates={templates}
              value={state.templateKey}
              onChange={chooseTemplate}
              disabled={readOnly}
            />
            {template?.description && (
              <p className="text-sm text-steel-600">{template.description}</p>
            )}
            {premiumLocked && (
              <Alert tone="warning" title="Modèle premium">
                <p>
                  Vous pouvez l’essayer librement ; l’enregistrer nécessite une offre qui inclut les
                  modèles premium. Votre design est conservé pendant le changement d’offre.
                </p>
                {!readOnly && <div className="mt-3">{upgradeLink({ size: 'sm' })}</div>}
              </Alert>
            )}
          </Panel>

          <Panel title="Couleurs" id="studio-couleurs">
            <SegmentedControl
              label="Thème"
              options={themeOptions}
              value={design.theme}
              onChange={(theme) =>
                setState((current) => ({ ...current, design: switchTheme(current.design, theme) }))
              }
              size="sm"
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <ColorField
                label="Couleur principale"
                hint="Boutons, icônes, bandeau."
                value={design.colors.primary}
                onChange={setColor('primary')}
              />
              <ColorField
                label="Couleur secondaire"
                hint="Dégradé de la bannière."
                value={design.colors.secondary}
                onChange={setColor('secondary')}
              />
            </div>
            <SegmentedControl
              label="Type de fond"
              options={backgroundOptions}
              value={design.background.type}
              onChange={(type) =>
                update({
                  background:
                    type === 'SOLID'
                      ? {
                          type: 'SOLID',
                          color:
                            design.background.type === 'SOLID'
                              ? design.background.color
                              : design.background.gradientFrom,
                        }
                      : {
                          type: 'GRADIENT',
                          gradientFrom:
                            design.background.type === 'SOLID'
                              ? design.background.color
                              : design.background.gradientFrom,
                          gradientTo: design.colors.surface,
                          gradientAngle: 160,
                        },
                })
              }
              size="sm"
            />
            {design.background.type === 'SOLID' ? (
              <ColorField
                label="Fond de la page"
                value={design.background.color}
                onChange={(color) =>
                  update({
                    background: { type: 'SOLID', color },
                    colors: { ...design.colors, background: color },
                  })
                }
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
                <ColorField
                  label="Début du dégradé"
                  value={design.background.gradientFrom}
                  onChange={(gradientFrom) =>
                    design.background.type === 'GRADIENT' &&
                    update({
                      background: { ...design.background, gradientFrom },
                      colors: { ...design.colors, background: gradientFrom },
                    })
                  }
                />
                <ColorField
                  label="Fin du dégradé"
                  value={design.background.gradientTo}
                  onChange={(gradientTo) =>
                    design.background.type === 'GRADIENT' &&
                    update({ background: { ...design.background, gradientTo } })
                  }
                />
                <FormField label={`Orientation : ${design.background.gradientAngle}°`}>
                  {(field) => (
                    <input
                      {...field}
                      type="range"
                      min={0}
                      max={359}
                      step={5}
                      value={
                        design.background.type === 'GRADIENT' ? design.background.gradientAngle : 0
                      }
                      onChange={(event) =>
                        design.background.type === 'GRADIENT' &&
                        update({
                          background: {
                            ...design.background,
                            gradientAngle: Number(event.target.value),
                          },
                        })
                      }
                      className="w-full accent-brand-600"
                    />
                  )}
                </FormField>
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-1">
              <ColorField
                label="Blocs"
                hint="Fond des coordonnées, liens et documents."
                value={design.colors.surface}
                onChange={setColor('surface')}
              />
              <ColorField label="Texte" value={design.colors.text} onChange={setColor('text')} />
              <ColorField
                label="Texte secondaire"
                value={design.colors.mutedText}
                onChange={setColor('mutedText')}
              />
            </div>
          </Panel>

          <Panel title="Typographie" id="studio-typographie">
            <FormField label="Police des titres">
              {(field) => (
                <Select
                  {...field}
                  value={design.typography.headingFont}
                  onChange={(event) =>
                    update({
                      typography: {
                        ...design.typography,
                        headingFont: event.target
                          .value as DesignConfig['typography']['headingFont'],
                      },
                    })
                  }
                >
                  {fontOptions.map((font) => (
                    <option key={font.value} value={font.value}>
                      {font.label}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <FormField label="Police du texte">
              {(field) => (
                <Select
                  {...field}
                  value={design.typography.bodyFont}
                  onChange={(event) =>
                    update({
                      typography: {
                        ...design.typography,
                        bodyFont: event.target.value as DesignConfig['typography']['bodyFont'],
                      },
                    })
                  }
                >
                  {fontOptions.map((font) => (
                    <option key={font.value} value={font.value}>
                      {font.label}
                    </option>
                  ))}
                </Select>
              )}
            </FormField>
            <SegmentedControl
              label="Taille du texte"
              options={scaleOptions}
              value={design.typography.scale}
              onChange={(scale) => update({ typography: { ...design.typography, scale } })}
              size="sm"
            />
          </Panel>

          <Panel title="Boutons et disposition" id="studio-boutons">
            <SegmentedControl
              label="Forme des boutons"
              options={shapeOptions}
              value={design.buttons.shape}
              onChange={(shape) => update({ buttons: { ...design.buttons, shape } })}
              size="sm"
            />
            <SegmentedControl
              label="Style des boutons"
              options={styleOptions}
              value={design.buttons.style}
              onChange={(style) => update({ buttons: { ...design.buttons, style } })}
              size="sm"
            />
            <SegmentedControl
              label="Disposition"
              options={layoutOptions}
              value={design.layout}
              onChange={(layout) => update({ layout })}
              size="sm"
            />
          </Panel>
        </fieldset>

        {/* Zone centrale : aperçu en direct */}
        <aside aria-label="Aperçu en direct" className="hidden xl:block">
          <div className="sticky top-24 flex flex-col gap-3">
            <p className="text-center text-sm font-semibold text-steel-600">Aperçu en direct</p>
            {preview}
          </div>
        </aside>

        {/* Zone droite : contenu et publication */}
        <div className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-start-1 xl:col-start-3">
          <Panel title="Sections" id="studio-sections">
            <p className="-mt-2 text-sm text-steel-600">
              Choisissez les sections affichées et leur ordre.
            </p>
            <SectionsManager
              sections={design.sections}
              onChange={(sections) => update({ sections })}
              disabled={readOnly}
            />
          </Panel>
          <Panel title="Lisibilité" id="studio-lisibilite">
            <ReadabilityPanel issues={issues} advice={readabilityAdvice(design)} />
          </Panel>
          <Panel title="Publication" id="studio-publication">
            <dl className="text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-steel-600">Modèle</dt>
                <dd className="font-semibold text-ink">
                  {template?.name ?? state.templateKey}
                  {state.templateKey === saved.templateKey &&
                    ` · v${state.upgrade ? template?.latestVersion : saved.templateVersion}`}
                </dd>
              </div>
              <div className="mt-1.5 flex justify-between gap-3">
                <dt className="text-steel-600">État</dt>
                <dd className="font-semibold text-ink">
                  {dirty
                    ? 'Modifications en cours'
                    : saved.customized
                      ? 'Personnalisé'
                      : 'Modèle par défaut'}
                </dd>
              </div>
            </dl>
            {saved.upgradeAvailable &&
              state.templateKey === saved.templateKey &&
              !readOnly &&
              !state.upgrade && (
                <Alert tone="info" title="Nouvelle version du modèle">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="mt-1"
                    onClick={() =>
                      setState((current) => ({
                        ...current,
                        upgrade: true,
                        design: structuredClone(template?.design ?? current.design),
                      }))
                    }
                  >
                    <Sparkles aria-hidden="true" />
                    Passer à la dernière version
                  </Button>
                </Alert>
              )}
            {premiumLocked && !readOnly ? (
              upgradeLink({ fullWidth: true })
            ) : (
              <Button onClick={handleSave} loading={save.isPending} disabled={!canSave} fullWidth>
                Enregistrer le design
              </Button>
            )}
            {dirty && !readOnly && (
              <Button variant="ghost" size="sm" onClick={discardChanges} disabled={save.isPending}>
                Annuler les modifications
              </Button>
            )}
            {saved.customized && !readOnly && (
              <Button variant="ghost" size="sm" onClick={() => setConfirmReset(true)}>
                <RotateCcw aria-hidden="true" />
                Revenir au modèle par défaut
              </Button>
            )}
            {!dirty && <Badge className="self-center">Aucune modification</Badge>}
          </Panel>
        </div>
      </div>

      {dirty && !readOnly && (
        // Barre d'enregistrement mobile/tablette : le panneau « Publication » est loin en bas de page.
        <div className="sticky bottom-4 z-20 lg:hidden">
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-white px-4 py-3 shadow-float">
            <p className="text-sm text-steel-600">
              {issues.length > 0
                ? 'Lisibilité insuffisante.'
                : premiumLocked
                  ? 'Modèle premium non inclus.'
                  : 'Modifications non enregistrées.'}
            </p>
            {premiumLocked ? (
              upgradeLink({ size: 'sm' })
            ) : (
              <Button size="sm" onClick={handleSave} loading={save.isPending} disabled={!canSave}>
                Enregistrer
              </Button>
            )}
          </div>
        </div>
      )}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Aperçu du design"
        size="sm"
      >
        {preview}
      </Dialog>
      <ConfirmDialog
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        onConfirm={() =>
          reset.mutate(undefined, {
            onSuccess: () => {
              setConfirmReset(false);
              setFeedback({
                tone: 'success',
                message: 'La carte utilise de nouveau le modèle par défaut.',
              });
            },
            onError: (error) => {
              setConfirmReset(false);
              setFeedback({ tone: 'danger', message: toApiError(error).message });
            },
          })
        }
        pending={reset.isPending}
        tone="danger"
        title="Revenir au modèle par défaut ?"
        description="Le modèle choisi et toutes vos personnalisations seront abandonnés."
        confirmLabel="Revenir au modèle par défaut"
      />
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        onClose={() => blocker.reset?.()}
        onConfirm={() => {
          writeDraft(card.id, null);
          blocker.proceed?.();
        }}
        tone="danger"
        title="Quitter sans enregistrer ?"
        description="Vos modifications du design seront perdues."
        confirmLabel="Quitter sans enregistrer"
        cancelLabel="Rester sur la page"
      />
    </div>
  );
}

/** Design Studio : personnalisation visuelle d'une carte avec aperçu en direct. */
export function DesignStudioPage() {
  const { cardId = '' } = useParams();
  const card = useQuery(cardQuery(cardId));
  const profile = useQuery({
    ...profileQuery(card.data?.profileId ?? ''),
    enabled: Boolean(card.data),
  });
  const design = useQuery(cardDesignQuery(cardId));
  const templates = useQuery(templatesQuery());
  const [feedback, setFeedback] = useState<Feedback>(null);

  const failed = [card, profile, design, templates].find((query) => query.isError);
  if (failed) {
    const notFound = toApiError(failed.error).status === 404;
    return (
      <ErrorState
        title={notFound ? 'Carte introuvable' : 'Le Design Studio n’a pas pu être chargé'}
        description={
          notFound ? 'Elle a peut-être été supprimée, ou elle ne vous appartient pas.' : undefined
        }
        onRetry={notFound ? undefined : () => void failed.refetch()}
      />
    );
  }
  if (!card.data || !profile.data || !design.data || !templates.data) {
    return (
      <div aria-busy="true" className="grid gap-6 xl:grid-cols-[300px_minmax(0,1fr)_280px]">
        <Skeleton className="h-[36rem] rounded-2xl" />
        <Skeleton className="hidden h-[36rem] rounded-2xl xl:block" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    );
  }
  // La clé réinitialise le studio après un enregistrement ou une réinitialisation (nouvel état de référence).
  return (
    <Studio
      key={`${design.data.templateKey}-${design.dataUpdatedAt}`}
      card={card.data}
      profile={profile.data}
      saved={design.data}
      templates={templates.data}
      feedback={feedback}
      setFeedback={setFeedback}
    />
  );
}
