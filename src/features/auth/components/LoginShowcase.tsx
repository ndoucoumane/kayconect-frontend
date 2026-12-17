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
  position: string;
  rotate: number;
};

/** Événements d'exemple (illustration) : ce que l'utilisateur retrouve en se connectant. */
const activities: Activity[] = [
  {
    icon: UserPlus,
    iconClass: 'bg-success-50 text-success-700',
    title: 'Nouveau contact',
    detail: 'Babacar Ndour',
    when: '09 h 12',
    position: 'top-[6%] left-[44%]',
    rotate: 3,
  },
  {
    icon: QrCode,
    iconClass: 'bg-brand-50 text-brand-600',
    title: 'QR Code scanné',
    detail: 'Carte principale',
    when: '10 h 40',
    position: 'top-[28%] left-[48%]',
    rotate: -2,
  },
  {
    icon: Download,
    iconClass: 'bg-brand-50 text-brand-600',
    title: 'Contact enregistré',
    detail: 'Fiche vCard · iPhone',
    when: '11 h 05',
    position: 'top-[50%] left-[42%]',
    rotate: 2,
  },
  {
    icon: ({ className }) => <SocialIcon network="whatsapp" className={className ?? ''} />,
    iconClass: 'bg-[#e8f9ee] text-[#128c4a]',
    title: 'WhatsApp',
    detail: 'Depuis votre carte',
    when: '12 h 30',
    position: 'top-[72%] left-[46%]',
    rotate: -3,
  },
];

/** Vagues décoratives aux couleurs de la marque, derrière le téléphone. */
function Waves() {
  const rows = Array.from({ length: 9 }, (_, index) => 24 + index * 30);
  return (
    <svg
      viewBox="0 0 220 300"
      className="absolute top-[14%] left-0 h-[72%] w-[42%]"
      preserveAspectRatio="none"
    >
      {rows.map((y) => (
        <path
          key={y}
          d={`M0 ${y} q 27.5 -14 55 0 t 55 0 t 55 0 t 55 0`}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          className="text-brand-300"
        />
      ))}
    </svg>
  );
}

/** Illustration de la page de connexion : la carte KayConect et l'activité qu'elle génère. */
export function LoginShowcase({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={cn('relative aspect-[1.1] w-full max-w-[520px]', className)}>
      <Waves />
      <PhoneCardPreview className="absolute top-[6%] left-[16%] w-[40%] -rotate-[4deg] shadow-dialog" />
      {activities.map(({ icon: Icon, iconClass, title, detail, when, position, rotate }) => (
        <div
          key={title}
          className={cn(
            'absolute flex w-[52%] items-center gap-3 rounded-2xl bg-white p-3 shadow-dialog ring-1 ring-black/[0.04]',
            position,
          )}
          style={{ transform: `rotate(${rotate}deg)` }}
        >
          <span
            className={cn('flex size-9 shrink-0 items-center justify-center rounded-xl', iconClass)}
          >
            <Icon className="size-[18px]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[0.8125rem] font-bold text-ink">{title}</span>
            <span className="block truncate text-xs text-steel-600">{detail}</span>
          </span>
          <span className="shrink-0 self-start text-[0.6875rem] font-medium text-steel-600">
            {when}
          </span>
        </div>
      ))}
    </div>
  );
}
