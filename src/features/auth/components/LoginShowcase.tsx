import type { ComponentType } from 'react';
import { Download, QrCode, UserPlus } from 'lucide-react';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { PhoneCardPreview } from '@/features/marketing/components/PhoneCardPreview';
import { cn } from '@/lib/cn';

type Activity = {
  icon: ComponentType<{ className?: string }>;
  iconClass: string;
  title: string;
  detail: string;
  when: string;
};

/** Événements d'exemple (illustration) : ce que l'utilisateur retrouve en se connectant. */
const activities: Activity[] = [
  {
    icon: UserPlus,
    iconClass: 'bg-success-50 text-success-700',
    title: 'Nouveau contact',
    detail: 'Babacar Ndour',
    when: '09 h 12',
  },
  {
    icon: QrCode,
    iconClass: 'bg-brand-50 text-brand-600',
    title: 'QR Code scanné',
    detail: 'Carte principale',
    when: '10 h 40',
  },
  {
    icon: Download,
    iconClass: 'bg-brand-50 text-brand-600',
    title: 'Contact enregistré',
    detail: 'Fiche vCard · iPhone',
    when: '11 h 05',
  },
  {
    icon: ({ className }) => <SocialIcon network="whatsapp" className={className ?? ''} />,
    iconClass: 'bg-[#e8f9ee] text-[#128c4a]',
    title: 'WhatsApp',
    detail: 'Depuis votre carte',
    when: '12 h 30',
  },
];

/** Illustration de la page de connexion : la carte KayConect et l'activité qu'elle génère. */
export function LoginShowcase({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn('flex w-full max-w-[560px] items-center gap-5', className)}
    >
      {/* Hauteur du téléphone limitée par celle de l'écran : jamais coupé en bas. */}
      <PhoneCardPreview className="w-[min(46%,calc((100dvh-23rem)*0.47))] shrink-0 -rotate-[3deg] shadow-dialog" />
      <ul className="flex min-w-0 flex-1 flex-col gap-3">
        {activities.map(({ icon: Icon, iconClass, title, detail, when }) => (
          <li
            key={title}
            className="flex items-center gap-3 rounded-2xl bg-white p-3 shadow-dialog ring-1 ring-black/[0.04]"
          >
            <span
              className={cn(
                'flex size-9 shrink-0 items-center justify-center rounded-xl',
                iconClass,
              )}
            >
              <Icon className="size-[18px]" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[0.8125rem] leading-tight font-bold text-ink">
                {title}
              </span>
              <span className="mt-0.5 block text-xs leading-tight text-steel-600">{detail}</span>
            </span>
            <span className="shrink-0 self-start text-[0.6875rem] font-medium text-steel-600">
              {when}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
