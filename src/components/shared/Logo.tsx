import { cn } from '@/lib/cn';
import { brand } from '@/constants/brand';

/**
 * Symbole ElysCard : un « E » dont la branche centrale aboutit à un point,
 * le contact que la carte relie.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={cn('size-8 shrink-0', className)}>
      <rect width="32" height="32" rx="9" fill="#2445D8" />
      <path
        d="M20.5 8.9h-9.4v14.2h9.4M11.1 16h4.6"
        fill="none"
        stroke="#fff"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20.6" cy="16" r="2.5" fill="#93A6F2" />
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
