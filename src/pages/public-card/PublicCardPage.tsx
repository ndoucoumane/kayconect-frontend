import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { LogoMark } from '@/components/shared/Logo';
import { Skeleton } from '@/components/ui/Spinner';
import { ErrorState } from '@/components/ui/StatePanel';
import { brand } from '@/constants/brand';
import { routes } from '@/constants/routes';
import { CardPreviewContent } from '@/features/cards/components/CardPreviewContent';
import { DEFAULT_DESIGN } from '@/features/design/default-design';
import { publicCardService } from '@/features/public-card/api';
import { ContactRequestDialog } from '@/features/public-card/components/ContactRequestDialog';
import { publicCardQuery } from '@/features/public-card/queries';
import { publicCardToPreview } from '@/features/public-card/to-preview';
import { useTransientMessage } from '@/hooks/use-transient-message';
import { saveBlob } from '@/lib/download';
import { shareOrCopy } from '@/lib/share';
import { toApiError } from '@/services/api/api-error';
import type { PublicCard } from '@/types/public-card';
import { CardUnavailablePage } from './CardUnavailablePage';

/** Métadonnées propres au profil (titre, description, aperçus de partage). */
function CardMeta({ card }: { card: PublicCard }) {
  const { profile } = card;
  const role = [profile.jobTitle, profile.companyName].filter(Boolean).join(' · ');
  const title = role ? `${profile.fullName} — ${role}` : profile.fullName;
  const description =
    card.headline ??
    profile.bio?.slice(0, 160) ??
    `Carte de visite numérique de ${profile.fullName}.`;
  const url = card.actions.share ?? card.permanentUrl;
  return (
    <>
      <title>{`${title} | ${brand.name}`}</title>
      <meta name="description" content={description} />
      {/* Carte personnelle : partagée par lien et QR Code, pas destinée aux moteurs de recherche. */}
      <meta name="robots" content="noindex" />
      <meta
        name="theme-color"
        content={card.design?.config.colors.primary ?? DEFAULT_DESIGN.colors.primary}
      />
      <meta property="og:type" content="profile" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={url} />
      <meta property="og:site_name" content={brand.name} />
      <meta property="profile:first_name" content={profile.firstName} />
      <meta property="profile:last_name" content={profile.lastName} />
      {profile.photoUrl && <meta property="og:image" content={profile.photoUrl} />}
      <meta name="twitter:card" content="summary" />
    </>
  );
}

function PublicCardView({ card }: { card: PublicCard }) {
  const [shareFeedback, showShareFeedback] = useTransientMessage(3000);
  const [contactOpen, setContactOpen] = useState(false);
  const vcardUrl = publicCardService.vcardUrl(card);
  const shareUrl = card.actions.share ?? card.permanentUrl;

  async function share() {
    const outcome = await shareOrCopy({
      title: `${card.profile.fullName} — ${brand.name}`,
      text: card.headline ?? `Carte de visite de ${card.profile.fullName}`,
      url: shareUrl,
    });
    if (outcome === 'shared' || outcome === 'copied')
      void publicCardService.report(card.publicId, 'SHARE');
    if (outcome === 'copied') showShareFeedback('Lien de la carte copié.');
    if (outcome === 'failed') showShareFeedback(`Copiez ce lien : ${shareUrl}`);
  }

  async function downloadVCard() {
    const { blob, filename } = await publicCardService.vcardFile(card);
    saveBlob(blob, filename);
  }

  return (
    <div className="flex min-h-dvh flex-col items-center bg-mist sm:px-4 sm:py-10">
      <CardMeta card={card} />
      <main
        id="contenu"
        className="w-full overflow-hidden sm:max-w-[440px] sm:rounded-[1.75rem] sm:shadow-float sm:ring-1 sm:ring-black/5"
      >
        {card.organization && (
          <p className="bg-ink px-4 py-2 text-center text-xs font-semibold text-white">
            {card.organization.name}
          </p>
        )}
        <CardPreviewContent
          data={publicCardToPreview(card)}
          design={card.design?.config}
          compact={false}
          interactions={{
            call: card.actions.call,
            whatsapp: card.actions.whatsapp,
            email: card.actions.email,
            website: card.actions.website,
            addContact: vcardUrl ? { href: vcardUrl } : { onClick: () => void downloadVCard() },
            onShare: () => void share(),
            shareFeedback,
            onLeaveContact: () => setContactOpen(true),
            onAction: (type) => void publicCardService.report(card.publicId, type),
          }}
        />
      </main>
      {contactOpen && (
        <ContactRequestDialog
          open
          onClose={() => setContactOpen(false)}
          publicId={card.publicId}
          ownerName={card.profile.fullName}
        />
      )}
      <footer className="flex flex-col items-center gap-1 px-4 py-8 text-center text-sm text-steel-600">
        <Link
          to={routes.home}
          className="flex items-center gap-2 rounded-sm font-semibold focus-ring hover:text-ink"
        >
          <LogoMark className="size-5" />
          Carte créée avec {brand.name}
        </Link>
        <Link
          to={routes.register}
          className="rounded-sm font-semibold text-accent focus-ring hover:underline"
        >
          Créer ma carte gratuitement
        </Link>
      </footer>
    </div>
  );
}

/** Page publique d'une carte : accessible sans compte ni application. */
export function PublicCardPage() {
  const { publicId = '' } = useParams();
  const card = useQuery(publicCardQuery(publicId));

  if (card.isPending) {
    return (
      <div aria-busy="true" className="flex min-h-dvh justify-center bg-mist sm:py-10">
        <title>{brand.name}</title>
        <div className="w-full bg-white sm:max-w-[440px] sm:rounded-[1.75rem]">
          <Skeleton className="h-28 rounded-none" />
          <div className="flex flex-col gap-4 px-6">
            <Skeleton className="-mt-12 size-24 rounded-full" />
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="mt-4 h-12 rounded-xl" />
            <Skeleton className="h-40 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }
  if (card.isError) {
    if (toApiError(card.error).status === 404) return <CardUnavailablePage />;
    return (
      <main className="flex min-h-dvh items-center justify-center bg-mist px-4">
        <title>{brand.name}</title>
        <ErrorState
          title="La carte n’a pas pu être chargée"
          description="Vérifiez votre connexion puis réessayez."
          onRetry={() => void card.refetch()}
          className="bg-white"
        />
      </main>
    );
  }
  return <PublicCardView card={card.data} />;
}
