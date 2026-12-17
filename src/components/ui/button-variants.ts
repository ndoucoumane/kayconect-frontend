import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'brand' | 'secondary' | 'ghost' | 'inverse' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

const base =
  'focus-ring inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold whitespace-nowrap select-none ' +
  'transition-[background-color,border-color,color,transform] duration-200 active:translate-y-px ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-ink text-white hover:bg-ink-hover',
  brand: 'bg-brand-600 text-white hover:bg-brand-700',
  secondary: 'border border-line bg-white text-ink hover:border-line-strong hover:bg-mist',
  ghost: 'text-fg hover:bg-canvas-muted',
  inverse: 'bg-white text-ink hover:bg-brand-50',
  danger: 'bg-danger-600 text-white hover:bg-danger-700',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3.5 text-sm [&_svg]:size-4',
  md: 'h-11 px-5 text-[0.9375rem] [&_svg]:size-[1.125rem]',
  lg: 'h-13 px-7 text-base [&_svg]:size-5',
};

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: {
  variant?: ButtonVariant | undefined;
  size?: ButtonSize | undefined;
  fullWidth?: boolean | undefined;
  className?: string | undefined;
} = {}) {
  return cn(base, variants[variant], sizes[size], fullWidth && 'w-full', className);
}
