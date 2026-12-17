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
import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { countries } from '@/constants/countries';
import { editableSocialPlatforms } from '@/constants/social-platforms';
import { DEFAULT_DESIGN } from '@/features/design/default-design';
import { sectionLabels } from '@/features/design/design-logic';
import { fontCss, fontScaleFactor, loadFont } from '@/features/design/fonts';
import { readableOn, withAlpha } from '@/lib/color';
import { cn } from '@/lib/cn';
import type { DesignConfig, SectionType } from '@/types/design';
import type { ContactVisibility, ProfileLinkType, SocialLink, Visibility } from '@/types/profile';

/** Données nécessaires à l'affichage d'une carte (issues du formulaire ou du serveur). */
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

const radius = { SQUARE: '0.3em', ROUNDED: '0.75em', PILL: '999px' } as const;

/** Style des boutons selon le design : plein, contour ou doux. */
function buttonStyle(design: DesignConfig): CSSProperties {
  const { primary } = design.colors;
  const base: CSSProperties = {
    borderRadius: radius[design.buttons.shape],
    borderWidth: 1.5,
    borderStyle: 'solid',
  };
  switch (design.buttons.style) {
    case 'FILLED':
      return {
        ...base,
        backgroundColor: primary,
        borderColor: primary,
        color: readableOn(primary),
      };
    case 'OUTLINE':
      return { ...base, backgroundColor: 'transparent', borderColor: primary, color: primary };
    case 'SOFT':
      return {
        ...base,
        backgroundColor: withAlpha(primary, 0.14),
        borderColor: 'transparent',
        color: primary,
      };
  }
}

function pageBackground(design: DesignConfig): string {
  const { background } = design;
  return background.type === 'SOLID'
    ? background.color
    : `linear-gradient(${background.gradientAngle}deg, ${background.gradientFrom}, ${background.gradientTo})`;
}

/**
 * Carte telle que la voient les contacts : seules les informations publiques sont affichées, avec le
 * design de la carte (couleurs, polices, boutons, disposition, ordre et visibilité des sections).
 * Utilisée par l'éditeur, le Design Studio et la page publique.
 */
export function CardPreviewContent({
  data,
  design = DEFAULT_DESIGN,
  compact = true,
}: {
  data: CardPreviewData;
  design?: DesignConfig | undefined;
  compact?: boolean;
}) {
  const { colors, typography, layout } = design;
  useEffect(() => {
    loadFont(typography.headingFont);
    loadFont(typography.bodyFont);
  }, [typography.headingFont, typography.bodyFont]);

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

  const centered = layout !== 'CLASSIC';
  const button = buttonStyle(design);
  const surface: CSSProperties = { backgroundColor: colors.surface };
  const muted: CSSProperties = { color: colors.mutedText };
  const accent: CSSProperties = { color: colors.primary };
  const heading: CSSProperties = { fontFamily: fontCss(typography.headingFont) };

  const sections: Partial<Record<SectionType, ReactNode>> = {
    CONTACT_ACTIONS:
      actions.length > 0 || phone || email || website || address ? (
        <div className="flex flex-col gap-[1em]">
          {actions.length > 0 && (
            <div className={cn('flex gap-[1.2em]', centered ? 'justify-center' : 'justify-start')}>
              {actions.map((action) => (
                <span key={action.label} className="flex flex-col items-center gap-[0.35em]">
                  <span
                    className="flex size-[2.9em] items-center justify-center rounded-full [&_svg]:size-[1.15em]"
                    style={{
                      backgroundColor: withAlpha(colors.primary, 0.14),
                      color: colors.primary,
                    }}
                  >
                    {action.icon}
                  </span>
                  <span className="text-[0.8em] font-semibold" style={muted}>
                    {action.label}
                  </span>
                </span>
              ))}
            </div>
          )}
          {(phone || email || website || address) && (
            <ul
              className="flex flex-col gap-[0.7em] rounded-[0.9em] p-[1em] text-[0.88em]"
              style={surface}
            >
              {phone && (
                <li className="flex min-w-0 items-center gap-[0.6em]">
                  <Phone aria-hidden="true" className="size-[1.1em] shrink-0" style={accent} />
                  <span className="truncate">{displayPhone(phone)}</span>
                </li>
              )}
              {email && (
                <li className="flex min-w-0 items-center gap-[0.6em]">
                  <Mail aria-hidden="true" className="size-[1.1em] shrink-0" style={accent} />
                  <span className="truncate">{email}</span>
                </li>
              )}
              {website && (
                <li className="flex min-w-0 items-center gap-[0.6em]">
                  <Globe aria-hidden="true" className="size-[1.1em] shrink-0" style={accent} />
                  <span className="truncate">{website.replace(/^https?:\/\/(www\.)?/, '')}</span>
                </li>
              )}
              {address && (
                <li className="flex min-w-0 items-center gap-[0.6em]">
                  <MapPin aria-hidden="true" className="size-[1.1em] shrink-0" style={accent} />
                  <span className="truncate">{address}</span>
                </li>
              )}
            </ul>
          )}
        </div>
      ) : null,
    BIO: data.bio ? (
      <p
        className={cn(
          'text-[0.9em] leading-relaxed whitespace-pre-line',
          compact && 'line-clamp-5',
          centered && 'text-center',
        )}
        style={muted}
      >
        {data.bio}
      </p>
    ) : null,
    SOCIAL_LINKS:
      socials.length > 0 ? (
        <div
          className={cn(
            'flex flex-wrap gap-[0.6em]',
            centered ? 'justify-center' : 'justify-start',
          )}
        >
          {socials.map((link) => {
            const meta = editableSocialPlatforms.find((item) => item.platform === link.platform);
            return (
              <span
                key={link.platform}
                className="flex size-[2.4em] items-center justify-center rounded-full"
                style={{ ...surface, color: colors.primary }}
              >
                {meta ? (
                  <SocialIcon network={meta.icon} className="size-[1.1em]" />
                ) : (
                  <Globe className="size-[1.1em]" />
                )}
              </span>
            );
          })}
        </div>
      ) : null,
    LINKS: renderLinks(
      links.filter((link) => link.type === 'LINK'),
      surface,
      accent,
      muted,
    ),
    PORTFOLIO: renderLinks(
      links.filter((link) => link.type === 'PORTFOLIO'),
      surface,
      accent,
      muted,
      'Portfolio',
    ),
    DOCUMENTS:
      documents.length > 0 ? (
        <ul className="flex flex-col gap-[0.5em]">
          {documents.map((document) => (
            <li
              key={document.id}
              className="flex items-center gap-[0.6em] rounded-[0.8em] px-[0.9em] py-[0.8em] text-[0.85em] font-semibold"
              style={surface}
            >
              <FileText aria-hidden="true" className="size-[1.1em] shrink-0" style={accent} />
              <span className="truncate">{document.title || document.filename}</span>
            </li>
          ))}
        </ul>
      ) : null,
  };

  return (
    <div
      className="flex min-h-full flex-col"
      style={{
        background: pageBackground(design),
        color: colors.text,
        fontFamily: fontCss(typography.bodyFont),
        fontSize: `${(compact ? 13 : 16) * fontScaleFactor[typography.scale]}px`,
      }}
    >
      {layout === 'CLASSIC' && <Cover design={design} height="7em" />}
      {layout === 'BANNER' && <Cover design={design} height="10em" gradient />}

      <div
        className={cn(
          'flex flex-1 flex-col gap-[1.4em] px-[1.4em] pb-[1.8em]',
          layout === 'CENTERED' && 'pt-[3em]',
        )}
      >
        <header className={cn('flex flex-col', centered && 'items-center text-center')}>
          {data.photoUrl ? (
            <img
              src={data.photoUrl}
              alt=""
              className={cn(
                'relative size-[6.2em] rounded-full border-4 object-cover',
                layout !== 'CENTERED' && '-mt-[3.1em]',
              )}
              style={{ borderColor: colors.surface, backgroundColor: colors.surface }}
            />
          ) : (
            <span
              aria-hidden="true"
              className={cn(
                'relative flex size-[6.2em] items-center justify-center rounded-full border-4 text-[1.1em] font-extrabold',
                layout !== 'CENTERED' && '-mt-[2.8em]',
              )}
              style={{
                borderColor: colors.surface,
                // Initiales dans la couleur du texte : lisibles quelle que soit la couleur principale.
                backgroundColor: withAlpha(colors.primary, 0.16),
                color: colors.text,
                ...heading,
              }}
            >
              {initials || '?'}
            </span>
          )}
          <p
            className={cn(
              'mt-[0.7em] text-[1.45em] leading-tight font-bold tracking-[-0.01em]',
              !name && 'opacity-50',
            )}
            style={heading}
          >
            {name || 'Votre nom'}
          </p>
          {data.jobTitle && (
            <p className="mt-[0.3em] text-[0.92em] font-medium" style={muted}>
              {data.jobTitle}
            </p>
          )}
          {data.companyName && (
            <p
              className="mt-[0.3em] flex items-center gap-[0.35em] text-[0.92em] font-semibold"
              style={accent}
            >
              <Building2 aria-hidden="true" className="size-[1em] shrink-0" />
              {data.companyName}
            </p>
          )}
          {data.headline && (
            <p className="mt-[0.8em] text-[0.95em] font-semibold">{data.headline}</p>
          )}
        </header>

        <span
          className="flex h-[3.1em] shrink-0 items-center justify-center gap-[0.5em] text-[0.95em] font-bold"
          style={button}
        >
          <UserPlus aria-hidden="true" className="size-[1.15em]" />
          Ajouter aux contacts
        </span>

        {design.sections
          .filter((section) => section.visible && sections[section.type])
          .map((section) => (
            <section key={section.type} aria-label={sectionLabels[section.type]}>
              {sections[section.type]}
            </section>
          ))}
      </div>
    </div>
  );
}

function Cover({
  design,
  height,
  gradient = false,
}: {
  design: DesignConfig;
  height: string;
  gradient?: boolean;
}) {
  const { primary, secondary } = design.colors;
  return (
    <div
      className="relative shrink-0 overflow-hidden"
      style={{
        height,
        background: gradient ? `linear-gradient(135deg, ${primary}, ${secondary})` : primary,
      }}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 200 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 size-full opacity-25"
      >
        {[30, 55, 80, 105].map((r) => (
          <circle
            key={r}
            cx="180"
            cy="0"
            r={r}
            fill="none"
            stroke={readableOn(primary)}
            strokeWidth="0.8"
          />
        ))}
      </svg>
    </div>
  );
}

function renderLinks(
  items: { id?: string; label: string }[],
  surface: CSSProperties,
  accent: CSSProperties,
  muted: CSSProperties,
  title?: string,
) {
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-[0.5em]">
      {title && (
        <p className="text-[0.75em] font-bold tracking-[0.12em] uppercase" style={muted}>
          {title}
        </p>
      )}
      <ul className="flex flex-col gap-[0.5em]">
        {items.map((link) => (
          <li
            key={link.id ?? link.label}
            className="flex items-center justify-between gap-[0.6em] rounded-[0.8em] px-[0.9em] py-[0.8em] text-[0.85em] font-semibold"
            style={surface}
          >
            <span className="min-w-0 truncate">{link.label}</span>
            <ExternalLink aria-hidden="true" className="size-[1em] shrink-0" style={accent} />
          </li>
        ))}
      </ul>
    </div>
  );
}
