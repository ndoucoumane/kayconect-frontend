import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Check, Copy, Download, Info, Share2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { FormField } from '@/components/ui/FormField';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { Eyebrow, Heading } from '@/components/ui/Typography';
import { brand } from '@/constants/brand';
import { paths } from '@/constants/routes';
import { hasBeenPublished } from '@/features/cards/card-status';
import { CardStatusBadge } from '@/features/cards/components/CardStatusBadge';
import { cardQuery } from '@/features/cards/queries';
import { ColorField } from '@/features/design/components/ColorField';
import { qrService } from '@/features/qr/api';
import { QrImage } from '@/features/qr/components/QrImage';
import { QrScanStats } from '@/features/qr/components/QrScanStats';
import { qrQuery, useUpdateQr } from '@/features/qr/queries';
import { qrColorProblem } from '@/features/qr/qr-render';
import { useTransientMessage } from '@/hooks/use-transient-message';
import { saveBlob } from '@/lib/download';
import { copyText, shareOrCopy } from '@/lib/share';
import { toApiError } from '@/services/api/api-error';
import type { Card } from '@/types/card';
import { DEFAULT_QR_SETTINGS, type QrCode, type QrFormat, type QrSettings } from '@/types/qr';

const sizes = [
  { value: 512, label: '512 px — écran, réseaux sociaux' },
  { value: 1024, label: '1 024 px — usage courant' },
  { value: 2048, label: '2 048 px — affiche, grand format' },
];

const correctionOptions = [
  { value: 'L' as const, label: 'L' },
  { value: 'M' as const, label: 'M' },
  { value: 'Q' as const, label: 'Q' },
  { value: 'H' as const, label: 'H' },
];
const correctionHelp: Record<QrSettings['errorCorrection'], string> = {
  L: 'Faible (~7 %) : motif plus simple, idéal à l’écran.',
  M: 'Moyenne (~15 %).',
  Q: 'Élevée (~25 %).',
  H: 'Maximale (~30 %) : reste lisible même abîmé ou partiellement couvert. Recommandée pour l’impression.',
};

const settingsOf = (qr: QrCode): QrSettings => ({
  errorCorrection: qr.errorCorrection,
  margin: qr.margin,
  foregroundColor: qr.foregroundColor,
  backgroundColor: qr.backgroundColor,
});

type Feedback = { tone: 'success' | 'danger'; message: string } | null;

function QrCodeView({
  card,
  qr,
  feedback,
  setFeedback,
}: {
  card: Card;
  qr: QrCode;
  /** Conservé par la page : la vue est remontée à chaque nouvelle version du rendu. */
  feedback: Feedback;
  setFeedback: (feedback: Feedback) => void;
}) {
  const [size, setSize] = useState(1024);
  const [draft, setDraft] = useState<QrSettings>(settingsOf(qr));
  const [busy, setBusy] = useState<QrFormat | null>(null);
  const [linkFeedback, showLinkFeedback] = useTransientMessage();
  const update = useUpdateQr(card.id);
  const archived = card.status === 'ARCHIVED';
  const colorProblem = qrColorProblem(draft);
  const changed = JSON.stringify(draft) !== JSON.stringify(settingsOf(qr));
  const shareUrl = card.aliasUrl ?? card.permanentUrl;

  async function download(format: QrFormat) {
    setBusy(format);
    setFeedback(null);
    try {
      const { blob, filename } = await qrService.download(card.id, format, size);
      saveBlob(blob, filename);
    } catch (error) {
      setFeedback({ tone: 'danger', message: toApiError(error).message });
    } finally {
      setBusy(null);
    }
  }

  async function apply() {
    setFeedback(null);
    try {
      await update.mutateAsync(draft);
      setFeedback({
        tone: 'success',
        message:
          'Rendu mis à jour. L’adresse encodée n’a pas changé : les QR Codes déjà imprimés restent valables.',
      });
    } catch (error) {
      setFeedback({ tone: 'danger', message: toApiError(error).message });
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <title>{`QR Code — ${card.label} — ${brand.name}`}</title>
      <Link
        to={paths.editCard(card.id)}
        className="flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-steel-600 focus-ring hover:text-ink"
      >
        <ArrowLeft aria-hidden="true" className="size-4" />
        Retour à la carte
      </Link>
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Eyebrow>QR Code</Eyebrow>
          <CardStatusBadge status={card.status} />
        </div>
        <Heading as="h1" size="lg">
          {card.label}
        </Heading>
        <p className="text-fg-muted">
          Téléchargez le QR Code de votre carte et partagez son lien permanent.
        </p>
      </header>

      <div aria-live="polite" className="empty:hidden">
        {feedback && <Alert tone={feedback.tone}>{feedback.message}</Alert>}
      </div>
      {qrService.generatedInBrowser && (
        <Alert tone="warning" title="Mode démonstration">
          Ce QR Code est généré par votre navigateur pour la démonstration. En production, il est
          fourni par KayConnect.
        </Alert>
      )}
      {card.status !== 'ACTIVE' && !archived && (
        <Alert tone="warning" title="Carte non publiée">
          Tant que la carte n’est pas active, le QR Code mène à la page « Carte indisponible ». Vous
          pouvez déjà l’imprimer : il fonctionnera dès la publication.
        </Alert>
      )}
      {archived && (
        <Alert tone="info" title="Carte archivée">
          Le QR Code d’une carte archivée ne fonctionne plus et ne peut plus être téléchargé.
        </Alert>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex min-w-0 flex-col gap-6">
          <section
            aria-labelledby="qr-titre"
            className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-5 sm:p-7 md:flex-row"
          >
            <div className="flex shrink-0 justify-center">
              <QrImage
                qr={qr}
                alt={`QR Code de la carte « ${card.label} », qui mène à ${shareUrl}`}
                className="w-full max-w-[260px] rounded-xl border border-line"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-5">
              <div>
                <h2 id="qr-titre" className="text-title-sm text-ink">
                  Votre QR Code
                </h2>
                <p className="mt-1 text-sm text-steel-600">
                  Version {qr.renderVersion} du rendu · correction {qr.errorCorrection} · marge{' '}
                  {qr.margin}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <p className="text-sm font-semibold text-ink">Lien de votre carte</p>
                <div className="flex min-w-0 items-center gap-2 rounded-lg border border-line bg-mist py-1.5 pr-1.5 pl-3.5">
                  <span className="min-w-0 flex-1 truncate text-sm text-ink">{shareUrl}</span>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={async () =>
                      showLinkFeedback(
                        (await copyText(shareUrl))
                          ? 'Lien copié'
                          : 'Copie impossible : sélectionnez le lien.',
                      )
                    }
                  >
                    {linkFeedback === 'Lien copié' ? (
                      <Check aria-hidden="true" />
                    ) : (
                      <Copy aria-hidden="true" />
                    )}
                    Copier
                  </Button>
                </div>
                <p aria-live="polite" className="min-h-5 text-sm font-medium text-success-700">
                  {linkFeedback}
                </p>
              </div>
              <Button
                variant="secondary"
                className="self-start"
                disabled={card.status !== 'ACTIVE'}
                onClick={async () => {
                  const outcome = await shareOrCopy({
                    title: `${card.label} — ${brand.name}`,
                    url: shareUrl,
                  });
                  if (outcome === 'copied')
                    showLinkFeedback('Lien copié : collez-le dans votre message.');
                }}
              >
                <Share2 aria-hidden="true" />
                Partager le lien
              </Button>
            </div>
          </section>

          <section
            aria-labelledby="telechargement-titre"
            className="flex flex-col gap-5 rounded-2xl border border-line bg-white p-5 sm:p-7"
          >
            <div>
              <h2 id="telechargement-titre" className="text-title-sm text-ink">
                Télécharger
              </h2>
              <p className="mt-1 text-sm text-steel-600">
                Le SVG s’agrandit sans perte : préférez-le pour l’impression (cartes, flyers,
                kakémonos).
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-3">
                <FormField label="Taille du PNG">
                  {(field) => (
                    <Select
                      {...field}
                      value={size}
                      onChange={(event) => setSize(Number(event.target.value))}
                      disabled={archived}
                    >
                      {sizes.map((option) => (
                        <option key={option.value} value={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </Select>
                  )}
                </FormField>
                <Button
                  onClick={() => void download('png')}
                  loading={busy === 'png'}
                  disabled={archived || busy !== null}
                >
                  {busy !== 'png' && <Download aria-hidden="true" />}
                  Télécharger en PNG
                </Button>
              </div>
              <div className="flex flex-col justify-end gap-3">
                <p className="text-sm text-steel-600">Format vectoriel, pour l’impression.</p>
                <Button
                  variant="secondary"
                  onClick={() => void download('svg')}
                  loading={busy === 'svg'}
                  disabled={archived || busy !== null}
                >
                  {busy !== 'svg' && <Download aria-hidden="true" />}
                  Télécharger en SVG
                </Button>
              </div>
            </div>
          </section>
        </div>

        <div className="flex min-w-0 flex-col gap-6">
          {hasBeenPublished(card) && <QrScanStats cardId={card.id} />}
          <section
            aria-labelledby="rendu-titre"
            className="flex flex-col gap-4 rounded-2xl border border-line bg-white p-5"
          >
            <h2 id="rendu-titre" className="text-title-sm text-ink">
              Personnaliser le rendu
            </h2>
            <fieldset disabled={archived} className="flex min-w-0 flex-col gap-4">
              <legend className="sr-only">Réglages du QR Code</legend>
              <ColorField
                label="Couleur du QR Code"
                value={draft.foregroundColor}
                onChange={(foregroundColor) =>
                  setDraft((current) => ({ ...current, foregroundColor }))
                }
              />
              <ColorField
                label="Couleur du fond"
                value={draft.backgroundColor}
                onChange={(backgroundColor) =>
                  setDraft((current) => ({ ...current, backgroundColor }))
                }
              />
              {colorProblem && <Alert tone="warning">{colorProblem}</Alert>}
              <div className="flex flex-col gap-2">
                <SegmentedControl
                  label="Correction d’erreur"
                  options={correctionOptions}
                  value={draft.errorCorrection}
                  onChange={(errorCorrection) =>
                    setDraft((current) => ({ ...current, errorCorrection }))
                  }
                  size="sm"
                />
                <p className="text-sm text-steel-600">{correctionHelp[draft.errorCorrection]}</p>
              </div>
              <FormField
                label={`Marge : ${draft.margin} module${draft.margin > 1 ? 's' : ''}`}
                hint="4 modules sont recommandés pour une lecture fiable."
              >
                {(field) => (
                  <input
                    {...field}
                    type="range"
                    min={1}
                    max={10}
                    value={draft.margin}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, margin: Number(event.target.value) }))
                    }
                    className="w-full accent-brand-600"
                  />
                )}
              </FormField>
            </fieldset>
            <Button
              onClick={() => void apply()}
              loading={update.isPending}
              disabled={archived || !changed || Boolean(colorProblem)}
            >
              Appliquer
            </Button>
            {JSON.stringify(draft) !== JSON.stringify(DEFAULT_QR_SETTINGS) && !archived && (
              <Button variant="ghost" size="sm" onClick={() => setDraft(DEFAULT_QR_SETTINGS)}>
                Rétablir les réglages recommandés
              </Button>
            )}
          </section>

          <section
            aria-labelledby="savoir-titre"
            className="flex flex-col gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-5"
          >
            <h2 id="savoir-titre" className="flex items-center gap-2 font-bold text-brand-800">
              <Info aria-hidden="true" className="size-4" />
              Bon à savoir
            </h2>
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-brand-800">
              <li>Le QR Code mène à votre carte publique, jamais directement à vos coordonnées.</li>
              <li>
                Modifier votre profil ou le design de la carte ne nécessite pas de réimprimer le QR
                Code.
              </li>
              <li>
                Changer ses couleurs ne modifie pas l’adresse encodée : les QR Codes déjà imprimés
                restent valables.
              </li>
              <li>À l’impression, prévoyez au moins 2 × 2 cm et un fond clair autour du code.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}

/** QR Code d'une carte : affichage, téléchargement, partage et réglages de rendu. */
export function QrCodePage() {
  const { cardId = '' } = useParams();
  const card = useQuery(cardQuery(cardId));
  const qr = useQuery(qrQuery(cardId));
  const [feedback, setFeedback] = useState<Feedback>(null);

  const failed = [card, qr].find((query) => query.isError);
  if (failed) {
    const notFound = toApiError(failed.error).status === 404;
    return (
      <ErrorState
        title={notFound ? 'Carte introuvable' : 'Le QR Code n’a pas pu être chargé'}
        description={
          notFound ? 'Elle a peut-être été supprimée, ou elle ne vous appartient pas.' : undefined
        }
        onRetry={notFound ? undefined : () => void failed.refetch()}
      />
    );
  }
  if (!card.data || !qr.data) {
    return (
      <div aria-busy="true" className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Skeleton className="h-80 rounded-2xl" />
        <Skeleton className="h-96 rounded-2xl" />
      </div>
    );
  }
  return (
    <QrCodeView
      key={qr.data.renderVersion}
      card={card.data}
      qr={qr.data}
      feedback={feedback}
      setFeedback={setFeedback}
    />
  );
}
