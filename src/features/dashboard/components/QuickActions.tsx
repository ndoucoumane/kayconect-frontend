import { ExternalLink, PencilLine, QrCode, Share2, SquarePlus } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { brand } from '@/constants/brand';
import { paths, routes } from '@/constants/routes';
import { useTransientMessage } from '@/hooks/use-transient-message';
import { cn } from '@/lib/cn';
import { shareOrCopy } from '@/lib/share';
import type { Card } from '@/types/card';

const tileClass =
  'group focus-ring border-line flex h-full flex-col gap-3 rounded-2xl border bg-white p-4 text-left transition-colors sm:p-5';

function TileContent({
  icon,
  title,
  description,
}: {
  icon: ReactNode;
  title: string;
  description: string;
}) {
  return (
    <>
      <span className="flex size-10 items-center justify-center rounded-lg bg-brand-50 text-brand-600 [&_svg]:size-5">
        {icon}
      </span>
      <span className="font-bold text-ink">{title}</span>
      <span className="text-sm leading-snug text-steel-600">{description}</span>
    </>
  );
}

/** Raccourcis vers les actions les plus fréquentes sur la carte mise en avant. */
export function QuickActions({ card }: { card?: Card | undefined }) {
  const [feedback, showFeedback] = useTransientMessage();
  const isActive = card?.status === 'ACTIVE';
  const publicUrl = card ? (card.aliasUrl ?? card.permanentUrl) : '';
  const enabled = 'hover:border-brand-200 hover:bg-brand-50/40';
  const disabled = 'cursor-not-allowed opacity-60';

  async function share() {
    if (!card) return;
    const outcome = await shareOrCopy({ title: `${card.label} — ${brand.name}`, url: publicUrl });
    if (outcome === 'copied') showFeedback('Lien de votre carte copié : collez-le où vous voulez.');
    if (outcome === 'failed') showFeedback('Le partage n’est pas disponible sur cet appareil.');
  }

  const unavailable = (reason: string) => <span className="sr-only"> — {reason}</span>;

  return (
    <section aria-labelledby="actions-titre">
      <h2 id="actions-titre" className="text-title-sm text-ink">
        Actions rapides
      </h2>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5">
        <li>
          <Link to={routes.appNewCard} className={cn(tileClass, enabled)}>
            <TileContent
              icon={<SquarePlus />}
              title="Créer une carte"
              description="Une nouvelle carte pour une activité ou un événement."
            />
          </Link>
        </li>
        <li>
          {card ? (
            <Link to={paths.editCard(card.id)} className={cn(tileClass, enabled)}>
              <TileContent
                icon={<PencilLine />}
                title="Modifier ma carte"
                description="Coordonnées, fonction, réseaux et présentation."
              />
            </Link>
          ) : (
            <div aria-disabled="true" className={cn(tileClass, disabled)}>
              <TileContent
                icon={<PencilLine />}
                title="Modifier ma carte"
                description="Créez d’abord une carte."
              />
            </div>
          )}
        </li>
        <li>
          {card && isActive ? (
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(tileClass, enabled)}
            >
              <TileContent
                icon={<ExternalLink />}
                title="Voir ma carte publique"
                description="Telle que vos contacts la découvrent."
              />
              <span className="sr-only"> (s’ouvre dans un nouvel onglet)</span>
            </a>
          ) : (
            <div aria-disabled="true" className={cn(tileClass, disabled)}>
              <TileContent
                icon={<ExternalLink />}
                title="Voir ma carte publique"
                description="Disponible une fois la carte publiée."
              />
              {unavailable('carte non publiée')}
            </div>
          )}
        </li>
        <li>
          {card ? (
            <Link to={paths.cardQrCode(card.id)} className={cn(tileClass, enabled)}>
              <TileContent
                icon={<QrCode />}
                title="Télécharger mon QR Code"
                description="En PNG ou SVG, pour vos supports."
              />
            </Link>
          ) : (
            <div aria-disabled="true" className={cn(tileClass, disabled)}>
              <TileContent
                icon={<QrCode />}
                title="Télécharger mon QR Code"
                description="Créez d’abord une carte."
              />
            </div>
          )}
        </li>
        <li className="col-span-2 lg:col-span-1">
          <button
            type="button"
            onClick={share}
            disabled={!isActive}
            className={cn(tileClass, 'w-full', isActive ? enabled : disabled)}
          >
            <TileContent
              icon={<Share2 />}
              title="Partager ma carte"
              description={
                isActive
                  ? 'WhatsApp, email, SMS ou lien direct.'
                  : 'Disponible une fois la carte publiée.'
              }
            />
          </button>
        </li>
      </ul>
      <p aria-live="polite" className="mt-3 min-h-5 text-sm font-medium text-success-700">
        {feedback}
      </p>
    </section>
  );
}
