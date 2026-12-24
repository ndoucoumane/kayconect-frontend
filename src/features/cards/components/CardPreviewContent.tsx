import {
  Building2,
  Check,
  ExternalLink,
  FileText,
  Globe,
  Mail,
  MapPin,
  Phone,
  Share2,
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
import { formatPhone } from '@/lib/format';
import { cn } from '@/lib/cn';
import type { DesignConfig, SectionType } from '@/types/design';
import type { ContactVisibility, ProfileLinkType, SocialLink, Visibility } from '@/types/profile';
import type { PublicEventType } from '@/types/public-card';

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
    | {
        id?: string;
        type: ProfileLinkType;
        label: string;
        url: string;
        description?: string | undefined;
        visibility?: Visibility;
      }[]
    | undefined;
  documents?:
    | {
        id: string;
        title?: string | undefined;
        filename: string;
        url?: string | undefined;
        visibility?: Visibility | undefined;
      }[]
    | undefined;
};

/** Comportement de la page publique : liens actifs, ajout aux contacts, partage, mesure des actions. */
export type CardInteractions = {
  /** Liens prêts à l'emploi fournis par le backend (tel:, wa.me, mailto:, site). */
  call?: string | undefined;
  whatsapp?: string | undefined;
  email?: string | undefined;
  website?: string | undefined;
  /** Fiche contact : lien direct (serveur) ou action locale (démonstration). */
  addContact: { href: string } | { onClick: () => void };
  onShare: () => void;
  /** Ouvre le formulaire « Laisser mes coordonnées ». */
  onLeaveContact?: (() => void) | undefined;
  /** Retour affiché après un partage (ex. « Lien copié »). */
  shareFeedback?: string | null | undefined;
  onAction: (type: PublicEventType) => void;
};

const isPublic = (visibility: Visibility | undefined, fallback: Visibility = 'PUBLIC') =>
  (visibility ?? fallback) === 'PUBLIC';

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

/** Bouton secondaire (partage) : toujours en contour, quelle que soit la variante principale. */
function secondaryButtonStyle(design: DesignConfig): CSSProperties {
  return {
    borderRadius: radius[design.buttons.shape],
    borderWidth: 1.5,
    borderStyle: 'solid',
    borderColor: withAlpha(design.colors.primary, 0.5),
    color: design.colors.primary,
    backgroundColor: 'transparent',
  };
}

function pageBackground(design: DesignConfig): string {
  const { background } = design;
  return background.type === 'SOLID'
    ? background.color
    : `linear-gradient(${background.gradientAngle}deg, ${background.gradientFrom}, ${background.gradientTo})`;
}

const external = { target: '_blank', rel: 'noopener noreferrer' } as const;
const focusRing = 'outline-none focus-visible:outline-2 focus-visible:outline-offset-2';

type ItemProps = {
  /** Page publique : rend un lien actif ; aperçu : simple bloc. */
  live: boolean;
  onAction?: ((type: PublicEventType) => void) | undefined;
  ringColor: string;
  href?: string | undefined;
  event?: PublicEventType;
  isExternal?: boolean | undefined;
  className: string;
  style?: CSSProperties;
  label?: string;
  children: ReactNode;
};

/** Élément cliquable sur la page publique, simple bloc dans l'aperçu. */
function Item({
  live,
  onAction,
  ringColor,
  href,
  event,
  isExternal,
  className,
  style,
  label,
  children,
}: ItemProps) {
  if (!live || !href) {
    return (
      <span className={className} style={style}>
        {children}
      </span>
    );
  }
  return (
    <a
      href={href}
      aria-label={label}
      {...(isExternal ? external : {})}
      onClick={event ? () => onAction?.(event) : undefined}
      className={cn(className, focusRing, 'transition-opacity hover:opacity-85')}
      style={{ ...style, outlineColor: ringColor }}
    >
      {children}
    </a>
  );
}

/**
 * Carte telle que la voient les contacts : seules les informations publiques sont affichées, avec le
 * design de la carte (couleurs, polices, boutons, disposition, ordre et visibilité des sections).
 * Aperçu non interactif dans l'éditeur et le Design Studio ; interactif sur la page publique.
 */
export function CardPreviewContent({
  data,
  design = DEFAULT_DESIGN,
  compact = true,
  interactions,
}: {
  data: CardPreviewData;
  design?: DesignConfig | undefined;
  compact?: boolean;
  interactions?: CardInteractions | undefined;
}) {
  const { colors, typography, layout } = design;
  useEffect(() => {
    loadFont(typography.headingFont);
    loadFont(typography.bodyFont);
  }, [typography.headingFont, typography.bodyFont]);

  const live = Boolean(interactions);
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

  type Action = {
    label: string;
    icon: ReactNode;
    href?: string | undefined;
    event: PublicEventType;
    external?: boolean;
  };
  const actions = [
    phone && {
      label: 'Appeler',
      icon: <Phone />,
      href: interactions?.call ?? `tel:${phone}`,
      event: 'PHONE_CLICK',
    },
    whatsapp && {
      label: 'WhatsApp',
      icon: <SocialIcon network="whatsapp" />,
      href: interactions?.whatsapp ?? `https://wa.me/${whatsapp.replace(/\D/g, '')}`,
      event: 'WHATSAPP_CLICK',
      external: true,
    },
    email && {
      label: 'Email',
      icon: <Mail />,
      href: interactions?.email ?? `mailto:${email}`,
      event: 'EMAIL_CLICK',
    },
    website && {
      label: 'Site web',
      icon: <Globe />,
      href: interactions?.website ?? website,
      event: 'WEBSITE_CLICK',
      external: true,
    },
  ].filter(Boolean) as Action[];

  const whatsappHref = actions.find((item) => item.event === 'WHATSAPP_CLICK')?.href;
  // Numéro WhatsApp distinct du téléphone (même masqué) : seul cas où la liste le répète.
  const whatsappLine = whatsapp && whatsapp !== data.phone ? whatsapp : undefined;

  const centered = layout !== 'CLASSIC';
  const button = buttonStyle(design);
  const surface: CSSProperties = { backgroundColor: colors.surface };
  const muted: CSSProperties = { color: colors.mutedText };
  const accent: CSSProperties = { color: colors.primary };
  const heading: CSSProperties = { fontFamily: fontCss(typography.headingFont) };
  const ring: CSSProperties = { outlineColor: colors.primary };

  const itemContext = { live, onAction: interactions?.onAction, ringColor: colors.primary };

  const sections: Partial<Record<SectionType, ReactNode>> = {
    CONTACT_ACTIONS:
      actions.length > 0 || address ? (
        <div className="flex flex-col gap-[1em]">
          {actions.length > 0 && (
            <ul
              className={cn(
                'flex flex-wrap gap-[1.1em]',
                centered ? 'justify-center' : 'justify-start',
              )}
            >
              {actions.map((action) => (
                <li key={action.label}>
                  <Item
                    {...itemContext}
                    href={action.href}
                    event={action.event}
                    isExternal={action.external}
                    className="flex flex-col items-center gap-[0.35em] rounded-[0.6em]"
                  >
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
                  </Item>
                </li>
              ))}
            </ul>
          )}
          {(phone || whatsappLine || email || website || address) && (
            <ul
              className="flex flex-col gap-[0.7em] rounded-[0.9em] p-[1em] text-[0.88em]"
              style={surface}
            >
              {phone && (
                <li>
                  <Item
                    {...itemContext}
                    href={actions.find((item) => item.event === 'PHONE_CLICK')?.href}
                    event="PHONE_CLICK"
                    className="flex min-w-0 items-center gap-[0.6em] rounded-[0.4em]"
                  >
                    <Phone aria-hidden="true" className="size-[1.1em] shrink-0" style={accent} />
                    <span className="truncate">{formatPhone(phone)}</span>
                  </Item>
                </li>
              )}
              {whatsappLine && (
                <li>
                  <Item
                    {...itemContext}
                    href={whatsappHref}
                    event="WHATSAPP_CLICK"
                    isExternal
                    label={`WhatsApp ${formatPhone(whatsappLine)}`}
                    className="flex min-w-0 items-center gap-[0.6em] rounded-[0.4em]"
                  >
                    <span aria-hidden="true" className="flex shrink-0" style={accent}>
                      <SocialIcon network="whatsapp" className="size-[1.1em]" />
                    </span>
                    <span className="truncate">{formatPhone(whatsappLine)}</span>
                  </Item>
                </li>
              )}
              {email && (
                <li>
                  <Item
                    {...itemContext}
                    href={actions.find((item) => item.event === 'EMAIL_CLICK')?.href}
                    event="EMAIL_CLICK"
                    className="flex min-w-0 items-center gap-[0.6em] rounded-[0.4em]"
                  >
                    <Mail aria-hidden="true" className="size-[1.1em] shrink-0" style={accent} />
                    <span className="truncate">{email}</span>
                  </Item>
                </li>
              )}
              {website && (
                <li>
                  <Item
                    {...itemContext}
                    href={actions.find((item) => item.event === 'WEBSITE_CLICK')?.href}
                    event="WEBSITE_CLICK"
                    isExternal
                    className="flex min-w-0 items-center gap-[0.6em] rounded-[0.4em]"
                  >
                    <Globe aria-hidden="true" className="size-[1.1em] shrink-0" style={accent} />
                    <span className="truncate">{website.replace(/^https?:\/\/(www\.)?/, '')}</span>
                  </Item>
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
      socials.length > 0 || whatsapp ? (
        <ul
          className={cn(
            'flex flex-wrap gap-[0.6em]',
            centered ? 'justify-center' : 'justify-start',
          )}
        >
          {whatsapp && (
            <li>
              <Item
                {...itemContext}
                href={whatsappHref}
                event="WHATSAPP_CLICK"
                isExternal
                label="WhatsApp"
                className="flex size-[2.4em] items-center justify-center rounded-full"
                style={{ ...surface, color: colors.primary }}
              >
                <SocialIcon network="whatsapp" className="size-[1.1em]" />
              </Item>
            </li>
          )}
          {socials.map((link) => {
            const meta = editableSocialPlatforms.find((item) => item.platform === link.platform);
            return (
              <li key={`${link.platform}-${link.url}`}>
                <Item
                  {...itemContext}
                  href={link.url}
                  isExternal
                  label={meta?.label ?? 'Réseau social'}
                  className="flex size-[2.4em] items-center justify-center rounded-full"
                  style={{ ...surface, color: colors.primary }}
                >
                  {meta ? (
                    <SocialIcon network={meta.icon} className="size-[1.1em]" />
                  ) : (
                    <Globe aria-hidden="true" className="size-[1.1em]" />
                  )}
                </Item>
              </li>
            );
          })}
        </ul>
      ) : null,
    LINKS: renderLinks(links.filter((link) => link.type === 'LINK')),
    PORTFOLIO: renderLinks(
      links.filter((link) => link.type === 'PORTFOLIO'),
      'Portfolio',
    ),
    DOCUMENTS:
      documents.length > 0 ? (
        <ul className="flex flex-col gap-[0.5em]">
          {documents.map((document) => (
            <li key={document.id}>
              <Item
                {...itemContext}
                href={document.url}
                isExternal
                className="flex items-center gap-[0.6em] rounded-[0.8em] px-[0.9em] py-[0.8em] text-[0.85em] font-semibold"
                style={surface}
              >
                <FileText aria-hidden="true" className="size-[1.1em] shrink-0" style={accent} />
                <span className="truncate">{document.title || document.filename}</span>
              </Item>
            </li>
          ))}
        </ul>
      ) : null,
  };

  function renderLinks(items: NonNullable<CardPreviewData['links']>, title?: string) {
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
            <li key={link.id ?? link.label}>
              <Item
                {...itemContext}
                href={link.url}
                isExternal
                className="flex items-center justify-between gap-[0.6em] rounded-[0.8em] px-[0.9em] py-[0.8em] text-[0.85em]"
                style={surface}
              >
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{link.label}</span>
                  {live && link.description && (
                    <span className="mt-[0.2em] block text-[0.9em]" style={muted}>
                      {link.description}
                    </span>
                  )}
                </span>
                <ExternalLink aria-hidden="true" className="size-[1em] shrink-0" style={accent} />
              </Item>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  const addContactClass = cn(
    'flex h-[3.1em] shrink-0 items-center justify-center gap-[0.5em] text-[0.95em] font-bold',
    live && cn(focusRing, 'transition-opacity hover:opacity-90'),
  );
  const addContactContent = (
    <>
      <UserPlus aria-hidden="true" className="size-[1.15em]" />
      Ajouter aux contacts
    </>
  );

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
              alt={live ? `Photo de ${name}` : ''}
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
                // Teinte posée sur un fond opaque : le bandeau ne transparaît pas sous l'avatar.
                backgroundColor: colors.surface,
                backgroundImage: `linear-gradient(${withAlpha(colors.primary, 0.16)}, ${withAlpha(colors.primary, 0.16)})`,
                // Initiales dans la couleur du texte : lisibles quelle que soit la couleur principale.
                color: colors.text,
                ...heading,
              }}
            >
              {initials || '?'}
            </span>
          )}
          {live ? (
            <h1
              className="mt-[0.7em] text-[1.45em] leading-tight font-bold tracking-[-0.01em]"
              style={heading}
            >
              {name}
            </h1>
          ) : (
            <p
              className={cn(
                'mt-[0.7em] text-[1.45em] leading-tight font-bold tracking-[-0.01em]',
                !name && 'opacity-50',
              )}
              style={heading}
            >
              {name || 'Votre nom'}
            </p>
          )}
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

        <div className="flex flex-col gap-[0.6em]">
          {!interactions ? (
            <span className={addContactClass} style={button}>
              {addContactContent}
            </span>
          ) : 'href' in interactions.addContact ? (
            <a
              href={interactions.addContact.href}
              className={addContactClass}
              style={{ ...button, ...ring }}
            >
              {addContactContent}
            </a>
          ) : (
            <button
              type="button"
              onClick={interactions.addContact.onClick}
              className={addContactClass}
              style={{ ...button, ...ring }}
            >
              {addContactContent}
            </button>
          )}
          {interactions && (
            <>
              <button
                type="button"
                onClick={interactions.onShare}
                className={cn(addContactClass, 'h-[2.8em] font-semibold')}
                style={{ ...secondaryButtonStyle(design), ...ring }}
              >
                {interactions.shareFeedback ? (
                  <Check aria-hidden="true" className="size-[1.1em]" />
                ) : (
                  <Share2 aria-hidden="true" className="size-[1.1em]" />
                )}
                Partager la carte
              </button>
              {interactions.onLeaveContact && (
                <button
                  type="button"
                  onClick={interactions.onLeaveContact}
                  className={cn(
                    focusRing,
                    'rounded-[0.4em] py-[0.4em] text-[0.9em] font-semibold underline underline-offset-4',
                  )}
                  style={{ color: colors.primary, outlineColor: colors.primary }}
                >
                  Laisser mes coordonnées
                </button>
              )}
              <p
                aria-live="polite"
                className="min-h-[1.2em] text-center text-[0.8em] font-medium"
                style={muted}
              >
                {interactions.shareFeedback}
              </p>
            </>
          )}
        </div>

        {design.sections
          .filter((section) => section.visible && sections[section.type])
          .map((section) =>
            // Page publique : de vrais repères de navigation. Aperçu dans l'éditeur ou le studio :
            // simples groupes, pour ne pas doubler les repères du formulaire (« Coordonnées »…).
            interactions ? (
              <section key={section.type} aria-label={sectionLabels[section.type]}>
                {sections[section.type]}
              </section>
            ) : (
              <div key={section.type} role="group" aria-label={sectionLabels[section.type]}>
                {sections[section.type]}
              </div>
            ),
          )}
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
