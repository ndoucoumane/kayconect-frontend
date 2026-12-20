import { Check, FileText, Globe, Nfc, UserPlus } from 'lucide-react';
import type { ComponentType } from 'react';
import { LogoMark } from '@/components/shared/Logo';
import { QrGlyph } from '@/components/shared/QrGlyph';
import { cn } from '@/lib/cn';
import { sampleProfile } from '../content';
import { StudioCard, StudioFloor, StudioPhone, StudioScene, studioShadow } from './studio';

/*
 * Une mise en scène « photo produit » par public (personnes et entreprises fictives, à titre
 * d'illustration). Même grammaire que les fonctionnalités : cartes en relief sur fond studio.
 */

/** Dirigeants : carte métal et carte nuit, finitions premium. */
function LeadersScene() {
  return (
    <>
      <StudioCard
        tone="night"
        className="top-[16%] left-[12%] w-[50%] p-[3cqw]"
        style={{ transform: 'perspective(60cqw) rotateX(18deg) rotate(-10deg)' }}
      >
        <span className="flex items-center gap-[1cqw]">
          <LogoMark className="size-[3.4cqw]" />
          <span className="text-[2.1cqw] font-extrabold tracking-tight">
            {sampleProfile.company}
          </span>
        </span>
      </StudioCard>
      <div
        className={cn(
          'absolute top-[30%] left-[36%] aspect-[1.586] w-[52%] overflow-hidden rounded-[1.6cqw] p-[3.4cqw] text-white',
          'bg-[linear-gradient(135deg,#5c6270_0%,#2b2f38_45%,#4a4f5b_70%,#1c1f26_100%)]',
          studioShadow,
        )}
        style={{ transform: 'perspective(60cqw) rotateX(18deg) rotate(-2deg)' }}
      >
        <div className="flex h-full flex-col justify-between">
          <div className="flex items-start justify-between">
            <span className="text-[1.6cqw] font-bold tracking-[0.3em] text-white/70 uppercase">
              Métal
            </span>
            <Nfc className="size-[3.4cqw] text-white/80" />
          </div>
          <span>
            <span className="block text-[3.2cqw] font-extrabold tracking-[-0.02em]">
              {sampleProfile.name}
            </span>
            <span className="block text-[1.9cqw] text-white/70">Directrice générale</span>
          </span>
        </div>
        {/* Reflet brossé du métal. */}
        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.28)_0%,rgb(255_255_255/0.04)_30%,transparent_45%,rgb(255_255_255/0.12)_70%,transparent_85%)]" />
      </div>
    </>
  );
}

/** Freelances : profil et portfolio dans le téléphone, carte blanche posée à côté. */
function FreelancersScene() {
  const links = [
    { icon: Globe, label: 'Portfolio' },
    { icon: FileText, label: 'Plaquette PDF' },
  ];
  return (
    <>
      <StudioFloor
        shadows={[
          { left: '15%', width: '34%' },
          { left: '55%', width: '20%' },
        ]}
      />
      <StudioCard
        tone="white"
        className="bottom-[22%] left-[13%] w-[40%] p-[3cqw]"
        style={{
          transform: 'perspective(60cqw) rotateX(-8deg) rotate(-4deg)',
          transformOrigin: 'bottom',
        }}
      >
        <div className="flex h-full flex-col justify-between">
          <span className="flex items-center gap-[0.8cqw]">
            <LogoMark className="size-[3cqw]" />
            <span className="text-[1.9cqw] font-extrabold tracking-tight text-ink">KayConnect</span>
          </span>
          <span>
            <span className="block text-[2.7cqw] font-extrabold tracking-[-0.02em] text-ink">
              Moussa Diallo
            </span>
            <span className="block text-[1.7cqw] text-steel-600">Consultant en stratégie</span>
          </span>
        </div>
      </StudioCard>
      <StudioPhone className="bottom-[22%] left-[57%] w-[18%]" rotate={3}>
        <span className="h-[6cqw] w-full bg-brand-600" />
        <span className="-mt-[2.6cqw] flex size-[5.2cqw] items-center justify-center rounded-full bg-brand-100 text-[1.7cqw] font-extrabold text-brand-700 ring-[0.4cqw] ring-white">
          MD
        </span>
        <span className="mt-[0.8cqw] text-[1.5cqw] font-extrabold text-ink">Moussa Diallo</span>
        <span className="mt-[1.4cqw] flex w-full flex-col gap-[0.8cqw] px-[1.2cqw]">
          {links.map(({ icon: Icon, label }) => (
            <span
              key={label}
              className="flex items-center gap-[0.8cqw] rounded-[0.8cqw] bg-mist px-[1cqw] py-[0.9cqw] text-[1.15cqw] font-semibold text-ink"
            >
              <Icon className="size-[1.6cqw] text-brand-600" />
              {label}
            </span>
          ))}
        </span>
      </StudioPhone>
    </>
  );
}

/** Commerciaux : carte QR posée, contacts qui arrivent. */
function SalesScene() {
  const contacts = [
    { initials: 'BN', name: 'Babacar Ndour', when: '09 h 12' },
    { initials: 'FS', name: 'Fatou Sarr', when: '11 h 40' },
  ];
  return (
    <>
      <StudioCard
        tone="night"
        className="top-[30%] left-[4%] w-[46%] p-[3cqw]"
        style={{ transform: 'perspective(60cqw) rotateX(18deg) rotate(-6deg)' }}
      >
        <div className="flex h-full items-end justify-between gap-[2cqw]">
          <span className="min-w-0">
            <span className="block text-[2.7cqw] font-extrabold tracking-[-0.02em]">
              Ibrahima Kane
            </span>
            <span className="block text-[1.7cqw] text-brand-200">Chargé d’affaires</span>
          </span>
          <span className="shrink-0 rounded-[0.8cqw] bg-white p-[0.6cqw]">
            <QrGlyph className="size-[10cqw]" />
          </span>
        </div>
      </StudioCard>
      {contacts.map(({ initials, name, when }, index) => (
        <div
          key={initials}
          className={cn(
            'absolute flex w-[40%] items-center gap-[1.4cqw] rounded-[1.6cqw] bg-white p-[1.8cqw] ring-1 ring-black/[0.04]',
            studioShadow,
          )}
          style={{
            top: `${12 + index * 30}%`,
            left: `${55 - index * 2}%`,
            transform: `rotate(${index === 0 ? 3 : -2}deg)`,
          }}
        >
          <span className="flex size-[5cqw] shrink-0 items-center justify-center rounded-[1.2cqw] bg-success-50 text-success-700">
            <UserPlus className="size-[2.4cqw]" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[1.7cqw] font-bold text-ink">Nouveau contact</span>
            <span className="block truncate text-[1.5cqw] text-steel-600">{name}</span>
          </span>
          <span className="self-start text-[1.3cqw] text-steel-600">{when}</span>
        </div>
      ))}
    </>
  );
}

/** Entreprises : série de cartes identiques aux couleurs de la société. */
function CompanyScene() {
  const team = ['Aminata Fall', 'Cheikh Mbaye', 'Khady Diop', 'Ousmane Ba'];
  return (
    <>
      {team.map((name, index) => (
        <StudioCard
          key={name}
          tone={index === team.length - 1 ? 'white' : 'night'}
          className="w-[42%] p-[2.6cqw]"
          style={{
            top: `${10 + index * 9}%`,
            left: `${10 + index * 11}%`,
            transform: 'perspective(60cqw) rotateX(20deg) rotate(-8deg)',
          }}
        >
          <div className="flex h-full flex-col justify-between">
            <span className="flex items-center gap-[0.8cqw]">
              <LogoMark className="size-[2.8cqw]" />
              <span
                className={cn(
                  'text-[1.7cqw] font-extrabold tracking-tight',
                  index === team.length - 1 ? 'text-ink' : 'text-white',
                )}
              >
                Teranga Logistique
              </span>
            </span>
            <span
              className={cn(
                'block text-[2.3cqw] font-extrabold tracking-[-0.02em]',
                index === team.length - 1 ? 'text-ink' : 'text-white',
              )}
            >
              {name}
            </span>
          </div>
        </StudioCard>
      ))}
    </>
  );
}

/** Badge portrait debout (événements, associations). */
function Badge({
  className,
  rotate,
  accent,
  event,
  name,
  title,
  dark,
}: {
  className: string;
  rotate: number;
  accent: string;
  event: string;
  name: string;
  title: string;
  dark?: boolean;
}) {
  return (
    <div
      className={cn(
        'absolute aspect-[0.63] overflow-hidden rounded-[1.4cqw] ring-1 ring-black/[0.05]',
        dark
          ? 'bg-[linear-gradient(160deg,#22346f,#0e1a45)] text-white'
          : 'bg-[linear-gradient(160deg,#ffffff,#eef1f7)] text-ink',
        studioShadow,
        className,
      )}
      style={{
        transform: `perspective(60cqw) rotateX(-6deg) rotate(${rotate}deg)`,
        transformOrigin: 'bottom',
      }}
    >
      <span className="mx-auto mt-[1.4cqw] block h-[1.2cqw] w-[28%] rounded-full bg-black/15" />
      <div className="flex h-full flex-col items-center px-[1.6cqw] pt-[1.6cqw] text-center">
        <span className="flex items-center gap-[0.6cqw]">
          <LogoMark className="size-[2.4cqw]" />
          <span className="text-[1.3cqw] font-extrabold tracking-tight">{event}</span>
        </span>
        <span className={cn('mt-[1.6cqw] text-[2.2cqw] leading-tight font-extrabold')}>{name}</span>
        <span className={cn('text-[1.3cqw]', dark ? 'text-brand-200' : 'text-steel-600')}>
          {title}
        </span>
        <span className="mt-[1.4cqw] rounded-[0.6cqw] bg-white p-[0.5cqw]">
          <QrGlyph className="size-[8cqw]" />
        </span>
      </div>
      <span
        className="absolute inset-x-0 bottom-0 py-[0.9cqw] text-center text-[1.2cqw] font-bold tracking-[0.18em] text-white uppercase"
        style={{ background: accent }}
      >
        {title === 'Intervenante' ? 'Speaker' : 'Participant'}
      </span>
      <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.22)_0%,transparent_40%)]" />
    </div>
  );
}

/** Événements : badges de salon posés debout, avec QR Code. */
function EventsScene() {
  return (
    <>
      <StudioFloor
        shadows={[
          { left: '18%', width: '22%' },
          { left: '42%', width: '22%' },
          { left: '64%', width: '18%' },
        ]}
      />
      <Badge
        className="bottom-[22%] left-[18%] w-[22%]"
        rotate={-5}
        accent="#2445D8"
        event="Salon PME 2026"
        name="Awa Diop"
        title="Intervenante"
      />
      <Badge
        className="bottom-[22%] left-[42%] w-[22%]"
        rotate={2}
        accent="#14794c"
        event="Salon PME 2026"
        name="Babacar Ndour"
        title="Visiteur"
        dark
      />
      <StudioCard
        tone="white"
        className="bottom-[21%] left-[63%] w-[24%] p-[1.6cqw]"
        style={{
          transform: 'perspective(60cqw) rotateX(-8deg) rotate(6deg)',
          transformOrigin: 'bottom',
        }}
      >
        <span className="flex h-full items-center justify-center">
          <QrGlyph className="h-full w-auto" />
        </span>
      </StudioCard>
    </>
  );
}

/** Associations : cartes de membres et pastille NFC. */
function AssociationsScene() {
  const members = [
    { initials: 'KN', name: 'Khadija Ndiaye', role: 'Présidente' },
    { initials: 'AS', name: 'Abdou Sow', role: 'Trésorier' },
  ];
  return (
    <>
      {members.map((member, index) => (
        <StudioCard
          key={member.initials}
          tone={index === 0 ? 'white' : 'night'}
          className="w-[46%] p-[2.8cqw]"
          style={{
            top: `${14 + index * 26}%`,
            left: `${10 + index * 16}%`,
            transform: `perspective(60cqw) rotateX(18deg) rotate(${index === 0 ? -8 : -2}deg)`,
          }}
        >
          <div className="flex h-full flex-col justify-between">
            <span
              className={cn(
                'text-[1.6cqw] font-extrabold tracking-[0.14em] uppercase',
                index === 0 ? 'text-brand-600' : 'text-brand-300',
              )}
            >
              Réseau des femmes entrepreneures
            </span>
            <span className="flex items-center gap-[1.4cqw]">
              <span
                className={cn(
                  'flex size-[5.2cqw] items-center justify-center rounded-full text-[1.7cqw] font-extrabold',
                  index === 0 ? 'bg-brand-100 text-brand-700' : 'bg-brand-300/25 text-brand-100',
                )}
              >
                {member.initials}
              </span>
              <span>
                <span
                  className={cn(
                    'block text-[2.3cqw] font-extrabold',
                    index === 0 ? 'text-ink' : 'text-white',
                  )}
                >
                  {member.name}
                </span>
                <span
                  className={cn(
                    'block text-[1.6cqw]',
                    index === 0 ? 'text-steel-600' : 'text-brand-200',
                  )}
                >
                  {member.role}
                </span>
              </span>
            </span>
          </div>
        </StudioCard>
      ))}
      {/* Pastille NFC autocollante. */}
      <span
        className={cn(
          'absolute top-[52%] left-[70%] flex size-[14cqw] items-center justify-center rounded-full bg-[radial-gradient(circle_at_30%_30%,#ffffff,#e8ebf4)] text-brand-600',
          studioShadow,
        )}
      >
        <span className="flex flex-col items-center gap-[0.4cqw]">
          <Nfc className="size-[4.4cqw]" />
          <span className="flex items-center gap-[0.3cqw] text-[1.2cqw] font-bold text-success-700">
            <Check className="size-[1.3cqw]" strokeWidth={3} />
            Active
          </span>
        </span>
      </span>
    </>
  );
}

const scenes: ComponentType[] = [
  LeadersScene,
  FreelancersScene,
  SalesScene,
  CompanyScene,
  EventsScene,
  AssociationsScene,
];

/** Illustration d'un public, dans l'ordre des publics de la page d'accueil. */
export function AudienceVisual({ index }: { index: number }) {
  const Scene = scenes[index % scenes.length]!;
  return (
    <StudioScene>
      <Scene />
    </StudioScene>
  );
}
