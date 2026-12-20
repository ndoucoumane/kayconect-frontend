import { LogoMark } from '@/components/shared/Logo';
import { QrGlyph } from '@/components/shared/QrGlyph';
import { cn } from '@/lib/cn';
import type { Card } from '@/types/card';
import type { Profile } from '@/types/profile';

type CardThumbnailProps = {
  card: Card;
  profile?: Profile | undefined;
  className?: string;
};

/** Miniature d'une carte (format carte de visite). Le QR Code représenté est illustratif. */
export function CardThumbnail({ card, profile, className }: CardThumbnailProps) {
  const name = profile ? `${profile.firstName} ${profile.lastName}` : card.label;
  const subtitle = profile?.jobTitle
    ? [profile.jobTitle, profile.companyName].filter(Boolean).join(' · ')
    : card.headline;
  const muted = card.status === 'ARCHIVED' || card.status === 'SUSPENDED';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex aspect-[1.586] flex-col justify-between overflow-hidden rounded-xl surface-night p-[7%] ring-1 ring-black/5',
        muted && 'grayscale-[0.6]',
        className,
      )}
    >
      <svg
        viewBox="0 0 200 126"
        preserveAspectRatio="none"
        className="absolute inset-0 size-full opacity-20"
      >
        <circle cx="0" cy="126" r="70" fill="none" stroke="#93A6F2" strokeWidth="0.6" />
        <circle cx="0" cy="126" r="98" fill="none" stroke="#93A6F2" strokeWidth="0.6" />
      </svg>
      <span className="relative flex items-center gap-1.5">
        <LogoMark className="size-5" />
        <span className="text-[0.7rem] font-extrabold tracking-tight text-white">KayConnect</span>
      </span>
      <span className="relative flex items-end justify-between gap-3">
        <span className="min-w-0">
          <span className="block truncate text-[0.95rem] font-extrabold tracking-[-0.02em] text-white">
            {name}
          </span>
          {subtitle && (
            <span className="block truncate text-[0.68rem] text-fg-muted">{subtitle}</span>
          )}
        </span>
        <span className="shrink-0 rounded-md bg-white p-1">
          <QrGlyph className="size-11" />
        </span>
      </span>
    </div>
  );
}
