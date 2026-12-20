import { cn } from '@/lib/cn';
import { brand } from '@/constants/brand';

/**
 * Symbole KayConnect : un « K » dont les deux branches aboutissent à des points,
 * deux contacts reliés — « le contact devient connexion ».
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8 shrink-0', className)}>
      <rect width="32" height="32" rx="9" fill="#2445D8" />
      <path
        d="M10.5 8.5v15M10.5 18.2 19.6 10M14.3 14.8l5.3 7.4"
        fill="none"
        stroke="#fff"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="21.4" cy="8.9" r="2.5" fill="#fff" />
      <circle cx="21.4" cy="23.1" r="2.5" fill="#93A6F2" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 text-fg', className)}>
      <LogoMark />
      <span className="text-[1.1875rem] font-extrabold tracking-[-0.035em]">{brand.name}</span>
    </span>
  );
}
