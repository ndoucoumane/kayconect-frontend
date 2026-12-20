import type { CSSProperties, ReactNode } from 'react';
import { LogoMark } from '@/components/shared/Logo';
import { cn } from '@/lib/cn';
import { sampleProfile } from '../content';

/*
 * « Photos produit » : cartes en relief sur fond studio (ombre portée, reflet, légère perspective).
 * Dimensions et textes en unités de conteneur (cqw) : le rendu reste identique à toutes les largeurs.
 */
export const studioShadow =
  'shadow-[0_2.2cqw_3.6cqw_-1.4cqw_rgb(16_26_59/0.42),0_0.6cqw_1cqw_-0.5cqw_rgb(16_26_59/0.22)]';

export function StudioCard({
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

/** Sol du studio et ombres de contact des objets posés debout (positions en % de la scène). */
export function StudioFloor({ shadows }: { shadows: { left: string; width: string }[] }) {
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
export function StudioPhone({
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

/** Carte KayConnect posée debout contre le fond. */
export function StandingCard({ className, rotate }: { className: string; rotate: number }) {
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
          <span className="text-[2cqw] font-extrabold tracking-tight">KayConnect</span>
        </span>
        <span className="block text-[2.8cqw] font-extrabold tracking-[-0.02em]">
          {sampleProfile.name}
        </span>
      </div>
    </StudioCard>
  );
}

/** Fond studio (dégradé pervenche) en conteneur : les scènes s'expriment en unités cqw. */
export function StudioScene({ children }: { children: ReactNode }) {
  return (
    <div
      aria-hidden="true"
      className="@container relative size-full overflow-hidden bg-[radial-gradient(120%_90%_at_30%_10%,#eef1fd_0%,#e1e6fa_55%,#d6dcf6_100%)]"
    >
      <div className="absolute inset-0 transition-transform duration-500 group-hover/card:-translate-y-1 group-hover/card:scale-[1.02]">
        {children}
      </div>
    </div>
  );
}
