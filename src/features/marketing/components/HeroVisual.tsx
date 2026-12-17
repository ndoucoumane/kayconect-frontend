import { CircleCheck, Link2, Mail } from 'lucide-react';
import type { ReactNode } from 'react';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { cn } from '@/lib/cn';
import { sampleProfile } from '../content';
import { PhoneCardPreview } from './PhoneCardPreview';
import { PhysicalCard } from './PhysicalCard';

function FloatingChip({
  className,
  delay,
  children,
}: {
  className?: string;
  delay: number;
  children: ReactNode;
}) {
  return (
    <div
      aria-hidden="true"
      style={{ animationDelay: `${delay}ms` }}
      className={cn(
        'absolute z-20 flex animate-float items-center gap-2.5 rounded-xl border border-line bg-white px-3 py-2.5 text-left shadow-float',
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Composition du hero : smartphone, carte physique et actions de partage. */
export function HeroVisual() {
  return (
    <div className="relative mx-auto h-[470px] w-full max-w-[540px] sm:h-[560px]">
      {/* Halo discret derrière la composition */}
      <div
        aria-hidden="true"
        className="absolute inset-x-[8%] top-[10%] bottom-[6%] rounded-full bg-[radial-gradient(closest-side,rgb(36_69_216/0.12),transparent)]"
      />

      <PhysicalCard className="absolute bottom-[9%] left-0 z-0 w-[58%] max-w-[300px] -rotate-[9deg] sm:bottom-[12%]" />

      <PhoneCardPreview className="absolute top-0 right-[6%] z-10 w-[56%] max-w-[270px] rotate-[3deg] sm:right-[10%]" />

      <FloatingChip delay={0} className="top-[2%] left-0 sm:top-[12%] sm:left-[2%]">
        <CircleCheck aria-hidden="true" className="size-5 shrink-0 text-success-600" />
        <span>
          <span className="block text-[0.8rem] font-bold text-ink">Contact enregistré</span>
          <span className="block text-[0.7rem] text-steel-600">Fiche vCard ajoutée</span>
        </span>
      </FloatingChip>

      <FloatingChip
        delay={1500}
        className="top-[60%] right-0 hidden flex-col items-start gap-2 sm:flex"
      >
        <span className="text-[0.75rem] font-bold text-ink">Partager ma carte</span>
        <span className="flex gap-1.5">
          {[
            <SocialIcon key="wa" network="whatsapp" />,
            <Mail key="mail" />,
            <SocialIcon key="in" network="linkedin" />,
            <Link2 key="link" />,
          ].map((icon) => (
            <span
              key={icon.key}
              className="flex size-8 items-center justify-center rounded-full bg-brand-50 text-brand-600 [&_svg]:size-4"
            >
              {icon}
            </span>
          ))}
        </span>
      </FloatingChip>

      <FloatingChip delay={800} className="right-[4%] bottom-[2%] sm:right-[14%] sm:bottom-[4%]">
        <Link2 aria-hidden="true" className="size-4 shrink-0 text-brand-600" />
        <span>
          <span className="block text-[0.75rem] font-bold text-ink">Lien copié</span>
          <span className="block text-[0.7rem] text-steel-600">
            kayconect.com/p/{sampleProfile.slug}
          </span>
        </span>
      </FloatingChip>
    </div>
  );
}
