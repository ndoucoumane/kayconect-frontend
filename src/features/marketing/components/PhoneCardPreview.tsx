import { Building2, Globe, Link2, Mail, MapPin, Phone, UserPlus } from 'lucide-react';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { cn } from '@/lib/cn';
import { sampleProfile } from '../content';

const quickActions = [
  { label: 'Appeler', icon: <Phone /> },
  { label: 'WhatsApp', icon: <SocialIcon network="whatsapp" /> },
  { label: 'Email', icon: <Mail /> },
];

const shareAction = { label: 'Partager', icon: <Link2 /> };

/**
 * Smartphone affichant une carte numérique KayConnect.
 * Illustration statique : les boutons représentés ne sont pas interactifs.
 * `withShare` ajoute l'action « Partager », réservée aux affichages assez larges.
 */
export function PhoneCardPreview({
  className,
  withShare = false,
}: {
  className?: string;
  withShare?: boolean;
}) {
  const actions = withShare ? [...quickActions, shareAction] : quickActions;

  return (
    <div
      role="img"
      aria-label={`Exemple de carte numérique KayConnect affichée sur un smartphone : ${sampleProfile.name}, ${sampleProfile.role} chez ${sampleProfile.company}.`}
      className={cn(
        'relative aspect-[9/19] rounded-[2.6rem] bg-ink p-[9px] shadow-float ring-1 ring-black/5',
        className,
      )}
    >
      <div className="relative flex h-full flex-col overflow-hidden rounded-[2.05rem] bg-white">
        <span
          aria-hidden="true"
          className="absolute top-2.5 left-1/2 z-10 h-5 w-[34%] -translate-x-1/2 rounded-full bg-ink"
        />

        {/* Bandeau de couverture */}
        <div className="relative h-[22%] shrink-0 overflow-hidden bg-brand-600">
          <svg
            aria-hidden="true"
            viewBox="0 0 200 100"
            className="absolute inset-0 size-full opacity-25"
            preserveAspectRatio="xMidYMid slice"
          >
            {[30, 55, 80, 105].map((r) => (
              <circle key={r} cx="180" cy="0" r={r} fill="none" stroke="white" strokeWidth="0.8" />
            ))}
          </svg>
        </div>

        <div className="flex flex-1 flex-col px-[7%] pb-[7%]">
          <span
            aria-hidden="true"
            className="relative -mt-[13%] flex aspect-square w-[30%] items-center justify-center rounded-full border-4 border-white bg-brand-100 text-lg font-extrabold tracking-tight text-brand-700"
          >
            {sampleProfile.initials}
          </span>

          <p className="mt-3 text-[1.05rem] leading-tight font-extrabold tracking-[-0.02em] text-ink">
            {sampleProfile.name}
          </p>
          <p className="mt-0.5 text-[0.72rem] font-medium text-steel-600">{sampleProfile.role}</p>
          <p className="mt-1 flex items-center gap-1 text-[0.72rem] font-semibold text-brand-600">
            <Building2 aria-hidden="true" className="size-3" />
            {sampleProfile.company}
          </p>

          <div className={cn('mt-4 grid gap-2', withShare ? 'grid-cols-4' : 'grid-cols-3')}>
            {actions.map((action) => (
              <span key={action.label} className="flex flex-col items-center gap-1">
                <span className="flex size-9 items-center justify-center rounded-full bg-brand-50 text-brand-600 [&_svg]:size-4">
                  {action.icon}
                </span>
                <span className="text-[0.6rem] font-semibold text-steel-600">{action.label}</span>
              </span>
            ))}
          </div>

          <span className="mt-4 flex h-9 items-center justify-center gap-1.5 rounded-lg bg-ink text-[0.72rem] font-bold text-white">
            <UserPlus aria-hidden="true" className="size-3.5" />
            Ajouter aux contacts
          </span>

          <ul className="mt-4 flex flex-col gap-2.5 border-t border-line pt-4 text-[0.66rem]">
            {[
              { icon: Mail, text: sampleProfile.email },
              { icon: Globe, text: sampleProfile.website },
              { icon: MapPin, text: sampleProfile.city },
            ].map(({ icon: Icon, text }) => (
              <li key={text} className="flex min-w-0 items-center gap-2 text-steel-600">
                <Icon aria-hidden="true" className="size-3 shrink-0 text-steel-400" />
                <span className="truncate">{text}</span>
              </li>
            ))}
          </ul>

          <div className="mt-auto flex justify-center gap-3 pt-3">
            {(['linkedin', 'instagram', 'x'] as const).map((network) => (
              <span key={network} className="text-steel-400">
                <SocialIcon network={network} className="size-3.5" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
