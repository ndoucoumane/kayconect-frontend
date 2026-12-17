import type { ReactNode } from 'react';
import { LogoMark } from '@/components/shared/Logo';
import { cn } from '@/lib/cn';

/** Bloc de démonstration : titre, note d'usage, contenu. */
export function DemoBlock({
  title,
  note,
  children,
  className,
}: {
  title: string;
  note?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-6 border-t border-border pt-8', className)}>
      <div className="flex flex-col gap-1.5">
        <h3 className="text-title-sm text-fg">{title}</h3>
        {note && <p className="max-w-2xl text-sm text-fg-muted">{note}</p>}
      </div>
      {children}
    </div>
  );
}

export function Swatch({
  name,
  hex,
  role,
  dark = false,
}: {
  name: string;
  hex: string;
  role: string;
  dark?: boolean;
}) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-line bg-white">
      <div
        className={cn(
          'flex h-24 items-end p-3 text-xs font-semibold',
          dark ? 'text-white' : 'text-ink',
        )}
        style={{ backgroundColor: hex }}
      >
        Aa
      </div>
      <div className="flex flex-col gap-0.5 p-3">
        <p className="text-sm font-bold text-ink">{name}</p>
        <p className="font-mono text-xs text-steel-600 uppercase">{hex}</p>
        <p className="mt-1 text-xs leading-snug text-steel-600">{role}</p>
      </div>
    </div>
  );
}

/** Motif décoratif évoquant un QR Code (illustration uniquement, non scannable). */
function QrPattern({ className }: { className?: string }) {
  const cells = Array.from({ length: 49 }, (_, index) => {
    const row = Math.floor(index / 7);
    const col = index % 7;
    const finder = (row < 2 && col < 2) || (row < 2 && col > 4) || (row > 4 && col < 2);
    return finder || (row * 3 + col * 5 + row * col) % 4 === 0;
  });
  return (
    <div aria-hidden="true" className={cn('grid grid-cols-7 gap-px', className)}>
      {cells.map((on, index) => (
        <span
          key={index}
          className={cn('aspect-square rounded-[1px]', on ? 'bg-ink' : 'bg-transparent')}
        />
      ))}
    </div>
  );
}

/** Illustration de carte de visite numérique, utilisée comme visuel de démonstration. */
export function BusinessCardIllustration({ tone = 'light' }: { tone?: 'light' | 'night' }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex size-full items-center justify-center',
        tone === 'light' ? 'bg-brand-50' : 'bg-night',
      )}
    >
      <div className="flex w-[62%] max-w-64 -rotate-6 flex-col gap-3 rounded-xl bg-white p-4 shadow-float transition-transform duration-500 group-hover/card:-rotate-3">
        <div className="flex items-center justify-between">
          <LogoMark className="size-6" />
          <QrPattern className="size-9" />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="h-2 w-2/3 rounded-full bg-ink" />
          <span className="h-1.5 w-1/2 rounded-full bg-brand-200" />
        </div>
        <div className="flex gap-1.5">
          <span className="h-4 flex-1 rounded bg-brand-600" />
          <span className="h-4 flex-1 rounded border border-line" />
        </div>
      </div>
    </div>
  );
}
