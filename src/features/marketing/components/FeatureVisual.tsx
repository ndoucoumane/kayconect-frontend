import type { ComponentType } from 'react';
import { BarChart3, Building2, Link2, Mail, MessageSquareText, UserPlus } from 'lucide-react';
import { LogoMark } from '@/components/shared/Logo';
import { QrGlyph } from '@/components/shared/QrGlyph';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { type FeatureVisualKind, sampleProfile } from '../content';

const tile = 'shadow-float rounded-xl bg-white ring-1 ring-black/[0.03]';

function ProfileVisual() {
  return (
    <div className={`${tile} w-[68%] max-w-60 overflow-hidden`}>
      <div className="h-10 bg-brand-600" />
      <div className="px-4 pb-4">
        <span className="-mt-6 flex size-12 items-center justify-center rounded-full border-[3px] border-white bg-brand-100 text-sm font-extrabold text-brand-700">
          {sampleProfile.initials}
        </span>
        <p className="mt-2 text-sm font-extrabold tracking-tight text-ink">{sampleProfile.name}</p>
        <p className="text-[0.7rem] text-steel-600">{sampleProfile.role}</p>
        <div className="mt-3 flex gap-1.5">
          {(['linkedin', 'instagram', 'x', 'youtube'] as const).map((n) => (
            <span
              key={n}
              className="flex size-6 items-center justify-center rounded-full bg-mist text-steel-600"
            >
              <SocialIcon network={n} className="size-3" />
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function QrVisual() {
  return (
    <div className={`${tile} flex flex-col items-center gap-3 p-4`}>
      <QrGlyph className="size-24" />
      <span className="rounded-full bg-brand-50 px-2.5 py-1 text-[0.65rem] font-bold text-brand-700">
        kayconect.com/p/{sampleProfile.slug}
      </span>
    </div>
  );
}

function VCardVisual() {
  return (
    <div className={`${tile} w-[70%] max-w-60 p-4`}>
      <p className="text-[0.65rem] font-bold tracking-[0.18em] text-steel-600 uppercase">
        Nouveau contact
      </p>
      <div className="mt-3 flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-full bg-brand-100 text-xs font-extrabold text-brand-700">
          {sampleProfile.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{sampleProfile.name}</p>
          <p className="truncate text-[0.7rem] text-steel-600">{sampleProfile.company}</p>
        </div>
      </div>
      <span className="mt-4 flex h-8 items-center justify-center gap-1.5 rounded-lg bg-brand-600 text-[0.7rem] font-bold text-white">
        <UserPlus aria-hidden="true" className="size-3.5" />
        Enregistrer
      </span>
    </div>
  );
}

function ShareVisual() {
  const channels = [
    <SocialIcon key="wa" network="whatsapp" />,
    <Mail key="mail" />,
    <MessageSquareText key="sms" />,
    <SocialIcon key="in" network="linkedin" />,
    <Link2 key="link" />,
  ];
  return (
    <div className="flex flex-wrap justify-center gap-2.5 px-6">
      {channels.map((icon, index) => (
        <span
          key={icon.key}
          className={`${tile} flex size-12 items-center justify-center rounded-full text-brand-600 [&_svg]:size-5`}
          style={{ transform: `translateY(${index % 2 === 0 ? -6 : 6}px)` }}
        >
          {icon}
        </span>
      ))}
    </div>
  );
}

function StatsVisual() {
  const bars = [38, 52, 44, 66, 58, 80, 72];
  return (
    <div className={`${tile} w-[74%] max-w-64 p-4`}>
      <p className="flex items-center gap-1.5 text-[0.7rem] font-bold text-ink">
        <BarChart3 aria-hidden="true" className="size-3.5 text-brand-600" />
        Visites de votre carte
      </p>
      <div className="mt-4 flex h-20 items-end gap-1.5">
        {bars.map((height, index) => (
          <span
            key={index}
            className={
              index === bars.length - 2
                ? 'flex-1 rounded-t bg-brand-600'
                : 'flex-1 rounded-t bg-brand-100'
            }
            style={{ height: `${height}%` }}
          />
        ))}
      </div>
      <p className="mt-2 text-[0.6rem] text-steel-600">Illustration</p>
    </div>
  );
}

function TeamVisual() {
  return (
    <div className="relative h-32 w-[70%] max-w-60">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className={`${tile} absolute inset-x-0 flex items-center gap-2.5 p-3`}
          style={{
            top: `${index * 22}%`,
            transform: `scale(${0.9 + index * 0.05})`,
            zIndex: index,
          }}
        >
          <LogoMark className="size-6" />
          <div className="flex-1">
            <span className="block h-1.5 w-2/3 rounded-full bg-ink" />
            <span className="mt-1.5 block h-1 w-1/2 rounded-full bg-brand-200" />
          </div>
          <Building2 aria-hidden="true" className="size-3.5 text-steel-400" />
        </div>
      ))}
    </div>
  );
}

const visuals: Record<FeatureVisualKind, ComponentType> = {
  profile: ProfileVisual,
  qr: QrVisual,
  vcard: VCardVisual,
  share: ShareVisual,
  stats: StatsVisual,
  team: TeamVisual,
};

/** Illustration d'interface propre à chaque fonctionnalité. */
export function FeatureVisual({ kind }: { kind: FeatureVisualKind }) {
  const Visual = visuals[kind];
  return (
    <div aria-hidden="true" className="flex size-full items-center justify-center bg-brand-50">
      <div className="flex w-full justify-center transition-transform duration-500 group-hover/card:-translate-y-1">
        <Visual />
      </div>
    </div>
  );
}
