import { LoaderCircle } from 'lucide-react';
import type { ButtonHTMLAttributes } from 'react';
import { Link, type LinkProps } from 'react-router';
import { buttonVariants, type ButtonSize, type ButtonVariant } from './button-variants';

type StyleProps = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
};

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  StyleProps & {
    /** Affiche un indicateur et bloque le bouton pendant une action asynchrone. */
    loading?: boolean;
  };

export function Button({
  variant,
  size,
  fullWidth,
  loading = false,
  disabled,
  className,
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonVariants({ variant, size, fullWidth, className })}
      {...props}
    >
      {loading && <LoaderCircle aria-hidden="true" className="animate-spin" />}
      {children}
    </button>
  );
}

/** Lien de navigation interne présenté comme un bouton. */
export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  ...props
}: LinkProps & StyleProps) {
  return <Link className={buttonVariants({ variant, size, fullWidth, className })} {...props} />;
}
