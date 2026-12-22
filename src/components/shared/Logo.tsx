import iconImage from '@/assets/brand/elyscard-icone.png';
import logoImage from '@/assets/brand/elyscard-logo.png';
import { cn } from '@/lib/cn';
import { brand } from '@/constants/brand';

/**
 * Icône ElysCard : un « C » ouvert d'où partent les ondes NFC, sur une tuile marine.
 * Fichiers sources de la marque : docs/marque/.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src={iconImage}
      alt=""
      aria-hidden="true"
      width={128}
      height={128}
      decoding="async"
      className={cn('size-8 shrink-0', className)}
    />
  );
}

/** Logo horizontal (icône et nom), version pour fond clair. */
export function Logo({ className }: { className?: string }) {
  return (
    <img
      src={logoImage}
      alt={brand.name}
      width={400}
      height={118}
      className={cn('h-10 w-auto shrink-0', className)}
    />
  );
}
