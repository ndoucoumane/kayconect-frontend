import { Nfc } from 'lucide-react';
import { LogoMark } from '@/components/shared/Logo';
import { QrGlyph } from '@/components/shared/QrGlyph';
import { cn } from '@/lib/cn';
import { sampleProfile } from '../content';

/** Carte de visite physique KayConnect (QR Code + NFC), en illustration. */
export function PhysicalCard({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative flex aspect-[1.586] flex-col justify-between overflow-hidden rounded-2xl surface-night p-[6%] shadow-float ring-1 ring-white/10',
        className,
      )}
    >
      <svg
        viewBox="0 0 200 126"
        className="absolute inset-0 size-full opacity-20"
        preserveAspectRatio="none"
      >
        <circle cx="0" cy="126" r="70" fill="none" stroke="#93A6F2" strokeWidth="0.6" />
        <circle cx="0" cy="126" r="95" fill="none" stroke="#93A6F2" strokeWidth="0.6" />
      </svg>
      <div className="relative flex items-start justify-between">
        <span className="flex items-center gap-1.5">
          <LogoMark className="size-5" />
          <span className="text-[0.7rem] font-extrabold tracking-tight text-white">KayConnect</span>
        </span>
        <Nfc className="size-4 text-brand-300" />
      </div>
      <div className="relative flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-[0.85rem] font-extrabold tracking-[-0.02em] text-white">
            {sampleProfile.name}
          </p>
          <p className="truncate text-[0.6rem] text-fg-muted">
            Scannez pour enregistrer mon contact
          </p>
        </div>
        <span className="shrink-0 rounded-md bg-white p-1">
          <QrGlyph className="size-[3.25rem]" />
        </span>
      </div>
    </div>
  );
}
