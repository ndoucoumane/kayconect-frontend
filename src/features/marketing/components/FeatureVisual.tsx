import type { ComponentType, CSSProperties, ReactNode } from 'react';
import {
  BarChart3,
  Building2,
  Check,
  Link2,
  Mail,
  MessageSquareText,
  Nfc,
  QrCode,
} from 'lucide-react';
import { LogoMark } from '@/components/shared/Logo';
import { QrGlyph } from '@/components/shared/QrGlyph';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { cn } from '@/lib/cn';
import { type FeatureVisualKind, sampleProfile } from '../content';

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

/** Sol du studio et ombres de contact des objets posés debout (positions en % de la scène). */
function StudioFloor({ shadows }: { shadows: { left: string; width: string }[] }) {
  return (
    <>
      <span className="absolute inset-x-0 bottom-0 h-[24%] bg-[linear-gradient(180deg,rgb(196_205_240/0.75),rgb(221_226_248/0.2))]" />
      {shadows.map(({ left, width }) => (
        <span
          key={left}
          className="absolute bottom-[20%] h-[3cqw] rounded-[50%] bg-[rgb(16_26_59/0.28)] blur-[1.6cqw]"
          style={{ left, width }}
        />
      ))}
    </>
  );
}

/** Téléphone posé debout, légèrement incliné vers l'arrière. */
function StudioPhone({
  className,
  rotate,
  children,
}: {
  className: string;
  rotate: number;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'absolute aspect-[0.5] rounded-[3.2cqw] bg-[linear-gradient(140deg,#2a2f3d,#101114)] p-[0.9cqw]',
        studioShadow,
        className,
      )}
      style={{
        transform: `perspective(60cqw) rotateX(-6deg) rotate(${rotate}deg)`,
        transformOrigin: 'bottom',
      }}
    >
      <div className="flex size-full flex-col items-center overflow-hidden rounded-[2.4cqw] bg-white">
        {children}
      </div>
      <span className="pointer-events-none absolute inset-0 rounded-[3.2cqw] bg-[linear-gradient(115deg,rgb(255_255_255/0.18)_0%,transparent_40%)]" />
    </div>
  );
}

/** Carte KayConect posée debout contre le fond. */
function StandingCard({ className, rotate }: { className: string; rotate: number }) {
  return (
    <StudioCard
      tone="night"
      className={cn('p-[3cqw]', className)}
      style={{
        transform: `perspective(60cqw) rotateX(-8deg) rotate(${rotate}deg)`,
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
  );
}

function VCardVisual() {
  return (
    <>
      <StudioFloor
        shadows={[
          { left: '18%', width: '38%' },
          { left: '57%', width: '20%' },
        ]}
      />
      <StandingCard className="bottom-[22%] left-[16%] w-[42%]" rotate={-4} />
      {/* La fiche contact vient d'être enregistrée dans le téléphone. */}
      <StudioPhone className="bottom-[22%] left-[58%] w-[18%]" rotate={3}>
        <span className="mt-[3.2cqw] flex size-[5.6cqw] items-center justify-center rounded-full bg-brand-100 text-[1.8cqw] font-extrabold text-brand-700">
          {sampleProfile.initials}
        </span>
        <span className="mt-[1.2cqw] text-center text-[1.6cqw] leading-tight font-extrabold text-ink">
          {sampleProfile.name}
        </span>
        <span className="text-center text-[1.2cqw] text-steel-600">{sampleProfile.company}</span>
        <span className="mx-[1.2cqw] mt-auto mb-[2.4cqw] flex w-[calc(100%-2.4cqw)] items-center justify-center gap-[0.5cqw] rounded-[0.9cqw] bg-success-50 py-[0.9cqw] text-[1.2cqw] font-bold text-success-700">
          <Check className="size-[1.5cqw]" strokeWidth={3} />
          Enregistré
        </span>
      </StudioPhone>
    </>
  );
}

function ShareVisual() {
  const channels = [
    {
      label: 'WhatsApp',
      icon: <SocialIcon network="whatsapp" />,
      color: 'bg-[#25d366] text-white',
    },
    { label: 'Email', icon: <Mail />, color: 'bg-brand-600 text-white' },
    { label: 'SMS', icon: <MessageSquareText />, color: 'bg-[#34c759] text-white' },
    {
      label: 'LinkedIn',
      icon: <SocialIcon network="linkedin" />,
      color: 'bg-[#0a66c2] text-white',
    },
    { label: 'Copier', icon: <Link2 />, color: 'bg-mist text-ink ring-1 ring-line' },
    { label: 'QR Code', icon: <QrCode />, color: 'bg-ink text-white' },
  ];
  return (
    <>
      <StudioFloor
        shadows={[
          { left: '14%', width: '34%' },
          { left: '53%', width: '21%' },
        ]}
      />
      {/* Menu de partage du téléphone, ouvert sur la carte. */}
      <StudioPhone className="bottom-[22%] left-[54%] w-[19%]" rotate={3}>
        <span className="mt-[2.4cqw] flex items-center gap-[0.6cqw] text-[1.2cqw] font-extrabold text-ink">
          <LogoMark className="size-[2.2cqw]" />
          /c/{sampleProfile.slug}
        </span>
        <span className="mt-[1.4cqw] w-full border-t border-line" />
        <span className="mt-[1.4cqw] text-[1.1cqw] font-bold text-steel-600">Partager via</span>
        <span className="mt-[1.4cqw] grid grid-cols-3 gap-x-[1cqw] gap-y-[1.2cqw] px-[1cqw]">
          {channels.map(({ label, icon, color }) => (
            <span key={label} className="flex flex-col items-center gap-[0.5cqw]">
              <span
                className={cn(
                  'flex size-[3.8cqw] items-center justify-center rounded-[1cqw] [&_svg]:size-[2cqw]',
                  color,
                )}
              >
                {icon}
              </span>
              <span className="text-[0.85cqw] font-semibold text-steel-600">{label}</span>
            </span>
          ))}
        </span>
      </StudioPhone>
      <StandingCard className="bottom-[22%] left-[12%] w-[38%]" rotate={-4} />
    </>
  );
}

function StatsVisual() {
  const points = [30, 42, 36, 55, 48, 68, 62, 80];
  const line = points.map((y, i) => `${(i / (points.length - 1)) * 100},${100 - y}`).join(' ');
  return (
    <>
      {/* Écran de statistiques posé incliné, comme une tablette sur un bureau. */}
      <div
        className={cn(
          'absolute top-[12%] left-[14%] aspect-[1.5] w-[62%] rounded-[2cqw] bg-[linear-gradient(140deg,#2a2f3d,#101114)] p-[1cqw]',
          studioShadow,
        )}
        style={{ transform: 'perspective(60cqw) rotateX(16deg) rotate(-5deg)' }}
      >
        <div className="flex size-full flex-col overflow-hidden rounded-[1.2cqw] bg-white p-[2.4cqw]">
          <span className="flex items-center gap-[0.8cqw] text-[1.7cqw] font-extrabold text-ink">
            <BarChart3 className="size-[2.2cqw] text-brand-600" />
            Visites de votre carte
          </span>
          <span className="mt-[2cqw] flex flex-1 items-end gap-[1cqw]">
            {points.map((height, index) => (
              <span
                key={index}
                className={cn(
                  'flex-1 rounded-t-[0.5cqw]',
                  index === points.length - 1 ? 'bg-brand-600' : 'bg-brand-100',
                )}
                style={{ height: `${height}%` }}
              />
            ))}
          </span>
          <span className="mt-[1.2cqw] text-[1.1cqw] text-steel-400">Illustration</span>
        </div>
        <span className="pointer-events-none absolute inset-0 rounded-[2cqw] bg-[linear-gradient(115deg,rgb(255_255_255/0.16)_0%,transparent_40%)]" />
      </div>
      {/* Carte « Scans » au premier plan : courbe sans chiffres, purement illustrative. */}
      <StudioCard
        tone="night"
        className="top-[46%] left-[50%] w-[38%] p-[2.6cqw]"
        style={{ transform: 'perspective(60cqw) rotateX(16deg) rotate(4deg)' }}
      >
        <div className="flex h-full flex-col justify-between">
          <span className="flex items-center justify-between">
            <span className="text-[1.8cqw] font-extrabold">Scans du QR Code</span>
            <QrCode className="size-[2.4cqw] text-brand-300" />
          </span>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-[55%] w-full">
            <polyline
              points={line}
              fill="none"
              stroke="#93A6F2"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
        </div>
      </StudioCard>
    </>
  );
}

/** Collaborateurs fictifs de l'illustration (même entreprise que le profil d'exemple). */
const teamMembers = [
  { initials: 'MS', name: 'Moussa Sow', role: 'Directeur général', tone: 'night' },
  { initials: 'FN', name: 'Fatou Ndiaye', role: 'Responsable marketing', tone: 'white' },
  { initials: 'IK', name: 'Ibrahima Kane', role: 'Chargé d’affaires', tone: 'night' },
] as const;

function TeamVisual() {
  return (
    <>
      {teamMembers.map((member, index) => (
        <StudioCard
          key={member.initials}
          tone={member.tone}
          className="w-[44%] p-[2.6cqw]"
          style={{
            top: `${14 + index * 13}%`,
            left: `${12 + index * 15}%`,
            transform: `perspective(60cqw) rotateX(18deg) rotate(${-10 + index * 6}deg)`,
          }}
        >
          <div className="flex h-full flex-col justify-between">
            <span className="flex items-center justify-between">
              <span className="flex items-center gap-[0.8cqw]">
                <LogoMark className="size-[2.8cqw]" />
                <span className="text-[1.7cqw] font-extrabold tracking-tight">
                  {sampleProfile.company}
                </span>
              </span>
              <Building2
                className={cn(
                  'size-[2.4cqw]',
                  member.tone === 'night' ? 'text-brand-300' : 'text-brand-600',
                )}
              />
            </span>
            <span className="flex items-center gap-[1.4cqw]">
              <span
                className={cn(
                  'flex size-[5.4cqw] shrink-0 items-center justify-center rounded-full text-[1.7cqw] font-extrabold',
                  member.tone === 'night'
                    ? 'bg-brand-300/25 text-brand-100'
                    : 'bg-brand-100 text-brand-700',
                )}
              >
                {member.initials}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[2.2cqw] font-extrabold tracking-[-0.02em]">
                  {member.name}
                </span>
                <span
                  className={cn(
                    'block truncate text-[1.5cqw]',
                    member.tone === 'night' ? 'text-brand-200' : 'text-steel-600',
                  )}
                >
                  {member.role}
                </span>
              </span>
            </span>
          </div>
        </StudioCard>
      ))}
    </>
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

/** Illustration de chaque fonctionnalité, en « photo produit » sur fond studio. */
export function FeatureVisual({ kind }: { kind: FeatureVisualKind }) {
  const Visual = visuals[kind];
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
