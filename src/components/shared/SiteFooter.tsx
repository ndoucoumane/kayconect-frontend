import { Link } from 'react-router';
import { Mail, MapPin, Phone } from 'lucide-react';
import { brand, contactDetails } from '@/constants/brand';
import { footerNavigation } from '@/constants/navigation';
import { routes } from '@/constants/routes';
import { socialLinks, socialNetworkLabels } from '@/constants/social';
import { Logo } from './Logo';
import { SocialIcon } from './SocialIcon';

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto w-full max-w-[1240px] px-4 pt-16 pb-10 sm:px-6 md:pt-20 lg:px-8">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="flex flex-col gap-5 md:col-span-5 lg:col-span-4">
            <Link
              to={routes.home}
              aria-label="KayConnect — accueil"
              className="w-fit rounded-md focus-ring"
            >
              <Logo />
            </Link>
            <p className="text-title-sm text-ink">{brand.tagline}</p>
            <p className="max-w-sm text-[0.9375rem] leading-relaxed text-steel-600">
              La carte de visite numérique des professionnels et des entreprises : créez votre
              identité, partagez-la en un instant et gardez vos coordonnées toujours à jour.
            </p>
            <address className="flex flex-col gap-2.5 text-[0.9375rem] text-ink not-italic">
              <a
                href={`tel:${contactDetails.phone}`}
                className="flex w-fit items-center gap-2.5 rounded-sm focus-ring hover:text-brand-600"
              >
                <Phone aria-hidden="true" className="size-4 text-brand-600" />
                {contactDetails.phoneDisplay}
              </a>
              <a
                href={`mailto:${contactDetails.email}`}
                className="flex w-fit items-center gap-2.5 rounded-sm break-all focus-ring hover:text-brand-600"
              >
                <Mail aria-hidden="true" className="size-4 shrink-0 text-brand-600" />
                {contactDetails.email}
              </a>
              <span className="flex items-center gap-2.5 text-steel-600">
                <MapPin aria-hidden="true" className="size-4 text-brand-600" />
                {contactDetails.address}
              </span>
            </address>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:col-span-7 lg:col-span-7 lg:col-start-6">
            {footerNavigation.map((group) => (
              <nav key={group.title} aria-label={group.title}>
                <p className="text-eyebrow text-steel-600 uppercase">{group.title}</p>
                <ul className="mt-5 flex flex-col gap-3">
                  {group.items.map((item) => (
                    <li key={item.to}>
                      <Link
                        to={item.to}
                        className="rounded-sm text-[0.9375rem] text-ink focus-ring transition-colors hover:text-brand-600"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-16 flex flex-col gap-6 border-t border-line pt-8 text-sm text-steel-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {brand.name}. Tous droits réservés.
          </p>
          {socialLinks.length > 0 && (
            <ul className="flex items-center gap-1" aria-label="Réseaux sociaux">
              {socialLinks.map((link) => (
                <li key={link.network}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${brand.name} sur ${socialNetworkLabels[link.network]} (nouvel onglet)`}
                    className="flex size-9 items-center justify-center rounded-lg focus-ring transition-colors hover:bg-mist hover:text-ink"
                  >
                    <SocialIcon network={link.network} />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
