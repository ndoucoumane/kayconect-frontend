import {
  Building2,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MapPin,
  Phone,
  UserPlus,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { countries } from '@/constants/countries';
import { editableSocialPlatforms } from '@/constants/social-platforms';
import { cn } from '@/lib/cn';
import type { ContactVisibility, ProfileLinkType, SocialLink, Visibility } from '@/types/profile';

/** Données nécessaires à l'aperçu d'une carte (issues du formulaire ou du serveur). */
export type CardPreviewData = {
  firstName: string;
  lastName: string;
  jobTitle?: string | undefined;
  companyName?: string | undefined;
  headline?: string | undefined;
  bio?: string | undefined;
  photoUrl?: string | undefined;
  phone?: string | undefined;
  whatsapp?: string | undefined;
  professionalEmail?: string | undefined;
  website?: string | undefined;
  addressLine?: string | undefined;
  city?: string | undefined;
  countryCode?: string | undefined;
  contactVisibility?: ContactVisibility | undefined;
  socialLinks?: SocialLink[] | undefined;
  links?:
    | { id?: string; type: ProfileLinkType; label: string; url: string; visibility?: Visibility }[]
    | undefined;
  documents?:
    | {
        id: string;
        title?: string | undefined;
        filename: string;
        visibility?: Visibility | undefined;
      }[]
    | undefined;
};

const isPublic = (visibility: Visibility | undefined, fallback: Visibility = 'PUBLIC') =>
  (visibility ?? fallback) === 'PUBLIC';

/** Numéro E.164 affiché avec des espaces : +221 77 123 45 67. */
function displayPhone(value: string) {
  const match =
    /^\+(221|225|223|226|224|229|228|227|222|220|245)(\d{2})(\d{3})(\d{2})(\d{2})$/.exec(value);
  return match ? `+${match[1]} ${match[2]} ${match[3]} ${match[4]} ${match[5]}` : value;
}

/**
 * Contenu de la carte publique, tel que le voient les contacts : seules les informations publiques
 * sont affichées. Utilisé dans l'aperçu de l'éditeur (et, plus tard, par la page publique).
 */
export function CardPreviewContent({
  data,
  compact = true,
}: {
  data: CardPreviewData;
  compact?: boolean;
}) {
  const visibility = data.contactVisibility ?? {};
  const name = `${data.firstName} ${data.lastName}`.trim();
  const initials = `${data.firstName.charAt(0)}${data.lastName.charAt(0)}`.toUpperCase();
  const phone = data.phone && isPublic(visibility.phone) ? data.phone : undefined;
  const whatsapp = data.whatsapp && isPublic(visibility.whatsapp) ? data.whatsapp : undefined;
  const email =
    data.professionalEmail && isPublic(visibility.email) ? data.professionalEmail : undefined;
  const website = data.website && isPublic(visibility.website) ? data.website : undefined;
  const country = countries.find((item) => item.code === data.countryCode)?.name;
  const address = isPublic(visibility.address, 'PRIVATE')
    ? [data.addressLine, data.city, country].filter(Boolean).join(', ')
    : [data.city, country].filter(Boolean).join(', ');
  const socials = (data.socialLinks ?? []).filter((link) => link.url && isPublic(link.visibility));
  const links = (data.links ?? []).filter((link) => isPublic(link.visibility));
  const documents = (data.documents ?? []).filter((document) => isPublic(document.visibility));
  const actions = [
    phone && { label: 'Appeler', icon: <Phone /> },
    whatsapp && { label: 'WhatsApp', icon: <SocialIcon network="whatsapp" /> },
    email && { label: 'Email', icon: <Mail /> },
  ].filter(Boolean) as { label: string; icon: ReactNode }[];

  const text = compact
    ? { name: 'text-[1.15rem]', base: 'text-[0.78rem]', small: 'text-[0.7rem]' }
    : { name: 'text-title-lg', base: 'text-[0.9375rem]', small: 'text-sm' };

  return (
    <div className="flex min-h-full flex-col text-ink">
      <div className="relative h-24 shrink-0 overflow-hidden bg-brand-600">
        <svg
          aria-hidden="true"
          viewBox="0 0 200 100"
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 size-full opacity-25"
        >
          {[30, 55, 80, 105].map((r) => (
            <circle key={r} cx="180" cy="0" r={r} fill="none" stroke="white" strokeWidth="0.8" />
          ))}
        </svg>
      </div>

      <div className="flex flex-1 flex-col px-5 pb-6">
        {data.photoUrl ? (
          <img
            src={data.photoUrl}
            alt=""
            className="relative -mt-11 size-[5.5rem] rounded-full border-4 border-white bg-brand-100 object-cover"
          />
        ) : (
          <span
            aria-hidden="true"
            className="relative -mt-11 flex size-[5.5rem] items-center justify-center rounded-full border-4 border-white bg-brand-100 text-xl font-extrabold text-brand-700"
          >
            {initials || '?'}
          </span>
        )}

        <p
          className={cn(
            'mt-3 leading-tight font-extrabold tracking-[-0.02em]',
            text.name,
            !name && 'text-steel-400',
          )}
        >
          {name || 'Votre nom'}
        </p>
        {data.jobTitle && (
          <p className={cn('mt-1 font-medium text-steel-600', text.base)}>{data.jobTitle}</p>
        )}
        {data.companyName && (
          <p className={cn('mt-1 flex items-center gap-1 font-semibold text-brand-600', text.base)}>
            <Building2 aria-hidden="true" className="size-3.5 shrink-0" />
            {data.companyName}
          </p>
        )}
        {data.headline && (
          <p className={cn('mt-3 font-semibold text-ink', text.base)}>{data.headline}</p>
        )}
        {data.bio && (
          <p
            className={cn(
              'mt-2 leading-relaxed whitespace-pre-line text-steel-600',
              text.small,
              compact && 'line-clamp-4',
            )}
          >
            {data.bio}
          </p>
        )}

        {actions.length > 0 && (
          <div
            className={cn(
              'mt-5 grid gap-2',
              actions.length === 3
                ? 'grid-cols-3'
                : actions.length === 2
                  ? 'grid-cols-2'
                  : 'grid-cols-1',
            )}
          >
            {actions.map((action) => (
              <span key={action.label} className="flex flex-col items-center gap-1">
                <span className="flex size-10 items-center justify-center rounded-full bg-brand-50 text-brand-600 [&_svg]:size-4">
                  {action.icon}
                </span>
                <span className={cn('font-semibold text-steel-600', text.small)}>
                  {action.label}
                </span>
              </span>
            ))}
          </div>
        )}

        <span
          className={cn(
            'mt-5 flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-ink font-bold text-white',
            text.base,
          )}
        >
          <UserPlus aria-hidden="true" className="size-4" />
          Ajouter aux contacts
        </span>

        {(phone || email || website || address) && (
          <ul className={cn('mt-5 flex flex-col gap-2.5 border-t border-line pt-4', text.small)}>
            {phone && (
              <li className="flex min-w-0 items-center gap-2 text-steel-600">
                <Phone aria-hidden="true" className="size-3.5 shrink-0 text-steel-400" />
                <span className="truncate">{displayPhone(phone)}</span>
              </li>
            )}
            {email && (
              <li className="flex min-w-0 items-center gap-2 text-steel-600">
                <Mail aria-hidden="true" className="size-3.5 shrink-0 text-steel-400" />
                <span className="truncate">{email}</span>
              </li>
            )}
            {website && (
              <li className="flex min-w-0 items-center gap-2 text-steel-600">
                <Globe aria-hidden="true" className="size-3.5 shrink-0 text-steel-400" />
                <span className="truncate">{website.replace(/^https?:\/\/(www\.)?/, '')}</span>
              </li>
            )}
            {address && (
              <li className="flex min-w-0 items-center gap-2 text-steel-600">
                <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-steel-400" />
                <span className="truncate">{address}</span>
              </li>
            )}
          </ul>
        )}

        {links.length > 0 && (
          <ul className="mt-5 flex flex-col gap-2">
            {links.map((link) => (
              <li
                key={link.id ?? link.label}
                className={cn(
                  'flex items-center justify-between gap-2 rounded-lg border border-line px-3 py-2.5 font-semibold',
                  text.small,
                )}
              >
                <span className="min-w-0 truncate">
                  {link.type === 'PORTFOLIO' && (
                    <span className="text-brand-600">Portfolio · </span>
                  )}
                  {link.label}
                </span>
                <ExternalLink aria-hidden="true" className="size-3.5 shrink-0 text-steel-400" />
              </li>
            ))}
          </ul>
        )}

        {documents.length > 0 && (
          <ul className="mt-2 flex flex-col gap-2">
            {documents.map((document) => (
              <li
                key={document.id}
                className={cn(
                  'flex items-center gap-2 rounded-lg border border-line px-3 py-2.5 font-semibold',
                  text.small,
                )}
              >
                <FileText aria-hidden="true" className="size-3.5 shrink-0 text-steel-400" />
                <span className="truncate">{document.title || document.filename}</span>
              </li>
            ))}
          </ul>
        )}

        {socials.length > 0 && (
          <div className="mt-auto flex flex-wrap justify-center gap-2.5 pt-6">
            {socials.map((link) => {
              const meta = editableSocialPlatforms.find((item) => item.platform === link.platform);
              return (
                <span
                  key={link.platform}
                  className="flex size-8 items-center justify-center rounded-full bg-mist text-steel-600"
                >
                  {meta ? (
                    <SocialIcon network={meta.icon} className="size-4" />
                  ) : (
                    <Globe className="size-4" />
                  )}
                </span>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
