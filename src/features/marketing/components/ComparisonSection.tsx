import { Check, X } from 'lucide-react';
import { LogoMark } from '@/components/shared/Logo';
import { QrGlyph } from '@/components/shared/QrGlyph';
import { Reveal } from '@/components/shared/Reveal';
import { Section } from '@/components/ui/Section';
import { Accent, SectionHeading } from '@/components/ui/Typography';
import { comparison } from '../content';

function PaperCardVisual() {
  return (
    <div aria-hidden="true" className="relative h-28 w-44">
      {[2, 1, 0].map((index) => (
        <div
          key={index}
          className="absolute inset-0 flex flex-col justify-end gap-1.5 rounded-lg border border-line-strong bg-[#FBFBF8] p-3"
          style={{
            transform: `translate(${index * 6}px, ${index * -6}px) rotate(${index * -2}deg)`,
          }}
        >
          <span className="h-1.5 w-2/3 rounded-full bg-steel-400/60" />
          <span className="h-1 w-1/2 rounded-full bg-steel-400/40" />
          <span className="h-1 w-3/5 rounded-full bg-steel-400/40 line-through" />
        </div>
      ))}
    </div>
  );
}

function DigitalCardVisual() {
  return (
    <div
      aria-hidden="true"
      className="flex h-28 w-44 flex-col justify-between rounded-lg bg-white p-3 shadow-float ring-1 ring-black/[0.04]"
    >
      <div className="flex items-start justify-between">
        <LogoMark className="size-5" />
        <QrGlyph className="size-10" />
      </div>
      <div className="flex flex-col gap-1.5">
        <span className="h-1.5 w-2/3 rounded-full bg-ink" />
        <span className="h-1 w-1/2 rounded-full bg-brand-300" />
      </div>
    </div>
  );
}

/** Carte papier vs carte KayConnect : comparaison visuelle et pédagogique. */
export function ComparisonSection() {
  return (
    <Section tone="muted" aria-labelledby="comparaison-titre">
      <Reveal>
        <SectionHeading
          eyebrow="Papier ou numérique"
          title={
            <span id="comparaison-titre">
              Une carte qui <Accent>évolue</Accent> avec vous.
            </span>
          }
          description="Votre carte papier fige une version de vous. Votre carte KayConnect suit votre parcours."
        />
      </Reveal>

      <div className="mt-14 grid gap-6 lg:mt-16 lg:grid-cols-2">
        <Reveal className="flex flex-col rounded-2xl border border-line bg-white p-7 sm:p-9">
          <div className="flex h-44 items-center justify-center rounded-xl bg-mist">
            <PaperCardVisual />
          </div>
          <h3 className="mt-8 text-title-md text-ink">Carte papier</h3>
          <ul className="mt-5 flex flex-col">
            {comparison.paper.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 border-t border-line py-3.5 text-steel-600"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-mist text-steel-400">
                  <X aria-hidden="true" className="size-3.5" strokeWidth={2.5} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal
          delay={120}
          className="relative flex flex-col rounded-2xl border-2 border-brand-600 bg-white p-7 sm:p-9"
        >
          <span className="absolute -top-3.5 left-7 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white sm:left-9">
            Recommandé
          </span>
          <div className="flex h-44 items-center justify-center rounded-xl bg-brand-50">
            <DigitalCardVisual />
          </div>
          <h3 className="mt-8 text-title-md text-ink">Carte KayConnect</h3>
          <ul className="mt-5 flex flex-col">
            {comparison.digital.map((item) => (
              <li
                key={item}
                className="flex items-center gap-3 border-t border-line py-3.5 font-medium text-ink"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-white">
                  <Check aria-hidden="true" className="size-3.5" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </Section>
  );
}
