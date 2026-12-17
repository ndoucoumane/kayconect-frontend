import { ArrowRight } from 'lucide-react';
import { Link, type LinkProps } from 'react-router';
import { cn } from '@/lib/cn';

type TextLinkProps = LinkProps & {
  /** Ajoute la flèche « → » qui se décale au survol. */
  arrow?: boolean;
};

/** Lien d'action éditorial : couleur d'accent, souligné fin, flèche optionnelle. */
export function TextLink({ arrow = false, className, children, ...props }: TextLinkProps) {
  return (
    <Link
      className={cn(
        'group inline-flex items-center gap-1.5 rounded-sm border-b border-current/30 pb-0.5 font-semibold text-accent focus-ring transition-colors hover:border-current',
        className,
      )}
      {...props}
    >
      {children}
      {arrow && (
        <ArrowRight
          aria-hidden="true"
          className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      )}
    </Link>
  );
}
