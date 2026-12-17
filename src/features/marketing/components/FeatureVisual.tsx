import type { ComponentType, CSSProperties, ReactNode } from 'react';
import { BarChart3, Building2, Check, Link2, Mail, MessageSquareText, Nfc } from 'lucide-react';
import { LogoMark } from '@/components/shared/Logo';
import { QrGlyph } from '@/components/shared/QrGlyph';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { cn } from '@/lib/cn';
import { type FeatureVisualKind, sampleProfile } from '../content';

const tile = 'shadow-float rounded-xl bg-white ring-1 ring-black/[0.03]';

/*
 * « Photos produit » : cartes en relief sur fond studio (ombre portée, reflet, légère perspective).
 * Dimensions et textes en unités de conteneur (cqw) : le rendu reste identique à toutes les largeurs.
 */
const studioShadow =
  'shadow-[0_2.2cqw_3.6cqw_-1.4cqw_rgb(16_26_59/0.42),0_0.6cqw_1cqw_-0.5cqw_rgb(16_26_59/0.22)]';

function StudioCard({
  tone,
  className,
  style,
  children,
}: {
  tone: 'night' | 'white';
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        'absolute aspect-[1.586] overflow-hidden rounded-[1.6cqw]',
        studioShadow,
        tone === 'night'
          ? 'bg-[linear-gradient(140deg,#22346f_0%,#14265f_45%,#0e1a45_100%)] text-white'
          : 'bg-[linear-gradient(140deg,#ffffff_0%,#f3f5fb_60%,#e8ebf4_100%)] text-ink ring-1 ring-black/[0.04]',
        className,
      )}
      style={style}
    >
      {children}
      {/* Reflet de la lumière du studio. */}
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.32)_0%,rgb(255_255_255/0.06)_32%,transparent_48%)]" />
    </div>
  );
}

function ProfileVisual() {
  return (
    <>
      <StudioCard
        tone="white"
        className="top-[17%] left-[13%] w-[46%]"
        style={{ transform: 'perspective(60cqw) rotateX(18deg) rotate(-9deg)' }}
      />
      <StudioCard
        tone="night"
        className="top-[27%] left-[35%] w-[52%] p-[3.6cqw]"
        style={{ transform: 'perspective(60cqw) rotateX(18deg) rotate(-3deg)' }}
      >
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="flex items-center gap-[1cqw]">
              <LogoMark className="size-[3.6cqw]" />
              <span className="text-[2.2cqw] font-extrabold tracking-tight">KayConect</span>
            </span>
            <Nfc className="size-[3.6cqw] text-brand-300" />
          </div>
          <div className="flex items-center gap-[1.8cqw]">
            <span className="flex size-[7cqw] shrink-0 items-center justify-center rounded-full bg-brand-300/25 text-[2.3cqw] font-extrabold text-brand-100 ring-[0.3cqw] ring-white/20">
              {sampleProfile.initials}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[3cqw] font-extrabold tracking-[-0.02em]">
                {sampleProfile.name}
              </span>
              <span className="block truncate text-[1.9cqw] text-brand-200">
                {sampleProfile.role} · {sampleProfile.company}
              </span>
            </span>
          </div>
        </div>
      </StudioCard>
    </>
  );
}

function QrVisual() {
  return (
    <>
      <StudioCard
        tone="night"
        className="top-[14%] left-[10%] w-[50%] p-[3cqw]"
        style={{ transform: 'perspective(60cqw) rotateX(16deg) rotate(-11deg)' }}
      >
        <svg
          viewBox="0 0 200 126"
          preserveAspectRatio="none"
          className="absolute inset-0 size-full opacity-30"
        >
          {[60, 85, 110, 135].map((r) => (
            <circle key={r} cx="200" cy="0" r={r} fill="none" stroke="#93A6F2" strokeWidth="0.7" />
          ))}
        </svg>
        <span className="relative flex items-center gap-[1cqw]">
          <LogoMark className="size-[3.4cqw]" />
          <span className="text-[2.1cqw] font-extrabold tracking-tight">KayConect</span>
        </span>
      </StudioCard>
      <StudioCard
        tone="white"
        className="top-[30%] left-[38%] w-[50%] p-[3cqw]"
        style={{ transform: 'perspective(60cqw) rotateX(16deg) rotate(5deg)' }}
      >
        <div className="flex h-full items-center gap-[2.6cqw]">
          <span className="shrink-0 rounded-[1cqw] bg-white p-[0.8cqw] ring-1 ring-line">
            <QrGlyph className="size-[15cqw]" />
          </span>
          <span className="flex min-w-0 flex-col gap-[0.8cqw]">
            <span className="text-[2.8cqw] leading-tight font-extrabold tracking-[-0.02em] text-ink">
              Scannez-moi
            </span>
            <span className="text-[1.8cqw] leading-snug text-steel-600">
              Ouvre ma carte, sans application
            </span>
            <span className="mt-[0.6cqw] w-fit rounded-full bg-brand-50 px-[1.4cqw] py-[0.5cqw] text-[1.6cqw] font-bold text-brand-700">
              /p/{sampleProfile.slug}
            </span>
          </span>
        </div>
      </StudioCard>
    </>
  );
}

function VCardVisual() {
  return (
    <>
      {/* Sol du studio : les objets sont posés debout contre le fond. */}
      <span className="absolute inset-x-0 bottom-0 h-[24%] bg-[linear-gradient(180deg,rgb(196_205_240/0.75),rgb(221_226_248/0.2))]" />
      <span className="absolute bottom-[20%] left-[18%] h-[3cqw] w-[38%] rounded-[50%] bg-[rgb(16_26_59/0.28)] blur-[1.6cqw]" />
      <span className="absolute bottom-[20%] left-[57%] h-[3cqw] w-[20%] rounded-[50%] bg-[rgb(16_26_59/0.28)] blur-[1.6cqw]" />

      {/* Carte posée debout, légèrement inclinée vers l'arrière. */}
      <StudioCard
        tone="night"
        className="bottom-[22%] left-[16%] w-[42%] p-[3cqw]"
        style={{
          transform: 'perspective(60cqw) rotateX(-8deg) rotate(-4deg)',
          transformOrigin: 'bottom',
        }}
      >
        <div className="flex h-full flex-col justify-between">
          <span className="flex items-center gap-[0.8cqw]">
            <LogoMark className="size-[3.2cqw]" />
            <span className="text-[2cqw] font-extrabold tracking-tight">KayConect</span>
          </span>
          <span className="block text-[2.8cqw] font-extrabold tracking-[-0.02em]">
            {sampleProfile.name}
          </span>
        </div>
      </StudioCard>

      {/* Téléphone debout : la fiche contact vient d'être enregistrée. */}
      <div
        className={cn(
          'absolute bottom-[22%] left-[58%] aspect-[0.5] w-[18%] rounded-[3.2cqw] bg-[linear-gradient(140deg,#2a2f3d,#101114)] p-[0.9cqw]',
          studioShadow,
        )}
        style={{
          transform: 'perspective(60cqw) rotateX(-6deg) rotate(3deg)',
          transformOrigin: 'bottom',
        }}
      >
        <div className="flex size-full flex-col items-center overflow-hidden rounded-[2.4cqw] bg-white px-[1.2cqw] pt-[3.2cqw]">
          <span className="flex size-[5.6cqw] items-center justify-center rounded-full bg-brand-100 text-[1.8cqw] font-extrabold text-brand-700">
            {sampleProfile.initials}
          </span>
          <span className="mt-[1.2cqw] text-center text-[1.6cqw] leading-tight font-extrabold text-ink">
            {sampleProfile.name}
          </span>
          <span className="text-center text-[1.2cqw] text-steel-600">{sampleProfile.company}</span>
          <span className="mt-auto mb-[2.4cqw] flex w-full items-center justify-center gap-[0.5cqw] rounded-[0.9cqw] bg-success-50 py-[0.9cqw] text-[1.2cqw] font-bold text-success-700">
            <Check className="size-[1.5cqw]" strokeWidth={3} />
            Enregistré
          </span>
        </div>
        <span className="pointer-events-none absolute inset-0 rounded-[3.2cqw] bg-[linear-gradient(115deg,rgb(255_255_255/0.18)_0%,transparent_40%)]" />
      </div>
    </>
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

/** Mises en scène « photo produit » (cartes en relief) ; les autres restent des aperçus d'interface. */
const studioScenes = new Set<FeatureVisualKind>(['profile', 'qr', 'vcard']);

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
  if (studioScenes.has(kind)) {
    return (
      <div
        aria-hidden="true"
        className="@container relative size-full overflow-hidden bg-[radial-gradient(120%_90%_at_30%_10%,#eef1fd_0%,#e1e6fa_55%,#d6dcf6_100%)]"
      >
        <div className="absolute inset-0 transition-transform duration-500 group-hover/card:-translate-y-1 group-hover/card:scale-[1.02]">
          <Visual />
        </div>
      </div>
    );
  }
  return (
    <div aria-hidden="true" className="flex size-full items-center justify-center bg-brand-50">
      <div className="flex w-full justify-center transition-transform duration-500 group-hover/card:-translate-y-1">
        <Visual />
      </div>
    </div>
  );
}
